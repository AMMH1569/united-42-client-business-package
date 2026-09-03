import { createFileRoute } from "@tanstack/react-router";

// Admin-only manual backup download. Returns the full backup archive as a ZIP.
export const Route = createFileRoute("/api/admin/backup")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const authHeader = request.headers.get("authorization") ?? "";
        const token = authHeader.replace(/^Bearer\s+/i, "").trim();
        if (!token) return new Response("Unauthorized", { status: 401 });

        const { supabaseAdmin } = await import(
          "@/integrations/supabase/client.server"
        );

        const { data: userData, error: userError } =
          await supabaseAdmin.auth.getUser(token);
        const userId = userData?.user?.id;
        if (userError || !userId) {
          return new Response("Unauthorized", { status: 401 });
        }

        const { data: roleRow } = await supabaseAdmin
          .from("user_roles")
          .select("role")
          .eq("user_id", userId)
          .eq("role", "admin")
          .maybeSingle();
        if (!roleRow) return new Response("Forbidden", { status: 403 });

        const {
          buildBackupArchive,
          startBackupRun,
          finishBackupRun,
        } = await import("@/lib/backup.server");

        const runId = await startBackupRun("manual_download");
        try {
          const result = await buildBackupArchive();
          await finishBackupRun(runId, {
            status: "success",
            tableCounts: result.tableCounts,
            storageFileCount: result.storageFileCount,
            totalBytes: result.totalBytes,
            errorMessage: result.warnings.length
              ? result.warnings.join(" | ")
              : null,
          });
          // Copy into a standalone ArrayBuffer so the body is sent as exact
          // binary bytes (no view/offset issues, no text encoding).
          const bytes = new Uint8Array(result.archive.byteLength);
          bytes.set(result.archive);
          return new Response(bytes.buffer, {
            headers: {
              "Content-Type": "application/zip",
              "Content-Length": String(bytes.byteLength),
              "Content-Disposition": `attachment; filename="${result.fileName}"`,
              "Content-Transfer-Encoding": "binary",
              "Cache-Control": "no-store",
              "X-Content-Type-Options": "nosniff",
            },
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          console.error("[backup] manual run failed:", message);
          await finishBackupRun(runId, {
            status: "failed",
            errorMessage: message,
          });
          return new Response(JSON.stringify({ ok: false, error: message }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
