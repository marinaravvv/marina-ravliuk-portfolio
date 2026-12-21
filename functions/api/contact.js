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
  try { data = (request.headers.get("content-type") || "").includes("application/json") ? await request.json() : Object.fromEntries(await request.formData()); } catch { return json({ ok: false, error: "format" }, 400); }

  if (!data || typeof data !== "object" || Array.isArray(data)) return json({ ok: false, error: "format" }, 400);

  // Honeypot: real people never fill this hidden field.
  if (data.website) return json({ ok: true });

  const name = String(data.name || "").trim().slice(0, MAX.name);
  const email = String(data.email || "").trim().slice(0, MAX.email);
  const message = String(data.message || "").trim().slice(0, MAX.message);
  const lang = String(data.lang || "").slice(0, 5);
  const Q = {
    q_task: ["Тема", { agent: "AI-агент або асистент", automation: "Автоматизація та AI", platform: "Цифровий продукт або сайт", assessment: "Бізнес-процеси та стратегія", care: "Впровадження та супровід", collaboration: "Співпраця", unsure: "Щось інше", messages: "Листи й повідомлення клієнтам", leads: "Заявки й CRM", docs: "Документи й звіти", data: "Перенесення даних між сервісами", other: "Інше" }],
    q_people: ["Розмір команди", { "1": "1 людина", "2-5": "2–5 людей", "6+": "6+ людей" }],
    q_freq: ["Коли почати", { now: "Зараз", month: "Протягом місяця", exploring: "Поки дивиться", daily: "Щодня", weekly: "Щотижня", monthly: "Щомісяця" }],
  };
  const answers = Object.entries(Q).map(([k, [label, opts]]) => [label, Object.hasOwn(opts, String(data[k] || "")) ? opts[String(data[k])] : ""]).filter(([, v]) => v);
  const quick = answers.map(([l, v]) => `${l}: ${v}`).join("\n");
  if (!name || !(message || (String(data.form_version) !== "2" && Object.hasOwn(Q.q_task[1], String(data.q_task || "")))) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "fields" }, 400);
  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return json({ ok: false, error: "config" }, 500);

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: "marinaravliuk.com <noreply@marinaravliuk.com>",
      to: [env.CONTACT_TO],
      reply_to: email,
      subject: `Нове повідомлення з сайту: ${name}`,
      html: `<p><b>Ім'я:</b> ${esc(name)}<br><b>Email:</b> ${esc(email)}<br><b>Мова сайту:</b> ${esc(lang)}</p>${quick ? `<p><b>Деталі запиту</b><br>${answers.map(([l, v]) => `${esc(l)}: ${esc(v)}`).join("<br>")}</p>` : ""}<p style="white-space:pre-wrap">${esc(message || "(без коментаря)")}</p>`,
      text: `Ім'я: ${name}\nEmail: ${email}\nМова сайту: ${lang}\n\n${quick ? quick + "\n\n" : ""}${message || "(без коментаря)"}`,
    }),
  });
  if (!res.ok) return json({ ok: false, error: "send" }, 502);
  return json({ ok: true });
}
