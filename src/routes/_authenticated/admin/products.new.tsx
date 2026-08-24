import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { createProduct } from "@/lib/management.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useState } from "react";
import { getBrands, getCategories } from "@/lib/catalog.functions";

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

  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    description: "",
    base_price_usd: 0,
    retail_price_usd: 0,
    wholesale_price_usd: 0,
    min_wholesale_qty: 24,
    stock_quantity: 0,
    brand_id: "",
    category_id: "",
    origin: "",
    volume_ml: 750,
    abv: 40,
    image_url: "",
  });

  const mutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
      toast.success("Product created successfully");
      navigate({ to: "/admin/products" });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to create product");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ data: formData as any });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    setFormData(prev => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) : value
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
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="brand_id">Brand</Label>
                    <div className="relative">
                      <select
                        id="brand_id"
                        name="brand_id"
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring appearance-none"
                        value={formData.brand_id}
                        onChange={(e) => setFormData(prev => ({ ...prev, brand_id: e.target.value }))}
                      >
                        <option value="">Select Brand</option>
                        {brands?.map((b: any) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-muted-foreground">
                        <ArrowLeft className="h-4 w-4 rotate-270" />
                      </div>
                    </div>
                    {brandsError && <p className="text-[10px] text-red-500 italic">Failed to load brands</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category_id">Category</Label>
                    <div className="relative">
                      <select
                        id="category_id"
                        name="category_id"
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring appearance-none"
                        value={formData.category_id}
                        onChange={(e) => setFormData(prev => ({ ...prev, category_id: e.target.value }))}
                      >
                        <option value="">Select Category</option>
                        {categories?.map((c: any) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-muted-foreground">
                        <ArrowLeft className="h-4 w-4 rotate-270" />
                      </div>
                    </div>
                    {categoriesError && <p className="text-[10px] text-red-500 italic">Failed to load categories</p>}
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
                    <Label htmlFor="stock_quantity">Initial Stock</Label>
                    <Input id="stock_quantity" name="stock_quantity" type="number" required value={formData.stock_quantity} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="min_wholesale_qty">Min Wholesale Qty</Label>
                    <Input id="min_wholesale_qty" name="min_wholesale_qty" type="number" value={formData.min_wholesale_qty} onChange={handleChange} />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-background border-border">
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
            <Card className="bg-background border-border">
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <Button type="submit" className="w-full gap-2" disabled={mutation.isPending}>
                  {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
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
