BEGIN;

-- Keep the Data API closed by default. Only explicitly-public storefront data
-- is granted to anon below; row policies still constrain those reads.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated, PUBLIC;

DO $$
DECLARE
  table_name text;
BEGIN
  FOR table_name IN
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
  END LOOP;
END;
$$;

-- Rebuild the policies on tables where historical policies were permissive or
-- inconsistent. Service-role server functions continue to bypass RLS.
DO $$
DECLARE
  policy_row record;
BEGIN
  FOR policy_row IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = ANY (ARRAY[
        'profiles', 'admin_settings', 'settings', 'kbz_pay_settings',
        'orders', 'order_items', 'order_status_history', 'payments',
        'addresses', 'carts', 'cart_items', 'wishlists', 'wishlist_items',
        'ai_conversations', 'ai_messages', 'audit_logs', 'backup_runs',
        'backups', 'payment_proofs', 'restore_events', 'support_conversations',
        'support_messages', 'system_settings', 'wishlist',
        'products', 'brands', 'categories', 'product_images',
        'product_specifications', 'exchange_rates', 'articles',
        'article_categories', 'collections', 'collection_products',
        'promotions', 'promotion_products', 'promotion_categories',
        'contact_settings', 'seo_settings', 'ai_knowledge', 'price_tiers',
        'user_roles', 'permissions', 'role_permissions',
        'inventory_transactions', 'order_receipts', 'receipts', 'receipt_items'
      ])
  LOOP
    EXECUTE format(
      'DROP POLICY %I ON %I.%I',
      policy_row.policyname,
      policy_row.schemaname,
      policy_row.tablename
    );
  END LOOP;
END;
$$;

-- Public catalog and safe storefront configuration.
GRANT SELECT ON public.products, public.brands, public.categories,
  public.product_images, public.product_specifications, public.exchange_rates,
  public.articles, public.article_categories, public.collections,
  public.collection_products, public.promotions, public.promotion_products,
  public.promotion_categories, public.contact_settings, public.seo_settings
TO anon, authenticated;
GRANT ALL ON public.products, public.brands, public.categories,
  public.collection_products, public.collections, public.promotions,
  public.promotion_products, public.promotion_categories, public.exchange_rates,
  public.contact_settings, public.seo_settings, public.articles,
  public.article_categories
TO authenticated;

DROP POLICY IF EXISTS "Public can read products" ON public.products;
CREATE POLICY "Public can read products" ON public.products
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage products" ON public.products;
CREATE POLICY "Admins manage products" ON public.products
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read brands" ON public.brands;
CREATE POLICY "Public can read brands" ON public.brands
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage brands" ON public.brands;
CREATE POLICY "Admins manage brands" ON public.brands
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read categories" ON public.categories;
CREATE POLICY "Public can read categories" ON public.categories
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage categories" ON public.categories;
CREATE POLICY "Admins manage categories" ON public.categories
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read product images" ON public.product_images;
CREATE POLICY "Public can read product images" ON public.product_images
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage product images" ON public.product_images;
CREATE POLICY "Admins manage product images" ON public.product_images
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read product specifications" ON public.product_specifications;
CREATE POLICY "Public can read product specifications" ON public.product_specifications
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage product specifications" ON public.product_specifications;
CREATE POLICY "Admins manage product specifications" ON public.product_specifications
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read exchange rates" ON public.exchange_rates;
CREATE POLICY "Public can read exchange rates" ON public.exchange_rates
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage exchange rates" ON public.exchange_rates;
CREATE POLICY "Admins manage exchange rates" ON public.exchange_rates
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read published articles" ON public.articles;
CREATE POLICY "Public can read published articles" ON public.articles
  FOR SELECT TO anon, authenticated USING (published IS TRUE);
DROP POLICY IF EXISTS "Admins manage articles" ON public.articles;
CREATE POLICY "Admins manage articles" ON public.articles
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read article categories" ON public.article_categories;
CREATE POLICY "Public can read article categories" ON public.article_categories
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage article categories" ON public.article_categories;
CREATE POLICY "Admins manage article categories" ON public.article_categories
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read published collections" ON public.collections;
CREATE POLICY "Public can read published collections" ON public.collections
  FOR SELECT TO anon, authenticated USING (is_published IS TRUE);
DROP POLICY IF EXISTS "Admins manage collections" ON public.collections;
CREATE POLICY "Admins manage collections" ON public.collections
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read published collection products" ON public.collection_products;
CREATE POLICY "Public can read published collection products" ON public.collection_products
  FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM public.collections c
    WHERE c.id = collection_id AND c.is_published IS TRUE
  ));
DROP POLICY IF EXISTS "Admins manage collection products" ON public.collection_products;
CREATE POLICY "Admins manage collection products" ON public.collection_products
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read active promotions" ON public.promotions;
CREATE POLICY "Public can read active promotions" ON public.promotions
  FOR SELECT TO anon, authenticated
  USING (is_active IS TRUE);
DROP POLICY IF EXISTS "Admins manage promotions" ON public.promotions;
CREATE POLICY "Admins manage promotions" ON public.promotions
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read active promotion products" ON public.promotion_products;
CREATE POLICY "Public can read active promotion products" ON public.promotion_products
  FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM public.promotions p
    WHERE p.id = promotion_id AND p.is_active IS TRUE
  ));
DROP POLICY IF EXISTS "Admins manage promotion products" ON public.promotion_products;
CREATE POLICY "Admins manage promotion products" ON public.promotion_products
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read active promotion categories" ON public.promotion_categories;
CREATE POLICY "Public can read active promotion categories" ON public.promotion_categories
  FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM public.promotions p
    WHERE p.id = promotion_id AND p.is_active IS TRUE
  ));
DROP POLICY IF EXISTS "Admins manage promotion categories" ON public.promotion_categories;
CREATE POLICY "Admins manage promotion categories" ON public.promotion_categories
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read contact settings" ON public.contact_settings;
CREATE POLICY "Public can read contact settings" ON public.contact_settings
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage contact settings" ON public.contact_settings;
CREATE POLICY "Admins manage contact settings" ON public.contact_settings
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Public can read SEO settings" ON public.seo_settings;
CREATE POLICY "Public can read SEO settings" ON public.seo_settings
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage SEO settings" ON public.seo_settings;
CREATE POLICY "Admins manage SEO settings" ON public.seo_settings
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

-- Private application records.
GRANT ALL ON public.profiles, public.admin_settings, public.settings,
  public.kbz_pay_settings, public.orders, public.order_items,
  public.order_status_history, public.payments, public.addresses,
  public.carts, public.cart_items, public.wishlists, public.wishlist_items,
  public.ai_knowledge, public.price_tiers, public.user_roles,
  public.permissions, public.role_permissions, public.inventory_transactions,
  public.order_receipts, public.receipts, public.receipt_items
TO authenticated;
GRANT ALL ON public.ai_conversations, public.ai_messages,
  public.support_conversations, public.support_messages
TO authenticated;
GRANT ALL ON public.payment_proofs TO authenticated;
GRANT SELECT ON public.backups, public.restore_events, public.audit_logs,
  public.backup_runs TO authenticated;

DROP POLICY IF EXISTS "Users read own profile" ON public.profiles;
CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Admins manage profiles" ON public.profiles;
CREATE POLICY "Admins manage profiles" ON public.profiles
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Admins manage admin settings" ON public.admin_settings;
CREATE POLICY "Admins manage admin settings" ON public.admin_settings
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins manage settings" ON public.settings;
CREATE POLICY "Admins manage settings" ON public.settings
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins manage KBZ Pay settings" ON public.kbz_pay_settings;
CREATE POLICY "Admins manage KBZ Pay settings" ON public.kbz_pay_settings
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Users manage own addresses" ON public.addresses;
CREATE POLICY "Users manage own addresses" ON public.addresses
  FOR ALL TO authenticated USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Admins manage addresses" ON public.addresses;
CREATE POLICY "Admins manage addresses" ON public.addresses
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Users manage own carts" ON public.carts;
CREATE POLICY "Users manage own carts" ON public.carts
  FOR ALL TO authenticated USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users manage own cart items" ON public.cart_items;
CREATE POLICY "Users manage own cart items" ON public.cart_items
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid()
  ));

GRANT ALL ON public.wishlists, public.wishlist_items TO authenticated;
DROP POLICY IF EXISTS "Users manage own wishlists" ON public.wishlists;
CREATE POLICY "Users manage own wishlists" ON public.wishlists
  FOR ALL TO authenticated USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users manage own wishlist items" ON public.wishlist_items;
CREATE POLICY "Users manage own wishlist items" ON public.wishlist_items
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND w.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND w.user_id = auth.uid()
  ));

-- The validated server checkout creates customer orders. The missing customer
-- INSERT policies below prevent direct inserts; admin policies retain admin access.
DROP POLICY IF EXISTS "Users insert own orders" ON public.orders;
DROP POLICY IF EXISTS "Users insert own order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can create items for their own orders" ON public.order_items;
DROP POLICY IF EXISTS "Users insert own order history" ON public.order_status_history;
DROP POLICY IF EXISTS "Users read own orders" ON public.orders;
CREATE POLICY "Users read own orders" ON public.orders
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins manage orders" ON public.orders;
CREATE POLICY "Admins manage orders" ON public.orders
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Users read own order items" ON public.order_items;
CREATE POLICY "Users read own order items" ON public.order_items
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id = order_id
      AND (o.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  ));
DROP POLICY IF EXISTS "Admins manage order items" ON public.order_items;
CREATE POLICY "Admins manage order items" ON public.order_items
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Users read own order history" ON public.order_status_history;
CREATE POLICY "Users read own order history" ON public.order_status_history
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id = order_id
      AND (o.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  ));
DROP POLICY IF EXISTS "Admins manage order history" ON public.order_status_history;
CREATE POLICY "Admins manage order history" ON public.order_status_history
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

REVOKE UPDATE ON public.payments FROM authenticated;
GRANT UPDATE (status) ON public.payments TO authenticated;
DROP POLICY IF EXISTS "Users read own payments" ON public.payments;
CREATE POLICY "Users read own payments" ON public.payments
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.orders o WHERE o.id = order_id
      AND (o.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  ));
DROP POLICY IF EXISTS "Users update own pending payments" ON public.payments;
CREATE POLICY "Users update own pending payments" ON public.payments
  FOR UPDATE TO authenticated
  USING (status IS DISTINCT FROM 'confirmed' AND EXISTS (
    SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()
  ))
  WITH CHECK (status IN ('pending', 'rejected') AND EXISTS (
    SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()
  ));
DROP POLICY IF EXISTS "Admins manage payments" ON public.payments;
CREATE POLICY "Admins manage payments" ON public.payments
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Admins manage AI knowledge" ON public.ai_knowledge;
CREATE POLICY "Admins manage AI knowledge" ON public.ai_knowledge
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins manage price tiers" ON public.price_tiers;
CREATE POLICY "Admins manage price tiers" ON public.price_tiers
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Users read own roles" ON public.user_roles;
CREATE POLICY "Users read own roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins manage user roles" ON public.user_roles;
CREATE POLICY "Admins manage user roles" ON public.user_roles
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Admins manage permissions" ON public.permissions;
CREATE POLICY "Admins manage permissions" ON public.permissions
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins manage role permissions" ON public.role_permissions;
CREATE POLICY "Admins manage role permissions" ON public.role_permissions
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins manage inventory transactions" ON public.inventory_transactions;
CREATE POLICY "Admins manage inventory transactions" ON public.inventory_transactions
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Customers read own order receipts" ON public.order_receipts;
CREATE POLICY "Customers read own order receipts" ON public.order_receipts
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()
  ) OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins manage order receipts" ON public.order_receipts;
CREATE POLICY "Admins manage order receipts" ON public.order_receipts
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins manage receipts" ON public.receipts;
CREATE POLICY "Admins manage receipts" ON public.receipts
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins manage receipt items" ON public.receipt_items;
CREATE POLICY "Admins manage receipt items" ON public.receipt_items
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Users manage own AI conversations" ON public.ai_conversations;
CREATE POLICY "Users manage own AI conversations" ON public.ai_conversations
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users manage own AI messages" ON public.ai_messages;
CREATE POLICY "Users manage own AI messages" ON public.ai_messages
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.ai_conversations c
    WHERE c.id = conversation_id AND c.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.ai_conversations c
    WHERE c.id = conversation_id AND c.user_id = auth.uid()
  ));
DROP POLICY IF EXISTS "Admins manage AI conversations" ON public.ai_conversations;
CREATE POLICY "Admins manage AI conversations" ON public.ai_conversations
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins manage AI messages" ON public.ai_messages;
CREATE POLICY "Admins manage AI messages" ON public.ai_messages
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Users manage own support conversations" ON public.support_conversations;
CREATE POLICY "Users manage own support conversations" ON public.support_conversations
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Admins manage support conversations" ON public.support_conversations;
CREATE POLICY "Admins manage support conversations" ON public.support_conversations
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Users read own support messages" ON public.support_messages;
CREATE POLICY "Users read own support messages" ON public.support_messages
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.support_conversations c
    WHERE c.id = conversation_id AND c.user_id = auth.uid()
  ));
DROP POLICY IF EXISTS "Users send own support messages" ON public.support_messages;
CREATE POLICY "Users send own support messages" ON public.support_messages
  FOR INSERT TO authenticated
  WITH CHECK (
    sender_type = 'user'
    AND EXISTS (
      SELECT 1 FROM public.support_conversations c
      WHERE c.id = conversation_id AND c.user_id = auth.uid()
    )
  );
DROP POLICY IF EXISTS "Admins manage support messages" ON public.support_messages;
CREATE POLICY "Admins manage support messages" ON public.support_messages
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS "Admins read backups" ON public.backups;
CREATE POLICY "Admins read backups" ON public.backups
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins read restore events" ON public.restore_events;
CREATE POLICY "Admins read restore events" ON public.restore_events
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins read audit logs" ON public.audit_logs;
CREATE POLICY "Admins read audit logs" ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Admins read backup runs" ON public.backup_runs;
CREATE POLICY "Admins read backup runs" ON public.backup_runs
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
DROP POLICY IF EXISTS "Users read own payment proofs" ON public.payment_proofs;
CREATE POLICY "Users read own payment proofs" ON public.payment_proofs
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1
    FROM public.payments p
    JOIN public.orders o ON o.id = p.order_id
    WHERE p.id = payment_id AND o.user_id = auth.uid()
  ));
DROP POLICY IF EXISTS "Users insert own payment proofs" ON public.payment_proofs;
CREATE POLICY "Users insert own payment proofs" ON public.payment_proofs
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1
    FROM public.payments p
    JOIN public.orders o ON o.id = p.order_id
    WHERE p.id = payment_id AND o.user_id = auth.uid()
  ));
DROP POLICY IF EXISTS "Admins manage payment proofs" ON public.payment_proofs;
CREATE POLICY "Admins manage payment proofs" ON public.payment_proofs
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

-- Persistent, privacy-preserving rate limiting for password-only admin login.
CREATE TABLE IF NOT EXISTS public.admin_login_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_hash text NOT NULL,
  attempted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_admin_login_attempts_ip_recent
  ON public.admin_login_attempts (ip_hash, attempted_at DESC);
ALTER TABLE public.admin_login_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_login_attempts FROM anon, authenticated, PUBLIC;
GRANT ALL ON public.admin_login_attempts TO service_role;

CREATE OR REPLACE FUNCTION public.consume_admin_login_attempt(p_ip_hash text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  recent_attempts integer;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext(p_ip_hash));
  DELETE FROM public.admin_login_attempts
  WHERE attempted_at < now() - interval '1 day';

  SELECT count(*) INTO recent_attempts
  FROM public.admin_login_attempts
  WHERE ip_hash = p_ip_hash
    AND attempted_at >= now() - interval '15 minutes';

  IF recent_attempts >= 5 THEN
    RETURN false;
  END IF;

  INSERT INTO public.admin_login_attempts (ip_hash) VALUES (p_ip_hash);
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_admin_login_attempt(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_admin_login_attempt(text) TO service_role;

NOTIFY pgrst, 'reload schema';

COMMIT;
