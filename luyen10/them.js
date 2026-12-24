/* Luyện thêm: phím yếu, đua online, lộ trình ngày, biểu đồ, bóng ma, chữ rơi, văn bản tự dán, hồ sơ, thi tốc độ */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, H = null;
  function raw0(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function put0(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function who() { return raw0('lt_name', ''); }
  function people() { return raw0('lt_profiles', []); }
  function pk(k) { var n = who(); return people().indexOf(n) > 0 ? k + '@' + n : k; }
  function get(k, d) { return raw0(pk(k), d); }
  function put(k, v) { put0(pk(k), v); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function day(t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  var PASS = [
    ['Buổi sáng ở quê', 'sáng sớm sương còn đọng trên lá tiếng gà gáy vang từ đầu xóm mẹ nhóm bếp nấu nồi cơm mới khói bay nhẹ qua mái nhà ngoài đồng lúa đã ngả vàng ai cũng mong một mùa gặt bội thu'],
    ['Con đường đến trường', 'mỗi ngày em đi học trên con đường nhỏ hai bên là hàng cây xanh mát bạn bè gọi nhau vui vẻ bác bảo vệ mỉm cười mở cổng tiếng trống vang lên báo giờ vào lớp một ngày mới lại bắt đầu'],
    ['Cơn mưa mùa hạ', 'trời đang nắng gắt bỗng mây đen kéo đến gió thổi mạnh làm lá rơi đầy sân mưa đổ xuống ào ào trên mái tôn lũ trẻ chạy ra hiên đưa tay hứng nước sau cơn mưa không khí trong lành và dễ chịu'],
    ['Tập gõ mỗi ngày', 'muốn gõ nhanh thì trước hết phải gõ đúng đặt tay lên hàng phím cơ sở mắt nhìn màn hình không nhìn xuống bàn phím giữ nhịp đều và thả lỏng cổ tay mỗi ngày mười phút là đủ để tiến bộ rõ rệt'],
    ['Phiên chợ cuối năm', 'chợ tết đông vui người mua kẻ bán tấp nập gian hàng hoa rực rỡ sắc đào sắc mai bà chọn lá dong để gói bánh chưng ông mua thêm cành quất nhỏ đám trẻ háo hức đứng xem nặn tò he'],
    ['Biển buổi chiều', 'mặt trời từ từ lặn xuống chân trời sóng vỗ nhẹ vào bờ cát mịn thuyền đánh cá nối nhau trở về bến người dân kéo lưới cười nói rộn ràng gió biển mang theo vị mặn quen thuộc của quê hương']
  ];
  var WORDS = 'anh em cha mẹ nhà cửa trường học bạn bè con đường hàng cây xanh mát trời nắng mưa gió mây sông suối biển núi rừng hoa quả cá cơm canh rau sữa bánh kẹo sách vở bút thước bàn ghế xe đạp máy bay tàu thuyền vui buồn nhanh chậm cao thấp dài ngắn sáng tối xuân hạ thu đông yêu thương chăm chỉ ngoan hiền khỏe mạnh bình yên hạnh phúc ước mơ tương lai quê hương đất nước'.split(' ');
  var EN = 'the of and to in is you that it he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part quiz jazz fox box very quick five zero joke'.split(' ');

  function lines(text) {
    var w = H.normLine(String(text).normalize('NFC')).split(' ').filter(Boolean).slice(0, 1500), L = [], i;
    for (i = 0; i < w.length; i += 8) { var c = w.slice(i, i + 8); if (w.length - i - 8 < 3) { c = w.slice(i); i = w.length; } L.push(c); }
    return L.map(function (ws) { return { s: 0, e: 1e9, tx: ws.join(' '), ws: ws, wt: [] }; });
  }
  function song(o) { return { id: o.id, t: o.t, by: '', text: true, sub: o.sub, kind: o.kind, limit: o.limit || 0, wait: o.wait || 0, race: !!o.race, L: lines(o.text) }; }
  function playText(o) { var s = song(o); if (s.L.length) H.play(s); }

  /* ---- thống kê phím ---- */
  function key(k, ok, ms) {
    if (!k || k === ' ' || k === 'back') return; k = k.toLowerCase(); if (k.length !== 1) return;
    var a = get('lt_keys', {}), s = a[k] || (a[k] = { n: 0, e: 0, t: 0, tn: 0 });
    if (ok) s.n++; else s.e++;
    if (ok && ms > 30 && ms < 3000) { s.t += ms; s.tn++; }
    if (s.n + s.e > 400) { s.n /= 2; s.e /= 2; s.t /= 2; s.tn /= 2; } // ưu tiên gần đây
    put('lt_keys', a);
  }
  function weak() {
    var a = get('lt_keys', {}), ts = [], k, out = [];
    for (k in a) if (a[k].tn >= 5) ts.push(a[k].t / a[k].tn);
    ts.sort(function (x, y) { return x - y; }); var med = ts[ts.length >> 1] || 0;
    for (k in a) {
      var s = a[k], n = s.n + s.e; if (n < 8) continue;
      var er = s.e / n, av = s.tn >= 5 ? s.t / s.tn : 0, sc = er * 4 + (med && av ? Math.max(0, av / med - 1) : 0);
      out.push({ k: k, er: er, av: av, sc: sc });
    }
    return out.sort(function (x, y) { return y.sc - x.sc; });
  }
  function weakKeys() { return weak().filter(function (w) { return w.sc > 0.15; }).slice(0, 5).map(function (w) { return w.k; }); }
  function weakText() {
    var ks = weakKeys(), pool = EN.concat(WORDS.map(function (w) { return LTX.raw(w); })), good = pool.filter(function (w) { return ks.some(function (k) { return w.indexOf(k) >= 0; }); }), out = [], i;
    if (!ks.length) return LTX.drill('asdfghjkl', 12, 4);
    for (i = 0; i < 18; i++) out.push(good.length > 4 && i % 3 !== 2 ? pick(good) : LTX.drill(ks.join('') + 'fj', 1, 4));
    return out.join(' ');
  }
  function lessonWeak() { LTX.startCustom({ kind: 'weak', t: 'Bài riêng cho phím yếu', d: weakKeys().length ? 'Tập các phím: ' + weakKeys().join(' ').toUpperCase() : 'Chưa đủ số liệu, tập tạm hàng cơ sở.', make: weakText }); }
  function lessonWarm() { LTX.startCustom({ kind: 'warm', t: 'Khởi động', d: 'Gõ chậm, đúng, đặt tay ở hàng cơ sở.', make: function () { return LTX.drill('asdfjkl;', 6, 4) + ' ' + LTX.drill('qweruiop', 4, 4); } }); }

  /* ---- lịch sử ---- */
  function hist(o) {
    if (!(o.sec > 3) || !isFinite(o.w)) return;
    var a = get('lt_hist', []); a.push({ d: day(), w: Math.round(o.w), a: Math.round(o.a), s: Math.round(o.sec), k: o.kind });
    put('lt_hist', a.slice(-600)); if (!$('p-them').hidden) render();
  }
  function byDay() { var m = {}; get('lt_hist', []).forEach(function (r) { var x = m[r.d] || (m[r.d] = { s: 0, ws: 0, n: 0, k: {} }); x.s += r.s; x.ws += r.w; x.n++; x.k[r.k] = 1; }); return m; }
  function streak() { var m = byDay(), n = 0, t = new Date(); if (!m[day(t)]) t.setDate(t.getDate() - 1); while (m[day(t)]) { n++; t.setDate(t.getDate() - 1); } return n; }
  function chart() {
    var m = byDay(), t = new Date(), a = [], i; t.setDate(t.getDate() - 13);
    for (i = 0; i < 14; i++) { var x = m[day(t)]; a.push({ l: t.getDate() + '/' + (t.getMonth() + 1), v: x ? Math.round(x.ws / x.n) : 0 }); t.setDate(t.getDate() + 1); }
    var mx = Math.max(20, Math.max.apply(null, a.map(function (p) { return p.v; })));
    return '<svg viewBox="0 0 420 130" style="width:100%;max-width:560px" role="img" aria-label="WPM trung bình 14 ngày">' + a.map(function (p, i) {
      var h = p.v / mx * 92, x = 6 + i * 29.5;
      return '<rect x="' + x + '" y="' + (108 - h) + '" width="20" height="' + Math.max(1, h) + '" rx="4" fill="' + (i === 13 ? '#ff6fb5' : '#ffd166') + '"/>' + (p.v ? '<text x="' + (x + 10) + '" y="' + (103 - h) + '" font-size="10" fill="#f4eeff" text-anchor="middle">' + p.v + '</text>' : '') + (i % 2 ? '' : '<text x="' + (x + 10) + '" y="123" font-size="9" fill="#b6a8d8" text-anchor="middle">' + p.l + '</text>');
    }).join('') + '</svg>';
  }
  function heat() {
    var w = {}; weak().forEach(function (x) { w[x.k] = x; });
    return ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map(function (r, i) {
      return '<div class="hr" style="padding-left:' + i * 4 + '%">' + r.split('').map(function (k) { var x = w[k]; return '<span class="hk" style="background:' + (x ? 'hsl(' + Math.round(130 - Math.min(1, x.sc) * 130) + ' 65% 34%)' : 'rgba(255,255,255,.08)') + '" title="' + (x ? 'sai ' + Math.round(x.er * 100) + '%' : 'chưa đủ số liệu') + '">' + k.toUpperCase() + '</span>'; }).join('') + '</div>';
    }).join('');
  }

  /* ---- màn Luyện thêm ---- */
  function render() {
    var t = byDay()[day()] || { s: 0, k: {} }, w = weak().filter(function (x) { return x.sc > 0.15; }).slice(0, 5), mins = Math.floor(t.s / 60);
    function step(n, id, done, name, desc) { return '<button class="song" data-x="' + id + '"><b>' + (done ? '✅ ' : n + '. ') + name + '</b><span class="meta">' + desc + '</span><span class="rt">▶</span></button>'; }
    $('p-them').innerHTML =
      '<div class="box2"><h3>📅 Hôm nay · 🔥 ' + streak() + ' ngày liên tiếp</h3><div class="sub">Đã luyện ' + mins + '/10 phút</div><div class="bar"><div style="width:' + Math.min(100, t.s / 6) + '%"></div></div><div class="list">' +
      step(1, 'warm', t.k.warm, 'Khởi động', 'Hàng cơ sở và hàng trên') + step(2, 'weak', t.k.weak, 'Phím yếu', w.length ? 'Tập: ' + w.map(function (x) { return x.k.toUpperCase(); }).join(' ') : 'Cần gõ thêm để game biết phím yếu') + step(3, 'doan', t.k.doan, 'Một đoạn văn', 'Gõ tiếng Việt như bình thường') + '</div></div>' +
      '<div class="box2"><h3>🎯 Phím yếu của bạn</h3>' + heat() + '<div class="sub">Xanh là tốt, đỏ là hay sai hoặc chậm.' + (w.length ? ' ' + w.map(function (x) { return '<b>' + x.k.toUpperCase() + '</b> sai ' + Math.round(x.er * 100) + '%'; }).join(' · ') : '') + '</div></div>' +
      '<div class="box2"><h3>📈 WPM 14 ngày</h3>' + chart() + '</div>' +
      '<div class="box2"><h3>Chơi</h3><div class="row"><button class="btn go" data-x="race">🏁 Đua online (2–4 người)</button><button class="btn go" data-x="fall">☄️ Chữ rơi</button></div></div>' +
      '<div class="box2"><h3>⏱ Thi tốc độ có chứng nhận</h3><div class="row"><button class="btn" data-x="t1">1 phút</button><button class="btn" data-x="t3">3 phút</button><button class="btn" data-x="t5">5 phút</button></div></div>' +
      '<div class="box2"><h3>📝 Văn bản của bạn</h3><textarea id="myTx" rows="5" placeholder="Dán bài học, truyện hay tài liệu vào đây (tối đa 1500 từ). Dấu câu và chữ hoa không tính." aria-label="Văn bản tự dán"></textarea><div class="row"><button class="btn go" data-x="mine">⌨️ Gõ văn bản này</button></div></div>';
    $('myTx').value = get('lt_mytx', ''); $('myTx').oninput = function () { put('lt_mytx', this.value.slice(0, 20000)); };
  }
  function timed(min) {
    var a = PASS.map(function (p) { return p[1]; }).sort(function () { return Math.random() - .5; }), t = a.join(' ');
    for (var i = 1; i < min; i++) t += ' ' + a.join(' ');
    playText({ id: 'thi' + min, t: 'Bài thi ' + min + ' phút', sub: 'Thi tốc độ', kind: 'thi', limit: min * 60, text: t });
  }
  function act(x) {
    if (x === 'warm') lessonWarm(); else if (x === 'weak') lessonWeak();
    else if (x === 'doan') { var p = pick(PASS); playText({ id: 'doan-' + PASS.indexOf(p), t: p[0], sub: 'Đoạn văn', kind: 'doan', text: p[1] }); }
    else if (x === 'mine') { var tx = $('myTx').value.trim(); if (!tx) { $('myTx').focus(); return; } playText({ id: 'vanban', t: 'Văn bản của bạn', sub: 'Văn bản tự dán', kind: 'vanban', text: tx }); }
    else if (x === 'fall') fall(); else if (x === 'race') openRace(); else if (x[0] === 't') timed(+x[1]);
  }

  /* ---- bóng ma (đua với kỷ lục của mình) ---- */
  function gkey(G) { return G.s.id + '|' + G.mode; }
  function tick(G, el) {
    var on = (G.mode === 'free' || G.mode === 'text') && !G.s.race && G.rate === 1;
    var chars = G.okChars + (G.typed ? G.typed.length : 0), total = G.s.L.reduce(function (n, l) { return n + l.tx.length + 1; }, 0);
    if (G.s.race) raceTick(G, chars / total, el);
    if (!on) { if (!G.s.race) box(''); return; }
    if (!G.gh) { G.gh = []; G.gb = (get('lt_ghost', {}))[gkey(G)] || null; }
    if (!G.t0) { box(G.gb ? '👻 Kỷ lục của bạn: ' + G.gb.w + ' WPM, hãy đuổi theo' : ''); return; }
    var sec = Math.floor(el); while (G.gh.length <= sec) G.gh.push(chars);
    if (G.gb) { var g = G.gb.c[Math.min(sec, G.gb.c.length - 1)] || 0, d = chars - g; box('👻 ' + (d >= 0 ? '<b style="color:#5be39b">bạn hơn ' + d + ' chữ</b>' : '<b style="color:#ff5d73">kém ' + (-d) + ' chữ</b>') + '<div class="bar gh"><div style="width:' + Math.min(100, g / total * 100) + '%"></div></div>'); }
    else box('');
  }
  var lastBox = null;
  function box(h) {
    var b = $('extraBar'); if (!b) { b = document.createElement('div'); b.id = 'extraBar'; $('game').insertBefore(b, $('stage')); lastBox = null; }
    if (h !== lastBox) { lastBox = h; b.innerHTML = h; b.hidden = !h; }
  }
  function done(G, o) {
    hist({ w: o.w, a: o.a, sec: o.sec, kind: G.s.kind || (G.s.map ? 'map' : 'nhac') });
    if (G.gh && G.mode && G.rate === 1 && !G.s.race && o.a >= 60) {
      var m = get('lt_ghost', {}), k = gkey(G);
      if (!m[k] || o.w > m[k].w) { G.gh.push(G.okChars); m[k] = { w: o.w, c: G.gh.slice(0, 900) }; var ks = Object.keys(m); if (ks.length > 40) delete m[ks[0]]; put('lt_ghost', m); }
    }
  }
  function after(G, rec) {
    if (G.s.kind === 'thi' && G.timeUp) { var b = document.createElement('button'); b.className = 'btn go'; b.textContent = '📜 Lấy chứng nhận'; b.onclick = function () { cert(rec, G.s.limit / 60); }; $('resBox').querySelector('.row').prepend(b); }
    if (G.s.race && R) { R.me.done = R.me.done || { el: (performance.now() - G.t0) / 1000, w: rec.w }; raceSend(1, rec.w, true); raceResult(); }
  }
  function cert(rec, min) {
    var c = document.createElement('canvas'); c.width = 1200; c.height = 850; var x = c.getContext('2d');
    x.fillStyle = '#fbf6e9'; x.fillRect(0, 0, 1200, 850); x.strokeStyle = '#b8862b'; x.lineWidth = 14; x.strokeRect(30, 30, 1140, 790); x.lineWidth = 3; x.strokeRect(54, 54, 1092, 742);
    x.textAlign = 'center';
    function T(t, y, f, col) { x.font = f + ' system-ui, sans-serif'; x.fillStyle = col || '#2b1c4a'; x.fillText(t, 600, y, 1040); }
    T('CHỨNG NHẬN GÕ 10 NGÓN', 170, 'bold 56px', '#8a5a0c'); T('Trao cho', 260, '30px'); T(rec.n, 350, 'bold 72px');
    T('đã hoàn thành bài thi ' + min + ' phút', 430, '32px'); T(rec.w + ' WPM', 560, 'bold 120px', '#b0357f'); T('Độ chính xác ' + rec.a + '%', 640, '38px');
    T('Hoành Tâm Điện · ' + new Date(rec.d).toLocaleDateString('vi-VN'), 755, '26px', '#6b5a86');
    var url = c.toDataURL('image/png'), o = overlay('<h2>📜 Chứng nhận</h2><img src="' + url + '" alt="Chứng nhận" style="width:100%;border-radius:10px"><div class="sub">Trên điện thoại: nhấn giữ vào hình để lưu.</div><div class="row"><a class="btn go" download="chung-nhan-go.png" href="' + url + '">⬇ Tải hình</a><button class="btn" data-close>Đóng</button></div>');
    o.querySelector('[data-close]').onclick = function () { o.remove(); };
  }
  function overlay(h) { var o = document.createElement('div'); o.className = 'ov'; o.style.zIndex = 40; o.innerHTML = '<div class="card">' + h + '</div>'; document.body.appendChild(o); return o; }

  /* ---- chữ rơi ---- */
  function fall() {
    var o = overlay('<div class="row" style="justify-content:space-between;margin:0"><b id="fS"></b><button class="btn sm" data-close>✕ Thoát</button></div><div id="fArea"></div><input class="tx" id="fIn" lang="vi" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Gõ từ rồi bấm cách" style="width:100%">');
    var area = o.querySelector('#fArea'), inp = o.querySelector('#fIn'), list = [], score, lives, next, last, raf, over, t0;
    function start() { list.forEach(function (w) { w.el.remove(); }); list = []; score = 0; lives = 3; next = 0; over = false; area.innerHTML = ''; inp.value = ''; inp.focus(); last = t0 = performance.now(); cancelAnimationFrame(raf); loop(); }
    function hud() { o.querySelector('#fS').textContent = '⭐ ' + score + ' · ' + '❤️'.repeat(lives) + ' · Kỷ lục ' + get('lt_fall', 0); }
    function loop() {
      var now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
      var lv = 1 + score / 12, h = area.clientHeight;
      next -= dt;
      if (next <= 0 && list.length < 8) {
        var w = pick(WORDS), el = document.createElement('span'); el.className = 'fw'; el.textContent = w; el.style.left = (3 + Math.random() * 72) + '%'; area.appendChild(el);
        list.push({ w: w, el: el, y: 0 }); next = Math.max(.9, 2.6 - lv * .2);
      }
      for (var i = list.length - 1; i >= 0; i--) { var f = list[i]; f.y += dt * (22 + lv * 7); f.el.style.top = f.y + 'px'; if (f.y > h - 26) { f.el.remove(); list.splice(i, 1); lives--; } }
      hud();
      if (lives <= 0) { over = true; if (score > get('lt_fall', 0)) put('lt_fall', score); hud(); area.innerHTML = '<div class="fend"><h2>Hết lượt</h2><p>Bạn gõ được ' + score + ' từ.</p><button class="btn go">Chơi lại</button></div>'; list = []; area.querySelector('button').onclick = start; hist({ w: score / ((now - t0) / 60000), a: 100, sec: (now - t0) / 1000, kind: 'roi' }); return; }
      raf = requestAnimationFrame(loop);
    }
    function hit() {
      var v = inp.value.trim().toLowerCase(); if (!v || over) return false;
      for (var i = 0; i < list.length; i++) { var w = list[i].w; if (H.canon(v) === H.canon(w) || v === LTX.raw(w)) { list[i].el.remove(); list.splice(i, 1); score++; inp.value = ''; return true; } }
      return false;
    }
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!hit()) inp.value = ''; } });
    inp.addEventListener('input', function (e) { if (/\s$/.test(inp.value)) { if (!hit() && !e.isComposing) inp.value = ''; } });
    o.querySelector('[data-close]').onclick = function () { cancelAnimationFrame(raf); o.remove(); render(); };
    start();
  }

  /* ---- đua online ---- */
  var R = null, ready = false;
  function openRace() {
    if (!ready) {
      ready = true;
      Room.init({
        app: 'go10', title: 'Đua gõ chữ', max: 4, noBots: true,
        getSettings: function () { var tx = ($('myTx') && $('myTx').value.trim()) || '', p = pick(PASS); return tx && H.normLine(tx).split(' ').length >= 10 ? { t: 'Văn bản của chủ phòng', text: H.normLine(tx).split(' ').slice(0, 150).join(' ') } : { t: p[0], text: p[1] }; },
        onStart: startRace,
        onMsg: function (m) {
          if (m.t !== 'p' || !R) return;
          if (Room.host()) Room.send(m);
          if (m.s === R.seat || !R.all[m.s]) return;
          R.all[m.s].p = m.p; R.all[m.s].w = m.w; if (m.done) R.all[m.s].done = m.done; raceDraw(); raceResult();
        },
        onLeave: function () { R = null; }
      });
    }
    Room.show();
  }
  function startRace(i) {
    var st = i.settings || {}; if (!st.text) return;
    if (H.playing()) H.quit();
    R = { seat: i.seat, all: i.names.map(function (n) { return { n: n, p: 0, w: 0, done: null }; }), sent: 0 }; R.me = R.all[i.seat];
    lastBox = null;
    playText({ id: 'race', t: st.t, sub: 'Đua online', kind: 'dua', race: true, wait: Date.now() + 3600, text: st.text });
    raceDraw();
    var n = 3, r = R;
    (function count() { if (R !== r || !H.playing()) return; $('msg').textContent = n ? 'Chuẩn bị… ' + n : 'CHẠY!'; if (n--) setTimeout(count, 1100); })();
  }
  function raceDraw() {
    if (!R) return; var CO = ['#ff5d73', '#4aa3ff', '#5be39b', '#ffd166'];
    box(R.all.map(function (p, k) { return '<div class="rc"><span>' + esc(p.n) + (k === R.seat ? ' (bạn)' : '') + '</span><i><em style="left:' + Math.round(p.p * 100) + '%">🚗</em><u style="width:' + Math.round(p.p * 100) + '%;background:' + CO[k % 4] + '"></u></i><b>' + (p.done ? '🏁 ' : '') + Math.round(p.w) + '</b></div>'; }).join(''));
  }
  function raceSend(p, w, fin) { if (!R) return; R.me.p = p; R.me.w = w; Room.send({ t: 'p', s: R.seat, p: p, w: Math.round(w), done: fin ? R.me.done : null }); raceDraw(); }
  function raceTick(G, p, el) {
    var now = Date.now(); if (!R || now - R.sent < 500) return; R.sent = now;
    var w = el > 1 ? (G.okChars + G.typed.length) / 5 / (el / 60) : 0; raceSend(Math.min(.99, p), w, false);
  }
  function raceResult() {
    if (!R || !H.playing() || $('ovRes').hidden) return;
    var list = R.all.slice().sort(function (a, b) { return a.done && b.done ? a.done.el - b.done.el : a.done ? -1 : b.done ? 1 : b.p - a.p; });
    var d = $('raceRes'); if (!d) { d = document.createElement('div'); d.id = 'raceRes'; $('resBox').insertBefore(d, $('resBox').firstChild); }
    d.innerHTML = '<h3>🏁 Kết quả đua</h3>' + list.map(function (p, i) { return '<div>' + (p.done ? ['🥇', '🥈', '🥉', '4.'][i] : '⏳') + ' <b>' + esc(p.n) + '</b> · ' + (p.done ? p.done.w + ' WPM · ' + Math.round(p.done.el) + ' giây' : Math.round(p.p * 100) + '%') + '</div>'; }).join('');
    var ag = $('rAgain'); if (ag) { ag.textContent = Room.host() ? 'Đua lại' : 'Chờ chủ phòng đua lại'; ag.disabled = !Room.host(); ag.onclick = function () { Room.restart(); }; }
  }
  function quit() { if (R) { R = null; Room.leave(); } box(''); }

  /* ---- hồ sơ ---- */
  function profiles() {
    var list = people(), n = who(); if (!list.length) { list = [n || 'Người chơi']; put0('lt_profiles', list); if (!n) setName(list[0]); }
    else if (list.indexOf(n) < 0) setName(list[0]);
    $('who').innerHTML = people().map(function (p) { return '<option' + (p === who() ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('');
  }
  var switching = false;
  function setName(n) { switching = true; var i = $('name'); i.value = n; i.dispatchEvent(new Event('input')); switching = false; }

  window.LTT = {
    key: key, miss: function (k) { key(k, false); }, hit: function (k) { key(k, true); }, tick: tick, done: done, after: after, quit: quit,
    init: function (h) {
      H = h; $('name').hidden = true;
      var st = document.createElement('style');
      st.textContent = '.box2{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:12px;margin-bottom:10px}.box2 h3{margin:0 0 6px;font-size:1.05rem}.box2 .row{justify-content:center;margin-top:6px}.box2 .list{margin-top:8px}' +
        '.box2 textarea,#who{width:100%;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.08);color:inherit;padding:8px 10px;font-size:16px}#who{width:auto;min-height:36px}#who option{color:#111}' +
        '.hr{display:flex;gap:4px;margin:4px 0;max-width:460px}.hk{flex:0 1 40px;height:34px;border-radius:7px;display:grid;place-items:center;font-weight:800;font-size:.85rem}' +
        '#extraBar{flex:none;width:100%;max-width:760px;margin:4px auto 0;padding:0 10px;font-size:.85rem;text-align:center}#extraBar .gh{height:6px}#extraBar .gh div{background:#b6a8d8}' +
        '.rc{display:grid;grid-template-columns:90px 1fr 44px;gap:8px;align-items:center;text-align:left}.rc span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.rc i{position:relative;height:8px;border-radius:9px;background:rgba(255,255,255,.12);margin-right:14px}.rc u{display:block;height:100%;border-radius:9px}.rc em{position:absolute;top:-9px;font-style:normal;transform:translateX(-20%) scaleX(-1)}' +
        '#fArea{position:relative;height:min(52dvh,460px);overflow:hidden;border:1px solid var(--line);border-radius:14px;margin:8px 0;background:rgba(0,0,0,.3)}.fw{position:absolute;padding:2px 9px;border-radius:99px;background:rgba(255,255,255,.14);font-weight:800;white-space:nowrap}.fend{text-align:center;padding-top:70px}#raceRes{text-align:left;margin-bottom:10px}';
      document.head.appendChild(st);
      LTX.hooks.key = function (k, ok, ms) { key(k, ok, ms); }; LTX.hooks.done = hist;
      profiles();
      $('who').onchange = function () { setName(this.value); H.refresh(); render(); };
      $('whoAdd').onclick = function () { var n = (prompt('Tên người mới:') || '').trim().replace(/@/g, '').slice(0, 16); if (!n) return; var l = people(); if (l.indexOf(n) < 0) { l.push(n); put0('lt_profiles', l); } setName(n); profiles(); H.refresh(); render(); };
      $('name').addEventListener('input', function () { // đổi tên ở màn Thành tích: đổi tên hồ sơ, giữ tiến độ
        if (switching) return; var n = this.value.trim().replace(/@/g, ''), l = people(), old = l.filter(function (p) { return $('who').value === p; })[0], i = l.indexOf(old);
        if (!n || i < 0 || n === old || l.indexOf(n) >= 0) return;
        if (i > 0) ['lt_stat', 'lt_les', 'lt_keys', 'lt_hist', 'lt_ghost', 'lt_fall', 'lt_mytx'].forEach(function (k) { var v = localStorage.getItem(k + '@' + old); if (v !== null) { localStorage.setItem(k + '@' + n, v); localStorage.removeItem(k + '@' + old); } });
        l[i] = n; put0('lt_profiles', l); profiles();
      });
      $('p-them').addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (b) act(b.dataset.x); });
      $('tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-t="them"]'); if (b) render(); });
      render();
      if (/[?&]room=/.test(location.search)) openRace();
    }
  };
})();
