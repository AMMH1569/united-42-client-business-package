export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo: string;
  description: string;
  origin: string;
}

export const brands: Brand[] = [
  {
    id: "b1",
    name: "Macallan",
    slug: "macallan",
    logo: "https://images.unsplash.com/photo-1594498653385-d5172b532c00?q=80&w=200&auto=format&fit=crop",
    description: "The Macallan is one of the world's most awarded single malt whiskies.",
    origin: "Scotland",
  },
  {
    id: "b2",
    name: "Hennessy",
    slug: "hennessy",
    logo: "https://images.unsplash.com/photo-1620677368269-e6998f8b7bc8?q=80&w=200&auto=format&fit=crop",
    description: "Hennessy is the largest cognac producer in the world.",
    origin: "France",
  },
  {
    id: "b3",
    name: "Penfolds",
    slug: "penfolds",
    logo: "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=200&auto=format&fit=crop",
    description: "Penfolds is an Australian wine producer founded in 1844.",
    origin: "Australia",
  },
];
