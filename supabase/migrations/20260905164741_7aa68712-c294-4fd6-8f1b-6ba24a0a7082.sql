CREATE TABLE public.backups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_type text NOT NULL DEFAULT 'manual',
  status text NOT NULL DEFAULT 'success',
  version text NOT NULL DEFAULT '1',
  record_counts jsonb NOT NULL DEFAULT '{}'::jsonb,
  total_records integer NOT NULL DEFAULT 0,
  snapshot jsonb,
  size_bytes bigint NOT NULL DEFAULT 0,
  error_message text,
  created_by uuid,
  created_by_email text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX backups_created_at_idx ON public.backups (created_at DESC);
GRANT SELECT ON public.backups TO authenticated;
GRANT ALL ON public.backups TO service_role;
ALTER TABLE public.backups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read backups" ON public.backups FOR SELECT TO authenticated USING (true);

CREATE TABLE public.restore_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_id uuid REFERENCES public.backups(id) ON DELETE SET NULL,
  mode text NOT NULL,
  status text NOT NULL,
  summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  performed_by uuid,
  performed_by_email text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX restore_events_created_at_idx ON public.restore_events (created_at DESC);
GRANT SELECT ON public.restore_events TO authenticated;
GRANT ALL ON public.restore_events TO service_role;
ALTER TABLE public.restore_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read restore events" ON public.restore_events FOR SELECT TO authenticated USING (true);

CREATE TABLE public.system_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);
GRANT SELECT ON public.system_settings TO authenticated;
GRANT ALL ON public.system_settings TO service_role;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read system settings" ON public.system_settings FOR SELECT TO authenticated USING (true);
INSERT INTO public.system_settings (key, value)
VALUES ('backup', '{"auto_enabled": true, "retention_count": 30}'::jsonb);

CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  actor_email text,
  action text NOT NULL,
  entity text,
  entity_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_logs_created_at_idx ON public.audit_logs (created_at DESC);
GRANT SELECT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read audit logs" ON public.audit_logs FOR SELECT TO authenticated USING (true);