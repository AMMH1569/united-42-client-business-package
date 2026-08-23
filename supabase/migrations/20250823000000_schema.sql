-- 1. Create Enums
CREATE TYPE public.order_status AS ENUM ('placed', 'verified', 'shipping', 'delivered', 'cancelled');
CREATE TYPE public.payment_method AS ENUM ('bank_transfer', 'kbz_pay', 'cash_on_delivery');

-- 2. Create Tables
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.brands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    country TEXT,
    logo_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    brand_id UUID REFERENCES public.brands(id),
    category_id UUID REFERENCES public.categories(id),
    images TEXT[] DEFAULT '{}',
    volume_ml INTEGER,
    abv NUMERIC(4,1),
    country TEXT,
    origin TEXT,
    in_stock BOOLEAN DEFAULT TRUE,
    featured BOOLEAN DEFAULT FALSE,
    base_price_usd NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.price_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    min_qty INTEGER NOT NULL,
    max_qty INTEGER,
    unit_price_usd NUMERIC(10,2) NOT NULL,
    label TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT NOT NULL UNIQUE,
    status public.order_status NOT NULL DEFAULT 'placed',
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    delivery_address TEXT NOT NULL,
    delivery_city TEXT NOT NULL,
    delivery_notes TEXT,
    payment_method public.payment_method NOT NULL,
    payment_proof_url TEXT,
    usd_mmk_rate NUMERIC(10,2) NOT NULL,
    total_amount_usd NUMERIC(10,2) NOT NULL,
    total_amount_mmk NUMERIC(12,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id),
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price_usd NUMERIC(10,2) NOT NULL,
    total_price_usd NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.promotions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    link_url TEXT,
    starts_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Grant Privileges
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.brands TO anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT SELECT ON public.price_tiers TO anon, authenticated;
GRANT SELECT ON public.promotions TO anon, authenticated;
GRANT SELECT ON public.settings TO anon, authenticated;

GRANT INSERT ON public.orders TO anon, authenticated;
GRANT INSERT ON public.order_items TO anon, authenticated;

GRANT SELECT ON public.orders TO authenticated;
GRANT SELECT ON public.order_items TO authenticated;

GRANT ALL ON public.categories TO service_role;
GRANT ALL ON public.brands TO service_role;
GRANT ALL ON public.products TO service_role;
GRANT ALL ON public.price_tiers TO service_role;
GRANT ALL ON public.orders TO service_role;
GRANT ALL ON public.order_items TO service_role;
GRANT ALL ON public.promotions TO service_role;
GRANT ALL ON public.settings TO service_role;

-- 4. Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- 5. Policies
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Public read brands" ON public.brands FOR SELECT USING (true);
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Public read price tiers" ON public.price_tiers FOR SELECT USING (true);
CREATE POLICY "Public read promotions" ON public.promotions FOR SELECT USING (true);
CREATE POLICY "Public read settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Anyone can create orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can create order items" ON public.order_items FOR INSERT WITH CHECK (true);

-- 6. Seed Data
INSERT INTO public.settings (key, value) VALUES ('usd_mmk_rate', '{"rate": 5000}');
INSERT INTO public.settings (key, value) VALUES ('contact_info', '{"phone": "+959...", "viber": "...", "facebook": "..."}');
INSERT INTO public.settings (key, value) VALUES ('ai_enabled', '{"enabled": true}');

INSERT INTO public.categories (name, slug, description) VALUES
('Whisky', 'whisky', 'Premium Scotch, Bourbon and more'),
('Cognac', 'cognac', 'Finest French Cognacs'),
('Wines & Champagnes', 'wines-champagnes', 'Selected vineyards from around the world'),
('Baijiu', 'baijiu', 'Traditional Chinese Spirit'),
('Spirits & Sake', 'spirits-sake', 'Japanese Sake and international spirits'),
('Gin', 'gin', 'Artisan and botanical Gins'),
('Liqueurs', 'liqueurs', 'Sweet and herbal liqueurs'),
('Tequila', 'tequila', 'Premium Blue Agave Tequilas'),
('Vodka', 'vodka', 'Pure and smooth vodkas'),
('Rum', 'rum', 'Caribbean and aged rums'),
('Brandy', 'brandy', 'Classic Brandies'),
('Spirits — Others', 'spirits-others', 'Unique spirits from across the globe');
