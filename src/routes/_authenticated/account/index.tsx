import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getProfile, getOrders, getAddresses, getWishlist } from "@/lib/auth.functions";
import { Package, MapPin, Heart, User, ArrowRight, ChevronRight } from "lucide-react";
import { formatMMK } from "@/lib/commerce.server";

export const Route = createFileRoute("/_authenticated/account/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["profile"],
        queryFn: () => getProfile(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["orders"],
        queryFn: () => getOrders(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["addresses"],
        queryFn: () => getAddresses(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["wishlist"],
        queryFn: () => getWishlist(),
      }),
    ]);
  },
  component: AccountDashboard,
});

function AccountDashboard() {
  const { data: profile } = useSuspenseQuery({
    queryKey: ["profile"],
    queryFn: () => getProfile(),
  });

  const { data: orders } = useSuspenseQuery({
    queryKey: ["orders"],
    queryFn: () => getOrders(),
  });

  const { data: addresses } = useSuspenseQuery({
    queryKey: ["addresses"],
    queryFn: () => getAddresses(),
  });

  const { data: wishlist } = useSuspenseQuery({
    queryKey: ["wishlist"],
    queryFn: () => getWishlist(),
  });

  const recentOrders = orders?.slice(0, 3) || [];

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stats */}
        <div className="p-6 rounded-2xl border border-border/40 bg-background/20 space-y-2">
          <div className="flex items-center justify-between">
            <Package className="h-5 w-5 text-muted-foreground" />
            <span className="text-2xl font-serif font-bold">{orders?.length || 0}</span>
          </div>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
            Total Orders
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-border/40 bg-background/20 space-y-2">
          <div className="flex items-center justify-between">
            <Heart className="h-5 w-5 text-muted-foreground" />
            <span className="text-2xl font-serif font-bold">{wishlist?.length || 0}</span>
          </div>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
            Favorites
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-border/40 bg-background/20 space-y-2">
          <div className="flex items-center justify-between">
            <MapPin className="h-5 w-5 text-muted-foreground" />
            <span className="text-2xl font-serif font-bold">{addresses?.length || 0}</span>
          </div>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
            Saved Addresses
          </p>
        </div>
      </div>

      {/* Profile Overview */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-serif">Account Overview</h2>
          <Link
            to="/account/profile"
            className="text-xs font-bold uppercase tracking-widest text-accent flex items-center gap-2"
          >
            Edit Profile <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="p-8 rounded-2xl border border-border/40 bg-background/20 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
              Full Name
            </span>
            <p className="text-xl">{profile?.full_name || "---"}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
              Email Address
            </span>
            <p className="text-xl text-muted-foreground">{profile?.email || "---"}</p>
          </div>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-serif">Recent Orders</h2>
          <Link
            to="/account/orders"
            className="text-xs font-bold uppercase tracking-widest text-accent flex items-center gap-2"
          >
            View All <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {recentOrders.length > 0 ? (
          <div className="space-y-4">
            {recentOrders.map((order) => (
              <Link
                key={order.id}
                to="/account/orders/$orderId"
                params={{ orderId: order.order_number }}
                className="flex items-center justify-between p-6 rounded-xl border border-border/40 bg-background/10 hover:border-accent/30 transition-all group"
              >
                <div className="flex gap-6 items-center">
                  <div className="h-12 w-12 rounded-full bg-accent/5 flex items-center justify-center text-accent">
                    <Package className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-bold font-mono uppercase tracking-tighter">
                      #{order.order_number}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.created_at || "").toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-bold text-accent uppercase tracking-widest">
                      {formatMMK(Number(order.total_amount_mmk || 0))}
                    </p>
                    <p className="text-[10px] text-muted-foreground uppercase">
                      {order.status.replace("_", " ")}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center rounded-2xl border border-dashed border-border/60">
            <p className="text-muted-foreground italic">No recent orders found.</p>
          </div>
        )}
      </section>
    </div>
  );
}
