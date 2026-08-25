import { createFileRoute } from "@tanstack/react-router";
import { ChangePasswordCard } from "@/components/account/ChangePasswordCard";

export const Route = createFileRoute("/_authenticated/account/settings")({
  component: AccountSettingsPage,
});

function AccountSettingsPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-serif">Account Settings</h2>
        <p className="text-muted-foreground italic">Manage your account preferences and security.</p>
      </div>

      <div className="space-y-6">
        <ChangePasswordCard title="Password & Security" />

        <div className="p-6 rounded-2xl border border-border/40 bg-background/20 space-y-4">
          <h3 className="font-serif text-lg">Notifications</h3>
          <div className="flex items-center justify-between py-2 border-b border-border/10">
            <div>
              <p className="font-bold">Email Notifications</p>
              <p className="text-xs text-muted-foreground">Receive updates about your orders via email.</p>
            </div>
            <div className="h-6 w-12 rounded-full bg-accent/20 border border-accent/40 relative">
               <div className="absolute right-1 top-1 h-4 w-4 rounded-full bg-accent" />
            </div>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border/10">
            <div>
              <p className="font-bold">SMS Updates</p>
              <p className="text-xs text-muted-foreground">Get delivery tracking via text message.</p>
            </div>
            <div className="h-6 w-12 rounded-full bg-muted border border-border relative">
               <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-muted-foreground/30" />
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl border border-border/40 bg-background/20 space-y-4">
          <h3 className="font-serif text-lg">Privacy</h3>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-bold">Two-Factor Authentication</p>
              <p className="text-xs text-muted-foreground">Enhance your account security.</p>
            </div>
            <button className="text-[10px] font-bold uppercase tracking-widest text-accent border border-accent/20 px-4 py-2 rounded-full hover:bg-accent/5 transition-all">
              Enable
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
