// Server-only backup engine for UNITED 42.
// Exports business-critical tables as CSV + a combined JSON snapshot, plus the
// payment-proofs storage files, into a single ZIP archive.
// Never import this from client components.

import { zipSync, strToU8 } from "fflate";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const BACKUP_TABLES = [
  "orders",
  "order_items",
  "payments",
  "profiles",
  "receipts",
  "receipt_items",
  "order_receipts",
  "products",
  "inventory_transactions",
] as const;

export type BackupTable = (typeof BACKUP_TABLES)[number];

const PAGE_SIZE = 1000;
const MAX_PROOF_FILES = 500;

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return "";
  const raw =
    typeof value === "object" ? JSON.stringify(value) : String(value);
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function rowsToCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Array.from(
    rows.reduce<Set<string>>((set, row) => {
      Object.keys(row).forEach((key) => set.add(key));
      return set;
    }, new Set<string>()),
  );
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => csvEscape(row[h])).join(","));
  }
  return lines.join("\r\n");
}

async function fetchAllRows(table: string): Promise<Record<string, unknown>[]> {
  const all: Record<string, unknown>[] = [];
  let from = 0;
  // Paginate so large tables are exported completely.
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

async function listStorageFiles(
  bucket: string,
  prefix = "",
): Promise<string[]> {
  const paths: string[] = [];
  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .list(prefix, { limit: 1000, sortBy: { column: "name", order: "asc" } });
  if (error) throw new Error(`storage ${bucket}: ${error.message}`);
  for (const entry of data ?? []) {
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    // Supabase returns folders as entries without an id / metadata.
    if (!entry.id) {
      paths.push(...(await listStorageFiles(bucket, path)));
    } else {
      paths.push(path);
    }
  }
  return paths;
}

export type BackupResult = {
  archive: Uint8Array;
  fileName: string;
  tableCounts: Record<string, number>;
  storageFileCount: number;
  totalBytes: number;
  warnings: string[];
};

/**
 * Builds the complete backup archive. Read-only: it never mutates live data.
 */
export async function buildBackupArchive(options?: {
  includeStorage?: boolean;
}): Promise<BackupResult> {
  const includeStorage = options?.includeStorage !== false;
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const warnings: string[] = [];
  const files: Record<string, Uint8Array> = {};
  const tableCounts: Record<string, number> = {};
  const snapshot: Record<string, unknown[]> = {};

  // --- 1. Database tables (CSV per table + combined JSON snapshot) ---
  for (const table of BACKUP_TABLES) {
    try {
      const rows = await fetchAllRows(table);
      tableCounts[table] = rows.length;
      snapshot[table] = rows;
      files[`database/${table}.csv`] = strToU8(rowsToCsv(rows));
    } catch (err) {
      tableCounts[table] = -1;
      warnings.push(
        `Table ${table} failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  files["database/snapshot.json"] = strToU8(JSON.stringify(snapshot, null, 2));

  // --- 2. Storage files (payment proofs) — separate from the DB export ---
  let storageFileCount = 0;
  if (includeStorage) {
    try {
      const paths = await listStorageFiles("payment-proofs");
      for (const path of paths.slice(0, MAX_PROOF_FILES)) {
        const { data, error } = await supabaseAdmin.storage
          .from("payment-proofs")
          .download(path);
        if (error || !data) {
          warnings.push(`Proof ${path}: ${error?.message ?? "download failed"}`);
          continue;
        }
        files[`payment-proofs/${path}`] = new Uint8Array(
          await data.arrayBuffer(),
        );
        storageFileCount += 1;
      }
      if (paths.length > MAX_PROOF_FILES) {
        warnings.push(
          `Only the first ${MAX_PROOF_FILES} of ${paths.length} payment proofs were included.`,
        );
      }
    } catch (err) {
      warnings.push(
        `Payment proofs failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  files["README.txt"] = strToU8(
    [
      "UNITED 42 backup archive",
      `Created: ${new Date().toISOString()}`,
      "",
      "database/   One CSV per table plus snapshot.json (all tables combined).",
      "payment-proofs/  Original payment proof files from storage.",
      "",
      "To restore: re-import the relevant CSV rows into the database and",
      "re-upload the payment-proofs files into the storage bucket.",
      "",
      warnings.length ? `Warnings:\n- ${warnings.join("\n- ")}` : "No warnings.",
    ].join("\n"),
  );

  const archive = zipSync(files, { level: 6 });

  return {
    archive,
    fileName: `united42-backup-${stamp}.zip`,
    tableCounts,
    storageFileCount,
    totalBytes: archive.byteLength,
    warnings,
  };
}

export async function startBackupRun(destination: string): Promise<string | null> {
  const { data, error } = await supabaseAdmin
    .from("backup_runs" as any)
    .insert({ status: "running", destination })
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("[backup] failed to record run start:", error.message);
    return null;
  }
  return (data as any)?.id ?? null;
}

export async function finishBackupRun(
  runId: string | null,
  fields: {
    status: "success" | "failed";
    tableCounts?: Record<string, number>;
    storageFileCount?: number;
    totalBytes?: number;
    errorMessage?: string | null;
  },
): Promise<void> {
  if (!runId) return;
  const { error } = await supabaseAdmin
    .from("backup_runs" as any)
    .update({
      status: fields.status,
      finished_at: new Date().toISOString(),
      table_counts: fields.tableCounts ?? {},
      storage_file_count: fields.storageFileCount ?? 0,
      total_bytes: fields.totalBytes ?? 0,
      error_message: fields.errorMessage ?? null,
    })
    .eq("id", runId);
  if (error) console.error("[backup] failed to record run finish:", error.message);
}

const ALERT_EMAIL = "united424242@gmail.com";

export async function sendBackupFailureAlert(message: string): Promise<void> {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: "UNITED 42 <orders@united42.shop>",
        to: [ALERT_EMAIL],
        subject: "UNITED 42 backup failed",
        html: `<p>The scheduled UNITED 42 backup did not complete.</p><pre>${message.replace(/</g, "&lt;")}</pre><p>The next scheduled run will retry automatically. Live data was not modified.</p>`,
      }),
    });
  } catch (err) {
    console.error("[backup] failed to send alert email:", err);
  }
}
