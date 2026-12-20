// Keep the viewer and all model packs together across updates.
const prefix = 'supersentai:' + self.registration.scope + ':';
const version = 'gaokentaurus-1';
const cacheName = prefix + version;
const files = [
  './index.html', './app.css', './manifest.webmanifest',
  './src/main.js', './src/assembly.js', './src/viewer.js', './src/geometry.js', './src/rig.js', './src/steps.js',
  './vendor/three.module.min.js', './assets/rig.json', './assets/icarus/rig.json', './assets/gaoking/rig.json', './assets/gaomuscle/rig.json','./assets/gaohunter/rig.json','./assets/gaoknight/rig.json','./assets/gaokentaurus/rig.json',
  './icons/emblem.svg', './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(file => new Request(file, { cache: 'no-cache' })));
    for (const base of ['./assets/', './assets/icarus/', './assets/gaoking/', './assets/gaomuscle/','./assets/gaohunter/','./assets/gaoknight/','./assets/gaokentaurus/']) {
      const rig = await (await cache.match(base + 'rig.json')).json();
      await Promise.all(Object.entries(rig.units).map(async ([name, unit]) => {
        const url = base + unit.file;
        const response = await fetch(url, { cache: 'no-cache' });
        if (response.status !== 200) throw new Error('Missing offline data: ' + name);
        const asset = await response.clone().json();
        if (asset.unit !== name || asset.data.length !== unit.encoded) {
          throw new Error('Incomplete offline data: ' + name);
        }
        await cache.put(url, response);
      }));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== cacheName).map(k => caches.delete(k)));
    await self.clients.claim();
    // Old shells do not recognize the new figure or its detail view.
    const original = keys.includes(prefix + 'pinion-1');
    if (keys.some(k => k.startsWith(prefix) && k !== cacheName)) {
      const tabs = await self.clients.matchAll({ type: 'window' });
      for (const tab of tabs) {
        const url = new URL(tab.url);
        if (tab.url.startsWith(self.registration.scope) &&
            (['gaoking','gaomuscle','gaohunter'].includes(url.searchParams.get('model')) || (url.searchParams.get('model') === 'icarus'
            && (original || url.searchParams.get('view') === 'detail')))) {
          tab.navigate(tab.url).catch(() => {});
        }
      }
    }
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
