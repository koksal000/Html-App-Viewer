// sw.js

self.addEventListener('install', (event) => {
  console.log('Service Worker: Fired event: install');
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker: Fired event: activate');
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // We are not caching anything in this basic example.
  // This is a "network falling back to cache" strategy.
  // console.log('Service Worker: Fired event: fetch', event.request.url);
  event.respondWith(fetch(event.request));
});

self.addEventListener('push', (event) => {
  console.log('Service Worker: Fired event: push');

  const data = event.data ? event.data.json() : { title: 'Hermes', body: 'New notification!' };

  const options = {
    body: data.body,
    icon: '/icon-192x192.png', // Example icon
    badge: '/badge-72x72.png', // Example badge
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
    console.log('Service Worker: Fired event: notificationclick');
    event.notification.close();
    event.waitUntil(
        clients.openWindow('/')
    );
});
