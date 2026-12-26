import assert from 'node:assert/strict';
import {API,BASE} from '../src/protocol.js';
import {HSTS} from '../src/transport.js';
for(const path of ['/1',BASE,`${BASE}?lang=pl`,`${BASE}embed/`,`${BASE}client.js`,`${BASE}styles.css`,`${BASE}open/${'a'.repeat(32)}`,API,'/tools/1pwd/','/tools/']) {
  for(const method of ['GET','HEAD']) {
    const response=await fetch(`http://890.by${path}`,{method,redirect:'manual'});
    assert.equal(response.status,308,`${method} HTTP ${path}`);
    assert.equal(response.headers.get('Location'),`https://890.by${path}`);
    await response.body?.cancel();
  }
  const https=await fetch(`https://890.by${path}`,{redirect:'manual'});
  assert.equal(https.headers.get('Strict-Transport-Security'),HSTS,path);
  console.log(JSON.stringify({path,http:308,https:https.status,hsts:HSTS}));
  await https.body?.cancel();
}
const rejected=await fetch(`http://890.by${API}`,{method:'POST',body:'{}',redirect:'manual'});
assert.equal(rejected.status,403);assert.equal(rejected.headers.get('Location'),null);
console.log('HTTP POST rejected without redirecting the request body.');
