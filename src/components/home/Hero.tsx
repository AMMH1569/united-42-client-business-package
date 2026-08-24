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
                                        
                                            
                                            Fix the existing Admin Executive Overview so all dashboard information comes from the real application data.

IMPORTANT:

Do not modify the homepage.

Do not modify the Hero section.

Do not change the existing admin visual design.

Do not create mock or hardcoded data.

Do not add unrelated features.

Do not write this instruction into the website.

The current Executive Overview is not showing the real-time data from the store.

Connect the existing dashboard to the same persistent database used by the storefront and admin pages.

Dashboard Metrics

Make these values come from real database records:

Total Revenue

Active Orders

Total Customers

Total Products

Recent Orders

Inventory Alerts

Do not use hardcoded values such as $0.00, 0, or 1 unless those are actually the current database values.

Products

The Products metric must use the real Products data.

When an authorized admin creates a product:

Product created
→ database updated
→ Products page updates
→ Executive Overview product count updates

When a product is edited or removed, the dashboard must also update accordingly.

Customers

Total Customers must use the real customer/account data.

When a new customer registers:

Customer registered
→ database updated
→ Customers page updates
→ Executive Overview customer count updates

The /admin/customers page must use the same customer data.

Orders

Active Orders must use real orders.

Recent Orders must display actual recent orders from the database.

Show the existing order information such as:

Order number

Customer

Status

Total

Date

The existing View All button must open:

/admin/orders

When a new order is created, the dashboard should update without requiring a full application rebuild.

Revenue

Total Revenue must be calculated from the real order/payment data already used by the application.

Use the existing payment and order rules.

Do not create fake transactions.

Do not count cancelled or invalid transactions as revenue if the existing order/payment logic excludes them.

Inventory

Inventory Alerts must use the real product inventory quantities.

Detect products that are:

Low stock

Out of stock

Do not display "inventory is optimal" when real products have insufficient stock.

The existing Restock button must open:

/admin/inventory

Live Synchronization

Use the existing application's data-fetching architecture.

After an admin creates or edits data, refresh or invalidate the relevant dashboard queries automatically.

If the existing backend supports realtime database updates, use the existing realtime functionality.

Otherwise use reliable query refresh/invalidation after successful mutations.

Do not use localStorage as the primary database.

Do not use mock arrays.

Do not hardcode dashboard numbers.

Loading and Error States

Make sure the dashboard distinguishes between:

Loading

Successful empty data

Real data

Database/API error

Do not display 0 while data is still loading.

Do not silently replace a database error with fake empty values.

Navigation

Verify that the existing dashboard navigation works:

View All → /admin/orders

Restock → /admin/inventory

Products → /admin/products

Customers → /admin/customers

Do not redesign these buttons.

Final Verification

Verify the complete data flow using the existing application:

Create a Product from /admin/products.

Confirm it appears in Products.

Confirm the Executive Overview product count updates.

Create or register a Customer.

Confirm /admin/customers shows the customer.

Confirm Total Customers updates.

Create an Order using the existing storefront flow.

Confirm it appears in /admin/orders.

Confirm Recent Orders updates.

Confirm Active Orders updates according to the order status.

Change product inventory.

Confirm Inventory Alerts reflect the real inventory.

Confirm revenue uses the real order/payment data.

Fix any errors discovered during these checks.

Only modify the dashboard data connections and related data-fetching logic required for this task.

Do not change the homepage or unrelated UI.

Actually implement the functionality instead of only describing what should be done.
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