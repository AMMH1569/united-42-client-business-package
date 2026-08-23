import { useSuspenseQuery } from "@tanstack/react-query";
import { getBrands, getCategories } from "@/lib/catalog.functions";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface CatalogFiltersProps {
  filters: any;
  onFilterChange: (filters: any) => void;
}

export function CatalogFilters({ filters, onFilterChange }: CatalogFiltersProps) {
  const { data: brands } = useSuspenseQuery({
    queryKey: ["brands"],
    queryFn: () => getBrands(),
  });

  const { data: categories } = useSuspenseQuery({
    queryKey: ["categories"],
    queryFn: () => getCategories(),
  });

  // Extract unique origins from products would be better, but we'll use a curated list
  const origins = ["Scotland", "France", "Japan", "USA", "Ireland", "Italy", "Mexico"];

  return (
    <div className="space-y-8 p-6 bg-card/30 backdrop-blur-md rounded-2xl border border-border/40 sticky top-24">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-lg text-primary">Filters</h3>
          <button 
            onClick={() => onFilterChange({ 
              searchTerm: "", 
              brandId: undefined, 
              categoryId: undefined, 
              minPrice: 0, 
              maxPrice: 2000, 
              origin: undefined, 
              isFeatured: false, 
              isNewArrival: false,
              availability: "all"
            })}
            className="text-[10px] font-bold uppercase tracking-widest text-accent hover:underline"
          >
            Reset
          </button>
        </div>
        <Separator className="bg-border/20" />
      </div>

      {/* Category Filter */}
      <div className="space-y-4">
        <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Category</Label>
        <Select 
          value={filters.categoryId || "all"} 
          onValueChange={(val) => onFilterChange({ categoryId: val === "all" ? undefined : val })}
        >
          <SelectTrigger className="w-full bg-background/50 border-border/40">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat: any) => (
              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Brand Filter */}
      <div className="space-y-4">
        <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Brand</Label>
        <Select 
          value={filters.brandId || "all"} 
          onValueChange={(val) => onFilterChange({ brandId: val === "all" ? undefined : val })}
        >
          <SelectTrigger className="w-full bg-background/50 border-border/40">
            <SelectValue placeholder="All Brands" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Brands</SelectItem>
            {brands.map((brand: any) => (
              <SelectItem key={brand.id} value={brand.id}>{brand.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Origin Filter */}
      <div className="space-y-4">
        <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Origin</Label>
        <div className="flex flex-wrap gap-2">
          {origins.map((origin) => (
            <Badge 
              key={origin}
              variant={filters.origin === origin ? "default" : "outline"}
              className="cursor-pointer transition-all hover:border-accent"
              onClick={() => onFilterChange({ origin: filters.origin === origin ? undefined : origin })}
            >
              {origin}
            </Badge>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Price (USD)</Label>
          <span className="text-xs font-serif text-accent font-bold">
            ${filters.minPrice || 0} — ${filters.maxPrice || 2000}
          </span>
        </div>
        <Slider 
          value={[filters.minPrice || 0, filters.maxPrice || 2000]} 
          max={2000} 
          step={10}
          onValueChange={(val) => onFilterChange({ minPrice: val[0], maxPrice: val[1] })}
          className="py-4"
        />
      </div>

      {/* Quick Filters */}
      <div className="space-y-4">
        <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Status & Collections</Label>
        <div className="space-y-3">
          <div className="flex items-center space-x-3 group cursor-pointer" onClick={() => onFilterChange({ isFeatured: !filters.isFeatured })}>
            <Checkbox id="featured-sidebar" checked={filters.isFeatured} />
            <Label htmlFor="featured-sidebar" className="text-sm font-sans cursor-pointer group-hover:text-primary transition-colors">Featured Selection</Label>
          </div>
          <div className="flex items-center space-x-3 group cursor-pointer" onClick={() => onFilterChange({ isNewArrival: !filters.isNewArrival })}>
            <Checkbox id="new-sidebar" checked={filters.isNewArrival} />
            <Label htmlFor="new-sidebar" className="text-sm font-sans cursor-pointer group-hover:text-primary transition-colors">New Arrivals</Label>
          </div>
          <div className="flex items-center space-x-3 group cursor-pointer" onClick={() => onFilterChange({ availability: filters.availability === 'in_stock' ? 'all' : 'in_stock' })}>
            <Checkbox id="instock-sidebar" checked={filters.availability === 'in_stock'} />
            <Label htmlFor="instock-sidebar" className="text-sm font-sans cursor-pointer group-hover:text-primary transition-colors">In Stock Only</Label>
          </div>
        </div>
      </div>
    </div>
  );
}