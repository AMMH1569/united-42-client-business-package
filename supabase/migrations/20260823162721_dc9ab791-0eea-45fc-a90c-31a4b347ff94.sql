-- 1. Enable RLS for article_categories
ALTER TABLE public.article_categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.article_categories TO anon, authenticated;
GRANT ALL ON public.article_categories TO service_role;
CREATE POLICY "Public can view article categories" ON public.article_categories FOR SELECT USING (true);

-- 2. Switch handle_updated_at to SECURITY INVOKER
ALTER FUNCTION public.handle_updated_at() SECURITY INVOKER;

-- 3. Review has_role security
-- has_role must be SECURITY DEFINER to read user_roles.
-- We already revoked public, so it's just authenticated and service_role.
-- To satisfy the linter's concern about signed-in users calling it directly,
-- there's not much to do if we want it to work in RLS for authenticated users.
-- But we can ensure handle_updated_at is INVOKER.