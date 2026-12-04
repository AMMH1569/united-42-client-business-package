import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { adminListAIKnowledge, upsertAIKnowledge, deleteAIKnowledge } from "@/lib/ai.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Search,
  BrainCircuit,
  FileText,
  ShieldCheck,
  Trash2,
  Edit,
  ExternalLink,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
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
import { Loader2, Save } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type KnowledgeRow = Database["public"]["Tables"]["ai_knowledge"]["Row"];
type KnowledgeType = Database["public"]["Enums"]["knowledge_type"];
type KnowledgeInput = Pick<KnowledgeRow, "title" | "content" | "is_published"> & {
  id?: string;
  type: KnowledgeType;
};

function isKnowledgeType(value: FormDataEntryValue | null): value is KnowledgeType {
  return (
    value === "product" ||
    value === "policy" ||
    value === "general" ||
    value === "delivery" ||
    value === "payment" ||
    value === "brand" ||
    value === "category"
  );
}

export const Route = createFileRoute("/_authenticated/admin/knowledge")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["admin", "ai-knowledge"],
      queryFn: () => adminListAIKnowledge(),
    });
  },
  component: AIKnowledgeAdmin,
});

function AIKnowledgeAdmin() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<KnowledgeRow | null>(null);
  const queryClient = useQueryClient();

  const { data: knowledge } = useSuspenseQuery({
    queryKey: ["admin", "ai-knowledge"],
    queryFn: () => adminListAIKnowledge(),
  });

  const upsertMutation = useMutation({
    mutationFn: (vars: KnowledgeInput) => upsertAIKnowledge({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "ai-knowledge"] });
      setIsDialogOpen(false);
      setEditingItem(null);
      toast.success("Knowledge updated");
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAIKnowledge({ data: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "ai-knowledge"] });
      toast.success("Knowledge deleted");
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const rawType = formData.get("type");
    const data: KnowledgeInput = {
      ...(editingItem ? { id: editingItem.id } : {}),
      title: formData.get("title") as string,
      content: formData.get("content") as string,
      type: isKnowledgeType(rawType) ? rawType : "general",
      is_published: true,
    };
    upsertMutation.mutate(data);
  };

  const filtered = knowledge.filter(
    (k) =>
      k.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.content.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-serif">AI Knowledge Base</h2>
          <p className="text-muted-foreground">
            Manage data sources for the customer support assistant
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" onClick={() => setEditingItem(null)}>
              <Plus className="h-4 w-4" /> Add Knowledge
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl border-accent/20">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">
                  {editingItem ? "Edit Knowledge" : "Add New Knowledge"}
                </DialogTitle>
              </DialogHeader>
              <div className="grid gap-6 py-6">
                <div className="grid gap-2">
                  <Label
                    htmlFor="title"
                    className="text-accent font-bold uppercase tracking-widest text-[10px]"
                  >
                    Title
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    defaultValue={editingItem?.title}
                    required
                    className="bg-accent/5 border-accent/20 focus:border-accent"
                  />
                </div>
                <div className="grid gap-2">
                  <Label
                    htmlFor="type"
                    className="text-accent font-bold uppercase tracking-widest text-[10px]"
                  >
                    Type
                  </Label>
                  <select
                    name="type"
                    id="type"
                    defaultValue={editingItem?.type || "general"}
                    className="flex h-10 w-full rounded-md border border-accent/20 bg-accent/5 px-3 py-2 text-sm focus:outline-none focus:border-accent"
                  >
                    <option value="general">General</option>
                    <option value="product">Product</option>
                    <option value="policy">Policy</option>
                    <option value="delivery">Delivery</option>
                  </select>
                </div>
                <div className="grid gap-2">
                  <Label
                    htmlFor="content"
                    className="text-accent font-bold uppercase tracking-widest text-[10px]"
                  >
                    Content
                  </Label>
                  <Textarea
                    id="content"
                    name="content"
                    className="min-h-[200px] bg-accent/5 border-accent/20 focus:border-accent"
                    defaultValue={editingItem?.content}
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="submit"
                  className="bg-accent hover:bg-accent/90 text-black font-bold uppercase tracking-widest text-xs"
                  disabled={upsertMutation.isPending}
                >
                  {upsertMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Save className="mr-2 h-4 w-4" /> Save Knowledge
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="md:col-span-1 bg-accent/5 border-accent/20">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <BrainCircuit className="h-4 w-4 text-accent" /> Assistant Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Active Sources</span>
              <span className="font-bold">{knowledge.filter((k) => k.is_published).length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Last Trained</span>
              <span className="text-[10px] font-mono uppercase">Live RAG</span>
            </div>
            <div className="pt-4 border-t border-accent/10">
              <Button
                variant="outline"
                size="sm"
                className="w-full text-[10px] font-bold uppercase tracking-widest"
                asChild
              >
                <Link to="/">
                  Test Chat <ExternalLink className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-3 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search knowledge sources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-background/50 border border-border/40 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid gap-4">
            {filtered.map((item) => (
              <Card
                key={item.id}
                className="bg-background/50 border-primary/10 hover:border-primary/20 transition-all group"
              >
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className="text-[8px] uppercase tracking-tighter bg-accent/5"
                        >
                          {item.type}
                        </Badge>
                        {!item.is_published && (
                          <Badge
                            variant="destructive"
                            className="text-[8px] uppercase tracking-tighter"
                          >
                            Draft
                          </Badge>
                        )}
                      </div>
                      <h3 className="font-serif text-lg font-bold">{item.title}</h3>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => {
                          setEditingItem(item);
                          setIsDialogOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500"
                        onClick={() => {
                          if (confirm("Delete this entry?")) deleteMutation.mutate(item.id);
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 italic">
                    {item.content}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-border/10 pt-4">
                    <span className="text-[10px] font-mono text-muted-foreground">
                      Updated:{" "}
                      {item.updated_at || item.created_at
                        ? new Date(item.updated_at || item.created_at || "").toLocaleDateString()
                        : "—"}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3" /> Grounded Source
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-20 border border-dashed rounded-2xl border-border/60">
                <p className="text-muted-foreground italic">No knowledge sources found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
