import {parse, serializeOuter} from 'parse5';
import {writeFile} from 'node:fs/promises';
const origin='https://890.by';
const html=await (await fetch(origin+'/tools/')).text();
const document=parse(html);
const nodes=[];
function walk(node){nodes.push(node);for(const child of node.childNodes||[])walk(child);}
walk(document);
const attr=(node,name)=>node.attrs?.find(a=>a.name===name)?.value;
function clean(node){
  if(node.childNodes)node.childNodes=node.childNodes.filter(c=>!['script','style','iframe','astro-island'].includes(c.tagName));
  for(const child of node.childNodes||[])clean(child);
}
const parts=['menu-toggle','nav-overlay','sidebar'].map(id=>nodes.find(n=>attr(n,'id')===id));
if(parts.some(n=>!n))throw new Error('Site navigation not found');
for(const node of parts)clean(node);
const nav=parts.map(serializeOuter).join('');
const styles=nodes.filter(n=>n.tagName==='link'&&attr(n,'rel')==='stylesheet').map(n=>attr(n,'href'));
if(!styles.length)throw new Error('Site stylesheet not found');
let css='';
for(const path of styles){const r=await fetch(new URL(path,origin));if(!r.ok)throw new Error('CSS fetch failed');css+=await r.text();}
await writeFile('public/tools/one-time-password/890by.css',css);
await writeFile('src/890by-shell.js',`// Generated from the live site's navigation and styles; no site scripts are copied.\nexport const SITE_NAV=${JSON.stringify(nav)};\n`);
console.log('Saved the published 890.by navigation and '+styles.length+' stylesheets.');
