export type PricingType = 'retail' | 'wholesale';

export type PriceTier = {
  minQuantity: number;
  maxQuantity: number | null;
  unitPrice: number;
  pricingType: PricingType;
};

export type ProductImage = {
  url: string;
  thumbnailUrl?: string;
  alt: string;
  isPrimary: boolean;
};

export type Specification = {
  label: string;
  value: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brandSlug: string;
  categorySlug: string;
  images: ProductImage[];
  shortDescription: string;
  description: string;
  specifications: Specification[];
  origin: string;
  size: string;
  abv: string;
  stock: number;
  isFeatured: boolean;
  priceTiers: PriceTier[];
};

const DEFAULT_TIERS: PriceTier[] = [
  { minQuantity: 1, maxQuantity: 4, unitPrice: 100, pricingType: 'retail' },
  { minQuantity: 5, maxQuantity: 9, unitPrice: 95, pricingType: 'retail' },
  { minQuantity: 10, maxQuantity: 23, unitPrice: 90, pricingType: 'retail' },
  { minQuantity: 24, maxQuantity: null, unitPrice: 82, pricingType: 'wholesale' },
];

export const products: Product[] = Array.from({ length: 40 }).map((_, i) => ({
  id: `p${i + 1}`,
  name: `Premium Spirit ${i + 1}`,
  slug: `premium-spirit-${i + 1}`,
  sku: `SKU-${1000 + i}`,
  brandSlug: (['macallan', 'hennessy', 'moutai', 'moet-chandon', 'johnnie-walker', 'patron', 'grey-goose', 'tanqueray'][i % 8]) as string,
  categorySlug: (['whisky', 'cognac', 'wines-champagnes', 'baijiu', 'gin', 'liqueurs', 'tequila', 'vodka', 'rum', 'brandy', 'sake', 'spirits-others'][i % 12]) as string,
  images: [
    { url: 'https://images.unsplash.com/photo-1569158062015-84274944449b?q=80&w=800', alt: `Spirit ${i + 1}`, isPrimary: true }
  ],
  shortDescription: 'A premium distilled beverage crafted with the finest ingredients and traditional methods.',
  description: 'This exceptional spirit represents the pinnacle of craftsmanship. Aged to perfection, it offers a complex profile with notes of heritage and luxury. Perfect for connoisseurs and special occasions alike.',
  specifications: [
    { label: 'Origin', value: 'Imported' },
    { label: 'Volume', value: '700ml' },
    { label: 'ABV', value: '40%' }
  ],
  origin: 'International',
  size: '700ml',
  abv: '40%',
  stock: 50 + i,
  isFeatured: i < 8,
  priceTiers: DEFAULT_TIERS.map(tier => ({ ...tier, unitPrice: tier.unitPrice + (i * 2) })),
}));
