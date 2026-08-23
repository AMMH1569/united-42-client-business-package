
-- Fix RLS policy for user_roles
CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Fix search path for handle_updated_at
ALTER FUNCTION public.handle_updated_at() SET search_path = public;

-- Revoke public execution of has_role and handle_updated_at
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM public;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.handle_updated_at() FROM public;
GRANT EXECUTE ON FUNCTION public.handle_updated_at() TO authenticated, service_role;
