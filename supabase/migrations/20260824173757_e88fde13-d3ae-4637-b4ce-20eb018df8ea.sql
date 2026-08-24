CREATE OR REPLACE FUNCTION public.process_order_inventory(p_order_id uuid, p_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
  v_item RECORD;
  v_current_stock INTEGER;
BEGIN
  FOR v_item IN
    SELECT product_id, quantity, product_name
    FROM public.order_items
    WHERE order_id = p_order_id
  LOOP
    SELECT stock_quantity INTO v_current_stock
    FROM public.products
    WHERE id = v_item.product_id
    FOR UPDATE;

    IF v_current_stock IS NULL OR v_current_stock < v_item.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for product %', v_item.product_name;
    END IF;

    UPDATE public.products
    SET stock_quantity = stock_quantity - v_item.quantity,
        inventory_count = COALESCE(inventory_count, stock_quantity) - v_item.quantity
    WHERE id = v_item.product_id;

    INSERT INTO public.inventory_transactions (
      product_id, quantity, type, reference_id, notes, created_by
    ) VALUES (
      v_item.product_id, v_item.quantity, 'out', p_order_id,
      'Order processed: ' || p_order_id, p_user_id
    );
  END LOOP;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.process_order_inventory(uuid, uuid) FROM anon;