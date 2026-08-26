CREATE OR REPLACE FUNCTION public.cancel_own_order(p_order_id uuid, p_reason text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status order_status;
  v_owner uuid;
  v_item RECORD;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT status, user_id INTO v_status, v_owner
  FROM public.orders WHERE id = p_order_id FOR UPDATE;

  IF v_owner IS NULL OR v_owner <> auth.uid() THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_status NOT IN ('pending','placed','payment_review','payment_confirmed','preparing','verified') THEN
    RAISE EXCEPTION 'This order can no longer be cancelled';
  END IF;

  UPDATE public.orders SET status = 'cancelled' WHERE id = p_order_id;

  INSERT INTO public.order_status_history (order_id, status, previous_status, notes, created_by)
  VALUES (p_order_id, 'cancelled', v_status, COALESCE(NULLIF(p_reason, ''), 'Cancelled by customer'), auth.uid());

  FOR v_item IN
    SELECT product_id, quantity FROM public.order_items
    WHERE order_id = p_order_id AND product_id IS NOT NULL
  LOOP
    UPDATE public.products
    SET stock_quantity = COALESCE(stock_quantity, 0) + v_item.quantity,
        inventory_count = COALESCE(inventory_count, 0) + v_item.quantity
    WHERE id = v_item.product_id;

    INSERT INTO public.inventory_transactions (product_id, quantity, type, reference_id, notes, created_by)
    VALUES (v_item.product_id, v_item.quantity, 'in', p_order_id, 'Restored from customer cancellation', auth.uid());
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_own_order(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_own_order(uuid, text) TO authenticated;