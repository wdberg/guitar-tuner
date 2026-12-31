// Fretwise offline cache: the app opens fast and works on a poor connection.
// Other apps on the same address keep theirs, so only old Fretwise copies are cleared.
// Pages are fetched fresh when online (so updates arrive); the song list and icons come from the cache first.
const CACHE = "fretwise-v3";
const CORE = ["./", "index.html", "tuner/", "songs.json", "manifest.json", "icon-180.png", "icon-512.png", "icon.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("fretwise-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (new URL(req.url).pathname.endsWith("version.json")) return; // always ask the network, never the cache
  const isPage = req.mode === "navigate" || req.url.endsWith(".html") || req.url.endsWith("/");
  if (isPage) {
    // Always ask GitHub for the newest page, never the browser's saved copy, so an update can't leave an old page in place.
    // Offline, or if GitHub is having trouble, use the copy saved on the phone.
    const saved = () => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match("index.html"));
    e.respondWith(fetch(req.url, {cache: "no-cache", credentials: "same-origin"}).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r.status >= 500 ? saved().then(s => s || r) : r; })
      .catch(saved));
  } else {
    e.respondWith(caches.match(req, {ignoreSearch: true}).then(hit => {
      const net = fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
