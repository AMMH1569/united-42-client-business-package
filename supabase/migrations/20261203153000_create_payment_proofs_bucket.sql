INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'payment-proofs',
  'payment-proofs',
  false,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

ALTER TABLE public.payment_proofs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.payment_proofs FROM anon, authenticated;
GRANT SELECT, INSERT ON public.payment_proofs TO authenticated;

DROP POLICY IF EXISTS allow_all_admin ON public.payment_proofs;
DROP POLICY IF EXISTS allow_read_anon ON public.payment_proofs;
DROP POLICY IF EXISTS "Users can manage own payment proofs" ON public.payment_proofs;
DROP POLICY IF EXISTS "View own or admin payment proofs" ON public.payment_proofs;
DROP POLICY IF EXISTS "Insert own payment proofs" ON public.payment_proofs;

CREATE POLICY "View own or admin payment proofs"
  ON public.payment_proofs FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.payments p
      JOIN public.orders o ON o.id = p.order_id
      WHERE p.id = payment_proofs.payment_id
        AND (
          o.user_id = auth.uid()
          OR public.has_role(auth.uid(), 'admin'::public.app_role)
          OR public.has_role(auth.uid(), 'super_admin'::public.app_role)
        )
    )
  );

CREATE POLICY "Insert own payment proofs"
  ON public.payment_proofs FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.payments p
      JOIN public.orders o ON o.id = p.order_id
      WHERE p.id = payment_proofs.payment_id
        AND o.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Owners and admins read payment proofs" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own payment proofs" ON storage.objects;

CREATE POLICY "Owners and admins read payment proofs"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      OR public.has_role(auth.uid(), 'super_admin'::public.app_role)
      OR (
        (storage.foldername(name))[1] = auth.uid()::text
        AND EXISTS (
          SELECT 1
          FROM public.payment_proofs pp
          JOIN public.payments p ON p.id = pp.payment_id
          JOIN public.orders o ON o.id = p.order_id
          WHERE pp.image_url = storage.objects.name
            AND o.user_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Users can upload own payment proofs"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND (storage.foldername(name))[2] IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE o.id::text = (storage.foldername(name))[2]
        AND o.user_id = auth.uid()
    )
  );
