import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    // Only check session on the client to avoid SSR 401s for public content
    // and rely on server functions/middleware for actual data protection.
    if (typeof window !== "undefined") {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw redirect({
          to: "/auth",
          search: {
            redirect: location.href,
          },
        });
      }

      // Role-based protection for /admin routes
      if (location.pathname.startsWith("/admin") && location.pathname !== "/admin/login") {
        const { data: roles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", session.user.id);

        const hasAdminRole = roles?.some(r => r.role === "admin" || r.role === "super_admin");
        
        if (!hasAdminRole) {
          throw redirect({
            to: "/",
          });
        }
      }
    }
  },
  component: () => <Outlet />,
});
