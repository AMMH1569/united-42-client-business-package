import { createFileRoute, Link, useParams } from '@tanstack/react-router';
import { products } from '@/data/products';
import { formatUSD, formatMMK, resolveTier, savingsPercent, startingPrice } from '@/lib/pricing';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingCart, Minus, Plus, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/hooks/useCart';
import { useFavorites } from '@/hooks/useFavorites';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { ProductCard } from '@/components/ProductCard';

export const Route = createFileRoute('/products/$slug')({
  component: ProductDetail,
  head: ({ params }) => {
    const product = products.find(p => p.slug === params.slug);
    if (!product) return { title: 'Product Not Found | UNITED 42' };
    
    return {
      title: `${product.name} | UNITED 42`,
      meta: [
        { name: 'description', content: product.shortDescription },
        { property: 'og:title', content: `${product.name} | UNITED 42` },
        { property: 'og:description', content: product.shortDescription },
        { property: 'og:image', content: product.images[0]?.url },
        { property: 'og:type', content: 'product' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: product.images[0]?.url }
      ],
    };
  },
});

function ProductDetail() {
  const { slug } = useParams({ from: '/products/$slug' });
  const product = products.find(p => p.slug === slug);
  const { add } = useCart();
  const { toggle, has } = useFavorites();
  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  if (!product) return <div>Product not found</div>;

  const currentTier = resolveTier(product.priceTiers, qty);
  const isFavorite = has(product.id);
  const relatedProducts = products
    .filter(p => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = () => {
    add(product.id, qty);
    toast.success(`${qty} x ${product.name} added to cart`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <div className="container py-8">
        <nav className="flex mb-8 text-xs text-muted-foreground uppercase tracking-widest gap-2">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <span>/</span>
          <Link to="/shop" search={{ sort: 'featured' }} className="hover:text-primary transition-colors">Shop</Link>
          <span>/</span>
          <span className="text-foreground font-bold">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12 mb-20">
          {/* Left Column: Gallery */}
          <div className="flex flex-col gap-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-surface border border-border">
              <img 
                src={product.images[selectedImage]?.url || '/images/p-accessories.jpg'} 
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-6 gap-2">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={cn(
                      "aspect-square rounded-lg overflow-hidden border-2 transition-colors",
                      selectedImage === i ? "border-primary" : "border-transparent hover:border-border"
                    )}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Info */}
          <div className="flex flex-col gap-8">
            <div>
              <Link 
                to="/brands/$slug" 
                params={{ slug: product.brandSlug }}
                className="text-primary font-bold tracking-widest uppercase text-xs mb-2 block hover:underline"
              >
                {product.brandSlug}
              </Link>
              <h1 className="text-4xl font-serif mb-4 leading-tight">{product.name}</h1>
              <p className="text-muted-foreground text-lg leading-relaxed">{product.shortDescription}</p>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-serif font-bold text-primary">
                  {formatUSD(currentTier.unitPrice)}
                </span>
                <span className="text-sm text-muted-foreground">per unit</span>
              </div>
              <span className="text-sm text-muted-foreground">{formatMMK(currentTier.unitPrice)}</span>
            </div>

            <div className="flex flex-col gap-6 p-6 rounded-2xl bg-surface border border-border">
              <div className="flex flex-col gap-4">
                <span className="text-sm font-bold uppercase tracking-wider">Select Quantity</span>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-border rounded-full p-1 bg-background">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 rounded-full"
                      onClick={() => setQty(Math.max(1, qty - 1))}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <input 
                      type="number" 
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-12 text-center bg-transparent font-bold focus:outline-none"
                    />
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 rounded-full"
                      onClick={() => setQty(Math.min(product.stock, qty + 1))}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <span className="text-xs text-muted-foreground">{product.stock} units available</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="pb-2 font-medium">Quantity</th>
                      <th className="pb-2 font-medium">Unit Price</th>
                      <th className="pb-2 font-medium">Savings</th>
                      <th className="pb-2 font-medium">Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.priceTiers.map((tier, i) => {
                      const isActive = qty >= tier.minQuantity && (tier.maxQuantity === null || qty <= tier.maxQuantity);
                      const savings = savingsPercent(startingPrice(product.priceTiers), tier.unitPrice);
                      return (
                        <tr 
                          key={i} 
                          className={cn(
                            "border-b border-border/50 cursor-pointer hover:bg-primary/5 transition-colors",
                            isActive && "bg-primary/10 text-primary"
                          )}
                          onClick={() => setQty(tier.minQuantity)}
                        >
                          <td className="py-3">
                            {tier.minQuantity}{tier.maxQuantity ? `–${tier.maxQuantity}` : '+'}
                          </td>
                          <td className="py-3 font-bold">
                            {formatUSD(tier.unitPrice)}
                          </td>
                          <td className="py-3">
                            {savings > 0 ? `${savings}%` : '-'}
                          </td>
                          <td className="py-3 capitalize">
                            {tier.pricingType}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="pt-4 border-t border-border flex flex-col gap-4">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-medium">Subtotal</span>
                  <div className="text-right">
                    <div className="text-2xl font-serif font-bold text-primary">{formatUSD(currentTier.unitPrice * qty)}</div>
                    <div className="text-xs text-muted-foreground">{formatMMK(currentTier.unitPrice * qty)}</div>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Button 
                    className="flex-1 h-12 rounded-full gap-2 text-md font-bold"
                    onClick={handleAddToCart}
                    disabled={product.stock === 0}
                  >
                    <ShoppingCart className="h-5 w-5" />
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className={cn(
                      "h-12 w-12 rounded-full transition-colors",
                      isFavorite && "text-primary border-primary"
                    )}
                    onClick={() => toggle(product.id)}
                  >
                    <Heart className={cn("h-5 w-5", isFavorite && "fill-current")} />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Tabs/Sections */}
        <div className="grid md:grid-cols-3 gap-12 border-t border-border pt-20">
          <div className="md:col-span-2 space-y-12">
            <div>
              <h2 className="text-2xl font-serif mb-6">About this bottle</h2>
              <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed">
                {product.description}
              </div>
            </div>
            
            <div>
              <h2 className="text-2xl font-serif mb-6">Specifications</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {product.specifications.map((spec, i) => (
                  <div key={i} className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">{spec.label}</span>
                    <span className="text-sm font-bold">{spec.value}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-sm text-muted-foreground">SKU</span>
                  <span className="text-sm font-bold uppercase">{product.sku}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="p-8 rounded-3xl bg-surface border border-border">
              <h2 className="text-xl font-serif mb-6">Highlights</h2>
              <ul className="space-y-4">
                <li className="flex gap-3 text-sm">
                  <Check className="h-5 w-5 text-primary shrink-0" />
                  <span>Verified authentic import</span>
                </li>
                <li className="flex gap-3 text-sm">
                  <Check className="h-5 w-5 text-primary shrink-0" />
                  <span>Secure temperature-controlled storage</span>
                </li>
                <li className="flex gap-3 text-sm">
                  <Check className="h-5 w-5 text-primary shrink-0" />
                  <span>Same-day delivery in Yangon</span>
                </li>
              </ul>
            </div>

            <div className="p-8 rounded-3xl border border-primary/20 bg-primary/5">
              <h2 className="text-xl font-serif mb-4">Worth knowing</h2>
              <p className="text-sm text-muted-foreground leading-relaxed italic">
                "This spirit is best served at room temperature or with a single large ice cube to unlock its full aromatic potential."
              </p>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-32">
            <h2 className="text-3xl font-serif mb-12">Related Selections</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
