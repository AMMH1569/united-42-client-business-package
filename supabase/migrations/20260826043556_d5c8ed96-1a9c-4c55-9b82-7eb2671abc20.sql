-- 1. has_role: switch from SECURITY DEFINER to SECURITY INVOKER
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$function$;

-- 2. collections: standardize on has_role()
DROP POLICY IF EXISTS "Public collections are viewable by everyone" ON public.collections;
CREATE POLICY "Public collections are viewable by everyone"
ON public.collections
FOR SELECT
USING (
  is_published = true
  OR has_role(auth.uid(), 'admin'::app_role)
  OR has_role(auth.uid(), 'super_admin'::app_role)
);

-- 3. kbz_pay_settings: no anonymous access to merchant account identifiers
DROP POLICY IF EXISTS "Public can view active kbz pay settings" ON public.kbz_pay_settings;
CREATE POLICY "Signed-in users can view active kbz pay settings"
ON public.kbz_pay_settings
FOR SELECT
TO authenticated
USING (is_active = true);
REVOKE SELECT ON public.kbz_pay_settings FROM anon;

-- 4. payment-proofs storage: enforce order ownership on upload and read
DROP POLICY IF EXISTS "Users can upload own payment proofs" ON storage.objects;
CREATE POLICY "Users can upload own payment proofs"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'payment-proofs'
  AND (storage.foldername(name))[1] = (auth.uid())::text
  AND (storage.foldername(name))[2] IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id::text = (storage.foldername(name))[2]
      AND o.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Owners and admins read payment proofs" ON storage.objects;
CREATE POLICY "Owners and admins read payment proofs"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'payment-proofs'
  AND (
    has_role(auth.uid(), 'admin'::app_role)
    OR (
      (storage.foldername(name))[1] = (auth.uid())::text
      AND EXISTS (
        SELECT 1 FROM public.orders o
        WHERE o.id::text = (storage.foldername(name))[2]
          AND o.user_id = auth.uid()
      )
    )
  )
);