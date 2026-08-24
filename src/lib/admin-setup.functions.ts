import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const ensureAdminUser = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    password: z.string()
  }).parse)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const adminEmail = "admin@united42.com";
    
    // 1. Check if user exists
    const { data: users, error: listError } = await supabaseAdmin.auth.admin.listUsers();
    if (listError) throw new Error(listError.message);
    
    const existingUser = users.users.find(u => u.email === adminEmail);
    
    let userId: string;
    
    if (existingUser) {
      // Update password
      const { data: updated, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
        existingUser.id,
        { password: data.password }
      );
      if (updateError) throw new Error(updateError.message);
      userId = updated.user.id;
    } else {
      // Create user
      const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: adminEmail,
        password: data.password,
        email_confirm: true
      });
      if (createError) throw new Error(createError.message);
      userId = created.user.id;
    }
    
    // 2. Ensure admin role
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: userId, role: "admin" } as any, { onConflict: "user_id,role" });
      
    if (roleError) throw new Error(roleError.message);
    
    return { success: true };
  });
