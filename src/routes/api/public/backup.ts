import { createFileRoute } from "@tanstack/react-router";

// Scheduled backup endpoint. Called by the database scheduler (pg_cron).
// Protected by a shared secret header — the caller must be verified here
// because /api/public/* bypasses site auth.
export const Route = createFileRoute("/api/public/backup")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["LOVABLE_CRON_SECRET"];
        const provided =
          request.headers.get("x-cron-secret") ??
          request.headers.get("x-backup-secret");

        if (!secret || !provided || provided !== secret) {
          return new Response("Unauthorized", { status: 401 });
        }

        const [
          { buildBackupArchive, startBackupRun, finishBackupRun, sendBackupFailureAlert },
          { isDriveConfigured, uploadBackupToDrive },
        ] = await Promise.all([
          import("@/lib/backup.server"),
          import("@/lib/backup-drive.server"),
        ]);

        const driveReady = isDriveConfigured();
        const runId = await startBackupRun(
          driveReady ? "google_drive" : "not_configured",
        );

        if (!driveReady) {
          const message =
            "Google Drive is not linked to this project, so the backup could not be uploaded.";
          await finishBackupRun(runId, { status: "failed", errorMessage: message });
          await sendBackupFailureAlert(message);
          return new Response(JSON.stringify({ ok: false, error: message }), {
            status: 503,
            headers: { "Content-Type": "application/json" },
          });
        }

        try {
          const result = await buildBackupArchive();
          const { fileId } = await uploadBackupToDrive(
            result.fileName,
            result.archive,
          );
          await finishBackupRun(runId, {
            status: "success",
            tableCounts: result.tableCounts,
            storageFileCount: result.storageFileCount,
            totalBytes: result.totalBytes,
            errorMessage: result.warnings.length
              ? result.warnings.join(" | ")
              : null,
          });
          return new Response(
            JSON.stringify({ ok: true, fileId, fileName: result.fileName }),
            { headers: { "Content-Type": "application/json" } },
          );
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          console.error("[backup] scheduled run failed:", message);
          await finishBackupRun(runId, { status: "failed", errorMessage: message });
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
