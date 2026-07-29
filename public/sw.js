self.addEventListener('install', (event) => {
  console.log('Service Worker installing.');
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker activated.');
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request).catch(() => {
      return new Response(
        'You are offline. Please reconnect to the internet to use Lectra.',
        { headers: { 'Content-Type': 'text/html' } }
      );
    })
  );
});
