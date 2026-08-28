GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;

DROP POLICY IF EXISTS "Public collections are viewable by everyone" ON public.collections;
CREATE POLICY "Published collections are viewable by everyone"
  ON public.collections FOR SELECT
  USING (is_published = true);

DROP POLICY IF EXISTS "Admins can view all collections" ON public.collections;
CREATE POLICY "Admins can view all collections"
  ON public.collections FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));