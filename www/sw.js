/* 한끼핏 Pro Service Worker (Web/iOS PWA 전용) */
const CACHE_NAME = 'hankkifit-pro-v7-cache-10';
const CORE_ASSETS = [
  './', // 앱 화면. './index.html'은 Cloudflare가 './'로 넘겨서(308) 오프라인에서 열리지 않으므로 쓰지 않음
  './manifest.webmanifest',
  './fonts/alata.woff2',
  './fonts/instrument-sans.woff2',
  './fonts/red-hat-mono-500.woff2',
  './fonts/pretendard-400.woff2',
  './fonts/pretendard-600.woff2',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // HTML 내비게이션: 네트워크 우선 -> 실패 시 오프라인 캐시
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // 오류 페이지가 오프라인용 앱 화면을 덮어쓰지 않도록 정상 응답만 저장
          if (res.ok && !res.redirected && url.href.split(/[?#]/)[0] === self.registration.scope) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./', copy));
          }
          return res;
        })
        .catch(() => caches.match('./'))
    );
    return;
  }

  // 정적 자산: 캐시 우선 -> 백그라운드 갱신
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
