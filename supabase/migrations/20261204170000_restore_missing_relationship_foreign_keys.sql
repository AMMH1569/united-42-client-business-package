-- Repair the relationships used by admin and storefront queries.
-- Nullable ownership references are cleared when their profile no longer exists.
UPDATE public.orders AS o
SET user_id = NULL
WHERE o.user_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.profiles AS p WHERE p.id = o.user_id);

UPDATE public.exchange_rates AS er
SET updated_by = NULL
WHERE er.updated_by IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.profiles AS p WHERE p.id = er.updated_by);

UPDATE public.order_status_history AS osh
SET created_by = NULL
WHERE osh.created_by IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.profiles AS p WHERE p.id = osh.created_by);

-- Non-null business-history orphans are reported and block migration; they are
-- not silently deleted. Repair these rows manually before retrying migration.
DO $$
DECLARE
  orphan_count bigint;
  orphan_ids text;
BEGIN
  SELECT count(*), string_agg(id::text, ', ' ORDER BY id)
    INTO orphan_count, orphan_ids
  FROM (
    SELECT it.id
    FROM public.inventory_transactions AS it
    LEFT JOIN public.products AS p ON p.id = it.product_id
    WHERE p.id IS NULL
    ORDER BY it.id
    LIMIT 100
  ) AS orphaned;
  IF orphan_count > 0 THEN
    RAISE EXCEPTION 'inventory_transactions.product_id has orphan rows (first 100): %', orphan_ids;
  END IF;

  SELECT count(*), string_agg(id::text, ', ' ORDER BY id)
    INTO orphan_count, orphan_ids
  FROM (
    SELECT pay.id
    FROM public.payments AS pay
    LEFT JOIN public.orders AS o ON o.id = pay.order_id
    WHERE o.id IS NULL
    ORDER BY pay.id
    LIMIT 100
  ) AS orphaned;
  IF orphan_count > 0 THEN
    RAISE EXCEPTION 'payments.order_id has orphan rows (first 100): %', orphan_ids;
  END IF;

  SELECT count(*), string_agg(id::text, ', ' ORDER BY id)
    INTO orphan_count, orphan_ids
  FROM (
    SELECT r.id
    FROM public.order_receipts AS r
    LEFT JOIN public.orders AS o ON o.id = r.order_id
    WHERE o.id IS NULL
    ORDER BY r.id
    LIMIT 100
  ) AS orphaned;
  IF orphan_count > 0 THEN
    RAISE EXCEPTION 'order_receipts.order_id has orphan rows (first 100): %', orphan_ids;
  END IF;

  SELECT count(*), string_agg(id::text, ', ' ORDER BY id)
    INTO orphan_count, orphan_ids
  FROM (
    SELECT osh.id
    FROM public.order_status_history AS osh
    LEFT JOIN public.orders AS o ON o.id = osh.order_id
    WHERE o.id IS NULL
    ORDER BY osh.id
    LIMIT 100
  ) AS orphaned;
  IF orphan_count > 0 THEN
    RAISE EXCEPTION 'order_status_history.order_id has orphan rows (first 100): %', orphan_ids;
  END IF;
END;
$$;

-- promotion_products is a join table; remove only rows without either parent.
DELETE FROM public.promotion_products AS pp
WHERE NOT EXISTS (SELECT 1 FROM public.promotions AS p WHERE p.id = pp.promotion_id)
   OR NOT EXISTS (SELECT 1 FROM public.products AS p WHERE p.id = pp.product_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'orders_user_id_profiles_fkey'
      AND conrelid = 'public.orders'::regclass
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_user_id_profiles_fkey
      FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'inventory_transactions_product_id_fkey'
      AND conrelid = 'public.inventory_transactions'::regclass
  ) THEN
    ALTER TABLE public.inventory_transactions
      ADD CONSTRAINT inventory_transactions_product_id_fkey
      FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE RESTRICT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'payments_order_id_fkey'
      AND conrelid = 'public.payments'::regclass
  ) THEN
    ALTER TABLE public.payments
      ADD CONSTRAINT payments_order_id_fkey
      FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE RESTRICT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'order_receipts_order_id_fkey'
      AND conrelid = 'public.order_receipts'::regclass
  ) THEN
    ALTER TABLE public.order_receipts
      ADD CONSTRAINT order_receipts_order_id_fkey
      FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE RESTRICT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'exchange_rates_updated_by_fkey'
      AND conrelid = 'public.exchange_rates'::regclass
  ) THEN
    ALTER TABLE public.exchange_rates
      ADD CONSTRAINT exchange_rates_updated_by_fkey
      FOREIGN KEY (updated_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'promotion_products_promotion_id_fkey'
      AND conrelid = 'public.promotion_products'::regclass
  ) THEN
    ALTER TABLE public.promotion_products
      ADD CONSTRAINT promotion_products_promotion_id_fkey
      FOREIGN KEY (promotion_id) REFERENCES public.promotions(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'promotion_products_product_id_fkey'
      AND conrelid = 'public.promotion_products'::regclass
  ) THEN
    ALTER TABLE public.promotion_products
      ADD CONSTRAINT promotion_products_product_id_fkey
      FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'order_status_history_created_by_profiles_fkey'
      AND conrelid = 'public.order_status_history'::regclass
  ) THEN
    ALTER TABLE public.order_status_history
      ADD CONSTRAINT order_status_history_created_by_profiles_fkey
      FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'order_status_history_order_id_fkey'
      AND conrelid = 'public.order_status_history'::regclass
  ) THEN
    ALTER TABLE public.order_status_history
      ADD CONSTRAINT order_status_history_order_id_fkey
      FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_inventory_tx_product_id ON public.inventory_transactions(product_id);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_order_receipts_order_id ON public.order_receipts(order_id);
CREATE INDEX IF NOT EXISTS idx_exchange_rates_updated_by ON public.exchange_rates(updated_by);
CREATE INDEX IF NOT EXISTS idx_promotion_products_promotion_id ON public.promotion_products(promotion_id);
CREATE INDEX IF NOT EXISTS idx_promotion_products_product_id ON public.promotion_products(product_id);
CREATE INDEX IF NOT EXISTS idx_order_status_history_created_by ON public.order_status_history(created_by);
CREATE INDEX IF NOT EXISTS idx_order_status_history_order_id ON public.order_status_history(order_id);

NOTIFY pgrst, 'reload schema';
