-- 1. Prevent anonymous execution of security definer helpers
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM anon;
REVOKE EXECUTE ON FUNCTION public.cancel_own_order(uuid, text) FROM anon;

-- 2. Explicit admin-only write policies on user_roles (prevents privilege escalation)
DROP POLICY IF EXISTS "Admins can insert roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can update roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can delete roles" ON public.user_roles;

CREATE POLICY "Admins can insert roles" ON public.user_roles
FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins can update roles" ON public.user_roles
FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins can delete roles" ON public.user_roles
FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

-- 3. Support messages: users may only post as themselves, not as staff
DROP POLICY IF EXISTS "Users can manage own support messages" ON public.support_messages;

CREATE POLICY "Users can view own support messages" ON public.support_messages
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.support_conversations c
  WHERE c.id = support_messages.conversation_id AND c.user_id = auth.uid()
));

CREATE POLICY "Users can send own support messages" ON public.support_messages
FOR INSERT TO authenticated
WITH CHECK (
  sender_type = 'user'
  AND EXISTS (
    SELECT 1 FROM public.support_conversations c
    WHERE c.id = support_messages.conversation_id AND c.user_id = auth.uid()
  )
);

CREATE POLICY "Admins can manage support messages" ON public.support_messages
FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));