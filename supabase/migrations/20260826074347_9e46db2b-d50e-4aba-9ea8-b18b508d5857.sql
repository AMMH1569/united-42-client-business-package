CREATE POLICY "Admins manage payment assets"
ON storage.objects FOR ALL TO authenticated
USING (bucket_id = 'payment-assets' AND public.has_role(auth.uid(), 'admin'))
WITH CHECK (bucket_id = 'payment-assets' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Authenticated can view payment assets"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'payment-assets');