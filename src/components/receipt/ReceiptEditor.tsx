import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { ReceiptView } from "./ReceiptView";
import { ReceiptDoc, computeTotals, formatReceiptMoney } from "@/lib/receipt-doc";
import { Plus, Trash2, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

const PAYMENT_METHODS = ["Cash", "Bank Transfer", "KBZ Pay", "Wave Pay", "Card", "Other"];
const CURRENCIES = ["MMK", "USD"];

export type ReceiptFormData = {
  receipt_title: string;
  receipt_number: string;
  receipt_date: string;
  payment_date: string;
  business_name: string;
  business_logo_url: string;
  business_address: string;
  business_phone: string;
  business_email: string;
  business_website: string;
  business_tax_id: string;
  customer_name: string;
  customer_company: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  currency: string;
  payment_method: string;
  payment_status: string;
  notes: string;
  footer_text: string;
  show_discount: boolean;
  show_tax: boolean;
  show_shipping: boolean;
  show_received: boolean;
  discount: number;
  tax: number;
  shipping: number;
  amount_received: number;
  items: { description: string; quantity: number; unit_price: number; amount: number }[];
};

function emptyForm(): ReceiptFormData {
  const today = new Date().toISOString().split("T")[0] ?? "";
  return {
    receipt_title: "Payment Receipt",
    receipt_number: "",
    receipt_date: today,
    payment_date: today,
    business_name: "United 42",
    business_logo_url: "",
    business_address: "",
    business_phone: "",
    business_email: "",
    business_website: "https://united42.shop",
    business_tax_id: "",
    customer_name: "",
    customer_company: "",
    customer_phone: "",
    customer_email: "",
    customer_address: "",
    currency: "MMK",
    payment_method: "Cash",
    payment_status: "Paid",
    notes: "",
    footer_text: "Thank you for your payment.",
    show_discount: false,
    show_tax: false,
    show_shipping: false,
    show_received: false,
    discount: 0,
    tax: 0,
    shipping: 0,
    amount_received: 0,
    items: [{ description: "", quantity: 1, unit_price: 0, amount: 0 }],
  };
}

export function ReceiptEditor({
  initial,
  onSubmit,
  isSaving,
  submitLabel = "Save Receipt",
}: {
  initial?: Partial<ReceiptFormData>;
  onSubmit: (data: ReceiptFormData) => void;
  isSaving: boolean;
  submitLabel?: string;
}) {
  const mergeInitial = (
    base: ReceiptFormData,
    patch?: Partial<ReceiptFormData>,
  ): ReceiptFormData => {
    if (!patch) return base;
    return {
      ...base,
      ...patch,
      receipt_date: patch.receipt_date || base.receipt_date,
      payment_date: patch.payment_date || base.payment_date,
    };
  };

  const [form, setForm] = useState<ReceiptFormData>(() => mergeInitial(emptyForm(), initial));

  // Re-seed only for a different receipt number; the key guard preserves edits
  // when a background refetch returns a new object for the same receipt.
  const initialKey = initial ? `${initial.receipt_number ?? ""}` : "";
  const seededKey = useRef(initialKey);
  useEffect(() => {
    if (!initial) return;
    if (seededKey.current === initialKey) return;
    seededKey.current = initialKey;
    setForm(mergeInitial(emptyForm(), initial));
  }, [initial, initialKey]);

  const updateField = <K extends keyof ReceiptFormData>(field: K, value: ReceiptFormData[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateItem = (
    index: number,
    field: keyof ReceiptFormData["items"][number],
    value: unknown,
  ) => {
    setForm((prev) => {
      const items = [...prev.items];
      const item = { ...items[index], [field]: value } as ReceiptFormData["items"][number];
      if (field === "quantity" || field === "unit_price") {
        item.amount = Number(item.quantity || 0) * Number(item.unit_price || 0);
      }
      items[index] = item;
      return { ...prev, items };
    });
  };

  const addItem = () => {
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { description: "", quantity: 1, unit_price: 0, amount: 0 }],
    }));
  };

  const removeItem = (index: number) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((_, i) => i !== index) : prev.items,
    }));
  };

  const totals = computeTotals({
    items: form.items.map((i) => ({ quantity: i.quantity, unitPrice: i.unit_price })),
    discount: form.show_discount ? form.discount : 0,
    tax: form.show_tax ? form.tax : 0,
    shipping: form.show_shipping ? form.shipping : 0,
    amountReceived: form.show_received ? form.amount_received : 0,
  });

  const receiptDoc: ReceiptDoc = {
    title: form.receipt_title,
    receiptNumber: form.receipt_number || "PREVIEW",
    business: {
      name: form.business_name,
      logoUrl: form.business_logo_url || null,
      address: form.business_address || null,
      phone: form.business_phone || null,
      email: form.business_email || null,
      website: form.business_website || null,
      taxId: form.business_tax_id || null,
    },
    customer: {
      name: form.customer_name,
      company: form.customer_company || null,
      phone: form.customer_phone || null,
      email: form.customer_email || null,
      address: form.customer_address || null,
    },
    receiptDate: form.receipt_date,
    paymentDate: form.payment_date,
    orderNumber: null,
    currency: form.currency,
    paymentMethod: form.payment_method,
    paymentStatus: form.payment_status,
    reference: null,
    items: form.items.map((i) => ({
      description: i.description || "—",
      quantity: i.quantity,
      unitPrice: i.unit_price,
      amount: i.amount,
      imageUrl: null,
    })),
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    shipping: totals.shipping,
    total: totals.total,
    amountReceived: totals.amountReceived,
    balance: totals.balance,
    showDiscount: form.show_discount,
    showTax: form.show_tax,
    showShipping: form.show_shipping,
    showReceived: form.show_received,
    notes: form.notes || null,
    footerText: form.footer_text || null,
  };

  const handleSave = () => {
    if (!form.business_name.trim()) {
      toast.error("Business name is required");
      return;
    }
    if (!form.customer_name.trim()) {
      toast.error("Customer name is required");
      return;
    }
    if (form.items.some((i) => !i.description.trim())) {
      toast.error("All line items need a description");
      return;
    }
    onSubmit({ ...form, ...totals });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Form */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Receipt Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="receipt_title">Receipt Title</Label>
                <Input
                  id="receipt_title"
                  value={form.receipt_title}
                  onChange={(e) => updateField("receipt_title", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="receipt_number">Receipt Number</Label>
                <Input
                  id="receipt_number"
                  value={form.receipt_number}
                  placeholder="Auto-generated if empty"
                  onChange={(e) => updateField("receipt_number", e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="receipt_date">Receipt Date</Label>
                <Input
                  id="receipt_date"
                  type="date"
                  value={form.receipt_date}
                  onChange={(e) => updateField("receipt_date", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="payment_date">Payment Date</Label>
                <Input
                  id="payment_date"
                  type="date"
                  value={form.payment_date}
                  onChange={(e) => updateField("payment_date", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <select
                  id="currency"
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={form.currency}
                  onChange={(e) => updateField("currency", e.target.value)}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="payment_method">Payment Method</Label>
                <select
                  id="payment_method"
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={form.payment_method}
                  onChange={(e) => updateField("payment_method", e.target.value)}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="payment_status">Payment Status</Label>
                <Input
                  id="payment_status"
                  value={form.payment_status}
                  onChange={(e) => updateField("payment_status", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Business / Seller</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="business_name">Business Name</Label>
              <Input
                id="business_name"
                value={form.business_name}
                onChange={(e) => updateField("business_name", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="business_logo_url">Logo URL</Label>
              <Input
                id="business_logo_url"
                value={form.business_logo_url}
                placeholder="https://..."
                onChange={(e) => updateField("business_logo_url", e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="business_phone">Phone</Label>
                <Input
                  id="business_phone"
                  value={form.business_phone}
                  onChange={(e) => updateField("business_phone", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="business_email">Email</Label>
                <Input
                  id="business_email"
                  value={form.business_email}
                  onChange={(e) => updateField("business_email", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="business_address">Address</Label>
              <Textarea
                id="business_address"
                rows={2}
                value={form.business_address}
                onChange={(e) => updateField("business_address", e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="business_website">Website</Label>
                <Input
                  id="business_website"
                  value={form.business_website}
                  onChange={(e) => updateField("business_website", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="business_tax_id">Tax / Reg. Number</Label>
                <Input
                  id="business_tax_id"
                  value={form.business_tax_id}
                  onChange={(e) => updateField("business_tax_id", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Received From</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="customer_name">Customer Name</Label>
                <Input
                  id="customer_name"
                  value={form.customer_name}
                  onChange={(e) => updateField("customer_name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer_company">Company (optional)</Label>
                <Input
                  id="customer_company"
                  value={form.customer_company}
                  onChange={(e) => updateField("customer_company", e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="customer_phone">Phone</Label>
                <Input
                  id="customer_phone"
                  value={form.customer_phone}
                  onChange={(e) => updateField("customer_phone", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer_email">Email</Label>
                <Input
                  id="customer_email"
                  value={form.customer_email}
                  onChange={(e) => updateField("customer_email", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer_address">Address</Label>
              <Textarea
                id="customer_address"
                rows={2}
                value={form.customer_address}
                onChange={(e) => updateField("customer_address", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Line Items</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {form.items.map((item, idx) => (
              <div key={idx} className="grid gap-3 rounded-md border p-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <Label className="text-xs">Description</Label>
                  <Input
                    value={item.description}
                    onChange={(e) => updateItem(idx, "description", e.target.value)}
                    placeholder="Item description"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label className="text-xs">Qty</Label>
                  <Input
                    type="number"
                    min={0}
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, "quantity", Number(e.target.value))}
                  />
                </div>
                <div className="sm:col-span-3">
                  <Label className="text-xs">Unit Price</Label>
                  <Input
                    type="number"
                    min={0}
                    value={item.unit_price}
                    onChange={(e) => updateItem(idx, "unit_price", Number(e.target.value))}
                  />
                </div>
                <div className="sm:col-span-2 flex items-end justify-between gap-2">
                  <div className="text-sm font-medium">
                    {formatReceiptMoney(item.amount, form.currency)}
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeItem(idx)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
            <Button variant="outline" onClick={addItem} className="w-full">
              <Plus className="mr-2 h-4 w-4" />
              Add Item
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Calculations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  checked={form.show_discount}
                  onCheckedChange={(v) => updateField("show_discount", v)}
                />
                <Label>Discount</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={form.show_tax}
                  onCheckedChange={(v) => updateField("show_tax", v)}
                />
                <Label>Tax</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={form.show_shipping}
                  onCheckedChange={(v) => updateField("show_shipping", v)}
                />
                <Label>Shipping / Fee</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={form.show_received}
                  onCheckedChange={(v) => updateField("show_received", v)}
                />
                <Label>Amount Received</Label>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {form.show_discount ? (
                <div className="space-y-2">
                  <Label>Discount</Label>
                  <Input
                    type="number"
                    min={0}
                    value={form.discount}
                    onChange={(e) => updateField("discount", Number(e.target.value))}
                  />
                </div>
              ) : null}
              {form.show_tax ? (
                <div className="space-y-2">
                  <Label>Tax</Label>
                  <Input
                    type="number"
                    min={0}
                    value={form.tax}
                    onChange={(e) => updateField("tax", Number(e.target.value))}
                  />
                </div>
              ) : null}
              {form.show_shipping ? (
                <div className="space-y-2">
                  <Label>Shipping / Fee</Label>
                  <Input
                    type="number"
                    min={0}
                    value={form.shipping}
                    onChange={(e) => updateField("shipping", Number(e.target.value))}
                  />
                </div>
              ) : null}
              {form.show_received ? (
                <div className="space-y-2">
                  <Label>Amount Received</Label>
                  <Input
                    type="number"
                    min={0}
                    value={form.amount_received}
                    onChange={(e) => updateField("amount_received", Number(e.target.value))}
                  />
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                rows={3}
                value={form.notes}
                onChange={(e) => updateField("notes", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="footer_text">Footer Text</Label>
              <Input
                id="footer_text"
                value={form.footer_text}
                onChange={(e) => updateField("footer_text", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isSaving} size="lg">
            {isSaving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {submitLabel}
          </Button>
        </div>
      </div>

      {/* Preview */}
      <div className="lg:sticky lg:top-6 lg:self-start">
        <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Live Preview
        </div>
        <ReceiptView doc={receiptDoc} />
      </div>
    </div>
  );
}
