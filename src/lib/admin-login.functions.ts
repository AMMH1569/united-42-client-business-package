import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createHash } from "node:crypto";

/**
 * Password-only admin sign-in.
 * The admin account's email never leaves the server: we resolve the admin
 * user(s) from user_roles, then attempt a normal Supabase password sign-in
 * server-side and hand the resulting session back to the browser.
 */
export const adminPasswordLogin = createServerFn({ method: "POST" })
  .validator((data: { password: string }) => {
    const password = typeof data?.password === "string" ? data.password : "";
    if (!password) throw new Error("Password is required");
    return { password };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { createClient } = await import("@supabase/supabase-js");
    const request = getRequest();
    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientIp =
      request.headers.get("cf-connecting-ip") ??
      request.headers.get("x-real-ip") ??
      forwardedFor?.split(",")[0]?.trim() ??
      "unknown";
    const ipHash = createHash("sha256").update(clientIp).digest("hex");

    const { data: adminRoles, error: rolesError } = await supabaseAdmin
      .from("user_roles")
      .select("user_id")
      .in("role", ["admin", "super_admin"]);

    if (rolesError) throw new Error(`Could not load admin accounts: ${rolesError.message}`);

    const { data: allowed, error: limitError } = await supabaseAdmin.rpc(
      "consume_admin_login_attempt",
      { p_ip_hash: ipHash },
    );
    if (limitError)
      throw new Error(`Could not check admin login rate limit: ${limitError.message}`);
    if (!allowed) return { ok: false as const };
    if (!adminRoles.length) return { ok: false as const };

    const authClient = createClient(
      process.env["SUPABASE_URL"]!,
      process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["SUPABASE_ANON_KEY"]!,
      { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
    );

    for (const row of adminRoles) {
      const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(
        row.user_id,
      );
      if (userError) throw new Error(`Could not load an admin account: ${userError.message}`);
      const email = userData?.user?.email;
      if (!email) continue;

      const { data: signIn, error } = await authClient.auth.signInWithPassword({
        email,
        password: data.password,
      });

      if (!error && signIn.session) {
        const { error: clearError } = await supabaseAdmin
          .from("admin_login_attempts")
          .delete()
          .eq("ip_hash", ipHash);
        if (clearError)
          throw new Error(`Could not clear admin login attempts: ${clearError.message}`);

        return {
          ok: true as const,
          access_token: signIn.session.access_token,
          refresh_token: signIn.session.refresh_token,
        };
      }
    }

    return { ok: false as const };
  });
