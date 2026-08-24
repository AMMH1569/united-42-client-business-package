-- Ensure grants are correct
GRANT ALL ON public.carts TO authenticated;
GRANT ALL ON public.carts TO service_role;

-- Re-enable RLS
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;

-- Reset and re-create policies with explicit auth.uid() check
DO $$
BEGIN
    DROP POLICY IF EXISTS "Public can create carts" ON public.carts;
    DROP POLICY IF EXISTS "Authenticated users can create their own cart" ON public.carts;
    DROP POLICY IF EXISTS "Authenticated users can view their own cart" ON public.carts;
    DROP POLICY IF EXISTS "Authenticated users can update their own cart" ON public.carts;
    DROP POLICY IF EXISTS "Authenticated users can delete their own cart" ON public.carts;
END $$;

-- Policy for INSERT: Authenticated users can only insert rows where user_id is their own UUID
CREATE POLICY "Authenticated users can create their own cart"
ON public.carts
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Policy for SELECT: Authenticated users can only see their own cart
CREATE POLICY "Authenticated users can view their own cart"
ON public.carts
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Policy for UPDATE: Authenticated users can only update their own cart
CREATE POLICY "Authenticated users can update their own cart"
ON public.carts
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Policy for DELETE: Authenticated users can only delete their own cart
CREATE POLICY "Authenticated users can delete their own cart"
ON public.carts
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);