import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getPromotions } from "@/lib/content.functions";
import { createPromotion, updatePromotion, deletePromotion } from "@/lib/management.functions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Tag, Calendar, Check, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

export const Route = createFileRoute("/_authenticated/admin/promotions")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["admin-promotions"],
      queryFn: () => getPromotions(),
    });
  },
  component: AdminPromotionsPage,
});

function AdminPromotionsPage() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<any>(null);
  const [imageUrl, setImageUrl] = useState("");

  const { data: promotions } = useSuspenseQuery({
    queryKey: ["admin-promotions"],
    queryFn: () => getPromotions(),
  });

  const createMutation = useMutation({
    mutationFn: createPromotion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-promotions"] });
      setIsCreateOpen(false);
      toast.success("Promotion created successfully");
      setImageUrl("");
    },
    onError: (error: any) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: updatePromotion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-promotions"] });
      setEditingPromotion(null);
      toast.success("Promotion updated successfully");
    },
    onError: (error: any) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePromotion({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-promotions"] });
      toast.success("Promotion deleted");
    },
    onError: (error: any) => toast.error(error.message)
  });

  const toggleStatus = (promotion: any) => {
    updateMutation.mutate({
      data: {
        id: promotion.id,
        data: { active: !promotion.active }
      }
    });
  };


  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      image_url: formData.get("image_url") as string,
      link_url: formData.get("link_url") as string,
      starts_at: formData.get("starts_at") as string,
      expires_at: formData.get("expires_at") as string,
      active: true,
    };
    createMutation.mutate({ data });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif">Promotions</h2>
          <p className="text-muted-foreground">Manage discounts, seasonal offers, and banners</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Create Promotion
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl bg-background border-border shadow-2xl">
            <DialogHeader>
              <DialogTitle>New Promotion</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" required placeholder="e.g. Summer Wine Fest" />
                </div>
                <div className="space-y-2">
                  <ImageUploadField
                    name="image_url"
                    label="Image"
                    folder="promotions"
                    value={imageUrl}
                    onChange={setImageUrl}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" placeholder="Promotion details..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="starts_at">Start Date</Label>
                  <Input id="starts_at" name="starts_at" type="datetime-local" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expires_at">Expiry Date</Label>
                  <Input id="expires_at" name="expires_at" type="datetime-local" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="link_url">Link URL / Slug</Label>
                <Input id="link_url" name="link_url" placeholder="/promotions/slug" />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creating..." : "Create Promotion"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-background border-border shadow-xs">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[80px]">Image</TableHead>
                <TableHead>Promotion</TableHead>
                <TableHead>Validity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {promotions.map((promo: any) => (
                <TableRow key={promo.id}>
                  <TableCell>
                    {promo.image_url ? (
                      <img src={promo.image_url} className="w-10 h-10 rounded object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                        <Tag className="w-4 h-4 text-muted-foreground" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{promo.title}</div>
                    <div className="text-xs text-muted-foreground truncate max-w-[200px]">{promo.description}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        <span>Ends: {new Date(promo.expires_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch 
                        checked={promo.active} 
                        onCheckedChange={() => toggleStatus(promo)}
                        disabled={updateMutation.isPending}
                      />
                      <Badge variant={promo.active ? "default" : "secondary"} className="text-[10px] uppercase">
                        {promo.active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => setEditingPromotion(promo)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-destructive"
                        onClick={() => {
                          if(confirm("Delete this promotion?")) deleteMutation.mutate(promo.id);
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>

                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {promotions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-muted-foreground italic">
                    No promotions found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
