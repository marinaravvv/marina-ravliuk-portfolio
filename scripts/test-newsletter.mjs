import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { onRequestGet, onRequestPost } from '../functions/api/newsletter.js';

const db=new DatabaseSync(':memory:');
db.exec(await readFile(new URL('./newsletter-schema.sql',import.meta.url),'utf8'));
const adapter={prepare(sql){const stmt=db.prepare(sql);return {bind(...args){return {async first(){return stmt.get(...args)||null;},async run(){return {meta:{changes:Number(stmt.run(...args).changes)}};}};}};}};
const env={NEWSLETTER:adapter,RESEND_API_KEY:'fake-test-key'};
const originalFetch=globalThis.fetch;
const messages=[];
globalThis.fetch=async (url,opts)=>{assert.equal(url,'https://api.resend.com/emails');messages.push(JSON.parse(opts.body));return new Response('{}',{status:200});};
const endpoint='https://marinaravliuk.com/api/newsletter';
const post=(params,host=endpoint,origin=new URL(host).origin)=>onRequestPost({request:new Request(host,{method:'POST',headers:{Origin:origin,Accept:'application/json'},body:new URLSearchParams(params)}),env});
try {
  const data={email:'reader@example.invalid',lang:'it',consent:'yes'};
  assert.equal((await post({...data,consent:'no'})).status,400);
  assert.equal((await post(data,endpoint,'https://other.example')).status,403);
  assert.equal((await post(data)).status,200);assert.equal(messages.length,1);
  assert.match(messages[0].subject,/Conferma/);
  const pending=db.prepare('SELECT * FROM newsletter_subscribers').get();
  assert.equal(pending.confirmed_at,null);assert.equal(pending.language,'it');
  const url=new URL(messages[0].text.match(/https:\/\/\S+/)[0]);
  assert.equal((await onRequestGet({request:new Request(url)})).status,200);
  assert.equal(db.prepare('SELECT confirmed_at FROM newsletter_subscribers').get().confirmed_at,null);
  const nav=(params,site='same-origin')=>onRequestPost({request:new Request(endpoint,{method:'POST',headers:{Origin:'null','Sec-Fetch-Site':site},body:new URLSearchParams(params)}),env});
  assert.equal((await nav(data)).status,403);
  const confirmation={action:'confirm',lang:'it',token:url.searchParams.get('token')};
  assert.equal((await nav(confirmation,'cross-site')).status,403);
  assert.equal((await nav(confirmation)).status,200);
  assert.ok(db.prepare('SELECT confirmed_at FROM newsletter_subscribers').get().confirmed_at);
  assert.equal((await post(data)).status,200);assert.equal(messages.length,1);
  assert.equal((await post({action:'confirm',lang:'it',token:url.searchParams.get('token')})).status,400);
  assert.equal((await post({action:'unsubscribe',lang:'it',token:pending.subscriber_id})).status,200);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM newsletter_subscribers').get().n,0);
  const preview=await post(data,'https://preview.marina-ravliuk-portfolio.pages.dev/api/newsletter');
  assert.deepEqual(await preview.json(),{ok:true,preview:true});assert.equal(messages.length,1);
  console.log('Newsletter: consent, origin, pending state, scanner-safe confirmation, duplicate, unsubscribe, preview isolation passed.');
}finally{globalThis.fetch=originalFetch;db.close();}
