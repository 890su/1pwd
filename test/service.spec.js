import {test,expect} from '@playwright/test';
const base='/tools/one-time-password/';const api=`${base}api/secrets`;
const origin='http://127.0.0.1:8787';
const headers={Origin:origin,'Content-Type':'application/json'};
const payload={version:1,ttl:300,iv:'a'.repeat(16),ciphertext:'b'.repeat(24)};
test.beforeEach(async({context},info)=>{await context.setExtraHTTPHeaders({'CF-Connecting-IP':`192.0.2.${info.line%200+1}`});});
test('real Durable Object permits exactly one of 12 concurrent consumers',async({request})=>{
  const created=await request.post(api,{headers,data:payload});expect(created.status()).toBe(201);
  const {id}=await created.json();
  expect((await request.get(`${api}/${id}`)).status()).toBe(405);
  const results=await Promise.all(Array.from({length:12},()=>request.post(`${api}/${id}`,{headers,data:{}})));
  expect(results.filter(r=>r.status()===200)).toHaveLength(1);
  expect(results.filter(r=>r.status()===404)).toHaveLength(11);
});
test('cross-origin API access, invalid payloads and oversized bodies are rejected',async({request})=>{
  expect((await request.post(api,{headers:{...headers,Origin:'https://other.example'},data:payload})).status()).toBe(403);
  expect((await request.post(api,{headers,data:{...payload,plaintext:'do not store'}})).status()).toBe(400);
  expect((await request.post(api,{headers,data:'x'.repeat(20000)})).status()).toBe(400);
});
test('browser encryption round trip, preview and explicit single retrieval',async({page,context})=>{
  const plaintext='Example password / тест 🔑';let posted;
  page.on('request',r=>{if(r.url().endsWith(api))posted=r.postDataJSON();});
  await page.goto(`${base}?lang=en`);await page.locator('#secret').fill(plaintext);
  await page.locator('#submit').click();await expect(page.locator('#result')).toBeVisible();
  const link=await page.locator('#link').inputValue();expect(link).toContain('#');
  expect(Object.keys(posted).sort()).toEqual(['ciphertext','iv','maxViews','ttl','version']);
  expect(posted.maxViews).toBe(1);
  expect(JSON.stringify(posted)).not.toContain(plaintext);
  expect(await page.locator('#secret').inputValue()).toBe('');
  const recipient=await context.newPage();await recipient.goto(link);
  expect(recipient.url()).not.toContain('#');await expect(recipient.locator('#opened')).toBeHidden();
  await recipient.locator('#reveal').click();await expect(recipient.locator('#received')).toHaveValue(plaintext);
  const repeat=await context.newPage();await repeat.goto(link);await repeat.locator('#reveal').click();
  await expect(repeat.locator('#status')).toContainText('retrieval limit');
});
test('real Durable Object permits exactly three concurrent deliveries when selected',async({request})=>{
  const isolated={...headers,'CF-Connecting-IP':'192.0.2.202'};
  const created=await request.post(api,{headers:isolated,data:{...payload,maxViews:3}});expect(created.status()).toBe(201);
  const {id}=await created.json();const results=await Promise.all(Array.from({length:10},()=>request.post(`${api}/${id}`,{headers:isolated,data:{}})));
  expect(results.filter(r=>r.status()===200)).toHaveLength(3);expect(results.filter(r=>r.status()===404)).toHaveLength(7);
  const delivered=await Promise.all(results.filter(r=>r.status()===200).map(r=>r.json()));
  expect(delivered.map(r=>r.remainingViews).sort()).toEqual([0,1,2]);
});
test('three-view UI link delivers three times and the fourth is rejected',async({page,context})=>{
  await page.goto(`${base}?lang=en`);await page.locator('#secret').fill('Three delivery example');await page.locator('#max-views').selectOption('3');await page.locator('#submit').click();await expect(page.locator('#result')).toBeVisible();
  await expect(page.locator('#result-views')).toHaveText('3');const link=await page.locator('#link').inputValue();
  for(const remaining of [2,1,0]){
    const recipient=await context.newPage();await recipient.goto(link);await recipient.locator('#reveal').click();await expect(recipient.locator('#received')).toHaveValue('Three delivery example');
    await expect(recipient.locator('#status')).toContainText(remaining>0?`Remaining retrievals: ${remaining}`:'removed');
  }
  const fourth=await context.newPage();await fourth.goto(link);await fourth.locator('#reveal').click();await expect(fourth.locator('#status')).toContainText('retrieval limit');
});
test('manual retry after 429 preserves the key and does not reload the receiver',async({page,context})=>{
  await page.goto(`${base}?lang=en`);await page.locator('#secret').fill('Retry example');await page.locator('#submit').click();await expect(page.locator('#result')).toBeVisible();const link=await page.locator('#link').inputValue();
  const recipient=await context.newPage();let attempts=0;
  await recipient.route(`**${api}/*`,async route=>{attempts++;if(attempts===1)await route.fulfill({status:429,headers:{'Content-Type':'application/json','Retry-After':'1'},body:'{"error":"rate_limit"}'});else await route.continue();});
  await recipient.goto(link);await recipient.locator('#reveal').click();await expect(recipient.locator('#status')).toContainText('Too many');
  await expect(recipient.locator('#reveal')).toBeEnabled();await recipient.locator('#reveal').click();await expect(recipient.locator('#received')).toHaveValue('Retry example');expect(attempts).toBe(2);
});
test('receiver pages deny framing; embed allows HTTPS ancestors and preserves language',async({request,page})=>{
  const receiver=await request.get(`${base}open/${'a'.repeat(32)}`);
  expect(receiver.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(receiver.headers()['x-robots-tag']).toContain('noindex');
  const embed=await request.get(`${base}embed/?lang=pl`);
  expect(embed.headers()['content-security-policy']).toContain("frame-ancestors 'self' https:");
  expect(embed.headers()['cache-control']).toBe('no-store');
  await page.goto(`${base}embed/?lang=pl`);await expect(page.locator('html')).toHaveAttribute('lang','pl');
  await expect(page.locator('#create')).toBeVisible();
});
test('opening password stays in the browser and a wrong password does not consume the link',async({page,context})=>{
  let consumption=0;
  context.on('request',r=>{if(r.method()==='POST'&&r.url().includes(api+'/'))consumption++;});
  await page.goto(`${base}?lang=en`);await page.locator('#secret').fill('Protected synthetic message');
  await page.locator('#opening-password').fill('Example opening passphrase 2026');
  await page.locator('#submit').click();await expect(page.locator('#result')).toBeVisible();
  const link=await page.locator('#link').inputValue();expect(link).toContain('#p1.');expect(link).not.toContain('Example');
  const recipient=await context.newPage();await recipient.goto(link);
  await recipient.locator('#open-password').fill('wrong');await recipient.locator('#reveal').click();
  await expect(recipient.locator('#status')).toContainText('Incorrect');expect(consumption).toBe(0);
  await recipient.locator('#open-password').fill('Example opening passphrase 2026');await recipient.locator('#reveal').click();
  await expect(recipient.locator('#received')).toHaveValue('Protected synthetic message');expect(consumption).toBe(1);
});
test('all four locales fit mobile and desktop and load without script errors',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for (const lang of ['en','pl','ru','uk']) for(const width of [320,768,1280,1920]) {
    await page.setViewportSize({width,height:1000});await page.goto(`${base}?lang=${lang}`);
    await expect(page.locator('html')).toHaveAttribute('lang',lang);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
  await page.setViewportSize({width:1280,height:960});await page.goto(`${base}?lang=ru`);
  await page.screenshot({path:'reports/preview-ru-desktop.png',fullPage:true});
  await page.goto(`${base}?lang=en`);await page.screenshot({path:'reports/preview-en-desktop.png'});
  await page.setViewportSize({width:320,height:900});await page.goto(`${base}?lang=en`);
  await page.screenshot({path:'reports/preview-en-mobile.png',fullPage:true});
});
test('a different HTTPS website can embed and create a one-byte secret',async({page,context,request})=>{
  // Simulate two HTTPS origins while proxying the service to the real local Worker.
  // This avoids browsers blocking an HTTPS page's access to loopback HTTP frames.
  const service='https://secrets.test';
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const browserErrors=[];page.on('console',message=>{if(message.type()==='error')browserErrors.push(message.text());});
  await context.route(`${service}/**`,async route=>{
    const incoming=route.request();const forwardedHeaders={...incoming.headers()};
    forwardedHeaders['cf-connecting-ip']='192.0.2.77';
    if(forwardedHeaders.origin) forwardedHeaders.origin=origin;
    const response=await request.fetch(incoming.url().replace(service,origin),{
      method:incoming.method(),headers:forwardedHeaders,data:incoming.postDataBuffer() || undefined
    });
    await route.fulfill({response});
  });
  await page.route('https://embedder.test/', route=>route.fulfill({
    contentType:'text/html',body:`<!doctype html><html><body><iframe title="1pwd" src="${service}${base}embed/?lang=en" sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox" allow="clipboard-write" style="width:100%;height:1000px"></iframe></body></html>`
  }));
  await page.goto('https://embedder.test/');const frame=page.frameLocator('iframe');
  expect(errors).toEqual([]);
  expect(browserErrors).toEqual([]);
  await expect(frame.locator('#secret')).toBeVisible();await frame.locator('#secret').fill('x');
  await frame.locator('#submit').click();await expect(frame.locator('#result')).toBeVisible();
  const link=await frame.locator('#link').inputValue();expect(link).toContain(`${service}${base}open/`);
  expect(await page.evaluate(()=>{try{document.querySelector('iframe').contentWindow.document.body;return false;}catch{return true;}})).toBe(true);
  const receiver=await context.newPage();await receiver.goto(link);await receiver.locator('#reveal').click();
  await expect(receiver.locator('#received')).toHaveValue('x');
  await page.goto('https://embedder.test/');
  await page.screenshot({path:'reports/preview-embed.png',fullPage:true});
});
