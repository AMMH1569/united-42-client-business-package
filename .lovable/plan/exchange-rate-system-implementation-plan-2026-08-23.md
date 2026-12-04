# Exchange Rate System Implementation Plan

Implement a robust USD to MMK exchange rate system with historical tracking and admin management for UNITED 42.

## User Review Required

> [!IMPORTANT]
>
> - All product prices will be stored and managed in **USD**.
> - The **MMK** price displayed to customers will fluctuate based on the active exchange rate.
> - Once an order is placed, its exchange rate and MMK totals are **locked** (snapshotted) and will not change even if the system rate is updated later.

## Proposed Changes

### Database (Lovable Cloud)

- **Table: `exchange_rates`**
  - `id` (uuid, primary key)
  - `from_currency` (text, default 'USD')
  - `to_currency` (text, default 'MMK')
  - `rate` (numeric, not null)
  - `is_active` (boolean, default true)
  - `updated_by` (text) - Name of admin who made the change
  - `created_at`, `updated_at` (timestamps)
- **Table: `orders` (Existing Update)**
  - Ensure `usd_mmk_rate` and `total_amount_mmk` are present for snapshotting.
- **Table: `order_items` (Existing Update)**
  - Ensure `exchange_rate` and `mmk_equivalent` are present for each item.

### Backend (Server Functions)

- **`src/lib/commerce.server.ts`**:
  - `getCurrentExchangeRate()`: Fetches the latest active rate from DB.
  - `convertUsdToMmk(usd, rate)`: Centralized math for conversion.
  - `formatMMK(amount)`: Consistent currency formatting.
- **`src/lib/exchange-rates.functions.ts`**:
  - `getExchangeRateHistory()`: Admin-only fetch of all previous rates.
  - `createExchangeRate(rate)`: Admin-only update to set a new system rate.
- **`src/lib/checkout.functions.ts`**:
  - Update `createOrder` to fetch the current rate once and snapshot it into the `orders` and `order_items` tables within a transaction.

### Frontend (UI/UX)

- **Customer Facing**:
  - **Header**: Display current rate in a subtle announcement bar.
  - **Product Cards/Details**: Show both USD and MMK prices.
  - **Cart/Checkout**: Show breakdown of USD totals and MMK equivalent.
  - **Order Confirmation**: Show the specific rate locked for that order.
  - **Account/Order History**: Show historical rates for past orders.
- **Admin Facing**:
  - **`/admin/exchange-rates`**: Dedicated management page with rate history, audit logs, and a form to update the active rate.

## Technical Details

- **Caching**: The current exchange rate will be cached for 5 minutes using TanStack Query `staleTime` to ensure performance while keeping prices relatively fresh.
- **Validation**: Admin updates will be validated server-side (Zod) to ensure the rate is a positive number within reasonable bounds (e.g., 1 to 10,000 MMK/USD).
- **Security**:
  - `exchange_rates` RLS: Public can read, only `admin` role can write.
  - `adminOnly` middleware applied to all management functions.
