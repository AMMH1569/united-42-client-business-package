import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/admin/login")({
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;

      // Check for admin role
      const { data: roles, error: rolesError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id);

      if (rolesError) throw rolesError;

      const isAdmin = roles?.some(r => r.role === "admin" || r.role === "super_admin");

      if (!isAdmin) {
        // Sign out if not admin to prevent accidental regular login state on admin route
        await supabase.auth.signOut();
        throw new Error("Access denied. Admin privileges required.");
      }

      toast.success("Admin access granted");
      navigate({ to: "/admin" });
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container flex items-center justify-center min-h-screen py-12">
      <Card className="w-full max-w-md bg-card/30 backdrop-blur-sm border-border/40">
        <CardHeader className="space-y-1 text-center">
          <div className="mb-4">
            <Link to="/" className="text-xs text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1 uppercase tracking-widest font-bold">
              <ChevronLeft className="h-3 w-3" /> Back to store
            </Link>
          </div>
          <CardTitle className="text-3xl font-serif">Admin Portal</CardTitle>
          <CardDescription className="font-sans uppercase tracking-[0.2em] text-[10px] text-primary font-bold">
            United 42 Management Access
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 font-sans">
          <form onSubmit={handleAdminAuth} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Administrative Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="admin@united42.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
                className="bg-background/50 border-border/40"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Secure Password</Label>
              <Input 
                id="password" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
                className="bg-background/50 border-border/40"
              />
            </div>
            <Button type="submit" className="w-full bg-primary text-primary-foreground font-bold hover:bg-primary/90 py-6 uppercase tracking-widest text-xs" disabled={isLoading}>
              {isLoading ? "Verifying..." : "Authorize Access"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center border-t border-border/10 pt-6">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest text-center max-w-[200px] leading-relaxed">
            Authorized Personnel Only. All activities are monitored.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}