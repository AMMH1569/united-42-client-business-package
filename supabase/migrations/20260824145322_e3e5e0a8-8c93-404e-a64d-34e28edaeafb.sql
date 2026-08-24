-- Add is_main column to product_images
ALTER TABLE public.product_images ADD COLUMN IF NOT EXISTS is_main boolean DEFAULT false;

-- Ensure RLS is enabled
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

-- Grant permissions to authenticated and anon users for reading
GRANT SELECT ON public.product_images TO authenticated;
GRANT SELECT ON public.product_images TO anon;
GRANT ALL ON public.product_images TO service_role;

-- Policy for viewing images
DROP POLICY IF EXISTS "Public can view product images" ON public.product_images;
CREATE POLICY "Public can view product images" 
ON public.product_images FOR SELECT 
USING (true);
