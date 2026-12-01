// Contact form handler: validates the request and emails it to Marina via Resend.
const MAX = { name: 120, email: 200, message: 4000 };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("origin") || "";
  if (origin && !/^https:\/\/([a-z0-9-]+\.)?marinaravliuk\.com$|^https:\/\/[a-z0-9-]+\.marina-ravliuk-portfolio\.pages\.dev$/.test(origin)) {
    return json({ ok: false, error: "origin" }, 403);
  }
  let data;
  try { data = await request.json(); } catch { return json({ ok: false, error: "format" }, 400); }

  // Honeypot: real people never fill this hidden field.
  if (data.website) return json({ ok: true });

  const name = String(data.name || "").trim().slice(0, MAX.name);
  const email = String(data.email || "").trim().slice(0, MAX.email);
  const message = String(data.message || "").trim().slice(0, MAX.message);
  const lang = String(data.lang || "").slice(0, 5);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "fields" }, 400);
  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return json({ ok: false, error: "config" }, 500);

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: "marinaravliuk.com <noreply@marinaravliuk.com>",
      to: [env.CONTACT_TO],
      reply_to: email,
      subject: `Нова заявка з сайту: ${name}`,
      html: `<p><b>Ім'я:</b> ${esc(name)}<br><b>Email:</b> ${esc(email)}<br><b>Мова сайту:</b> ${esc(lang)}</p><p style="white-space:pre-wrap">${esc(message)}</p>`,
      text: `Ім'я: ${name}\nEmail: ${email}\nМова сайту: ${lang}\n\n${message}`,
    }),
  });
  if (!res.ok) return json({ ok: false, error: "send" }, 502);
  return json({ ok: true });
}
