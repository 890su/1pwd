export const HSTS = 'max-age=86400';
const local = hostname => ['localhost','127.0.0.1','[::1]'].includes(hostname);
export function requireHttps(request) {
  const url=new URL(request.url);
  if(url.protocol!=='http:' || local(url.hostname))return null;
  if(!['GET','HEAD'].includes(request.method))return new Response('HTTPS required',{
    status:403,headers:{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'}
  });
  url.protocol='https:';
  return new Response(null,{status:308,headers:{Location:url.href,'Cache-Control':'no-store'}});
}
export function transportHeaders(response,request) {
  const url=new URL(request.url);
  if(url.protocol!=='https:' || local(url.hostname))return response;
  const headers=new Headers(response.headers);
  headers.set('Strict-Transport-Security',HSTS);
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
