import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate, useSearch, Link } from "@tanstack/react-router";
import { getProducts, getBrands, getCategories } from "@/lib/catalog.functions";
import { ProductCard } from "@/components/catalog/ProductCard";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import {
  isCatalogProduct,
  type CatalogFilterState,
  type CatalogProduct,
} from "@/components/catalog/catalog-types";
import { Search, SlidersHorizontal, ChevronDown, LayoutGrid, X } from "lucide-react";
import { z } from "zod";
import { getCurrentExchangeRate } from "@/lib/commerce.server";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

const shopSearchSchema = z.object({
  q: z.string().optional(),
  brand: z.string().optional(),
  category: z.string().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  featured: z.boolean().optional(),
  new: z.boolean().optional(),
  availability: z.enum(["in_stock", "out_of_stock", "all"]).optional(),
  sort: z
    .enum(["featured", "newest", "price_low", "price_high", "name_asc", "name_desc"])
    .optional(),
  page: z.number().optional(),
  mode: z.enum(["retail", "wholesale"]).optional(),
});

type ShopFilterUpdate = Partial<CatalogFilterState> & {
  sortBy?: z.infer<typeof shopSearchSchema>["sort"];
  page?: number;
};
type ShopQueryFilters = {
  searchTerm?: string;
  brandId?: string;
  categoryId?: string;
  minPrice: number;
  maxPrice: number;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  availability?: "in_stock" | "out_of_stock" | "all";
  sortBy: NonNullable<z.infer<typeof shopSearchSchema>["sort"]>;
  page: number;
  pageSize: number;
};
type CatalogPageData = { products: CatalogProduct[]; total: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function fetchProducts(filters: ShopQueryFilters): Promise<CatalogPageData> {
  const result: unknown = await getProducts({ data: filters });
  if (
    !isRecord(result) ||
    !Array.isArray(result["products"]) ||
    typeof result["total"] !== "number"
  ) {
    return { products: [], total: 0 };
  }
  return {
    products: result["products"].filter(isCatalogProduct),
    total: result["total"],
  };
}

function isSortOption(value: string): value is NonNullable<ShopQueryFilters["sortBy"]> {
  return (
    value === "featured" ||
    value === "newest" ||
    value === "price_low" ||
    value === "price_high" ||
    value === "name_asc" ||
    value === "name_desc"
  );
}

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Premium Spirits & Beverages Shop | UNITED 42" },
      {
        name: "description",
        content:
          "Discover an exclusive collection of international premium spirits, fine wines, and luxury beverages in Myanmar. Retail and wholesale available.",
      },
      { property: "og:title", content: "UNITED 42 | Premium Beverage Catalog" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (search) => shopSearchSchema.parse(search),
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ context, deps: { search } }) => {
    const filters = {
      ...(search.q !== undefined ? { searchTerm: search.q } : {}),
      ...(search.brand !== undefined ? { brandId: search.brand } : {}),
      ...(search.category !== undefined ? { categoryId: search.category } : {}),
      minPrice: search.min ?? 0,
      maxPrice: search.max ?? 7000000,
      ...(search.featured !== undefined ? { isFeatured: search.featured } : {}),
      ...(search.new !== undefined ? { isNewArrival: search.new } : {}),
      ...(search.availability !== undefined ? { availability: search.availability } : {}),
      sortBy: search.sort ?? "featured",
      page: search.page ?? 1,
      pageSize: 12,
    };
    const [products] = await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["products", filters],
        queryFn: () => fetchProducts(filters),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["exchangeRate"],
        queryFn: () => getCurrentExchangeRate(),
      }),
    ]);
    return products;
  },
  component: Shop,
});

function Shop() {
  const search = useSearch({ from: "/shop" });
  const navigate = useNavigate({ from: "/shop" });

  const filters: ShopQueryFilters = {
    ...(search.q !== undefined ? { searchTerm: search.q } : {}),
    ...(search.brand !== undefined ? { brandId: search.brand } : {}),
    ...(search.category !== undefined ? { categoryId: search.category } : {}),
    minPrice: search.min ?? 0,
    maxPrice: search.max ?? 7000000,
    ...(search.featured !== undefined ? { isFeatured: search.featured } : {}),
    ...(search.new !== undefined ? { isNewArrival: search.new } : {}),
    ...(search.availability !== undefined ? { availability: search.availability } : {}),
    sortBy: search.sort ?? "featured",
    page: search.page || 1,
    pageSize: 12,
  };

  const { data } = useSuspenseQuery({
    queryKey: ["products", filters],
    queryFn: () => fetchProducts(filters),
  });

  const updateFilters = (newFilters: ShopFilterUpdate) => {
    const nextParams: z.infer<typeof shopSearchSchema> = { ...search, page: 1 };

    // Map internal filter names back to search params
    if ("searchTerm" in newFilters) nextParams.q = newFilters.searchTerm;
    if ("brandId" in newFilters) nextParams.brand = newFilters.brandId;
    if ("categoryId" in newFilters) nextParams.category = newFilters.categoryId;
    if ("minPrice" in newFilters) nextParams.min = newFilters.minPrice;
    if ("maxPrice" in newFilters) nextParams.max = newFilters.maxPrice;
    if ("isFeatured" in newFilters) nextParams.featured = newFilters.isFeatured;
    if ("isNewArrival" in newFilters) nextParams.new = newFilters.isNewArrival;
    if ("availability" in newFilters) nextParams.availability = newFilters.availability;
    if ("sortBy" in newFilters) nextParams.sort = newFilters.sortBy;
    if ("page" in newFilters) nextParams.page = newFilters.page;

    navigate({
      search: {
        ...nextParams,
        q: nextParams.q || undefined,
        brand: nextParams.brand || undefined,
        category: nextParams.category || undefined,
        featured: nextParams.featured || undefined,
        new: nextParams.new || undefined,
        availability: nextParams.availability || undefined,
      },
    });
  };

  const clearFilters = () => {
    navigate({ search: { page: 1 } });
  };

  const totalPages = Math.ceil(data.total / filters.pageSize);

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Breadcrumb */}
        <Breadcrumb className="mb-8">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-primary font-bold uppercase tracking-widest text-[10px]">
                Shop
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <header className="mb-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <h1 className="font-serif text-5xl md:text-7xl text-primary tracking-tighter">
                The Catalog
              </h1>
              <p className="text-muted-foreground font-sans text-sm md:text-base max-w-xl italic">
                Browsing {data.total} premium products curated for the discerning palate.
              </p>
            </div>

            <div className="flex items-center gap-3 self-end">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                View
              </span>
              <div className="flex bg-card/20 rounded-lg p-1 border border-border/40">
                <button className="p-2 text-accent bg-accent/10 rounded-md">
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <Separator className="bg-border/20" />

          {/* Search and Quick Actions */}
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between py-2">
            <div className="relative w-full lg:max-w-xl group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-accent transition-colors" />
              <input
                type="text"
                defaultValue={search.q || ""}
                placeholder="Search name, SKU, keywords..."
                className="w-full pl-12 pr-4 py-4 bg-card/20 border border-border/40 rounded-xl focus:outline-none focus:border-accent transition-all font-sans text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    updateFilters({ searchTerm: e.currentTarget.value });
                  }
                }}
              />
              {search.q && (
                <button
                  onClick={() => updateFilters({ searchTerm: "" })}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-4 lg:w-auto">
              {/* Mobile Filter Trigger */}
              <Sheet>
                <SheetTrigger asChild>
                  <button className="lg:hidden flex w-full flex-1 items-center justify-center gap-2 px-3 py-4 bg-accent text-accent-foreground rounded-xl font-bold uppercase tracking-widest text-xs shadow-lg shadow-accent/20 sm:w-auto sm:px-6">
                    <SlidersHorizontal className="h-4 w-4" />
                    Filters
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[300px] bg-background border-r-border/40">
                  <SheetHeader className="mb-6">
                    <SheetTitle className="font-serif text-2xl text-left">Refine Search</SheetTitle>
                  </SheetHeader>
                  <CatalogFilters filters={filters} onFilterChange={updateFilters} />
                </SheetContent>
              </Sheet>

              <div className="relative w-full flex-1 min-w-0 sm:w-auto lg:flex-none lg:min-w-[180px]">
                <select
                  aria-label="Sort products"
                  className="w-full appearance-none bg-card/20 border border-border/40 rounded-xl px-5 py-4 text-xs font-bold uppercase tracking-widest focus:outline-none focus:border-accent cursor-pointer pr-10"
                  value={search.sort || "featured"}
                  onChange={(e) => {
                    if (isSortOption(e.target.value)) {
                      updateFilters({ sortBy: e.target.value });
                    }
                  }}
                >
                  <option value="featured">Featured First</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="name_asc">Name: A to Z</option>
                  <option value="name_desc">Name: Z to A</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Sidebar Filters - Desktop */}
          <aside className="hidden lg:block">
            <h2 className="sr-only">Refine the catalog</h2>
            <CatalogFilters filters={filters} onFilterChange={updateFilters} />
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-3">
            <h2 className="sr-only">Products</h2>
            {data.products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 text-center space-y-6 bg-card/10 rounded-3xl border border-dashed border-border/40">
                <div className="h-24 w-24 rounded-full bg-accent/5 flex items-center justify-center">
                  <Search className="h-12 w-12 text-accent/20" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-serif text-3xl text-primary">No results matched</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto italic">
                    We couldn't find any spirits matching your current filter selection. Try
                    broadening your criteria.
                  </p>
                </div>
                <button
                  onClick={clearFilters}
                  className="px-8 py-3 bg-accent text-accent-foreground rounded-full font-bold uppercase tracking-widest text-xs hover:scale-105 transition-transform"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                  {data.products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-20 flex flex-col items-center gap-6">
                    <Separator className="bg-border/20 w-full" />
                    <div className="flex items-center justify-center gap-3">
                      <button
                        disabled={filters.page === 1}
                        onClick={() => updateFilters({ page: filters.page - 1 })}
                        className="h-12 w-12 flex items-center justify-center border border-border/40 rounded-full font-bold uppercase text-xs hover:border-accent disabled:opacity-20 transition-all hover:text-accent"
                      >
                        ←
                      </button>

                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {(() => {
                          const pages = new Set<number>([
                            1,
                            totalPages,
                            filters.page - 2,
                            filters.page - 1,
                            filters.page,
                            filters.page + 1,
                            filters.page + 2,
                          ]);
                          const list = [...pages]
                            .filter((p) => p >= 1 && p <= totalPages)
                            .sort((a, b) => a - b);
                          const items: (number | "…")[] = [];
                          list.forEach((p, i) => {
                            if (i > 0 && p - list[i - 1]! > 1) items.push("…");
                            items.push(p);
                          });
                          return items.map((p, i) =>
                            p === "…" ? (
                              <span
                                key={`gap-${i}`}
                                className="px-1 text-xs font-bold text-muted-foreground/50"
                              >
                                …
                              </span>
                            ) : (
                              <button
                                key={p}
                                onClick={() => updateFilters({ page: p })}
                                className={`h-12 w-12 rounded-full text-xs font-bold transition-all ${
                                  filters.page === p
                                    ? "bg-accent text-accent-foreground scale-110 shadow-lg shadow-accent/20"
                                    : "hover:bg-card/40 text-muted-foreground"
                                }`}
                              >
                                {p}
                              </button>
                            ),
                          );
                        })()}
                      </div>

                      <button
                        disabled={filters.page >= totalPages}
                        onClick={() => updateFilters({ page: filters.page + 1 })}
                        className="h-12 w-12 flex items-center justify-center border border-border/40 rounded-full font-bold uppercase text-xs hover:border-accent disabled:opacity-20 transition-all hover:text-accent"
                      >
                        →
                      </button>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40">
                      Showing {(filters.page - 1) * filters.pageSize + 1} -{" "}
                      {Math.min(filters.page * filters.pageSize, data.total)} of {data.total}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
