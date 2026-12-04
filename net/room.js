/* Room — phòng chơi 2 người qua link cho các game cờ (chủ phòng = ghế 0, người vào = ghế 1).
   Room.init({app, title, getSettings(), onStart(info), onMsg(msg), onGone(text), onLeave()})
   info = { first: bool (bạn đi trước), seat, names:[chủ, khách], settings, n }
   Room.show(), Room.hide(), Room.send(m), Room.active(), Room.host(), Room.restart()
   Thử cục bộ: thêm ?net=bc vào địa chỉ trang. */
(function (g) {
  'use strict';
  var cfg = null, ol = null, box = null, startN = 0;
  var NETVIA = (location.search.match(/[?&]net=(\w+)/) || [])[1] || 'auto';
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function code() { var c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = '', i; for (i = 0; i < 5; i++) r += c[Math.random() * c.length | 0]; return r; }
  function link() { return location.origin + location.pathname + '?room=' + ol.room; }

  function css() {
    if (document.getElementById('roomCss')) return;
    var s = document.createElement('style'); s.id = 'roomCss';
    s.textContent = '.rmo{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:12px;font-family:inherit}.rmo[hidden]{display:none}' +
      '.rmc{width:min(460px,100%);max-height:92vh;max-height:92dvh;overflow:auto;background:#fff;color:#1b2233;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px;box-shadow:0 20px 60px rgba(0,0,0,.4)}' +
      '@media (prefers-color-scheme:dark){.rmc{background:#1d2433;color:#eef1f8}.rmc input,.rmc select{background:#11161f;color:#eef1f8;border-color:#3a4459}.rmc .rb{background:#2a3347;color:#eef1f8}}' +
      '.rmc h2{margin:0;font-size:1.15rem}.rmc .rr{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.rmc input,.rmc select{font:inherit;padding:9px 10px;border-radius:10px;border:1px solid #c5cbd8;min-width:0}' +
      '.rmc .rb{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;background:#e8ecf4;color:#1b2233;cursor:pointer;min-height:42px}.rmc .rb.p{background:#2e66c9;color:#fff}.rmc .rb:disabled{opacity:.5}' +
      '.rmc .rs{font-size:.86rem;opacity:.75}.rmc .rp{display:flex;gap:8px;align-items:center;padding:6px 0}.rmc .rp i{width:12px;height:12px;border-radius:50%;display:inline-block}';
    document.head.appendChild(s);
    box = document.createElement('div'); box.className = 'rmo'; box.hidden = true; box.innerHTML = '<div class="rmc" role="dialog" aria-label="Chơi online"></div>'; document.body.appendChild(box);
  }
  function inner() { return box.firstChild; }

  function init(c) { cfg = c; css(); var q = (location.search.match(/[?&]room=([A-Za-z0-9]+)/) || [])[1]; if (q) { setTimeout(function () { show(); }, 0); return true; } return false; }
  function show() { css(); box.hidden = false; render(); }
  function hide() { if (box) box.hidden = true; }
  function active() { return !!(ol && ol.started); }
  function isHost() { return !!(ol && ol.role === 'host'); }
  function send(m) { if (ol && ol.net) ol.net.send(m, ol.peer || null); }

  function open(role, room, name) {
    leave(true); name = (name || '').trim().slice(0, 14) || (role === 'host' ? 'Chủ phòng' : 'Khách'); lsSet('rm.name', name);
    ol = { role: role, room: room, name: name, peer: null, guest: null, started: false, status: 'Đang kết nối…', first: 0 };
    ol.net = g.Net.open({
      room: cfg.app + '-' + room, role: role, via: NETVIA,
      onStatus: function (t) { if (ol && !ol.peer) { ol.status = t; refresh(); } },
      onPeer: function (pid) { if (ol && role === 'guest') g.Net && ol.net.send({ t: 'hello', name: ol.name }, pid); },
      onLeave: function (pid) {
        if (!ol || pid !== ol.peer) return;
        if (role === 'host' && !ol.started) { ol.peer = null; ol.guest = null; ol.status = 'Người chơi đã rời phòng.'; refresh(); return; }
        ol.status = 'Đối thủ đã mất kết nối.'; if (cfg.onGone) cfg.onGone(ol.status); ol.dead = true; show();
      },
      onMsg: onMsg
    });
    if (role === 'guest') ol.hello = setInterval(function () { if (ol && !ol.peer) ol.net.send({ t: 'hello', name: ol.name }); }, 3000);
    render();
  }
  function leave(silent) {
    if (!ol) return; try { ol.net.send({ t: 'bye' }, ol.peer || null); } catch (e) { }
    clearInterval(ol.hello); try { ol.net.close(); } catch (e) { } var was = ol.started; ol = null;
    if (!silent) { hide(); if (cfg.onLeave) cfg.onLeave(was); }
  }
  function onMsg(m, pid) {
    if (!ol || !m) return;
    if (m.t === 'hello' && ol.role === 'host') {
      if (ol.peer && ol.peer !== pid) { ol.net.send({ t: 'full' }, pid); return; }
      ol.peer = pid; ol.guest = String(m.name || 'Khách').slice(0, 14); ol.net.send({ t: 'lobby', host: ol.name, guest: ol.guest, started: ol.started }, pid);
      if (ol.started) { ol.net.send(startMsg(), pid); }
      refresh(); return;
    }
    if (m.t === 'bye') { if (pid === ol.peer) { ol.status = 'Đối thủ đã rời phòng.'; if (cfg.onGone) cfg.onGone(ol.status); ol.dead = true; if (ol.role === 'host' && !ol.started) { ol.peer = null; ol.guest = null; ol.dead = false; } show(); } return; }
    if (ol.role === 'guest') {
      if (m.t === 'lobby') { ol.peer = pid; clearInterval(ol.hello); ol.hostName = m.host; ol.status = ''; refresh(); }
      else if (m.t === 'full') { ol.status = 'Phòng đã đủ người.'; refresh(); }
      else if (m.t === 'start') { ol.peer = pid; clearInterval(ol.hello); ol.started = true; ol.dead = false; hide(); cfg.onStart({ first: !m.firstHost, seat: 1, names: [m.host, m.guest], settings: m.settings || {}, n: m.n }); }
      else if (pid === ol.peer && cfg.onMsg) cfg.onMsg(m);
      return;
    }
    if (pid !== ol.peer) return;
    if (cfg.onMsg) cfg.onMsg(m);
  }
  function startMsg() { return { t: 'start', n: startN, firstHost: ol.first === 0, host: ol.name, guest: ol.guest, settings: ol.settings || {} }; }
  function start() {
    if (!ol || ol.role !== 'host' || !ol.peer) return;
    startN++; var f = +(ol.sel || 0); ol.first = f === 2 ? (Math.random() < 0.5 ? 0 : 1) : f; ol.settings = cfg.getSettings ? cfg.getSettings() : {};
    ol.started = true; ol.dead = false; ol.net.send(startMsg(), ol.peer); hide();
    cfg.onStart({ first: ol.first === 0, seat: 0, names: [ol.name, ol.guest], settings: ol.settings, n: startN });
  }
  function restart() { if (!ol || ol.role !== 'host' || !ol.peer) return; ol.first = 1 - ol.first; ol.sel = ol.first; ol.settings = cfg.getSettings ? cfg.getSettings() : {}; startN++; ol.net.send(startMsg(), ol.peer); cfg.onStart({ first: ol.first === 0, seat: 0, names: [ol.name, ol.guest], settings: ol.settings, n: startN }); }

  function refresh() { if (box && !box.hidden) render(); }
  function render() {
    if (!box) return; var b = inner(), h, q = (location.search.match(/[?&]room=([A-Za-z0-9]+)/) || [])[1] || '';
    if (!ol) {
      h = '<div class="rr" style="justify-content:space-between"><h2>🌐 Chơi online · ' + esc(cfg.title) + '</h2><button class="rb" id="rmX" type="button">Đóng</button></div><div class="rs">Tạo phòng rồi gửi link cho bạn bè (2 người, không cần tài khoản).</div>' +
        '<input id="rmName" maxlength="14" placeholder="Tên của bạn" value="' + esc(lsGet('rm.name', '')) + '">' +
        '<button class="rb p" id="rmCreate" type="button">Tạo phòng mới</button>' +
        '<div class="rr"><input id="rmCode" maxlength="5" placeholder="Mã phòng" value="' + esc(q.toUpperCase()) + '" style="text-transform:uppercase;width:8em"><button class="rb' + (q ? ' p' : '') + '" id="rmJoin" type="button">Vào phòng</button></div>' +
        '<div class="rs">Kết nối trực tiếp giữa hai máy (WebRTC). Một số mạng công ty/trường có thể chặn.</div>';
      b.innerHTML = h;
      b.querySelector('#rmX').onclick = function () { hide(); if (cfg.onLeave) cfg.onLeave(false); };
      b.querySelector('#rmCreate').onclick = function () { open('host', code(), b.querySelector('#rmName').value); };
      b.querySelector('#rmJoin').onclick = function () { var c = b.querySelector('#rmCode').value.trim().toUpperCase(); if (c.length < 3) return; open('guest', c, b.querySelector('#rmName').value); };
      return;
    }
    var host = ol.role === 'host', hn = host ? ol.name : (ol.hostName || '…'), gn = host ? ol.guest : ol.name;
    h = '<div class="rr" style="justify-content:space-between"><h2>Phòng ' + ol.room + '</h2><button class="rb" id="rmX" type="button">' + (ol.started && !ol.dead ? 'Về bàn chơi' : 'Đóng') + '</button></div>';
    if (host) h += '<div class="rs">Gửi link này cho bạn bè:</div><div class="rr"><input id="rmLink" readonly value="' + esc(link()) + '" style="flex:1"><button class="rb" id="rmCopy" type="button">Sao chép</button>' + (navigator.share ? '<button class="rb" id="rmShare" type="button">Chia sẻ</button>' : '') + '</div>';
    if (ol.status) h += '<div class="rs">' + esc(ol.status) + '</div>';
    h += '<div><div class="rp"><i style="background:#d6403a"></i><b>' + esc(hn) + '</b><span class="rs">chủ phòng</span></div><div class="rp"><i style="background:#2b6cdf"></i><b>' + (gn ? esc(gn) : '<span class="rs">Đang chờ người chơi…</span>') + '</b></div></div>';
    if (host && !ol.started) h += '<label class="rs">Bạn đi: <select id="rmSel"><option value="0">Trước</option><option value="1">Sau</option><option value="2">Ngẫu nhiên</option></select></label><button class="rb p" id="rmGo" type="button"' + (ol.peer ? '' : ' disabled') + '>Bắt đầu ván</button>';
    else if (!host && !ol.started) h += '<div class="rs">Chờ chủ phòng bắt đầu…</div>';
    h += '<button class="rb" id="rmLeave" type="button">Rời phòng</button>';
    b.innerHTML = h;
    b.querySelector('#rmX').onclick = function () { if (ol && ol.started && !ol.dead) hide(); else if (!ol || !ol.started) { leave(); } else hide(); };
    b.querySelector('#rmLeave').onclick = function () { leave(); };
    var cp = b.querySelector('#rmCopy'); if (cp) cp.onclick = function () { var el = b.querySelector('#rmLink'); el.select(); try { navigator.clipboard.writeText(el.value); } catch (e) { document.execCommand('copy'); } cp.textContent = 'Đã chép'; };
    var sh = b.querySelector('#rmShare'); if (sh) sh.onclick = function () { navigator.share({ title: cfg.title, text: 'Vào chơi ' + cfg.title + ' cùng mình', url: link() }).catch(function () { }); };
    var sel = b.querySelector('#rmSel'); if (sel) { sel.value = String(ol.sel || 0); sel.onchange = function () { ol.sel = +this.value; }; }
    var go = b.querySelector('#rmGo'); if (go) go.onclick = start;
  }
  g.Room = { init: init, show: show, hide: hide, send: send, active: active, host: isHost, restart: restart, leave: function () { leave(); }, get ol() { return ol; } };
})(window);
