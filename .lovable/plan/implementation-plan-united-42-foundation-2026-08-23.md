# Implementation Plan - UNITED 42 Foundation

Build the foundation for a premium liquor e-commerce platform for Myanmar, focusing on the design system, database schema, and core layout.

## Design System & Branding

- **Typography**: Integrate Fraunces (Headings/Prices) and DM Sans (Body/UI) via Google Fonts in `src/routes/__root.tsx`.
- **Colors**: Define semantic oklch tokens in `src/styles.css`.
  - Background: Deep charcoal/black.
  - Foreground: Warm ivory.
  - Accent: Brass/Gold.
  - Borders: Thin (1px) subtle borders.
- **Layout**: 1280px max width, premium spacing (80px desktop, 56px mobile).

## Database Architecture (Lovable Cloud)

Refine existing tables and add missing ones via migrations:

- **Core**: `profiles`, `user_roles` (RBAC), `addresses`.
- **Catalog**: `brands`, `categories`, `products` (extend with SKU, inventory, purchasing modes).
- **Purchasing**: `exchange_rates` (USD to MMK), `cart_items`.
- **Orders**: `orders` (extend with purchasing mode, snapshots), `order_items`, `payment_proofs`.
- **Content**: `articles` (editorial), `wishlist`.
- **RLS**: Enable RLS and add proper `GRANT` statements for all tables.

## Core Layout & Navigation

- **Header**: Responsive with announcement bar, desktop menu, and mobile hamburger (Sheet).
- **Mobile Navigation**: Bottom sticky bar (Home, Shop, Deals, Cart, Account).
- **Footer**: 4-column editorial layout with Myanmar-specific contact info.

## Homepage Foundation

- **Hero**: Premium editorial style with "Discover More. Shop Smarter."
- **Stats**: Database-driven counts for products, brands, etc.
- **Grids**: Responsive category and featured product displays.

## Technical Details

- **Stack**: TanStack Start (React 19, Vite).
- **Auth**: Supabase Auth (managed via Lovable Cloud) with RBAC.
- **Security**: Server-side validation for all forms and purchasing modes.
- **Purchasing Modes**: Explicit Retail/Wholesale selection stored in cart/order.

## Next Steps

- Implement the refined database schema.
- Build the design system tokens and global layout.
- Create the homepage and product detail page templates.
