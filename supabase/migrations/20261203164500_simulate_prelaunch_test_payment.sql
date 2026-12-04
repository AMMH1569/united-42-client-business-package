CREATE OR REPLACE FUNCTION public.process_order_payment(
  p_payment_id uuid,
  p_status text,
  p_notes text DEFAULT NULL
)
RETURNS TABLE (
  payment_id uuid,
  order_id uuid,
  order_number text,
  payment_status text,
  order_status public.order_status,
  receipt_id uuid,
  receipt_number text,
  generated_at timestamptz
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_order_id uuid;
  v_order_number text;
  v_previous_status public.order_status;
  v_order_status public.order_status;
  v_receipt public.order_receipts%ROWTYPE;
  v_now timestamptz := now();
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  IF p_status NOT IN ('confirmed', 'rejected') THEN
    RAISE EXCEPTION 'Invalid payment status';
  END IF;

  SELECT p.order_id, o.order_number, o.status
    INTO v_order_id, v_order_number, v_previous_status
  FROM public.payments AS p
  JOIN public.orders AS o ON o.id = p.order_id
  WHERE p.id = p_payment_id
  FOR UPDATE OF p, o;

  IF v_order_id IS NULL THEN
    RAISE EXCEPTION 'Payment not found';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.orders AS test_order
    WHERE test_order.id = v_order_id
      AND test_order.delivery_notes = 'TEST ONLY - NO PAYMENT MADE; DO NOT FULFILL OR DELIVER.'
  ) THEN
    RAISE EXCEPTION 'This test-only order has no payment and cannot be processed';
  END IF;

  v_order_status := CASE
    WHEN p_status = 'confirmed' THEN 'payment_confirmed'::public.order_status
    ELSE 'rejected'::public.order_status
  END;

  UPDATE public.payments
  SET status = p_status,
      updated_at = v_now
  WHERE id = p_payment_id;

  UPDATE public.orders
  SET status = v_order_status,
      payment_status = p_status::public.payment_status
  WHERE id = v_order_id;

  IF v_previous_status IS DISTINCT FROM v_order_status THEN
    INSERT INTO public.order_status_history (
      order_id,
      status,
      previous_status,
      notes,
      created_by
    ) VALUES (
      v_order_id,
      v_order_status,
      v_previous_status,
      COALESCE(NULLIF(p_notes, ''), 'Payment ' || p_status),
      auth.uid()
    );
  END IF;

  IF p_status = 'confirmed' THEN
    INSERT INTO public.order_receipts (
      order_id,
      receipt_number,
      generated_at,
      created_by
    ) VALUES (
      v_order_id,
      CASE
        WHEN position('-' IN v_order_number) > 0
          THEN split_part(v_order_number, '-', 1) || '-R-' || substring(v_order_number FROM position('-' IN v_order_number) + 1)
        ELSE 'U42-R-' || v_order_number
      END,
      v_now,
      auth.uid()
    )
    ON CONFLICT DO NOTHING
    RETURNING * INTO v_receipt;

    IF v_receipt.id IS NULL THEN
      SELECT existing_receipt.*
        INTO v_receipt
      FROM public.order_receipts AS existing_receipt
      WHERE existing_receipt.order_id = v_order_id;

      IF v_receipt.id IS NULL THEN
        RAISE EXCEPTION 'Receipt could not be created for this payment';
      END IF;
    END IF;
  ELSE
    v_receipt := NULL;
  END IF;

  RETURN QUERY SELECT
    p_payment_id,
    v_order_id,
    v_order_number,
    p_status,
    v_order_status,
    v_receipt.id,
    v_receipt.receipt_number,
    v_receipt.generated_at;
END;
$$;

REVOKE ALL ON FUNCTION public.process_order_payment(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.process_order_payment(uuid, text, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.simulate_prelaunch_test_payment(p_order_id uuid)
RETURNS TABLE (
  payment_id uuid,
  order_id uuid,
  order_number text,
  payment_status text,
  order_status public.order_status,
  receipt_id uuid,
  receipt_number text,
  generated_at timestamptz
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_payment_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_order_payment_status public.payment_status;
  v_payment_status text;
  v_order_status public.order_status;
  v_receipt public.order_receipts%ROWTYPE;
  v_now timestamptz := now();
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  SELECT o.id, o.order_number, o.payment_status, o.status
    INTO v_order_id, v_order_number, v_order_payment_status, v_order_status
  FROM public.orders AS o
  WHERE o.id = p_order_id
    AND o.delivery_notes = 'TEST ONLY - NO PAYMENT MADE; DO NOT FULFILL OR DELIVER.'
  FOR UPDATE;

  IF v_order_id IS NULL THEN
    RAISE EXCEPTION 'Prelaunch test order not found';
  END IF;

  IF v_order_status NOT IN ('pending', 'payment_confirmed')
    OR v_order_payment_status IS NULL
    OR v_order_payment_status NOT IN ('pending', 'confirmed') THEN
    RAISE EXCEPTION 'Test order is not in a state that can be simulated';
  END IF;

  SELECT p.id, p.status
    INTO v_payment_id, v_payment_status
  FROM public.payments AS p
  WHERE p.order_id = p_order_id
  ORDER BY p.created_at DESC
  LIMIT 1
  FOR UPDATE OF p;

  IF v_payment_id IS NULL THEN
    RAISE EXCEPTION 'Test order has no payment record';
  END IF;

  IF v_payment_status IS NULL OR v_payment_status NOT IN ('pending', 'confirmed') THEN
    RAISE EXCEPTION 'Test payment is not in a state that can be simulated';
  END IF;

  UPDATE public.payments AS p
  SET status = 'confirmed',
      updated_at = v_now
  WHERE p.id = v_payment_id;

  UPDATE public.orders AS o
  SET payment_status = 'confirmed',
      status = 'payment_confirmed'
  WHERE o.id = p_order_id;

  IF v_order_status IS DISTINCT FROM 'payment_confirmed'::public.order_status THEN
    INSERT INTO public.order_status_history (
      order_id,
      status,
      previous_status,
      notes,
      created_by
    ) VALUES (
      p_order_id,
      'payment_confirmed',
      v_order_status,
      'TEST SIMULATION ONLY — no funds were received. Receipt workflow test.',
      auth.uid()
    );
  END IF;

  INSERT INTO public.order_receipts (
    order_id,
    receipt_number,
    generated_at,
    created_by
  ) VALUES (
    p_order_id,
    'TEST-' || CASE
      WHEN position('-' IN v_order_number) > 0
        THEN split_part(v_order_number, '-', 1) || '-R-' || substring(v_order_number FROM position('-' IN v_order_number) + 1)
      ELSE 'U42-R-' || v_order_number
    END,
    v_now,
    auth.uid()
  )
  ON CONFLICT DO NOTHING
  RETURNING * INTO v_receipt;

  IF v_receipt.id IS NULL THEN
    SELECT existing_receipt.*
      INTO v_receipt
    FROM public.order_receipts AS existing_receipt
    WHERE existing_receipt.order_id = p_order_id;

    IF v_receipt.id IS NULL THEN
      RAISE EXCEPTION 'Test receipt could not be created';
    END IF;
  END IF;

  RETURN QUERY SELECT
    v_payment_id,
    v_order_id,
    v_order_number,
    'confirmed'::text,
    'payment_confirmed'::public.order_status,
    v_receipt.id,
    v_receipt.receipt_number,
    v_receipt.generated_at;
END;
$$;

REVOKE ALL ON FUNCTION public.simulate_prelaunch_test_payment(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.simulate_prelaunch_test_payment(uuid) TO authenticated;
