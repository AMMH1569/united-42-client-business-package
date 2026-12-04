import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import {
  User,
  Package,
  MapPin,
  LogOut,
  Heart,
  Settings,
  ChevronRight,
  LayoutDashboard,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth-context";

export const Route = createFileRoute("/_authenticated/account")({
  component: AccountLayout,
});

function AccountLayout() {
  const { session } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const navItems = [
    { label: "Dashboard", to: "/account", icon: LayoutDashboard },
    { label: "Profile", to: "/account/profile", icon: User },
    { label: "Orders", to: "/account/orders", icon: Package },
    { label: "Saved Addresses", to: "/account/addresses", icon: MapPin },
    { label: "Favorites", to: "/account/favorites", icon: Heart },
    { label: "Settings", to: "/account/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="mb-12 space-y-2">
          <h1 className="text-5xl font-serif">Account</h1>
          <p className="text-muted-foreground italic">
            Manage your profile, orders and preferences.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-1">
            <nav className="flex flex-col space-y-2 sticky top-32">
              {navItems.map((item) => {
                const isActive =
                  location.pathname === item.to ||
                  (item.to !== "/account" && location.pathname.startsWith(item.to));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-3 px-6 py-4 rounded-xl border transition-all text-left font-serif text-lg ${
                      isActive
                        ? "bg-accent/10 border-accent text-accent shadow-[0_0_15px_rgba(202,138,4,0.1)]"
                        : "border-border/40 hover:border-accent/30 text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                );
              })}

              <div className="pt-8 mt-8 border-t border-border/40">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-6 py-4 rounded-xl border border-destructive/20 text-destructive hover:bg-destructive/5 transition-all w-full text-left font-serif text-lg"
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </button>
              </div>
            </nav>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-border/40 bg-card/30 p-8 backdrop-blur-sm min-h-[500px]">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
