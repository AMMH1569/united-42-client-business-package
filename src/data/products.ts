export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image: string;
  category: string;
  brand: string;
  stock: number;
  volume: string;
  abv: string;
  isFeatured?: boolean;
  tierPricing?: {
    minQuantity: number;
    price: number;
  }[];
}

export const products: Product[] = [
  {
    id: "p1",
    name: "Macallan 12 Year Old Double Cask",
    slug: "macallan-12-double-cask",
    description: "The Macallan Double Cask 12 Years Old forms part of our Double Cask range which marries the classic Macallan style and the unmistakable sweetness of American oak.",
    price: 95000,
    image: "https://images.unsplash.com/photo-1594498653385-d5172b532c00?q=80&w=800&auto=format&fit=crop",
    category: "whisky",
    brand: "macallan",
    stock: 24,
    volume: "700ml",
    abv: "40%",
    isFeatured: true,
    tierPricing: [
      { minQuantity: 6, price: 90000 },
      { minQuantity: 12, price: 85000 },
    ],
  },
  {
    id: "p2",
    name: "Hennessy V.S.O.P Privilège",
    slug: "hennessy-vsop",
    description: "Hennessy V.S.O.P Privilège is a balanced cognac, expressing 200 years of Hennessy's know-how.",
    price: 120000,
    image: "https://images.unsplash.com/photo-1620677368269-e6998f8b7bc8?q=80&w=800&auto=format&fit=crop",
    category: "cognac-brandy",
    brand: "hennessy",
    stock: 15,
    volume: "700ml",
    abv: "40%",
    isFeatured: true,
  },
  {
    id: "p3",
    name: "Penfolds Bin 389 Cabernet Shiraz",
    slug: "penfolds-bin-389",
    description: "Often referred to as 'Baby Grange', in part because components of the wine are matured in the same barrels that held the previous vintage of Grange.",
    price: 85000,
    image: "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=800&auto=format&fit=crop",
    category: "wine",
    brand: "penfolds",
    stock: 36,
    volume: "750ml",
    abv: "14.5%",
    isFeatured: true,
  },
  {
    id: "p4",
    name: "Tanqueray London Dry Gin",
    slug: "tanqueray-london-dry",
    description: "Tanqueray London Dry Gin is a perfectly balanced gin, one of the most awarded gins in the world.",
    price: 45000,
    image: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?q=80&w=800&auto=format&fit=crop",
    category: "gin",
    brand: "tanqueray",
    stock: 50,
    volume: "700ml",
    abv: "47.3%",
  },
];
