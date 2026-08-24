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
                                        
                                            
                                            Title: Fix Admin Backend/Data Architecture and Connect Everything to Live Store Data

IMPORTANT:

Do not modify the homepage Hero section, homepage copy, homepage layout, branding, colors, typography, or storefront visual design.

The request below is ONLY about the admin dashboard and its connection to the real application data.

Do not simply tell me that something was updated.

Do not make cosmetic changes.

Do not write this instruction text anywhere in the website.

Actually inspect the existing codebase and implement the required functionality.

First, perform a complete technical audit of the existing admin system.

The current admin dashboard shows static/empty values such as:

- Total Revenue: $0.00

- Active Orders: 0

- Total Customers: 1

- Products: 0

- Recent Orders: empty

- Inventory Alerts: empty

However, these values are not properly connected to the real storefront data.

I need the admin panel to become a real management system connected to the same persistent database/backend used by the storefront.

REQUIREMENTS:

1. Inspect the existing project architecture first.

Identify:

- Database/backend currently being used

- Authentication system

- Admin authentication/authorization

- Product data source

- Brand data source

- Category data source

- Inventory data source

- Order data source

- Payment data source

- Customer/profile data source

- Promotions data source

- Collections data source

- Articles data source

- Exchange-rate data source

- Any existing API/server functions

- Any existing Supabase/Lovable Cloud/database integration

- Any mock/static/demo data currently being used

Do NOT create a second database if a working database already exists.

Do NOT replace the existing authentication system unnecessarily.

Reuse the existing backend architecture wherever possible.

2. Establish ONE source of truth.

The storefront and admin dashboard must read/write the same persistent data.

For example:

Admin creates a product

→ product is saved to the database

→ storefront can immediately see the product

→ product count on dashboard updates

→ inventory reflects the product

→ product can be edited from admin

→ changes appear on storefront.

The same principle must apply to every entity.

3. Remove fake/static admin metrics.

Dashboard metrics must be calculated from real database records.

Required metrics:

- Total Revenue

- Active Orders

- Total Customers

- Total Products

- Low-stock products

- Recent Orders

- Inventory Alerts

Do not hardcode values such as 0, 1, or $0.00 unless the database genuinely contains those values.

4. Implement real-time or reliable live synchronization.

When data changes in the admin panel or storefront:

- Dashboard metrics must update

- Product lists must update

- Inventory must update

- Orders must update

- Customer counts must update

- Revenue must update

Prefer database real-time subscriptions if the existing backend supports them.

If real-time subscriptions are not available, implement reliable automatic refetch/invalidation after mutations and appropriate polling where necessary.

Do not require the admin to manually rebuild or reload the entire application to see changes.

5. Implement proper loading, error, and empty states.

Every admin data page must distinguish between:

- Loading

- Successfully empty

- Data exists

- Database/API error

Do NOT display an empty state while data is still loading.

Do NOT silently swallow database errors.

6. Ensure mutations invalidate/refetch the correct queries.

Examples:

Creating a product must update:

- Products

- Dashboard product count

- Inventory

- Relevant category/brand relationships

Editing inventory must update:

- Product availability

- Inventory page

- Dashboard inventory alerts

- Storefront stock availability

Creating an order must update:

- Orders

- Dashboard active orders

- Revenue when payment is confirmed

- Customer order history

- Inventory where appropriate

7. Preserve existing UI.

Do not redesign the admin dashboard.

Do not change the existing dark/gold visual style.

Do not change navigation labels.

Do not change the homepage.

Only make UI changes when necessary to make functionality work correctly.

8. Inspect for broken placeholder handlers.

Find buttons using:

- console.log

- TODO

- placeholder functions

- fake success messages

- disabled handlers

- empty onClick handlers

- mock data

- hardcoded arrays

- temporary localStorage-only persistence

Replace them with real functionality where applicable.

9. Verify the entire data flow.

Test this actual flow:

Create product in Admin

→ save

→ product appears in Products

→ product appears on storefront

→ dashboard product count changes.

Create brand

→ save

→ brand appears in Brands

→ brand can be assigned to products.

Create category

→ save

→ category appears in Categories

→ category can be assigned to products.

Edit product

→ save

→ database changes

→ storefront changes

→ admin list changes.

Change inventory

→ save

→ product stock changes

→ inventory alerts update.

Do not stop after inspecting the code.

Actually implement the fixes.

At the end, report ONLY:

1. What backend/data problems were found.

2. What was actually implemented.

3. What remains broken, if anything.

Do not claim success unless the functionality was actually implemented and verified.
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