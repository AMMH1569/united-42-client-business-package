# Fix the UNITED 42 automatic payment receipt workflow

## Goal

Make a confirmed United 42 order reliably produce exactly one persisted automatic payment receipt, immediately available to the owner and the order owner, without changing the independent standalone receipt maker.

## Implementation

1. **Make confirmation and receipt creation atomic**
   - Add a database function that verifies the signed-in caller is an admin, locks the selected payment/order, updates payment and order status, writes status history, and inserts/returns the automatic receipt in one transaction.
   - Use `INSERT ... ON CONFLICT (order_id)` so retries return the existing receipt rather than creating duplicates.
   - Replace the current multi-step confirmation handler and silent receipt `catch` with this function. A receipt failure will fail confirmation and surface a clear owner-facing error.

2. **Recover existing confirmed orders safely**
   - Backfill one automatic receipt for every already-confirmed/paid order that does not have one, using existing order/payment dates and the established receipt-number convention.
   - Keep the existing idempotent recovery path for confirmed orders opened later, but expose failures rather than presenting a false success.
   - On the admin order page, query the receipt whenever an order is confirmed and show a clearly labeled “Generate Missing Receipt” action only when recovery is actually needed.

3. **Complete owner and customer receipt access**
   - Refresh the order and receipt queries immediately after confirmation so the confirmed badge and receipt actions appear without manual navigation.
   - Ensure the customer page reads the receipt by the exact owned order and renders receipt number, order number, paid date/status, View, Download PDF, and Print controls.
   - Preserve database RLS: customers can select receipts only through orders owned by their authenticated user; admins can access all automatic receipts.

4. **Use complete real order data**
   - Extend the shared automatic receipt mapping/view/PDF with the order date while retaining customer details, address, confirmed payment/reference, line items, quantities, unit prices, totals, inferred delivery charge, and MMK snapshots from the order.
   - Use `United42-Receipt-<receipt-number>.pdf` for automatic receipt downloads.

5. **Keep System 2 independent**
   - Do not alter the standalone `receipts` / `receipt_items` data model or connect it to orders.
   - Regression-check standalone create/save/view/edit/duplicate/delete and PDF/print entry points.

## Verification

- Inspect database constraints, policies, and grants after migration.
- Execute the real signed-in admin confirmation server action against a test payment and verify the stored receipt/order owner.
- Retry confirmation and verify the receipt count remains one.
- Verify the admin and owning-customer order pages display the same receipt and functional PDF/print actions after refresh.
- Attempt receipt retrieval as a different customer and verify access is denied/returns no row.
- Verify the standalone receipt maker still loads and saves independently.
- Check runtime logs and the latest build result before reporting completion.
