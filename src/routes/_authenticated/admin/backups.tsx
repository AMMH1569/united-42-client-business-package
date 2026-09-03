import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  ShieldCheck,
  Download,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  HardDrive,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/backups")({
  head: () => ({
    meta: [
      { title: "Backups | Admin | UNITED 42" },
      {
        name: "description",
        content:
          "Download and monitor independent backups of UNITED 42 orders, payments, customers, receipts and payment proofs.",
      },
    ],
  }),
  component: BackupsAdmin,
});

type BackupRun = {
  id: string;
  started_at: string;
  finished_at: string | null;
  status: string;
  destination: string;
  table_counts: Record<string, number> | null;
  storage_file_count: number;
  total_bytes: number;
  error_message: string | null;
};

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

function BackupsAdmin() {
  const [running, setRunning] = useState(false);

  const { data: runs = [], refetch } = useQuery({
    queryKey: ["backup-runs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("backup_runs" as any)
        .select("*")
        .order("started_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []) as unknown as BackupRun[];
    },
  });

  const handleDownload = async () => {
    setRunning(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error("Your session expired. Please sign in again.");

      const res = await fetch("/api/admin/backup", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Backup failed (${res.status})`);
      }

      const buffer = await res.arrayBuffer();
      // A valid ZIP always starts with "PK\x03\x04".
      const head = new Uint8Array(buffer.slice(0, 4));
      if (
        head[0] !== 0x50 ||
        head[1] !== 0x4b ||
        head[2] !== 0x03 ||
        head[3] !== 0x04
      ) {
        throw new Error(
          "The server did not return a valid ZIP archive. Please try again.",
        );
      }
      const blob = new Blob([buffer], { type: "application/zip" });
      const disposition = res.headers.get("content-disposition") ?? "";
      const match = disposition.match(/filename="([^"]+)"/);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = match?.[1] ?? "united42-backup.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Backup archive downloaded");
      refetch();
    } catch (err: any) {
      toast.error(err?.message ?? "Backup failed");
    } finally {
      setRunning(false);
    }
  };

  const lastRun = runs[0];

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Backups</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Independent copies of orders, order items, payments, customers,
            receipts, products, inventory and payment-proof files.
          </p>
        </div>
        <Button onClick={handleDownload} disabled={running}>
          {running ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          {running ? "Preparing archive…" : "Download backup now"}
        </Button>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" /> Last backup
          </div>
          <p className="mt-2 text-lg font-medium">
            {lastRun
              ? new Date(lastRun.started_at).toLocaleString()
              : "No backup yet"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="h-4 w-4" /> Status
          </div>
          <p className="mt-2 text-lg font-medium capitalize">
            {lastRun?.status ?? "—"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <HardDrive className="h-4 w-4" /> Archive size
          </div>
          <p className="mt-2 text-lg font-medium">
            {lastRun ? formatBytes(lastRun.total_bytes) : "—"}
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Backup history</h2>
        {runs.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No backup runs recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-border rounded-lg border border-border bg-card">
            {runs.map((run) => (
              <div key={run.id} className="flex flex-col gap-1 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  {run.status === "success" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : run.status === "failed" ? (
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                  ) : (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  <span className="text-sm font-medium">
                    {new Date(run.started_at).toLocaleString()}
                  </span>
                  <span className="text-xs uppercase tracking-wide text-muted-foreground">
                    {run.destination.replace(/_/g, " ")}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {Object.entries(run.table_counts ?? {})
                    .map(([table, count]) => `${table}: ${count}`)
                    .join(" · ") || "No table counts recorded"}
                  {run.storage_file_count
                    ? ` · payment proofs: ${run.storage_file_count}`
                    : ""}
                  {run.total_bytes ? ` · ${formatBytes(run.total_bytes)}` : ""}
                </p>
                {run.error_message && (
                  <p className="text-xs text-destructive">{run.error_message}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Restoring data</p>
        <p className="mt-1">
          Each archive contains one CSV per table plus a combined
          snapshot.json, and the original payment-proof files in a separate
          folder. To restore, re-import the affected CSV rows into the database
          and re-upload the payment-proof files to storage.
        </p>
      </section>
    </div>
  );
}
