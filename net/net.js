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
        rm = B[kind]({ appId: app }, room);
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
    function mk(kind) {
      var tag = kind, be, h = {
        peer: function (p) { var k = tag + ':' + p; if (!peers[k]) { peers[k] = 1; o.onPeer && o.onPeer(k); } },
        leave: function (p) { var k = tag + ':' + p; if (peers[k]) { delete peers[k]; o.onLeave && o.onLeave(k); } },
        msg: function (m, p) { got = true; o.onMsg && o.onMsg(m, tag + ':' + p); },
        ready: function () { o.onStatus && o.onStatus('Đang chờ người chơi khác trong phòng…'); },
        status: function (t) { o.onStatus && o.onStatus(t); }
      };
      be = kind === 'bc' ? bcBackend(o.room, app, h) : trysteroBackend(kind, o.room, app, h);
      be.tag = tag; rooms.push(be); return be;
    }
    if (via === 'bc') mk('bc');
    else if (via === 'nostr' || via === 'mqtt') mk(via);
    else if (o.role === 'host') { mk('nostr'); mk('mqtt'); }  // chủ phòng nghe cả hai kênh
    else { mk('nostr'); timer = setTimeout(function () { if (!closed && !got) { o.onStatus && o.onStatus('Đang thử kênh dự phòng…'); mk('mqtt'); } }, 7000); }
    return {
      send: function (m, pid) {
        rooms.forEach(function (r) {
          if (pid) { var i = pid.indexOf(':'); if (pid.slice(0, i) === r.tag) r.send(m, pid.slice(i + 1)); }
          else r.send(m, null);
        });
      },
      peers: function () { return Object.keys(peers); },
      close: function () { closed = true; clearTimeout(timer); rooms.forEach(function (r) { r.close(); }); rooms = []; peers = {}; }
    };
  }
  g.Net = { open: open, rid: rid };
})(window);
