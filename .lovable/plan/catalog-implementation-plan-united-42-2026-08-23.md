# Catalog Implementation Plan - UNITED 42

Implement a production-ready product catalog for UNITED 42, featuring real database integration, advanced filtering, and SEO-optimized routes.

## Proposed Changes

### Database & Schema

- Verify/update `products`, `brands`, and `categories` tables to support all required fields (ABV, Origin, SKU, Specifications, etc.).
- Ensure `product_images` supports ordering and alt text.
- Add SEO metadata columns to `products`, `brands`, and `categories`.

### Server Functions (`src/lib/catalog.functions.ts`)

- `getProducts`: Searchable, filterable, and paginated query.
- `getProductBySlug`: Fetch detail data including specs, images, and related products.
- `getBrands` / `getBrandBySlug`: Listing and detailed brand info.
- `getCategories` / `getCategoryBySlug`: Listing and detailed category info.
- `getSearchSuggestions`: Fast keyword-based lookup.

### Components

- `ProductCard`: Responsive card with brand, ABV, size, and pricing.
- `ProductGallery`: Mobile-swipeable gallery with thumbnails and zoom.
- `CatalogFilters`: Sidebar (desktop) and Drawer (mobile) for advanced filtering.
- `Breadcrumbs`: Dynamic path navigation for products/brands/categories.

### Routes

- `/shop`: Main catalog with search and filters.
- `/products/$slug`: Detailed product view.
- `/brands` & `/brands/$slug`: Brand listing and curated brand products.
- `/categories` & `/categories/$slug`: Category listing and filtered products.

## Technical Details

- **Filtering**: Executed server-side via Supabase `.filter()` and `.or()` to avoid over-fetching.
- **SEO**: Individual `head()` exports for each route using Fraunces headings and database-driven metadata.
- **Optimized Images**: Use Supabase Storage public URLs with width/quality transforms if available.
- **Related Products**: Queries based on shared `category_id` or `brand_id`.

## User Review Required

- **Wholesale Display**: Should wholesale prices be visible to all users or only logged-in wholesale accounts? (Current plan shows both if available).
- **Search**: Should search be live (as you type) or triggered by enter/button?
