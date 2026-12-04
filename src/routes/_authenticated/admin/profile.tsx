import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getProfile, updateProfile } from "@/lib/auth.functions";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User, Phone, Mail, Save, Loader2, ShieldCheck } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";

export const Route = createFileRoute("/_authenticated/admin/profile")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["profile"],
      queryFn: () => getProfile(),
    });
  },
  component: AdminProfilePage,
});

function AdminProfilePage() {
  const { data: profile } = useSuspenseQuery({
    queryKey: ["profile"],
    queryFn: () => getProfile(),
  });

  const updateProfileFn = useServerFn(updateProfile);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || "",
    phone: profile?.phone || "",
    email: profile?.email || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await updateProfileFn({
        data: {
          full_name: formData.full_name,
          phone: formData.phone,
        },
      });
      toast.success("Admin profile updated successfully");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Failed to update profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-3xl font-serif">Admin Account</h2>
          <p className="text-muted-foreground italic">
            Manage your administrative profile and security.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-8 max-w-2xl bg-background/50 border border-primary/10 rounded-2xl p-8 backdrop-blur-sm"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-2">
              <User className="h-3 w-3" /> Admin Name
            </Label>
            <Input
              value={formData.full_name}
              onChange={(e) => setFormData((prev) => ({ ...prev, full_name: e.target.value }))}
              placeholder="Your full name"
              className="h-12 bg-background/50 border-border/50 rounded-xl"
            />
          </div>

          <div className="space-y-3">
            <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-2">
              <Phone className="h-3 w-3" /> Contact Phone
            </Label>
            <Input
              value={formData.phone}
              onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="e.g. +95 9..."
              className="h-12 bg-background/50 border-border/50 rounded-xl"
            />
          </div>

          <div className="space-y-3 md:col-span-2">
            <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-2">
              <Mail className="h-3 w-3" /> Admin Email
            </Label>
            <Input
              value={formData.email}
              disabled
              className="h-12 bg-muted/50 border-border/30 rounded-xl text-muted-foreground cursor-not-allowed font-mono"
            />
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-2 text-primary/70">
              Role: Administrator
            </p>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-between border-t border-border/10">
          <p className="text-xs text-muted-foreground max-w-[300px]">
            Any changes to administrative accounts are logged for security purposes.
          </p>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-14 px-8 rounded-xl font-bold uppercase tracking-widest text-xs gap-2"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Update Profile
          </Button>
        </div>
      </form>
    </div>
  );
}
