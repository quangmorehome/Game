/* Net — lớp mạng chơi cùng nhau qua link (không cần máy chủ riêng).
   Net.open({room, app, via, onPeer(pid), onLeave(pid), onMsg(msg, pid), onStatus(text)}) -> {send(msg, pid?), close(), peers()}
   via: 'auto' (rly = chuyển tiếp qua MQTT, + nostr + mqtt P2P) | 'nostr' | 'mqtt' | 'bc' (BroadcastChannel – chỉ để thử trong cùng một trình duyệt)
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
  var TURN = [];  // các TURN miễn phí công cộng đều đã chết; kênh MQTT chuyển tiếp ('rly') thay thế. Thêm TURN riêng nếu có.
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


  /* Kênh chuyển tiếp qua MQTT (WebSocket): tin nhắn đi qua máy chủ công cộng nên KHÔNG phụ thuộc NAT/TURN — dùng được khác mạng, 4G, Wi-Fi công ty.
     Tự viết client MQTT 3.1.1 tối giản (QoS0). Gửi/nhận đồng thời qua nhiều broker; lớp Net.open lo khử trùng. */
  var RLY = g.__NET_MQTT || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt'];
  var enc = new TextEncoder(), dec = new TextDecoder();
  function u16(n) { return [n >> 8 & 255, n & 255]; }
  function str(x) { var b = enc.encode(x); return u16(b.length).concat(Array.prototype.slice.call(b)); }
  function remLen(n) { var o = []; do { var d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return o; }
  function pkt(type, body) { var a = [type].concat(remLen(body.length)); var u = new Uint8Array(a.length + body.length); u.set(a, 0); u.set(body, a.length); return u; }
  function mqttConn(url, topic, cid, on) {
    var ws = null, dead = false, up = false, ping = null, backoff = 1500, buf = [], rx = new Uint8Array(0), rt = null, lastRx = Date.now(), wd = null;
    function connect() {
      if (dead) return; var w;
      try { w = new WebSocket(url, 'mqtt'); } catch (e) { return retry(); }
      ws = w; w.binaryType = 'arraybuffer'; rx = new Uint8Array(0);
      w.onopen = function () { var b = [].concat(str('MQTT'), [4, 2], u16(30), str(cid)); w.send(pkt(0x10, new Uint8Array(b))); };
      w.onmessage = function (e) {
        lastRx = Date.now(); var nb = new Uint8Array(e.data), d = new Uint8Array(rx.length + nb.length), i = 0; d.set(rx, 0); d.set(nb, rx.length);
        while (i < d.length) {
          var t = d[i], m = 1, len = 0, k, j = i + 1, ok = false;
          while (j < d.length) { k = d[j++]; len += (k & 127) * m; m *= 128; if (!(k & 128)) { ok = true; break; } }
          if (!ok || j + len > d.length) break;   // gói chưa đủ -> chờ phần sau (broker có thể cắt nhỏ)
          var body = d.subarray(j, j + len); i = j + len;
          if (t >> 4 === 2) { up = true; backoff = 1500; w.send(pkt(0x82, new Uint8Array([0, 1].concat(str(topic), [0])))); clearInterval(ping); ping = setInterval(function () { try { w.send(new Uint8Array([0xC0, 0])); } catch (x) { } }, 15000); on.up(url); var q = buf; buf = []; q.forEach(function (x) { send(x); }); }
          else if (t >> 4 === 3) { var tl = body[0] << 8 | body[1], off = 2 + tl; if (t & 6) off += 2; try { on.msg(JSON.parse(dec.decode(body.subarray(off)))); } catch (x) { } }
        }
        rx = d.slice(i);
      };
      w.onclose = w.onerror = function () { if (ws !== w) return; ws = null; up = false; clearInterval(ping); retry(); };
    }
    function retry() { if (dead || rt) return; rt = setTimeout(function () { rt = null; connect(); }, backoff); backoff = Math.min(backoff * 1.6, 15000); }
    function kick() {  // iPhone quay lại từ nền / đổi mạng: bỏ socket cũ (có thể đã chết ngầm), nối lại ngay
      if (dead) return; backoff = 300; clearTimeout(rt); rt = null; var w = ws; ws = null; up = false; clearInterval(ping);
      try { w && (w.onclose = w.onerror = null, w.close()); } catch (e) { } connect();
    }
    wd = setInterval(function () { if (!dead && up && Date.now() - lastRx > 50000) kick(); }, 10000);  // socket chết ngầm: 50s không có gì (kể cả PINGRESP)
    function send(o) {
      if (!up || !ws) { if (buf.length < 30) buf.push(o); return; }
      try { var t = str(topic), pl = enc.encode(JSON.stringify(o)), b = new Uint8Array(t.length + pl.length); b.set(t, 0); b.set(pl, t.length); ws.send(pkt(0x30, b)); } catch (e) { }
    }
    connect();
    return { send: send, kick: kick, close: function () { dead = true; clearInterval(ping); clearInterval(wd); clearTimeout(rt); try { ws && ws.close(); } catch (e) { } } };
  }
  function rlyBackend(room, app, h) {
    var id = rid(), topic = 'hoanhtam/' + app + '/' + room, seen = {}, alive = true, tmr, ups = 0, readied = false, cs = [];
    function post(m) { m.f = id; cs.forEach(function (c) { c.send(m); }); }
    function hello() { post({ k: 'hi' }); }
    function onMsg(m) {
      if (!alive || !m || m.f === id) return;
      if (m.k === 'hi') { if (!seen[m.f]) { seen[m.f] = Date.now(); h.peer(m.f); hello(); } else seen[m.f] = Date.now(); }
      else if (m.k === 'bye') { if (seen[m.f]) { delete seen[m.f]; h.leave(m.f); } }
      else if (m.k === 'd' && (!m.t || m.t === id)) {
        if (!seen[m.f]) { seen[m.f] = Date.now(); h.peer(m.f); } else seen[m.f] = Date.now();
        h.msg(m.d, m.f);
      }
    }
    RLY.forEach(function (u) { cs.push(mqttConn(u, topic, 'ht' + rid() + rid(), { msg: onMsg, up: function () { if (!readied) { readied = true; h.ready(); } hello(); } })); });
    tmr = setInterval(function () { hello(); var n = Date.now(); Object.keys(seen).forEach(function (k) { if (n - seen[k] > 9000) { delete seen[k]; h.leave(k); } }); }, 2500);
    return {
      send: function (d, to) { post({ k: 'd', t: to || null, d: d }); },
      wake: function () { var n = Date.now(); Object.keys(seen).forEach(function (k) { seen[k] = n; }); cs.forEach(function (c) { c.kick(); }); },
      close: function () { alive = false; clearInterval(tmr); post({ k: 'bye' }); setTimeout(function () { cs.forEach(function (c) { c.close(); }); }, 300); }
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
      be = kind === 'bc' ? bcBackend(o.room, app, h) : kind === 'rly' ? rlyBackend(o.room, app, h) : trysteroBackend(kind, o.room, app, h);
      be.tag = tag; rooms.push(be); return be;
    }
    var hist = {};
    function seen(c, s) { return hist[c + ':' + s]; }
    function mark(c, s) { hist[c + ':' + s] = 1; var ks = Object.keys(hist); if (ks.length > 400) ks.slice(0, 200).forEach(function (x) { delete hist[x]; }); }
    if (via === 'bc') mk('bc');
    else if (via === 'nostr' || via === 'mqtt' || via === 'rly') mk(via);
    else { mk('rly'); mk('nostr'); mk('mqtt'); }  // cả hai kênh cùng lúc để nối nhanh và dự phòng nhau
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
      wake: function () { rooms.forEach(function (r) { if (r.wake) r.wake(); }); },
      close: function () { closed = true; clearTimeout(timer); clearInterval(timer); rooms.forEach(function (r) { r.close(); }); rooms = []; peers = {}; }
    };
  }
  var opened = [];
  function wakeAll() { opened.slice().forEach(function (n) { try { n.wake(); } catch (e) { } }); g.dispatchEvent(new Event('net:wake')); }
  if (g.addEventListener) {
    document.addEventListener('visibilitychange', function () { if (!document.hidden) wakeAll(); });
    g.addEventListener('pageshow', function (e) { if (e.persisted) wakeAll(); });
    g.addEventListener('online', wakeAll);
  }
  g.Net = { open: function (o) { var n = open(o), c = n.close; opened.push(n); n.close = function () { var i = opened.indexOf(n); if (i >= 0) opened.splice(i, 1); c(); }; return n; }, rid: rid };
})(window);
