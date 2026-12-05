/* Room — phòng chơi 2 người qua link cho các game cờ (chủ phòng = ghế 0, người vào = ghế 1).
   Room.init({app, title, max (mặc định 2), getSettings(), onStart(info), onMsg(msg, seat), onGone(text), onSeatLeft(seat), onLeave()})
   info = { first: bool (bạn đi trước; chỉ có nghĩa khi max=2), seat, names:[theo ghế], total, humans, settings, n }
   Room.show(), Room.hide(), Room.send(m, seat?), Room.active(), Room.host(), Room.restart()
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
      '@media (prefers-color-scheme:dark){.rmc{background:#1d2433;color:#eef1f8}.rmc input,.rmc select{background:#11161f;color:#eef1f8;border-color:#3a4459}.rmc .rmrb{background:#2a3347;color:#eef1f8}}' +
      '.rmc>*{flex-shrink:0}.rmc h2{margin:0;font-size:1.15rem}.rmc .rmrr{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.rmc input,.rmc select{font:inherit;padding:9px 10px;border-radius:10px;border:1px solid #c5cbd8;min-width:0}' +
      '.rmc .rmrb{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;background:#e8ecf4;color:#1b2233;cursor:pointer;min-height:42px}.rmc .rmrb.p{background:#2e66c9;color:#fff}.rmc .rmrb:disabled{opacity:.5}' +
      '.rmc .rmrs{font-size:.86rem;opacity:.75}.rmc .rmrp{display:flex;gap:8px;align-items:center;padding:6px 0}.rmc .rmrp i{width:12px;height:12px;border-radius:50%;display:inline-block}';
    document.head.appendChild(s);
    box = document.createElement('div'); box.className = 'rmo'; box.hidden = true; box.innerHTML = '<div class="rmc" role="dialog" aria-label="Chơi online"></div>'; document.body.appendChild(box);
  }
  function inner() { return box.firstChild; }

  function init(c) { cfg = c; css(); var q = (location.search.match(/[?&]room=([A-Za-z0-9]+)/) || [])[1]; if (q) { setTimeout(function () { show(); }, 0); return true; } return false; }
  function show() { css(); box.hidden = false; render(); }
  function hide() { if (box) box.hidden = true; }
  function active() { return !!(ol && ol.started); }
  function isHost() { return !!(ol && ol.role === 'host'); }
  function maxN() { return (cfg && cfg.max) || 2; }
  function send(m, seat) {
    if (!ol || !ol.net) return;
    if (ol.role === 'guest') { ol.net.send(m, ol.peer || null); return; }
    if (seat != null) { var gg = ol.guests[seat - 1]; if (gg) ol.net.send(m, gg.pid); return; }
    ol.guests.forEach(function (x) { if (x) ol.net.send(m, x.pid); });
  }
  function names() { return [ol.name].concat(ol.guests.map(function (x) { return x ? x.name : ''; })); }
  function lobbyPush() { if (!ol || ol.role !== 'host') return; var nm = names(); ol.guests.forEach(function (x) { if (x) ol.net.send({ t: 'lobby', names: nm, total: ol.total, host: ol.name, guest: nm[1] }, x.pid); }); }

  function open(role, room, name) {
    leave(true); name = (name || '').trim().slice(0, 14) || (role === 'host' ? 'Chủ phòng' : 'Khách'); lsSet('rm.name', name);
    ol = { role: role, room: room, name: name, peer: null, guest: null, guests: [], total: maxN(), started: false, status: 'Đang kết nối…', first: 0 };
    ol.net = g.Net.open({
      room: cfg.app + '-' + room, role: role, via: NETVIA,
      onStatus: function (t) { if (ol && !ol.peer) { ol.status = t; refresh(); } },
      onPeer: function (pid) { if (ol && role === 'guest') g.Net && ol.net.send({ t: 'hello', name: ol.name }, pid); },
      onLeave: function (pid) {
        if (!ol) return;
        if (role === 'host') { guestLeft(pid); return; }
        if (pid !== ol.peer) return;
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
      var ex = ol.guests.filter(function (x) { return x && x.pid === pid; })[0];
      if (!ex) {
        if ((!ol.started && ol.guests.length >= maxN() - 1) || (ol.started && maxN() === 2)) { ol.net.send({ t: 'full' }, pid); return; }
        if (ol.started) { var sx = cfg.onSeatFree ? cfg.onSeatFree(String(m.name || 'Khách').slice(0, 14)) : -1; if (sx == null || sx < 1) { ol.net.send({ t: 'full' }, pid); return; } ex = { pid: pid, name: String(m.name || 'Khách').slice(0, 14), seat: sx }; ol.guests[sx - 1] = ex; }
        else { var nm0 = String(m.name || 'Khách').slice(0, 14), base = nm0, k = 2; while (names().indexOf(nm0) >= 0) nm0 = base + ' ' + k++; ex = { pid: pid, name: nm0 }; ol.guests.push(ex); }
      }
      ol.peer = ol.peer || pid; ol.guest = ol.guests[0] && ol.guests[0].name;
      if (!ol.started && ol.total < ol.guests.length + 1) ol.total = ol.guests.length + 1;
      ol.net.send({ t: 'lobby', names: names(), total: ol.total, host: ol.name, guest: ol.guest, started: ol.started }, pid); lobbyPush();
      if (ol.started) { ol.net.send(startMsg(ol.guests.indexOf(ex) + 1), pid); if (cfg.onRejoin) cfg.onRejoin(ol.guests.indexOf(ex) + 1); }
      refresh(); return;
    }
    if (m.t === 'bye') { if (ol.role === 'host') guestLeft(pid); else if (pid === ol.peer) { ol.status = 'Đối thủ đã rời phòng.'; if (cfg.onGone) cfg.onGone(ol.status); ol.dead = true; show(); } return; }
    if (ol.role === 'guest') {
      if (m.t === 'lobby') { ol.peer = pid; clearInterval(ol.hello); ol.hostName = m.host; ol.names = m.names || [m.host, m.guest]; ol.total = m.total; ol.status = ''; refresh(); }
      else if (m.t === 'full') { ol.status = 'Phòng đã đủ người.'; refresh(); }
      else if (m.t === 'start') { ol.peer = pid; clearInterval(ol.hello); ol.started = true; ol.dead = false; hide(); cfg.onStart({ first: !m.firstHost, seat: m.seat || 1, names: m.names || [m.host, m.guest], total: m.total || (m.names || []).length, humans: m.humans || 2, settings: m.settings || {}, n: m.n }); }
      else if (pid === ol.peer && cfg.onMsg) cfg.onMsg(m);
      return;
    }
    var gi = -1; ol.guests.forEach(function (x, k) { if (x && x.pid === pid) gi = k; });
    if (gi < 0) return;
    if (cfg.onMsg) cfg.onMsg(m, gi + 1);
  }
  function startMsg(seat) { var nm = names(); return { t: 'start', n: startN, firstHost: ol.first === 0, host: ol.name, guest: ol.guest, names: nm, seat: seat || 1, total: Math.max(ol.total, nm.length), humans: nm.length, settings: ol.settings || {} }; }
  function sendStarts() { ol.guests.forEach(function (x, k) { if (x) ol.net.send(startMsg(k + 1), x.pid); }); }
  function infoHost() { var nm = names(); return { first: ol.first === 0, seat: 0, names: nm, total: Math.max(ol.total, nm.length), humans: nm.length, settings: ol.settings, n: startN }; }
  function guestLeft(pid) {
    var k = -1; ol.guests.forEach(function (x, j) { if (x && x.pid === pid) k = j; }); if (k < 0) return;
    if (!ol.started) { ol.guests.splice(k, 1); ol.peer = ol.guests[0] ? ol.guests[0].pid : null; ol.guest = ol.guests[0] ? ol.guests[0].name : null; ol.status = 'Một người chơi đã rời phòng.'; lobbyPush(); refresh(); return; }
    if (maxN() === 2) { ol.status = 'Đối thủ đã mất kết nối.'; if (cfg.onGone) cfg.onGone(ol.status); ol.dead = true; show(); return; }
    var nmLeft = ol.guests[k].name; ol.guests[k] = null; if (cfg.onSeatLeft) cfg.onSeatLeft(k + 1, nmLeft);
  }
  function start() {
    if (!ol || ol.role !== 'host' || !ol.guests.length) return;
    startN++; var f = +(ol.sel || 0); ol.first = f === 2 ? (Math.random() < 0.5 ? 0 : 1) : f; ol.settings = cfg.getSettings ? cfg.getSettings() : {};
    ol.started = true; ol.dead = false; sendStarts(); hide(); cfg.onStart(infoHost());
  }
  function restart() { if (!ol || ol.role !== 'host' || !ol.guests.some(Boolean)) return; if (maxN() === 2) { ol.first = 1 - ol.first; ol.sel = ol.first; } ol.settings = cfg.getSettings ? cfg.getSettings() : {}; startN++; sendStarts(); cfg.onStart(infoHost()); }

  function refresh() { if (box && !box.hidden) render(); }
  function render() {
    if (!box) return; var b = inner(), h, q = (location.search.match(/[?&]room=([A-Za-z0-9]+)/) || [])[1] || '';
    if (!ol) {
      h = '<div class="rmrr" style="justify-content:space-between"><h2>🌐 Chơi online · ' + esc(cfg.title) + '</h2><button class="rmrb" id="rmX" type="button">Đóng</button></div><div class="rmrs">Tạo phòng rồi gửi link cho bạn bè (không cần tài khoản).</div>' +
        '<input id="rmName" maxlength="14" placeholder="Tên của bạn" value="' + esc(lsGet('rm.name', '')) + '">' +
        '<button class="rmrb p" id="rmCreate" type="button">Tạo phòng mới</button>' +
        '<div class="rmrr"><input id="rmCode" maxlength="5" placeholder="Mã phòng" value="' + esc(q.toUpperCase()) + '" style="text-transform:uppercase;width:8em"><button class="rmrb' + (q ? ' p' : '') + '" id="rmJoin" type="button">Vào phòng</button></div>' +
        '<div class="rmrs">Kết nối trực tiếp giữa hai máy (WebRTC). Một số mạng công ty/trường có thể chặn.</div>';
      b.innerHTML = h;
      b.querySelector('#rmX').onclick = function () { hide(); if (cfg.onLeave) cfg.onLeave(false); };
      b.querySelector('#rmCreate').onclick = function () { open('host', code(), b.querySelector('#rmName').value); };
      b.querySelector('#rmJoin').onclick = function () { var c = b.querySelector('#rmCode').value.trim().toUpperCase(); if (c.length < 3) return; open('guest', c, b.querySelector('#rmName').value); };
      return;
    }
    var host = ol.role === 'host', nm = host ? names() : (ol.names || [ol.hostName || '…', ol.name]), tot = host ? Math.max(ol.total, nm.length) : (ol.total || nm.length), COL = ['#d6403a', '#2b6cdf', '#2f9e5a', '#d9a21b'], rows = '', k;
    for (k = 0; k < Math.max(tot, nm.length); k++) rows += '<div class="rmrp"><i style="background:' + COL[k % 4] + '"></i><b>' + (nm[k] ? esc(nm[k]) : '<span class="rmrs">' + (maxN() > 2 ? 'Máy chơi thay (hoặc chờ người vào)' : 'Đang chờ người chơi…') + '</span>') + '</b>' + (k === 0 ? '<span class="rmrs">chủ phòng</span>' : '') + (nm[k] && nm[k] === ol.name ? '<span class="rmrs">· bạn</span>' : '') + '</div>';
    h = '<div class="rmrr" style="justify-content:space-between"><h2>Phòng ' + ol.room + '</h2><button class="rmrb" id="rmX" type="button">' + (ol.started && !ol.dead ? 'Về bàn chơi' : 'Đóng') + '</button></div>';
    if (host) h += '<div class="rmrs">Gửi link này cho bạn bè:</div><div class="rmrr"><input id="rmLink" readonly value="' + esc(link()) + '" style="flex:1"><button class="rmrb" id="rmCopy" type="button">Sao chép</button>' + (navigator.share ? '<button class="rmrb" id="rmShare" type="button">Chia sẻ</button>' : '') + '</div>';
    if (ol.status) h += '<div class="rmrs">' + esc(ol.status) + '</div>';
    h += '<div>' + rows + '</div>';
    if (host && !ol.started) h += (maxN() === 2 ? '<label class="rmrs">Bạn đi: <select id="rmSel"><option value="0">Trước</option><option value="1">Sau</option><option value="2">Ngẫu nhiên</option></select></label>' : '<label class="rmrs">Số ghế (máy chơi chỗ trống): <select id="rmTot">' + [2, 3, 4, 5, 6].filter(function (n) { return n <= maxN(); }).map(function (n) { return '<option>' + n + '</option>'; }).join('') + '</select></label>') + '<button class="rmrb p" id="rmGo" type="button"' + (ol.guests.length ? '' : ' disabled') + '>Bắt đầu ván</button>';
    else if (host && ol.started && maxN() > 2) h += '<div class="rmrs">Người mới vào link sẽ nhận ghế còn trống của máy.</div>';
    else if (!host && !ol.started) h += '<div class="rmrs">Chờ chủ phòng bắt đầu…</div>';
    h += '<button class="rmrb" id="rmLeave" type="button">Rời phòng</button>';
    b.innerHTML = h;
    b.querySelector('#rmX').onclick = function () { if (ol && ol.started && !ol.dead) hide(); else if (!ol || !ol.started) { leave(); } else hide(); };
    b.querySelector('#rmLeave').onclick = function () { leave(); };
    var cp = b.querySelector('#rmCopy'); if (cp) cp.onclick = function () { var el = b.querySelector('#rmLink'); el.select(); try { navigator.clipboard.writeText(el.value); } catch (e) { document.execCommand('copy'); } cp.textContent = 'Đã chép'; };
    var sh = b.querySelector('#rmShare'); if (sh) sh.onclick = function () { navigator.share({ title: cfg.title, text: 'Vào chơi ' + cfg.title + ' cùng mình', url: link() }).catch(function () { }); };
    var sel = b.querySelector('#rmSel'); if (sel) { sel.value = String(ol.sel || 0); sel.onchange = function () { ol.sel = +this.value; }; }
    var tt = b.querySelector('#rmTot'); if (tt) { tt.value = String(Math.max(ol.total, nm.length)); tt.onchange = function () { ol.total = +this.value; lobbyPush(); refresh(); }; }
    var go = b.querySelector('#rmGo'); if (go) go.onclick = start;
  }
  g.Room = { init: init, show: show, hide: hide, send: send, active: active, host: isHost, restart: restart, leave: function () { leave(); }, get ol() { return ol; } };
})(window);
