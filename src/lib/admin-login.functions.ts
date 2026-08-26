import { createServerFn } from "@tanstack/react-start";

/**
 * Password-only admin sign-in.
 * The admin account's email never leaves the server: we resolve the admin
 * user(s) from user_roles, then attempt a normal Supabase password sign-in
 * server-side and hand the resulting session back to the browser.
 */
export const adminPasswordLogin = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string }) => {
    const password = typeof data?.password === "string" ? data.password : "";
    if (!password) throw new Error("Password is required");
    return { password };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { createClient } = await import("@supabase/supabase-js");

    const { data: adminRoles, error: rolesError } = await supabaseAdmin
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");

    if (rolesError || !adminRoles?.length) {
      return { ok: false as const };
    }

    const authClient = createClient(
      process.env["SUPABASE_URL"]!,
      process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["SUPABASE_ANON_KEY"]!,
      { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
    );

    for (const row of adminRoles) {
      const { data: userData } = await supabaseAdmin.auth.admin.getUserById(row.user_id);
      const email = userData?.user?.email;
      if (!email) continue;

      const { data: signIn, error } = await authClient.auth.signInWithPassword({
        email,
        password: data.password,
      });

      if (!error && signIn.session) {
        return {
          ok: true as const,
          access_token: signIn.session.access_token,
          refresh_token: signIn.session.refresh_token,
        };
      }
    }

    return { ok: false as const };
  });
