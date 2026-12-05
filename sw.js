// ÁTRIO — service worker mínimo: permite instalar o app na tela inicial.
// Não guarda nada em cache (os dados de saúde ficam só na nuvem protegida); tudo vem da rede.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request));
});
