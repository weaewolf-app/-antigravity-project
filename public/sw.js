const CACHE_NAME = 'werewolf-pwa-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/knight_icon.png',
  '/fortune_teller_icon.png',
  '/village_girl_icon.png',
  '/priest_icon.png',
  '/misty_village_bg.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});
