// Service worker mínimo: hace la app instalable y permite abrirla sin conexión.
// Siempre red primero (los datos de /api nunca se cachean); la copia guardada de la página solo se usa si no hay red.
var C="nomina-v4";
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.add("/")}).catch(function(){}));self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==C}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET"||r.mode!=="navigate")return;
  var u=new URL(r.url);if(u.origin!==location.origin||u.pathname.indexOf("/api/")===0)return;
  e.respondWith(fetch(r).then(function(res){if(res.ok&&u.pathname==="/"){var cp=res.clone();caches.open(C).then(function(c){c.put("/",cp)})}return res}).catch(function(){return caches.match("/").then(function(m){return m||Response.error()})}));
});
