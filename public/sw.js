const C = "rakhi-v22";
const SHELL = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isPage(req) {
  return req.mode === "navigate" || req.destination === "document" ||
         req.url.endsWith("/index.html") || req.url.endsWith("/");
}

/* Page: answer from cache INSTANTLY (no white flash, works offline),
   then fetch the network copy in the background. If the network copy is
   different, store it and tell the open pages — the app reloads once. */
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;

  if (isPage(req)) {
    e.respondWith(
      caches.match("index.html").then(cached => {
        const refresh = fetch(req).then(net => {
          if (!net || !net.ok) return cached;
          return net.clone().text().then(netText =>
            (cached ? cached.clone().text() : Promise.resolve(null)).then(oldText => {
              if (netText !== oldText) {
                caches.open(C).then(c => c.put("index.html", net.clone()));
                if (oldText !== null) {
                  self.clients.matchAll({ type: "window" }).then(cl =>
                    cl.forEach(w => w.postMessage({ type: "NEW_VERSION" })));
                }
              }
              return net;
            })
          );
        }).catch(() => cached);
        return cached || refresh;
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(r =>
      r || fetch(req).then(n => {
        if (n.ok && req.url.startsWith(self.location.origin)) {
          const cl = n.clone();
          caches.open(C).then(c => c.put(req, cl));
        }
        return n;
      }).catch(() => caches.match("index.html"))
    )
  );
});
