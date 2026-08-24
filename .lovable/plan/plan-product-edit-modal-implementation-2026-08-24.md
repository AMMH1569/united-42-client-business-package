# Plan: Product Edit Modal Implementation

The user wants to fix the "Edit" functionality in the Admin Products dashboard. Currently, clicking "Edit" likely navigates to a separate page or is broken. The request is to make it work similarly to the "Brands" page, where editing happens within a modal (Dialog).

## User Review Required

> [!IMPORTANT]
> I will change the product edit flow to use a modal/dialog instead of a separate page. This will keep the user on the products list for a faster editing experience.

## Proposed Changes

### Admin Dashboard
- **Update Product Management Route (`src/routes/_authenticated/admin/products.tsx`)**
    - Add state to track the `editingProduct`.
    - Modify the `Dialog` component to handle both "Add" and "Edit" modes.
    - Populate the `formData` state when an "Edit" button is clicked.
    - Update `handleSubmit` to call `updateProduct` if `editingProduct` is set, otherwise call `createProduct`.
    - Reset the form and clear `editingProduct` when the dialog is closed.
    - Update the "Edit" button in the product card to trigger the modal instead of navigating.

### Hero Section
- **Update Text (`src/components/home/Hero.tsx`)**
    - Replace the current placeholder/error text with the verbatim instructions provided by the user.

## Technical Details
- Use `useState` for `editingProduct`.
- Refactor `handleSubmit` logic to branch based on `editingProduct`.
- Ensure `updateProduct` from `@/lib/management.functions` is correctly integrated.
- Ensure `useMutation` for updates is implemented with proper query invalidation (`["admin", "products"]`, `["catalog"]`).
