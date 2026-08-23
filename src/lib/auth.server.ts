import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { Database } from "@/integrations/supabase/types";

export type AppRole = Database["public"]["Enums"]["app_role"];

/**
 * Middleware factory to restrict access to specific roles.
 * Must be used after requireSupabaseAuth.
 */
export const restrictToRole = (role: AppRole | AppRole[]) => {
  return requireSupabaseAuth.addMiddleware(async ({ next, context }) => {
    const roles = Array.isArray(role) ? role : [role];
    
    // Check roles using the user's supabase client (applies RLS)
    const { data, error } = await context.supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', context.userId);
      
    if (error || !data || data.length === 0) {
      // If super_admin is requested, we might want to be even stricter, 
      // but for now this is the base check.
      throw new Error('Forbidden: No roles assigned');
    }
    
    const userRoles = data.map(r => r.role as AppRole);
    const hasRequiredRole = roles.some(r => userRoles.includes(r));
    
    if (!hasRequiredRole) {
      throw new Error('Forbidden: Insufficient permissions');
    }
    
    return next({
      context: {
        ...context,
        userRoles
      }
    });
  });
};
