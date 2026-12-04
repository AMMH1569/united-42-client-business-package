# Plan: Make the Entire Admin Panel Fully Functional

This plan outlines the final steps to ensure all sections of the admin panel are fully functional, integrated with live data, and support complete CRUD operations.

## User Review Required

> [!IMPORTANT]
> This is a deep technical integration to make all admin modules (Exchange Rates, Articles, Collections, Promotions, etc.) functional. No visual changes will be made to the storefront.

- **Data Integrity**: All forms will be wired to real Supabase server functions.
- **CRUD Operations**: Delete functionality will be added where missing (Articles, Collections, Promotions).
- **Settings Persistence**: The site settings (identity, logistics) will be stored in a new `admin_settings` table.
- **Media Handling**: Product image URL fields will be properly integrated into both create and edit flows.

## Proposed Changes

### Database & Backend

- Add `deleteArticle`, `deleteCollection`, and `deletePromotion` to `src/lib/management.functions.ts`.
- Implement `src/lib/settings.functions.ts` to manage persistent site-wide configuration.
- Ensure all admin queries use real-time data with appropriate cache invalidation via React Query.

### Admin Modules

#### 1. Products (Create/Edit)

- **Image Integration**: Add `image_url` field and preview to `src/routes/_authenticated/admin/products.new.tsx` and `src/routes/_authenticated/admin/products.$productId.tsx`.
- **Relationships**: Ensure Brand and Category IDs are correctly persisted during both creation and updates.

#### 2. AI Knowledge

- **CRUD Interface**: Add "Add Knowledge" and "Edit Knowledge" modals to `src/routes/_authenticated/admin/knowledge.tsx`.
- **Delete Logic**: Integrate `deleteAIKnowledge` with a confirmation prompt.

#### 3. Promotions, Collections & Articles

- **Delete Actions**: Add working Delete buttons to the list views of these modules.
- **Status Toggles**: Ensure "Active" or "Published" toggles correctly update the database.

#### 4. Settings

- **Identity & Logistics**: Finish wiring the General Settings form to persist data like Store Name, Contact Email, and Delivery Fees.

#### 5. Profile

- **Admin Verification**: Ensure the admin profile view displays correct role information and allows name/phone updates.

## Technical Details

- **State Management**: Use `useMutation` for all write operations to provide loading states and success/error feedback.
- **Validation**: Use Zod schema validation within `createServerFn` handlers to maintain data integrity.
- **Security**: Maintain `requireSupabaseAuth` and `adminOnly` middleware on all sensitive server functions.
