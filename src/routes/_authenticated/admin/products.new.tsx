import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { createProduct } from "@/lib/management.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { calculateFinalPriceMmk, formatMmkPreview } from "@/lib/pricing";
import {
  ArrowLeft,
  Save,
  Loader2,
  ChevronDown,
  Plus,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useState } from "react";
import { getBrands, getCategories } from "@/lib/catalog.functions";
import { getCurrentExchangeRate } from "@/lib/commerce.server";
import { getProductImageUrl } from "@/lib/image";

export const Route = createFileRoute("/_authenticated/admin/products/new")({
  component: NewProductPage,
});

function NewProductPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: brands, error: brandsError } = useQuery({
    queryKey: ["catalog", "brands"],
    queryFn: () => getBrands(),
    retry: 1,
  });

  const { data: categories, error: categoriesError } = useQuery({
    queryKey: ["catalog", "categories"],
    queryFn: () => getCategories(),
    retry: 1,
  });

  const { data: exchangeRate } = useQuery({
    queryKey: ["exchangeRate"],
    queryFn: () => getCurrentExchangeRate(),
  });

  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    description: "",
    base_price_usd: 0,
    bottle_price_sgd: 0,
    retail_price_usd: 0,
    wholesale_price_usd: 0,
    min_wholesale_qty: 24,
    stock_quantity: 0,
    brand_id: "",
    category_id: "",
    origin: "",
    volume_ml: 750,
    abv: 40,
  });

  const [imageUrls, setImageUrls] = useState<string[]>([""]);

  const mutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
      toast.success("Product created successfully");
      navigate({ to: "/admin/products" });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to create product");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      data: { ...formData, image_urls: imageUrls.map((u) => u.trim()).filter(Boolean) },
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) : value,
    }));
  };

  if (brandsError || categoriesError) {
    console.error("Data loading error:", brandsError || categoriesError);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/admin/products">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h2 className="text-3xl font-serif text-foreground">Add New Product</h2>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-background border-border">
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Product Name</Label>
                    <Input
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU</Label>
                    <Input
                      id="sku"
                      name="sku"
                      required
                      value={formData.sku}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    className="min-h-[150px]"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="origin">Origin</Label>
                    <Input
                      id="origin"
                      name="origin"
                      value={formData.origin}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="volume_ml">Volume (ml)</Label>
                    <Input
                      id="volume_ml"
                      name="volume_ml"
                      type="number"
                      value={formData.volume_ml}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="abv">ABV (%)</Label>
                    <Input
                      id="abv"
                      name="abv"
                      type="number"
                      step="0.1"
                      value={formData.abv}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="brand_id">Brand</Label>
                    <div className="relative">
                      <select
                        id="brand_id"
                        name="brand_id"
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring appearance-none"
                        value={formData.brand_id}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, brand_id: e.target.value }))
                        }
                      >
                        <option value="">Select Brand</option>
                        {brands?.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-muted-foreground">
                        <ChevronDown className="h-4 w-4" />
                      </div>
                    </div>
                    {brandsError && (
                      <p className="text-[10px] text-red-500 italic">Failed to load brands</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category_id">Category</Label>
                    <div className="relative">
                      <select
                        id="category_id"
                        name="category_id"
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring appearance-none"
                        value={formData.category_id}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, category_id: e.target.value }))
                        }
                      >
                        <option value="">Select Category</option>
                        {categories?.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-muted-foreground">
                        <ChevronDown className="h-4 w-4" />
                      </div>
                    </div>
                    {categoriesError && (
                      <p className="text-[10px] text-red-500 italic">Failed to load categories</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-background border-border">
              <CardHeader>
                <CardTitle>Pricing & Inventory</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bottle_price_sgd">Bottle Price (SGD)</Label>
                    <Input
                      id="bottle_price_sgd"
                      name="bottle_price_sgd"
                      type="number"
                      step="0.01"
                      value={formData.bottle_price_sgd}
                      onChange={handleChange}
                    />
                    <p className="text-xs text-muted-foreground">
                      {exchangeRate
                        ? `Final selling price: ${formatMmkPreview(calculateFinalPriceMmk(Number(formData.bottle_price_sgd) || 0, exchangeRate))} — (Product Cost × current exchange rate) + 100,000 MMK. Saved automatically as the product selling price.`
                        : "Final selling price unavailable until a valid exchange rate is configured."}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="base_price_usd">Base Price (USD)</Label>
                    <Input
                      id="base_price_usd"
                      name="base_price_usd"
                      type="number"
                      step="0.01"
                      required
                      value={formData.base_price_usd}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="retail_price_usd">Retail Price (USD)</Label>
                    <Input
                      id="retail_price_usd"
                      name="retail_price_usd"
                      type="number"
                      step="0.01"
                      value={formData.retail_price_usd}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wholesale_price_usd">Wholesale Price (USD)</Label>
                    <Input
                      id="wholesale_price_usd"
                      name="wholesale_price_usd"
                      type="number"
                      step="0.01"
                      value={formData.wholesale_price_usd}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="stock_quantity">Initial Stock</Label>
                    <Input
                      id="stock_quantity"
                      name="stock_quantity"
                      type="number"
                      required
                      value={formData.stock_quantity}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="min_wholesale_qty">Min Wholesale Qty</Label>
                    <Input
                      id="min_wholesale_qty"
                      name="min_wholesale_qty"
                      type="number"
                      value={formData.min_wholesale_qty}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-background border-border">
              <CardHeader>
                <CardTitle>Media</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Product Images</Label>
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                      First is main
                    </span>
                  </div>
                  {imageUrls.map((url, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-md border border-border/60 bg-muted">
                        {url.trim() ? (
                          <img
                            src={getProductImageUrl(url, 400)}
                            srcSet={[400, 800, 1100]
                              .map((width) => `${getProductImageUrl(url, width)} ${width}w`)
                              .join(", ")}
                            sizes="40px"
                            alt={`Preview ${index + 1}`}
                            className="h-full w-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ImageIcon className="h-4 w-4 opacity-30" />
                          </div>
                        )}
                      </div>
                      <Input
                        placeholder={index === 0 ? "Main image URL" : `Image URL ${index + 1}`}
                        value={url}
                        onChange={(e) =>
                          setImageUrls((prev) =>
                            prev.map((u, i) => (i === index ? e.target.value : u)),
                          )
                        }
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          setImageUrls((prev) => {
                            const next = prev.filter((_, i) => i !== index);
                            return next.length > 0 ? next : [""];
                          })
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    disabled={imageUrls.length >= 20}
                    onClick={() => setImageUrls((prev) => [...prev, ""])}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add another image
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-background border-border">
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <Button type="submit" className="w-full gap-2" disabled={mutation.isPending}>
                  {mutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Create Product
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
