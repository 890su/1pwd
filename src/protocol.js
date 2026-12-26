export const BASE = '/tools/one-time-password/';
export const API = `${BASE}api/secrets`;
export const MAX_BODY = 16384;
export const TTL = [300, 3600, 86400];
const b64 = /^[A-Za-z0-9_-]+$/;
export const validId = value => /^[A-Za-z0-9_-]{32}$/.test(value);
export function validPayload(p) {
  return p && p.version === 1 && TTL.includes(p.ttl) &&
    (p.maxViews === undefined || [1,2,3].includes(p.maxViews)) &&
    typeof p.iv === 'string' && p.iv.length === 16 && b64.test(p.iv) &&
    typeof p.ciphertext === 'string' && p.ciphertext.length >= 23 &&
    p.ciphertext.length <= 10688 && p.ciphertext.length % 4 !== 1 && b64.test(p.ciphertext) &&
    ['ciphertext,iv,ttl,version','ciphertext,iv,maxViews,ttl,version'].includes(Object.keys(p).sort().join(','));
}
export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {status, headers: {'Content-Type': 'application/json; charset=utf-8'}});
}
