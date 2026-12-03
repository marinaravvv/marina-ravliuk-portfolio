// Client review handler: validates the review and emails it to Marina via Resend.
// Nothing is stored or published automatically; Marina approves every text with the client first.
const MAX = { name: 120, project: 160, link: 300, email: 200, q: 2000 };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
const QUESTIONS = [
  "Як було до того, як ми почали?",
  "Що зупиняло чи хвилювало перед стартом?",
  "Що змінилося після?",
  "Що сказали б людині, яка думає, чи працювати зі мною?",
];
const CONSENT = { name_link: "з ім’ям і посиланням", first_name: "лише з ім’ям", anonymous: "без імені" };

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("origin") || "";
  if (origin && !/^https:\/\/([a-z0-9-]+\.)?marinaravliuk\.com$|^https:\/\/[a-z0-9-]+\.marina-ravliuk-portfolio\.pages\.dev$/.test(origin)) {
    return json({ ok: false, error: "origin" }, 403);
  }
  let data;
  try { data = await request.json(); } catch { return json({ ok: false, error: "format" }, 400); }
  if (!data || typeof data !== "object") return json({ ok: false, error: "format" }, 400);
  if (data.website) return json({ ok: true });

  const clip = (v, n) => String(v || "").trim().slice(0, n);
  const name = clip(data.name, MAX.name);
  const project = clip(data.project, MAX.project);
  const linkRaw = clip(data.link, MAX.link);
  const link = /^https?:\/\//i.test(linkRaw) ? linkRaw : linkRaw ? "https://" + linkRaw : "";
  const email = clip(data.email, MAX.email);
  const lang = clip(data.lang, 5);
  const consentKey = Object.hasOwn(CONSENT, String(data.consent)) ? String(data.consent) : "anonymous";
  const answers = QUESTIONS.map((q, i) => [q, clip(data["q" + (i + 1)], MAX.q)]).filter(([, a]) => a);
  if (!name || !answers.length) return json({ ok: false, error: "fields" }, 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "email" }, 400);
  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return json({ ok: false, error: "config" }, 500);

  const meta = [
    ["Ім’я", name], ["Проєкт", project], ["Посилання", link], ["Email", email],
    ["Як показати", CONSENT[consentKey]], ["Мова сторінки", lang],
  ].filter(([, v]) => v);
  const html = `<p>${meta.map(([k, v]) => `<b>${esc(k)}:</b> ${esc(v)}`).join("<br>")}</p>` +
    answers.map(([q, a]) => `<p><b>${esc(q)}</b><br><span style="white-space:pre-wrap">${esc(a)}</span></p>`).join("");
  const text = meta.map(([k, v]) => `${k}: ${v}`).join("\n") + "\n\n" + answers.map(([q, a]) => `${q}\n${a}`).join("\n\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: "marinaravliuk.com <noreply@marinaravliuk.com>",
      to: [env.CONTACT_TO],
      ...(email ? { reply_to: email } : {}),
      subject: `Новий відгук з сайту: ${name}${project ? " · " + project : ""}`,
      html, text,
    }),
  });
  if (!res.ok) return json({ ok: false, error: "send" }, 502);
  return json({ ok: true });
}
