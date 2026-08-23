# Order and Inventory Management System

Implement a comprehensive system for order tracking, status history, and transactional inventory management.

## User Schema Changes (Supabase SQL)
- `orders` table updates: Ensure all required fields (coordinates, snapshotted data) are present.
- `order_status_history` table: Track status changes, actor, timestamp, and notes.
- `inventory_transactions` table: Track stock adjustments (in/out/adjustment) with reasons and admin links.

## Logic Implementation
- **Transactional Order Creation**: In `checkout.functions.ts`, wrap order creation and stock reduction in a database transaction to prevent negative stock and race conditions.
- **Stock Validation**: Implement robust server-side stock checks before order processing and at checkout entry.
- **Inventory Management Server Functions**:
    - `getInventoryHistory`: Admin view of stock movements.
    - `adjustStock`: Admin tool to manually increase/decrease stock with logging.
    - `cancelOrder`: Handle stock restoration logic based on business rules.

## UI Implementation
- **Admin Order Dashboard**:
    - Search, filter, and detail views.
    - Status update interface with note requirement.
    - Map visualization for delivery coordinates.
    - Status history timeline.
- **Admin Inventory Dashboard**:
    - Real-time stock levels.
    - Stock adjustment forms.
    - Transaction history log.
- **Customer Order View**:
    - Detailed status updates.
    - Full order breakdown with historical exchange rates.

## Technical Details
- Use Postgres constraints (`qty >= 0`) to prevent negative stock at the database level.
- Add indexes on `product_id`, `sku`, and `status` columns for performance.
- Ensure all admin actions are protected by `app_role` checks.
