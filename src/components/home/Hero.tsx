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
                                        
                                            
                                            Title: Build the Executive Overview as a Real-Time Live Admin Dashboard

IMPORTANT:

Do not redesign the existing dashboard.

Keep the current dark/gold United 42 admin design, layout, typography, cards, navigation, and overall visual appearance.

Do not modify the homepage.

Do not modify the Hero section.

Do not add this instruction text or any prompt text anywhere in the website.

This task is ONLY to make the Executive Overview functional and connected to real live data.

==================================================

CURRENT PROBLEM

==================================================

The Executive Overview currently displays values such as:

TOTAL REVENUE

$0.00

ACTIVE ORDERS

0

TOTAL CUSTOMERS

1

PRODUCTS

0

Recent Orders appears empty.

Inventory Alerts says inventory is optimal.

These values appear to be disconnected from the actual store.

Fix this.

==================================================

1. TOTAL REVENUE

==================================================

Calculate Total Revenue from real completed/paid orders.

Do not use a hardcoded value.

Do not count cancelled/unpaid orders as revenue unless the existing business rules explicitly require it.

Use the actual currency/exchange-rate architecture already present.

The displayed revenue must update when a qualifying payment/order is created or changed.

==================================================

2. ACTIVE ORDERS

==================================================

Calculate Active Orders from actual orders.

Use the existing order-status model.

Exclude completed/cancelled orders when appropriate.

The value must update when an order changes status.

==================================================

3. TOTAL CUSTOMERS

==================================================

Calculate Total Customers from actual registered customer profiles/accounts.

Do not use a hardcoded number.

The number must increase when a new customer registers.

It must remain synchronized with /admin/customers.

==================================================

4. PRODUCTS

==================================================

Calculate Products from actual product records.

Creating a product must increase the dashboard product count.

Deleting/archiving a product must update the count according to the existing product visibility rules.

The dashboard and /admin/products must use the same source.

==================================================

5. RECENT ORDERS

==================================================

Connect Recent Orders to the real orders table.

Show actual recent orders.

Include:

- Order number

- Status

- Total

- Date

The View All button must navigate to:

/admin/orders

The displayed orders must update when new orders are created.

==================================================

6. INVENTORY ALERTS

==================================================

Connect Inventory Alerts to actual inventory/product stock.

Detect:

- Low stock

- Out of stock

Use a configurable low-stock threshold if one already exists.

If no threshold exists, implement a sensible configurable threshold in the existing admin settings/data model rather than hardcoding it across components.

The Restock button must navigate to:

/admin/inventory

Do not display “inventory levels are optimal” when products actually have low/out-of-stock quantities.

==================================================

7. LIVE DATA

==================================================

The Executive Overview must use the same persistent backend/database as every other admin page and the storefront.

Required data relationships:

PRODUCTS

Admin Products

↕

Database

↕

Storefront

↕

Dashboard Products metric

BRANDS

Admin Brands

↕

Database

↕

Products

↕

Storefront

CATEGORIES

Admin Categories

↕

Database

↕

Products

↕

Storefront

INVENTORY

Admin Inventory

↕

Database

↕

Products

↕

Storefront stock

↕

Dashboard Inventory Alerts

CUSTOMERS

Customer registration

↕

Database

↕

Admin Customers

↕

Dashboard Total Customers

ORDERS

Customer checkout

↕

Database

↕

Admin Orders

↕

Dashboard Active Orders

↕

Dashboard Recent Orders

PAYMENTS

Payment

↕

Database

↕

Orders

↕

Dashboard Revenue

==================================================

8. REAL-TIME SYNCHRONIZATION

==================================================

Prefer the existing backend's real-time subscription functionality if available.

When a database record changes:

- Dashboard should update

- Relevant admin list should update

- Storefront should update where applicable

If true database realtime is not supported by the current architecture, implement reliable query invalidation/refetching after every mutation.

Do not rely on manually refreshing the browser.

==================================================

9. NAVIGATION

==================================================

Verify these dashboard links:

View All → /admin/orders

Restock → /admin/inventory

Products → /admin/products

Customers → /admin/customers

All sidebar links must work.

==================================================

10. LOADING AND ERROR HANDLING

==================================================

Every dashboard card must have a proper loading state.

If data fails to load, show a useful error state rather than silently showing 0.

Important:

Do not confuse:

database value = 0

with

database failed to load.

Those are different states.

==================================================

11. NO MOCK DATA

==================================================

Search the dashboard implementation for:

- hardcoded metrics

- demo arrays

- fake orders

- fake customers

- fake inventory

- placeholder values

- mock API responses

Remove these from production dashboard logic.

Use real database queries.

==================================================

12. FINAL QA

==================================================

Perform this end-to-end test:

1. Create a product from /admin/products.

2. Confirm it persists.

3. Confirm Products metric changes.

4. Confirm the product is available to the storefront where appropriate.

5. Create/edit a brand.

6. Confirm it persists.

7. Confirm it can be associated with products.

8. Create/edit a category.

9. Confirm it persists.

10. Confirm it can be associated with products.

11. Change inventory.

12. Confirm the dashboard inventory state changes.

13. Register/create a customer.

14. Confirm /admin/customers loads the customer.

15. Confirm Total Customers updates.

16. Create/place an order using the existing storefront checkout.

17. Confirm the order appears in /admin/orders.

18. Confirm Recent Orders updates.

19. Confirm Active Orders updates according to order status.

20. Complete/confirm a payment using the existing payment system.

21. Confirm revenue updates according to the existing payment rules.

Fix any errors found during this process.

Do not stop at the UI.

The goal is a fully connected, production-ready admin dashboard where the storefront, database, admin pages, and Executive Overview all use the same live source of truth.

At the end, report exactly what was implemented and any remaining technical blocker.

Do not report that the task is complete if the functionality is still only mocked or visually implemented.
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