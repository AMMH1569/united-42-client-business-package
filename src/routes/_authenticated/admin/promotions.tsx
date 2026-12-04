import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAdminPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
} from "@/lib/management.functions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Tag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Database } from "@/integrations/supabase/types";

type PromotionRow = Database["public"]["Tables"]["promotions"]["Row"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPromotionRow(value: unknown): value is PromotionRow {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["title"] === "string" &&
    ["description", "code", "created_at", "product_id"].every(
      (key) => value[key] === null || typeof value[key] === "string",
    ) &&
    (value["discount_percent"] === null || typeof value["discount_percent"] === "number") &&
    (value["is_active"] === null || typeof value["is_active"] === "boolean") &&
    (value["active"] === null || typeof value["active"] === "boolean")
  );
}

async function fetchAdminPromotions(): Promise<PromotionRow[]> {
  const result: unknown = await getAdminPromotions();
  return Array.isArray(result) ? result.filter(isPromotionRow) : [];
}

export const Route = createFileRoute("/_authenticated/admin/promotions")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["admin-promotions"],
      queryFn: fetchAdminPromotions,
    });
  },
  component: AdminPromotionsPage,
});

function AdminPromotionsPage() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<PromotionRow | null>(null);

  const { data: promotions } = useSuspenseQuery({
    queryKey: ["admin-promotions"],
    queryFn: fetchAdminPromotions,
  });

  const createMutation = useMutation({
    mutationFn: createPromotion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-promotions"] });
      queryClient.invalidateQueries({ queryKey: ["promotions"] });
      setIsCreateOpen(false);
      toast.success("Promotion created successfully");
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: updatePromotion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-promotions"] });
      queryClient.invalidateQueries({ queryKey: ["promotions"] });
      setEditingPromotion(null);
      toast.success("Promotion updated successfully");
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePromotion({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-promotions"] });
      queryClient.invalidateQueries({ queryKey: ["promotions"] });
      toast.success("Promotion deleted");
    },
    onError: (error) => toast.error(error.message),
  });

  const toggleStatus = (promotion: PromotionRow) => {
    const isActive = !promotion.is_active;
    updateMutation.mutate({
      data: {
        id: promotion.id,
        data: { is_active: isActive },
      },
    });
  };

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      code: String(formData.get("code") || "").trim() || null,
      discount_percent: formData.get("discount_percent")
        ? Number(formData.get("discount_percent"))
        : null,
      is_active: true,
    };
    createMutation.mutate({ data });
  };

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPromotion) return;

    const formData = new FormData(e.currentTarget);
    updateMutation.mutate({
      data: {
        id: editingPromotion.id,
        data: {
          title: String(formData.get("title") || "").trim(),
          description: String(formData.get("description") || "").trim(),
          code: String(formData.get("code") || "").trim() || null,
          discount_percent: formData.get("discount_percent")
            ? Number(formData.get("discount_percent"))
            : null,
        },
      },
    });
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
                  <Label htmlFor="discount_percent">Discount percent</Label>
                  <Input
                    id="discount_percent"
                    name="discount_percent"
                    type="number"
                    min="0"
                    max="100"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" placeholder="Promotion details..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Promotion code</Label>
                <Input id="code" name="code" placeholder="Optional code" />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creating..." : "Create Promotion"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog
        open={Boolean(editingPromotion)}
        onOpenChange={(open) => {
          if (!open) setEditingPromotion(null);
        }}
      >
        <DialogContent className="max-w-2xl bg-background border-border shadow-2xl">
          <DialogHeader>
            <DialogTitle>Edit Promotion</DialogTitle>
          </DialogHeader>
          {editingPromotion && (
            <form onSubmit={handleUpdate} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-promotion-title">Title</Label>
                <Input
                  id="edit-promotion-title"
                  name="title"
                  required
                  defaultValue={editingPromotion.title || ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-promotion-description">Description</Label>
                <Textarea
                  id="edit-promotion-description"
                  name="description"
                  defaultValue={editingPromotion.description || ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-promotion-code">Promotion code</Label>
                <Input
                  id="edit-promotion-code"
                  name="code"
                  defaultValue={editingPromotion.code || ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-promotion-discount">Discount percent</Label>
                <Input
                  id="edit-promotion-discount"
                  name="discount_percent"
                  type="number"
                  min="0"
                  max="100"
                  defaultValue={editingPromotion.discount_percent ?? ""}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditingPromotion(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Saving..." : "Save changes"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Card className="bg-background border-border shadow-xs">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Promotion</TableHead>
                <TableHead>Offer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {promotions.map((promo) => (
                <TableRow key={promo.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <div className="font-medium">{promo.title}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {promo.description}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {promo.discount_percent !== null ? `${promo.discount_percent}% off` : "—"}
                    {promo.code && (
                      <div className="text-xs text-muted-foreground">{promo.code}</div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={promo.is_active ?? false}
                        onCheckedChange={() => toggleStatus(promo)}
                        disabled={updateMutation.isPending}
                      />
                      <Badge
                        variant={promo.is_active ? "default" : "secondary"}
                        className="text-[10px] uppercase"
                      >
                        {promo.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingPromotion(promo)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => {
                          if (confirm("Delete this promotion?")) deleteMutation.mutate(promo.id);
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
                  <TableCell colSpan={4} className="text-center py-10 text-muted-foreground italic">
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
