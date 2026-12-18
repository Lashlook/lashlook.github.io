// Служебный файл приложения browlash.look: работает и для сайта клиенток, и для журнала мастера.
// Кэширует оболочку (чтобы приложение открывалось даже при плохой связи) и показывает пуш-уведомления.
const CACHE = 'browlash-v5';
const ADMIN = CACHE+'-admin';
const SHELL = ['./', './index.html', './kk/', './look.webp', './route.jpg', './manifest.webmanifest', ...Array.from({length:8},(_,i)=>'./works/w'+(i+1)+'-t.webp'), './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => /^browlash-v\d+(-admin)?$/.test(k) && k !== CACHE && k !== ADMIN).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('config.json') || url.pathname.startsWith('/api/') || url.pathname.endsWith('.mp4')) return; // видео (Range-запросы) и данные записи и админки не кэшируем
  // сначала сеть, без связи — кэш; страницы с параметрами (?b=, ?me=) берут общую оболочку
  if (!/^\/(?:|kk\/|(?:kk\/)?index\.html|admin\.html|[\w.-]+\.(?:webmanifest|webp|png|jpg)|(?:works|fonts)\/[\w.-]+)$/.test(url.pathname)) return;
  const cache=caches.open(url.pathname.startsWith('/admin.') ? ADMIN : CACHE);
  const network=fetch(e.request);
  e.waitUntil(network.then(async r=>{
    if(r.ok && !url.search && !r.redirected && !r.headers.get('cache-control')?.includes('no-store')){
      const copy=r.clone();
      await (await cache).put(e.request,copy);
    }
  }).catch(()=>{}));
  e.respondWith(network.catch(async ()=> (await (await cache).match(e.request,{ignoreSearch:e.request.mode==='navigate'})) || Response.error()));
});

// Пуш: { title, body, url, tag }
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'browlash.look', {
    body: d.body || '', icon: './icon-192.png', badge: './icon-192.png', tag: d.tag || undefined, renotify: !!d.tag,
    data: { url: d.url || './' }, lang: 'ru'
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './admin.html', self.location.href).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const same = list.find(w => w.url === target);
    if (same) return same.focus();
    const any = list.find(w => new URL(w.url).origin === self.location.origin);
    if (any && 'navigate' in any) return any.navigate(target).then(w => (w || any).focus());
    return self.clients.openWindow(target);
  }));
});
