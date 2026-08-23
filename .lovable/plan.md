# Plan: UNITED 42 - Dark Editorial Storefront

Build a premium dark-editorial e-commerce platform for imported liquor in Myanmar.

## User Review Required

> [!IMPORTANT]
> The admin dashboard uses a shared-password gate. Please provide the desired admin password or I will use a default one ('admin123') which you should change immediately.

## Proposed Changes

### Design System & Assets
- Configure `src/styles.css` with oklch tokens for a dark ink-brown base and brass/gold accents.
- Load Cormorant Garamond (serif) and Inter (sans) via Google Fonts in `src/routes/__root.tsx`.
- Implement editorial UI rules: hairline borders, tracking-widest eyebrows, and gold dividers.

### Database Schema (Lovable Cloud)
- **Categories**: 12 categories (Whisky, Cognac, etc.).
- **Brands**: Global liquor brands.
- **Products**: Detailed specs (ABV, Volume, Origin) and tiered pricing.
- **Price Tiers**: 4 tiers (1-4, 5-9, 10+, Wholesale).
- **Orders & Items**: Guest-only checkout tracking.
- **Settings**: Dynamic USD/MMK exchange rate and AI toggle.

### Core Features
- **Pricing Engine**: Server-side tier resolution and dual-currency formatting ($ / MMK).
- **Storefront**: Cinematic hero, filtered shop, tiered product pages, local favorites, and profile (localStorage).
- **Checkout**: Multi-step guest wizard with payment proof upload.
- **Admin Dashboard**: Password-gated overview, order management, payment verification, and product/settings CRUD.
- **AI Widget**: Gemini-powered chat assistant for store enquiries.

### Technical Details
- Using TanStack Start v1 with file-based routing and server functions.
- Supabase for persistence with RLS and proper GRANTs.
- Local profile and favorites stored in `localStorage` (no account signup).
- Responsive, accessible, and high-performance editorial design.

