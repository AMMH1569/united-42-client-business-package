# Plan: Complete Customer-Facing Storefront

Implement a premium editorial homepage and enhanced navigation/catalog components for UNITED 42.

## User Review Required

> [!IMPORTANT]
>
> - This plan modifies the landing page to feature a more complete set of sections (Featured Brands, Featured Products, Promotions, Service Promises).
> - It ensures strict adherence to the requested premium editorial design system.

## Proposed Changes

### Database & Backend

- Add `featured` (boolean) and `is_new_arrival` (boolean) columns to `products` if missing (via Supabase migrations).
- Ensure `brands` has a `featured` column for brand selection.
- Verify `promotions` table structure for the promotions section.

### Core Layout Components

#### Header (`src/components/layout/Header.tsx`)

- Add Search functionality integration (input field in mobile menu and desktop dropdown).
- Update links to match requirements: Home, Shop, Brands, Categories, Promotions, Wholesale, About, Contact.
- Add "Track Order" link to mobile menu.

#### Footer (`src/components/layout/Footer.tsx`)

- Enhance with all required links: Shop, Brands, Categories, About, Contact, FAQ, Privacy, Terms.
- Add social icons/links for Facebook, Viber, and contact info (Phone, Email).

### Homepage Development (`src/routes/index.tsx`)

Refactor the homepage into a modular editorial structure:

1.  **Announcement Bar**: Display current exchange rate and key service promises.
2.  **Hero**: Premium editorial composition with specific messaging.
3.  **Search Section**: Prominent search bar querying the product database.
4.  **Categories Section**: Visual grid of category cards.
5.  **Featured Products**: Horizontal scroll or grid of products where `featured = true`.
6.  **Featured Brands**: Brand logo grid or premium brand cards.
7.  **Promotions**: Active deals banner or cards.
8.  **New Arrivals**: Latest product additions.
9.  **Wholesale Section**: Educational block on bulk purchasing with CTA.
10. **Service Promises**: Grid showing local stock, manual verification, and Yangon delivery.
11. **Articles**: Editorial content/blog preview.

### Catalog Enhancements

#### Product Card (`src/components/catalog/ProductCard.tsx`)

- Standardize display: Product Image, Brand, Name, Retail Price (USD/MMK), Stock Status.
- Add heart (favorites) and view details button.

## Technical Details

- **Framework**: TanStack Start (React 19).
- **Styling**: Tailwind CSS v4 with `oklch` tokens.
- **Icons**: Lucide React.
- **Data Fetching**: TanStack Query + `createServerFn` for SSR-ready data.
- **Responsive**: Mobile-first grid layouts for all new sections.

## Verification Plan

### Automated Checks

- `bun run build` to ensure no SSR or type breakages.
- Check `build-errors.log` for runtime issues.

### Manual Verification (Playwright)

- Verify Search bar triggers navigation to `/shop?searchTerm=...`.
- Verify Hero CTA buttons link correctly.
- Verify responsive layout on mobile vs desktop.
- Check dual-currency display consistency on new product cards.
