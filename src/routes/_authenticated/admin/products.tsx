import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { getProducts, getBrands, getCategories } from "@/lib/catalog.functions";
import { createProduct, updateProduct, deleteProduct, getProductImages } from "@/lib/management.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { ImageUploadButton } from "@/components/admin/ImageUploadField";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatCurrency, cn } from "@/lib/utils";
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  Save,
  Loader2
} from "lucide-react";
import { useEffect, useState } from "react";
import { calculateFinalPriceMmk, formatMmkPreview } from "@/lib/pricing";
import { getCurrentExchangeRate } from "@/lib/commerce.server";
import { toast } from "sonner";

const PAGE_SIZE = 24;

export const Route = createFileRoute("/_authenticated/admin/products")({
  component: AdminProducts,
});

function AdminProducts() {
  const queryClient = useQueryClient();
  const createProductFn = useServerFn(createProduct);
  const updateProductFn = useServerFn(updateProduct);
  const deleteProductFn = useServerFn(deleteProduct);
  const getProductImagesFn = useServerFn(getProductImages);
  const [imageUrls, setImageUrls] = useState<string[]>([""]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [productToDelete, setProductToDelete] = useState<any>(null);
  const [page, setPage] = useState(1);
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

  const { data: brands } = useQuery({
    queryKey: ["catalog", "brands"],
    queryFn: () => getBrands(),
  });

  const { data: categories } = useQuery({
    queryKey: ["catalog", "categories"],
    queryFn: () => getCategories(),
  });

  const { data: exchangeRate } = useQuery({
    queryKey: ["exchangeRate"],
    queryFn: () => getCurrentExchangeRate(),
  });

  const createMutation = useMutation({
    mutationFn: (productData: typeof formData) => createProductFn({ data: productData }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
      toast.success("Product created successfully");
      setIsDialogOpen(false);
      setImageUrls([""]);
      setFormData({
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
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to create product");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (variables: { id: string; data: typeof formData }) =>
      updateProductFn({ data: variables }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
      toast.success("Product updated successfully");
      setIsDialogOpen(false);
      setEditingProduct(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update product");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (variables: { id: string }) => deleteProductFn({ data: variables }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      toast.success("Product deleted successfully");
      setProductToDelete(null);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete product");
      setProductToDelete(null);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const dataToSend = {
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      description: formData.description.trim(),
      base_price_usd: formData.base_price_usd,
      bottle_price_sgd: formData.bottle_price_sgd,
      retail_price_usd: formData.retail_price_usd,
      wholesale_price_usd: formData.wholesale_price_usd,
      min_wholesale_qty: formData.min_wholesale_qty,
      stock_quantity: formData.stock_quantity,
      brand_id: formData.brand_id,
      category_id: formData.category_id,
      origin: formData.origin.trim(),
      volume_ml: formData.volume_ml,
      abv: formData.abv,
      image_urls: imageUrls.map((u) => u.trim()).filter(Boolean),
    };

    if (editingProduct) {
      const productId = typeof editingProduct.id === "string" ? editingProduct.id.trim() : "";
      if (!productId) {
        toast.error("Unable to update this product because its ID is missing.");
        return;
      }
      updateMutation.mutate({ id: productId, data: dataToSend });
    } else {
      createMutation.mutate(dataToSend);
    }
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setImageUrls([""]);
    if (product?.id) {
      getProductImagesFn({ data: { productId: product.id } })
        .then((rows: any[]) => {
          const urls = (rows || []).map((r) => r.url).filter(Boolean);
          setImageUrls(urls.length > 0 ? urls : [""]);
        })
        .catch(() => setImageUrls([""]));
    }
    setFormData({
      name: product.name || "",
      sku: product.sku || "",
      description: product.description || "",
      base_price_usd: product.base_price_usd || 0,
      bottle_price_sgd: product.bottle_price_sgd || 0,
      retail_price_usd: product.retail_price_usd || 0,
      wholesale_price_usd: product.wholesale_price_usd || 0,
      min_wholesale_qty: product.min_wholesale_qty || 24,
      stock_quantity: product.stock_quantity || 0,
      brand_id: product.brand_id || "",
      category_id: product.category_id || "",
      origin: product.origin || "",
      volume_ml: product.volume_ml || 750,
      abv: product.abv || 40,
    });
    setIsDialogOpen(true);
  };

  const handleOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setEditingProduct(null);
      setImageUrls([""]);
      setFormData({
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
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    setFormData(prev => ({
      ...prev,
      [name]: type === "number" ? (value === "" ? 0 : Number(value)) : value
    }));
  };

  // Debounce the search so typing doesn't fire a query per keystroke on a large catalog
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const { data, isFetching } = useQuery({
    queryKey: ["admin", "products", debouncedSearch, page],
    queryFn: () =>
      getProducts({
        data: {
          searchTerm: debouncedSearch || undefined,
          page,
          pageSize: PAGE_SIZE,
          sortBy: "newest",
        },
      }),
    placeholderData: (prev) => prev,
  });

  const products = data?.products || [];
  const total = data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-serif">Product Management</h2>
          <p className="text-muted-foreground">Manage your luxury beverage catalog</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] bg-background border-primary/10 max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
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
                <Textarea id="description" name="description" value={formData.description} onChange={handleChange} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bottle_price_sgd">Bottle Price (SGD)</Label>
                  <Input id="bottle_price_sgd" name="bottle_price_sgd" type="number" step="0.01" value={formData.bottle_price_sgd} onChange={handleChange} />
                  <p className="text-xs text-muted-foreground">
                    Final selling price: {formatMmkPreview(calculateFinalPriceMmk(Number(formData.bottle_price_sgd) || 0, exchangeRate || 3500))} — (Product Cost × current exchange rate) + 100,000 MMK
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="base_price_usd">Base Price (USD)</Label>
                  <Input id="base_price_usd" name="base_price_usd" type="number" step="0.01" required value={formData.base_price_usd} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stock_quantity">Stock</Label>
                  <Input id="stock_quantity" name="stock_quantity" type="number" required value={formData.stock_quantity} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="volume_ml">Volume (ml)</Label>
                  <Input id="volume_ml" name="volume_ml" type="number" value={formData.volume_ml} onChange={handleChange} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="brand_id">Brand</Label>
                  <select
                    id="brand_id"
                    name="brand_id"
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    value={formData.brand_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, brand_id: e.target.value }))}
                  >
                    <option value="">Select Brand</option>
                    {brands?.map((b: any) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category_id">Category</Label>
                  <select
                    id="category_id"
                    name="category_id"
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    value={formData.category_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, category_id: e.target.value }))}
                  >
                    <option value="">Select Category</option>
                    {categories?.map((c: any) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Product Images</Label>
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    First image is the main one
                  </span>
                </div>
                <div className="space-y-2">
                  {imageUrls.map((url, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-md border border-border/60 bg-muted">
                        {url.trim() ? (
                          <img src={url} alt={`Preview ${index + 1}`} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ImageIcon className="h-4 w-4 opacity-30" />
                          </div>
                        )}
                      </div>
                      <ImageUploadButton
                        folder="products"
                        onUploaded={(newUrl) =>
                          setImageUrls((prev) => prev.map((u, i) => (i === index ? newUrl : u)))
                        }
                      />
                      {index === 0 && (
                        <span className="w-12 flex-shrink-0 text-center text-[9px] uppercase tracking-widest text-muted-foreground">
                          Main
                        </span>
                      )}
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
                </div>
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
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {(createMutation.isPending || updateMutation.isPending) ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                  {editingProduct ? "Update Product" : "Create Product"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search SKU, name, brand..." 
            className="pl-9 bg-background/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" size="icon">
          <Filter className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product: any) => (
          <Card key={product.id} className="bg-background/50 backdrop-blur-sm border-primary/10 overflow-hidden group">
            <div className="aspect-[4/3] relative bg-muted overflow-hidden">
              {(product.images?.[0]?.url || product.image_url) ? (
                <img 
                  src={product.images?.[0]?.url || product.image_url} 
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <ImageIcon className="h-10 w-10 opacity-20" />
                </div>
              )}
              <div className="absolute top-2 right-2 flex gap-1">
                {product.featured && (
                  <Badge className="bg-primary text-[8px] uppercase tracking-tighter">Featured</Badge>
                )}
                {product.is_new_arrival && (
                  <Badge variant="outline" className="bg-background/80 backdrop-blur-sm text-[8px] uppercase tracking-tighter">New</Badge>
                )}
              </div>
            </div>
            
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest truncate max-w-[120px]">
                  {product.brands?.name || "No Brand"}
                </span>
                <span className="text-[10px] text-muted-foreground font-mono">{product.sku}</span>
              </div>
              <h3 className="font-bold text-sm line-clamp-1 mb-2">{product.name}</h3>
              
              <div className="flex justify-between items-end mt-4">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Retail Price</p>
                  <p className="font-bold text-lg">{formatCurrency(product.retail_price || product.retail_price_usd || product.base_price_usd || 0)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Stock</p>
                  <p className={cn(
                    "font-bold",
                    product.stock_quantity <= 10 ? "text-orange-500" : "text-foreground"
                  )}>
                    {product.stock_quantity}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1 h-8 text-[10px] uppercase font-bold tracking-widest"
                  onClick={() => handleEdit(product)}
                >
                  <Edit className="h-3 w-3 mr-1" /> Edit
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-500/10 border-red-500/20" onClick={() => setProductToDelete(product)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {products.length === 0 && !isFetching && (
        <p className="text-sm text-muted-foreground">No products found.</p>
      )}

      <AlertDialog open={!!productToDelete} onOpenChange={(open) => { if (!open) setProductToDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-foreground">{productToDelete?.name}</span> will be permanently
              removed from your catalogue, along with its images and specifications. Past orders keep their
              recorded product name, price and quantity. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-600/90"
              disabled={deleteMutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (productToDelete) deleteMutation.mutate({ id: productToDelete.id });
              }}
            >
              {deleteMutation.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Deleting…</>
              ) : (
                "Delete product"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex items-center justify-between border-t border-primary/10 pt-4">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          {total > 0
            ? `Showing ${(page - 1) * PAGE_SIZE + 1}-${Math.min(page * PAGE_SIZE, total)} of ${total} products`
            : "0 products"}
          {isFetching ? " · updating…" : ""}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs text-muted-foreground">
            Page {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
