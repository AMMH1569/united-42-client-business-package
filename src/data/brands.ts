export type Brand = {
  id: string;
  name: string;
  slug: string;
  logo: string;
  description: string;
  origin: string;
};

export const brands: Brand[] = [
  { id: 'b1', name: 'Macallan', slug: 'macallan', logo: '/brands/macallan.png', origin: 'Scotland', description: 'Renowned for its exceptional single malt whiskies.' },
  { id: 'b2', name: 'Hennessy', slug: 'hennessy', logo: '/brands/hennessy.png', origin: 'France', description: 'The world\'s leading Cognac house.' },
  { id: 'b3', name: 'Moutai', slug: 'moutai', logo: '/brands/moutai.png', origin: 'China', description: 'The most prestigious brand of Baijiu.' },
  { id: 'b4', name: 'Moët & Chandon', slug: 'moet-chandon', logo: '/brands/moet.png', origin: 'France', description: 'Iconic French champagne house.' },
  { id: 'b5', name: 'Johnnie Walker', slug: 'johnnie-walker', logo: '/brands/johnnie-walker.png', origin: 'Scotland', description: 'The world\'s most widely distributed blended Scotch whisky.' },
  { id: 'b6', name: 'Patrón', slug: 'patron', logo: '/brands/patron.png', origin: 'Mexico', description: 'Ultra-premium tequila handcrafted in Mexico.' },
  { id: 'b7', name: 'Grey Goose', slug: 'grey-goose', logo: '/brands/grey-goose.png', origin: 'France', description: 'Premium vodka made with French ingredients.' },
  { id: 'b8', name: 'Tanqueray', slug: 'tanqueray', logo: '/brands/tanqueray.png', origin: 'United Kingdom', description: 'Classic London Dry Gin.' },
];
