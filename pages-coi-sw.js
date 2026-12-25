/* Only the Timepals project subtree. No caches, logging, external calls or access to sibling sites. */
const scope=new URL(self.registration.scope);
const owns=u=>u.origin===scope.origin&&u.pathname.startsWith(scope.pathname);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=='GET'||!owns(u))return;
 event.respondWith((async()=>{
  let response=await fetch(request,{cache:'no-store'});
  // GitHub Pages doesn't supply SPA rewrites. The custom 404 also bootstraps first visits.
  if(response.status===404&&request.mode==='navigate'&&!u.pathname.split('/').at(-1).includes('.'))
    response=await fetch(new URL('index.html',scope),{cache:'no-cache'});
  if(response.type==='opaque'||response.type==='opaqueredirect'||response.status===0)return response;
  const headers=new Headers(response.headers);
  headers.set('Cross-Origin-Opener-Policy','same-origin');
  headers.set('Cross-Origin-Embedder-Policy','require-corp');
  headers.set('Cross-Origin-Resource-Policy','same-origin');
  headers.set('Permissions-Policy','cross-origin-isolated=(self)');
  headers.set('X-Robots-Tag','noindex, nofollow, noarchive');
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
 })());
});
