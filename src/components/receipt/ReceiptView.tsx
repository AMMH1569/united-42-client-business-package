import { ReceiptDoc, formatReceiptMoney, formatReceiptDate } from "@/lib/receipt-doc";
import { Button } from "@/components/ui/button";
import { Printer, Download } from "lucide-react";
import { generateReceiptPdf } from "@/lib/receipt-pdf";
import { getProductImageUrl } from "@/lib/image";

export function ReceiptView({
  doc,
  actions = ["print", "download"],
  filename,
}: {
  doc: ReceiptDoc;
  actions?: ("print" | "download")[];
  filename?: string;
}) {
  const handlePrint = () => window.print();
  const handleDownload = async () => {
    try {
      await generateReceiptPdf(doc, filename);
    } catch (err) {
      console.error("PDF generation failed", err);
    }
  };

  return (
    <div className="receipt-print-area mx-auto max-w-3xl bg-white p-8 text-slate-900 shadow-sm print:max-w-none print:shadow-none print:p-0">
      {/* Header */}
      <div className="flex flex-col gap-6 border-b border-slate-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          {doc.business.logoUrl ? (
            <img
              src={doc.business.logoUrl}
              alt={doc.business.name}
              className="h-16 w-16 rounded object-contain"
            />
          ) : null}
          <div>
            <h2 className="font-serif text-xl font-semibold text-slate-950">{doc.business.name}</h2>
            <div className="mt-1 space-y-0.5 text-sm text-slate-600">
              {doc.business.address ? <p>{doc.business.address}</p> : null}
              <p>{[doc.business.phone, doc.business.email].filter(Boolean).join(" · ")}</p>
              {doc.business.website ? <p>{doc.business.website}</p> : null}
              {doc.business.taxId ? <p>Tax ID: {doc.business.taxId}</p> : null}
            </div>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <h1 className="font-serif text-2xl font-bold tracking-wide text-slate-950">
            {doc.title.toUpperCase()}
          </h1>
          <div className="mt-2 text-sm text-slate-600">
            <p>
              <span className="font-medium">Receipt No:</span> {doc.receiptNumber}
            </p>
            {doc.orderNumber ? (
              <p>
                <span className="font-medium">Order No:</span> {doc.orderNumber}
              </p>
            ) : null}
            <p>
              <span className="font-medium">Receipt Date:</span>{" "}
              {formatReceiptDate(doc.receiptDate)}
            </p>
          </div>
        </div>
      </div>

      {/* Customer + Payment */}
      <div className="mt-6 grid gap-6 border-b border-slate-200 pb-6 sm:grid-cols-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Received From
          </h3>
          <div className="mt-2 text-sm text-slate-800">
            <p className="font-semibold">{doc.customer.name}</p>
            {doc.customer.company ? <p>{doc.customer.company}</p> : null}
            {doc.customer.address ? <p className="mt-1">{doc.customer.address}</p> : null}
            <p className="mt-1 text-slate-600">
              {[doc.customer.phone, doc.customer.email].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>

        <div className="sm:text-right">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Payment Details
          </h3>
          <div className="mt-2 space-y-1 text-sm text-slate-800">
            <p>
              <span className="font-medium">Method:</span> {doc.paymentMethod}
            </p>
            <p>
              <span className="font-medium">Status:</span>{" "}
              <span className="font-semibold text-emerald-600">{doc.paymentStatus}</span>
            </p>
            <p>
              <span className="font-medium">Currency:</span> {doc.currency}
            </p>
            {doc.reference ? (
              <p>
                <span className="font-medium">Reference:</span> {doc.reference}
              </p>
            ) : null}
            {doc.paymentDate ? (
              <p>
                <span className="font-medium">Paid On:</span> {formatReceiptDate(doc.paymentDate)}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="mt-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-slate-900 text-left text-xs uppercase tracking-wider text-slate-600">
              <th className="pb-2 font-semibold">Description</th>
              <th className="pb-2 text-center font-semibold">Qty</th>
              <th className="pb-2 text-right font-semibold">Unit Price</th>
              <th className="pb-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {doc.items.map((item, idx) => (
              <tr key={idx} className="border-b border-slate-100">
                <td className="py-3 align-top">
                  {item.imageUrl ? (
                    <img
                      src={getProductImageUrl(item.imageUrl, 400)}
                      srcSet={[400, 800, 1100]
                        .map((width) => `${getProductImageUrl(item.imageUrl, width)} ${width}w`)
                        .join(", ")}
                      sizes="48px"
                      alt=""
                      className="mb-2 h-12 w-12 rounded object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : null}
                  <span className="font-medium text-slate-900">{item.description}</span>
                </td>
                <td className="py-3 text-center align-top">{item.quantity}</td>
                <td className="py-3 text-right align-top">
                  {formatReceiptMoney(item.unitPrice, doc.currency)}
                </td>
                <td className="py-3 text-right align-top font-medium">
                  {formatReceiptMoney(item.amount, doc.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="mt-6 flex justify-end border-b border-slate-200 pb-6">
        <div className="w-full max-w-xs space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Subtotal</span>
            <span className="font-medium">{formatReceiptMoney(doc.subtotal, doc.currency)}</span>
          </div>
          {doc.showDiscount && doc.discount > 0 ? (
            <div className="flex justify-between">
              <span className="text-slate-600">Discount</span>
              <span className="font-medium text-red-600">
                -{formatReceiptMoney(doc.discount, doc.currency)}
              </span>
            </div>
          ) : null}
          {doc.showTax && doc.tax > 0 ? (
            <div className="flex justify-between">
              <span className="text-slate-600">Tax</span>
              <span className="font-medium">{formatReceiptMoney(doc.tax, doc.currency)}</span>
            </div>
          ) : null}
          {doc.showShipping && doc.shipping > 0 ? (
            <div className="flex justify-between">
              <span className="text-slate-600">Shipping</span>
              <span className="font-medium">{formatReceiptMoney(doc.shipping, doc.currency)}</span>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-950">
            <span>TOTAL</span>
            <span>{formatReceiptMoney(doc.total, doc.currency)}</span>
          </div>
          {doc.showReceived ? (
            <>
              <div className="flex justify-between">
                <span className="text-slate-600">Amount Received</span>
                <span className="font-medium">
                  {formatReceiptMoney(doc.amountReceived, doc.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Balance / Change</span>
                <span className="font-medium">{formatReceiptMoney(doc.balance, doc.currency)}</span>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Notes */}
      {doc.notes ? (
        <div className="mt-6 border-b border-slate-200 pb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Notes</h3>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{doc.notes}</p>
        </div>
      ) : null}

      {/* Footer */}
      <div className="mt-6 text-center text-sm italic text-slate-500">
        {doc.footerText || "Thank you for your payment."}
      </div>

      {/* Actions */}
      <div className="mt-8 flex justify-end gap-3 print:hidden">
        {actions.includes("print") ? (
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
        ) : null}
        {actions.includes("download") ? (
          <Button onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        ) : null}
      </div>
    </div>
  );
}
