/* Life in the UK Test — offline cache.
 *
 * Two layers:
 *
 * 1. PRECACHE at install: the shell (HTML/CSS/JS/manifest/icons) and the whole
 *    question pool are cached when the service worker first installs — which
 *    happens on the user's first online visit, and again for every new deploy
 *    (the `?v=` stamp below changes the SW URL, so the browser re-installs).
 *    Offline therefore works after ONE online visit, deterministically, even if
 *    the user goes offline before touching the tabs.
 *
 * 2. RUNTIME network-first for everything else same-origin: a fresh copy is
 *    served when online and cached on the way back; offline falls back to the
 *    cache. Files can never be served stale, because each deploy's new `?v=`
 *    names a new cache and activate() drops the old one.
 *
 * Navigations that miss the cache fall back to the cached index.html.
 */

const VERSION = new URL(self.location.href).searchParams.get('v') || 'dev';
const CACHE = 'liuk-' + VERSION;
const PREFIX = 'liuk-';

const PRECACHE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/styles.css',
  'js/app.js',
  'data/questions/index.json',
  'data/questions/values_principles.json',
  'data/questions/what_is_uk.json',
  'data/questions/history.json',
  'data/questions/modern_society.json',
  'data/questions/government_law.json',
  'data/cheatsheet.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // allSettled: one flaky file must not veto the whole install — the
      // runtime network-first layer still covers whatever was missed.
      .then((c) => Promise.allSettled(PRECACHE.map((u) => c.add(new Request(u, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.indexOf(PREFIX) === 0 && k !== CACHE).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Cross-origin requests (external links, favicons, etc.) are never cached or
  // queued for offline. The app itself makes no cross-origin calls at all.
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches
            .open(CACHE)
            .then((c) => c.put(req, copy))
            .catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => {
          if (hit) return hit;
          // Data files have no sensible substitute — fail this request and let
          // the app's own error handling speak, rather than feeding it HTML.
          if (/^\/(data|manifest)/.test(url.pathname)) return Response.error();
          if (req.mode === 'navigate') {
            return caches.match('index.html').then((page) => page || Response.error());
          }
          return Response.error();
        })
      )
  );
});
