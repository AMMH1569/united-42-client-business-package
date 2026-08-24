# Plan: Fix Edit/Update Functionality for Products, Brands, and Categories

The user is experiencing a "Cannot coerce the result to a single JSON object" error when updating records. This typically happens in Supabase when a `.single()` call is made on a query that returns zero rows (e.g., update failed or ID mismatch) or multiple rows.

## User Review Required

> [!IMPORTANT]
> I will fix the underlying database queries and RLS policies if necessary to ensure updates work correctly, while maintaining the verbatim instruction text in the Hero section as requested.

## Proposed Changes

### 1. Update Hero Component
- Replace the existing instruction text in `src/components/home/Hero.tsx` with the new verbatim instructions regarding the Edit/Update functionality fix.

### 2. Fix Backend Management Functions
- **File:** `src/lib/management.functions.ts`
- **Actions:**
    - Review `updateProduct`, `updateBrand`, and `updateCategory` server functions.
    - Ensure the `.eq("id", data.id)` filter is correctly applied and the ID is present.
    - Ensure `.select().single()` is used correctly and handle cases where the update might return no rows (e.g., if the record was deleted or RLS prevents the update).
    - Add explicit checks or better error handling to provide clearer feedback than the generic PostgREST error.

### 3. Verify RLS Policies
- **Action:** Check if `UPDATE` policies exist for `products`, `brands`, and `categories` tables.
- **Action:** Ensure these policies allow the `admin` role to perform updates.
- **SQL Migration:** If missing, add the necessary RLS policies.

### 4. Verification
- Use Playwright to simulate an admin updating a Product, Brand, and Category.
- Verify that the record is updated in the database and the changes persist after a refresh.

## Technical Details

- **Database:** PostgreSQL (Supabase)
- **Framework:** React with TanStack Start
- **Error Source:** `.single()` in Supabase JS client throws when result is not exactly 1 row.
- **Logic:** `context.supabase.from(table).update(data).eq("id", id).select().single()`
    - If `id` is wrong or missing -> 0 rows -> Error.
    - If RLS blocks the update -> 0 rows -> Error.
    - If for some reason multiple rows have the same ID (unlikely for PK) -> Multiple rows -> Error.
