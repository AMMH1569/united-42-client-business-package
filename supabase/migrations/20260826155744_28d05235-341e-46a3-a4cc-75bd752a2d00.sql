CREATE POLICY "Admins can upload product media"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'product-media'
  AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
);

CREATE POLICY "Admins can update product media"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'product-media'
  AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
);

CREATE POLICY "Admins can delete product media"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'product-media'
  AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
);

CREATE POLICY "Admins can read product media"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'product-media'
  AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
);