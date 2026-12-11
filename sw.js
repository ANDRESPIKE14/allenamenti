var V="allenamenti-v3";
var FILE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png",
"./bsd-200.woff2","./bsd-700.woff2","./bsd-800.woff2"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(FILE)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
function avvisa(){self.clients.matchAll().then(function(cs){cs.forEach(function(c){c.postMessage("aggiornato")})})}
self.addEventListener("fetch",function(e){
  if(e.request.method!=="GET")return;
  var url=new URL(e.request.url),pagina=e.request.mode==="navigate"||/\/(index\.html)?$/.test(url.pathname);
  e.respondWith(caches.open(V).then(function(c){
    return c.match(e.request,{ignoreSearch:true}).then(function(hit){
      var rete=fetch(e.request).then(function(r){
        if(r&&r.ok){
          var copia=r.clone();
          if(hit&&pagina){Promise.all([hit.clone().text(),r.clone().text()]).then(function(t){if(t[0]!==t[1])avvisa()}).catch(function(){})}
          c.put(e.request,copia)}
        return r}).catch(function(){return hit});
      return hit||rete.then(function(r){return r||c.match("./index.html")});
    });
  }));
});
