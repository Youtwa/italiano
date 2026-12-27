/* إيطاليانو — عمل بلا إنترنت */
var CORE = "italiano-core-v1";
var AUDIO = "italiano-audio-v1";
var CORE_FILES = ["./", "./index.html", "./style.css", "./app.js", "./data.js", "./daily.js",
  "./audio-manifest.js", "./web-bridge.js", "./touajar-logo.png", "./icon-192.png",
  "./icon-512.png", "./apple-touch-icon.png", "./manifest.webmanifest"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CORE).then(function (c) { return c.addAll(CORE_FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  var isAudio = /\/audio\/[^/]+\.mp3$/.test(url.pathname);
  if (isAudio) {
    e.respondWith(caches.open(AUDIO).then(function (c) {
      return c.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) {
          if (res && res.ok) c.put(req, res.clone());
          return res;
        }).catch(function () { return hit; });
      });
    }));
    return;
  }
  e.respondWith(caches.open(CORE).then(function (c) {
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok && res.type === "basic") c.put(req, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
