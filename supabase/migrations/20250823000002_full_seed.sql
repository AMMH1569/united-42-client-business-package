-- Seed Brands
INSERT INTO public.brands (name, slug, country) VALUES
('Macallan', 'macallan', 'Scotland'),
('Hennessy', 'hennessy', 'France'),
('Moët & Chandon', 'moet-chandon', 'France'),
('Moutai', 'moutai', 'China'),
('Hibiki', 'hibiki', 'Japan'),
('Hendrick''s', 'hendricks', 'Scotland'),
('Patrón', 'patron', 'Mexico'),
('Grey Goose', 'grey-goose', 'France'),
('Mount Gay', 'mount-gay', 'Barbados'),
('Martell', 'martell', 'France')
ON CONFLICT (slug) DO NOTHING;

-- Helper to get brand and category IDs would be nice, but we'll use subqueries
-- Seed some products for Whisky
INSERT INTO public.products (name, slug, description, brand_id, category_id, base_price_usd, volume_ml, abv, country, origin, featured)
SELECT 
    'Macallan 12 Year Old Double Cask', 
    'macallan-12-double-cask', 
    'A fully rounded single malt in perfect balance.',
    (SELECT id FROM public.brands WHERE slug = 'macallan'),
    (SELECT id FROM public.categories WHERE slug = 'whisky'),
    85.00, 700, 40.0, 'Scotland', 'Speyside', true
ON CONFLICT (slug) DO NOTHING;

-- Add Tiers for the product
INSERT INTO public.price_tiers (product_id, min_qty, max_qty, unit_price_usd, label)
SELECT 
    id, 1, 4, 85.00, 'Standard'
FROM public.products WHERE slug = 'macallan-12-double-cask'
ON CONFLICT DO NOTHING;

INSERT INTO public.price_tiers (product_id, min_qty, max_qty, unit_price_usd, label)
SELECT 
    id, 5, 9, 80.00, 'Bulk'
FROM public.products WHERE slug = 'macallan-12-double-cask'
ON CONFLICT DO NOTHING;

INSERT INTO public.price_tiers (product_id, min_qty, max_qty, unit_price_usd, label)
SELECT 
    id, 10, NULL, 75.00, 'Case'
FROM public.products WHERE slug = 'macallan-12-double-cask'
ON CONFLICT DO NOTHING;

INSERT INTO public.price_tiers (product_id, min_qty, max_qty, unit_price_usd, label)
SELECT 
    id, 1, NULL, 70.00, 'Wholesale'
FROM public.products WHERE slug = 'macallan-12-double-cask'
ON CONFLICT DO NOTHING;
