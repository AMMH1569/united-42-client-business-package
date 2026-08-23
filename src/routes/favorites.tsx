import { createFileRoute } from '@tanstack/react-router';
import { useFavorites } from '@/hooks/useFavorites';
import { products } from '@/data/products';
import { ProductCard } from '@/components/ProductCard';
import { Heart, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';

export const Route = createFileRoute('/favorites')({
  component: FavoritesPage,
  head: () => ({
    title: 'Your Favorites | UNITED 42',
    meta: [
      { name: 'description', content: 'Your curated list of premium spirits and rare finds from UNITED 42.' },
      { property: 'og:title', content: 'Your Favorites | UNITED 42' },
      { property: 'og:type', content: 'website' },
    ],
  }),
});

function FavoritesPage() {
  const { favorites } = useFavorites();
  const favoriteProducts = products.filter(p => favorites.includes(p.id));

  return (
    <div className="container py-12">
      <div className="flex items-center gap-4 mb-12">
        <Heart className="h-8 w-8 text-primary fill-primary" />
        <h1 className="text-4xl font-serif">Your Favorites</h1>
      </div>

      {favoriteProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {favoriteProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-32 bg-surface rounded-3xl border border-dashed border-border flex flex-col items-center gap-6">
          <Heart className="h-16 w-16 text-muted-foreground/30" />
          <h3 className="text-xl font-serif">No favorites yet</h3>
          <p className="text-muted-foreground max-w-sm">
            Save items you love to find them easily later.
          </p>
          <Button asChild className="rounded-full px-8">
            <Link to="/shop" search={{ sort: 'featured' }}>Start Shopping</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
