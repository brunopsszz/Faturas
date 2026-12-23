// Guarda o app no aparelho para abrir sem internet. Só lida com os arquivos do próprio app, nunca com suas faturas.
const CACHE="faturas-app",ARQS=["./","manifest.json","icone.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQS.map(a=>new Request(a,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url),base=new URL("./",self.location);
  if(e.request.method!=="GET"||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
  const nome=u.pathname.slice(base.pathname.length),chave=nome===""||nome==="index.html"?"./":nome;
  if(!ARQS.includes(chave))return;
  // abre na hora pela cópia salva e busca a versão nova para a próxima abertura
  const nova=fetch(chave,{cache:"no-cache"}).then(async r=>{if(r.ok&&!r.redirected)await (await caches.open(CACHE)).put(chave,r.clone());return r});
  e.waitUntil(nova.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(chave)).then(r=>r||nova));
});
