(function () {
  'use strict';
  var X = self.Chess, $ = function (id) { return document.getElementById(id); };
  function applySkin() { var u = Skin.url('go'), b = $('board'); b.classList.toggle('tex', !!u); b.classList.toggle('xua', !u); $('sqs').style.backgroundImage = u ? 'url("' + u + '")' : ''; }
  var ALL = PUZZLES.map(function (s, i) { var a = s.split('|'); return { i: i, f: a[0], setup: a[1], sol: a[2].split(' '), th: a[3] ? a[3].split(',') : [], r: +a[4], id: a[0] + a[1] }; });
  var THEMES = [['m1', 'Chiếu bí 1 nước', 'Một nước là hết cờ'], ['m2', 'Chiếu bí 2 nước', 'Dồn vua rồi kết liễu'], ['m3', 'Chiếu bí 3 nước', 'Tính xa hơn'], ['back', 'Bí hàng cuối', 'Vua kẹt sau hàng tốt'], ['fork', 'Bắt đôi', 'Một quân đánh hai'], ['pin', 'Ghim quân', 'Quân không dám đi'], ['skewer', 'Xiên quân', 'Quân lớn chạy, quân sau mất'], ['disc', 'Tấn công mở', 'Đi một quân, quân sau bắn'], ['hang', 'Ăn quân hở', 'Quân không ai giữ'], ['sac', 'Thí quân', 'Bỏ nhỏ được lớn'], ['promo', 'Phong cấp', 'Tốt về đích']];
  var TIP = { m1: 'Chiếu mà vua không chạy, không đỡ, không ăn được quân chiếu.', m2: 'Nước đầu thường chiếu hoặc bịt đường chạy của vua.', m3: 'Xét các nước chiếu trước, đối thủ càng ít lựa chọn càng dễ tính.', back: 'Vua bị chính tốt của mình chặn nên không lên được.', fork: 'Một quân cùng lúc đánh hai mục tiêu, đối thủ chỉ cứu được một.', pin: 'Quân bị ghim mà đi thì lộ quân quý phía sau.', skewer: 'Đánh quân lớn, nó phải tránh và bỏ lại quân phía sau.', disc: 'Quân vừa đi mở đường cho quân đứng sau tấn công.', hang: 'Quân không được bảo vệ thì cứ ăn.', sac: 'Bỏ quân để đổi lấy thứ đáng giá hơn.', promo: 'Tốt xuống hàng cuối được đổi thành hậu hoặc quân khác.' };
  var NAME = ['', 'tốt', 'mã', 'tượng', 'xe', 'hậu', 'vua'];
  var RANKS = [[0, 'Tập sự'], [900, 'Biết đòn'], [1150, 'Tay cứng'], [1400, 'Cao thủ'], [1650, 'Kiện tướng'], [1900, 'Đại kiện tướng']];
  var st; try { st = JSON.parse(localStorage.getItem('cvdo')) || {}; } catch (e) { st = {}; }
  st.r = st.r || 800; st.n = st.n || 0; st.seen = st.seen || {}; st.daily = st.daily || {}; st.best = st.best || 0; st.streak = st.streak || 0; st.th = st.th || 'fork'; st.hist = st.hist || []; st.stat = st.stat || {}; if (st.snd === undefined) st.snd = 1;
  function save() { try { localStorage.setItem('cvdo', JSON.stringify(st)); } catch (e) { } }

  /* ---- âm thanh ---- */
  var ac;
  function tone(f, d, t, type) { if (!st.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); var o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + (t || 0); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.12, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + d); } catch (e) { } }
  var SFX = { move: function () { tone(190, .09, 0, 'triangle'); }, good: function () { tone(660, .15); tone(880, .25, .1); tone(1320, .35, .2); }, bad: function () { tone(160, .25, 0, 'square'); } };

  /* ---- bàn cờ ---- */
  var pos, flip = false, sel = -1, last = null, pieces = {}, sqEl = [], locked = true, focusAt = 0;
  var PL = ['', 'p', 'n', 'b', 'r', 'q', 'k'];
  var view = function (sq) { return flip ? 63 - sq : sq; };
  var build = function () {
    var box = $('sqs');
    for (var i = 0; i < 64; i++) { var b = document.createElement('button'); b.type = 'button'; b.className = 'sq' + (((i >> 3) + (i & 7)) & 1 ? ' d' : ''); b.dataset.v = i; b.tabIndex = i ? -1 : 0; box.appendChild(b); sqEl.push(b); }
  };
  function paint(extra) {
    extra = extra || {};
    var chk = pos && X.inCheck(pos, pos.side) ? pos.kp[pos.side > 0 ? 1 : 2] : -1, to = {};
    if (sel >= 0) X.legalFrom(pos, sel).forEach(function (m) { to[X.mt(m)] = 1; });
    for (var v = 0; v < 64; v++) {
      var sq = view(v), b = sqEl[v], c = 'sq' + (((v >> 3) + (v & 7)) & 1 ? ' d' : ''), p = pos.b[sq];
      if (last && last.indexOf(sq) >= 0) c += ' last';
      if (sel === sq) c += ' sel'; if (to[sq]) c += ' to' + (p ? ' occ' : ''); if (chk === sq) c += ' check';
      if (extra.hint && extra.hint.indexOf(sq) >= 0) c += ' hint'; if (extra.bad === sq) c += ' bad';
      b.className = c;
      var lab = (v & 7) === 0 ? '<small class="r">' + (8 - (sq >> 3)) + '</small>' : ''; if (v >= 56) lab += '<small class="f">' + 'abcdefgh'[sq & 7] + '</small>';
      b.innerHTML = lab;
      b.setAttribute('aria-label', X.sqName(sq) + (p ? ', ' + NAME[Math.abs(p)] + (p > 0 ? ' trắng' : ' đen') : ', trống'));
    }
  }
  function place(el, sq) { var v = view(sq); el.style.transform = 'translate(' + (v & 7) * 100 + '%,' + (v >> 3) * 100 + '%)'; el.style.zIndex = (v >> 3) + 1; }
  function setBoard() {
    var box = $('pieces'); box.innerHTML = ''; pieces = {};
    for (var sq = 0; sq < 64; sq++) if (pos.b[sq]) { var d = document.createElement('div'); d.className = 'pc'; var v = pos.b[sq]; d.innerHTML = '<img alt="" draggable="false" src="../pieces/' + (v > 0 ? 'w' : 'b') + PL[Math.abs(v)] + '.webp">'; place(d, sq); box.appendChild(d); pieces[sq] = d; }
  }
  function move(m) {
    var f = X.mf(m), t = X.mt(m), el = pieces[f], special = X.mg(m) === 1 || X.mg(m) === 2 || X.mg(m) === 3 || X.mp(m);
    X.make(pos, m); last = [f, t]; sel = -1; $('light').innerHTML = '';
    if (pieces[t]) { var gone = pieces[t]; setTimeout(function () { gone.remove(); }, 180); }
    delete pieces[f]; pieces[t] = el; if (el) place(el, t);
    if (special) setTimeout(setBoard, 240);
    SFX.move(); paint();
  }

  /* ---- đường sáng giải thích ---- */
  function center(sq) { var v = view(sq); return [(v & 7) * 100 + 50, (v >> 3) * 100 + 50]; }
  function beam(a, b, col, w, delay) { var p = center(a), q = center(b); return '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="' + col + '" stroke-width="' + (w || 11) + '" opacity=".85" style="animation-delay:' + (delay || 0) + 's"/><circle class="ring" cx="' + q[0] + '" cy="' + q[1] + '" r="44" fill="none" stroke="' + col + '" stroke-width="7" style="animation-delay:' + ((delay || 0) + .4) + 's"/>'; }
  function hits(p, from, to) { // quân ở from có đánh tới ô to không
    var v = p.b[from], t = Math.abs(v), dr = (to >> 3) - (from >> 3), dc = (to & 7) - (from & 7), ar = Math.abs(dr), ac2 = Math.abs(dc);
    if (!v || from === to) return false;
    if (t === 1) return dr === (v > 0 ? -1 : 1) && ac2 === 1; if (t === 2) return ar * ac2 === 2; if (t === 6) return ar < 2 && ac2 < 2;
    if (!((t !== 4 && ar === ac2) || (t !== 3 && (!dr || !dc)))) return false;
    var sr = Math.sign(dr), sc = Math.sign(dc);
    for (var r = (from >> 3) + sr, c = (from & 7) + sc; r * 8 + c !== to; r += sr, c += sc) if (p.b[r * 8 + c] && !(Math.abs(p.b[r * 8 + c]) === 6 && p.b[r * 8 + c] * v < 0)) return false;
    return true;
  }
  function explain(m) {
    var me = -pos.side, t = X.mt(m), s = '', text = '', k = pos.kp[pos.side > 0 ? 1 : 2], mate = X.status(pos).mate, q, i;
    var mine = []; for (q = 0; q < 64; q++) if (pos.b[q] * me > 0) mine.push(q);
    if (mate) {
      var checkers = mine.filter(function (a) { return hits(pos, a, k); }); checkers.forEach(function (a) { s += beam(a, k, '#ff4d3d', 14); });
      var esc = 0, own = 0;
      for (var r = -1; r <= 1; r++) for (var c = -1; c <= 1; c++) {
        var y = (k >> 3) + r, x = (k & 7) + c; if ((!r && !c) || y < 0 || y > 7 || x < 0 || x > 7) continue; var e = y * 8 + x;
        if (pos.b[e] * pos.side > 0) { own++; continue; }
        var g = mine.filter(function (a) { return hits(pos, a, e); })[0];
        if (g !== undefined) { var cc = center(e); s += beam(g, e, '#ffc94d', 5, .5 + esc * .12); s += '<circle class="ring" cx="' + cc[0] + '" cy="' + cc[1] + '" r="16" fill="#ff4d3d" style="animation-delay:' + (.9 + esc * .12) + 's"/>'; esc++; }
      }
      text = 'Đường đỏ là quân chiếu. ' + (esc ? 'Chấm đỏ là ' + esc + ' ô vua không chạy vào được. ' : '') + (own ? 'Còn ' + own + ' ô bị chính quân của vua chặn.' : '');
    } else {
      var val = [0, 1, 3, 3, 5, 9, 99], n = 0, got = [];
      for (q = 0; q < 64; q++) if (pos.b[q] * me < 0 && hits(pos, t, q) && (val[Math.abs(pos.b[q])] >= 3 || Math.abs(pos.b[q]) === 6)) { s += beam(t, q, '#ffc94d', 11, n * .2); got.push(NAME[Math.abs(pos.b[q])]); n++; }
      for (i = 0; i < mine.length; i++) { var a = mine[i]; if (a !== t && hits(pos, a, k) && X.inCheck(pos, pos.side)) { s += beam(a, k, '#ff4d3d', 13, .2); text = 'Quân phía sau được mở đường để chiếu vua. '; } }
      if (got.length) text += 'Quân vừa đi đang đánh ' + got.join(' và ') + '.';
    }
    $('light').innerHTML = s; return text;
  }

  /* ---- câu đố ---- */
  var mode = 'train', cur = null, step = 0, failed = false, hinted = 0, done = false, token = 0, dayKey = null, rush = null;
  function later(fn, ms) { var k = token; setTimeout(function () { if (k === token) fn(); }, ms); }
  function say(text, cls, more) { var m = $('msg'); m.className = cls || ''; m.textContent = text; if (more) { var e = document.createElement('em'); e.textContent = more; m.appendChild(e); } }
  function buttons(list) { var a = $('acts'); a.innerHTML = ''; list.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (x[2] ? ' main' : ''); b.textContent = x[0]; b.onclick = x[1]; a.appendChild(b); }); }
  function load(p) {
    token++; cur = p; step = 0; failed = false; hinted = 0; done = false; locked = true; sel = -1; last = null;
    pos = X.fromFEN(p.f); flip = pos.side > 0; // bên giải ở dưới
    $('light').innerHTML = ''; setBoard(); paint();
    var me = -pos.side;
    $('task').innerHTML = '<i class="' + (me < 0 ? 'b' : '') + '"></i>';
    var mate = p.th.filter(function (t) { return /^m\d/.test(t); })[0];
    $('task').appendChild(document.createTextNode((me > 0 ? 'Trắng' : 'Đen') + (mate ? ' chiếu bí trong ' + mate[1] + ' nước' : ' đi, tìm đòn thắng')));
    say('Xem đối thủ vừa đi gì…'); acts();
    later(function () { move(X.parseMove(pos, p.setup)); locked = false; say('Đến lượt bạn. Chạm hoặc kéo quân.'); }, 550);
  }
  function acts() {
    if (done) { if (mode === 'rush') return; buttons([['Xem lại', function () { load(cur); }], [mode === 'daily' ? 'Sang Luyện' : 'Câu tiếp ›', function () { if (mode === 'daily') setMode('train'); else next(); }, 1]]); return; }
    if (mode === 'rush') { buttons([['Dừng', endRush]]); return; }
    buttons([['Gợi ý', hint], ['Xem lời giải', solve], ['Bỏ qua ›', function () { if (mode === 'daily') setMode('train'); else { lose(); next(); } }]]);
  }
  function want() { return cur.sol[step].split('/'); }
  function hint() {
    if (locked || done) return; var u = want()[0], f = X.sqFrom(u.slice(0, 2)), t = X.sqFrom(u.slice(2, 4)); hinted++; sel = -1;
    if (hinted === 1) { var th = cur.th.filter(function (x) { return TIP[x]; })[0]; say('Nhìn quân ' + NAME[Math.abs(pos.b[f])] + ' đang sáng.', '', th ? TIP[th] : ''); paint({ hint: [f] }); }
    else { say('Đi quân đó đến ô sáng.'); paint({ hint: [f, t] }); }
  }
  function solve() {
    if (locked || done) return; lose(); hinted = 9; locked = true;
    (function go() { var u = want()[0], m = X.parseMove(pos, u); move(m); step++; if (step >= cur.sol.length) return finish(m, true); later(go, 900); })();
  }
  function tryMove(f, t) {
    var ms = X.legalFrom(pos, f).filter(function (m) { return X.mt(m) === t; }); if (!ms.length) return false;
    var w = want(), m = ms.filter(function (x) { return w.indexOf(X.moveStr(x)) >= 0; })[0];
    if (m === undefined) m = ms.filter(function (x) { X.make(pos, x); var r = X.status(pos).mate; X.unmake(pos); return r; })[0]; // chiếu bí cách khác vẫn đúng
    if (m === undefined) { wrong(ms[ms.length - 1]); return true; }
    var mated; move(m); mated = X.status(pos).mate; step++;
    if (mated || step >= cur.sol.length) { finish(m); return true; }
    locked = true; say('Đúng rồi, tiếp tục.', 'good'); tone(880, .12);
    later(function () { move(X.parseMove(pos, cur.sol[step])); step++; locked = false; say('Đối thủ đã đáp. Đến lượt bạn.'); }, 650);
    return true;
  }
  function wrong(m) {
    locked = true; lose(); SFX.bad();
    var back = pos.clone(), keep = last;
    move(m);
    say('Chưa phải nước này.', 'bad', 'Xem đối thủ đáp thế nào.');
    var r = X.search(pos, { depth: 3, ms: 250, noise: 0 });
    var restore = function () { pos = back; last = keep; sel = -1; setBoard(); paint(); };
    later(function () {
      if (r) move(r.move);
      later(function () {
        restore();
        if (rush) { rush.miss++; drawExtra(); if (rush.miss >= 3) endRush(); else rushNext(); return; }
        locked = false; say('Thử lại nhé.', '', 'Xét các nước chiếu, nước ăn quân trước.');
      }, r ? 800 : 200);
    }, 500);
  }
  function lose() { if (failed || done) return; failed = true; st.streak = 0; if (mode === 'train' || mode === 'theme') rate(0); save(); drawRank(); }
  function rate(score) {
    if (st.seen[cur.id]) return; // câu đã làm không tính điểm lại
    var e = 1 / (1 + Math.pow(10, (cur.r - st.r) / 400)), d = Math.round((st.n < 20 ? 60 : 28) * (score - e)); if (score && d < 1) d = 1;
    st.r = Math.max(400, st.r + d); st.n++; st.seen[cur.id] = 1; st.hist.push(st.r); if (st.hist.length > 300) st.hist.shift();
    cur.th.forEach(function (t) { var a = st.stat[t] = st.stat[t] || [0, 0]; a[0] += score; a[1]++; }); var x = $('delta'); x.textContent = (d > 0 ? '+' : '') + d; x.className = d > 0 ? 'up' : 'down';
  }
  function finish(m, shown) {
    done = true; locked = true;
    var why = explain(m), clean = !failed && !shown;
    if (clean) SFX.good();
    if (clean && !hinted && (mode === 'train' || mode === 'theme')) { rate(1); st.streak++; } else if (mode === 'train' || mode === 'theme') st.seen[cur.id] = 1;
    if (mode === 'daily' && !shown) st.daily[dayKey] = 1;
    save();
    if (rush) { rush.score++; drawExtra(); say('Đúng!', 'good'); later(rushNext, 900); return; }
    var th = cur.th.filter(function (x) { return TIP[x]; })[0];
    say(shown ? 'Đây là lời giải.' : clean ? 'Chính xác!' : 'Giải được rồi!', shown ? '' : 'good', why + (th ? ' ' + TIP[th] : ''));
    drawRank(); acts(); if (mode === 'daily') drawDays();
  }
  function next() {
    var list = ALL; if (mode === 'theme') list = ALL.filter(function (p) { return p.th.indexOf(st.th) >= 0; }); if (!list.length) { st.th = ALL[0].th[0]; list = ALL.filter(function (p) { return p.th.indexOf(st.th) >= 0; }); }
    var free = list.filter(function (p) { return !st.seen[p.id] && p !== cur; });
    if (!free.length) { list.forEach(function (p) { delete st.seen[p.id]; }); free = list.filter(function (p) { return p !== cur; }); }
    if (!free.length) free = list;
    var aim = st.r + 20; free.sort(function (a, b) { return Math.abs(a.r - aim) - Math.abs(b.r - aim); });
    load(free[Math.random() * Math.min(12, free.length) | 0]); drawRank();
  }

  /* ---- hằng ngày ---- */
  function key(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function dailyPuzzle(k) { var pool = ALL.filter(function (p) { return p.r >= 700 && p.r <= 1600; }); if (!pool.length) pool = ALL; var h = (Math.imul(k, 2654435761) >>> 0) % pool.length; return pool[h]; }
  var shown = 0; // số tháng lùi so với tháng này
  function drawDays() {
    var box = $('panel'), now = new Date(), f = new Date(now.getFullYear(), now.getMonth() - shown, 1), y = f.getFullYear(), m = f.getMonth(), n = new Date(y, m + 1, 0).getDate(), solved = 0;
    box.innerHTML = '<div class="mhead"><button type="button" class="btn" aria-label="Tháng trước">‹</button><b></b><button type="button" class="btn" aria-label="Tháng sau">›</button></div><div class="days"></div><p class="note"></p>';
    var nav = box.querySelectorAll('.mhead button'), g = box.querySelector('.days'); box.querySelector('.mhead b').textContent = 'Tháng ' + (m + 1) + '/' + y;
    nav[0].disabled = shown >= 12; nav[1].disabled = !shown; nav[0].onclick = function () { shown++; drawDays(); }; nav[1].onclick = function () { shown--; drawDays(); };
    ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].forEach(function (t) { var h = document.createElement('span'); h.textContent = t; g.appendChild(h); });
    for (var i = 0; i < f.getDay(); i++) g.appendChild(document.createElement('span'));
    for (var d = 1; d <= n; d++) (function (d) {
      var k = key(new Date(y, m, d)), b = document.createElement('button'); b.type = 'button'; b.textContent = d; b.className = st.daily[k] ? 'done' : ''; if (st.daily[k]) solved++; b.disabled = k > key(now); b.setAttribute('aria-pressed', k === dayKey); b.setAttribute('aria-label', 'Ngày ' + d + (st.daily[k] ? ', đã giải' : ''));
      b.onclick = function () { dayKey = k; load(dailyPuzzle(k)); drawDays(); window.scrollTo(0, 0); }; g.appendChild(b);
    })(d);
    box.querySelector('.note').textContent = 'Ô xanh là đã giải: ' + solved + ' ngày trong tháng này.';
  }

  /* ---- tiến bộ ---- */
  function drawStats() {
    var box = $('panel'), h = st.hist.slice(-100), svg = '';
    $('task').textContent = 'Tiến bộ của bạn'; say(h.length ? 'Điểm sau mỗi câu, tối đa 100 câu gần nhất.' : 'Giải vài câu ở mục Luyện để có biểu đồ.'); $('acts').innerHTML = '';
    if (h.length > 1) {
      var lo = Math.min.apply(null, h) - 20, hi = Math.max.apply(null, h) + 20, pts = h.map(function (r, i) { return (i / (h.length - 1) * 300).toFixed(1) + ',' + (100 - (r - lo) / (hi - lo) * 100).toFixed(1); }).join(' ');
      svg = '<div class="chart"><span>' + hi + '</span><svg viewBox="0 -4 300 108" preserveAspectRatio="none" aria-label="Biểu đồ điểm"><polyline points="' + pts + '" fill="none" stroke="#e4b45a" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><span>' + lo + '</span></div>';
    }
    var solved = Object.keys(st.daily).length;
    box.innerHTML = svg + '<div class="cards stat"><div><b>' + st.n + '</b>câu đã tính điểm</div><div><b>' + (st.hist.length ? Math.max.apply(null, st.hist) : st.r) + '</b>điểm cao nhất</div><div><b>' + st.best + '</b>kỷ lục 3 phút</div><div><b>' + solved + '</b>câu hằng ngày</div></div><h3>Đúng ngay theo từng đòn</h3><div id="th"></div><h3>Chọn lại trình độ</h3><div class="cards"></div>';
    THEMES.forEach(function (t) { var a = st.stat[t[0]]; if (!a) return; var p = Math.round(100 * a[0] / a[1]), r = document.createElement('div'); r.className = 'row'; r.innerHTML = '<span>' + t[1] + '</span><div class="bar"><i style="width:' + p + '%"></i></div><b>' + a[0] + '/' + a[1] + '</b>'; box.querySelector('#th').appendChild(r); });
    levels(box.querySelector('.cards:not(.stat)'), drawStats);
  }
  function levels(c, after) { [['Mới chơi', 650], ['Biết chơi', 1000], ['Chơi khá', 1400], ['Rất khá', 1750]].forEach(function (l) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<b>' + l[0] + '</b><span>từ ' + l[1] + ' điểm</span>'; b.onclick = function () { st.r = l[1]; save(); drawRank(); after(); }; c.appendChild(b); }); }

  /* ---- 3 phút ---- */
  function drawExtra() { $('extra').textContent = rush ? Math.floor(rush.left / 60) + ':' + ('0' + rush.left % 60).slice(-2) + ' · ' + rush.score + ' câu ' + '✕'.repeat(rush.miss) : (st.streak > 1 ? '🔥 ' + st.streak : ''); }
  function rushIdle(msg) {
    token++; rush = null; done = true; locked = true; drawExtra(); $('task').textContent = '3 phút giải nhanh';
    say(msg || 'Giải càng nhiều càng tốt. Câu khó dần. Sai 3 lần thì dừng.', '', 'Kỷ lục của bạn: ' + st.best + ' câu.');
    buttons([['Bắt đầu', startRush, 1]]); $('panel').innerHTML = '';
  }
  function startRush() {
    var pool = ALL.slice().sort(function () { return Math.random() - .5; }).sort(function (a, b) { return Math.round(a.r / 150) - Math.round(b.r / 150); });
    rush = { score: 0, miss: 0, left: 180, pool: pool, at: 0, end: Date.now() + 180000 }; done = false; drawExtra(); rushNext();
    var me = rush; (function tick() { if (rush !== me) return; me.left = Math.max(0, Math.round((me.end - Date.now()) / 1000)); drawExtra(); if (!me.left) return endRush(); setTimeout(tick, 250); })();
  }
  function rushNext() { if (!rush) return; var n = rush.pool.length, i = Math.min(n - 1, Math.floor(rush.at * n / 60)); rush.at++; load(rush.pool[Math.min(n - 1, i + (Math.random() * 8 | 0))]); }
  function endRush() { if (!rush) return; var s = rush.score, rec = s > st.best; if (rec) { st.best = s; save(); } rushIdle('Hết lượt: ' + s + ' câu.' + (rec ? ' Kỷ lục mới!' : '')); }

  /* ---- chuyển mục ---- */
  function drawRank() {
    var i = 0; while (i + 1 < RANKS.length && st.r >= RANKS[i + 1][0]) i++;
    $('rate').textContent = st.r; $('rname').textContent = RANKS[i][1] + (st.n ? '' : ' (chọn sức bên dưới)');
    var a = i ? RANKS[i][0] : 400, b = RANKS[i + 1] ? RANKS[i + 1][0] : a + 300; $('prog').style.width = Math.min(100, 100 * (st.r - a) / (b - a)) + '%';
    $('knight').style.filter = 'saturate(' + (.3 + i * .25) + ') brightness(' + (.75 + i * .08) + ') drop-shadow(0 0 ' + i * 3 + 'px #ffd36a)';
    drawExtra();
  }
  function panel() {
    var box = $('panel'); box.innerHTML = '';
    if (mode === 'theme') {
      box.innerHTML = '<div class="cards"></div>'; var g = box.firstChild;
      THEMES.forEach(function (t) { var n = ALL.filter(function (p) { return p.th.indexOf(t[0]) >= 0; }).length; if (!n) return; var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', st.th === t[0]); b.innerHTML = '<b>' + t[1] + '</b><span>' + t[2] + ' · ' + n + ' câu</span>'; b.onclick = function () { st.th = t[0]; save(); panel(); next(); window.scrollTo(0, 0); }; g.appendChild(b); });
    } else if (mode === 'train') {
      box.innerHTML = '<p class="note">Bộ ' + ALL.length + ' câu, chọn theo điểm của bạn. Làm đúng ngay lần đầu thì điểm tăng.</p>' + (st.n < 3 ? '<div class="cards"></div>' : '');
      var c = box.querySelector('.cards');
      if (c) levels(c, function () { next(); panel(); });
    }
  }
  function setMode(m) {
    mode = m; token++; rush = null; $('delta').textContent = '';
    Array.prototype.forEach.call(document.querySelectorAll('nav button'), function (b) { b.setAttribute('aria-current', b.dataset.m === m); });
    drawRank();
    if (m === 'rush') { if (!pos) { pos = X.fromFEN(ALL[0].f); setBoard(); paint(); } return rushIdle(); }
    if (m === 'daily') { shown = 0; dayKey = key(new Date()); load(dailyPuzzle(dayKey)); drawDays(); return; }
    if (m === 'stats') { token++; done = true; locked = true; if (!pos) { pos = X.fromFEN(ALL[0].f); setBoard(); paint(); } return drawStats(); }
    next(); panel();
  }

  /* ---- chạm, kéo, phím ---- */
  function pick(sq) {
    if (locked) return;
    var mine = pos.b[sq] * pos.side > 0;
    if (sel >= 0 && sq !== sel && !mine) { var f = sel; sel = -1; if (!tryMove(f, sq)) paint(); return; }
    sel = mine && sel !== sq ? sq : -1; paint();
  }
  var drag = null;
  function sqAt(e) { var r = $('sqs').getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); return x < 0 || x > 7 || y < 0 || y > 7 ? -1 : view(y * 8 + x); }
  build(); document.querySelector('header').insertBefore(Skin.button('go', 'back'), $('snd')); Skin.onchange = applySkin; applySkin();
  var B = $('sqs');
  B.addEventListener('pointerdown', function (e) {
    var sq = sqAt(e); if (sq < 0 || locked || e.button > 0) return; e.preventDefault();
    var own = pos.b[sq] * pos.side > 0, was = sel === sq;
    if (own) { sel = sq; paint(); drag = { f: sq, x: e.clientX, y: e.clientY, was: was, moved: false }; B.setPointerCapture(e.pointerId); } else pick(sq);
  });
  B.addEventListener('pointermove', function (e) {
    if (!drag) return; if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.moved = true;
    var el = pieces[drag.f], r = B.getBoundingClientRect(); if (!el) return; el.classList.add('drag');
    el.style.transform = 'translate(' + ((e.clientX - r.left) / r.width * 800 - 50) + '%,' + ((e.clientY - r.top) / r.height * 800 - 50) + '%)';
  });
  function drop(e) {
    if (!drag) return; var d = drag; drag = null; var el = pieces[d.f]; if (el) { el.classList.remove('drag'); place(el, d.f); }
    if (!d.moved) { if (d.was) { sel = -1; paint(); } return; }
    var sq = sqAt(e); sel = -1; if (sq < 0 || sq === d.f || !tryMove(d.f, sq)) paint();
  }
  B.addEventListener('pointerup', drop); B.addEventListener('pointercancel', drop);
  B.addEventListener('click', function (e) { if (e.detail === 0 && e.target.dataset.v !== undefined) pick(view(+e.target.dataset.v)); }); // bàn phím
  B.addEventListener('keydown', function (e) {
    var d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key]; if (!d) return; e.preventDefault();
    var v = +e.target.dataset.v, n = v + d; if (n < 0 || n > 63 || (Math.abs(d) === 1 && (n >> 3) !== (v >> 3))) return;
    sqEl[v].tabIndex = -1; sqEl[n].tabIndex = 0; sqEl[n].focus();
  });
  document.querySelector('nav').onclick = function (e) { if (e.target.dataset.m) setMode(e.target.dataset.m); };
  function sndLabel() { $('snd').textContent = st.snd ? '🔊' : '🔇'; $('snd').setAttribute('aria-pressed', !!st.snd); }
  $('snd').onclick = function () { st.snd = st.snd ? 0 : 1; save(); sndLabel(); };
  sndLabel(); setMode(location.hash === '#daily' ? 'daily' : 'train');
  window.__do = { ALL: ALL, get cur() { return cur; }, get pos() { return pos; }, get step() { return step; }, get done() { return done; }, get locked() { return locked; }, get st() { return st; }, setMode: setMode, load: load, next: next };
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load', function () { navigator.serviceWorker.register('../../sw.js').catch(function () { }); });
})();
