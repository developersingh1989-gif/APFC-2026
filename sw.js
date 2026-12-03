const CACHE_NAME = 'apfc-2026-pro-v13';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './data/db_index.json',
  './data/01_ir_labour_codes.json',
  './data/02_accounting_auditing_insurance.json',
  './data/03_general_english.json',
  './data/04_maths_statistics.json',
  './data/05_polity_governance.json',
  './data/06_indian_economy.json',
  './data/07_culture_heritage_freedom.json',
  './data/08_science_computer.json',
  './data/09_population_globalisation_dev.json',
  './data/10_current_affairs_schemes.json'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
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
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // Never serve stale live_rooms.json from cache
  if (url.pathname.endsWith('/live_rooms.json')) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
