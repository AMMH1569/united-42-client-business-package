import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getBrands } from "@/lib/catalog.functions";
import { createBrand, updateBrand, deleteBrand } from "@/lib/management.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Globe, Search, Save, X, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type { Database } from "@/integrations/supabase/types";

type BrandRow = Database["public"]["Tables"]["brands"]["Row"];
type BrandEntry = Pick<
  BrandRow,
  "id" | "name" | "slug" | "description" | "logo_url" | "origin" | "featured"
>;
type BrandInput = Omit<BrandEntry, "id">;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isBrandEntry(value: unknown): value is BrandEntry {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["name"] === "string" &&
    typeof value["slug"] === "string" &&
    ["description", "logo_url", "origin"].every(
      (key) => value[key] === null || typeof value[key] === "string",
    ) &&
    (value["featured"] === null || typeof value["featured"] === "boolean")
  );
}

async function fetchBrands(): Promise<BrandEntry[]> {
  const result: unknown = await getBrands();
  return Array.isArray(result) ? result.filter(isBrandEntry) : [];
}

export const Route = createFileRoute("/_authenticated/admin/brands")({
  component: AdminBrands,
});

function AdminBrands() {
  const queryClient = useQueryClient();
  const createBrandFn = useServerFn(createBrand);
  const updateBrandFn = useServerFn(updateBrand);
  const deleteBrandFn = useServerFn(deleteBrand);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<BrandEntry | null>(null);
  const [logoUrl, setLogoUrl] = useState("");

  const { data: brands = [] } = useSuspenseQuery({
    queryKey: ["admin", "brands"],
    queryFn: fetchBrands,
  });

  const filteredBrands = brands.filter(
    (brand) =>
      brand.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (brand.origin || "").toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const createMutation = useMutation({
    mutationFn: (vars: BrandInput) => createBrandFn({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brands"] });
      setIsDialogOpen(false);
      toast.success("Brand created successfully");
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: (vars: { id: string; data: BrandInput }) => updateBrandFn({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brands"] });
      setIsDialogOpen(false);
      setEditingBrand(null);
      toast.success("Brand updated successfully");
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBrandFn({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brands"] });
      toast.success("Brand deleted successfully");
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      slug:
        (formData.get("slug") as string) ||
        (formData.get("name") as string).toLowerCase().replace(/ /g, "-"),
      description: formData.get("description") as string,
      logo_url: logoUrl,
      origin: formData.get("origin") as string,
      featured: formData.get("featured") === "on",
    };

    if (editingBrand) {
      updateMutation.mutate({ id: editingBrand.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-serif">Brand Management</h2>
          <p className="text-muted-foreground">Manage beverage houses and distilleries</p>
        </div>
        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              setEditingBrand(null);
              setLogoUrl("");
            }
          }}
        >
          <DialogTrigger asChild>
            <Button
              className="gap-2"
              onClick={() => {
                setEditingBrand(null);
                setLogoUrl("");
              }}
            >
              <Plus className="h-4 w-4" /> Add Brand
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] bg-background border-primary/10">
            <DialogHeader>
              <DialogTitle>{editingBrand ? "Edit Brand" : "Add New Brand"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" name="name" defaultValue={editingBrand?.name} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    name="slug"
                    defaultValue={editingBrand?.slug}
                    placeholder="auto-generated"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="origin">Origin / Country</Label>
                <Input
                  id="origin"
                  name="origin"
                  defaultValue={editingBrand?.origin ?? ""}
                  placeholder="e.g. Scotland"
                />
              </div>
              <ImageUploadField
                name="logo_url"
                label="Brand Logo"
                folder="brands"
                value={logoUrl}
                onChange={setLogoUrl}
              />
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={editingBrand?.description ?? ""}
                  className="min-h-[100px]"
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="featured"
                  name="featured"
                  defaultChecked={editingBrand?.featured ?? false}
                  className="h-4 w-4 rounded border-primary/20"
                />
                <Label htmlFor="featured">Featured Brand</Label>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  {editingBrand ? "Update Brand" : "Create Brand"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search brands..."
          className="pl-9 bg-background/50"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredBrands.map((brand) => (
          <Card key={brand.id} className="bg-background/50 border-primary/10 overflow-hidden group">
            <CardContent className="p-0">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-16 w-16 bg-muted rounded flex items-center justify-center p-2">
                    {brand.logo_url ? (
                      <img
                        src={brand.logo_url}
                        alt={brand.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-xl font-serif opacity-20">{brand.name[0]}</span>
                    )}
                  </div>
                  {brand.featured && (
                    <Badge className="bg-primary text-[8px] uppercase tracking-tighter">
                      Featured
                    </Badge>
                  )}
                </div>

                <h3 className="font-bold text-lg mb-1">{brand.name}</h3>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                  <Globe className="h-3 w-3" />
                  <span>Origin: {brand.origin || "International"}</span>
                </div>

                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {brand.description || "No description provided."}
                </p>
              </div>

              <div className="bg-muted/30 px-6 py-3 border-t flex items-center justify-end gap-2 group-hover:bg-muted/50 transition-colors">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-[10px] font-bold uppercase tracking-widest"
                  onClick={() => {
                    setEditingBrand(brand);
                    setLogoUrl(brand.logo_url || "");
                    setIsDialogOpen(true);
                  }}
                >
                  <Edit className="h-3 w-3 mr-1" /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-red-500 hover:bg-red-500/10"
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete ${brand.name}?`)) {
                      deleteMutation.mutate(brand.id);
                    }
                  }}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {filteredBrands.length === 0 && (
          <div className="col-span-full py-20 text-center border border-dashed rounded-xl border-primary/10">
            <p className="text-muted-foreground italic">No brands found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
