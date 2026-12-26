import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogProps} from '../src/catalog.js';
test('catalogue entry survives HTML attribute encoding and is not duplicated',()=>{
  const raw=JSON.stringify({tags:[1,[[0,'безопасность']]],items:[1,[[0,{slug:[0,'existing'],title:[0,'Example & "quotes"']}]] ]});
  const encoded=raw.replaceAll('&','&amp;').replaceAll('"','&quot;');
  const result=catalogProps(encoded);
  const props=JSON.parse(result);
  assert.equal(props.items[1].length,2);
  assert.equal(props.items[1][0][1].slug[1],'1pwd');
  assert.equal(props.items[1][1][1].title[1],'Example & "quotes"');
  assert.equal(catalogProps(result),result);
});
