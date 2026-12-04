# UNITED 42 Authentication & Profile Routing Refinement

Correct the authentication and profile routing system to strictly separate Admin and Customer areas, ensuring the global profile button routes correctly based on the user's role and sessions remain consistent across the application.

## User-facing changes

- **Profile Icon Routing**: The profile icon in the header will now correctly direct Admins to the Admin Dashboard/Profile and Customers to their Customer Account area.
- **Admin Session Persistence**: Admins navigating the storefront will remain logged in as Admins and be returned to the Admin area when clicking their profile.
- **Improved Security**: Customers will be blocked from accessing any `/admin/*` routes, and unauthenticated users will be redirected to the appropriate login page.
- **Logout Behavior**: Logging out as an Admin or Customer will correctly clear the session and return the user to the homepage.

## Technical details

### 1. Header Logic Update

- Modify `src/components/layout/Header.tsx` to fetch the current user's role using `useQuery` and a new server function `getUserRole`.
- Update the "Profile" link logic:
  - If `role === 'admin'`: route to `/admin/dashboard` (or a dedicated `/admin/profile` if created).
  - If `role === 'user'`: route to `/account`.
  - If no session: route to `/auth`.

### 2. Authorization Guard Refinement

- Update `src/routes/_authenticated.tsx` beforeLoad logic to be more robust.
- Ensure any request to `/admin/*` checks for the `admin` role explicitly.
- Ensure any request to `/account/*` requires an authenticated session.

### 3. Admin Account/Profile Route

- Create `src/routes/_authenticated/admin/profile.tsx` to serve as the specific account management page for administrators.
- Link this page in the Admin Sidebar (`src/routes/_authenticated/admin.tsx`).

### 4. Role Fetching Server Function

- Add `getUserRole` to `src/lib/auth.functions.ts` to securely retrieve the user's role from the `user_roles` table.

### 5. Hero Section Visual Text Update

- Update `src/components/home/Hero.tsx` with the requested verbatim text.

### Verification Plan

- Login as Admin -> Homepage -> Click Profile -> Verify it leads to Admin Dashboard/Profile.
- Login as Customer -> Homepage -> Click Profile -> Verify it leads to Customer Account.
- Access `/admin/*` as a regular Customer -> Verify redirect to `/unauthorized`.
- Access `/admin/*` as guest -> Verify redirect to `/admin/login`.
- Logout from both roles and verify the header state resets.
