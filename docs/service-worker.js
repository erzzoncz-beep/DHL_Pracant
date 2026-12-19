'use strict';
const CACHE = 'dhl-pracant-pwa-1.89';
const BASE = new URL('./', self.location.href);
const CORE = [
  './', './index.html', './manifest.webmanifest', './pwa-version.json',
  './pwa-bridge.js?v=1.82', './vendor/qrcode-generator.min.js', './dhl-logo.svg',
  './assets/menu-icons/bezpecnost.svg',
  './assets/qr_manifest.json', './assets/verification_codes.json', './assets/kbox-images.json',
  './icons/dhl-pracant-icon-192.png', './icons/dhl-pracant-icon-512.png',
  './assets/images/QR159.png', './assets/images/QR160.png',
  './assets/images/QR161.png', './assets/images/QR162.png',
  './assets/images/QR163.png', './assets/images/QR164.png',
  './assets/images/QR165.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Keep first launch light. QR images are cached by the fetch handler when opened.
    await cache.addAll([...new Set(CORE)]);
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
    const shell = new URL('./index.html', BASE);
    if (url.pathname !== BASE.pathname && url.pathname !== shell.pathname) return;
    event.respondWith((async () => {
      // Keep the installed shell until the waiting update is accepted.
      const cached = await caches.match(shell, { cacheName: CACHE });
      if (cached) return cached;
      try { return await fetch(request); } catch (_) { return Response.error(); }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request, { cacheName: CACHE });
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
      return response;
    } catch (_) { return Response.error(); }
  })());
});

