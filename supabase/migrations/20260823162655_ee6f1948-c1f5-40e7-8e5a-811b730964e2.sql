-- 2. Permissions system
CREATE TABLE IF NOT EXISTS public.permissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text UNIQUE NOT NULL,
    description text,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    role public.app_role NOT NULL,
    permission_id uuid REFERENCES public.permissions(id) ON DELETE CASCADE NOT NULL,
    UNIQUE (role, permission_id)
);

GRANT SELECT ON public.permissions TO authenticated;
GRANT ALL ON public.permissions TO service_role;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone can view permissions" ON public.permissions FOR SELECT TO authenticated USING (true);

GRANT SELECT ON public.role_permissions TO authenticated;
GRANT ALL ON public.role_permissions TO service_role;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone can view role_permissions" ON public.role_permissions FOR SELECT TO authenticated USING (true);

-- 3. Product Details
CREATE TABLE IF NOT EXISTS public.product_images (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    url text NOT NULL,
    alt_text text,
    display_order integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.product_specifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    key text NOT NULL,
    value text NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- 4. Inventory
CREATE TABLE IF NOT EXISTS public.inventory_transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    quantity integer NOT NULL,
    type text NOT NULL, -- 'in', 'out', 'adjustment', 'sale', 'return'
    reference_id uuid, -- link to order_id or other record
    notes text,
    created_by uuid REFERENCES auth.users(id),
    created_at timestamptz DEFAULT now()
);

-- 5. Shopping Cart (Server-side)
CREATE TABLE IF NOT EXISTS public.carts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cart_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id uuid REFERENCES public.carts(id) ON DELETE CASCADE NOT NULL,
    product_id uuid REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    quantity integer NOT NULL DEFAULT 1,
    purchasing_mode text DEFAULT 'retail', -- 'retail', 'wholesale'
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(cart_id, product_id, purchasing_mode)
);

-- 6. Payment & Verification
CREATE TABLE IF NOT EXISTS public.payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    amount numeric NOT NULL,
    currency text NOT NULL,
    method text NOT NULL,
    status text DEFAULT 'pending', -- 'pending', 'verified', 'rejected'
    transaction_id text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payment_proofs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id uuid REFERENCES public.payments(id) ON DELETE CASCADE NOT NULL,
    image_url text NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- 7. Order Status History
CREATE TABLE IF NOT EXISTS public.order_status_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    status public.order_status NOT NULL,
    notes text,
    created_by uuid REFERENCES auth.users(id),
    created_at timestamptz DEFAULT now()
);

-- 8. Content Expansion
CREATE TABLE IF NOT EXISTS public.article_categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text UNIQUE NOT NULL,
    slug text UNIQUE NOT NULL,
    description text,
    created_at timestamptz DEFAULT now()
);

ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.article_categories(id);

-- 9. Support & AI
CREATE TABLE IF NOT EXISTS public.support_conversations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    guest_email text,
    status text DEFAULT 'active',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.support_messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid REFERENCES public.support_conversations(id) ON DELETE CASCADE NOT NULL,
    sender_type text NOT NULL, -- 'user', 'ai', 'admin'
    content text NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- 10. Specialized Settings
CREATE TABLE IF NOT EXISTS public.kbz_pay_settings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_name text,
    merchant_id text,
    qr_code_url text,
    instructions text,
    is_active boolean DEFAULT true,
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.seo_settings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    page_path text UNIQUE NOT NULL,
    title text,
    description text,
    keywords text,
    og_image text,
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_settings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    phone text,
    viber text,
    facebook text,
    email text,
    address text,
    working_hours text,
    updated_at timestamptz DEFAULT now()
);

-- 11. Security & RLS
-- Product Details
GRANT SELECT ON public.product_images TO anon, authenticated;
GRANT ALL ON public.product_images TO service_role;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view product images" ON public.product_images FOR SELECT USING (true);

GRANT SELECT ON public.product_specifications TO anon, authenticated;
GRANT ALL ON public.product_specifications TO service_role;
ALTER TABLE public.product_specifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view product specifications" ON public.product_specifications FOR SELECT USING (true);

-- Inventory
GRANT SELECT ON public.inventory_transactions TO authenticated;
GRANT ALL ON public.inventory_transactions TO service_role;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view inventory transactions" ON public.inventory_transactions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

-- Carts
GRANT ALL ON public.carts TO authenticated;
GRANT ALL ON public.carts TO service_role;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own cart" ON public.carts FOR ALL TO authenticated USING (auth.uid() = user_id);

GRANT ALL ON public.cart_items TO authenticated;
GRANT ALL ON public.cart_items TO service_role;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own cart items" ON public.cart_items FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.carts WHERE id = cart_id AND user_id = auth.uid()));

-- Payments
GRANT ALL ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own payments" ON public.payments FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND (customer_email = auth.email())));

GRANT ALL ON public.payment_proofs TO authenticated;
GRANT ALL ON public.payment_proofs TO service_role;
ALTER TABLE public.payment_proofs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own payment proofs" ON public.payment_proofs FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.payments p JOIN public.orders o ON p.order_id = o.id WHERE p.id = payment_id AND (o.customer_email = auth.email())));

-- Order History
GRANT SELECT ON public.order_status_history TO authenticated;
GRANT ALL ON public.order_status_history TO service_role;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own order history" ON public.order_status_history FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND (customer_email = auth.email())));

-- Support
GRANT ALL ON public.support_conversations TO authenticated;
GRANT ALL ON public.support_conversations TO service_role;
ALTER TABLE public.support_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own conversations" ON public.support_conversations FOR ALL TO authenticated USING (auth.uid() = user_id);

GRANT ALL ON public.support_messages TO authenticated;
GRANT ALL ON public.support_messages TO service_role;
ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own support messages" ON public.support_messages FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.support_conversations WHERE id = conversation_id AND user_id = auth.uid()));

-- Settings
GRANT SELECT ON public.kbz_pay_settings TO anon, authenticated;
GRANT SELECT ON public.seo_settings TO anon, authenticated;
GRANT SELECT ON public.contact_settings TO anon, authenticated;
GRANT ALL ON public.kbz_pay_settings TO service_role;
GRANT ALL ON public.seo_settings TO service_role;
GRANT ALL ON public.contact_settings TO service_role;

ALTER TABLE public.kbz_pay_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active kbz pay settings" ON public.kbz_pay_settings FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view seo settings" ON public.seo_settings FOR SELECT USING (true);
CREATE POLICY "Public can view contact settings" ON public.contact_settings FOR SELECT USING (true);

-- 12. Indexes
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON public.orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone);
CREATE INDEX IF NOT EXISTS idx_cart_items_cart_id ON public.cart_items(cart_id);
CREATE INDEX IF NOT EXISTS idx_inventory_transactions_product_id ON public.inventory_transactions(product_id);
CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_published ON public.articles(published);

-- 13. Update handle_updated_at triggers
CREATE TRIGGER update_carts_updated_at BEFORE UPDATE ON public.carts FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_cart_items_updated_at BEFORE UPDATE ON public.cart_items FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_support_conversations_updated_at BEFORE UPDATE ON public.support_conversations FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_kbz_pay_settings_updated_at BEFORE UPDATE ON public.kbz_pay_settings FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_seo_settings_updated_at BEFORE UPDATE ON public.seo_settings FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_contact_settings_updated_at BEFORE UPDATE ON public.contact_settings FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();