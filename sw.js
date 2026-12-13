/* Slimzy service worker: werkt ook offline */
const CACHE = 'slimzy-v209';
const FILES = ['./', './index.html', './css/style.css', './js/config.js', './js/verhuis.js', './js/vendor/firebase.js', './js/vendor/peerjs.min.js', './js/vendor/qrcode.js', './js/vendor/jsqr.js', './js/util.js', './js/icons.js', './js/stem.js', './js/stem-worker.js', './js/content.js', './js/art.js', './js/ill.js', './js/topics.js', './js/vragenbank.js', './js/hulp.js', './js/quiz.js', './js/world.js', './js/games.js', './js/schrijven.js', './js/app.js', './js/figuur.js', './js/landing.js', './js/juridisch.js', './js/beheer.js', './js/account.js', './js/reviews.js', './js/slim.js', './js/doorstroom.js', './js/dst-extra.js', './js/winkel.js', './js/plan.js', './js/rapport.js', './js/meldingen.js', './js/avontuur.js', './js/topodata.js', './js/topo.js', './js/stad.js', './js/intro.js', './js/spraak.js', './js/klas.js', './js/juf.js', './js/samen.js', './js/speelhuis.js', './js/ruilen.js', './js/kleuter.js', './js/cadeau.js', './js/demo.js', './js/grotekaart.js', './icon.svg', './img/kind-tablet.jpg', './img/kind-tablet.webp', './img/kind-tablet-720.webp', './img/kind-tablet-480.webp', './img/kind-tablet-720.jpg', './img/klas-tablet.jpg', './img/klas-tablet-640.jpg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './manifest.json', './beheer.html', './manifest-beheer.json', './icons/beheer-192.png', './icons/beheer-512.png', './icons/beheer-apple.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
/* alleen oude versies van de app zelf opruimen: de Slimzy-stem (schooly-stemmen-v1) moet blijven staan */
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && /^slimzy-v\d+$/.test(k)).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  /* accounts en opslag (Firebase) nooit bewaren: alleen eigen bestanden en lettertypes */
  const u = new URL(e.request.url), own = u.origin === location.origin;
  if (!own && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  /* de stembestanden (± 130 MB) bewaart js/stem.js zelf al: niet nog een keer hier */
  const big = own && /\/js\/vendor\/supertonic\//.test(u.pathname);
  /* altijd even bij de server navragen of er een nieuwere versie is (anders houdt de browser oude bestanden tot 10 minuten vast) */
  let req = e.request;
  if (own && !big && req.mode !== 'navigate') try { req = new Request(req, { cache: 'no-cache' }); } catch (x) { }
  e.respondWith(fetch(req).then(r => { if (!big && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })).then(r => own && r ? isolate(r) : r));
});
/* 'Cross-origin isolation': dan mag de stem meerdere rekenkernen tegelijk gebruiken (veel sneller).
   Alleen voor onze eigen bestanden; lettertypes en de accountdienst gaan via CORS en blijven werken. */
function isolate(r) {
  if (r.type === 'opaque' || r.status === 0) return r;
  const h = new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}
/* pushberichten: voor de beheerder (met "tab") en voor spelers/ouders (met "url"), verstuurd door de serverfuncties in functions/ */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  const beheer = !d.url && (d.tab || !d.title), icon = beheer ? 'icons/beheer-192.png' : 'icons/icon-192.png';
  e.waitUntil(self.registration.showNotification(d.title || (beheer ? 'Slimzy (Beheer)' : 'Slimzy'), { body: d.body || '', icon, badge: icon, tag: d.tag || undefined, data: beheer ? { tab: d.tab || 'overzicht' } : { url: d.url || './#/home' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const dt = e.notification.data || {};
  if (dt.url) {
    const url = new URL(dt.url, self.registration.scope).href;
    e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
      const w = ws.find(c => !/beheer\.html/.test(c.url));
      if (w) return w.focus().catch(() => w);
      return clients.openWindow(url);
    }));
    return;
  }
  const url = new URL('beheer.html?tab=' + encodeURIComponent(dt.tab || 'overzicht') + '#/beheer', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(c => /beheer\.html/.test(c.url));
    if (w) return w.navigate(url).then(c => (c || w).focus()).catch(() => w.focus());
    return clients.openWindow(url);
  }));
});

