import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-background px-4 py-20 md:px-6 lg:min-h-[90vh]">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="premium-bg-container !relative !inset-auto !h-full !w-full !z-0">
          <div className="premium-bg-layer" />
          <div className="premium-bg-waves" />
          <div className="premium-bg-particles" />
          <div className="premium-bg-vignette" />
        </div>
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/20 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <span className="mb-6 inline-block text-[10px] font-bold tracking-[0.3em] text-primary uppercase md:text-xs">
          Retail & wholesale supply
        </span>
        <h1 className="mb-8 font-serif text-5xl font-medium tracking-tight md:text-8xl lg:text-9xl">
          Discover More. <br />
          <span className="italic text-primary/90">Shop Smarter.</span>
        </h1>
        <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
          '''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''
                                        
                                            
                                            Title: Make the Entire Admin Panel Fully Functional

IMPORTANT:

This is an implementation task, not a visual redesign.

Do not modify the homepage.

Do not modify the Hero section.

Do not change homepage text.

Do not change branding.

Do not change the existing admin visual design unless a small UI change is technically required for functionality.

Do not write this prompt or any part of it into the website.

Do not respond with “I updated the Hero section” or another unrelated confirmation.

Inspect the existing codebase and make the admin panel fully functional.

The admin sidebar currently contains:

- Dashboard

- Products

- Brands

- Categories

- Inventory

- Orders

- Payments

- Customers

- Exchange Rates

- Promotions

- Collections

- Articles

- AI Knowledge

- Profile

- Settings

Every section must have a working route, working page, working data source, and working actions.

==================================================

1. PRODUCTS

==================================================

Make /admin/products fully functional.

Required functionality:

- Product list

- Search

- Filtering

- Product details

- Add Product

- Edit Product

- Delete Product

- Product status

- Product image handling

- Price

- Stock quantity

- SKU if supported

- Brand relationship

- Category relationship

- Description

- Product visibility

The Add Product button must actually open a working form.

Saving must persist to the real database.

Edit must load the existing product data.

Saving an edit must update the existing database record.

Delete must actually delete or safely archive the product according to the existing data model.

After mutation, the product list and dashboard must update.

==================================================

2. BRANDS

==================================================

Make /admin/brands fully functional.

Required:

- List brands

- Add Brand

- Edit Brand

- Delete Brand

- Search

- Brand logo/image if supported

- Brand description if supported

- Product relationship

The Add Brand and Edit buttons must actually work.

Persist all changes to the database.

==================================================

3. CATEGORIES

==================================================

Make /admin/categories fully functional.

Required:

- List categories

- Add Category

- Edit Category

- Delete Category

- Search

- Category description/image if supported

- Parent category if the existing schema supports it

Category changes must immediately become available when creating/editing products.

==================================================

4. INVENTORY

==================================================

Make /admin/inventory fully functional.

Inventory must be connected to actual product records.

Show:

- Product

- SKU if available

- Current stock

- Stock status

- Low-stock status

- Out-of-stock status

Allow authorized admin users to update inventory.

Inventory changes must update the corresponding product.

The storefront must respect the real inventory quantity.

Dashboard inventory alerts must use the same inventory data.

==================================================

5. ORDERS

==================================================

Make /admin/orders fully functional.

Show real orders from the database.

Required:

- Order list

- Order details

- Customer

- Items

- Quantity

- Prices

- Subtotal

- Delivery/shipping if supported

- Total

- Payment status

- Order status

- Order date

Allow appropriate order status updates.

Order status changes must persist.

Dashboard Recent Orders and Active Orders must use these same orders.

==================================================

6. PAYMENTS

==================================================

Make /admin/payments functional and connected to real payment/order records.

Show:

- Payment/order

- Customer

- Amount

- Currency

- Payment status

- Payment method if available

- Date

- Related order

Do not create fake payment records.

Use the actual payment architecture already present in the project.

==================================================

7. CUSTOMERS

==================================================

This is currently broken.

When clicking Customers, the page does not properly appear.

Fix the /admin/customers route completely.

The page must load successfully without a blank page, routing error, or console error.

Show real registered customer accounts/profiles from the existing authentication/database system.

Include where available:

- Customer name

- Email

- Phone

- Registration date

- Account status

- Number of orders

- Total spent

Clicking a customer should show their relevant customer details/order history if the existing architecture supports it.

The Dashboard Total Customers value must come from this same customer data.

==================================================

8. EXCHANGE RATES

==================================================

Make /admin/exchange-rates functional.

The currently configured exchange rate must come from persistent data/configuration rather than a hardcoded UI-only value.

If the storefront displays:

1 USD = 3,500 MMK

then the admin exchange-rate system must be the source of truth.

Changing the rate in admin must update the storefront wherever that exchange rate is used.

Do not hardcode 3,500 into multiple components.

==================================================

9. PROMOTIONS

==================================================

Make /admin/promotions functional.

Required where supported by the existing schema:

- Create promotion

- Edit promotion

- Delete/deactivate promotion

- Start/end dates

- Discount

- Active/inactive status

Promotions must affect storefront pricing only when valid.

==================================================

10. COLLECTIONS

==================================================

Make /admin/collections functional.

Required:

- Create collection

- Edit collection

- Delete/archive collection

- Assign products

- Remove products

- Save changes

Storefront collections must use the same data.

==================================================

11. ARTICLES

==================================================

Make /admin/articles functional.

Required:

- Create

- Edit

- Publish/unpublish

- Delete/archive

- Save

- Load existing article content

Use persistent database storage.

==================================================

12. AI KNOWLEDGE

==================================================

Do not redesign this page.

Inspect the existing implementation and ensure its existing save/load functionality actually persists data.

If it is currently only a visual placeholder, connect it to the existing backend architecture where appropriate.

==================================================

13. PROFILE

==================================================

Make /admin/profile load the authenticated admin's real profile.

Editing profile information must persist.

Do not create fake profile data.

==================================================

14. SETTINGS

==================================================

Make /admin/settings load and save real settings.

Do not create multiple disconnected copies of configuration.

==================================================

15. BUTTON AUDIT

==================================================

Perform a sitewide ADMIN button audit.

Check every:

- Add

- Create

- Save

- Update

- Edit

- Delete

- Archive

- Publish

- Unpublish

- View

- Details

- Search

- Filter

- Refresh

- Back

- Close

- Confirm

- Cancel

button.

Every button must either:

A. perform its intended action,

or

B. intentionally navigate to a working page/modal.

There must be no dead buttons.

==================================================

16. ROUTING AUDIT

==================================================

Verify every admin route.

Especially:

/admin

/admin/products

/admin/brands

/admin/categories

/admin/inventory

/admin/orders

/admin/payments

/admin/customers

/admin/exchange-rates

/admin/promotions

/admin/collections

/admin/articles

/admin/knowledge

/admin/profile

/admin/settings

Every route must load successfully.

Fix incorrect imports, route mismatches, missing components, runtime exceptions, and data-loading failures.

==================================================

17. SECURITY

==================================================

Do not expose admin-only operations to unauthenticated customers.

Use the existing authentication/authorization system.

Admin CRUD operations must be protected appropriately.

Do not put secret keys in frontend code.

==================================================

18. FINAL VERIFICATION

==================================================

After implementation, test:

- Admin navigation

- Customer page

- Add product

- Edit product

- Delete product

- Add brand

- Edit brand

- Add category

- Edit category

- Inventory update

- Order loading

- Payment loading

- Customer loading

- Exchange-rate update

- Promotions

- Collections

- Articles

- Profile

- Settings

Do not just say these were tested.

Actually inspect the implementation and fix errors discovered during testing.

Do not make unrelated homepage changes.

At the end, provide a concise implementation report containing only the real changes made and any remaining blockers.
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button asChild size="lg" className="h-14 min-w-[200px] text-sm font-bold tracking-widest uppercase">
            <Link to="/shop" search={{}}>
              Shop Products <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-14 min-w-[200px] text-sm font-bold tracking-widest uppercase border-primary/20 hover:bg-primary/5">
            <Link to="/wholesale">
              Explore Wholesale
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}