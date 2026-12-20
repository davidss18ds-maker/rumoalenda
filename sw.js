// Rumo à Lenda · app instalado
// Página: sempre busca a versão nova na internet (offline usa a última salva).
// Escudos, ícones e demais arquivos do próprio site: usa o salvo e atualiza por trás.
const CACHE = 'rl-v2';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // Firebase, GoatCounter, PIX: direto na internet
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r, { cache: 'no-store' }).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put('/', c)); return res; })
      .catch(() => caches.match('/').then(m => m || caches.match(r))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(r).then(m => {
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => m);
    return m || net;
  })));
});
