CREATE OR REPLACE FUNCTION public.next_standalone_receipt_number()
RETURNS text
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT 'RCP-' || to_char(now(), 'YYYY') || '-' ||
         lpad(nextval('public.standalone_receipt_seq')::text, 6, '0');
$$;

REVOKE ALL ON FUNCTION public.next_standalone_receipt_number() FROM PUBLIC;
REVOKE ALL ON SEQUENCE public.standalone_receipt_seq FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.next_standalone_receipt_number() TO authenticated, service_role;
GRANT USAGE, SELECT ON SEQUENCE public.standalone_receipt_seq TO authenticated, service_role;