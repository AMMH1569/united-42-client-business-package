# Admin Backend & Data Architecture Audit & Implementation Plan

This plan aims to connect the UNITED 42 admin dashboard to the real live storefront data, ensuring a single source of truth and accurate real-time metrics.

## Technical Audit Findings
*   **Database:** Supabase (Lovable Cloud) is the source of truth.
*   **Auth:** Supabase Auth is integrated with role-based access control (`user_roles` table).
*   **Data Models:** Tables exist for `products`, `brands`, `categories`, `orders`, `profiles`, `payments`, `inventory_transactions`, `exchange_rates`, `promotions`, `collections`, and `articles`.
*   **Current Issues:**
    *   `Dashboard.tsx` uses `getDashboardStats` which calculates revenue using a simple `reduce` on USD amounts, but some orders might use MMK or missing USD snapshots.
    *   `Products.tsx` and `Inventory.tsx` are mostly connected to `catalog.functions.ts` and `management.functions.ts` which hit Supabase, but UI components have some placeholder logic (e.g., delete buttons, edit links).
    *   `Payments.tsx` is a placeholder ("coming soon").
    *   `KBZ Pay` settings are separate and might not be linked in the general payment verification flow.
    *   Missing cross-invalidation: Creating a brand/category doesn't refresh the product creation form's dropdowns.
    *   No real-time synchronization: Admin depends on manual navigation or implicit invalidation.

## Implementation Steps

### 1. Robust Dashboard Metrics
*   Update `getDashboardStats` in `management.functions.ts` to:
    *   Calculate revenue accurately by checking `payment_status = 'confirmed'`.
    *   Count unique active customers based on order history.
    *   Provide real-time inventory alert counts by querying the `products` table directly for low stock.

### 2. Connect Admin UI to Real Data (CRUD)
*   **Products:** Implement `deleteProduct` server function and connect the Trash icon.
*   **Brands/Categories:** Add `createBrand`, `createCategory`, `updateBrand`, `updateCategory` to `management.functions.ts` and connect them to the respective management pages.
*   **Payments:** Implement a real payment verification list using `adminGetPendingPayments` and `adminProcessPayment` from `payments.functions.ts`.
*   **Collections/Articles:** Ensure the new/edit modals/pages are fully connected to the server functions.

### 3. Synchronization & Invalidation
*   Implement `useQuery` with `refetchInterval` (polling) for dashboard metrics to ensure "live" updates.
*   Ensure all mutations (create/update/delete) call `queryClient.invalidateQueries` for all relevant tags (e.g., `['admin', 'stats']`, `['admin', 'products']`).

### 4. Verification Flow
*   Perform end-to-end tests:
    1. Create a brand -> Verify it appears in the dropdown when creating a product.
    2. Create a product -> Verify it appears on the storefront immediately.
    3. Place a dummy order -> Verify "Active Orders" count increases on the admin dashboard.
    4. Confirm payment -> Verify "Total Revenue" updates.

## User-Facing Summary
I will connect the admin dashboard to your live database, replacing all remaining static placeholders with real-time data from your storefront. This includes fixing the revenue metrics, connecting brand and category management, and building the payment verification system so you can manage KBZ Pay screenshots directly from the dashboard. All changes will preserve your existing dark editorial design.
