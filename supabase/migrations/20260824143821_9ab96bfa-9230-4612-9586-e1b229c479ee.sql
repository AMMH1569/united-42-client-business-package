-- Revoke all to start fresh
REVOKE ALL ON public.carts FROM anon, authenticated;
REVOKE ALL ON public.cart_items FROM anon, authenticated;

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.carts TO authenticated;
GRANT ALL ON public.carts TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.cart_items TO authenticated;
GRANT ALL ON public.cart_items TO service_role;

-- Ensure RLS is enabled
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Authenticated users can view their own cart" ON public.carts;
DROP POLICY IF EXISTS "Authenticated users can create their own cart" ON public.carts;
DROP POLICY IF EXISTS "Authenticated users can update their own cart" ON public.carts;
DROP POLICY IF EXISTS "Authenticated users can delete their own cart" ON public.carts;
DROP POLICY IF EXISTS "Users can manage own cart" ON public.carts;

DROP POLICY IF EXISTS "Authenticated users can view their own cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Authenticated users can create their own cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Authenticated users can update their own cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Authenticated users can delete their own cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Users can manage own cart items" ON public.cart_items;

-- Recreate clean, strict policies for carts
CREATE POLICY "Users can manage own cart"
ON public.carts
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Recreate clean, strict policies for cart_items
CREATE POLICY "Users can manage own cart items"
ON public.cart_items
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.carts
    WHERE carts.id = cart_items.cart_id
    AND carts.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.carts
    WHERE carts.id = cart_items.cart_id
    AND carts.user_id = auth.uid()
  )
);

-- Ensure UNIQUE constraints exist
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'carts_user_id_key') THEN
        ALTER TABLE public.carts ADD CONSTRAINT carts_user_id_key UNIQUE (user_id);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'cart_items_cart_id_product_id_purchasing_mode_key') THEN
        ALTER TABLE public.cart_items ADD CONSTRAINT cart_items_cart_id_product_id_purchasing_mode_key UNIQUE (cart_id, product_id, purchasing_mode);
    END IF;
END $$;
