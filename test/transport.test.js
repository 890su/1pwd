import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import {API,BASE} from '../src/protocol.js';
import {HSTS} from '../src/transport.js';
test('HTTP GET and HEAD redirect before storage or assets access, preserving path and query',async()=>{
  for(const path of ['/1',`${BASE}?lang=ru`,`${BASE}embed/`,`${BASE}client.js`,`${BASE}open/${'a'.repeat(32)}`,API]) {
    for(const method of ['GET','HEAD']) {
      const response=await worker.fetch(new Request(`http://890.by${path}`,{method}),{});
      assert.equal(response.status,308);assert.equal(response.headers.get('Location'),`https://890.by${path}`);
      assert.equal(await response.text(),'');assert.equal(response.headers.get('Strict-Transport-Security'),null);
    }
  }
});
test('HTTP mutation is rejected without consuming a secret or redirecting the body',async()=>{
  const response=await worker.fetch(new Request(`http://890.by${API}/${'a'.repeat(32)}`,{method:'POST',body:'{}'}),{});
  assert.equal(response.status,403);assert.equal(response.headers.get('Location'),null);
});
test('HTTPS success, redirects, errors, assets and description all carry HSTS',async()=>{
  for(const path of [BASE,'/1','/not-found',API,`${BASE}client.js`,'/tools/1pwd/']) {
    const response=await worker.fetch(new Request(`https://890.by${path}`),{
      SITE_THEME:'890by',ASSETS:{fetch:async()=>new Response('asset')}
    });
    assert.equal(response.headers.get('Strict-Transport-Security'),HSTS);
  }
});
test('loopback HTTP development continues to work without HSTS',async()=>{
  const response=await worker.fetch(new Request(`http://127.0.0.1:8787${BASE}`),{});
  assert.equal(response.status,200);assert.equal(response.headers.get('Strict-Transport-Security'),null);
});
