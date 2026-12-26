import test from 'node:test';
import assert from 'node:assert/strict';
import { validPayload, validId } from '../src/protocol.js';
import { Secret } from '../src/worker.js';
import worker from '../src/worker.js';

const payload = {version:1,ttl:300,iv:'a'.repeat(16),ciphertext:'b'.repeat(24)};
test('short links redirect on the same origin and only retain supported languages',async()=>{
  for (const [path, suffix] of [['/1',''],['/1/',''],['/1?lang=pl','?lang=pl'],['/1?lang=bad&next=https://example.com','']]) {
    const response = await worker.fetch(new Request(`https://890.by${path}`),{});
    assert.equal(response.status,302);
    assert.equal(response.headers.get('Location'),`https://890.by/tools/one-time-password/${suffix}`);
    assert.equal(response.headers.get('Cache-Control'),'no-store');
  }
});
test('reject plaintext, extra fields, invalid TTL and unbounded ciphertext',()=>{
  assert.ok(validPayload(payload));
  for(const maxViews of [1,2,3])assert.ok(validPayload({...payload,maxViews}));
  for(const maxViews of [0,4,-1,1.5,'3',null])assert.ok(!validPayload({...payload,maxViews}));
  for (const extra of [{plaintext:'secret'},{ttl:0},{ttl:'300'},{version:2},{iv:'x'},{ciphertext:'a'.repeat(12000)}])
    assert.ok(!validPayload({...payload,...extra}));
  assert.ok(!validId('../secret'));
  assert.ok(validId('x'.repeat(32)));
});

// Models the storage API for TTL and deletion behavior. Runtime concurrency is tested in Playwright.
function fixture() {
  const data = new Map(); let alarm = null;
  const storage = {
    get:async k=>data.get(k), put:async(k,v)=>data.set(k,v),delete:async k=>data.delete(k),
    setAlarm:async t=>{alarm=t;},deleteAlarm:async()=>{alarm=null;},deleteAll:async()=>{data.clear();alarm=null;},
    transaction:async fn=>fn(storage)
  };
  return {secret:new Secret({storage}), data, getAlarm:()=>alarm};
}
test('expired records cannot be retrieved even if alarm execution is delayed',async()=>{
  const f=fixture();f.data.set('payload',{...payload,expiresAt:Date.now()-1});
  const response=await f.secret.fetch(new Request('https://internal/consume',{method:'POST'}));
  assert.equal(response.status,404);assert.equal(f.data.size,0);
});
test('alarm removes unused records and retrieval deletes before returning',async()=>{
  const f=fixture();
  await f.secret.fetch(new Request('https://internal/create',{method:'POST',body:JSON.stringify(payload)}));
  assert.ok(f.getAlarm()>Date.now());
  assert.equal((await f.secret.fetch(new Request('https://internal/consume',{method:'POST'}))).status,200);
  assert.equal(f.data.size,0);assert.equal(f.getAlarm(),null);
  assert.equal((await f.secret.fetch(new Request('https://internal/consume',{method:'POST'}))).status,404);
  f.data.set('payload',payload);await f.secret.alarm();assert.equal(f.data.size,0);
});
test('three deliveries keep the original expiry and alarm until the last delivery',async()=>{
  const f=fixture();
  await f.secret.fetch(new Request('https://internal/create',{method:'POST',body:JSON.stringify({...payload,maxViews:3})}));
  const expiry=f.getAlarm();
  for(const expected of [2,1,0]){
    const r=await f.secret.fetch(new Request('https://internal/consume',{method:'POST'}));
    assert.equal(r.status,200);const record=await r.json();assert.equal(record.remainingViews,expected);assert.equal(record.expiresAt,expiry);
    assert.equal(f.getAlarm(),expected>0?expiry:null);
  }
  assert.equal((await f.secret.fetch(new Request('https://internal/consume',{method:'POST'}))).status,404);
});
test('429 is returned before storage access and supplies Retry-After',async()=>{
  const response=await worker.fetch(new Request('https://890.by/tools/one-time-password/api/secrets/id',{method:'POST',headers:{Origin:'https://890.by','Content-Type':'application/json'},body:'{}'}),{LIMITER:{limit:async()=>({success:false})}});
  assert.equal(response.status,429);assert.equal(response.headers.get('Retry-After'),'60');
});
