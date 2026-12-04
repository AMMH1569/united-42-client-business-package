# Repair Plan - Unauthorized Header Error

The application is failing with "Unauthorized: No authorization header provided" when calling protected server functions (specifically `getCart` in the cart page loader). This happens because the `loader` runs on the server (SSR/Prerender) where there is no browser session, but the server function is protected by `requireSupabaseAuth`.

## Technical Diagnosis

1. **SSR/Prerender Execution**: TanStack Start loaders run on the server during build (prerender) or request time (SSR).
2. **Missing Token**: In the server environment, `supabase.auth.getSession()` (used in `attachSupabaseAuth` middleware) is empty.
3. **Middleware Guard**: `requireSupabaseAuth` strictly checks for a `Bearer` token in the request headers.
4. **Result**: The loader fails, causing a blank screen or runtime error.

## Proposed Changes

### 1. Unified Auth Hook

- Create `src/hooks/use-auth.tsx` to provide `user` and `session` state to the client.

### 2. Global Auth Layout

- Create `src/routes/_authenticated.tsx` as a pathless layout to gate protected routes (`/account`, `/admin/*`, `/cart`, `/checkout`).
- This layout will redirect unauthenticated users to `/auth`.

### 3. Move Cart/Account/Admin under Auth Gate

- Rename and move affected routes to live under the new `_authenticated` layout.
- Update `src/routeTree.gen.ts` (automatically handled by the framework after file moves).

### 4. Safe Loaders

- For public routes like the Home page that use `getStats` or `getCurrentExchangeRate`, ensure these functions do NOT require auth.
- For protected routes, the `_authenticated` gate ensures that by the time the loader runs, the user is redirected if not logged in.
- **Crucial**: The `attachSupabaseAuth` middleware in `src/start.ts` is already correctly configured to attach the token for client-side calls. For SSR loaders, the framework handles passing headers, but we must ensure a session exists.

## Implementation Steps

1. **Create `src/hooks/use-auth.tsx`**
2. **Create `src/routes/auth.tsx`** (Login/Signup page)
3. **Create `src/routes/_authenticated.tsx`**
4. **Refactor Routes**:
   - `src/routes/cart.tsx` -> `src/routes/_authenticated/cart.tsx`
   - `src/routes/account.tsx` -> `src/routes/_authenticated/account.tsx`
   - `src/routes/checkout.tsx` -> `src/routes/_authenticated/checkout.tsx`
   - `src/routes/admin/*` -> `src/routes/_authenticated/admin/*`
5. **Verify `src/start.ts`** (Ensure `attachSupabaseAuth` is correctly registered).
