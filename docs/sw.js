// Keep one complete release together. A new worker takes over once older tabs close.
const prefix = 'supersentai:' + self.registration.scope + ':';
const version = 'pinion-1';
const cacheName = prefix + version;
const files = [
  './index.html', './app.css', './manifest.webmanifest',
  './src/main.js', './src/viewer.js', './src/geometry.js', './src/rig.js', './src/steps.js',
  './vendor/three.module.min.js', './assets/rig.json',
  './icons/emblem.svg', './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(file => new Request(file, { cache: 'no-cache' })));
    const rig = await (await cache.match('./assets/rig.json')).json();
    await Promise.all(Object.entries(rig.units).map(async ([name, unit]) => {
      const url = './assets/' + unit.file;
      const response = await fetch(url);
      if (response.status !== 200) throw new Error('Missing offline data: ' + name);
      const asset = await response.clone().json();
      if (asset.unit !== name || asset.data.length !== unit.encoded) {
        throw new Error('Incomplete offline data: ' + name);
      }
      await cache.put(url, response);
    }));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== cacheName).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  const url = new URL(req.url);
  const home = new URL(self.registration.scope).pathname;
  const entry = url.pathname === home || url.pathname === home + 'index.html';
  const key = entry ? './index.html' : req;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(key)) || fetch(req);
  })());
});
