// Supabase Edge Function: sends an email when a new order is inserted.
// Deploy with: supabase functions deploy notify-order --no-verify-jwt

type OrderRecord = {
  id?: number;
  customer_name?: string;
  phone?: string;
  city?: string;
  address?: string;
  quantity?: number;
  unit_price?: number;
  delivery_fee?: number;
  total?: number;
  product_name?: string;
  created_at?: string;
};

const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const money = (value: unknown) => {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount.toLocaleString("fr-FR") : "—";
};

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const expectedSecret = Deno.env.get("ORDER_WEBHOOK_SECRET");
  if (expectedSecret && request.headers.get("x-webhook-secret") !== expectedSecret) {
    return new Response("Unauthorized", { status: 401 });
  }

  let payload: { record?: OrderRecord } & OrderRecord;
  try {
    payload = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const order = payload.record ?? payload;
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const notifyEmail = Deno.env.get("NOTIFY_EMAIL");
  const fromEmail = Deno.env.get("NOTIFY_FROM_EMAIL") ?? "MOHIM STORE <onboarding@resend.dev>";

  if (!apiKey || !notifyEmail) {
    return new Response("Missing RESEND_API_KEY or NOTIFY_EMAIL", { status: 500 });
  }

  const rows = [
    ["المنتج", order.product_name],
    ["العميل", order.customer_name],
    ["الهاتف", order.phone],
    ["المدينة", order.city],
    ["العنوان", order.address],
    ["الكمية", order.quantity],
    ["المجموع التقديري", `${money(order.total)} د.م.`],
    ["رقم الطلب", order.id],
  ];

  const html = `
    <div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.8;color:#111">
      <h2 style="color:#ff6900">طلب جديد — MOHIM STORE</h2>
      <table cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;max-width:520px">
        ${rows
          .map(
            ([label, value]) => `
              <tr style="border-bottom:1px solid #eee">
                <td style="color:#666;white-space:nowrap">${escapeHtml(label)}</td>
                <td><strong>${escapeHtml(value)}</strong></td>
              </tr>`,
          )
          .join("")}
      </table>
      <p style="color:#666;font-size:12px">سجّل الطلب في Supabase → Table Editor → orders.</p>
    </div>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [notifyEmail],
      subject: `طلب جديد: ${order.customer_name ?? "عميل"} — ${order.product_name ?? "MOHIM STORE"}`,
      html,
    }),
  });

  if (!response.ok) {
    return new Response(await response.text(), { status: 502 });
  }

  return new Response(JSON.stringify({ ok: true }), {
    headers: { "content-type": "application/json" },
  });
});
