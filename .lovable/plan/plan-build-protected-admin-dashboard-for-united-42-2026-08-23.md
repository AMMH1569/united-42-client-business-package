# Plan: Build Protected Admin Dashboard for UNITED 42

Implement a comprehensive admin dashboard at `/admin` for product, order, customer, and site management, restricted to authorized administrators.

## User Review Required

> [!IMPORTANT]
>
> - The admin UI will be integrated into the existing layout but will have its own sidebar/navigation under the `/admin` path.
> - We will use the existing `adminOnly` middleware for server-side protection.

## Proposed Changes

### Database & Security

- Ensure all admin actions are authorized via `adminOnly` middleware.
- Use `supabaseAdmin` where RLS might block legitimate administrative tasks (e.g., viewing all user profiles).

### Server Functions (`src/lib/management.functions.ts`)

- Implement `getDashboardStats` for overview metrics (Total orders, Revenue, Low stock, etc.).
- Add CRUD functions for Products, Brands, and Categories.
- Add Order management functions (search, filter, status updates).
- Add Customer management functions.
- Add Website content management functions (Contact, Footer, SEO).

### Admin UI Components

- **AdminSidebar**: Navigation between admin sections.
- **AdminDashboardOverview**: High-level metrics and recent activity.
- **ProductManager**: Grid/Table with search, filters, and Create/Edit forms.
- **OrderManager**: Detailed order list with payment proof verification.
- **CustomerManager**: User list and profile views.
- **KnowledgeManager**: UI for the AI knowledge base.

### Routing (`src/routes/_authenticated/admin/`)

- `index.tsx`: Dashboard overview.
- `products/index.tsx`, `products/create.tsx`, `products/$id.tsx`: Product management.
- `orders/index.tsx`, `orders/$id.tsx`: Order management.
- `customers/index.tsx`: Customer management.
- `content/index.tsx`: SEO and website settings.
- `kbz-pay.tsx`: Payment method settings.

## Technical Details

- **Architecture**: All admin routes will be nested under `src/routes/_authenticated/admin` and guarded by a common layout component that checks for the 'admin' role.
- **Forms**: Use `react-hook-form` and `zod` for validation.
- **Data Fetching**: TanStack Query for caching and optimistic updates where appropriate.
- **File Storage**: Use Supabase Storage for product images and KBZ Pay QR codes.
