import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { createStandaloneReceipt } from "@/lib/receipts.functions";
import { ReceiptEditor, ReceiptFormData } from "@/components/receipt/ReceiptEditor";
import { computeTotals } from "@/lib/receipt-doc";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/receipts/new")({
  component: NewReceiptPage,
});

function NewReceiptPage() {
  const navigate = useNavigate();
  const create = useServerFn(createStandaloneReceipt);

  const mutation = useMutation({
    mutationFn: create,
    onSuccess: (receipt) => {
      toast.success("Receipt created successfully.");
      navigate({ to: "/admin/receipts/$receiptId", params: { receiptId: receipt.id } });
    },
    onError: (err: any) => toast.error(err?.message || "Failed to create receipt"),
  });

  const handleSubmit = (form: ReceiptFormData) => {
    const totals = computeTotals({
      items: form.items.map((i) => ({ quantity: i.quantity, unitPrice: i.unit_price })),
      discount: form.show_discount ? form.discount : 0,
      tax: form.show_tax ? form.tax : 0,
      shipping: form.show_shipping ? form.shipping : 0,
      amountReceived: form.show_received ? form.amount_received : 0,
    });

    mutation.mutate({
      data: {
        receipt_title: form.receipt_title,
        receipt_number: form.receipt_number || undefined,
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

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-2xl font-semibold tracking-tight">Create Receipt</h2>
      <ReceiptEditor onSubmit={handleSubmit} isSaving={mutation.isPending} />
    </div>
  );
}
