GRANT INSERT, UPDATE ON public.kbz_pay_settings TO authenticated;

DROP POLICY IF EXISTS "Admins can insert kbz pay settings" ON public.kbz_pay_settings;
CREATE POLICY "Admins can insert kbz pay settings"
ON public.kbz_pay_settings
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  OR public.has_role(auth.uid(), 'super_admin'::public.app_role)
);

DROP POLICY IF EXISTS "Admins can update kbz pay settings" ON public.kbz_pay_settings;
CREATE POLICY "Admins can update kbz pay settings"
ON public.kbz_pay_settings
FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  OR public.has_role(auth.uid(), 'super_admin'::public.app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  OR public.has_role(auth.uid(), 'super_admin'::public.app_role)
);