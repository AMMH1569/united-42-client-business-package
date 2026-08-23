# Plan - United 42 Premium E-commerce

Build a complete premium liquor storefront for Myanmar using TanStack Start and React 19.

## User Review Required

> [!IMPORTANT]
> This is a frontend-only implementation. All data will be stored in local TypeScript files and browser `localStorage`.

- **Visual Direction**: Dark editorial theme (ink-brown/brass/gold) for a premium liquor supplier.
- **Workflow**: Guest-only checkout, local tracking, local favorites.

## Proposed Changes

### 1. Data Layer & Logic
- Create `src/data/` with `products.ts`, `categories.ts`, `brands.ts`, and `settings.ts`.
- Implement `src/lib/` utilities for cart, favorites, pricing, and guest orders.

### 2. Design System
- Update `src/styles.css` with a premium dark theme using OKLCH colors.
- Register brass and gold accents in the `@theme` block.

### 3. Core Components
- **Catalog**: Product cards, category grids, search/filters.
- **Checkout**: Guest checkout flow with Myanmar-specific delivery options.
- **Site**: Premium header, navigation, and footer.

### 4. Routes
- **Shop**: Browse all products.
- **Product Detail**: Quantity pricing and detailed specs.
- **Brands & Categories**: Dedicated landing and listing pages.
- **User Areas**: Local profile, order tracking, and favorites.
- **Content**: About, Contact, FAQ, Terms/Privacy.

## Technical Details

- **Stack**: React 19, TanStack Start, Tailwind v4, Lucide.
- **Storage**: `localStorage` for cart, favorites, and guest order history.
- **Routing**: TanStack Router with type-safe params.
- **UI Components**: shadcn/ui (buttons, dialogs, sheets, toasts).

```text
src/
  ├── components/ catalog/, checkout/, site/, ui/
  ├── data/ products.ts, categories.ts, brands.ts
  ├── lib/ cart.tsx, favorites.tsx, orders.ts
  └── routes/ shop.tsx, products.$slug.tsx, ...
```
