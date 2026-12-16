/* 机甲猎人 · 英语出击  Service Worker（离线缓存）
   策略：预缓存全部本地素材；请求先走缓存，未命中再走网络并回填缓存；
   导航请求离线时回退到 index.html。外链（字体等）不拦截。 */
const VERSION = 'v1.6.0';
const CACHE = 'mecha-en-' + VERSION;
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/favicon-64.png',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './assets/bg-home.jpg',
  './assets/bg-lab.jpg',
  './assets/bg-harbor.jpg',
  './assets/bg-stage2.jpg',
  './assets/bg-stage3.jpg',
  './assets/bg-stage4.jpg',
  './assets/bg-stage5.jpg',
  './assets/bg-stage6.jpg',
  './assets/bg-stage7.jpg',
  './assets/bg-stage8.jpg',
  './assets/mecha.png',
  './assets/mecha-blaze.png',
  './assets/mecha-jade.png',
  './assets/mecha-volt.png',
  './assets/mecha-gold.png',
  './assets/mecha-sprout.png',
  './assets/mecha-amber.png',
  './assets/mecha-ice.png',
  './assets/mecha-thunder.png',
  './assets/mecha-gale.png',
  './assets/mecha-magma.png',
  './assets/mecha-aurora.png',
  './assets/mecha-nightingale.png',
  './assets/mecha-sky.png',
  './assets/mecha-orbit.png',
  './assets/mecha-abyss.png',
  './assets/mecha-phantom.png',
  './assets/mecha-apocalypse.png',
  './assets/mecha-galaxy.png',
  './assets/mecha-dragon.png',
  './assets/mecha-cosmos.png',
  './assets/kaiju-octo.png',
  './assets/kaiju-fish.png',
  './assets/kaiju-crab.png',
  './assets/kaiju-dino.png',
  './assets/kaiju-slime.png',
  './assets/kaiju-jelly.png',
  './assets/music-menu.m4a',
  './assets/music-battle.m4a'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // 外链字体等交给网络

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});