import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/collections")({
  component: () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif">Collections</h2>
        <p className="text-muted-foreground">Curate product groups for the storefront</p>
      </div>
      <div className="p-12 text-center border rounded-lg bg-muted/30">
        <p className="text-muted-foreground italic">Collections management coming soon.</p>
      </div>
    </div>
  ),
});
