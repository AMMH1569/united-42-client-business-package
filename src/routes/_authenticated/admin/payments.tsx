import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/payments")({
  component: () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif">Payment Management</h2>
        <p className="text-muted-foreground">Verify manual payments and KBZ Pay transfers</p>
      </div>
      <div className="p-12 text-center border rounded-lg bg-muted/30">
        <p className="text-muted-foreground italic">Payment verification dashboard coming soon.</p>
      </div>
    </div>
  ),
});
