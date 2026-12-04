# USD to MMK Exchange Rate System

Implement a centralized exchange rate management system that ensures consistent conversion across all product views, carts, and checkouts, while maintaining immutable historical records for orders.

## Technical Details

### 1. Database Schema

- **Table**: `exchange_rates`
  - `id` (uuid, PK)
  - `from_currency` (text, default 'USD')
  - `to_currency` (text, default 'MMK')
  - `rate` (numeric)
  - `updated_at` (timestamp)
  - `updated_by` (text, author profile name)
- **RLS**:
  - `anon` and `authenticated` can `SELECT`.
  - Only `admin` and `super_admin` can `INSERT`.
- **Order Table Snapshots**:
  - `orders` table includes `usd_mmk_rate`, `total_amount_usd`, and `total_amount_mmk`.
  - `order_items` table includes `exchange_rate` and `mmk_equivalent` (line subtotal in MMK).

### 2. Backend Logic

- Centralized conversion utilities in `src/lib/commerce.server.ts`:
  - `getCurrentExchangeRate()`: Fetches the latest rate from the DB.
  - `formatMMK(value)`: Formats numbers for MMK display (e.g., 3,500).
  - `convertUsdToMmk(usd, rate)`: Performs the calculation.
- Admin server functions in `src/lib/exchange-rates.functions.ts`:
  - `getExchangeRateHistory()`: Fetches all historical rates for admin audit.
  - `createExchangeRate(rate)`: Adds a new active rate (requires admin).

### 3. UI Components

- **Header**: Live rate display in the top announcement bar.
- **Product Listing & Detail**: Dual currency display for Retail and Wholesale prices.
- **Cart & Checkout**: Real-time conversion of subtotals and totals.
- **Checkout Success**: Shows the fixed rate and exact MMK amount to be paid via KBZ Pay.
- **Account / Order History**: Displays the historical rate snapshot for every past order.
- **Admin Management**: Dedicated route `/admin/exchange-rates` for updating the rate and viewing history.

### 4. Data Immutability

- Orders snapshot the exchange rate at the exact moment of creation.
- Cart and Checkout use the live rate.
- Historical orders never recalculate based on current rates; they always show the rate stored at the time of purchase.
