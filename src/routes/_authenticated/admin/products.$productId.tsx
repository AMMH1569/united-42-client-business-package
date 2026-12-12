import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { updateProduct } from "@/lib/management.functions";
import { getProductBySlug } from "@/lib/catalog.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { calculateFinalPriceMmk, formatMmkPreview } from "@/lib/pricing";
import { ArrowLeft, Save, Loader2, Plus, Trash2, Image as ImageIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { getCurrentExchangeRate } from "@/lib/commerce.server";
import type { Database } from "@/integrations/supabase/types";
import { getProductImageUrl } from "@/lib/image";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type ProductImageRow = Database["public"]["Tables"]["product_images"]["Row"];
type AdminProduct = Omit<ProductRow, "images"> & { images: ProductImageRow[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProductImage(value: unknown): value is ProductImageRow {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["product_id"] === "string" &&
    typeof value["url"] === "string" &&
    (value["alt_text"] === null || typeof value["alt_text"] === "string") &&
    (value["is_main"] === null || typeof value["is_main"] === "boolean") &&
    (value["sort_order"] === null || typeof value["sort_order"] === "number") &&
    (value["display_order"] === null || typeof value["display_order"] === "number") &&
    (value["created_at"] === null || typeof value["created_at"] === "string")
  );
}

function isAdminProduct(value: unknown): value is AdminProduct {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["name"] === "string" &&
    typeof value["slug"] === "string" &&
    typeof value["base_price_usd"] === "number" &&
    Array.isArray(value["images"]) &&
    value["images"].every(isProductImage)
  );
}

async function fetchAdminProduct(productId: string): Promise<AdminProduct | null> {
  const result: unknown = await getProductBySlug({ data: productId });
  return isRecord(result) && isAdminProduct(result["product"]) ? result["product"] : null;
}

export const Route = createFileRoute("/_authenticated/admin/products/$productId")({
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["admin", "product", params.productId],
      queryFn: () => fetchAdminProduct(params.productId),
    });
  },
  component: EditProductPage,
});

function EditProductPage() {
  const { productId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: product } = useSuspenseQuery({
    queryKey: ["admin", "product", productId],
    queryFn: () => fetchAdminProduct(productId),
  });
  if (!product) throw notFound();

  const { data: exchangeRate } = useQuery({
    queryKey: ["exchangeRate"],
    queryFn: () => getCurrentExchangeRate(),
  });

  const [formData, setFormData] = useState({
    name: product.name,
    sku: product.sku || "",
    description: product.description || "",
    base_price_usd: product.base_price_usd,
    bottle_price_sgd: product.bottle_price_sgd || 0,
    retail_price_usd: product.retail_price_usd || 0,
    wholesale_price_usd: product.wholesale_price_usd || 0,
    min_wholesale_qty: product.min_wholesale_qty || 24,
    stock_quantity: product.stock_quantity || 0,
    origin: product.origin || "",
    volume_ml: product.volume_ml || 750,
    abv: product.abv || 40,
    featured: product.featured || false,
    is_new_arrival: product.is_new_arrival || false,
  });

  const existingImages: string[] = product.images
    .slice()
    .sort(
      (a, b) =>
        (b.is_main ? 1 : 0) - (a.is_main ? 1 : 0) || (a.sort_order || 0) - (b.sort_order || 0),
    )
    .map((img) => img.url)
    .filter(Boolean);

  const [imageUrls, setImageUrls] = useState<string[]>(
    existingImages.length > 0 ? existingImages : [""],
  );

  const mutation = useMutation({
    mutationFn: updateProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "product", productId] });
      toast.success("Product updated successfully");
      navigate({ to: "/admin/products" });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update product");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      data: {
        id: product.id,
        data: { ...formData, image_urls: imageUrls.map((u) => u.trim()).filter(Boolean) },
      },
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : type === "number" ? parseFloat(value) : value,
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/admin/products">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h2 className="text-3xl font-serif">Edit Product: {product.name}</h2>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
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
              </CardContent>
            </Card>

            <Card>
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
                    <Label htmlFor="stock_quantity">Current Stock</Label>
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
            <Card>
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
            <Card>
              <CardHeader>
                <CardTitle>Status & Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="featured"
                    name="featured"
                    checked={formData.featured}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <Label htmlFor="featured">Featured Product</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_new_arrival"
                    name="is_new_arrival"
                    checked={formData.is_new_arrival}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <Label htmlFor="is_new_arrival">New Arrival</Label>
                </div>
                <Button type="submit" className="w-full gap-2 mt-4" disabled={mutation.isPending}>
                  {mutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
