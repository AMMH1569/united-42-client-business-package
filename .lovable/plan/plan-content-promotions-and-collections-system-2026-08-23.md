# Plan: Content, Promotions, and Collections System

Implement the complete content management, promotions, and curated collections system for UNITED 42, including database schema updates, admin management tools, and premium editorial storefront experiences.

## User-facing changes

- **Verbatim Requirement Update**: Update `Hero.tsx` with the requested verbatim requirement text.
- **Promotions Page**: A premium list of active offers, seasonal deals, and associated products.
- **Curated Collections**: Dedicated pages for "New Arrivals", "Premium Selections", "Seasonal", etc., with editorial layout.
- **Editorial Articles**: A blog/article system for buying guides, brand stories, and educational content.
- **SEO & Metadata**: Semantic markup and meta tags for all content pages.

## Technical details

### 1. Database Schema (Supabase)

- **Collections**: `public.collections` (id, name, slug, description, image_url, is_published, type) and `public.collection_products` (collection_id, product_id, sort_order).
- **Promotions**: Update `public.promotions` and add `public.promotion_products` and `public.promotion_categories` for granular control.
- **Articles**: Update `public.articles` to include SEO fields (seo_title, seo_description, keywords) and `published_status`.
- **Grants & RLS**: Ensure all new tables have appropriate `GRANT` and RLS policies (public read for published items, admin write).

### 2. Server Functions

- **Management (`src/lib/management.functions.ts`)**:
    - CRUD for Promotions, Collections, and Articles.
    - Association management (assigning products to collections/promotions).
- **Content Retrieval (`src/lib/content.functions.ts`)**:
    - `getActivePromotions`, `getPromotionBySlug`.
    - `getCollections`, `getCollectionBySlug`.
    - `getArticles`, `getArticleBySlug`.

### 3. Frontend Routes

- **Storefront**:
    - `src/routes/promotions.tsx` (Enhanced).
    - `src/routes/collections.$slug.tsx`.
    - `src/routes/articles.tsx` (Index).
    - `src/routes/articles.$slug.tsx`.
- **Admin Dashboard**:
    - `src/routes/_authenticated/admin/promotions.tsx` (CRUD UI).
    - `src/routes/_authenticated/admin/collections.tsx` (CRUD UI).
    - `src/routes/_authenticated/admin/articles.tsx` (CRUD UI).

### 4. SEO & Performance

- Implement `head()` in every new route with unique titles and OpenGraph tags.
- Use semantic HTML (`<article>`, `<time>`, etc.) for content.
- Dual-currency support in product lists within promotions/collections.

## Verification Plan

### Manual Verification
1. Access `/admin` to verify new menu items appear.
2. Create a test Promotion, Collection, and Article in the admin UI.
3. Verify they appear on their respective public routes (`/promotions`, `/collections/$slug`, `/articles`).
4. Check SEO tags in the browser console/source for article pages.
5. Verify RLS by attempting to view unpublished content as an anonymous user.
