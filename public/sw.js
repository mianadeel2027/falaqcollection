// Falaq Collection service worker.
// Deliberately minimal: pages, cart, checkout and admin always come fresh from the network.
// The only thing it adds is a friendly branded screen when the phone has no internet.
const OFFLINE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#753E50">
<title>Falaq Collection | Offline</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F8F4ED;color:#39302F;font-family:system-ui,sans-serif;text-align:center;padding:24px}
h1{font-family:Georgia,serif;color:#753E50;font-size:28px;margin:16px 0 8px}p{margin:4px 0;line-height:1.5}
button{margin-top:20px;background:#753E50;color:#fff;border:0;border-radius:999px;padding:12px 28px;font-size:16px}</style></head>
<body><div><img src="/icons/icon-192.png" width="72" height="72" alt="">
<h1>You are offline</h1><p>Please check your internet connection and try again.</p>
<p dir="rtl" lang="ur">انٹرنیٹ کنکشن چیک کریں اور دوبارہ کوشش کریں۔</p>
<button onclick="location.reload()">Try again</button></div></body></html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open("falaq-offline-v1").then((c) => c.add("/icons/icon-192.png")).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() => new Response(OFFLINE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } })),
    );
    return;
  }
  if (new URL(req.url).pathname === "/icons/icon-192.png") {
    event.respondWith(fetch(req).catch(() => caches.match(req)));
  }
});
