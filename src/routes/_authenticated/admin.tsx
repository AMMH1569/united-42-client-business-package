import {
  createFileRoute,
  Outlet,
  Link,
  useLocation,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import {
  LayoutDashboard,
  Package,
  Tag,
  Layers,
  Inbox,
  CreditCard,
  Users,
  RefreshCcw,
  Zap,
  Library,
  FileText,
  Database as DbIcon,
  Settings,
  Search,
  ChevronRight,
  LogOut,
  Menu,
  ShieldCheck,
  ReceiptText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import * as React from "react";

const sidebarItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/admin/dashboard" },
  { label: "Products", icon: Package, href: "/admin/products" },
  { label: "Brands", icon: Tag, href: "/admin/brands" },
  { label: "Categories", icon: Layers, href: "/admin/categories" },
  { label: "Inventory", icon: Inbox, href: "/admin/inventory" },
  { label: "Orders", icon: CreditCard, href: "/admin/orders" },
  { label: "Payments", icon: CreditCard, href: "/admin/payments" },
  { label: "Customers", icon: Users, href: "/admin/customers" },
  { label: "Exchange Rates", icon: RefreshCcw, href: "/admin/exchange-rates" },
  { label: "Promotions", icon: Zap, href: "/admin/promotions" },
  { label: "Collections", icon: Library, href: "/admin/collections" },
  { label: "Articles", icon: FileText, href: "/admin/articles" },
  { label: "Receipts", icon: FileText, href: "/admin/receipts" },
  { label: "Invoice History", icon: ReceiptText, href: "/admin/invoices" },
  { label: "AI Knowledge", icon: DbIcon, href: "/admin/knowledge" },
  { label: "Backups", icon: ShieldCheck, href: "/admin/backups" },

  { label: "Profile", icon: Users, href: "/admin/profile" },
  { label: "Payment Details", icon: CreditCard, href: "/admin/settings/kbz-pay" },
  { label: "Settings", icon: Settings, href: "/admin/settings" },
];

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
  errorComponent: AdminErrorBoundary,
});

function AdminErrorBoundary({ error, reset }: { error: unknown; reset: () => void }) {
  const router = useRouter();
  const [retryError, setRetryError] = React.useState<string | null>(null);

  const retry = async () => {
    setRetryError(null);
    try {
      await router.invalidate();
      reset();
    } catch (retryFailure) {
      setRetryError(
        retryFailure instanceof Error ? retryFailure.message : "The request could not be retried.",
      );
    }
  };

  return (
    <div className="flex min-h-[50vh] items-center justify-center p-8">
      <div role="alert" className="max-w-lg space-y-3 text-center">
        <h2 className="text-xl font-semibold">This admin page couldn’t load</h2>
        <p className="text-sm text-muted-foreground">
          {error instanceof Error ? error.message : "An unexpected error occurred."}
        </p>
        {retryError && <p className="text-sm text-destructive">{retryError}</p>}
        <Button onClick={() => void retry()}>Retry</Button>
      </div>
    </div>
  );
}

function getAdminPageTitle(pathname: string): string {
  if (pathname === "/admin/products/new") return "Add Product";
  if (/^\/admin\/products\/[^/]+$/.test(pathname)) return "Edit Product";
  if (pathname === "/admin/articles/new") return "New Article";
  if (/^\/admin\/orders\/[^/]+$/.test(pathname)) return "Order Details";
  if (pathname === "/admin/receipts/new") return "New Receipt";
  if (/^\/admin\/receipts\/[^/]+$/.test(pathname)) return "Receipt Details";

  return sidebarItems.find((item) => item.href === pathname)?.label || "Admin Panel";
}

function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileNavOpen, setIsMobileNavOpen] = React.useState(false);

  // Swipe gestures: swipe left from the right edge opens Admin Control,
  // swiping horizontally on the panel closes it. Works with touch and mouse drag.
  React.useEffect(() => {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    const isTypingTarget = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      return !!el?.closest?.("input, textarea, [contenteditable=true]");
    };

    const onStart = (x: number, y: number, target: EventTarget | null) => {
      if (isTypingTarget(target) || (target as HTMLElement | null)?.closest?.("[data-ai-panel]")) {
        tracking = false;
        return;
      }
      const insidePanel = !!(target as HTMLElement | null)?.closest?.("[data-admin-panel]");
      tracking = isMobileNavOpen ? insidePanel : window.innerWidth - x < 60;
      startX = x;
      startY = y;
    };

    const onEnd = (x: number, y: number) => {
      if (!tracking) return;
      tracking = false;
      const dx = x - startX;
      const dy = y - startY;
      if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
      if (!isMobileNavOpen && dx < 0) setIsMobileNavOpen(true);
      else if (isMobileNavOpen) setIsMobileNavOpen(false);
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) onStart(t.clientX, t.clientY, e.target);
    };
    const onTouchEnd = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (t) onEnd(t.clientX, t.clientY);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      onStart(e.clientX, e.clientY, e.target);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      onEnd(e.clientX, e.clientY);
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [isMobileNavOpen]);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      toast.success("Logged out successfully");
      navigate({ to: "/admin/login" });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Failed to log out");
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Admin Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border/60 bg-sidebar md:block">
        <div className="h-full flex flex-col">
          <div className="border-b border-border/60 px-6 py-5">
            <h2 className="text-sm font-bold tracking-widest uppercase text-primary">
              Admin Control
            </h2>
            <p className="text-[10px] text-muted-foreground uppercase mt-1">United 42 Management</p>
          </div>

          <ScrollArea className="flex-1 py-4">
            <nav className="px-2 space-y-1">
              {sidebarItems.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/12 text-primary"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </ScrollArea>

          <div className="p-4 border-t space-y-2">
            <Link
              to="/"
              className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <ChevronRight className="h-3 w-3 rotate-180" />
              Back to Storefront
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 text-xs text-red-500 hover:text-red-600 transition-colors pt-2 border-t border-border/50"
            >
              <LogOut className="h-3 w-3" />
              Admin Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border/60 bg-background/80 px-6 backdrop-blur-xl">
          <h1 className="font-serif text-xl tracking-tight">
            {getAdminPageTitle(location.pathname)}
          </h1>
          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search..."
                className="h-10 w-64 rounded-lg border border-border bg-secondary/50 pl-9 text-sm outline-none transition-colors focus:border-primary"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              title="Logout"
              className="text-muted-foreground hover:text-red-500"
            >
              <LogOut className="h-5 w-5" />
            </Button>

            <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" title="Admin Control">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                data-admin-panel
                side="right"
                className="w-[280px] border-l border-border bg-sidebar p-0"
              >
                <div className="flex h-full flex-col">
                  <div className="border-b border-border/60 px-6 py-5">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
                      Admin Control
                    </h2>
                    <p className="mt-1 text-[10px] uppercase text-muted-foreground">
                      United 42 Management
                    </p>
                  </div>
                  <ScrollArea className="flex-1 py-4">
                    <nav className="space-y-1 px-2">
                      {sidebarItems.map((item) => {
                        const isActive = location.pathname === item.href;
                        return (
                          <Link
                            key={item.label}
                            to={item.href}
                            onClick={() => setIsMobileNavOpen(false)}
                            className={cn(
                              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                              isActive
                                ? "bg-primary/12 text-primary"
                                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                            )}
                          >
                            <item.icon className="h-4 w-4" />
                            {item.label}
                          </Link>
                        );
                      })}
                    </nav>
                  </ScrollArea>
                  <div className="space-y-2 border-t p-4">
                    <Link
                      to="/"
                      onClick={() => setIsMobileNavOpen(false)}
                      className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-primary"
                    >
                      <ChevronRight className="h-3 w-3 rotate-180" />
                      Back to Storefront
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 border-t border-border/50 pt-2 text-xs text-red-500 transition-colors hover:text-red-600"
                    >
                      <LogOut className="h-3 w-3" />
                      Admin Logout
                    </button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <div className="mx-auto w-full max-w-7xl flex-1 overflow-auto p-6 md:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
