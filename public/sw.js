/* 单词速记 Service Worker
   - 页面（navigation）走 network-first：PC 重新部署后，手机联网打开就是新版本
   - JS/CSS 走 stale-while-revalidate：秒开，后台换新
   - 单词配图单独一个缓存桶，LRU 上限 400 张，避免撑爆手机空间
*/
const BUILD_ID = '__BUILD_ID__';
const SHELL_CACHE = 'vc-shell-' + BUILD_ID;
const ASSET_CACHE = 'vc-asset-' + BUILD_ID;
const IMAGE_CACHE = 'vc-img';
const MAX_IMAGES = 400;
// 构建时由 vite 插件替换成带 hash 的 JS/CSS 列表，保证首次安装后断网也能打开
const PRECACHE_ASSETS = [/* __PRECACHE__ */];
const SHELL_FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

const INDEX_URL = new URL('./index.html', self.location.href).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => Promise.all(
        [...SHELL_FILES, ...PRECACHE_ASSETS].map((url) => cache.add(url).catch(() => undefined))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => (k.startsWith('vc-shell-') || k.startsWith('vc-asset-')) && k !== SHELL_CACHE && k !== ASSET_CACHE)
        .map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data && event.data.type === 'CLEAR_IMAGES') caches.delete(IMAGE_CACHE);
});

async function trimImageCache() {
  const cache = await caches.open(IMAGE_CACHE);
  const keys = await cache.keys();
  if (keys.length <= MAX_IMAGES) return;
  const drop = keys.length - MAX_IMAGES;
  for (let i = 0; i < drop; i++) await cache.delete(keys[i]);
}

async function networkFirst(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const fresh = await fetch(request, { cache: 'no-store' });
    if (fresh && fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  } catch (e) {
    const cached = (await cache.match(request)) || (await cache.match(INDEX_URL)) || (await cache.match('./'));
    if (cached) return cached;
    throw e;
  }
}

async function cacheFirstImage(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const fresh = await fetch(request);
  if (fresh && fresh.ok) {
    cache.put(request, fresh.clone()).then(trimImageCache);
  }
  return fresh;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(ASSET_CACHE);
  const hit = await cache.match(request);
  const network = fetch(request).then((fresh) => {
    if (fresh && fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  }).catch(() => undefined);
  return hit || network || fetch(request);
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }

  if (/\/word-images(-512)?\//.test(url.pathname)) {
    event.respondWith(cacheFirstImage(request));
    return;
  }

  if (request.destination === 'script' || request.destination === 'style' || request.destination === 'font') {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }
});
