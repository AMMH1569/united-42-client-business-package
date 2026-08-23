import { createMiddleware } from "@tanstack/react-start";
/**
 * Middleware factory to restrict access to specific roles.
 * Usage: .middleware([requireSupabaseAuth, restrictToRole(['admin'])])
 */
export const restrictToRole = (role) => {
    return createMiddleware().server(async ({ next, context }) => {
        // This middleware expects to be preceded by requireSupabaseAuth
        const ctx = context;
        if (!ctx.supabase || !ctx.userId) {
            throw new Error('Unauthorized: Authentication required before role check');
        }
        const roles = Array.isArray(role) ? role : [role];
        // Check roles using the user's supabase client (applies RLS)
        const { data, error } = await ctx.supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', ctx.userId);
        if (error || !data || data.length === 0) {
            throw new Error('Forbidden: No roles assigned');
        }
        const userRoles = data.map((r) => r.role);
        const hasRequiredRole = roles.some(r => userRoles.includes(r));
        if (!hasRequiredRole) {
            throw new Error('Forbidden: Insufficient permissions');
        }
        return next({
            context: {
                ...ctx,
                userRoles
            }
        });
    });
};
export const adminOnly = restrictToRole(['admin', 'super_admin']);
export const superAdminOnly = restrictToRole(['super_admin']);
