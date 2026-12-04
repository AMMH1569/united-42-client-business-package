import { createFileRoute, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getStandaloneReceipt, updateStandaloneReceipt } from "@/lib/receipts.functions";
import { ReceiptEditor, ReceiptFormData } from "@/components/receipt/ReceiptEditor";
import { ReceiptView } from "@/components/receipt/ReceiptView";
import { standaloneReceiptToDoc } from "@/lib/receipt-mapper";
import { computeTotals } from "@/lib/receipt-doc";
import { Button } from "@/components/ui/button";
import { Loader2, Pencil, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import type { Database } from "@/integrations/supabase/types";

type ReceiptSearch = { edit?: boolean; print?: boolean };
type ReceiptRow = Database["public"]["Tables"]["receipts"]["Row"];
type ReceiptItemRow = Database["public"]["Tables"]["receipt_items"]["Row"];
type ReceiptWithItems = ReceiptRow & { receipt_items: ReceiptItemRow[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isReceiptWithItems(value: unknown): value is ReceiptWithItems {
  if (!isRecord(value)) return false;
  const items: unknown = value["receipt_items"];
  return (
    typeof value["id"] === "string" &&
    typeof value["receipt_number"] === "string" &&
    typeof value["customer_name"] === "string" &&
    typeof value["business_name"] === "string" &&
    typeof value["receipt_date"] === "string" &&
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

export const Route = createFileRoute("/_authenticated/admin/receipts/$receiptId")({
  component: ReceiptDetailPage,
});

function ReceiptDetailPage() {
  const { receiptId } = useParams({ from: "/_authenticated/admin/receipts/$receiptId" });
  const search = useSearch({ from: "/_authenticated/admin/receipts/$receiptId" }) as ReceiptSearch;
  const editMode = Boolean(search.edit);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const printRequested = Boolean(search.print);
  const printedRef = useRef(false);

  const fetchReceiptFn = useServerFn(getStandaloneReceipt);
  const { data: receipt, isLoading } = useQuery({
    queryKey: ["standalone-receipt", receiptId],
    queryFn: async () => {
      const result: unknown = await fetchReceiptFn({ data: { id: receiptId } });
      return isReceiptWithItems(result) ? result : null;
    },
  });

  const update = useMutation({
    mutationFn: useServerFn(updateStandaloneReceipt),
    onSuccess: () => {
      toast.success("Receipt updated successfully.");
      queryClient.invalidateQueries({ queryKey: ["standalone-receipt", receiptId] });
      queryClient.invalidateQueries({ queryKey: ["standalone-receipts"] });
      navigate({ to: "/admin/receipts/$receiptId", params: { receiptId } });
    },
    onError: (err) => toast.error(err?.message || "Failed to update receipt"),
  });

  // Auto-open the print dialog when arriving via ?print=1 (used by the receipts list "Print" action).
  useEffect(() => {
    if (!printRequested || !receipt || printedRef.current) return;
    printedRef.current = true;
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, [printRequested, receipt]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">Receipt not found.</p>
        <Button asChild className="mt-4">
          <Link to="/admin/receipts">Back to Receipts</Link>
        </Button>
      </div>
    );
  }

  const initial: Partial<ReceiptFormData> = {
    receipt_title: receipt.receipt_title,
    receipt_number: receipt.receipt_number,
    receipt_date: receipt.receipt_date,
    payment_date: receipt.payment_date || "",
    business_name: receipt.business_name,
    business_logo_url: receipt.business_logo_url || "",
    business_address: receipt.business_address || "",
    business_phone: receipt.business_phone || "",
    business_email: receipt.business_email || "",
    business_website: receipt.business_website || "",
    business_tax_id: receipt.business_tax_id || "",
    customer_name: receipt.customer_name,
    customer_company: receipt.customer_company || "",
    customer_phone: receipt.customer_phone || "",
    customer_email: receipt.customer_email || "",
    customer_address: receipt.customer_address || "",
    currency: receipt.currency,
    payment_method: receipt.payment_method,
    payment_status: receipt.payment_status,
    notes: receipt.notes || "",
    footer_text: receipt.footer_text || "",
    show_discount: receipt.discount > 0,
    show_tax: receipt.tax > 0,
    show_shipping: receipt.shipping > 0,
    show_received: receipt.amount_received > 0,
    discount: receipt.discount,
    tax: receipt.tax,
    shipping: receipt.shipping,
    amount_received: receipt.amount_received,
    items: (receipt.receipt_items || []).map((item) => ({
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      amount: item.amount,
    })),
  };

  const handleUpdate = (form: ReceiptFormData) => {
    const totals = computeTotals({
      items: form.items.map((i) => ({ quantity: i.quantity, unitPrice: i.unit_price })),
      discount: form.show_discount ? form.discount : 0,
      tax: form.show_tax ? form.tax : 0,
      shipping: form.show_shipping ? form.shipping : 0,
      amountReceived: form.show_received ? form.amount_received : 0,
    });

    update.mutate({
      data: {
        id: receiptId,
        receipt_title: form.receipt_title,
        receipt_number: receipt.receipt_number, // preserve original number
        receipt_date: form.receipt_date,
        payment_date: form.payment_date || null,
        business_name: form.business_name,
        business_logo_url: form.business_logo_url || null,
        business_address: form.business_address || null,
        business_phone: form.business_phone || null,
        business_email: form.business_email || null,
        business_website: form.business_website || null,
        business_tax_id: form.business_tax_id || null,
        customer_name: form.customer_name,
        customer_company: form.customer_company || null,
        customer_phone: form.customer_phone || null,
        customer_email: form.customer_email || null,
        customer_address: form.customer_address || null,
        currency: form.currency,
        payment_method: form.payment_method,
        payment_status: form.payment_status,
        notes: form.notes || null,
        footer_text: form.footer_text || null,
        subtotal: totals.subtotal,
        discount: totals.discount,
        tax: totals.tax,
        shipping: totals.shipping,
        total_amount: totals.total,
        amount_received: totals.amountReceived,
        balance: totals.balance,
        items: form.items,
      },
    });
  };

  if (editMode) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/admin/receipts/$receiptId" params={{ receiptId }}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              Cancel
            </Link>
          </Button>
          <h2 className="font-serif text-2xl font-semibold tracking-tight">Edit Receipt</h2>
        </div>
        <ReceiptEditor
          initial={initial}
          onSubmit={handleUpdate}
          isSaving={update.isPending}
          submitLabel="Update Receipt"
        />
      </div>
    );
  }

  const doc = standaloneReceiptToDoc(receipt, receipt.receipt_items || []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h2 className="font-serif text-2xl font-semibold tracking-tight">
            {receipt.receipt_number}
          </h2>
          <p className="text-sm text-muted-foreground">Standalone receipt</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link to="/admin/receipts">Back</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/admin/receipts/$receiptId" params={{ receiptId }} search={{ edit: true }}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        </div>
      </div>
      <ReceiptView doc={doc} />
    </div>
  );
}
