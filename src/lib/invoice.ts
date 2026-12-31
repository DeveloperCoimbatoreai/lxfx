export interface InvoiceOrder {
  orderNumber: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  status?: string;
  total: number;
  createdAt?: string;
  trackingNumber?: string | null;
  items: { name: string; size: string; price: number; quantity: number }[];
}

export function formatItemSize(size: string): string {
  return size
    .replace(/-Piece Set/gi, " ITEMS")
    .replace(/Piece Set/gi, "ITEMS")
    .replace(/\bitems\b/g, "ITEMS");
}

export function downloadOrderInvoice(order: InvoiceOrder) {
  const dateStr = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-IN");

  const rowsHtml = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #f5d0d8;">${i.name} (${formatItemSize(i.size)})</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f5d0d8;text-align:center;">${i.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f5d0d8;text-align:right;">₹${i.price.toLocaleString("en-IN")}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f5d0d8;text-align:right;font-weight:600;">₹${(i.price * i.quantity).toLocaleString("en-IN")}</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice ${order.orderNumber} — LXFX Cosmetics</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#2B161C; background:#FFF7F8; padding:32px; max-width:760px; margin:0 auto;">
  <div style="background:#ffffff; border:1px solid #f5d0d8; border-radius:12px; padding:32px;">
    <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #2B161C; padding-bottom:16px;">
      <div>
        <h1 style="margin:0; font-size:26px; letter-spacing:0.12em;">LX FX™ COSMETICS</h1>
        <p style="margin:6px 0 0; font-size:12px; color:#6D4C55;">
          21/C, Mettupalayam Road, Peons Colony, Kavundampalayam, Coimbatore - 641030<br/>
          Email: lxfxcosmetics@gmail.com | Phone: +91-9626555770
        </p>
      </div>
      <div style="text-align:right;">
        <p style="margin:0; font-size:11px; text-transform:uppercase; letter-spacing:0.16em; color:#B85D76; font-weight:700;">Tax Invoice</p>
        <p style="margin:4px 0 0; font-size:16px; font-weight:700;">${order.orderNumber}</p>
        <p style="margin:2px 0 0; font-size:12px; color:#6D4C55;">Date: ${dateStr}</p>
      </div>
    </div>

    <div style="margin:20px 0; font-size:13px; color:#543740;">
      <strong>Billed To:</strong> ${order.customerName || "Valued Customer"}
      ${order.customerPhone ? ` • ${order.customerPhone}` : ""}
      ${order.city ? `<br/>${order.city}${order.state ? `, ${order.state}` : ""}${order.pinCode ? ` - ${order.pinCode}` : ""}` : ""}
      ${order.status ? `<br/><strong>Status:</strong> ${order.status}` : ""}
    </div>

    <table style="width:100%; border-collapse:collapse; font-size:13px; margin-top:16px;">
      <thead>
        <tr style="background:#FFF0F3; color:#2B161C;">
          <th style="padding:10px 12px; text-align:left;">Item</th>
          <th style="padding:10px 12px; text-align:center;">Qty</th>
          <th style="padding:10px 12px; text-align:right;">Unit Price</th>
          <th style="padding:10px 12px; text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div style="margin-top:20px; text-align:right; font-size:16px;">
      <strong>Grand Total (incl. shipping &amp; taxes): ₹${order.total.toLocaleString("en-IN")}</strong>
    </div>

    <p style="margin-top:28px; font-size:11px; color:#8A626D; text-align:center; border-top:1px solid #f5d0d8; padding-top:14px;">
      Thank you for choosing LXFX Cosmetics — Beauty in every detail.
    </p>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `LXFX-Invoice-${order.orderNumber}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
