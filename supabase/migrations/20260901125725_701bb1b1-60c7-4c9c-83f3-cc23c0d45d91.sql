DROP POLICY "Users update own unconfirmed payments" ON public.payments;
CREATE POLICY "Users update own unconfirmed payments" ON public.payments
FOR UPDATE TO authenticated
USING ((status IS DISTINCT FROM 'confirmed') AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = payments.order_id AND o.user_id = auth.uid()))
WITH CHECK (status IN ('pending','rejected') AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = payments.order_id AND o.user_id = auth.uid()));

DROP POLICY "Everyone can view permissions" ON public.permissions;
CREATE POLICY "Admins can view permissions" ON public.permissions
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY "Everyone can view role_permissions" ON public.role_permissions;
CREATE POLICY "Admins can view role_permissions" ON public.role_permissions
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));