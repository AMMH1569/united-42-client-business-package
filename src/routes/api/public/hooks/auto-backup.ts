import { createFileRoute } from "@tanstack/react-router";

// Daily automatic snapshot backup, called by the database scheduler.
// Protected by a shared secret header because /api/public/* bypasses site auth.
export const Route = createFileRoute("/api/public/hooks/auto-backup")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const provided = request.headers.get("x-cron-secret");
        if (!provided) return new Response("Unauthorized", { status: 401 });

        const envSecret = process.env["LOVABLE_CRON_SECRET"];
        let allowed = !!envSecret && provided === envSecret;
        if (!allowed) {
          const { supabaseAdmin } = await import(
            "@/integrations/supabase/client.server"
          );
          const { data } = await supabaseAdmin
            .from("job_secrets" as any)
            .select("secret")
            .eq("key", "auto-backup")
            .maybeSingle();
          allowed = !!(data as any)?.secret && (data as any).secret === provided;
        }
        if (!allowed) return new Response("Unauthorized", { status: 401 });

        const {
          createBackup,
          getBackupSettings,
          applyRetention,
        } = await import("@/lib/backup-engine.server");

        const settings = await getBackupSettings();
        if (!settings.auto_enabled) {
          return new Response(
            JSON.stringify({ ok: true, skipped: "automatic backups disabled" }),
            { headers: { "Content-Type": "application/json" } },
          );
        }

        try {
          const backup = await createBackup({
            type: "automatic",
            actorEmail: "scheduled-job",
          });
          const cleared = await applyRetention(settings.retention_count);
          return new Response(
            JSON.stringify({
              ok: true,
              backupId: backup.id,
              totalRecords: backup.total_records,
              snapshotsCleared: cleared,
            }),
            { headers: { "Content-Type": "application/json" } },
          );
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          console.error("[auto-backup] failed:", message);
          const { sendBackupFailureAlert } = await import(
            "@/lib/backup.server"
          );
          await sendBackupFailureAlert(message);
          return new Response(JSON.stringify({ ok: false, error: message }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
