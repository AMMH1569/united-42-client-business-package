-- 1. Order receipts (System 1)
CREATE TABLE public.order_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  receipt_number text NOT NULL UNIQUE,
  generated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.order_receipts TO authenticated;
GRANT ALL ON public.order_receipts TO service_role;

ALTER TABLE public.order_receipts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view receipts for their own orders"
ON public.order_receipts FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_receipts.order_id AND o.user_id = auth.uid())
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admins can create order receipts"
ON public.order_receipts FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update order receipts"
ON public.order_receipts FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_order_receipts_updated_at
BEFORE UPDATE ON public.order_receipts
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 2. Standalone receipts (System 2)
CREATE SEQUENCE IF NOT EXISTS public.standalone_receipt_seq;

CREATE TABLE public.receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number text NOT NULL UNIQUE,
  source_type text NOT NULL DEFAULT 'standalone',
  business_name text NOT NULL DEFAULT 'UNITED 42',
  business_logo_url text,
  business_address text,
  business_phone text,
  business_email text,
  business_website text,
  business_tax_id text,
  customer_name text NOT NULL DEFAULT '',
  customer_company text,
  customer_phone text,
  customer_email text,
  customer_address text,
  receipt_title text NOT NULL DEFAULT 'PAYMENT RECEIPT',
  receipt_date date NOT NULL DEFAULT CURRENT_DATE,
  payment_date date,
  currency text NOT NULL DEFAULT 'MMK',
  payment_method text NOT NULL DEFAULT 'Cash',
  payment_status text NOT NULL DEFAULT 'paid',
  subtotal numeric NOT NULL DEFAULT 0,
  discount numeric NOT NULL DEFAULT 0,
  tax numeric NOT NULL DEFAULT 0,
  shipping numeric NOT NULL DEFAULT 0,
  total_amount numeric NOT NULL DEFAULT 0,
  amount_received numeric NOT NULL DEFAULT 0,
  balance numeric NOT NULL DEFAULT 0,
  notes text,
  footer_text text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.receipts TO authenticated;
GRANT ALL ON public.receipts TO service_role;

ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage standalone receipts"
ON public.receipts FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_receipts_updated_at
BEFORE UPDATE ON public.receipts
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE public.receipt_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_id uuid NOT NULL REFERENCES public.receipts(id) ON DELETE CASCADE,
  description text NOT NULL DEFAULT '',
  quantity numeric NOT NULL DEFAULT 1,
  unit_price numeric NOT NULL DEFAULT 0,
  amount numeric NOT NULL DEFAULT 0,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_receipt_items_receipt_id ON public.receipt_items(receipt_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.receipt_items TO authenticated;
GRANT ALL ON public.receipt_items TO service_role;

ALTER TABLE public.receipt_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage standalone receipt items"
ON public.receipt_items FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 3. Collision-safe standalone receipt numbering
CREATE OR REPLACE FUNCTION public.next_standalone_receipt_number()
RETURNS text
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 'RCP-' || to_char(now(), 'YYYY') || '-' ||
         lpad(nextval('public.standalone_receipt_seq')::text, 6, '0');
$$;

REVOKE ALL ON FUNCTION public.next_standalone_receipt_number() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.next_standalone_receipt_number() TO authenticated, service_role;