# Plan: USD → MMK Exchange Rate System

Implement a centralized exchange rate system to handle conversions across the platform, with administrative control and historical tracking.

## User Interface

### Customer
- **Header**: Display current rate (e.g., "1 USD = 3,500 MMK") in the announcement bar or navigation.
- **Product Listing/Detail**: Show both USD and MMK prices for retail and wholesale.
- **Cart & Checkout**: Display MMK totals next to USD, clearly showing the rate being used.
- **Order Confirmation**: Show the fixed rate captured at the time of purchase.

### Admin
- **Exchange Rate Management**: New dashboard route to view rate history and set new rates.
- **Security**: Strict RBAC (Admin/Super Admin) for changing rates.
- **Validation**: Ensure rates are positive and within configured bounds.

## Technical Details

### Database & Backend
- **Exchange Rates Table**: Use `exchange_rates` as an immutable log. The latest record (by `updated_at`) is the active rate.
- **Centralized Utility**: Update `src/lib/commerce.server.ts` to provide `getCurrentExchangeRate()` and conversion helpers.
- **Order Snapshots**: Ensure `orders` and `order_items` capture the `usd_mmk_rate` at the moment of creation.
- **Server Functions**: New functions in `src/lib/exchange-rates.functions.ts` for admin CRUD operations.

### Data Flow
- **Price Calculation**: Always calculate MMK = USD * Rate.
- **Immutability**: Historical orders must reference their own `usd_mmk_rate` column, never the current global rate.
- **Caching**: The current rate can be fetched in loaders to ensure consistency across the page lifecycle.

## Implementation Steps

1. **Backend & Logic**:
   - Update `src/lib/commerce.server.ts` with robust conversion utilities.
   - Create `src/lib/exchange-rates.functions.ts` for Admin CRUD.
   
2. **Admin Interface**:
   - Create `src/routes/admin/exchange-rates.tsx` (and parent layout if needed).
   
3. **Product & Catalog**:
   - Update `ProductCard.tsx` and `products.$slug.tsx`.
   
4. **Checkout & Cart**:
   - Refine `cart.tsx` and `checkout.tsx` to display and capture rates correctly.
   
5. **Post-Purchase**:
   - Update `checkout.success.$orderId.tsx` and order history view in `account.tsx`.
