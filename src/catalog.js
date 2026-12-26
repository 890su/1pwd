export const TOOL = {
  slug:'1pwd', title:'1pwd — одноразовая передача паролей',
  description:'Передача секрета одноразовой ссылкой: шифрование в браузере, срок действия и дополнительный пароль для открытия.',
  tags:['безопасность'], category:'service', href:'/tools/1pwd/', githubUrl:'https://github.com/890su/1pwd'
};
function encode(value){
  if(Array.isArray(value))return [1,value.map(encode)];
  if(value && typeof value==='object')return [0,Object.fromEntries(Object.entries(value).map(([k,v])=>[k,encode(v)]))];
  return [0,value];
}
export function catalogProps(serialized){
  let props;
  try {props=JSON.parse(serialized);} catch {props=JSON.parse(decodeHTMLAttribute(serialized));}
  if(props.items?.[0]!==1||!Array.isArray(props.items[1]))throw new Error('Unsupported catalogue props');
  if(!props.items[1].some(item=>item?.[1]?.slug?.[1]===TOOL.slug))props.items[1].unshift(encode(TOOL));
  return JSON.stringify(props);
}
// First-paint / no-JavaScript card. The normal Svelte renderer replaces it with the native card.
export const CATALOG_CARD=`<div class="card-interactive flex flex-col"><h2 class="font-semibold text-lg mb-3">${TOOL.title}</h2><p class="text-sm text-[var(--color-text-secondary)] mb-4 flex-1">${TOOL.description}</p><div class="flex flex-wrap gap-1.5 mb-4"><span class="pill text-xs">безопасность</span></div><div class="flex gap-2 mt-auto"><a href="/tools/1pwd/" class="btn-primary text-sm flex-1 text-center">Подробнее</a><a href="https://github.com/890su/1pwd" class="btn-secondary text-sm px-3">GitHub</a></div></div>`;
import {decodeHTMLAttribute} from 'entities';
