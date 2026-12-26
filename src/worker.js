import {requireHttps, transportHeaders} from './transport.js';
import { BASE, API, MAX_BODY, validId, validPayload, json } from './protocol.js';
import { page } from './page.js';
import { CSS } from './styles.js';
import {withSite, aboutPage} from './site-890by.js';
import {catalogProps, CATALOG_CARD} from './catalog.js';

const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'";
function secure(response, embedded = false) {
  const headers = new Headers(response.headers);
  headers.set('Content-Security-Policy', embedded ? CSP.replace("frame-ancestors 'none'", "frame-ancestors 'self' https:") : CSP);
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  return new Response(response.body, {status: response.status, headers});
}
async function readLimited(request) {
  if (!request.body) throw new Error('body');
  const reader = request.body.getReader();
  let length = 0;
  const chunks = [];
  while (true) {
    const {value, done} = await reader.read();
    if (done) break;
    length += value.length;
    if (length > MAX_BODY) { await reader.cancel(); throw new Error('size'); }
    chunks.push(value);
  }
  const result = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {result.set(chunk, offset); offset += chunk.length;}
  return JSON.parse(new TextDecoder().decode(result));
}
export default {
  async fetch(request, env) {
    const redirect=requireHttps(request);
    if(redirect)return redirect;
    try {return transportHeaders(await handleRequest(request,env),request);}
    catch {return transportHeaders(secure(json({error:'unavailable'},503)),request);}
  }
};
async function handleRequest(request, env) {
    const url = new URL(request.url);
    const embedded = url.pathname === `${BASE}embed/`;
    if (env.SITE_THEME === '890by' && url.pathname === '/tools/') {
      const forwarded=new Request(request);
      forwarded.headers.delete('If-None-Match');forwarded.headers.delete('If-Modified-Since');
      const original=await fetch(forwarded);
      const html=await original.text();
      const headers=new Headers(original.headers);headers.delete('ETag');headers.delete('Content-Length');headers.set('Cache-Control','no-cache');
      const response=new Response(html,{status:original.status,headers});
      if(html.includes('href="/tools/1pwd/"'))return response;
      let patched=false;
      return new HTMLRewriter()
        .on('astro-island[component-url*="FilteredToolsList"]',{element(element){
          let props;try{props=catalogProps(element.getAttribute('props'));}catch{return;}
          element.setAttribute('props',props);
          element.setAttribute('data-original-renderer',element.getAttribute('renderer-url'));
          element.setAttribute('renderer-url',`${BASE}catalog-renderer.js`);
          patched=true;
        }})
        .on('astro-island[component-url*="FilteredToolsList"] > div.grid',{element(element){if(patched)element.prepend(CATALOG_CARD,{html:true});}})
        .transform(response);
    }
    if (env.SITE_THEME === '890by' && url.pathname === '/tools/1pwd/') {
      const response=secure(new Response(aboutPage(),{headers:{'Content-Type':'text/html; charset=utf-8'}}));
      response.headers.delete('X-Robots-Tag');return response;
    }
    if(env.SITE_THEME==='890by' && url.pathname.startsWith('/tools/') && !url.pathname.startsWith(BASE))return fetch(request);
    try { return secure(await route(request, env, url), embedded); }
    catch { return secure(json({error: 'unavailable'}, 503)); }
}
async function route(request, env, url) {
  if (url.pathname.startsWith(API)) {
    if (request.method !== 'POST') return json({error: 'method'}, 405);
    if (request.headers.get('Origin') !== url.origin ||
        request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return json({error: 'origin'}, 403);
    const ip = request.headers.get('CF-Connecting-IP') || 'local';
    if (!(await env.LIMITER.limit({key: `${url.hostname}:${ip}`})).success) {
      const response=json({error: 'rate_limit'}, 429);response.headers.set('Retry-After','60');return response;
    }
    if (url.pathname === API) {
      let payload;
      try { payload = await readLimited(request); } catch { return json({error: 'invalid_body'}, 400); }
      if (!validPayload(payload)) return json({error: 'invalid_body'}, 400);
      const bytes = crypto.getRandomValues(new Uint8Array(24));
      const id = btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_');
      const stub = env.SECRETS.get(env.SECRETS.idFromName(`${url.hostname}:${id}`));
      const response = await stub.fetch(new Request('https://internal/create', {method: 'POST', body: JSON.stringify(payload)}));
      if (!response.ok) return json({error: 'unavailable'}, 503);
      return json({id, expiresAt: (await response.json()).expiresAt,maxViews:payload.maxViews??1}, 201);
    }
    const id = url.pathname.slice(API.length + 1);
    if (!validId(id) || url.pathname !== `${API}/${id}`) return json({error: 'missing'}, 404);
    const stub = env.SECRETS.get(env.SECRETS.idFromName(`${url.hostname}:${id}`));
    return stub.fetch(new Request('https://internal/consume', {method: 'POST'}));
  }
  if (!['GET', 'HEAD'].includes(request.method)) return json({error:'method'}, 405);
  if (url.pathname === '/1' || url.pathname === '/1/') {
    const target = new URL(BASE, url.origin);
    const language = url.searchParams.get('lang');
    if (['en', 'pl', 'ru', 'uk'].includes(language)) target.searchParams.set('lang', language);
    return Response.redirect(target.href, 302);
  }
  if (url.pathname === '/') return Response.redirect(`${url.origin}${BASE}?lang=en`, 302);
  if ([`${BASE}client.js`,`${BASE}890by.css`,`${BASE}890by-app.css`,`${BASE}890by-init.js`,`${BASE}890by-menu.js`,`${BASE}catalog-renderer.js`].includes(url.pathname)) return env.ASSETS.fetch(request);
  if (url.pathname === `${BASE}styles.css`) return new Response(CSS, {headers:{'Content-Type':'text/css; charset=utf-8'}});
  const isOpen = url.pathname.startsWith(`${BASE}open/`);
  if (url.pathname !== BASE && url.pathname !== `${BASE}embed/` && !(isOpen && validId(url.pathname.slice(`${BASE}open/`.length)))) return new Response('Not found', {status:404});
  let html=page(url, isOpen, env.DEFAULT_LANGUAGE);
  if(env.SITE_THEME==='890by'&&!url.pathname.endsWith('/embed/'))html=withSite(html);
  return new Response(request.method === 'HEAD' ? null : html, {headers:{'Content-Type':'text/html; charset=utf-8'}});
}

// Every retrieval decrements the allowance atomically before returning ciphertext.
export class Secret {
  constructor(ctx) { this.ctx = ctx; }
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === '/create') {
      const p = await request.json();
      const expiresAt = Date.now() + p.ttl * 1000;
      const created = await this.ctx.storage.transaction(async tx => {
        if (await tx.get('payload')) return false;
        await tx.put('payload', {version:1, iv:p.iv, ciphertext:p.ciphertext, expiresAt,maxViews:p.maxViews??1,remainingViews:p.maxViews??1});
        await tx.setAlarm(expiresAt);
        return true;
      });
      return json({expiresAt}, created ? 201 : 409);
    }
    if (path !== '/consume') return json({error:'missing'},404);
    const payload = await this.ctx.storage.transaction(async tx => {
      const stored = await tx.get('payload');
      if (!stored) return null;
      const available=stored.remainingViews??1;
      if(stored.expiresAt<=Date.now() || available<=0){await tx.delete('payload');await tx.deleteAlarm();return null;}
      const remainingViews=available-1;
      if(remainingViews===0){await tx.delete('payload');await tx.deleteAlarm();}
      else await tx.put('payload',{...stored,remainingViews});
      return {...stored,maxViews:stored.maxViews??1,remainingViews};
    });
    return payload ? json(payload) : json({error:'missing'},404);
  }
  async alarm() { await this.ctx.storage.deleteAll(); }
}
