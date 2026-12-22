// ゲームは index.html 1つに入っている。つながっていれば新しい版を取り、
// つながらない時や3秒待っても来ない時は、前に保存した版で遊べる。
const CACHE = 'pug-runner';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  const key = page ? './' : e.request;
  const network = fetch(e.request).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  e.waitUntil(network.catch(() => {}));
  const saved = () => caches.match(key);
  e.respondWith(
    page
      ? Promise.race([network, new Promise((_, no) => setTimeout(no, 3000))])
          .then((res) => (res.ok ? res : saved().then((s) => s || res)))
          .catch(() => saved().then((s) => s || network))
      : saved().then((s) => s || network),
  );
});
