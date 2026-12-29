// نسخة محفوظة على الهاتف: الصفحات من الإنترنت أولاً، والصور والملفات من الهاتف مباشرة
const C = "khammen-18";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("khammen-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const put = (r, s) => { if (s.ok) { const c = s.clone(); caches.open(C).then(k => k.put(r, c)).catch(() => {}); } return s; };
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin) return;
  if (r.mode === "navigate") return e.respondWith(fetch(r).then(s => put(u.pathname, s)).catch(() => caches.match(u.pathname).then(m => m || Response.error())));
  if (/\.(webp|woff2|tflite)$/.test(u.pathname) || u.search.startsWith("?v=")) e.respondWith(caches.match(r).then(m => m || fetch(r).then(s => put(r, s))));
});
