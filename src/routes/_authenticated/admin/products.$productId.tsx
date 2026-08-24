import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { updateProduct } from "@/lib/management.functions";
import { getProductBySlug } from "@/lib/catalog.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/_authenticated/admin/products/$productId")({
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["admin", "product", params.productId],
      queryFn: () => getProductBySlug({ data: params.productId }),
    });
  },
  component: EditProductPage,
});

function EditProductPage() {
  const { productId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const { data } = useSuspenseQuery({
    queryKey: ["admin", "product", productId],
    queryFn: () => getProductBySlug({ data: productId }),
  });

  const product = data.product;

  const [formData, setFormData] = useState({
    name: product.name,
    sku: product.sku,
    description: product.description || "",
    base_price_usd: product.base_price_usd,
    retail_price_usd: product.retail_price_usd || 0,
    wholesale_price_usd: product.wholesale_price_usd || 0,
    min_wholesale_qty: product.min_wholesale_qty || 24,
    stock_quantity: product.stock_quantity || 0,
    origin: product.origin || "",
    volume_ml: product.volume_ml || 750,
    abv: product.abv || 40,
    featured: product.featured || false,
    is_new_arrival: product.is_new_arrival || false,
    image_url: product.image_url || "",
  });


  const mutation = useMutation({
    mutationFn: updateProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "product", productId] });
      toast.success("Product updated successfully");
      navigate({ to: "/admin/products" });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update product");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ 
      data: { 
        id: product.id, 
        data: formData 
      } 
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : type === "number" ? parseFloat(value) : value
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
                    <Input id="name" name="name" required value={formData.name} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU</Label>
                    <Input id="sku" name="sku" required value={formData.sku} onChange={handleChange} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" className="min-h-[150px]" value={formData.description} onChange={handleChange} />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="origin">Origin</Label>
                    <Input id="origin" name="origin" value={formData.origin} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="volume_ml">Volume (ml)</Label>
                    <Input id="volume_ml" name="volume_ml" type="number" value={formData.volume_ml} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="abv">ABV (%)</Label>
                    <Input id="abv" name="abv" type="number" step="0.1" value={formData.abv} onChange={handleChange} />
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
                    <Label htmlFor="base_price_usd">Base Price (USD)</Label>
                    <Input id="base_price_usd" name="base_price_usd" type="number" step="0.01" required value={formData.base_price_usd} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="retail_price_usd">Retail Price (USD)</Label>
                    <Input id="retail_price_usd" name="retail_price_usd" type="number" step="0.01" value={formData.retail_price_usd} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wholesale_price_usd">Wholesale Price (USD)</Label>
                    <Input id="wholesale_price_usd" name="wholesale_price_usd" type="number" step="0.01" value={formData.wholesale_price_usd} onChange={handleChange} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="stock_quantity">Current Stock</Label>
                    <Input id="stock_quantity" name="stock_quantity" type="number" required value={formData.stock_quantity} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="min_wholesale_qty">Min Wholesale Qty</Label>
                    <Input id="min_wholesale_qty" name="min_wholesale_qty" type="number" value={formData.min_wholesale_qty} onChange={handleChange} />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Media</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor="image_url">Product Image URL</Label>
                  <Input 
                    id="image_url" 
                    name="image_url" 
                    placeholder="https://..." 
                    value={formData.image_url} 
                    onChange={handleChange} 
                  />
                  {formData.image_url && (
                    <div className="mt-4 aspect-square rounded-lg border border-dashed border-primary/20 overflow-hidden flex items-center justify-center bg-muted/30">
                      <img 
                        src={formData.image_url} 
                        alt="Preview" 
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://placehold.co/400x400?text=Invalid+URL';
                        }}
                      />
                    </div>
                  )}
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
                  <input type="checkbox" id="featured" name="featured" checked={formData.featured} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                  <Label htmlFor="featured">Featured Product</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="is_new_arrival" name="is_new_arrival" checked={formData.is_new_arrival} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                  <Label htmlFor="is_new_arrival">New Arrival</Label>
                </div>
                <Button type="submit" className="w-full gap-2 mt-4" disabled={mutation.isPending}>
                  {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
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
