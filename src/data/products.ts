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

const SPIRIT_NAMES = [
  'Rare Cask Reserve', 'Heritage Blend', 'V.S.O.P Privilège', 'Imperial Dragon', 'Botanical Dry',
  'Signature Select', 'Añejo Reserva', 'Ultra Pure', 'Gold Label', 'Single Estate',
  'Master Distiller Edition', 'Midnight Silk', 'Highland Oak', 'Coastal Mist', 'Velvet Liqueur',
  'Grand Reserve', 'Double Wood', 'Triple Cask', 'Founder\'s Selection', 'Private Collection'
];

export const products: Product[] = Array.from({ length: 40 }).map((_, i) => {
  const brandList = ['macallan', 'hennessy', 'moutai', 'moet-chandon', 'johnnie-walker', 'patron', 'grey-goose', 'tanqueray'];
  const catList = ['whisky', 'cognac', 'wines-champagnes', 'baijiu', 'gin', 'liqueurs', 'tequila', 'vodka', 'rum', 'brandy', 'sake', 'spirits-others'];
  
  const brandSlug = brandList[i % brandList.length]!;
  const categorySlug = catList[i % catList.length]!;
  const spiritName = SPIRIT_NAMES[i % SPIRIT_NAMES.length]!;
  const basePrice = 45 + (i * 15) % 300;
  
  return {
    id: `p${i + 1}`,
    name: `${brandSlug.charAt(0).toUpperCase() + brandSlug.slice(1)} ${spiritName} #${i + 1}`,
    slug: `${brandSlug}-${spiritName.toLowerCase().replace(/\s+/g, '-')}-${i + 1}`,
    sku: `U42-${brandSlug.substring(0, 3).toUpperCase()}-${1000 + i}`,
    brandSlug,
    categorySlug,
    images: [
      { 
        url: `https://images.unsplash.com/photo-${1550985543 + i}-d5d3e23035c6?q=80&w=800`, 
        alt: `${brandSlug} ${spiritName}`, 
        isPrimary: true 
      }
    ],
    shortDescription: `An exceptional expression of ${categorySlug} from the house of ${brandSlug}.`,
    description: `This premium ${categorySlug} represents the pinnacle of craftsmanship. Aged to perfection and selected for its unique flavor profile, it offers notes of rich oak, subtle spices, and a lingering, smooth finish. Ideal for the discerning collector or as a centerpiece for special occasions.`,
    specifications: [
      { label: 'Origin', value: i % 2 === 0 ? 'Scotland' : 'France' },
      { label: 'Size', value: '700ml' },
      { label: 'ABV', value: '40%' }
    ],
    origin: i % 2 === 0 ? 'Scotland' : 'France',
    size: '700ml',
    abv: '40%',
    stock: 5 + (i * 7) % 50,
    isFeatured: i % 5 === 0,
    priceTiers: [
      { minQuantity: 1, maxQuantity: 4, unitPrice: basePrice, pricingType: 'retail' },
      { minQuantity: 5, maxQuantity: 9, unitPrice: Math.floor(basePrice * 0.95), pricingType: 'retail' },
      { minQuantity: 10, maxQuantity: 23, unitPrice: Math.floor(basePrice * 0.9), pricingType: 'retail' },
      { minQuantity: 24, maxQuantity: null, unitPrice: Math.floor(basePrice * 0.82), pricingType: 'wholesale' },
    ],
  };
});
