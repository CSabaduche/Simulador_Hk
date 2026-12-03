/* Service worker · Housekeeping por un día (Viajero). Versión: 20261203-2311
   - Páginas y config: primero internet (así se ven las actualizaciones), si no hay señal usa la copia.
   - Fotos, íconos y fuentes: copia guardada primero.
   - Videos (.mp4): no se intervienen (los celulares los piden por partes); necesitan señal. */
var CACHE = "hk-viajero-20261203-2311";
var NUCLEO = ["./", "./index.html", "./practica.html", "./config.js", "./viajero.js",
              "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./logo.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(NUCLEO); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("hk-viajero-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || r.headers.has("range")) return;
  var u = new URL(r.url);
  if (/\.mp4$/i.test(u.pathname)) return;
  var propio = u.origin === self.location.origin;
  var estatico = /\.(jpg|jpeg|png|webp|svg|woff2?)$/i.test(u.pathname) || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (estatico) {
    e.respondWith(caches.match(r).then(function (hit) {
      return hit || fetch(r).then(function (res) {
        if (res && (res.ok || res.type === "opaque")) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); }
        return res;
      });
    }));
  } else if (propio) {
    e.respondWith(fetch(r).then(function (res) {
      if (res && res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); }
      return res;
    }).catch(function () {
      return caches.match(r, { ignoreSearch: true }).then(function (hit) { return hit || caches.match("./index.html"); });
    }));
  }
});
