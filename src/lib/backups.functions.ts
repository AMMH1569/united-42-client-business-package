import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";

function actorFrom(context: any) {
  return {
    actorId: context.userId as string | null,
    actorEmail: (context.claims?.email as string | undefined) ?? null,
  };
}

export const createBackupNow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { createBackup, getBackupSettings, applyRetention } = await import(
      "./backup-engine.server"
    );
    const backup = await createBackup({ type: "manual", ...actorFrom(context) });
    const settings = await getBackupSettings();
    await applyRetention(settings.retention_count);
    return { id: backup.id, totalRecords: backup.total_records };
  });

export const verifyBackupFn = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ backupId: z.string().uuid() }).parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data }) => {
    const { verifyBackup } = await import("./backup-engine.server");
    return verifyBackup(data.backupId);
  });

export const restoreBackupFn = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        backupId: z.string().uuid(),
        mode: z.enum(["preview", "full"]),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { runRestore } = await import("./backup-engine.server");
    return runRestore({
      backupId: data.backupId,
      mode: data.mode,
      ...actorFrom(context),
    });
  });

export const getBackupConfig = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async () => {
    const { getBackupSettings } = await import("./backup-engine.server");
    return getBackupSettings();
  });

export const saveBackupConfig = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        auto_enabled: z.boolean(),
        retention_count: z.number().int().min(1).max(365),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { saveBackupSettings, applyRetention } = await import(
      "./backup-engine.server"
    );
    await saveBackupSettings(data, { id: context.userId });
    await applyRetention(data.retention_count);
    return { success: true };
  });
