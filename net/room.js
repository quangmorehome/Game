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
    chatCss();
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

  function init(c) {
    cfg = c; css(); var q = (location.search.match(/[?&]room=([A-Za-z0-9]+)/) || [])[1];
    if (q) { setTimeout(function () { show(); }, 0); return true; }
    setTimeout(offerRestore, 300); return false;
  }
  /* ---- chủ phòng tải lại trang vẫn chơi tiếp ---- */
  function skey() { return 'rm.host.' + cfg.app; }
  function saveHost() {
    if (!ol || ol.role !== 'host' || !ol.started || !cfg) return;
    try {
      ol.gn = ol.gn || []; ol.guests.forEach(function (x, k) { if (x) ol.gn[k] = x.name; });
      var data = cfg.getSave ? cfg.getSave() : null;
      if (maxN() > 2 && !data) return;
      localStorage.setItem(skey(), JSON.stringify({ room: ol.room, name: ol.name, first: ol.first, settings: ol.settings || {}, total: ol.total, startN: startN, gn: ol.gn, mvlog: ol.mvlog || [], data: data, ts: Date.now() }));
    } catch (e) { }
  }
  function clearSave() { try { localStorage.removeItem(skey()); } catch (e) { } }
  function offerRestore() {
    var sv = null; try { sv = JSON.parse(localStorage.getItem(skey()) || 'null'); } catch (e) { }
    if (!sv || !sv.room || Date.now() - (sv.ts || 0) > 8 * 3600 * 1000 || ol) return;
    var bar = document.createElement('div'); bar.className = 'rmrsb';
    bar.innerHTML = '<span>Ván online đang dở (phòng <b></b>)</span><button type="button" data-y="1">Tiếp tục</button><button type="button" data-n="1">Bỏ</button>';
    bar.querySelector('b').textContent = sv.room; document.body.appendChild(bar);
    bar.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; bar.remove(); if (b.dataset.y) restoreHost(sv); else clearSave(); };
  }
  function restoreHost(sv) {
    leave(true); open('host', sv.room, sv.name);
    ol.started = true; ol.first = sv.first || 0; ol.settings = sv.settings || {}; ol.total = sv.total || maxN(); startN = sv.startN || startN; ol.mvlog = sv.mvlog || []; ol.gn = sv.gn || []; ol.guests = ol.gn.map(function () { return null; }); ol.dead = maxN() === 2;
    hide();
    if (cfg.onRestore && sv.data) { cfg.onRestore(sv.data); ol.gn.forEach(function (nm, k) { if (nm && cfg.onSeatLeft) cfg.onSeatLeft(k + 1, nm); }); }
    else if (maxN() === 2) { cfg.onStart(infoHost()); ol.mvlog.forEach(function (m) { var y = {}, kk; for (kk in m) y[kk] = m[kk]; y.rp = 1; if (cfg.onMsg) cfg.onMsg(y); }); }
  }
  setInterval(saveHost, 2500);
  if (typeof window !== 'undefined') { window.addEventListener('pagehide', saveHost); document.addEventListener('visibilitychange', function () { if (document.hidden) saveHost(); }); }
  function show() { css(); box.hidden = false; render(); }
  function hide() { if (box) box.hidden = true; }
  function active() { return !!(ol && ol.started); }
  function isHost() { return !!(ol && ol.role === 'host'); }
  function maxN() { return (cfg && cfg.max) || 2; }
  function send(m, seat) {
    if (!ol || !ol.net) return;
    if (ol.role === 'guest') { ol.net.send(m, ol.peer || null); return; }
    if (m && m.t === 'mv') ol.mvlog.push(m);
    if (seat != null) { var gg = ol.guests[seat - 1]; if (gg) ol.net.send(m, gg.pid); return; }
    ol.guests.forEach(function (x) { if (x) ol.net.send(m, x.pid); });
  }
  function names() { return [ol.name].concat(ol.guests.map(function (x, k) { return x ? x.name : ((ol.gn && ol.gn[k]) || ''); })); }
  function lobbyPush() { if (!ol || ol.role !== 'host') return; var nm = names(); ol.guests.forEach(function (x) { if (x) ol.net.send({ t: 'lobby', names: nm, total: ol.total, host: ol.name, guest: nm[1] }, x.pid); }); }

  function open(role, room, name) {
    leave(true); name = (name || '').trim().slice(0, 14) || (role === 'host' ? 'Chủ phòng' : 'Khách'); lsSet('rm.name', name);
    ol = { role: role, room: room, name: name, peer: null, guest: null, guests: [], total: Math.min(maxN(), (cfg && cfg.defTotal) || maxN()), started: false, status: 'Đang kết nối…', first: 0 };
    ol.mvlog = [];
    connect();
    if (role === 'host' && window.Lobby) { var mine = ol; ol.lob = Lobby.announce((cfg && cfg.title) || (cfg && cfg.app) || 'Game', link(), function () { return ol === mine && !mine.started; }); }
    if (role === 'guest') ol.hello = setInterval(function () { if (ol && !ol.peer) ol.net.send({ t: 'hello', name: ol.name }); }, 3000);
    render();
  }
  function connect() {
    var me = ol, role = me.role;
    me.net = g.Net.open({
      room: cfg.app + '-' + me.room, role: role, via: NETVIA,
      onStatus: function (t) { if (ol === me && !me.peer) { me.status = t; refresh(); } },
      onPeer: function (pid) { if (ol === me && role === 'guest') me.net.send({ t: 'hello', name: me.name }, pid); },
      onLeave: function (pid) {
        if (ol !== me) return;
        if (role === 'host') { guestLeft(pid); return; }
        if (pid !== me.peer) return;
        if (me.started) { me.status = 'Mất kết nối với chủ phòng — đang tự nối lại…'; me.peer = null; me.dead = false; show(); reconnect(); return; }
        me.status = 'Mất kết nối với chủ phòng.'; me.peer = null; refresh();
      },
      onMsg: onMsg
    });
  }
  function reconnect() {
    var me = ol; if (!me || me.reco) return;
    me.reco = setTimeout(function () {
      me.reco = null; if (ol !== me || me.peer) return;
      try { me.net.close(); } catch (e) { } connect();
      clearInterval(me.hello); me.hello = setInterval(function () { if (ol === me && !me.peer) me.net.send({ t: 'hello', name: me.name }); }, 3000);
      me.tries = (me.tries || 0) + 1; me.status = 'Đang nối lại… (lần ' + me.tries + ')'; refresh();
      setTimeout(function () { if (ol === me && !me.peer && me.started) reconnect(); }, 9000);
    }, 1500);
  }
  window.addEventListener('net:wake', function () {   // quay lại từ nền/đổi mạng: khách đang mất chủ phòng thì nối lại ngay
    var me = ol; if (!me || me.role !== 'guest' || !me.started) return;
    if (!me.peer) { clearTimeout(me.reco); me.reco = null; me.status = 'Đang nối lại…'; try { me.net.close(); } catch (e) { } connect(); clearInterval(me.hello); me.hello = setInterval(function () { if (ol === me && !me.peer) me.net.send({ t: 'hello', name: me.name }); }, 3000); refresh(); }
    else try { me.net.send({ t: 'hello', name: me.name }, me.peer); } catch (e) { }
  });
  function leave(silent) {
    if (!ol) return; try { ol.net.send({ t: 'bye' }, ol.peer || null); } catch (e) { }
    clearInterval(ol.hello); clearTimeout(ol.reco); try { ol.lob && ol.lob(); } catch (e) { } try { ol.net.close(); } catch (e) { } var was = ol.started; ol = null;
    if (!silent) { clearSave(); hide(); if (cfg.onLeave) cfg.onLeave(was); }
  }
  function onMsg(m, pid) {
    if (!ol || !m) return;
    if (m.t === 'chat') { chatIn(m, pid); return; }
    if (m.t === 'hello' && ol.role === 'host') {
      var ex = ol.guests.filter(function (x) { return x && x.pid === pid; })[0];
      if (!ex) {
        if (ol.started && maxN() === 2) {
          if (ol.guests[0] && !ol.dead) { ol.net.send({ t: 'full' }, pid); return; }
          var old = ol.guests[0]; ex = { pid: pid, name: old ? old.name : String(m.name || 'Khách').slice(0, 14) }; ol.guests[0] = ex; ol.dead = false; ol.status = '';
        } else if (!ol.started && ol.guests.length >= maxN() - 1) { ol.net.send({ t: 'full' }, pid); return; }
        else
        if (ex) { /* 2 người vào lại */ }
        else if (ol.started) { var sx = cfg.onSeatFree ? cfg.onSeatFree(String(m.name || 'Khách').slice(0, 14)) : -1; if (sx == null || sx < 1) { ol.net.send({ t: 'full' }, pid); return; } ex = { pid: pid, name: String(m.name || 'Khách').slice(0, 14), seat: sx }; ol.guests[sx - 1] = ex; }
        else { var nm0 = String(m.name || 'Khách').slice(0, 14), base = nm0, k = 2; while (names().indexOf(nm0) >= 0) nm0 = base + ' ' + k++; ex = { pid: pid, name: nm0 }; ol.guests.push(ex); }
      }
      ol.peer = ol.peer || pid; ol.guest = ol.guests[0] && ol.guests[0].name;
      if (!ol.started && ol.total < ol.guests.length + 1) ol.total = ol.guests.length + 1;
      ol.net.send({ t: 'lobby', names: names(), total: ol.total, host: ol.name, guest: ol.guest, started: ol.started }, pid); lobbyPush();
      if (ol.started) { ol.net.send(startMsg(ol.guests.indexOf(ex) + 1), pid); if (maxN() === 2) { ol.mvlog.forEach(function (x) { var y = {}; for (var kk in x) y[kk] = x[kk]; y.rp = 1; ol.net.send(y, pid); }); hide(); } if (cfg.onRejoin) cfg.onRejoin(ol.guests.indexOf(ex) + 1); }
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
    if (m.t === 'mv') ol.mvlog.push(m);
    if (cfg.onMsg) cfg.onMsg(m, gi + 1);
  }
  function startMsg(seat) { var nm = names(); return { t: 'start', n: startN, firstHost: ol.first === 0, host: ol.name, guest: ol.guest, names: nm, seat: seat || 1, total: Math.max(ol.total, nm.length), humans: nm.length, settings: ol.settings || {} }; }
  function sendStarts() { ol.guests.forEach(function (x, k) { if (x) ol.net.send(startMsg(k + 1), x.pid); }); }
  function infoHost() { var nm = names(); return { first: ol.first === 0, seat: 0, names: nm, total: Math.max(ol.total, nm.length), humans: nm.length, settings: ol.settings, n: startN }; }
  function guestLeft(pid) {
    var k = -1; ol.guests.forEach(function (x, j) { if (x && x.pid === pid) k = j; }); if (k < 0) return;
    if (!ol.started) { ol.guests.splice(k, 1); ol.peer = ol.guests[0] ? ol.guests[0].pid : null; ol.guest = ol.guests[0] ? ol.guests[0].name : null; ol.status = 'Một người chơi đã rời phòng.'; lobbyPush(); refresh(); return; }
    if (maxN() === 2) { ol.status = 'Đối thủ mất kết nối — nếu họ mở lại link, ván sẽ được nối tiếp.'; if (cfg.onGone) cfg.onGone(ol.status); ol.dead = true; show(); return; }
    var nmLeft = ol.guests[k].name; ol.guests[k] = null; if (cfg.onSeatLeft) cfg.onSeatLeft(k + 1, nmLeft);
  }
  function start() {
    if (!ol || ol.role !== 'host' || !ol.guests.length) return;
    startN++; ol.mvlog = []; var f = +(ol.sel || 0); ol.first = f === 2 ? (Math.random() < 0.5 ? 0 : 1) : f; ol.settings = cfg.getSettings ? cfg.getSettings() : {};
    ol.started = true; ol.dead = false; sendStarts(); hide(); cfg.onStart(infoHost());
  }
  function restart() { if (!ol || ol.role !== 'host' || !ol.guests.some(Boolean)) return; if (maxN() === 2) { ol.first = 1 - ol.first; ol.sel = ol.first; } ol.settings = cfg.getSettings ? cfg.getSettings() : {}; startN++; ol.mvlog = []; sendStarts(); cfg.onStart(infoHost()); }

  function refresh() { if (box && !box.hidden) render(); }
  function render() {
    if (!box) return; var b = inner(), h, q = (location.search.match(/[?&]room=([A-Za-z0-9]+)/) || [])[1] || '';
    if (!ol) {
      h = '<div class="rmrr" style="justify-content:space-between"><h2>🌐 Chơi online · ' + esc(cfg.title) + '</h2><button class="rmrb" id="rmX" type="button">Đóng</button></div><div class="rmrs">Tạo phòng rồi gửi link cho bạn bè (không cần tài khoản). Không vào được? <a href="../diag/" style="color:inherit">Kiểm tra kết nối</a></div>' +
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
    for (k = 0; k < Math.max(tot, nm.length); k++) rows += '<div class="rmrp"><i style="background:' + COL[k % 4] + '"></i><b>' + (nm[k] ? esc(nm[k]) : '<span class="rmrs">' + (maxN() > 2 && !cfg.noBots ? 'Máy chơi thay (hoặc chờ người vào)' : 'Đang chờ người chơi…') + '</span>') + '</b>' + (k === 0 ? '<span class="rmrs">chủ phòng</span>' : '') + (nm[k] && nm[k] === ol.name ? '<span class="rmrs">· bạn</span>' : '') + '</div>';
    h = '<div class="rmrr" style="justify-content:space-between"><h2>Phòng ' + ol.room + '</h2><button class="rmrb" id="rmX" type="button">' + (ol.started && !ol.dead ? 'Về bàn chơi' : 'Đóng') + '</button></div>';
    if (host) h += '<div class="rmrs">Gửi link này cho bạn bè:</div><div class="rmrr"><input id="rmLink" readonly value="' + esc(link()) + '" style="flex:1"><button class="rmrb" id="rmCopy" type="button">Sao chép</button>' + (navigator.share ? '<button class="rmrb" id="rmShare" type="button">Chia sẻ</button>' : '') + '</div>';
    if (ol.status) h += '<div class="rmrs">' + esc(ol.status) + '</div>';
    h += '<div>' + rows + '</div>';
    if (host && !ol.started) h += (cfg.noBots && maxN() > 2 ? '' : maxN() === 2 ? '<label class="rmrs">Bạn đi: <select id="rmSel"><option value="0">Trước</option><option value="1">Sau</option><option value="2">Ngẫu nhiên</option></select></label>' : '<label class="rmrs">Số ghế (máy chơi chỗ trống): <select id="rmTot">' + Array.apply(null, Array(Math.max(0, maxN() - 1))).map(function (z, k) { return k + 2; }).map(function (n) { return '<option>' + n + '</option>'; }).join('') + '</select></label>') + '<button class="rmrb p" id="rmGo" type="button"' + (ol.guests.length ? '' : ' disabled') + '>Bắt đầu ván</button>';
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

  /* ---- chat / biểu cảm ---- */
  var chatBox = null, chatTimer = null, CHK = { visible: function () { return !!(ol && ol.started && !ol.dead); }, send: null };
  function chatCss() {
    if (document.getElementById('rmChatCss')) return;
    var st0 = document.createElement('style'); st0.textContent = '.rmrsb{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:1200;background:#14243f;color:#fff;border-radius:14px;padding:8px 10px 8px 14px;display:flex;gap:8px;align-items:center;font:600 .9rem system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.5);max-width:calc(100vw - 20px)}.rmrsb button{font:inherit;border:0;border-radius:10px;padding:8px 12px;background:#2fa866;color:#fff;cursor:pointer;min-height:36px}.rmrsb button[data-n]{background:#3a4459}'; document.head.appendChild(st0);
    var st = document.createElement('style'); st.id = 'rmChatCss';
    st.textContent = '.rmcb{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:900;width:46px;height:46px;border-radius:50%;border:0;background:#2e66c9;color:#fff;font-size:1.3rem;box-shadow:0 4px 14px rgba(0,0,0,.4);cursor:pointer}.rmcb[hidden],.rmcp[hidden]{display:none}' +
      '.rmcp{position:fixed;right:12px;bottom:calc(66px + env(safe-area-inset-bottom,0px));z-index:901;width:min(300px,calc(100vw - 24px));background:#fff;color:#1b2233;border-radius:16px;padding:10px;box-shadow:0 10px 36px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:8px;font-family:inherit}' +
      '@media (prefers-color-scheme:dark){.rmcp{background:#1d2433;color:#eef1f8}.rmcp input{background:#11161f;color:#eef1f8;border-color:#3a4459}.rmcp button{background:#2a3347;color:#eef1f8}}' +
      '.rmcp .q{display:flex;flex-wrap:wrap;gap:6px}.rmcp button{font:inherit;border:0;border-radius:10px;padding:7px 10px;background:#e8ecf4;cursor:pointer;min-height:38px}.rmcp .s{display:flex;gap:6px}.rmcp input{flex:1;min-width:0;font:inherit;font-size:16px;padding:8px 10px;border-radius:10px;border:1px solid #c5cbd8}' +
      '.rmtt{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:1100;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;width:min(360px,calc(100vw - 20px))}.rmtt div{background:rgba(20,24,36,.92);color:#fff;border-radius:14px;padding:7px 14px;font:600 .95rem/1.3 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.4);max-width:100%;word-break:break-word}.rmtt b{color:#ffd666;margin-right:6px}';
    document.head.appendChild(st);
    var btn = document.createElement('button'); btn.className = 'rmcb'; btn.type = 'button'; btn.hidden = true; btn.textContent = '💬'; btn.setAttribute('aria-label', 'Trò chuyện'); document.body.appendChild(btn);
    var pn = document.createElement('div'); pn.className = 'rmcp'; pn.hidden = true;
    pn.innerHTML = '<div class="q">' + ['👍', '😂', '😮', '😢', '👏', '🔥', 'GG', 'Nhanh lên!', 'Chờ chút'].map(function (x) { return '<button type="button" data-q="' + x + '">' + x + '</button>'; }).join('') + '</div><div class="s"><input maxlength="80" placeholder="Nhắn nhanh…"><button type="button" data-s="1">Gửi</button></div>';
    document.body.appendChild(pn);
    var tt = document.createElement('div'); tt.className = 'rmtt'; document.body.appendChild(tt);
    chatBox = { btn: btn, pn: pn, tt: tt, inp: pn.querySelector('input') };
    btn.onclick = function () { pn.hidden = !pn.hidden; if (!pn.hidden) chatBox.inp.focus(); };
    pn.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.q) { chatOut(b.dataset.q); pn.hidden = true; } else if (b.dataset.s) sendInput(); };
    chatBox.inp.onkeydown = function (e) { if (e.key === 'Enter') sendInput(); };
    function sendInput() { var v = chatBox.inp.value.trim(); if (v) { chatOut(v); chatBox.inp.value = ''; pn.hidden = true; } }
    chatTimer = setInterval(function () { var on = !!CHK.visible(); btn.hidden = !on; if (!on) pn.hidden = true; }, 800);
  }
  function toast(name, text) {
    if (!chatBox) return; var d = document.createElement('div'), b = document.createElement('b'); b.textContent = name + ':'; d.appendChild(b); d.appendChild(document.createTextNode(String(text)));
    chatBox.tt.appendChild(d); setTimeout(function () { try { d.remove(); } catch (e) { } }, 4500); while (chatBox.tt.children.length > 4) chatBox.tt.firstChild.remove();
  }
  function chatOut(text) {
    text = String(text).slice(0, 80); if (CHK.send) { toast('Bạn', text); CHK.send(text); return; }
    if (!ol) return; var m = { t: 'chat', n: ol.name, x: text }; toast('Bạn', text);
    if (ol.role === 'guest') ol.net.send(m, ol.peer || null); else ol.guests.forEach(function (x) { if (x) ol.net.send(m, x.pid); });
  }
  function chatIn(m, pid) {
    var nm = String(m.n || '').slice(0, 14) || 'Bạn chơi', tx = String(m.x || '').slice(0, 80); if (!tx) return;
    if (ol.role === 'guest') { if (pid !== ol.peer) return; toast(nm, tx); return; }
    var from = -1; ol.guests.forEach(function (x, k) { if (x && x.pid === pid) from = k; }); if (from < 0) return;
    toast(nm, tx); ol.guests.forEach(function (x, k) { if (x && k !== from) ol.net.send({ t: 'chat', n: nm, x: tx }, x.pid); });
  }
  function chatBind(h) { CHK.visible = h.visible; CHK.send = h.send; chatCss(); return { toast: toast }; }
  g.Room = { chatBind: chatBind, saveNow: saveHost, init: init, show: show, hide: hide, send: send, active: active, host: isHost, restart: restart, leave: function () { leave(); }, get ol() { return ol; } };
})(window);
