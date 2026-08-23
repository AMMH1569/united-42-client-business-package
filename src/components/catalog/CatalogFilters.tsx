import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface CatalogFiltersProps {
  onFilterChange: (filters: any) => void;
}

export function CatalogFilters({ onFilterChange }: CatalogFiltersProps) {
  const [priceRange, setPriceRange] = useState([0, 10000]);

  return (
    <div className="space-y-8 p-6 bg-card/50 rounded-lg border border-border/50">
      <div>
        <h3 className="font-serif text-lg mb-4">Price Range</h3>
        <Slider 
          defaultValue={[0, 10000]} 
          max={10000} 
          step={100}
          onValueChange={(val) => {
            setPriceRange(val);
            onFilterChange({ minPrice: val[0], maxPrice: val[1] });
          }}
        />
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>${priceRange[0]}</span>
          <span>${priceRange[1]}</span>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-serif text-lg">Availability</h3>
        <div className="flex items-center space-x-2">
          <Checkbox id="featured" onCheckedChange={(checked) => onFilterChange({ isFeatured: checked })} />
          <Label htmlFor="featured" className="text-sm font-sans cursor-pointer">Featured Products</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox id="new" onCheckedChange={(checked) => onFilterChange({ isNewArrival: checked })} />
          <Label htmlFor="new" className="text-sm font-sans cursor-pointer">New Arrivals</Label>
        </div>
      </div>
    </div>
  );
}
