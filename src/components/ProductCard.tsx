import { cn } from "@/lib/utils"
import { Product } from "@/data/products"
import { formatUSD, formatMMK, startingPrice, savingsPercent, bestPrice } from "@/lib/pricing"
import { Link } from "@tanstack/react-router"
import { Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useFavorites } from "@/hooks/useFavorites"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { has, toggle } = useFavorites()
  const sPrice = startingPrice(product.priceTiers)
  const bPrice = bestPrice(product.priceTiers)
  const savings = savingsPercent(sPrice, bPrice)
  const isFavorite = has(product.id)

  return (
    <div className="group flex flex-col gap-4 p-4 rounded-2xl bg-surface border border-border hover:border-primary transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-background">
        <Link 
          to="/products/$slug" 
          params={{ slug: product.slug }}
          className="block w-full h-full"
        >
          <img 
            src={product.images[0]?.url || '/images/p-accessories.jpg'} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </Link>
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {savings > 0 && (
            <span className="bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 rounded-full">
              SAVE {savings}% AT VOLUME
            </span>
          )}
          {product.stock <= 5 && product.stock > 0 && (
            <span className="bg-destructive text-destructive-foreground text-[10px] font-bold px-2 py-1 rounded-full">
              LOW STOCK
            </span>
          )}
          {product.stock === 0 && (
            <span className="bg-muted text-muted-foreground text-[10px] font-bold px-2 py-1 rounded-full">
              OUT OF STOCK
            </span>
          )}
        </div>
        <button 
          onClick={() => toggle(product.id)}
          className={cn(
            "absolute top-3 right-3 h-8 w-8 rounded-full bg-background/80 backdrop-blur flex items-center justify-center transition-colors",
            isFavorite ? "text-primary" : "text-muted-foreground hover:text-primary"
          )}
        >
          <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
        </button>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
          {product.brandSlug} • {product.stock} IN STOCK
        </span>
        <Link 
          to="/products/$slug" 
          params={{ slug: product.slug }}
          className="font-serif text-lg leading-tight line-clamp-1 hover:text-primary transition-colors"
        >
          {product.name}
        </Link>
        <p className="text-xs text-muted-foreground line-clamp-2">{product.shortDescription}</p>
      </div>
      <div className="mt-auto pt-2 border-t border-border">
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <span className="text-xs text-muted-foreground">From</span>
            <span className="text-xl font-serif font-bold text-primary">{formatUSD(sPrice)}</span>
          </div>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{formatMMK(sPrice)}</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[10px] font-bold text-muted-foreground border border-border px-2 py-0.5 rounded uppercase">24+ Wholesale</span>
          <Button 
            variant="outline" 
            size="sm" 
            asChild
            className="h-8 text-[10px] font-bold uppercase tracking-wider px-3 border-primary/30 group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
          >
            <Link to="/products/$slug" params={{ slug: product.slug }}>
              View Details
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
