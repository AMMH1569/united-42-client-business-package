import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  // The Supabase session lives in browser storage, so this gate must run on the
  // client only. With SSR on, the server sees no session and bounces signed-in
  // users to /auth on every hard refresh.
  ssr: false,
  beforeLoad: async ({ location }) => {
    // Check session on both client and server (middleware will handle actual data protection)
    const { data: { session } } = await supabase.auth.getSession();
    
    const isAdminRoute = location.pathname.startsWith("/admin");
    const isLoginPage = location.pathname === "/admin/login";
    const isAccountRoute = location.pathname.startsWith("/account");

    if (!session) {
      if (isAdminRoute && !isLoginPage) {
        console.log("No session on admin route, redirecting to /admin/login");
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

    // Role-based protection
    if (!isLoginPage) {
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id);

      const hasAdminRole = roles?.some(r => r.role === "admin");
      
      if (isAdminRoute && !hasAdminRole) {
        console.log("User is not admin, redirecting to /unauthorized");
        // Deny access to normal customers and redirect to unauthorized
        throw redirect({
          to: "/unauthorized",
        });
      }

      if (isAccountRoute && hasAdminRole) {
        // Redirect admins to admin dashboard if they try to access customer account area
        throw redirect({
          to: "/admin/dashboard",
        });
      }
    }
  },
  component: () => <Outlet />,
});