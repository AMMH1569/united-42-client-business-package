import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getWishlist, toggleWishlist } from "@/lib/auth.functions";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Heart, Loader2 } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/account/favorites")({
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

  const toggleWishlistFn = useServerFn(toggleWishlist);

  const handleRemove = async (productId: string) => {
    try {
      await toggleWishlistFn({
        data: { product_id: productId },
      });
      toast.success("Removed from favorites");
    } catch (e) {
      toast.error("Failed to remove item");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-serif">Your Favorites</h2>
        <p className="text-muted-foreground italic">
          Refined spirits you've selected for future enjoyment.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/10 flex items-center justify-center text-muted-foreground/30">
            <Heart className="h-10 w-10" />
          </div>
          <p className="text-muted-foreground">Your vault is currently empty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((item) => (
            <div key={item.id} className="relative group">
              <ProductCard product={item.product} />
              <button
                onClick={() => handleRemove(item.product.id)}
                className="absolute top-4 right-4 p-2 rounded-full bg-background/80 backdrop-blur border border-border opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive"
              >
                <Heart className="h-4 w-4 fill-destructive text-destructive" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
