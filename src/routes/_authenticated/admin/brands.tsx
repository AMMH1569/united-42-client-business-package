import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getBrands } from "@/lib/catalog.functions";
import { createBrand, updateBrand } from "@/lib/management.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Globe, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/brands")({
  component: AdminBrands,
});

function AdminBrands() {
  const queryClient = useQueryClient();
  const { data: brands } = useSuspenseQuery({
    queryKey: ["admin", "brands"],
    queryFn: () => getBrands(),
  });

  const createMutation = useMutation({
    mutationFn: (vars: any) => createBrand({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brands"] });
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-serif">Brand Management</h2>
          <p className="text-muted-foreground">Manage beverage houses and distilleries</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> Add Brand
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand: any) => (
          <Card key={brand.id} className="bg-background/50 border-primary/10 overflow-hidden group">
            <CardContent className="p-0">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-16 w-16 bg-muted rounded flex items-center justify-center p-2">
                    {brand.logo_url ? (
                      <img src={brand.logo_url} alt={brand.name} className="max-h-full max-w-full object-contain" />
                    ) : (
                      <span className="text-xl font-serif opacity-20">{brand.name[0]}</span>
                    )}
                  </div>
                  {brand.featured && (
                    <Badge className="bg-primary text-[8px] uppercase tracking-tighter">Featured</Badge>
                  )}
                </div>
                
                <h3 className="font-bold text-lg mb-1">{brand.name}</h3>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                  <Globe className="h-3 w-3" />
                  <span>Origin: {brand.origin || brand.country || "International"}</span>
                </div>
                
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {brand.description || "No description provided."}
                </p>
              </div>
              
              <div className="bg-muted/30 px-6 py-3 border-t flex items-center justify-end gap-2 group-hover:bg-muted/50 transition-colors">
                <Button variant="ghost" size="sm" className="h-8 text-[10px] font-bold uppercase tracking-widest">
                  <Edit className="h-3 w-3 mr-1" /> Edit
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-red-500 hover:bg-red-500/10"
                  onClick={() => {
                    if (confirm("Are you sure you want to delete this brand?")) {
                      // deleteMutation.mutate({ id: brand.id }); 
                      // Note: deleteBrand not yet implemented in server functions, added to TODO
                      toast.info("Delete functionality coming soon");
                    }
                  }}
                >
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
