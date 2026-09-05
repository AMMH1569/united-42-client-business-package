CREATE TABLE public.job_secrets (
  key text PRIMARY KEY,
  secret text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.job_secrets FROM anon, authenticated;
GRANT ALL ON public.job_secrets TO service_role;
ALTER TABLE public.job_secrets ENABLE ROW LEVEL SECURITY;
INSERT INTO public.job_secrets (key, secret)
VALUES ('auto-backup', encode(gen_random_bytes(32), 'hex'));