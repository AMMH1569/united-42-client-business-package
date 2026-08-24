import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCategories } from "@/lib/catalog.functions";
import { createCategory, updateCategory } from "@/lib/management.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Layers, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/categories")({
  component: AdminCategories,
});

function AdminCategories() {
  const queryClient = useQueryClient();
  const { data: categories } = useSuspenseQuery({
    queryKey: ["admin", "categories"],
    queryFn: () => getCategories(),
  });

  const createMutation = useMutation({
    mutationFn: (vars: any) => createCategory({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-serif">Category Management</h2>
          <p className="text-muted-foreground">Organize your store structure</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {categories.map((category: any) => (
          <Card key={category.id} className="bg-background/50 border-primary/10 overflow-hidden group">
            <CardContent className="p-0">
              <div className="h-32 bg-muted relative overflow-hidden">
                {category.image_url ? (
                  <img src={category.image_url} alt={category.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Layers className="h-8 w-8 opacity-10" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex gap-2">
                    <Button variant="secondary" size="icon" className="h-8 w-8">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => {
                        if (confirm("Are you sure?")) {
                          toast.info("Delete functionality coming soon");
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
              <div className="p-4 text-center">
                <h3 className="font-bold text-sm uppercase tracking-widest">{category.name}</h3>
                <p className="text-[10px] text-muted-foreground mt-1 truncate">{category.slug}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
