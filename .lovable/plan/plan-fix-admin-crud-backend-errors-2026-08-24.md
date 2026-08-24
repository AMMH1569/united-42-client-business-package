# Plan: Fix Admin CRUD Backend Errors

The objective is to fix "new row violates row-level security policy" errors when an admin attempts to create products, brands, or categories, without disabling RLS.

## Current state
- The app uses `user_roles` to manage administrative permissions.
- Tables (`products`, `brands`, `categories`) have `SELECT` policies for public access but **no `INSERT`, `UPDATE`, or `DELETE` policies**.
- `user_roles` only allows users to view their own roles, but the `has_role` check in RLS (if used) would need to be able to see the roles of the current user.

## Technical Details

### 1. Database Migrations
We will create RLS policies for `products`, `brands`, and `categories` that allow users with the 'admin' role to perform all operations.

- **Check Function**: Use the standard `public.has_role(auth.uid(), 'admin')` pattern.
- **Grants**: Ensure `authenticated` and `service_role` roles have appropriate permissions on the tables.

### 2. Implementation Steps
- Execute a SQL migration to:
    - Create the `has_role` security definer function if it doesn't exist (it should based on `user_roles` implementation instructions, but we'll ensure it).
    - Add `INSERT`, `UPDATE`, `DELETE` policies for `products`, `brands`, and `categories` tables.
    - Add `GRANT` statements for `authenticated` and `service_role`.
- Verify the `adminOnly` middleware in `src/lib/auth.server.ts` is correctly identifying admins (already confirmed).

## Verification Plan

### Manual Verification
1. Login as admin at `/admin/login`.
2. Navigate to `/admin/products` and attempt to create a new product.
3. Navigate to `/admin/brands` and attempt to create a new brand.
4. Navigate to `/admin/categories` and attempt to create a new category.
5. Confirm persistence by refreshing the browser.
6. Check that a non-admin user (or anonymous user) cannot perform these operations.

### Automated Verification
- Run a Playwright script to simulate the product creation flow and check for successful record appearance in the list.
