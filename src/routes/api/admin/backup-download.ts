import { createFileRoute } from "@tanstack/react-router";

// Admin-only download of a stored snapshot backup as a ZIP archive
// containing the JSON snapshot plus a small manifest.
export const Route = createFileRoute("/api/admin/backup-download")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const backupId = url.searchParams.get("id");
        if (!backupId) return new Response("Missing id", { status: 400 });

        const token = (request.headers.get("authorization") ?? "")
          .replace(/^Bearer\s+/i, "")
          .trim();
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

        const { loadSnapshot, writeAuditLog } = await import(
          "@/lib/backup-engine.server"
        );
        const { snapshot, row } = await loadSnapshot(backupId);
        if (!row) return new Response("Backup not found", { status: 404 });
        if (!snapshot) {
          return new Response("This backup no longer stores its data", {
            status: 410,
          });
        }

        const { zipSync, strToU8 } = await import("fflate");
        const created = new Date(row.created_at);
        const pad = (n: number) => String(n).padStart(2, "0");
        const stamp = `${created.getUTCFullYear()}-${pad(created.getUTCMonth() + 1)}-${pad(created.getUTCDate())}-${pad(created.getUTCHours())}${pad(created.getUTCMinutes())}`;
        const fileName = `backup-${stamp}.zip`;

        const manifest = {
          version: row.version,
          backup_id: row.id,
          backup_type: row.backup_type,
          created_at: row.created_at,
          created_by_email: row.created_by_email,
          total_records: row.total_records,
          record_counts: row.record_counts,
        };

        const archive = zipSync(
          {
            "snapshot.json": strToU8(JSON.stringify(snapshot, null, 2)),
            "manifest.json": strToU8(JSON.stringify(manifest, null, 2)),
          },
          { level: 6 },
        );

        await writeAuditLog({
          actorId: userId,
          actorEmail: userData?.user?.email ?? null,
          action: "backup.download",
          entity: "backups",
          entityId: backupId,
          details: { file_name: fileName },
        });

        const bytes = new Uint8Array(archive.byteLength);
        bytes.set(archive);
        return new Response(bytes.buffer, {
          headers: {
            "Content-Type": "application/zip",
            "Content-Length": String(bytes.byteLength),
            "Content-Disposition": `attachment; filename="${fileName}"`,
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
