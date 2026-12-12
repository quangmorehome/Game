const V = 'games-v114';
const CORE = ['./', './index.html', './dobua/', './dobua/index.html', './dobua/qs.js', './rubik/', './rubik/index.html', './xiangqi/', './xiangqi/index.html', './caro/', './caro/index.html', './domino/', './domino/index.html', './domino/engine.js', './ganh/', './ganh/index.html', './ganh/engine.js', './chess/', './chess/index.html', './tycoon/', './tycoon/index.html', './net/net.js', './net/lobby.js', './net/room.js', './net/cg.js', './net/sfx.js', './net/ui.js', './othello/', './othello/index.html', './g2048/', './g2048/index.html', './mines/', './mines/index.html', './xidach/', './xidach/index.html', './baucua/', './baucua/index.html', './baicao/', './lieng/', './lieng/index.html', './gameart/lieng.webp', './baicao/index.html', './cangua/', './cangua/index.html', './cangua/board3d.js', './vendor/three.min.js', './diag/', './diag/index.html', './tienlen/', './tienlen/index.html', './sam/', './sam/index.html', './tala/', './tala/index.html', './binh/', './binh/index.html', './sudoku/', './sudoku/index.html', './line98/', './line98/index.html', './poker/', './poker/index.html', './oanquan/', './oanquan/index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './icons/favicon-96.png', './gameart/logo.webp', './gameart/baicao.webp', './gameart/baucua.webp', './gameart/binh.webp', './gameart/cangua.webp', './gameart/caro.webp', './gameart/ganh.webp', './gameart/domino.webp', './gameart/chess.webp', './gameart/g2048.webp', './gameart/line98.webp', './gameart/mines.webp', './gameart/oanquan.webp', './gameart/othello.webp', './gameart/poker.webp', './gameart/rubik.webp', './gameart/sam.webp', './gameart/sudoku.webp', './gameart/tala.webp', './gameart/tienlen.webp', './gameart/tycoon.webp', './gameart/tycoon-bot.webp', './gameart/xiangqi.webp', './gameart/xidach.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const isPage = r.mode === 'navigate' || (r.headers.get('accept') || '').includes('text/html');
  if (isPage) { // trang: ưu tiên mạng để luôn mới, mất mạng thì dùng bản đã lưu
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
