// OrbitLab Offline-Capable Service Worker (Full 2K Texture Precache + Network-First Freshness)
const CACHE_NAME = 'orbitlab-v2.4-cache';
const CORE_ASSETS = [
  './',
  './index.html',
  './app.html',
  './app.html?mode=standalone',
  './manifest.json',
  './css/style.css',
  './textures/customTextures.js',
  './js/math.js',
  './js/ephemeris.js',
  './js/solarData.js',
  './js/catalogData.js',
  './js/starSystemsData.js',
  './js/missionsData.js',
  './js/audio.js',
  './js/textures.js',
  './js/shaders.js',
  './js/renderer.js',
  './js/renderer2d.js',
  './js/camera.js',
  './js/catalog.js',
  './js/ui.js',
  './js/main.js',
  './assets/orbitlab-mark-dark.png',
  './assets/orbitlab-mark-light.png',
  './assets/orbitlab-logo-dark.png',
  './assets/orbitlab-logo-light.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png'
];

// Pre-cache all 30 spacecraft textures so iPhone & Android Home-Screen installs work 100% offline
const TEXTURE_ASSETS = [
  './textures/ceres.jpg',
  './textures/ceres_extra.jpg',
  './textures/dione.jpg',
  './textures/dione_extra.jpg',
  './textures/earth.jpg',
  './textures/earth_clouds.jpg',
  './textures/earth_extra.jpg',
  './textures/earth_night.jpg',
  './textures/enceladus.jpg',
  './textures/enceladus_extra.jpg',
  './textures/iapetus.jpg',
  './textures/iapetus_extra.jpg',
  './textures/jupiter.jpg',
  './textures/mars.jpg',
  './textures/mars_extra.jpg',
  './textures/mercury.jpg',
  './textures/mercury_extra.jpg',
  './textures/mimas.jpg',
  './textures/mimas_extra.jpg',
  './textures/moon.jpg',
  './textures/moon_extra.jpg',
  './textures/neptune.jpg',
  './textures/rhea.jpg',
  './textures/rhea_extra.jpg',
  './textures/saturn.jpg',
  './textures/saturn_ring.png',
  './textures/tethys.jpg',
  './textures/tethys_extra.jpg',
  './textures/uranus.jpg',
  './textures/venus.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(CORE_ASSETS).then(() =>
          Promise.allSettled(TEXTURE_ASSETS.map((url) => cache.add(url)))
        )
      )
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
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

  // Network-first when online; resilient ignoreSearch fallback when offline on iPhone/Android!
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return resp;
      })
      .catch(() =>
        caches.match(req).then((hit) => hit || caches.match(req, { ignoreSearch: true }))
      )
  );
});
