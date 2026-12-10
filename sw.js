/* アルミ玉工房 オフライン用の仕組み
   - 本体(画面・アイコン)は版ごとに丸ごと保存し、新しい版は「更新」を押したときに切り替える
   - 景色と音は、初めて使ったときに保存して、次からは端末から読む */
const VERSION = "20261210-222757";
const SHELL = "alumi-shell-" + VERSION, ASSETS = "alumi-assets-1";
const SHELL_FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES))); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("alumi-shell-") && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", e => { if (e.data === "skip") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin && (req.mode === "navigate" || SHELL_FILES.some(f => url.pathname.endsWith(f.slice(1)) && f !== "./"))) {
    e.respondWith(caches.open(SHELL).then(c => c.match(req.mode === "navigate" ? "./index.html" : req).then(r => r || fetch(req))));
    return;
  }
  if (url.origin === location.origin && /\/(env|bgm)\//.test(url.pathname)) {
    e.respondWith(caches.open(ASSETS).then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(ASSETS).then(c => c.match(req).then(r => { const net = fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }).catch(() => r); return r || net; })));
  }
});
