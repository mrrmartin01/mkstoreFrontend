import { formatPrice } from "@/lib/format";
import type { Order } from "@/types/order";
import type { PosCatalogueItem } from "@/types/store";
import { _siteConfig } from "@/config/site";

export type PosReceiptLine = {
  id: string;
  name: string;
  detail: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type PosReceiptData = {
  id: string;
  statusLabel: "Paid" | "Queued";
  customerName: string;
  paymentMethod: "CASH" | "CARD";
  createdAt: string;
  subtotal: number;
  taxAmount: number;
  taxPercent: number;
  vatAmount: number;
  vatPercent: number;
  discountAmount: number;
  total: number;
  lines: PosReceiptLine[];
  note?: string;
};

function optionDetail(
  color: string | null | undefined,
  size: string | null | undefined,
) {
  const parts = [color, size].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}

function money(value: number) {
  return Number(value.toFixed(2));
}

export function computeTicketTotals(input: {
  subtotal: number;
  taxPercent?: number;
  vatPercent?: number;
  discountAmount?: number;
}) {
  const subtotal = money(input.subtotal);
  const discountAmount = money(
    Math.min(input.discountAmount ?? 0, subtotal),
  );
  const taxable = Math.max(0, subtotal - discountAmount);
  const taxPercent = input.taxPercent ?? 0;
  const vatPercent = input.vatPercent ?? 0;
  const taxAmount = money((taxable * taxPercent) / 100);
  const vatAmount = money((taxable * vatPercent) / 100);
  const total = money(taxable + taxAmount + vatAmount);
  return {
    subtotal,
    discountAmount,
    taxPercent,
    vatPercent,
    taxAmount,
    vatAmount,
    total,
  };
}

export function receiptFromOrder(
  order: Order,
  paymentMethod: "CASH" | "CARD",
): PosReceiptData {
  return {
    id: order.id,
    statusLabel: "Paid",
    customerName: order.shippingName || "Walk-in",
    paymentMethod,
    createdAt: order.createdAt,
    subtotal: order.subtotal,
    taxAmount: order.taxAmount,
    taxPercent: 0,
    vatAmount: order.vatAmount ?? 0,
    vatPercent: 0,
    discountAmount: order.discountAmount,
    total: order.totalAmount,
    lines: order.items.map((item) => ({
      id: item.id,
      name: item.product.name,
      detail: optionDetail(item.color, item.size),
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
  };
}

export function receiptFromTicket(input: {
  clientSaleId: string;
  customerName?: string;
  paymentMethod: "CASH" | "CARD";
  lines: Array<{ variant: PosCatalogueItem; quantity: number }>;
  taxPercent?: number;
  vatPercent?: number;
  queued?: boolean;
}): PosReceiptData {
  const lines = input.lines.map((line) => ({
    id: line.variant.id,
    name: line.variant.name,
    detail: optionDetail(line.variant.color, line.variant.size),
    quantity: line.quantity,
    unitPrice: line.variant.price,
    lineTotal: line.variant.price * line.quantity,
  }));
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const totals = computeTicketTotals({
    subtotal,
    taxPercent: input.taxPercent,
    vatPercent: input.vatPercent,
  });
  return {
    id: input.clientSaleId,
    statusLabel: input.queued ? "Queued" : "Paid",
    customerName: input.customerName?.trim() || "Walk-in",
    paymentMethod: input.paymentMethod,
    createdAt: new Date().toISOString(),
    subtotal: totals.subtotal,
    taxAmount: totals.taxAmount,
    taxPercent: totals.taxPercent,
    vatAmount: totals.vatAmount,
    vatPercent: totals.vatPercent,
    discountAmount: totals.discountAmount,
    total: totals.total,
    lines,
    note: input.queued
      ? "Offline sale - will sync when the system is back online."
      : undefined,
  };
}

export function formatReceiptWhen(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function summaryRow(label: string, value: number) {
  return `<div class="row"><span>${escapeHtml(label)}</span><span>${escapeHtml(formatPrice(value))}</span></div>`;
}

function buildReceiptHtml(receipt: PosReceiptData) {
  const rows = receipt.lines
    .map((line) => {
      const detail = line.detail
        ? `<div class="muted">${escapeHtml(line.detail)} × ${line.quantity}</div>`
        : `<div class="muted">× ${line.quantity}</div>`;
      return `<tr>
        <td>
          <div class="name">${escapeHtml(line.name)}</div>
          ${detail}
        </td>
        <td class="right">${escapeHtml(formatPrice(line.lineTotal))}</td>
      </tr>`;
    })
    .join("");

  const taxLabel =
    receipt.taxPercent > 0 ? `Tax (${receipt.taxPercent}%)` : "Tax";
  const vatLabel =
    receipt.vatPercent > 0 ? `VAT (${receipt.vatPercent}%)` : "VAT";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Receipt ${escapeHtml(_siteConfig.name)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font: 13px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #1d1d1f;
      background: #fff;
    }
    .slip { width: 100%; max-width: 340px; margin: 0 auto; }
    h1 { font-size: 20px; margin: 0 0 4px; letter-spacing: -0.03em; }
    .muted { color: #6e6e73; font-size: 12px; }
    .rule { border-top: 1px solid #d2d2d7; margin: 14px 0; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 8px 0; vertical-align: top; }
    .right { text-align: right; white-space: nowrap; }
    .name { font-weight: 600; }
    .row { display: flex; justify-content: space-between; gap: 12px; margin: 6px 0; font-size: 13px; }
    .total { display: flex; justify-content: space-between; font-size: 16px; font-weight: 700; margin-top: 8px; }
    .foot { margin-top: 18px; text-align: center; }
    @media print {
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="slip">
    <h1>${escapeHtml(_siteConfig.name)}</h1>
    <div class="muted">In-store receipt · ${escapeHtml(receipt.statusLabel)}</div>
    <div class="muted">${escapeHtml(formatReceiptWhen(receipt.createdAt))}</div>
    <div class="rule"></div>
    <div><strong>${escapeHtml(receipt.customerName)}</strong></div>
    <div class="muted">${escapeHtml(receipt.paymentMethod === "CASH" ? "Cash" : "Card")}</div>
    <div class="muted">${escapeHtml(receipt.id)}</div>
    <div class="rule"></div>
    <table>${rows}</table>
    <div class="rule"></div>
    ${summaryRow("Subtotal", receipt.subtotal)}
    ${
      receipt.discountAmount > 0
        ? summaryRow("Discount", -receipt.discountAmount)
        : ""
    }
    ${receipt.taxAmount > 0 ? summaryRow(taxLabel, receipt.taxAmount) : ""}
    ${receipt.vatAmount > 0 ? summaryRow(vatLabel, receipt.vatAmount) : ""}
    <div class="total"><span>Total</span><span>${escapeHtml(formatPrice(receipt.total))}</span></div>
    ${
      receipt.note
        ? `<p class="muted" style="margin-top:14px">${escapeHtml(receipt.note)}</p>`
        : ""
    }
    <p class="foot muted">Thank you for shopping at ${escapeHtml(_siteConfig.name)}.</p>
  </div>
</body>
</html>`;
}

/** Print via a hidden iframe - avoids blank tabs from window.open + noopener. */
export function printPosReceipt(receipt: PosReceiptData) {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const html = buildReceiptHtml(receipt);
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.setAttribute("title", "Print receipt");
  Object.assign(iframe.style, {
    position: "fixed",
    right: "0",
    bottom: "0",
    width: "0",
    height: "0",
    border: "0",
    opacity: "0",
    pointerEvents: "none",
  });
  document.body.appendChild(iframe);

  const frameWindow = iframe.contentWindow;
  const frameDocument = iframe.contentDocument ?? frameWindow?.document;
  if (!frameWindow || !frameDocument) {
    document.body.removeChild(iframe);
    return;
  }

  frameDocument.open();
  frameDocument.write(html);
  frameDocument.close();

  const cleanup = () => {
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
  };

  const triggerPrint = () => {
    try {
      frameWindow.focus();
      frameWindow.print();
    } finally {
      window.setTimeout(cleanup, 1000);
    }
  };

  if (frameDocument.readyState === "complete") {
    window.setTimeout(triggerPrint, 50);
  } else {
    iframe.onload = () => window.setTimeout(triggerPrint, 50);
  }
}
