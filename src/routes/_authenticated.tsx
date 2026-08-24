import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    // Check session on both client and server (middleware will handle actual data protection)
    const { data: { session } } = await supabase.auth.getSession();
    
    const isAdminRoute = location.pathname.startsWith("/admin");
    const isLoginPage = location.pathname === "/admin/login";

    if (!session) {
      if (isAdminRoute && !isLoginPage) {
        throw redirect({
          to: "/admin/login",
          search: {
            redirect: location.href,
          },
        });
      }
      
      if (!isAdminRoute) {
        throw redirect({
          to: "/auth",
          search: {
            redirect: location.href,
          },
        });
      }
      return;
    }

    // Role-based protection for /admin routes
    if (isAdminRoute && !isLoginPage) {
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id);

      const hasAdminRole = roles?.some(r => r.role === "admin");
      
      if (!hasAdminRole) {
        // Deny access to normal customers and redirect to unauthorized
        throw redirect({
          to: "/unauthorized",
        });
      }
    }
  },
  component: () => <Outlet />,
});