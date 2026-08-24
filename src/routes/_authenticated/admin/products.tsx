import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProducts } from "@/lib/catalog.functions";
import { createProduct, updateProduct } from "@/lib/management.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  XCircle
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { deleteProduct } from "@/lib/management.functions";

export const Route = createFileRoute("/_authenticated/admin/products")({
  component: AdminProducts,
});

function AdminProducts() {
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: (vars: { id: string }) => deleteProduct({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      toast.success("Product deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete product");
    }
  });
  const [searchTerm, setSearchTerm] = useState("");

  const { data } = useSuspenseQuery({
    queryKey: ["admin", "products", searchTerm],
    queryFn: () => getProducts({ 
      data: {
        searchTerm: searchTerm || undefined,
        pageSize: 100
      }
    }),
  });

  const products = data?.products || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-serif">Product Management</h2>
          <p className="text-muted-foreground">Manage your luxury beverage catalog</p>
        </div>
        <Button className="gap-2" asChild>
          <Link to="/admin/products/new">
            <Plus className="h-4 w-4" /> Add Product
          </Link>
        </Button>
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
              {product.image_url ? (
                <img 
                  src={product.image_url} 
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
                  <p className="font-bold text-lg">{formatCurrency(product.retail_price || product.retail_price_usd)}</p>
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
                <Button variant="outline" size="sm" className="flex-1 h-8 text-[10px] uppercase font-bold tracking-widest" asChild>
                  <Link to="/admin/products/$productId" params={{ productId: product.slug }}>
                    <Edit className="h-3 w-3 mr-1" /> Edit
                  </Link>
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-500/10 border-red-500/20" onClick={() => deleteMutation.mutate({ id: product.id })}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
