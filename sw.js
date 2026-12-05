/* Slimzy service worker: werkt ook offline */
const CACHE = 'slimzy-v46';
const FILES = ['./', './index.html', './css/style.css', './js/config.js', './js/vendor/supabase.js', './js/util.js', './js/icons.js', './js/piper-voice.js', './js/content.js', './js/art.js', './js/ill.js', './js/topics.js', './js/hulp.js', './js/quiz.js', './js/world.js', './js/games.js', './js/app.js', './js/figuur.js', './js/landing.js', './js/account.js', './js/slim.js', './js/doorstroom.js', './js/dst-extra.js', './icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './manifest.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  /* accounts en opslag (Supabase) nooit bewaren: alleen eigen bestanden en lettertypes */
  const u = new URL(e.request.url);
  if (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
