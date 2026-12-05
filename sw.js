// Hors ligne : la carte et ses fichiers sont gardés sur le téléphone après la première visite.
const CACHE = 'carte-624c60cfafd4';
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "moi/",
  "manifest-moi.webmanifest",
  "assets/Inter-Bold.ttf",
  "assets/Inter-Medium.ttf",
  "assets/Inter-Regular.ttf",
  "assets/McCann-Headline.ttf",
  "assets/icon-180.png",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/intro-en.jpg",
  "assets/intro-en.mp4",
  "assets/intro-fr.jpg",
  "assets/intro-fr.mp4",
  "assets/logo-black.png",
  "assets/logo-white.png",
  "assets/mccann-gradient.jpg",
  "assets/og.jpg",
  "assets/portrait-1.jpg",
  "assets/portrait-2.jpg",
  "assets/portrait-3.jpg",
  "assets/portrait-4.jpg",
  "assets/portrait-5.jpg",
  "assets/qrcode.js",
  "assets/twt-stamp-white.png"
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Page : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne. Fichiers : cache d'abord.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  // La présentation agence (dossier presentation/) n'est pas gardée hors ligne : trop lourde
  if (new URL(request.url).pathname.includes('/presentation/')) return;
  // CV : toujours lus sur le réseau
  if (/\/cv\//.test(new URL(request.url).pathname)) return;
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => { caches.open(CACHE).then(cache => cache.put('index.html', response.clone())); return response; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }
  event.respondWith(caches.match(request, { ignoreSearch: true }).then(hit => hit || fetch(request)));
});
