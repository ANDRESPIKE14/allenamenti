var V="allenamenti-v7";
var FILE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./bsd-200.woff2","./bsd-700.woff2","./bsd-800.woff2"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){
  return Promise.all(FILE.map(function(u){return fetch(new Request(u,{cache:"reload"})).then(function(r){if(!r.ok)throw new Error(u);return c.put(u,r)})}))
}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
function avvisa(){return new Promise(function(ok){setTimeout(ok,1200)}).then(function(){return self.clients.matchAll()}).then(function(cs){cs.forEach(function(c){c.postMessage("aggiornato")})})}
self.addEventListener("fetch",function(e){
  if(e.request.method!=="GET")return;
  var url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  var pagina=e.request.mode==="navigate"||/\/(index\.html)?$/.test(url.pathname);
  e.respondWith(caches.open(V).then(function(c){
    return c.match(e.request,{ignoreSearch:true}).then(function(hit){
      var vecchio=hit?hit.clone():null;
      var rete=fetch(e.request.url,{cache:"no-cache"}).then(function(r){
        if(r&&r.ok){
          c.put(e.request,r.clone());
          if(vecchio&&pagina){return Promise.all([vecchio.text(),r.clone().text()]).then(function(t){return t[0]!==t[1]?avvisa():null}).catch(function(){}).then(function(){return r})}
        }
        return r}).catch(function(){return null});
      e.waitUntil(rete);
      return hit||rete.then(function(r){return r||c.match("./index.html")});
    });
  }));
});
