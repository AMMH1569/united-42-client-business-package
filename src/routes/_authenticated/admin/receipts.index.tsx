import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  getStandaloneReceipts,
  deleteStandaloneReceipt,
  duplicateStandaloneReceipt,
} from "@/lib/receipts.functions";
import { standaloneReceiptToDoc } from "@/lib/receipt-mapper";
import { generateReceiptPdf } from "@/lib/receipt-pdf";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Plus,
  Search,
  MoreHorizontal,
  FileText,
  Copy,
  Trash2,
  Download,
  Printer,
  Eye,
  Receipt,
} from "lucide-react";
import { toast } from "sonner";
import { formatReceiptMoney, formatReceiptDate } from "@/lib/receipt-doc";
import type { Database } from "@/integrations/supabase/types";

type ReceiptRow = Database["public"]["Tables"]["receipts"]["Row"];
type ReceiptItemRow = Database["public"]["Tables"]["receipt_items"]["Row"];
type StandaloneReceipt = ReceiptRow & { receipt_items: ReceiptItemRow[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStandaloneReceipt(value: unknown): value is StandaloneReceipt {
  if (!isRecord(value)) return false;
  const items: unknown = value["receipt_items"];
  return (
    typeof value["id"] === "string" &&
    typeof value["receipt_number"] === "string" &&
    typeof value["customer_name"] === "string" &&
    typeof value["business_name"] === "string" &&
    typeof value["created_at"] === "string" &&
    typeof value["receipt_date"] === "string" &&
    typeof value["currency"] === "string" &&
    typeof value["payment_method"] === "string" &&
    typeof value["payment_status"] === "string" &&
    typeof value["total_amount"] === "number" &&
    Array.isArray(items) &&
    items.every(
      (item: unknown) =>
        isRecord(item) &&
        typeof item["id"] === "string" &&
        typeof item["receipt_id"] === "string" &&
        typeof item["description"] === "string" &&
        typeof item["quantity"] === "number" &&
        typeof item["unit_price"] === "number" &&
        typeof item["amount"] === "number",
    )
  );
}

export const Route = createFileRoute("/_authenticated/admin/receipts/")({
  component: ReceiptsPage,
});

function ReceiptsPage() {
  const queryClient = useQueryClient();
  const fetchReceiptsFn = useServerFn(getStandaloneReceipts);
  const { data: receipts = [], isLoading } = useQuery({
    queryKey: ["standalone-receipts"],
    queryFn: async () => {
      const result: unknown = await fetchReceiptsFn({});
      return Array.isArray(result) ? result.filter(isStandaloneReceipt) : [];
    },
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [currencyFilter, setCurrencyFilter] = useState<string>("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const remove = useMutation({
    mutationFn: useServerFn(deleteStandaloneReceipt),
    onSuccess: () => {
      toast.success("Receipt deleted");
      queryClient.invalidateQueries({ queryKey: ["standalone-receipts"] });
      setDeleteId(null);
    },
    onError: (err) => toast.error(err?.message || "Failed to delete receipt"),
  });

  const duplicate = useMutation({
    mutationFn: useServerFn(duplicateStandaloneReceipt),
    onSuccess: () => {
      toast.success("Receipt duplicated");
      queryClient.invalidateQueries({ queryKey: ["standalone-receipts"] });
    },
    onError: (err) => toast.error(err?.message || "Failed to duplicate receipt"),
  });

  const filtered = receipts.filter((r) => {
    const matchesSearch = [r.receipt_number, r.customer_name, r.business_name]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || r.payment_status === statusFilter;
    const matchesMethod = methodFilter === "all" || r.payment_method === methodFilter;
    const matchesCurrency = currencyFilter === "all" || r.currency === currencyFilter;
    return matchesSearch && matchesStatus && matchesMethod && matchesCurrency;
  });

  const totalCount = receipts.length;
  const thisMonthCount = receipts.filter((r) => {
    const d = new Date(r.created_at);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  const totalReceived = receipts.reduce((sum, r) => sum + (Number(r.total_amount) || 0), 0);
  const draftCount = receipts.filter((r) => r.payment_status?.toLowerCase() === "draft").length;

  const handleDownload = async (receipt: StandaloneReceipt) => {
    try {
      const doc = standaloneReceiptToDoc(receipt, receipt.receipt_items || []);
      await generateReceiptPdf(doc, `Receipt-${receipt.receipt_number}.pdf`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "PDF generation failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold tracking-tight">Receipts</h2>
          <p className="text-sm text-muted-foreground">
            Create and manage receipts for any transaction.
          </p>
        </div>
        <Button asChild>
          <Link to="/admin/receipts/new">
            <Plus className="mr-2 h-4 w-4" />
            Create Receipt
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Total Receipts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisMonthCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Total Received
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatReceiptMoney(totalReceived, "MMK")}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Drafts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{draftCount}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search receipts..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Draft">Draft</option>
          </select>
          <select
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
          >
            <option value="all">All Methods</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="KBZ Pay">KBZ Pay</option>
            <option value="Wave Pay">Wave Pay</option>
            <option value="Card">Card</option>
            <option value="Other">Other</option>
          </select>
          <select
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={currencyFilter}
            onChange={(e) => setCurrencyFilter(e.target.value)}
          >
            <option value="all">All Currencies</option>
            <option value="MMK">MMK</option>
            <option value="USD">USD</option>
          </select>
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading receipts...</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Receipt className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-medium">No receipts yet</h3>
            <p className="mb-4 text-sm text-muted-foreground">Create your first receipt.</p>
            <Button asChild>
              <Link to="/admin/receipts/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Receipt
              </Link>
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Receipt Number</TableHead>
                <TableHead>Received From</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.receipt_number}</TableCell>
                  <TableCell>
                    <div className="font-medium">{r.customer_name}</div>
                    {r.customer_company ? (
                      <div className="text-xs text-muted-foreground">{r.customer_company}</div>
                    ) : null}
                  </TableCell>
                  <TableCell>{formatReceiptDate(r.receipt_date)}</TableCell>
                  <TableCell>{r.payment_method}</TableCell>
                  <TableCell>{formatReceiptMoney(r.total_amount, r.currency)}</TableCell>
                  <TableCell>
                    <Badge variant={r.payment_status === "Paid" ? "default" : "secondary"}>
                      {r.payment_status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to="/admin/receipts/$receiptId" params={{ receiptId: r.id }}>
                            <Eye className="mr-2 h-4 w-4" />
                            View
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            to="/admin/receipts/$receiptId"
                            params={{ receiptId: r.id }}
                            search={{ edit: true }}
                          >
                            <FileText className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => duplicate.mutate({ data: { id: r.id } })}>
                          <Copy className="mr-2 h-4 w-4" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownload(r)}>
                          <Download className="mr-2 h-4 w-4" />
                          Download PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => window.open(`/admin/receipts/${r.id}?print=1`, "_blank")}
                        >
                          <Printer className="mr-2 h-4 w-4" />
                          Print
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-red-600 focus:text-red-600"
                          onClick={() => setDeleteId(r.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete receipt?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The receipt will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && remove.mutate({ data: { id: deleteId } })}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
