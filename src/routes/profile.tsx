import { createFileRoute, Link } from "@tanstack/react-router";
import { useProfile } from "@/lib/profile";
import { useOrders } from "@/lib/orders";
import { useFavorites } from "@/lib/favorites";
import { getProductBySlug } from "@/lib/catalog";
import { User, Package, Heart, LogOut, ChevronRight, MapPin, Phone } from "lucide-react";
import { ProductCard } from "@/components/catalog/ProductCard";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { name, phone, address } = useProfile();
  const orders = useOrders((state) => state.orders);
  const favoriteIds = useFavorites((state) => state.productIds);
  
  const favoriteProducts = favoriteIds
    .map(id => getProductBySlug(id))
    .filter((p): p is any => !!p);

  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-16">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Profile Header */}
        <div className="flex items-center gap-8 pb-12 border-b border-white/5">
          <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
            <User className="w-12 h-12 text-primary" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-serif font-bold">{name || "Guest Connoisseur"}</h1>
            <p className="text-muted-foreground uppercase tracking-widest text-[10px] font-bold">Premium Tier Member</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Info Card */}
          <div className="md:col-span-1 space-y-8">
            <div className="premium-card p-6 rounded-2xl space-y-6">
              <h2 className="text-lg font-serif font-bold">Guest Info</h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Phone</p>
                    <p className="text-sm">{phone || "Not set"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Default Address</p>
                    <p className="text-sm">{address || "Not set"}</p>
                  </div>
                </div>
              </div>
              <Link 
                to="/checkout" 
                className="block text-center py-3 border border-white/10 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-white/5 transition-colors"
              >
                Edit Details
              </Link>
            </div>
          </div>

          {/* Activity Tabs/List */}
          <div className="md:col-span-2 space-y-12">
            {/* Orders */}
            <section className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-serif font-bold flex items-center gap-3">
                  <Package className="w-6 h-6 text-primary" />
                  Recent Orders
                </h2>
                <Link to="/track" className="text-[10px] font-bold uppercase tracking-widest text-primary hover:opacity-80">Track All</Link>
              </div>

              {orders.length === 0 ? (
                <div className="p-12 border border-dashed border-white/10 rounded-2xl text-center space-y-4">
                  <p className="text-muted-foreground italic">No orders yet.</p>
                  <Link to="/shop" className="inline-block text-[10px] font-bold uppercase tracking-widest border-b border-primary/20 pb-1">Start Shopping</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.slice(0, 3).map((order) => (
                    <Link 
                      key={order.id}
                      to="/order-confirmation/$orderId"
                      params={{ orderId: order.id }}
                      className="flex items-center justify-between p-6 premium-card rounded-xl group"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-sm tracking-tighter">#{order.id}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="font-bold text-sm">{order.total.toLocaleString()} Ks</p>
                          <p className="text-[10px] text-primary uppercase font-bold">{order.status}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-white transition-colors" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Favorites Preview */}
            <section className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-serif font-bold flex items-center gap-3">
                  <Heart className="w-6 h-6 text-primary" />
                  Wishlist
                </h2>
                <Link to="/favorites" className="text-[10px] font-bold uppercase tracking-widest text-primary hover:opacity-80">View All</Link>
              </div>

              {favoriteProducts.length === 0 ? (
                <div className="p-12 border border-dashed border-white/10 rounded-2xl text-center space-y-4">
                  <p className="text-muted-foreground italic">Your wishlist is empty.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {favoriteProducts.slice(0, 2).map((product: any) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
