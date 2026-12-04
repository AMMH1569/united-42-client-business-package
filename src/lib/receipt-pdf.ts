import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ReceiptDoc, formatReceiptMoney, formatReceiptDate } from "./receipt-doc";

const GOLD: [number, number, number] = [212, 175, 55];
const DARK: [number, number, number] = [15, 23, 42];
const TEXT: [number, number, number] = [31, 41, 55];

async function urlToDataUrl(url?: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function getTableFinalY(pdf: jsPDF): number | undefined {
  if (!("lastAutoTable" in pdf)) return undefined;
  const table = pdf.lastAutoTable;
  if (typeof table !== "object" || table === null || !("finalY" in table)) return undefined;
  return typeof table.finalY === "number" ? table.finalY : undefined;
}

export async function generateReceiptPdf(doc: ReceiptDoc, filename?: string): Promise<void> {
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const pageWidth = Number(pdf.internal.pageSize.getWidth());
  const margin = 18;
  let y = margin;

  const logoData = await urlToDataUrl(doc.business.logoUrl);

  // Header background band
  pdf.setFillColor(DARK[0], DARK[1], DARK[2]);
  pdf.rect(0, 0, pageWidth, 42, "F");

  // Logo
  if (logoData) {
    try {
      pdf.addImage(logoData, "PNG", margin, 10, 24, 24);
    } catch {
      // ignore logo errors
    }
  }

  // Business name
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(18);
  pdf.setTextColor(GOLD[0], GOLD[1], GOLD[2]);
  pdf.text(doc.business.name || "United 42", margin + (logoData ? 30 : 0), 21);

  // Business contact
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(220, 220, 220);
  const contactLines = [
    doc.business.address,
    [doc.business.phone, doc.business.email].filter(Boolean).join("  ·  "),
    doc.business.website,
    doc.business.taxId ? `Tax ID: ${doc.business.taxId}` : null,
  ].filter((line): line is string => Boolean(line));
  contactLines.forEach((line, idx) => {
    pdf.text(line, margin + (logoData ? 30 : 0), 27 + idx * 4);
  });

  // Receipt title and number
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(22);
  pdf.setTextColor(255, 255, 255);
  pdf.text(doc.title.toUpperCase(), pageWidth - margin, 20, { align: "right" });

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.setTextColor(255, 255, 255);
  pdf.text(`Receipt No: ${doc.receiptNumber}`, pageWidth - margin, 27, { align: "right" });
  if (doc.orderNumber) {
    pdf.text(`Order No: ${doc.orderNumber}`, pageWidth - margin, 32, { align: "right" });
  }
  pdf.text(
    `Receipt Date: ${formatReceiptDate(doc.receiptDate)}`,
    pageWidth - margin,
    doc.orderNumber ? 37 : 32,
    { align: "right" },
  );

  y = 50;

  // Customer / Received From
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
  pdf.text("RECEIVED FROM", margin, y);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  const customerLines = [
    doc.customer.name,
    doc.customer.company,
    doc.customer.address,
    [doc.customer.phone, doc.customer.email].filter(Boolean).join("  ·  "),
  ].filter((line): line is string => Boolean(line));
  customerLines.forEach((line, idx) => {
    pdf.text(line, margin, y + 6 + idx * 5);
  });

  // Payment info block
  const rightX = pageWidth - margin;
  pdf.setFont("helvetica", "bold");
  pdf.text("PAYMENT DETAILS", rightX, y, { align: "right" });
  pdf.setFont("helvetica", "normal");
  const paymentLines = [
    `Method: ${doc.paymentMethod}`,
    `Status: ${doc.paymentStatus}`,
    `Currency: ${doc.currency}`,
    doc.reference ? `Ref: ${doc.reference}` : null,
    doc.paymentDate ? `Paid On: ${formatReceiptDate(doc.paymentDate)}` : null,
  ].filter((line): line is string => Boolean(line));
  paymentLines.forEach((line, idx) => {
    pdf.text(line, rightX, y + 6 + idx * 5, { align: "right" });
  });

  y += 42;

  // Items table
  const body = doc.items.map((item) => [
    item.description,
    String(item.quantity),
    formatReceiptMoney(item.unitPrice, doc.currency),
    formatReceiptMoney(item.amount, doc.currency),
  ]);

  autoTable(pdf, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [["Description", "Qty", "Unit Price", "Amount"]],
    body,
    theme: "plain",
    headStyles: {
      fillColor: DARK,
      textColor: GOLD,
      fontStyle: "bold",
      fontSize: 10,
    },
    bodyStyles: {
      fontSize: 10,
      textColor: TEXT,
    },
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { cellWidth: 20, halign: "center" },
      2: { cellWidth: 40, halign: "right" },
      3: { cellWidth: 40, halign: "right" },
    },
    styles: {
      lineWidth: 0.2,
      lineColor: [200, 200, 200],
    },
  });

  const finalY = getTableFinalY(pdf) || y + 20;

  // Totals
  const totals: [string, string][] = [["Subtotal", formatReceiptMoney(doc.subtotal, doc.currency)]];
  if (doc.showDiscount && doc.discount > 0) {
    totals.push(["Discount", `-${formatReceiptMoney(doc.discount, doc.currency)}`]);
  }
  if (doc.showTax && doc.tax > 0) {
    totals.push(["Tax", formatReceiptMoney(doc.tax, doc.currency)]);
  }
  if (doc.showShipping && doc.shipping > 0) {
    totals.push(["Shipping", formatReceiptMoney(doc.shipping, doc.currency)]);
  }
  totals.push(["TOTAL", formatReceiptMoney(doc.total, doc.currency)]);
  if (doc.showReceived) {
    totals.push(["Amount Received", formatReceiptMoney(doc.amountReceived, doc.currency)]);
    totals.push(["Balance / Change", formatReceiptMoney(doc.balance, doc.currency)]);
  }

  const totalsX = pageWidth - margin - 70;
  let ty = Number(finalY) + 8;
  totals.forEach(([label, value]) => {
    const isTotal = label === "TOTAL";
    pdf.setFont("helvetica", isTotal ? "bold" : "normal");
    pdf.setFontSize(isTotal ? 12 : 10);
    pdf.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
    pdf.text(label, totalsX, ty, { align: "left" });
    pdf.text(value, pageWidth - margin, ty, { align: "right" });
    if (isTotal) {
      pdf.setDrawColor(GOLD[0], GOLD[1], GOLD[2]);
      pdf.setLineWidth(0.5);
      pdf.line(totalsX, ty + 2, pageWidth - margin, ty + 2);
    }
    ty += isTotal ? 8 : 6;
  });

  // Notes
  if (doc.notes) {
    ty += 6;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.text("Notes", margin, ty);
    pdf.setFont("helvetica", "normal");
    const split = pdf.splitTextToSize(doc.notes, pageWidth - margin * 2);
    pdf.text(split, margin, ty + 6);
  }

  // Footer
  const footerText = doc.footerText || "Thank you for your payment.";
  pdf.setFont("helvetica", "italic");
  pdf.setFontSize(10);
  pdf.setTextColor(100, 100, 100);
  pdf.text(footerText, pageWidth / 2, pdf.internal.pageSize.getHeight() - 14, { align: "center" });

  pdf.save(filename || `Receipt-${doc.receiptNumber}.pdf`);
}
