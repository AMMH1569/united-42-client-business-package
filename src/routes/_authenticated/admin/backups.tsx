import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  createBackupNow,
  verifyBackupFn,
  restoreBackupFn,
  getBackupConfig,
  saveBackupConfig,
} from "@/lib/backups.functions";
import {
  ShieldCheck,
  Download,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  HardDrive,
  Eye,
  RotateCcw,
  DatabaseBackup,
  Save,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/backups")({
  head: () => ({
    meta: [
      { title: "Backups | Admin | UNITED 42" },
      {
        name: "description",
        content:
          "Create, download, verify and restore full snapshot backups of UNITED 42 orders, payments, customers, receipts and products.",
      },
    ],
  }),
  component: BackupsAdmin,
});

import type { Database } from "@/integrations/supabase/types";

type Backup = Pick<
  Database["public"]["Tables"]["backups"]["Row"],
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
type RestoreEvent = Pick<
  Database["public"]["Tables"]["restore_events"]["Row"],
  "id" | "backup_id" | "mode" | "status" | "summary" | "performed_by_email" | "created_at"
>;

function getErrorMessage(error: unknown): string | undefined {
  return error instanceof Error ? error.message : undefined;
}

function getRestoreError(summary: RestoreEvent["summary"]): string | null {
  if (typeof summary !== "object" || summary === null || Array.isArray(summary)) return null;
  const error = summary["error"];
  return typeof error === "string" ? error : null;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(value < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
}

function nextScheduledRun(): string {
  const now = new Date();
  const next = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + (now.getUTCHours() >= 2 ? 1 : 0),
      2,
      0,
      0,
    ),
  );
  return next.toLocaleString();
}

function BackupsAdmin() {
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    id: string;
    rows: { table: string; inBackup: number; live: number }[];
  } | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<Backup | null>(null);
  const [confirmText, setConfirmText] = useState("");

  const backupsQuery = useQuery({
    queryKey: ["backups"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("backups")
        .select(
          "id, backup_type, status, version, record_counts, total_records, size_bytes, error_message, created_by_email, created_at",
        )
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });

  const restoreQuery = useQuery({
    queryKey: ["restore-events"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("restore_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data ?? [];
    },
  });

  const configQuery = useQuery({
    queryKey: ["backup-config"],
    queryFn: () => getBackupConfig(),
  });

  const [retention, setRetention] = useState<string>("");
  const [autoEnabled, setAutoEnabled] = useState<boolean | null>(null);
  const config = configQuery.data;
  const retentionValue = retention !== "" ? retention : String(config?.retention_count ?? 30);
  const autoValue = autoEnabled ?? config?.auto_enabled ?? true;

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ["backups"] });
    queryClient.invalidateQueries({ queryKey: ["restore-events"] });
  };

  const handleCreate = async () => {
    setCreating(true);
    try {
      const res = await createBackupNow();
      toast.success(`Backup saved — ${res.totalRecords} records`);
      refreshAll();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err) ?? "Backup failed");
      refreshAll();
    } finally {
      setCreating(false);
    }
  };

  const handleDownload = async (backup: Backup) => {
    setBusyId(backup.id);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error("Your session expired. Please sign in again.");
      const res = await fetch(`/api/admin/backup-download?id=${backup.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error((await res.text()) || "Download failed");
      const buffer = await res.arrayBuffer();
      const blob = new Blob([buffer], { type: "application/zip" });
      const disposition = res.headers.get("content-disposition") ?? "";
      const match = disposition.match(/filename="([^"]+)"/);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = match?.[1] ?? "backup.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Backup downloaded");
    } catch (err: unknown) {
      toast.error(getErrorMessage(err) ?? "Download failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleVerify = async (backup: Backup) => {
    setBusyId(backup.id);
    try {
      const res = await verifyBackupFn({ data: { backupId: backup.id } });
      if (res.valid) toast.success(res.message);
      else toast.error(res.message);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err) ?? "Verification failed");
    } finally {
      setBusyId(null);
    }
  };

  const handlePreview = async (backup: Backup) => {
    setBusyId(backup.id);
    try {
      const res: unknown = await restoreBackupFn({
        data: { backupId: backup.id, mode: "preview" },
      });
      const summary =
        typeof res === "object" && res !== null && "summary" in res ? res.summary : null;
      const comparison =
        typeof summary === "object" &&
        summary !== null &&
        "comparison" in summary &&
        Array.isArray(summary.comparison)
          ? summary.comparison.filter(
              (row: unknown): row is { table: string; inBackup: number; live: number } =>
                typeof row === "object" &&
                row !== null &&
                "table" in row &&
                typeof row.table === "string" &&
                "inBackup" in row &&
                typeof row.inBackup === "number" &&
                "live" in row &&
                typeof row.live === "number",
            )
          : [];
      setPreview({ id: backup.id, rows: comparison });
      refreshAll();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err) ?? "Preview failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async () => {
    if (!restoreTarget) return;
    setBusyId(restoreTarget.id);
    try {
      await restoreBackupFn({
        data: { backupId: restoreTarget.id, mode: "full" },
      });
      toast.success("Restore complete — a pre-restore backup was saved first");
      setRestoreTarget(null);
      setConfirmText("");
      refreshAll();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err) ?? "Restore failed");
      refreshAll();
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveConfig = async () => {
    try {
      await saveBackupConfig({
        data: {
          auto_enabled: autoValue,
          retention_count: Math.max(1, Number(retentionValue) || 30),
        },
      });
      toast.success("Backup settings saved");
      queryClient.invalidateQueries({ queryKey: ["backup-config"] });
      refreshAll();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err) ?? "Could not save settings");
    }
  };

  const backups = backupsQuery.data ?? [];
  const last = backups.find((b) => b.status === "success") ?? backups[0];

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Backups</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete point-in-time copies of every business table — orders, payments, customers,
            receipts, products and more.
          </p>
        </div>
        <Button onClick={handleCreate} disabled={creating}>
          {creating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <DatabaseBackup className="mr-2 h-4 w-4" />
          )}
          {creating ? "Creating backup…" : "Create backup now"}
        </Button>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" /> Last backup
          </div>
          <p className="mt-2 text-lg font-medium">
            {last ? new Date(last.created_at).toLocaleString() : "No backup yet"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="h-4 w-4" /> Next automatic backup
          </div>
          <p className="mt-2 text-lg font-medium">
            {autoValue ? nextScheduledRun() : "Automatic backups are off"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <HardDrive className="h-4 w-4" /> Latest size
          </div>
          <p className="mt-2 text-lg font-medium">{last ? formatBytes(last.size_bytes) : "—"}</p>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-4">
        <h2 className="text-lg font-medium">Backup settings</h2>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex items-center gap-3">
            <Switch
              id="auto-backup"
              checked={autoValue}
              onCheckedChange={(v) => setAutoEnabled(v)}
            />
            <Label htmlFor="auto-backup">Daily automatic backups (2 AM UTC)</Label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="retention">Keep newest automatic snapshots</Label>
            <Input
              id="retention"
              type="number"
              min={1}
              className="w-40"
              value={retentionValue}
              onChange={(e) => setRetention(e.target.value)}
            />
          </div>
          <Button variant="secondary" onClick={handleSaveConfig}>
            <Save className="mr-2 h-4 w-4" /> Save settings
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Older automatic backups keep their history entry, but their stored data is cleared to keep
          the database small.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Backup history</h2>
        {backupsQuery.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading backups…</p>
        ) : backupsQuery.error ? (
          <p className="text-sm text-destructive">
            Could not load backups. Please refresh the page.
          </p>
        ) : backups.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No backups yet — create your first one above.
          </p>
        ) : (
          <div className="divide-y divide-border rounded-lg border border-border bg-card">
            {backups.map((b) => (
              <div
                key={b.id}
                className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {b.status === "success" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                    )}
                    <span className="text-sm font-medium">
                      {new Date(b.created_at).toLocaleString()}
                    </span>
                    <Badge variant="outline" className="capitalize">
                      {b.backup_type.replace("-", " ")}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {b.total_records} records · {formatBytes(b.size_bytes)} ·{" "}
                    {b.created_by_email ?? "system"}
                  </p>
                  {b.error_message && <p className="text-xs text-destructive">{b.error_message}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === b.id || b.status !== "success"}
                    onClick={() => handleDownload(b)}
                  >
                    <Download className="mr-1 h-3.5 w-3.5" /> Download
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === b.id}
                    onClick={() => handleVerify(b)}
                  >
                    <ShieldCheck className="mr-1 h-3.5 w-3.5" /> Verify
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === b.id || b.status !== "success"}
                    onClick={() => handlePreview(b)}
                  >
                    <Eye className="mr-1 h-3.5 w-3.5" /> Preview
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={busyId === b.id || b.status !== "success"}
                    onClick={() => {
                      setRestoreTarget(b);
                      setConfirmText("");
                    }}
                  >
                    <RotateCcw className="mr-1 h-3.5 w-3.5" /> Restore
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Restore history</h2>
        {(restoreQuery.data ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">No restores have been run.</p>
        ) : (
          <div className="divide-y divide-border rounded-lg border border-border bg-card">
            {(restoreQuery.data ?? []).map((r) => (
              <div key={r.id} className="flex flex-col gap-1 p-4">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-medium">{new Date(r.created_at).toLocaleString()}</span>
                  <Badge variant="outline" className="capitalize">
                    {r.mode}
                  </Badge>
                  <span
                    className={
                      r.status === "success"
                        ? "text-emerald-500 text-xs"
                        : "text-destructive text-xs"
                    }
                  >
                    {r.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {r.performed_by_email ?? "system"}
                  {getRestoreError(r.summary) ? ` · ${getRestoreError(r.summary)}` : ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Restore preview</DialogTitle>
            <DialogDescription>
              Comparison only — nothing in your live data has been changed.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1 text-sm">
            <div className="grid grid-cols-3 gap-2 border-b border-border pb-1 text-xs uppercase text-muted-foreground">
              <span>Table</span>
              <span className="text-right">In backup</span>
              <span className="text-right">Live now</span>
            </div>
            {(preview?.rows ?? []).map((row) => (
              <div key={row.table} className="grid grid-cols-3 gap-2">
                <span className="truncate">{row.table}</span>
                <span className="text-right">{row.inBackup}</span>
                <span className="text-right">{row.live < 0 ? "—" : row.live}</span>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!restoreTarget} onOpenChange={(o) => !o && setRestoreTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restore this backup?</DialogTitle>
            <DialogDescription>
              A safety copy of your current data is saved first. Then the rows from{" "}
              {restoreTarget ? new Date(restoreTarget.created_at).toLocaleString() : ""} are written
              back. Type RESTORE to confirm.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="RESTORE"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRestoreTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={confirmText !== "RESTORE" || busyId === restoreTarget?.id}
              onClick={handleRestore}
            >
              {busyId === restoreTarget?.id ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Restore now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
