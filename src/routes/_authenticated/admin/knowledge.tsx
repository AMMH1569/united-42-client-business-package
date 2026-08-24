import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Save, 
  X, 
  Database as DatabaseIcon,
  CheckCircle2,
  XCircle,
  Search,
  BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  getAIKnowledge, 
  upsertAIKnowledge, 
  deleteAIKnowledge 
} from "@/lib/ai.functions";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/admin/knowledge")({
  head: () => ({
    meta: [
      { title: "AI Knowledge Base | Admin | UNITED 42" },
      { name: "robots", content: "noindex, nofollow" },
    ]
  }),
  component: AdminKnowledgePage,
});

function AdminKnowledgePage() {
  const queryClient = useQueryClient();
  const getKnowledge = useServerFn(getAIKnowledge);
  const upsertKnowledge = useServerFn(upsertAIKnowledge);
  const removeKnowledge = useServerFn(deleteAIKnowledge);

  const { data: knowledge } = useSuspenseQuery({
    queryKey: ['ai-knowledge'],
    queryFn: () => getKnowledge({ data: { publishedOnly: false } })
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    type: "general" as const,
    is_published: true
  });

  const upsertMutation = useMutation({
    mutationFn: (data: any) => upsertKnowledge({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-knowledge'] });
      setEditingId(null);
      setFormData({ title: "", content: "", type: "general", is_published: true });
      toast.success("Knowledge base updated");
    },
    onError: (error: any) => toast.error(error.message)
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => removeKnowledge({ data: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-knowledge'] });
      toast.success("Knowledge entry deleted");
    },
    onError: (error: any) => toast.error(error.message)
  });

  const filteredKnowledge = knowledge.filter(k => 
    k.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    k.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (entry: any) => {
    setEditingId(entry.id);
    setFormData({
      title: entry.title,
      content: entry.content,
      type: entry.type,
      is_published: entry.is_published
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    upsertMutation.mutate({
      id: editingId || undefined,
      ...formData
    });
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-4xl font-medium">AI Knowledge Management</h1>
          <p className="text-muted-foreground italic">Ground the AI assistant with business-specific information.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="h-8 px-3">
            {knowledge.length} Records
          </Badge>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Editor Form */}
        <Card className="lg:col-span-1 h-fit sticky top-32 border-accent/20">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <Plus className="h-5 w-5" />
              {editingId ? "Edit Knowledge" : "Add New Knowledge"}
            </CardTitle>
            <CardDescription>
              Create or update records used by the AI assistant.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input 
                  value={formData.title}
                  onChange={e => setFormData(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Delivery Zones Yangon"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <Select 
                  value={formData.type} 
                  onValueChange={(val: any) => setFormData(f => ({ ...f, type: val }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="product">Product Info</SelectItem>
                    <SelectItem value="brand">Brand Info</SelectItem>
                    <SelectItem value="category">Category Info</SelectItem>
                    <SelectItem value="delivery">Delivery</SelectItem>
                    <SelectItem value="payment">Payment</SelectItem>
                    <SelectItem value="policy">Policy</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Content</label>
                <Textarea 
                  value={formData.content}
                  onChange={e => setFormData(f => ({ ...f, content: e.target.value }))}
                  placeholder="Provide detailed facts and information here..."
                  className="min-h-[200px]"
                  required
                />
              </div>

              <div className="flex items-center gap-2 py-2">
                <input 
                  type="checkbox"
                  id="is_published"
                  checked={formData.is_published}
                  onChange={e => setFormData(f => ({ ...f, is_published: e.target.checked }))}
                  className="rounded border-accent"
                />
                <label htmlFor="is_published" className="text-sm cursor-pointer">Published & active for AI</label>
              </div>

              <div className="flex gap-2 pt-2">
                <Button type="submit" className="flex-1" disabled={upsertMutation.isPending}>
                  {upsertMutation.isPending ? "Saving..." : (editingId ? "Update Record" : "Save Record")}
                </Button>
                {editingId && (
                  <Button type="button" variant="outline" onClick={() => {
                    setEditingId(null);
                    setFormData({ title: "", content: "", type: "general", is_published: true });
                  }}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Knowledge List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search knowledge base..." 
              className="pl-10"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredKnowledge.map((entry) => (
              <Card key={entry.id} className="group border-border/40 hover:border-accent/40 transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif text-xl font-medium">{entry.title}</h3>
                        <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">
                          {entry.type}
                        </Badge>
                        {entry.is_published ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-3 mt-2 italic">
                        {entry.content}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(entry)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => {
                          if (confirm("Delete this knowledge entry?")) {
                            deleteMutation.mutate(entry.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[10px] text-muted-foreground uppercase tracking-widest">
                    <span>Source: Manual Entry</span>
                    <span>Updated: {new Date(entry.updated_at).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredKnowledge.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-center border rounded-2xl border-dashed border-border/60">
                <BookOpen className="h-12 w-12 text-muted-foreground/40 mb-4" />
                <h3 className="font-serif text-xl">No knowledge found</h3>
                <p className="text-muted-foreground max-w-xs mx-auto mt-2">
                  Try adjusting your search or add a new record to ground the AI.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
