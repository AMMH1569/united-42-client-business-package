import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/settings/")({
  component: () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif">Settings</h2>
        <p className="text-muted-foreground">General website and business configuration</p>
      </div>
      <div className="p-12 text-center border rounded-lg bg-muted/30">
        <p className="text-muted-foreground italic">Site settings management coming soon.</p>
      </div>
    </div>
  ),
});
