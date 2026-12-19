/* Stack Tower — offline service worker.
   Lives in assets/ (the only folder besides index.html the static host
   serves), so every path below is resolved relative to this file:
   the game root is one level up. If this file is ever hosted at the
   game root instead, ROOT resolves to the same folder and it still
   works unchanged.
   Strategy: network-first for the HTML (updates arrive when online,
   cached copy plays offline), cache-first for fonts / crew art / icons. */
var CACHE = "stack-tower-v6";
var ROOT = new URL(
  self.location.pathname.indexOf("/assets/") !== -1 ? "../" : "./",
  self.location.href
).href;

var SHELL = [
  "",
  "index.html",
  "assets/manifest.webmanifest",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/apple-touch-icon.png",
  "assets/fonts/titan-one.woff2",
  "assets/fonts/fredoka-var.woff2",
  "assets/fonts/nunito-var.woff2",
  "assets/crew/scout.webp",
  "assets/crew/mia.webp",
  "assets/crew/flo.webp",
  "assets/crew/rex.webp",
  "assets/crew/comet.webp",
  "assets/crew/nova.webp",
  "assets/crew/warden.webp",
  "assets/crew/atlas.webp",
  "assets/crew/pip.webp",
  "assets/crew/coco.webp",
  "assets/crew/nib.webp",
  "assets/crew/mochi.webp",
  "assets/crew/bolt.webp",
  "assets/crew/zip.webp",
  "assets/crew/pebble.webp",
  "assets/crew/orion.webp"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      /* addAll is all-or-nothing; cache what we can so one missing
         file never blocks offline play. */
      return Promise.all(SHELL.map(function (path) {
        return cache.add(new URL(path, ROOT).href).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  var isPage = req.mode === "navigate" || url.pathname.endsWith("/") ||
               url.pathname.endsWith("/index.html");

  if (isPage) {
    /* Network-first: fresh HTML when online, cached shell offline. */
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) {
          cache.put(new URL("index.html", ROOT).href, copy);
        });
        return res;
      }).catch(function () {
        return caches.match(new URL("index.html", ROOT).href)
          .then(function (hit) { return hit || caches.match(ROOT); });
      })
    );
    return;
  }

  /* Cache-first for everything else (fonts, crew art, icons);
     fall back to network and fill the cache for next time. */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      });
    })
  );
});
