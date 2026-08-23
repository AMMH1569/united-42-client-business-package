import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/promotions")({
  component: () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif">Promotions</h2>
        <p className="text-muted-foreground">Manage discounts, seasonal offers, and banners</p>
      </div>
      <div className="p-12 text-center border rounded-lg bg-muted/30">
        <p className="text-muted-foreground italic">Promotions management coming soon.</p>
      </div>
    </div>
  ),
});
