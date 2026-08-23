export type Category = {
  id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
};

export const categories: Category[] = [
  { id: '1', name: 'Whisky', slug: 'whisky', image: 'https://images.unsplash.com/photo-1527281473222-793a7e1ad2c5?q=80&w=800', description: 'Finest selections of Scotch, Bourbon, and international whiskies.' },
  { id: '2', name: 'Cognac', slug: 'cognac', image: 'https://images.unsplash.com/photo-1597290282695-edc43d0e7129?q=80&w=800', description: 'Premium French brandies from the heart of Cognac.' },
  { id: '3', name: 'Wines & Champagnes', slug: 'wines-champagnes', image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=800', description: 'Sparkling celebrations and fine vintage wines.' },
  { id: '4', name: 'Baijiu', slug: 'baijiu', image: 'https://images.unsplash.com/photo-1595977429452-16dc6cc8a02a?q=80&w=800', description: 'Traditional Chinese clear spirits.' },
  { id: '5', name: 'Gin', slug: 'gin', image: 'https://images.unsplash.com/photo-1556855810-ac404aa91f85?q=80&w=800', description: 'Botanical-infused spirits for the perfect cocktail.' },
  { id: '6', name: 'Liqueurs', slug: 'liqueurs', image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?q=80&w=800', description: 'Sweet and flavored spirits for versatile mixing.' },
  { id: '7', name: 'Tequila', slug: 'tequila', image: 'https://images.unsplash.com/photo-1516535794938-6063878f08cc?q=80&w=800', description: 'Authentic Mexican agave spirits.' },
  { id: '8', name: 'Vodka', slug: 'vodka', image: 'https://images.unsplash.com/photo-1619451048574-84c48a9c235b?q=80&w=800', description: 'Pure and smooth spirits for every occasion.' },
  { id: '9', name: 'Rum', slug: 'rum', image: 'https://images.unsplash.com/photo-1514361892635-6b077ba494fd?q=80&w=800', description: 'Tropical spirits aged to perfection.' },
  { id: '10', name: 'Brandy', slug: 'brandy', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?q=80&w=800', description: 'Classic distilled wine spirits.' },
  { id: '11', name: 'Sake', slug: 'sake', image: 'https://images.unsplash.com/photo-1571240859187-f35a74e1d7f7?q=80&w=800', description: 'Traditional Japanese rice wine.' },
  { id: '12', name: 'Spirits — Others', slug: 'spirits-others', image: 'https://images.unsplash.com/photo-1628151015968-3a4429e9ef04?q=80&w=800', description: 'A diverse collection of unique spirits.' },
];
