// Server-only snapshot backup engine.
// Creates full point-in-time JSON snapshots of every business table, verifies
// them, previews and performs restores, applies retention and writes audit rows.
// Never import this from client components.

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { BACKUP_TABLES, BACKUP_VERSION } from "./backup-tables";

const PAGE_SIZE = 1000;

export type Snapshot = Record<string, Record<string, unknown>[]>;

export type BackupRow = {
  id: string;
  backup_type: string;
  status: string;
  version: string;
  record_counts: Record<string, number>;
  total_records: number;
  size_bytes: number;
  error_message: string | null;
  created_by_email: string | null;
  created_at: string;
  snapshot?: Snapshot | null;
};

async function fetchAllRows(table: string): Promise<Record<string, unknown>[]> {
  const all: Record<string, unknown>[] = [];
  let from = 0;
  for (;;) {
    const { data, error } = await supabaseAdmin
      .from(table as any)
      .select("*")
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    const page = (data ?? []) as unknown as Record<string, unknown>[];
    all.push(...page);
    if (page.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }
  return all;
}

export async function writeAuditLog(entry: {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entity?: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
}): Promise<void> {
  const { error } = await supabaseAdmin.from("audit_logs" as any).insert({
    actor_id: entry.actorId ?? null,
    actor_email: entry.actorEmail ?? null,
    action: entry.action,
    entity: entry.entity ?? null,
    entity_id: entry.entityId ?? null,
    details: entry.details ?? {},
  } as any);
  if (error) console.error("[audit] failed:", error.message);
}

export async function getBackupSettings(): Promise<{
  auto_enabled: boolean;
  retention_count: number;
}> {
  const { data } = await supabaseAdmin
    .from("system_settings" as any)
    .select("value")
    .eq("key", "backup")
    .maybeSingle();
  const value = ((data as any)?.value ?? {}) as Record<string, unknown>;
  return {
    auto_enabled: value["auto_enabled"] !== false,
    retention_count: Number(value["retention_count"] ?? 30) || 30,
  };
}

export async function saveBackupSettings(
  next: { auto_enabled: boolean; retention_count: number },
  actor: { id?: string | null },
): Promise<void> {
  const { error } = await supabaseAdmin.from("system_settings" as any).upsert({
    key: "backup",
    value: next,
    updated_at: new Date().toISOString(),
    updated_by: actor.id ?? null,
  } as any);
  if (error) throw new Error(error.message);
}

/** Keeps full snapshot data only for the newest N automatic backups. */
export async function applyRetention(retentionCount: number): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from("backups" as any)
    .select("id")
    .eq("backup_type", "automatic")
    .not("snapshot", "is", null)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const ids = ((data ?? []) as any[]).map((r) => r.id as string);
  const stale = ids.slice(retentionCount);
  if (stale.length === 0) return 0;
  const { error: clearError } = await supabaseAdmin
    .from("backups" as any)
    .update({ snapshot: null, size_bytes: 0 } as any)
    .in("id", stale);
  if (clearError) throw new Error(clearError.message);
  return stale.length;
}

export async function createBackup(options: {
  type: "manual" | "automatic" | "pre-restore";
  actorId?: string | null;
  actorEmail?: string | null;
}): Promise<BackupRow> {
  const snapshot: Snapshot = {};
  const recordCounts: Record<string, number> = {};
  try {
    for (const table of BACKUP_TABLES) {
      const rows = await fetchAllRows(table);
      snapshot[table] = rows;
      recordCounts[table] = rows.length;
    }
    const json = JSON.stringify(snapshot);
    const totalRecords = Object.values(recordCounts).reduce((a, b) => a + b, 0);

    const { data, error } = await supabaseAdmin
      .from("backups" as any)
      .insert({
        backup_type: options.type,
        status: "success",
        version: BACKUP_VERSION,
        record_counts: recordCounts,
        total_records: totalRecords,
        snapshot,
        size_bytes: new TextEncoder().encode(json).byteLength,
        created_by: options.actorId ?? null,
        created_by_email: options.actorEmail ?? null,
      } as any)
      .select(
        "id, backup_type, status, version, record_counts, total_records, size_bytes, error_message, created_by_email, created_at",
      )
      .single();
    if (error) throw new Error(error.message);

    await writeAuditLog({
      actorId: options.actorId ?? null,
      actorEmail: options.actorEmail ?? null,
      action: "backup.create",
      entity: "backups",
      entityId: (data as any).id,
      details: { type: options.type, total_records: totalRecords },
    });

    return data as unknown as BackupRow;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const { data } = await supabaseAdmin
      .from("backups" as any)
      .insert({
        backup_type: options.type,
        status: "failed",
        version: BACKUP_VERSION,
        record_counts: recordCounts,
        total_records: 0,
        snapshot: null,
        size_bytes: 0,
        error_message: message,
        created_by: options.actorId ?? null,
        created_by_email: options.actorEmail ?? null,
      } as any)
      .select(
        "id, backup_type, status, version, record_counts, total_records, size_bytes, error_message, created_by_email, created_at",
      )
      .maybeSingle();
    await writeAuditLog({
      actorId: options.actorId ?? null,
      actorEmail: options.actorEmail ?? null,
      action: "backup.failed",
      entity: "backups",
      entityId: (data as any)?.id ?? null,
      details: { type: options.type, error: message },
    });
    throw new Error(message);
  }
}

export async function loadSnapshot(backupId: string): Promise<{
  snapshot: Snapshot | null;
  row: BackupRow | null;
}> {
  const { data, error } = await supabaseAdmin
    .from("backups" as any)
    .select("*")
    .eq("id", backupId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return { snapshot: null, row: null };
  const row = data as any;
  return { snapshot: (row.snapshot ?? null) as Snapshot | null, row };
}

export async function verifyBackup(backupId: string): Promise<{
  valid: boolean;
  message: string;
  counts: Record<string, number>;
}> {
  const { snapshot, row } = await loadSnapshot(backupId);
  if (!row) return { valid: false, message: "Backup not found.", counts: {} };
  if (!snapshot) {
    return {
      valid: false,
      message:
        "This backup no longer stores its data — only its history record was kept.",
      counts: (row.record_counts ?? {}) as Record<string, number>,
    };
  }
  const counts: Record<string, number> = {};
  const problems: string[] = [];
  for (const table of BACKUP_TABLES) {
    const rows = snapshot[table];
    if (!Array.isArray(rows)) {
      problems.push(table);
      counts[table] = 0;
    } else {
      counts[table] = rows.length;
    }
  }
  return problems.length
    ? {
        valid: false,
        message: `Missing data for: ${problems.join(", ")}`,
        counts,
      }
    : {
        valid: true,
        message: `Snapshot is readable — ${Object.values(counts).reduce((a, b) => a + b, 0)} records across ${BACKUP_TABLES.length} tables.`,
        counts,
      };
}

export type RestoreComparisonRow = {
  table: string;
  inBackup: number;
  live: number;
};

async function liveCount(table: string): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from(table as any)
    .select("*", { count: "exact", head: true });
  if (error) return -1;
  return count ?? 0;
}

/** Read-only comparison; never modifies live data. */
export async function previewRestore(backupId: string): Promise<{
  rows: RestoreComparisonRow[];
}> {
  const { snapshot, row } = await loadSnapshot(backupId);
  if (!row) throw new Error("Backup not found.");
  if (!snapshot) throw new Error("This backup no longer stores its data.");
  const rows: RestoreComparisonRow[] = [];
  for (const table of BACKUP_TABLES) {
    rows.push({
      table,
      inBackup: (snapshot[table] ?? []).length,
      live: await liveCount(table),
    });
  }
  return { rows };
}

export async function runRestore(options: {
  backupId: string;
  mode: "preview" | "full";
  actorId?: string | null;
  actorEmail?: string | null;
}): Promise<{
  status: string;
  summary: Record<string, unknown>;
}> {
  const { backupId, mode } = options;

  const record = async (status: string, summary: Record<string, unknown>) => {
    await supabaseAdmin.from("restore_events" as any).insert({
      backup_id: backupId,
      mode,
      status,
      summary,
      performed_by: options.actorId ?? null,
      performed_by_email: options.actorEmail ?? null,
    } as any);
    await writeAuditLog({
      actorId: options.actorId ?? null,
      actorEmail: options.actorEmail ?? null,
      action: `restore.${mode}`,
      entity: "backups",
      entityId: backupId,
      details: { status, ...summary },
    });
  };

  if (mode === "preview") {
    try {
      const { rows } = await previewRestore(backupId);
      await record("success", { comparison: rows });
      return { status: "success", summary: { comparison: rows } };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await record("failed", { error: message });
      throw new Error(message);
    }
  }

  // Full restore — safety backup first.
  let preRestoreId: string | null = null;
  try {
    const pre = await createBackup({
      type: "pre-restore",
      actorId: options.actorId ?? null,
      actorEmail: options.actorEmail ?? null,
    });
    preRestoreId = pre.id;
  } catch (err) {
    const message = `Safety backup failed, restore aborted: ${err instanceof Error ? err.message : String(err)}`;
    await record("failed", { error: message });
    throw new Error(message);
  }

  const { snapshot } = await loadSnapshot(backupId);
  if (!snapshot) {
    const message = "This backup no longer stores its data.";
    await record("failed", { error: message, pre_restore_backup_id: preRestoreId });
    throw new Error(message);
  }

  const restored: Record<string, number> = {};
  try {
    for (const table of BACKUP_TABLES) {
      const rows = snapshot[table] ?? [];
      if (rows.length === 0) {
        restored[table] = 0;
        continue;
      }
      for (let i = 0; i < rows.length; i += 500) {
        const chunk = rows.slice(i, i + 500);
        const { error } = await supabaseAdmin
          .from(table as any)
          .upsert(chunk as any);
        if (error) throw new Error(`${table}: ${error.message}`);
      }
      restored[table] = rows.length;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await record("failed", {
      error: message,
      restored,
      pre_restore_backup_id: preRestoreId,
    });
    throw new Error(
      `${message} — restore aborted. A pre-restore backup of the current state was saved first.`,
    );
  }

  const summary = { restored, pre_restore_backup_id: preRestoreId };
  await record("success", summary);
  return { status: "success", summary };
}
