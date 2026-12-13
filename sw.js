// 앱 껍데기(HTML·아이콘)만 보관한다. 음원·그림은 용량이 커서 보관하지 않는다.
// 버전은 index.html 의 APP_VERSION 값이 'sw.js?v=...' 로 전달된다 (이 파일은 고칠 필요 없음).
const VERSION = new URL(self.location.href).searchParams.get('v') || '1';
const CACHE = 'john2-shell-' + VERSION;
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      // cache:'reload' → 브라우저 캐시를 건너뛰고 GitHub에서 새로 받아 보관
      .then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))) // 예전 버전 보관본 삭제
      .then(() => self.clients.claim())
  );
});

// 화면(HTML)은 인터넷이 되면 항상 최신본(브라우저 캐시도 확인), 안 되면 보관본을 쓴다.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  e.respondWith(
    fetch(new Request(req, { cache: 'no-cache' })).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copy));
      }
      return res;
    }).catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
  );
});
