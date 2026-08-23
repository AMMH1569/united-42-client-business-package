# Plan - UNITED 42 E-commerce Storefront

Build a premium, dark-themed editorial e-commerce storefront for "UNITED 42", a liquor and beverage store in Myanmar. This is a frontend-only application using local data and storage.

## Design System

- **Colors**: Dark ink-brown base (`oklch(0.16 0.008 60)`), brass/gold accents (`oklch(0.79 0.128 78)`).
- **Typography**: Fraunces (Headings/Prices), DM Sans (UI/Body).
- **Layout**: Container max-width 1280px, rounded cards, 1px borders, soft shadows.

## Technical Details

- **Stack**: TanStack Start v1 (React 19, Vite, TanStack Router).
- **Data**: Static TypeScript files in `src/data/` (categories, brands, products).
- **State**: `localStorage` for cart and favorites.
- **Pricing**: Multi-tier quantity-based pricing (USD base, MMK derived).

## Steps

### 1. Setup Data and Utilities
- Create `src/data/categories.ts`, `src/data/brands.ts`, `src/data/products.ts` with ~40 demo items.
- Create `src/lib/pricing.ts` for tiered calculation and currency conversion.
- Create `src/hooks/useFavorites.ts` and `src/hooks/useCart.ts` using `localStorage`.

### 2. Global Styles and Layout
- Update `src/styles.css` with OKLCH theme tokens and global styles.
- Update `src/routes/__root.tsx` to include Google Fonts (Fraunces, DM Sans), Sticky Header, and Footer.

### 3. Core Components
- **ProductCard**: 4:5 aspect ratio, hover effects, tier badges.
- **Header**: Search (CommandDialog), Cart/Favorite badges, Mobile menu.
- **Footer**: Brand blurb, Socials, Navigation links, Reach us info.
- **Filters**: Sidebar (Desktop) / Sheet (Mobile) for shop pages.

### 4. Routes and Pages
- **Home (`/`)**: Hero, Stat strip, Category grid, Featured products, Brand row.
- **Shop & Categories/Brands (`/shop`, `/categories/$slug`, etc.)**: Product grid with filtering/sorting synced to URL.
- **Product Detail (`/products/$slug`)**: Image gallery, pricing table, specifications, related products.
- **Cart (`/cart`)**: Line items, tier hints, subtotal summary.
- **Checkout (`/checkout`)**: 6-step wizard (Details -> Delivery -> Review -> Payment -> Proof -> Submit).
- **Order Tracking (`/track` & `/order-confirmation/$orderId`)**: Local order lookup.

### 5. Polish
- Loading skeletons, empty states, and SEO head tags for every route.
- Keyboard accessibility and subtle animations.
