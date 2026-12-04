# Plan: USD → MMK Exchange Rate System

Implement a centralized, production-ready exchange rate system for UNITED 42 to handle USD base pricing with MMK conversion.

## User Review Required

- **Rate Bounds**: Current validation restricts rates between 1 and 10,000 MMK per USD. Is this range sufficient for the Myanmar market?
- **Update Frequency**: The system uses a 5-minute cache for public exchange rate lookups. Is this acceptable?

## Proposed Changes

### Database & Schema

- No changes required to `types.ts`; the `exchange_rates` table and `orders`/`order_items` snapshot columns already exist.
- **Verification**: Ensure `exchange_rates` table has RLS enabled with `admin` write access.

### Centralized Logic (`src/lib/commerce.server.ts`)

- **getCurrentExchangeRate**: Fetches the latest active rate from the `exchange_rates` table with a stable fallback (3,500 MMK).
- **formatMMK**: Standardized MMK currency formatting (e.g., "3,500 MMK").
- **convertUsdToMmk**: Pure conversion utility.

### Admin Management (`src/routes/admin/exchange-rates.tsx`)

- **Interface**: Create a dedicated management view for administrators.
- **Functions**: Implement `getExchangeRateHistory` and `createExchangeRate` server functions with `adminOnly` protection.
- **Audit Log**: Display a history of all rate changes, including who made the update and when.

### Data Immutability (`src/lib/checkout.functions.ts`)

- **Transactional Snapshots**: Ensure `createOrder` fetches the _current_ rate at the moment of checkout and stores it in `orders.usd_mmk_rate` and `order_items.exchange_rate`.
- **Validation**: Re-verify all price calculations server-side using the captured rate before committing the order.

### Customer UI Enhancements

- **Global Header**: Display the active exchange rate in the announcement bar.
- **Product Catalog**: Show MMK equivalents next to USD prices in `ProductCard` and `ProductDetail`.
- **Checkout Flow**: Display the total MMK amount to be paid (KBZ Pay requirement) based on the locked rate.
- **Account History**: Ensure historical orders always render using their saved snapshot rate, not the current market rate.

## Technical Details

- **Security**: Exchange rate updates are gated by `requireSupabaseAuth` and a `has_role(auth.uid(), 'admin')` check.
- **Validation**: Zod schema `z.number().positive().min(1).max(10000)` for new rate entries.
- **Performance**: TanStack Query `staleTime` of 5 minutes for public rate lookups to minimize database load while keeping pricing fresh.
- **Snapshots**: Database column `order_items.mmk_equivalent` stores the calculated line total at the time of purchase to prevent rounding discrepancies in future audits.

## Data Model Reference

```typescript
// Snapshots in orders table
total_amount_usd: number;
total_amount_mmk: number;
usd_mmk_rate: number;

// Snapshots in order_items table
unit_price_usd: number;
exchange_rate: number;
mmk_equivalent: number;
```
