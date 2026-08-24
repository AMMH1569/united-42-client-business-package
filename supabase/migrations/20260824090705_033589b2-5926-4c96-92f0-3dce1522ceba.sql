-- Ensure grants for cart_items
GRANT ALL ON public.cart_items TO authenticated;
GRANT ALL ON public.cart_items TO service_role;

-- Re-enable RLS
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

-- Reset and re-create policies for cart_items
DO $$
BEGIN
    DROP POLICY IF EXISTS "Users can manage their own cart items" ON public.cart_items;
    DROP POLICY IF EXISTS "Authenticated users can create their own cart items" ON public.cart_items;
    DROP POLICY IF EXISTS "Authenticated users can view their own cart items" ON public.cart_items;
    DROP POLICY IF EXISTS "Authenticated users can update their own cart items" ON public.cart_items;
    DROP POLICY IF EXISTS "Authenticated users can delete their own cart items" ON public.cart_items;
END $$;

-- Policy for INSERT: Users can only add items to carts they own
CREATE POLICY "Authenticated users can create their own cart items"
ON public.cart_items
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.carts
    WHERE id = cart_id AND user_id = auth.uid()
  )
);

-- Policy for SELECT: Users can only see items in their own carts
CREATE POLICY "Authenticated users can view their own cart items"
ON public.cart_items
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.carts
    WHERE id = cart_id AND user_id = auth.uid()
  )
);

-- Policy for UPDATE: Users can only update items in their own carts
CREATE POLICY "Authenticated users can update their own cart items"
ON public.cart_items
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.carts
    WHERE id = cart_id AND user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.carts
    WHERE id = cart_id AND user_id = auth.uid()
  )
);

-- Policy for DELETE: Users can only delete items in their own carts
CREATE POLICY "Authenticated users can delete their own cart items"
ON public.cart_items
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.carts
    WHERE id = cart_id AND user_id = auth.uid()
  )
);