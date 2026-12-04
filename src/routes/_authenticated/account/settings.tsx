import { createFileRoute } from "@tanstack/react-router";
import { ChangePasswordCard } from "@/components/account/ChangePasswordCard";
import { TwoFactorCard } from "@/components/account/TwoFactorCard";

export const Route = createFileRoute("/_authenticated/account/settings")({
  component: AccountSettingsPage,
});

function AccountSettingsPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-serif">Account Settings</h2>
        <p className="text-muted-foreground italic">
          Manage your account preferences and security.
        </p>
      </div>

      <div className="space-y-6">
        <ChangePasswordCard title="Password & Security" />
        <TwoFactorCard />
      </div>
    </div>
  );
}
