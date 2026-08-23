import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Heart } from "lucide-react";

const getWishlist = createServerFn({ method: "GET" }).handler(async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return [];

  const { data: wishlistItems } = await supabase
    .from("wishlist_items")
    .select("*, products(*, brands(*))")
    .eq("wishlist_id", (await supabase.from("wishlists").select("id").eq("user_id", session.user.id).single()).data?.id);
  
  return wishlistItems || [];
});

export const Route = createFileRoute("/favorites")({
  head: () => ({
    meta: [
      { title: "My Favorites | UNITED 42 Collection" },
      { name: "description", content: "View your saved selection of premium whiskies and fine spirits at UNITED 42." },
      { property: "og:title", content: "My Favorites | UNITED 42" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["wishlist"],
      queryFn: () => getWishlist(),
    });
  },
  component: FavoritesPage,
});

function FavoritesPage() {
  const { data: items } = useSuspenseQuery({
    queryKey: ["wishlist"],
    queryFn: () => getWishlist(),
  });

  return (
    <div className="container mx-auto px-4 py-24 md:py-32">
      <header className="flex flex-col md:flex-row justify-between items-center mb-20 gap-8">
        <div className="space-y-4 text-center md:text-left">
          <h1 className="font-serif text-5xl md:text-6xl text-primary">Your Collection</h1>
          <p className="text-muted-foreground max-w-md">Refined spirits you've selected for future enjoyment.</p>
        </div>
        <div className="h-20 w-20 rounded-full border border-border/50 flex items-center justify-center">
          <Heart className="h-8 w-8 text-accent fill-accent/10" />
        </div>
      </header>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
          <p className="font-serif text-3xl text-muted-foreground italic">Your vault is currently empty.</p>
          <a 
            href="/shop" 
            className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent border-b border-accent pb-1 hover:text-primary hover:border-primary transition-all"
          >
            Explore the full collection
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12">
          {items.map((item: any) => (
            <ProductCard key={item.id} product={item.products} />
          ))}
        </div>
      )}
    </div>
  );
}