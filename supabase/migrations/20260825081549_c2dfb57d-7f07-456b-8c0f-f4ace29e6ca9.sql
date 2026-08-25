CREATE TABLE IF NOT EXISTS public.admin_settings (
  key TEXT PRIMARY KEY,
  value JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_settings TO authenticated;
GRANT ALL ON public.admin_settings TO service_role;
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage settings" ON public.admin_settings;
CREATE POLICY "Admins manage settings" ON public.admin_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.admin_settings (key, value) VALUES
  ('site_name', '"UNITED 42"'::jsonb),
  ('contact_email', '"support@united42.com"'::jsonb),
  ('delivery_fee_mmk', '"5000"'::jsonb),
  ('free_delivery_threshold_usd', '"100"'::jsonb),
  ('low_stock_threshold', '"10"'::jsonb)
ON CONFLICT (key) DO NOTHING;