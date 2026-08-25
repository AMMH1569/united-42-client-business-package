-- 1. Profiles: no longer world-readable
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));
REVOKE SELECT ON public.profiles FROM anon;

-- 2. Payment proof storage: owner-scoped paths
DROP POLICY IF EXISTS "Owners and admins read payment proofs" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload payment proofs" ON storage.objects;

CREATE POLICY "Owners and admins read payment proofs"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (
      public.has_role(auth.uid(), 'admin')
      OR (storage.foldername(name))[1] = auth.uid()::text
    )
  );

CREATE POLICY "Users can upload own payment proofs"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 3. Privileged inventory function must not be client-callable
REVOKE EXECUTE ON FUNCTION public.process_order_inventory(uuid, uuid) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.process_order_inventory(uuid, uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.process_order_inventory(uuid, uuid) FROM PUBLIC;