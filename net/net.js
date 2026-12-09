/* Net — lớp mạng chơi cùng nhau qua link (không cần máy chủ riêng).
   Net.open({room, app, via, onPeer(pid), onLeave(pid), onMsg(msg, pid), onStatus(text)}) -> {send(msg, pid?), close(), peers()}
   via: 'auto' (nostr rồi mqtt) | 'nostr' | 'mqtt' | 'bc' (BroadcastChannel – chỉ để thử trong cùng một trình duyệt)
   Mọi tin nhắn là JSON. pid = "kênh:mã-máy". */
(function (g) {
  'use strict';
  var BUNDLE = null;
  function loadBundle(cb) {
    if (g.TrysteroBundle) return cb(null, g.TrysteroBundle);
    if (BUNDLE) return BUNDLE.push(cb);
    BUNDLE = [cb];
    var s = document.createElement('script'), base = (document.currentScript && document.currentScript.src) || '';
    s.src = (g.__NET_BASE || '../net/') + 'trystero.min.js';
    s.onload = function () { var q = BUNDLE; BUNDLE = null; q.forEach(function (f) { f(null, g.TrysteroBundle); }); };
    s.onerror = function () { var q = BUNDLE; BUNDLE = null; q.forEach(function (f) { f(new Error('Không tải được thư viện mạng')); }); };
    document.head.appendChild(s);
  }
  /* TURN: openrelay.metered.ca đã ngừng; dùng freestun/freeturn công cộng + máy chủ riêng nếu có (localStorage 'net.turn' = JSON mảng iceServers) */
  var TURN = [
    { urls: ['turn:freestun.net:3478', 'turn:freestun.net:5349', 'turns:freestun.net:5349'], username: 'free', credential: 'free' },
    { urls: ['turn:freeturn.net:3478', 'turns:freeturn.net:5349'], username: 'free', credential: 'free' }
  ];
  try { var cu = JSON.parse(localStorage.getItem('net.turn') || 'null'); if (cu && cu.length) TURN = cu.concat(TURN); } catch (e) { }
  /* Metered.ca (free 20GB/tháng): lưu 'net.turnUrl' = https://TÊN.metered.live/api/v1/turn/credentials?apiKey=KEY ; hoặc điền DEFAULT_TURN_URL để mọi máy dùng chung */
  var DEFAULT_TURN_URL = '';
  var tu = ''; try { tu = localStorage.getItem('net.turnUrl') || DEFAULT_TURN_URL; } catch (e) { tu = DEFAULT_TURN_URL; }
  if (tu) {
    try { var cc = JSON.parse(localStorage.getItem('net.turnCache') || 'null'); if (cc && cc.length) TURN = cc.concat(TURN); } catch (e) { }
    try { fetch(tu).then(function (r) { return r.json(); }).then(function (a) { if (a && a.length) { localStorage.setItem('net.turnCache', JSON.stringify(a)); a.forEach(function (x) { if (TURN.indexOf(x) < 0) TURN.unshift(x); }); } }).catch(function () { }); } catch (e) { }
  }
  g.NetTURN = TURN;
  function rid() { return Math.random().toString(36).slice(2, 10); }

  function bcBackend(room, app, h) {
    var id = rid(), ch = new BroadcastChannel('net:' + app + ':' + room), seen = {}, alive = true, tmr;
    function post(m) { try { ch.postMessage(m); } catch (e) { } }
    function hello() { post({ k: 'hi', f: id }); }
    ch.onmessage = function (e) {
      var m = e.data; if (!alive || !m || m.f === id) return;
      if (m.k === 'hi') { if (!seen[m.f]) { seen[m.f] = Date.now(); h.peer(m.f); hello(); } else seen[m.f] = Date.now(); }
      else if (m.k === 'bye') { if (seen[m.f]) { delete seen[m.f]; h.leave(m.f); } }
      else if (m.k === 'd' && (!m.t || m.t === id)) { seen[m.f] = Date.now(); h.msg(m.d, m.f); }
    };
    tmr = setInterval(function () { hello(); var n = Date.now(); Object.keys(seen).forEach(function (k) { if (n - seen[k] > 4500) { delete seen[k]; h.leave(k); } }); }, 1200);
    hello(); setTimeout(function () { h.ready(); }, 50);
    return {
      send: function (d, to) { post({ k: 'd', f: id, t: to || null, d: d }); },
      close: function () { alive = false; clearInterval(tmr); post({ k: 'bye', f: id }); ch.close(); }
    };
  }

  function trysteroBackend(kind, room, app, h) {
    var rm = null, act = null, dead = false;
    loadBundle(function (err, B) {
      if (dead) return;
      if (err || !B || !B[kind]) { h.status('Không tải được thư viện mạng.'); return; }
      try {
        rm = B[kind]({ appId: app, relayConfig: { redundancy: kind === 'nostr' ? 8 : 4, warnOnRelayFailure: false }, turnConfig: TURN }, room);
        act = rm.makeAction('m');
        act.onMessage(function (d, ctx) { var m; try { m = typeof d === 'string' ? JSON.parse(d) : d; } catch (e) { return; } h.msg(m, ctx.peerId); });
        rm.onPeerJoin(function (c) { h.peer(c.peerId); });
        rm.onPeerLeave(function (c) { h.leave(c.peerId); });
        h.ready();
      } catch (e) { h.status('Lỗi kết nối: ' + (e && e.message || e)); }
    });
    return {
      send: function (d, to) { if (!act) return; var s = JSON.stringify(d); try { (to ? act.send(s, { target: to }) : act.send(s)).catch(function () { }); } catch (e) { } },
      close: function () { dead = true; try { rm && rm.leave(); } catch (e) { } }
    };
  }

  function open(o) {
    var app = o.app || 'quangmorehome-games', via = o.via || 'auto', rooms = [], peers = {}, closed = false, got = false, timer = null;
    var cid = rid(), seq = 0, lastSeq = {}, canon = {}, alias = {};  // canon: cid -> pid chính; alias: pid -> cid
    function mk(kind) {
      var tag = kind, be, h = {
        peer: function (p) { var k = tag + ':' + p; if (!peers[k]) { peers[k] = 1; o.onPeer && o.onPeer(k); } },
        leave: function (p) {
          var k = tag + ':' + p, c = alias[k]; delete alias[k];
          if (c && canon[c] === k) { delete canon[c]; var alt = Object.keys(alias).filter(function (x) { return alias[x] === c; })[0]; if (alt) { canon[c] = alt; return; } }
          else if (c && Object.keys(alias).some(function (x) { return alias[x] === c; })) return;  // máy này còn kênh khác
          if (peers[k]) { delete peers[k]; o.onLeave && o.onLeave(k); }
        },
        msg: function (m, p) {
          var k = tag + ':' + p; got = true;
          if (m && m._c !== undefined) {
            var c = m._c; alias[k] = c; if (!canon[c]) canon[c] = k;
            if (seen(c, m._s)) return; mark(c, m._s);
            m = m.d; k = canon[c];
          }
          o.onMsg && o.onMsg(m, k);
        },
        ready: function () { o.onStatus && o.onStatus('Đang chờ người chơi khác trong phòng…'); },
        status: function (t) { o.onStatus && o.onStatus(t); }
      };
      be = kind === 'bc' ? bcBackend(o.room, app, h) : trysteroBackend(kind, o.room, app, h);
      be.tag = tag; rooms.push(be); return be;
    }
    var hist = {};
    function seen(c, s) { return hist[c + ':' + s]; }
    function mark(c, s) { hist[c + ':' + s] = 1; var ks = Object.keys(hist); if (ks.length > 400) ks.slice(0, 200).forEach(function (x) { delete hist[x]; }); }
    if (via === 'bc') mk('bc');
    else if (via === 'nostr' || via === 'mqtt') mk(via);
    else { mk('nostr'); mk('mqtt'); }  // cả hai kênh cùng lúc để nối nhanh và dự phòng nhau
    var tries = 0;
    if (via === 'auto' && o.role !== 'host') timer = setInterval(function () {
      if (closed || got) return; tries++;
      if (tries === 4) o.onStatus && o.onStatus('Chưa thấy chủ phòng… đang thử lại (kiểm tra mã phòng và mạng).');
      if (tries === 10) o.onStatus && o.onStatus('Vẫn chưa nối được. Mạng có thể chặn kết nối trực tiếp — thử đổi Wi‑Fi/4G rồi vào lại link.');
    }, 3000);
    return {
      send: function (m, pid) {
        var w = { _c: cid, _s: ++seq, d: m };
        if (via === 'bc') w = m;
        rooms.forEach(function (r) {
          if (pid) { var i = pid.indexOf(':'); if (pid.slice(0, i) === r.tag) r.send(w, pid.slice(i + 1)); }
          else r.send(w, null);
        });
      },
      peers: function () { return Object.keys(peers); },
      close: function () { closed = true; clearTimeout(timer); clearInterval(timer); rooms.forEach(function (r) { r.close(); }); rooms = []; peers = {}; }
    };
  }
  g.Net = { open: open, rid: rid };
})(window);
