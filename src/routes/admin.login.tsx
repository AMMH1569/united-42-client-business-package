import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/admin/login")({
  validateSearch: z.object({
    redirect: z.string().optional(),
  }),
  component: AdminLogin,
});

function AdminLogin() {
  const search = Route.useSearch();
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    
    // In a real app, this would be a server action setting an HTTP-only cookie
    // For this prototype, we'll use a session cookie simulation
    if (password === "admin123") {
      document.cookie = "admin_session=authenticated; path=/; max-age=3600; SameSite=Strict";
      window.location.href = search.redirect || "/admin";
    } else {
      alert("Invalid password");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8 border border-border p-10 bg-card">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-serif font-bold italic">UNITED 42</h1>
          <span className="eyebrow">Admin Access</span>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-widest font-bold text-muted-foreground">
              Master Password
            </label>
            <input 
              name="password"
              type="password" 
              required
              className="w-full bg-background border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
              placeholder="Enter password..."
            />
          </div>
          
          <button 
            type="submit"
            className="w-full bg-primary text-primary-foreground py-4 text-[11px] uppercase tracking-widest font-bold hover:bg-primary/90 transition-all"
          >
            Authenticate
          </button>
        </form>
      </div>
    </div>
  );
}
