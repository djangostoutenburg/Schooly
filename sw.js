/* Schooly service worker: werkt ook offline */
const CACHE = 'schooly-v16';
const FILES = ['./', './index.html', './css/style.css', './js/util.js', './js/piper-voice.js', './js/content.js', './js/art.js', './js/ill.js', './js/topics.js', './js/quiz.js', './js/world.js', './js/games.js', './js/app.js', './js/figuur.js', './js/landing.js', './icon.svg', './manifest.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
