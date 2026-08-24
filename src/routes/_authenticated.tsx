import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    // Only check session on the client to avoid SSR 401s for public content
    // and rely on server functions/middleware for actual data protection.
    if (typeof window !== "undefined") {
      const { data: { session } } = await supabase.auth.getSession();
      
      const isAdminRoute = location.pathname.startsWith("/admin");
      const isLoginPage = location.pathname === "/admin/login";

      if (!session) {
        // Redirect to admin login if trying to access admin area
        if (isAdminRoute && !isLoginPage) {
          console.log("No session, redirecting to admin login");
          throw redirect({
            to: "/admin/login",
            search: {
              redirect: location.href,
            },
          });
        }
        
        // Default customer auth redirect
        if (!isAdminRoute) {
          throw redirect({
            to: "/auth",
            search: {
              redirect: location.href,
            },
          });
        }
      }

      // Role-based protection for /admin routes
      if (isAdminRoute && !isLoginPage && session) {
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
    }
  },
  component: () => <Outlet />,
});