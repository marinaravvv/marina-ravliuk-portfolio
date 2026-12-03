// Subscription list is deliberately separate from anonymous reading metrics.
const ORIGIN = 'https://marinaravliuk.com';
const LIVE = new Set(['marinaravliuk.com','www.marinaravliuk.com']);
const CONSENT_VERSION = 'weekly-column-v1';
const HOUR = 3600 * 1000;
const copy = {
  uk:{subject:'Підтвердіть підписку на мою колонку',intro:'Ви залишили свою адресу, щоб отримувати мої нові тексти щотижня.',confirm:'Підтвердити підписку',ignore:'Якщо це були не ви, просто проігноруйте лист. Посилання діє 48 годин.',yes:'Дякую! Тепер ви підписані на мою колонку.',unsub:'Відписатися від колонки',bye:'Ви відписалися. Більше не надсилатиму нові колонки на цю адресу.',invalid:'Це посилання недійсне або вже використане. За потреби підпишіться знову.',back:'До щоденника',sent:'Перевірте пошту, щоб підтвердити підписку, якщо ви ще не підписані.',error:'Поки не вдалося оформити підписку. Спробуйте пізніше.',preview:'Це чернетка. Лист не надіслано.'},
  en:{subject:'Confirm your subscription to my column',intro:'You left your email address to receive my new writing each week.',confirm:'Confirm subscription',ignore:'If you didn’t request this, just ignore this email. The link expires in 48 hours.',yes:'Thank you! You’re now subscribed to my column.',unsub:'Unsubscribe from the column',bye:'You have unsubscribed. I won’t send new columns to this address.',invalid:'This link is invalid or has already been used. You can subscribe again if you like.',back:'Back to the diary',sent:'If you’re not already subscribed, check your inbox to confirm.',error:'I couldn’t complete the subscription. Please try again later.',preview:'This is a preview. No email was sent.'},
  it:{subject:'Conferma l’iscrizione alla mia rubrica',intro:'Hai lasciato il tuo indirizzo per ricevere i miei nuovi testi ogni settimana.',confirm:'Conferma l’iscrizione',ignore:'Se non sei stata o stato tu, ignora questa email. Il link scade tra 48 ore.',yes:'Grazie! Ora riceverai i nuovi testi della mia rubrica.',unsub:'Disiscriviti dalla rubrica',bye:'Iscrizione annullata. Non ti invierò più gli articoli a questo indirizzo.',invalid:'Questo link non è valido o è già stato utilizzato. Se vuoi, iscriviti di nuovo.',back:'Torna al diario',sent:'Se non sei già iscritta o iscritto, controlla la posta per confermare.',error:'Non è stato possibile completare l’iscrizione. Riprova più tardi.',preview:'Questa è un’anteprima. Nessuna email è stata inviata.'},
  ru:{subject:'Подтвердите подписку на мою колонку',intro:'Вы оставили адрес, чтобы получать мои новые тексты каждую неделю.',confirm:'Подтвердить подписку',ignore:'Если это были не вы, просто проигнорируйте письмо. Ссылка действует 48 часов.',yes:'Спасибо! Теперь вы подписаны на мою колонку.',unsub:'Отписаться от колонки',bye:'Вы отписались. Больше не буду присылать новые колонки на этот адрес.',invalid:'Эта ссылка недействительна или уже использована. При желании подпишитесь снова.',back:'К дневнику',sent:'Если вы ещё не подписаны, проверьте почту и подтвердите подписку.',error:'Не удалось оформить подписку. Попробуйте позже.',preview:'Это предварительная версия. Письмо не отправлено.'},
};
const langOf = value => Object.hasOwn(copy, value) ? value : 'uk';
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const headers = {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'strict-origin','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};
const randomToken = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), x=>x.toString(16).padStart(2,'0')).join('');
async function hash(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),x=>x.toString(16).padStart(2,'0')).join('');}
const validToken = v => typeof v==='string' && /^[a-f0-9]{64}$/.test(v);
const pathFor = lang => (lang==='uk'?'':'/'+lang)+'/journal';
function page(lang,message,action='',token='',status=200){
  const c=copy[lang];
  const form=action?`<form method="post" action="/api/newsletter"><input type="hidden" name="action" value="${esc(action)}"><input type="hidden" name="token" value="${esc(token)}"><input type="hidden" name="lang" value="${lang}"><button type="submit">${esc(action==='confirm'?c.confirm:c.unsub)}</button></form>`:'';
  return new Response(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(message)}</title><style>body{background:#f6f2ea;color:#302219;font:17px/1.65 system-ui,sans-serif;max-width:38rem;margin:10vh auto;padding:24px}h1{font-size:clamp(26px,5vw,42px);line-height:1.2}button{padding:14px 24px;background:#302219;color:#fff;border:0;cursor:pointer;font:inherit}a{color:#302219}small{letter-spacing:.12em}form{margin:20px 0}</style><small>MARINA RAVLIUK</small><h1>${esc(message)}</h1>${form}<p><a href="${pathFor(lang)}">← ${esc(c.back)}</a></p></html>`,{status,headers});
}
function response(request,lang,key,status=200){
  if(request.headers.get('accept')?.includes('application/json'))return new Response(JSON.stringify({ok:status<400,preview:key==='preview'}),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
  return page(lang,copy[lang][key],'','',status);
}
export async function onRequestGet({request}){
  const url=new URL(request.url);const lang=langOf(url.searchParams.get('lang'));const action=url.searchParams.get('action');const token=url.searchParams.get('token');
  if(!['confirm','unsubscribe'].includes(action)||!validToken(token))return page(lang,copy[lang].invalid,'','',400);
  // GET never changes subscriber state, preventing link scanners from confirming a subscription.
  return page(lang,action==='confirm'?copy[lang].confirm:copy[lang].unsub,action,token);
}
export async function onRequestPost({request,env}){
  const url=new URL(request.url);const origin=request.headers.get('origin');
  const fetchSite=request.headers.get('sec-fetch-site');
  if(fetchSite==='cross-site'||(origin&&origin!=='null'&&origin!==url.origin))return new Response(null,{status:403});
  let f;try{const body=await request.text();if(body.length>2048)return new Response(null,{status:413});f=new URLSearchParams(body);}catch{return new Response(null,{status:400});}
  const lang=langOf(f.get('lang'));const c=copy[lang];const action=f.get('action');
  // Same-origin browser form navigation can serialize Origin as null under some
  // privacy policies. Only capability-token actions can use that fallback.
  if(origin!==url.origin&&!(fetchSite==='same-origin'&&['confirm','unsubscribe'].includes(action)&&validToken(f.get('token'))))return page(lang,c.invalid,'','',403);
  if(!LIVE.has(url.hostname)){return response(request,lang,'preview');}
  if(!env.NEWSLETTER)return response(request,lang,'error',503);
  const db=env.NEWSLETTER;
  if(action==='confirm'||action==='unsubscribe'){
    const token=f.get('token');if(!validToken(token))return page(lang,c.invalid,'','',400);
    if(action==='confirm'){
      const r=await db.prepare('UPDATE newsletter_subscribers SET confirmed_at=?,confirm_hash=NULL WHERE confirm_hash=? AND confirmed_at IS NULL AND expires_at>=?').bind(Date.now(),await hash(token),Date.now()).run();
      return page(lang,r.meta.changes?c.yes:c.invalid,'','',r.meta.changes?200:400);
    }
    await db.prepare('DELETE FROM newsletter_subscribers WHERE subscriber_id=?').bind(token).run();
    return page(lang,c.bye);
  }
  if(!env.RESEND_API_KEY)return response(request,lang,'error',503);
  if(f.get('website'))return response(request,lang,'sent');
  const email=(f.get('email')||'').trim().toLowerCase();
  if(f.get('consent')!=='yes'||email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||email.split('@').length!==2)return response(request,lang,'error',400);
  const now=Date.now(),token=randomToken(),tokenHash=await hash(token),id=randomToken();
  // Unconfirmed expired requests are cleaned opportunistically; active subscribers are never touched.
  await db.prepare('DELETE FROM newsletter_subscribers WHERE confirmed_at IS NULL AND expires_at < ?').bind(now).run();
  const old=await db.prepare('SELECT confirmed_at,requested_at FROM newsletter_subscribers WHERE email=?').bind(email).first();
  if(old&&(old.confirmed_at||old.requested_at>now-HOUR))return response(request,lang,'sent');
  // Global confirmation-mail cap protects the shared sending allowance. A repeat address can receive at most one per hour.
  const day=new Date(now).toISOString().slice(0,10);
  const budget=await db.prepare('INSERT INTO newsletter_limits(day,count) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET count=count+1 WHERE count<40 RETURNING count').bind(day).first();
  if(!budget)return response(request,lang,'error',429);
  const row=await db.prepare('INSERT INTO newsletter_subscribers(subscriber_id,email,language,confirm_hash,requested_at,expires_at,consent_version) VALUES(?,?,?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET language=excluded.language,confirm_hash=excluded.confirm_hash,requested_at=excluded.requested_at,expires_at=excluded.expires_at,consent_version=excluded.consent_version WHERE confirmed_at IS NULL AND requested_at<=? RETURNING subscriber_id').bind(id,email,lang,tokenHash,now,now+48*HOUR,CONSENT_VERSION,now-HOUR).first();
  if(!row)return response(request,lang,'sent');
  const link=`${ORIGIN}/api/newsletter?action=confirm&lang=${lang}&token=${token}`;
  let delivery;
  try{delivery=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':`newsletter-confirm-${tokenHash}`},body:JSON.stringify({from:'Marina Ravliuk <noreply@marinaravliuk.com>',to:[email],subject:c.subject,html:`<div style="font:16px/1.6 Arial,sans-serif;max-width:560px;color:#302219"><p>MARINA RAVLIUK</p><p>${esc(c.intro)}</p><p><a href="${esc(link)}" style="display:inline-block;padding:13px 20px;background:#302219;color:white;text-decoration:none">${esc(c.confirm)}</a></p><p>${esc(c.ignore)}</p></div>`,text:`${c.intro}\n\n${c.confirm}: ${link}\n\n${c.ignore}`})});}catch{}
  if(!delivery?.ok){await db.prepare('DELETE FROM newsletter_subscribers WHERE confirm_hash=? AND confirmed_at IS NULL').bind(tokenHash).run();return response(request,lang,'error',502);}
  return response(request,lang,'sent');
}
