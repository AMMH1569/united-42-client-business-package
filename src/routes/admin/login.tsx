import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/admin/login")({
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      
      if (error) {
        throw new Error("Invalid admin credentials. Please check your email and password.");
      }

      // Check for admin role using the user_roles table
      const { data: roles, error: rolesError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id);

      if (rolesError) {
        await supabase.auth.signOut();
        throw new Error("Invalid admin credentials. Please check your email and password.");
      }

      const isAdmin = roles?.some(r => r.role === "admin");

      if (!isAdmin) {
        // Sign out if not admin to prevent regular users from accessing admin routes
        await supabase.auth.signOut();
        throw new Error("Invalid admin credentials. Please check your email and password.");
      }
      
      console.log("Admin auth successful, navigating to /admin/dashboard");
      toast.success("Admin access granted");
      navigate({ to: "/admin/dashboard" });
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
          <div className="mb-6 flex justify-center">
            <Link to="/" className="font-serif text-2xl tracking-tighter hover:opacity-80 transition-opacity">
              UNITED 42
            </Link>
          </div>
          <CardTitle className="text-3xl font-serif">Admin Login</CardTitle>
          <CardDescription className="font-sans uppercase tracking-[0.2em] text-[10px] text-primary font-bold">
            Administrative Control Panel
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 font-sans">
          <form onSubmit={handleAdminAuth} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Admin Email</Label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-background/50 border-border/40"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Admin Password</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                  className="bg-background/50 border-border/40 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-primary text-primary-foreground font-bold hover:bg-primary/90 py-6 uppercase tracking-widest text-xs" disabled={isLoading}>
              {isLoading ? "Signing In..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4 border-t border-border/10 pt-6">
          <Link 
            to="/auth" 
            className="text-[10px] uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors font-bold flex items-center gap-1 justify-center"
          >
            <ChevronLeft className="h-3 w-3" /> Back to Customer Login
          </Link>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest text-center max-w-[200px] leading-relaxed mx-auto opacity-50">
            Authorized Personnel Only
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}