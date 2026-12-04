// Server-only snapshot backup engine.
// Creates full point-in-time JSON snapshots of every business table, verifies
// them, previews and performs restores, applies retention and writes audit rows.
// Never import this from client components.

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { BACKUP_TABLES, BACKUP_VERSION, type BackupTableName } from "./backup-tables";
import type { Database, Json } from "@/integrations/supabase/types";

const PAGE_SIZE = 1000;

export type Snapshot = Partial<Record<BackupTableName, Json[]>>;
type BackupRow = Database["public"]["Tables"]["backups"]["Row"];
type BackupInsert = Database["public"]["Tables"][BackupTableName]["Insert"];
type BackupSummary = Pick<
  BackupRow,
  | "id"
  | "backup_type"
  | "status"
  | "version"
  | "record_counts"
  | "total_records"
  | "size_bytes"
  | "error_message"
  | "created_by_email"
  | "created_at"
>;

function toJson(value: unknown): Json {
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (value === undefined) return null;
  if (Array.isArray(value)) return value.map(toJson);
  if (typeof value === "object") {
    const result: { [key: string]: Json | undefined } = {};
    for (const [key, nestedValue] of Object.entries(value)) {
      if (nestedValue !== undefined) result[key] = toJson(nestedValue);
    }
    return result;
  }
  throw new Error("Backup data contains a value that cannot be serialized as JSON.");
}

function isJsonObject(
  value: Json | null | undefined,
): value is { [key: string]: Json | undefined } {
  return (
    value !== null && value !== undefined && typeof value === "object" && !Array.isArray(value)
  );
}

function isRecordCounts(value: Json | null): value is Record<string, number> {
  return isJsonObject(value) && Object.values(value).every((count) => typeof count === "number");
}

function toSnapshot(value: Json | null): Snapshot | null {
  if (!isJsonObject(value)) return null;
  const snapshot: Snapshot = {};
  for (const table of BACKUP_TABLES) {
    const rows = value[table];
    if (Array.isArray(rows)) snapshot[table] = rows;
  }
  return snapshot;
}

function toBackupInsertRows(rows: Json[]): BackupInsert[] {
  const records = rows.map((row) => {
    if (!isJsonObject(row)) {
      throw new Error("Backup contains a row that is not a JSON object.");
    }
    return row;
  });
  return records as BackupInsert[];
}

async function fetchAllRows(table: BackupTableName): Promise<Record<string, unknown>[]> {
  const all: Record<string, unknown>[] = [];
  let from = 0;
  for (;;) {
    const { data, error } = await supabaseAdmin
      .from(table)
      .select("*")
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    const page = data ?? [];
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
  details?: unknown;
}): Promise<void> {
  const { error } = await supabaseAdmin.from("audit_logs").insert({
    actor_id: entry.actorId ?? null,
    actor_email: entry.actorEmail ?? null,
    action: entry.action,
    entity: entry.entity ?? null,
    entity_id: entry.entityId ?? null,
    details: toJson(entry.details ?? {}),
  });
  if (error) console.error("[audit] failed:", error.message);
}

export async function getBackupSettings(): Promise<{
  auto_enabled: boolean;
  retention_count: number;
}> {
  const { data } = await supabaseAdmin
    .from("system_settings")
    .select("value")
    .eq("key", "backup")
    .maybeSingle();
  const value = isJsonObject(data?.value) ? data.value : {};
  return {
    auto_enabled: value["auto_enabled"] !== false,
    retention_count: Number(value["retention_count"] ?? 30) || 30,
  };
}

export async function saveBackupSettings(
  next: { auto_enabled: boolean; retention_count: number },
  actor: { id?: string | null },
): Promise<void> {
  const { error } = await supabaseAdmin.from("system_settings").upsert({
    key: "backup",
    value: next,
    updated_at: new Date().toISOString(),
    updated_by: actor.id ?? null,
  });
  if (error) throw new Error(error.message);
}

/** Keeps full snapshot data only for the newest N automatic backups. */
export async function applyRetention(retentionCount: number): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from("backups")
    .select("id")
    .eq("backup_type", "automatic")
    .not("snapshot", "is", null)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const ids = (data ?? []).map((row) => row.id);
  const stale = ids.slice(retentionCount);
  if (stale.length === 0) return 0;
  const { error: clearError } = await supabaseAdmin
    .from("backups")
    .update({ snapshot: null, size_bytes: 0 })
    .in("id", stale);
  if (clearError) throw new Error(clearError.message);
  return stale.length;
}

export async function createBackup(options: {
  type: "manual" | "automatic" | "pre-restore";
  actorId?: string | null;
  actorEmail?: string | null;
}): Promise<BackupSummary> {
  const snapshot: Snapshot = {};
  const recordCounts: Record<string, number> = {};
  try {
    for (const table of BACKUP_TABLES) {
      const rows = await fetchAllRows(table);
      snapshot[table] = rows.map(toJson);
      recordCounts[table] = rows.length;
    }
    const json = JSON.stringify(snapshot);
    const totalRecords = Object.values(recordCounts).reduce((a, b) => a + b, 0);

    const { data, error } = await supabaseAdmin
      .from("backups")
      .insert({
        backup_type: options.type,
        status: "success",
        version: BACKUP_VERSION,
        record_counts: recordCounts,
        total_records: totalRecords,
        snapshot: toJson(snapshot),
        size_bytes: new TextEncoder().encode(json).byteLength,
        created_by: options.actorId ?? null,
        created_by_email: options.actorEmail ?? null,
      })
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
      entityId: data.id,
      details: { type: options.type, total_records: totalRecords },
    });

    return data;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const { data } = await supabaseAdmin
      .from("backups")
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
      })
      .select(
        "id, backup_type, status, version, record_counts, total_records, size_bytes, error_message, created_by_email, created_at",
      )
      .maybeSingle();
    await writeAuditLog({
      actorId: options.actorId ?? null,
      actorEmail: options.actorEmail ?? null,
      action: "backup.failed",
      entity: "backups",
      entityId: data?.id ?? null,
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
    .from("backups")
    .select("*")
    .eq("id", backupId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return { snapshot: null, row: null };
  return { snapshot: toSnapshot(data.snapshot), row: data };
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
      message: "This backup no longer stores its data — only its history record was kept.",
      counts: isRecordCounts(row.record_counts) ? row.record_counts : {},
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

export type RestoreSummary =
  | { comparison: RestoreComparisonRow[] }
  | { restored: Record<string, number>; pre_restore_backup_id: string | null };

async function liveCount(table: BackupTableName): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from(table)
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
}): Promise<{ status: string; summary: RestoreSummary }> {
  const { backupId, mode } = options;

  const record = async (status: string, summary: Record<string, unknown>) => {
    await supabaseAdmin.from("restore_events").insert({
      backup_id: backupId,
      mode,
      status,
      summary: toJson(summary),
      performed_by: options.actorId ?? null,
      performed_by_email: options.actorEmail ?? null,
    });
    await writeAuditLog({
      actorId: options.actorId ?? null,
      actorEmail: options.actorEmail ?? null,
      action: `restore.${mode}`,
      entity: "backups",
      entityId: backupId,
      details: toJson({ status, ...summary }),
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
        const chunk = toBackupInsertRows(rows.slice(i, i + 500));
        const { error } = await supabaseAdmin.from(table).upsert(chunk);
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
