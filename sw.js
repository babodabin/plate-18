// 버전은 version.js 한 곳만 올림 (게임이 sw.js?v=버전 으로 부름). 같은 주소의 다른 게임 캐시는 건드리지 않게 p18- 것만 지움
const V = new URL(self.location).searchParams.get('v');
const CACHE = 'p18-v' + V;
importScripts('photos.js?v=' + V);
const PICS = ['bg_ny', 'bg_mia', 'bg_chi', 'bg_sf', 'bg_lv', 'lamp', ...Object.keys(self.P18META).flatMap(t => self.P18META[t].fixed ? [t] : [t + '_a', t + '_b'])];
const SHELL = ['./', 'index.html', 'version.js', 'rules.js', 'photos.js', 'plate.js', 'cars.js', 'sound.js', 'game.js', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).then(() => c.addAll(PICS.map(n => `img/${n}.webp`)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('p18-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // 사진은 버전이 같으면 바뀌지 않으므로 저장된 것을 먼저 씀 (데이터·발열 절약)
  if (new URL(e.request.url).pathname.includes('/img/')) return e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit;
    const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
  }));
  e.respondWith(
    fetch(e.request, { cache: 'reload' })
      .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => caches.open(CACHE).then(c => c.match(e.request)))
  );
});
