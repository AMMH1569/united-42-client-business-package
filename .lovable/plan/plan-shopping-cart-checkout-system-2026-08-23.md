# Plan: Shopping Cart & Checkout System

Implement a premium responsive cart page and a multi-step checkout flow with real database persistence, address management, and server-side validation.

## User Review Required

> [!IMPORTANT]
>
> - **Map Provider**: I will implement a "Map Selection" interface using a placeholder/clean configuration state as requested, as no Google Maps or Mapbox API keys are currently configured in the environment.
> - **Authentication**: Checkout will require authentication. Users will be redirected to the sign-in page if not logged in.

## Proposed Changes

### Database & Schema (Migrations)

- Ensure `orders` and `order_items` have all required snapshot columns (verified: mostly present, will add any missing).
- Ensure `addresses` table is ready for multi-address management (verified: present).
- Add `purchasing_mode` to `order_items` (verified: present).

### Server Functions (`src/lib/checkout.functions.ts`)

- `getAddresses`: Fetch all saved addresses for the current user.
- `createAddress`: Add a new delivery address.
- `updateAddress`: Edit an existing address.
- `deleteAddress`: Remove an address.
- `setDefaultAddress`: Mark an address as default.
- `createOrder`: The final transaction-safe order creation function.
  - Validates auth, stock, prices, and modes.
  - Updates inventory.
  - Creates order and order items snapshots.
  - Clears the user's cart.

### UI Components

- **Checkout Flow**: A multi-step state machine (Cart -> Info -> Address -> Payment -> Review).
- **Address Manager**: Component to list, add, and edit saved addresses.
- **Map Picker**: A clean UI for selecting coordinates (simulated if no API key).
- **Order Confirmation**: Success page with order number and payment instructions.

### Routing

- `/checkout`: Multi-step checkout process.
- `/checkout/success/$orderId`: Post-purchase confirmation.
- Update `/cart`: Enhance the existing cart with exchange rate display and MMK totals.

## Technical Details

### Order Creation Transaction

The `createOrder` server function will use a Supabase transaction-like approach or sequential checks within a single server function call to ensure atomicity:

1. Fetch latest cart items.
2. Validate stock for each item using `calculateAndValidateItem`.
3. Fetch current exchange rate.
4. Insert `orders` row.
5. Insert `order_items` rows with snapshots of product names, SKUs, and prices.
6. Decrement `inventory_count` in `products`.
7. Delete `cart_items`.

### Map Integration Strategy

I will use a "Map Provider Interface" that defaults to a manual coordinate/address entry or a "Map Placeholder" if `process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is missing. This allows for future-proofing.

### SEO & Metadata

- Unique titles and descriptions for `/cart` and `/checkout`.
- Proper semantic HTML for forms and summaries.
