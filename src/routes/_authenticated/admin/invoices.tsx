import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getOrderReceiptHistory } from "@/lib/invoices.functions";
import { orderToReceiptDoc } from "@/lib/receipt-mapper";
import { generateReceiptPdf } from "@/lib/receipt-pdf";
import { formatReceiptMoney, formatReceiptDate } from "@/lib/receipt-doc";
import { ReceiptView } from "@/components/receipt/ReceiptView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Download, Eye, Printer, Search, ReceiptText } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/invoices")({
  component: InvoiceHistoryPage,
  head: () => ({
    meta: [
      { title: "Invoice History | United 42 Admin" },
      {
        name: "description",
        content:
          "Every payment receipt generated from confirmed United 42 orders, ready to view, print or download.",
      },
      { property: "og:title", content: "Invoice History | United 42 Admin" },
      {
        property: "og:description",
        content: "Browse, print and download receipts for confirmed United 42 orders.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function InvoiceHistoryPage() {
  const fetchHistory = useServerFn(getOrderReceiptHistory);
  const { data: rows = [], isLoading, error } = useQuery({
    queryKey: ["order-receipt-history"],
    queryFn: () => fetchHistory({}),
  });

  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<any | null>(null);

  const filtered = (rows as any[]).filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.receipt_number?.toLowerCase().includes(q) ||
      r.order?.order_number?.toLowerCase().includes(q) ||
      r.order?.customer_name?.toLowerCase().includes(q) ||
      r.order?.customer_phone?.toLowerCase().includes(q)
    );
  });

  const totalValue = (rows as any[]).reduce(
    (sum, r) => sum + (Number(r.order?.total_amount_mmk) || 0),
    0,
  );
  const thisMonth = (rows as any[]).filter((r) => {
    const d = new Date(r.generated_at || r.created_at);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const handleDownload = async (row: any) => {
    try {
      const doc = orderToReceiptDoc(row.order, row);
      await generateReceiptPdf(doc, `Receipt-${row.receipt_number}.pdf`);
      toast.success("Receipt saved to your device");
    } catch (err: any) {
      toast.error(err?.message || "PDF generation failed");
    }
  };

  const handlePrint = (row: any) => {
    setPreview(row);
    setTimeout(() => window.print(), 400);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold tracking-tight">Invoice History</h2>
          <p className="text-sm text-muted-foreground">
            Receipts automatically issued once a customer payment is confirmed.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total invoices
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{rows.length}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              This month
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{thisMonth}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total value
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {formatReceiptMoney(totalValue, "MMK")}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">All invoices</CardTitle>
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search receipt, order or customer"
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Loading invoices…
            </div>
          ) : error ? (
            <div className="py-12 text-center text-sm text-destructive">
              {(error as any)?.message || "Could not load invoices"}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <ReceiptText className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No invoices yet. They appear here once a payment is confirmed.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Receipt No.</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Issued</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.receipt_number}</TableCell>
                      <TableCell>
                        <Link
                          to="/admin/orders/$orderId"
                          params={{ orderId: row.order_id }}
                          className="text-primary hover:underline"
                        >
                          {row.order?.order_number}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{row.order?.customer_name}</div>
                        <div className="text-xs text-muted-foreground">
                          {row.order?.customer_phone}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm">
                        {formatReceiptDate(row.generated_at || row.created_at)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right">
                        {formatReceiptMoney(Number(row.order?.total_amount_mmk) || 0, "MMK")}
                        <Badge variant="secondary" className="ml-2">PAID</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="View receipt"
                            onClick={() => setPreview(row)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Download PDF"
                            onClick={() => handleDownload(row)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Print"
                            onClick={() => handlePrint(row)}
                          >
                            <Printer className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto p-0">
          {preview ? (
            <ReceiptView
              doc={orderToReceiptDoc(preview.order, preview)}
              filename={`Receipt-${preview.receipt_number}.pdf`}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
