-- Restrict merchant payment account details to admins only
DROP POLICY IF EXISTS "Signed-in users can view active kbz pay settings" ON public.kbz_pay_settings;
CREATE POLICY "Admins can view kbz pay settings"
  ON public.kbz_pay_settings FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Ownership-scoped UPDATE/DELETE for payment proof files
DROP POLICY IF EXISTS "Owners and admins update payment proofs" ON storage.objects;
CREATE POLICY "Owners and admins update payment proofs"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'payment-proofs' AND (
      public.has_role(auth.uid(), 'admin') OR (
        (storage.foldername(name))[1] = auth.uid()::text
        AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id::text = (storage.foldername(name))[2] AND o.user_id = auth.uid())
      )
    )
  )
  WITH CHECK (
    bucket_id = 'payment-proofs' AND (
      public.has_role(auth.uid(), 'admin') OR (
        (storage.foldername(name))[1] = auth.uid()::text
        AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id::text = (storage.foldername(name))[2] AND o.user_id = auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS "Owners and admins delete payment proofs" ON storage.objects;
CREATE POLICY "Owners and admins delete payment proofs"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'payment-proofs' AND (
      public.has_role(auth.uid(), 'admin') OR (
        (storage.foldername(name))[1] = auth.uid()::text
        AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id::text = (storage.foldername(name))[2] AND o.user_id = auth.uid())
      )
    )
  );