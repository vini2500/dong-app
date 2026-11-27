// Service worker mínimo para que el navegador pueda instalar la app.
// No guarda caché: el progreso y las lecciones siempre vienen de la red para no mostrar datos viejos.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', () => {})
