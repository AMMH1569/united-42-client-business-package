export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
}

export const categories: Category[] = [
  {
    id: "1",
    name: "Whisky",
    slug: "whisky",
    description: "Premium single malt and blended Scotch, Bourbon, and Japanese whiskies.",
    image: "https://images.unsplash.com/photo-1527281473222-793a73302673?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "2",
    name: "Wine",
    slug: "wine",
    description: "Curated selection of reds, whites, and sparkling wines from world-renowned vineyards.",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "3",
    name: "Gin",
    slug: "gin",
    description: "Botanical-rich gins for the perfect classic cocktail or G&T.",
    image: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "4",
    name: "Cognac & Brandy",
    slug: "cognac-brandy",
    description: "Exquisite French cognacs and aged brandies for discerning palates.",
    image: "https://images.unsplash.com/photo-1556855810-ac404aa91f85?q=80&w=800&auto=format&fit=crop",
  },
];
