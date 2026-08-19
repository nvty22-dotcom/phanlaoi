/* ============================================
   Bé Phân Loại Rác - Service Worker
   Chiến lược: Stale-While-Revalidate (SWR)
   Offline Support: 100% Assets Cơ Bản
   ============================================ */

const CACHE_NAME = 'phanloairac-v1';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './games/',
  './games/index.html',
  './games/04_mn_phan_loai_rac/',
  './games/04_mn_phan_loai_rac/index.html',
  './games/04_mn_phan_loai_rac/game_01_Bat_dau.html'
];

// ============================================================
// INSTALL: Nén và lưu trữ mọi tài nguyên tĩnh
// ============================================================
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] 🗄️ Đã mở cache:', CACHE_NAME);
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => self.skipWaiting())
      .catch(err => console.error('[SW] ❌ Cache FAILED:', err))
  );
});

// ============================================================
// ACTIVATE: Xóa cache cũ, sẵn sàng phục vụ ngay
// ============================================================
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys
        .filter((k) => k !== CACHE_NAME)
        .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim()),
    console.log('[SW] ✅ Đã kích hoạt, xoá cache cũ')
  );
});

// ============================================================
// FETCH: Chiến lược Stale-While-Revalidate
//优先讀取緩存，同時在後台更新緩存
// ============================================================
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Bỏ qua các yêu cầu không phải GET hoặc các route API bên ngoài
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          // Trả về cached version ngay lập tức (Stale)
          const fetchPromise = fetch(request).then((networkResponse) => {
            if (networkResponse && networkResponse.ok) {
              // Re-validate & cache lại từ mạng (While-Revalidate)
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(request, responseToCache);
                console.log('[SW] 🔄 Đã cập nhật cache:', request.url);
              });
            }
          }).catch(() => { /* Silent fail */ });

          return cachedResponse;
        }

        // Không có trong cache, fetch từ mạng
        return fetch(request)
          .then((response) => {
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
              console.log('[SW] 💾 Đã lưu cache:', request.url);
            });
            return response;
          })
          .catch(() => {
            // Fallback offline cho HTML
            if (request.destination === 'document') {
              return caches.match('./index.html');
            }
          });
      })
      .catch((error) => {
        console.error('[SW] ⚠️ Fetch failed:', error);
      })
  );
});

// ============================================================
// MESSAGE: Xử lý các lệnh từ Client (Invalidation, Purge)
// ============================================================
self.addEventListener('message', (event) => {
  const { type, payload } = event.data || {};
  console.log('[SW] Received:', type, payload);

  if (type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (type === 'PURGE_CACHE') {
    caches.delete(CACHE_NAME)
      .then(() => console.log('[SW] 🗑️ Cache đã xoá'))
      .finally(() => self.clients.postMessage({ type: 'CACHE_PURGED' }));
  }
});

console.log('[SW] 🟢 Service Worker Loaded & Ready');
