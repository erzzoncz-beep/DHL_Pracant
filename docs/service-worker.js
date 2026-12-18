'use strict';
const CACHE = 'dhl-pracant-pwa-1.70';
const BASE = new URL('./', self.location.href);
const CORE = [
  './', './index.html', './manifest.webmanifest', './pwa-version.json',
  './pwa-bridge.js', './vendor/qrcode-generator.min.js', './dhl-logo.svg',
  './assets/feature-icons/prijem-dc.svg', './assets/feature-icons/prijem-ap.svg', './assets/feature-icons/oprava-dc-slmt.svg', './assets/feature-icons/vyroba.svg', './assets/feature-icons/belgie.svg', './assets/feature-icons/anglie.svg', './assets/feature-icons/shuttles.svg', './assets/feature-icons/repack.svg', './assets/feature-icons/vzor.svg', './assets/feature-icons/manual.svg', './assets/feature-icons/display.svg', './assets/feature-icons/kiosk.svg', './assets/menu-icons/pickovani.svg', './assets/menu-icons/nakladka.svg', './assets/menu-icons/vykladka.svg', './assets/menu-icons/scrap-unpack.svg', './assets/menu-icons/verifikacni-kody.svg', './assets/menu-icons/normy.svg', './assets/menu-icons/produktivita.svg', './assets/menu-icons/nastaveni-skeneru.svg', './assets/menu-icons/vsechny-kody.svg', './assets/menu-icons/bezpecnost.svg', './assets/menu-icons/ideabox.svg', './assets/menu-icons/info.svg',
  './assets/qr_manifest.json', './assets/verification_codes.json',
  './icons/dhl-pracant-icon-192.png', './icons/dhl-pracant-icon-512.png',
  './assets/images/QR159.png', './assets/images/QR160.png',
  './assets/images/QR161.png', './assets/images/QR162.png',
  './assets/images/QR163.png', './assets/images/QR164.png',
  './assets/images/QR165.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const manifestResponse = await fetch(new URL('./assets/qr_manifest.json', BASE));
    if (!manifestResponse.ok) throw new Error('QR catalog is unavailable');
    const catalog = await manifestResponse.json();
    const all = [...CORE, ...catalog.map(item => `./assets/${item.image}`)];
    await cache.addAll([...new Set(all)]);
    if (CACHE === 'dhl-pracant-pwa-1.70') await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('dhl-pracant-pwa-') && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const guidePath = new URL('./navod/', BASE).pathname;
  if (url.pathname === guidePath.slice(0, -1) || url.pathname.startsWith(guidePath)) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        const cache = await caches.open(CACHE);
        cache.put(new URL('./index.html', BASE), response.clone());
        return response;
      } catch (_) {
        return (await caches.match(new URL('./index.html', BASE))) || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
      return response;
    } catch (_) { return Response.error(); }
  })());
});

