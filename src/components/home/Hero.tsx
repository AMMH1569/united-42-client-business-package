import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-background px-4 py-20 md:px-6 lg:min-h-[90vh]">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1592318963776-353d71999943?auto=format&fit=crop&q=80&w=2000"
          alt="Premium Liquor"
          className="h-full w-full object-cover opacity-30 grayscale transition-transform duration-10000 hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <span className="mb-6 inline-block text-[10px] font-bold tracking-[0.3em] text-primary uppercase md:text-xs">
          Retail & wholesale supply
        </span>
        <h1 className="mb-8 font-serif text-5xl font-medium tracking-tight md:text-8xl lg:text-9xl">
          Discover More. <br />
          <span className="italic text-primary/90">Shop Smarter.</span>
        </h1>
        <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl whitespace-pre-line">
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            Continue developing UNITED 42.\n\nImplement the complete order and inventory management system.\n\nORDER:\n\nEach order must contain:\n\n- Unique order number\n\n- Customer\n\n- Customer contact information\n\n- Order items\n\n- Product\n\n- SKU\n\n- Quantity\n\n- Retail/Wholesale mode\n\n- Unit price\n\n- Total\n\n- Currency\n\n- Exchange rate used\n\n- Payment status\n\n- Order status\n\n- Payment screenshot reference\n\n- Delivery address\n\n- Latitude\n\n- Longitude\n\n- Order date\n\nORDER STATUS:\n\nSupport:\n\nPending\n\nPayment Review\n\nPayment Confirmed\n\nPreparing\n\nDispatched\n\nDelivered\n\nCancelled\n\nRejected\n\nPAYMENT STATUS:\n\nSupport:\n\nPending\n\nConfirmed\n\nRejected\n\nRefunded\n\nORDER HISTORY:\n\nCreate OrderStatusHistory.\n\nRecord:\n\n- Previous status\n\n- New status\n\n- Changed by\n\n- Timestamp\n\n- Note\n\nCUSTOMER:\n\nCustomer can view:\n\n- Current order status\n\n- Order number\n\n- Items\n\n- Quantities\n\n- Prices\n\n- Purchasing mode\n\n- Payment status\n\n- Delivery information\n\n- Historical exchange rate\n\nADMIN:\n\nAdmin can:\n\n- Search orders\n\n- Filter orders\n\n- Open order details\n\n- Update order status\n\n- Review payment\n\n- View customer\n\n- View delivery information\n\n- View map coordinates\n\n- View order history\n\nINVENTORY:\n\nAdmin can:\n\n- View stock\n\n- Increase stock\n\n- Decrease stock\n\n- Adjust stock\n\n- View inventory history\n\nTrack:\n\n- Previous quantity\n\n- New quantity\n\n- Difference\n\n- Reason\n\n- Admin\n\n- Date\n\nSTOCK RULES:\n\nOut-of-stock products cannot be ordered.\n\nCheckout must validate stock.\n\nOrder creation must validate stock transactionally.\n\nAfter successful order creation:\n\n- Reduce stock\n\nIf order is cancelled according to configured business rules:\n\n- restore stock when appropriate\n\n- create inventory transaction\n\nNever allow negative stock.\n\nCreate useful inventory indexes and database constraints."}
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button asChild size="lg" className="h-14 min-w-[200px] text-sm font-bold tracking-widest uppercase">
            <Link to="/shop">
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
