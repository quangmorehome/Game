/* Bàn phím ảo + bàn tay, bảng thành tích, bài tập 10 ngón, bố cục theo bàn phím điện thoại */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ============ BÀN PHÍM + BÀN TAY ============ */
  var U = 40;
  var ROWS = [
    [['`'], ['1'], ['2'], ['3'], ['4'], ['5'], ['6'], ['7'], ['8'], ['9'], ['0'], ['-'], ['='], ['back', '⌫', 2]],
    [['tab', 'Tab', 1.5], ['q'], ['w'], ['e'], ['r'], ['t'], ['y'], ['u'], ['i'], ['o'], ['p'], ['['], [']'], ['\\', '\\', 1.5]],
    [['caps', 'Caps', 1.75], ['a'], ['s'], ['d'], ['f'], ['g'], ['h'], ['j'], ['k'], ['l'], [';'], ["'"], ['enter', 'Enter', 2.25]],
    [['shl', 'Shift', 2.25], ['z'], ['x'], ['c'], ['v'], ['b'], ['n'], ['m'], [','], ['.'], ['/'], ['shr', 'Shift', 2.75]],
    [['sp0', '', 3.75], [' ', 'Space', 6.25], ['sp1', '', 5]]
  ];
  var POS = {};
  ROWS.forEach(function (r, y) { var x = 0; r.forEach(function (k) { var w = k[2] || 1; POS[k[0]] = { x: x * U, y: y * U, w: w * U }; x += w; }); });
  // ngón: 0..3 = út→trỏ trái, 4 = cái trái, 5 = cái phải, 6..9 = trỏ→út phải
  var FK = ['`1qaz', '2wsx', '3edc', '45rfvtgb', '', '', '67yhnujm', '8ik,', '9ol.', "0p;/-=[]'\\"];
  var HOME = ['a', 's', 'd', 'f', ' ', ' ', 'j', 'k', 'l', ';'];
  var FNAME = ['Út trái', 'Áp út trái', 'Giữa trái', 'Trỏ trái', 'Ngón cái', 'Ngón cái', 'Trỏ phải', 'Giữa phải', 'Áp út phải', 'Út phải'];
  var BASE = [[94, 254], [124, 242], [156, 236], [188, 244], [206, 280], [314, 280], [332, 244], [364, 236], [396, 242], [426, 254]];
  function fingerOf(k) { if (k === ' ') return 5; if (k === 'back' || k === 'enter' || k === 'shr') return 9; if (k === 'shl' || k === 'tab' || k === 'caps') return 0; for (var i = 0; i < 10; i++) if (FK[i].indexOf(k) >= 0) return i; return -1; }
  function center(k, f) { var p = POS[k]; if (k === ' ') return [f === 4 ? p.x + 62 : p.x + p.w - 62, p.y + 22]; return [p.x + p.w / 2, p.y + 22]; }
  var CODE = { Space: ' ', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backspace: 'back', Enter: 'enter', Tab: 'tab', ShiftLeft: 'shl', ShiftRight: 'shr', CapsLock: 'caps', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Backquote: '`' };
  function keyOf(e) { var c = e.code || ''; if (/^Key[A-Z]$/.test(c)) return c[3].toLowerCase(); if (/^Digit\d$/.test(c)) return c[5]; if (CODE[c]) return CODE[c]; var k = (e.key || '').toLowerCase(); return POS[k] ? k : null; }
  function esc(s) { return s === '<' ? '&lt;' : s === '&' ? '&amp;' : s; }

  function make(box, onTap) {
    var h = '<svg class="kbsvg" viewBox="-4 -4 608 304" role="img" aria-label="Bàn phím ảo">';
    ROWS.forEach(function (r) {
      r.forEach(function (k) {
        var p = POS[k[0]], lab = k[1] !== undefined ? k[1] : k[0].toUpperCase(), f = k[0].indexOf('sp') === 0 ? -1 : fingerOf(k[0]);
        h += '<g class="kk f' + (f < 0 ? 'x' : f) + '" data-k="' + (k[0] === '\\' ? '\\' : k[0].replace('"', '&quot;')) + '"><rect x="' + (p.x + 2) + '" y="' + (p.y + 2) + '" width="' + (p.w - 4) + '" height="36" rx="7"/><text x="' + (p.x + p.w / 2) + '" y="' + (p.y + 25) + '">' + esc(lab) + '</text>' + (k[0] === 'f' || k[0] === 'j' ? '<line x1="' + (p.x + 14) + '" x2="' + (p.x + 26) + '" y1="' + (p.y + 32) + '" y2="' + (p.y + 32) + '"/>' : '') + '</g>';
      });
    });
    h += '<g class="hands"><g class="hand"><path d="M92 300 C92 280 78 268 82 254 C86 238 110 232 124 232 C138 224 170 224 184 234 C202 236 206 254 208 264 C224 272 226 288 210 296 L198 300 Z"/><g class="fg"></g></g><g class="hand"><path d="M322 300 L310 296 C294 288 296 272 312 264 C314 254 318 236 336 234 C350 224 382 224 396 232 C410 232 434 238 438 254 C442 268 428 280 428 300 Z"/><g class="fg"></g></g></g><g class="tips"></g></svg>';
    box.innerHTML = h;
    var svg = box.firstChild, fg = svg.querySelectorAll('.fg'), tips = svg.querySelector('.tips'), lines = [], dots = [], keys = {};
    Array.prototype.forEach.call(svg.querySelectorAll('.kk'), function (g) { keys[g.getAttribute('data-k')] = g; });
    var NS = 'http://www.w3.org/2000/svg';
    for (var i = 0; i < 10; i++) {
      var l = document.createElementNS(NS, 'path'); l.setAttribute('class', 'finger'); l.style.strokeWidth = (i === 4 || i === 5) ? '30px' : (i === 0 || i === 9) ? '21px' : '24px'; fg[i < 5 ? 0 : 1].appendChild(l); lines.push(l);
      var d = document.createElementNS(NS, 'circle'); d.setAttribute('class', 'dot'); d.setAttribute('r', '6'); tips.appendChild(d); dots.push(d);
    }
    var cur = null;
    function place(i, k, on) {
      var c = center(k, i), b = BASE[i];
      lines[i].setAttribute('d', 'M' + b[0] + ' ' + b[1] + ' Q' + (b[0] + c[0]) / 2 + ' ' + ((b[1] + c[1]) / 2 + 8) + ' ' + c[0] + ' ' + c[1]);
      lines[i].classList.toggle('on', !!on); dots[i].setAttribute('cx', c[0]); dots[i].setAttribute('cy', c[1]); dots[i].classList.toggle('on', !!on);
    }
    function rest() { for (var i = 0; i < 10; i++) place(i, HOME[i], false); }
    function target(k) {
      if (cur && keys[cur]) keys[cur].classList.remove('next');
      cur = k; rest(); if (!k || !keys[k]) return -1;
      keys[k].classList.add('next'); var f = fingerOf(k); if (f >= 0) place(f, k, true); return f;
    }
    function flash(k, ok) {
      var g = keys[k]; if (!g) return; var c = ok ? 'good' : 'bad', f = fingerOf(k);
      g.classList.remove('good', 'bad'); void g.getBoundingClientRect(); g.classList.add(c);
      if (f >= 0) { dots[f].classList.add(c); }
      clearTimeout(g._t); g._t = setTimeout(function () { g.classList.remove(c); if (f >= 0) dots[f].classList.remove(c); }, 260);
    }
    if (onTap) svg.addEventListener('pointerdown', function (e) { var g = e.target.closest('.kk'); if (g) { e.preventDefault(); onTap(g.getAttribute('data-k')); } });
    rest();
    return { target: target, flash: flash };
  }

  /* phím kế tiếp (Telex) khi gõ theo lời */
  var BL = { 'ă': 'a', 'â': 'a', 'ê': 'e', 'ô': 'o', 'ơ': 'o', 'ư': 'u', 'đ': 'd' }, MOD = { 'â': 'a', 'ê': 'e', 'ô': 'o', 'đ': 'd', 'ă': 'w', 'ơ': 'w', 'ư': 'w' };
  function nextKey(words, typed, h) {
    var tw = typed.split(' '), i = tw.length - 1, tg = words[i], w = tw[i];
    if (tg === undefined) return ' ';
    if (h.canon(w) === h.canon(tg)) return ' ';
    var a = h.decomp(w), b = h.decomp(tg), j = 0;
    while (j < a.L.length && j < b.L.length && a.L[j] === b.L[j]) j++;
    if (j < a.L.length && a.L[j] !== BL[b.L[j]]) return 'back';
    if (j < b.L.length) { var t = b.L[j]; return a.L[j] !== undefined && a.L[j] === BL[t] ? MOD[t] : (BL[t] || t); }
    if (a.t !== b.t) return 'zfsrxj'[b.t];
    return ' ';
  }

  /* ============ THÀNH TÍCH ============ */
  function stat() {
    var s = get('lt_stat', null); if (s) return s;
    s = { plays: 0, exp: 0, best: 0, accSum: 0, combo: 0, songs: {} };
    var sc = get('lt_sc', {});
    Object.keys(sc).forEach(function (id) { sc[id].forEach(function (r) { s.plays++; s.accSum += r.a; s.best = Math.max(s.best, r.w); s.songs[id] = 1; s.exp += 25; }); });
    return s;
  }
  function record(o) {
    var s = get('lt_stat', null), fresh = !s; if (!s) s = stat();
    if (fresh && s.plays > 0) { s.plays--; s.accSum -= o.acc; s.exp -= 25; } // ván vừa lưu đã nằm trong lt_sc
    s.plays++; s.accSum += o.acc; s.best = Math.max(s.best, o.wpm); s.combo = Math.max(s.combo, o.combo); s.songs[o.id] = 1; s.exp += 10 + Math.round(o.chars / 5);
    set('lt_stat', s);
  }
  var IC = { bolt: '⚡', ok: '✅', fire: '🔥', star: '⭐', crown: '👑', head: '🎧' };
  function showAch() {
    var s = stat(), acc = s.plays ? s.accSum / s.plays : 0, lv = Math.floor(s.exp / 250) + 1, ns = Object.keys(s.songs).length, name = get('lt_name', '') || 'Người chơi';
    var A = [[IC.bolt, 'Tốc độ cao', '≥ 100 WPM', s.best, 100, s.best + ' / 100 WPM'], [IC.ok, 'Chính xác', 'Trung bình ≥ 98%', acc, 98, 'TB ' + acc.toFixed(1) + '% / 98%'], [IC.fire, 'Combo 50', '50 từ đúng liên tiếp', s.combo, 50, 'x' + s.combo + ' / x50'], [IC.star, 'Chinh phục', '5 bài hát', ns, 5, Math.min(ns, 5) + ' / 5 bài'], [IC.crown, 'Siêu tốc V-Pop', '≥ 120 WPM', s.best, 120, s.best + ' / 120 WPM'], [IC.head, 'Nghiện gõ nhịp', '10 ván hoàn thành', s.plays, 10, Math.min(s.plays, 10) + ' / 10 ván']];
    $('achBox').innerHTML = '<div class="ahd"><button class="btn sm" id="achX" aria-label="Quay lại">←</button><h2>Thành tích của bạn</h2></div>' +
      '<div class="aprof"><div class="ava">🎧</div><div class="ainfo"><b id="achName"></b> <button class="btn sm" id="achEdit" aria-label="Đổi tên">✎</button><div class="sub">Lv.' + lv + ' · ' + s.exp + ' EXP</div><div class="abar"><i style="width:' + (s.exp % 250) / 2.5 + '%"></i></div></div>' +
      '<div class="astats"><div><b>🏆 ' + s.best + '</b><span>WPM cao nhất</span></div><div><b>✔ ' + Math.round(acc) + '%</b><span>Chính xác TB</span></div><div><b>♪ ' + ns + '</b><span>Bài hát đã chơi</span></div></div></div>' +
      '<h3>Thành tích nổi bật</h3><div class="agrid">' + A.map(function (a) { var p = Math.min(100, a[3] / a[4] * 100); return '<div class="acard' + (p >= 100 ? ' done' : '') + '"><div class="aic">' + a[0] + '</div><b>' + a[1] + '</b><span>' + a[2] + '</span><div class="abar"><i style="width:' + p + '%"></i></div><small>' + a[5] + '</small></div>'; }).join('') + '</div>';
    $('achName').textContent = name; $('ovAch').hidden = false;
    $('achX').onclick = function () { $('ovAch').hidden = true; };
    $('achEdit').onclick = function () { var n = prompt('Tên của bạn:', name); if (n && n.trim()) { n = n.trim().slice(0, 16); var i = $('name'); i.value = n; i.dispatchEvent(new Event('input')); showAch(); } };
  }

  /* ============ BÀI TẬP 10 NGÓN ============ */
  function drill(chars, groups, len) { var out = [], i, j, w; for (i = 0; i < groups; i++) { w = ''; for (j = 0; j < len; j++) w += chars[(i * 3 + j * 5 + ((i * j) % 7) + Math.floor(Math.random() * chars.length)) % chars.length]; out.push(w); } return out.join(' '); }
  function words(list, n) { var out = [], i, p = -1, r; for (i = 0; i < n; i++) { do { r = Math.floor(Math.random() * list.length); } while (r === p && list.length > 1); p = r; out.push(list[r]); } return out.join(' '); }
  var LES = [
    { t: 'Hàng cơ sở: F và J', d: 'Đặt hai ngón trỏ lên F và J (có gờ nổi). Mắt nhìn màn hình, không nhìn phím.', g: function () { return drill('fj', 10, 4); } },
    { t: 'Thêm D và K', d: 'Ngón giữa: D (trái), K (phải).', g: function () { return drill('fjdk', 10, 4); } },
    { t: 'Thêm S và L', d: 'Ngón áp út: S (trái), L (phải).', g: function () { return drill('fjdksl', 10, 4); } },
    { t: 'Thêm A và ;', d: 'Ngón út: A (trái), ; (phải). Đủ hàng cơ sở.', g: function () { return drill('asdfjkl;', 12, 4); } },
    { t: 'G và H', d: 'Hai ngón trỏ vươn vào giữa rồi quay về F, J.', g: function () { return drill('asdfghjkl', 12, 4); } },
    { t: 'Hàng trên: E R U I', d: 'Ngón vươn lên rồi trở về hàng cơ sở.', g: function () { return words(['fur', 'red', 'kid', 'if', 'see', 'sure', 'ride', 'like', 'rue', 'fire', 'idea', 'dusk'], 14); } },
    { t: 'Hàng trên: Q W T Y O P', d: 'Đủ hàng trên.', g: function () { return words(['top', 'way', 'quit', 'toy', 'port', 'type', 'your', 'quote', 'pot', 'two', 'tory', 'wipe'], 14); } },
    { t: 'Hàng dưới: Z X C V B N M', d: 'Ngón co xuống rồi trở về.', g: function () { return words(['can', 'man', 'box', 'van', 'zoom', 'cab', 'mix', 'nab', 'bem', 'cam', 'xin', 'zen'], 14); } },
    { t: 'Ghép cả bàn phím', d: 'Ngón cái bấm phím cách.', g: function () { return words(['nam', 'hoc', 'sinh', 'xanh', 'quen', 'vui', 'trong', 'nha', 'ban', 'gio', 'mua', 'phim', 'go', 'chu', 'lam', 'thanh'], 16); } },
    { t: 'Telex: â ê ô đ', d: 'Gõ aa = â, ee = ê, oo = ô, dd = đ.', vi: 1, g: function () { return words(['caan', 'ddi', 'teen', 'coo', 'ddeem', 'laau', 'beeb', 'tooi', 'ddaau', 'ngoo'], 12); } },
    { t: 'Telex: ă ơ ư', d: 'Gõ aw = ă, ow = ơ, uw = ư.', vi: 1, g: function () { return words(['awn', 'mow', 'tuw', 'trawng', 'nhuw', 'bown', 'muwa', 'nguwowi', 'chowi', 'lawm'], 12); } },
    { t: 'Telex: dấu thanh', d: 'f huyền, s sắc, r hỏi, x ngã, j nặng.', vi: 1, g: function () { return words(['maf', 'mas', 'mar', 'max', 'maj', 'nhaf', 'cas', 'hoir', 'ngax', 'hocj', 'vuif', 'banj'], 14); } },
    { t: 'Câu tiếng Việt', d: 'Ghép tất cả lại. Giữ nhịp đều, chậm mà đúng.', vi: 1, g: function () { return words(['tooi yeeu vieetj nam', 'hoom nay trowif ddepj', 'mej naaus cowm ngon', 'chungs ta cungf hocj', 'muwa rowi treen mais nhaf'], 3); } }
  ];
  var telex = null, P = null, kbL = null;
  function stars() { return get('lt_les', {}); }
  function showList() {
    var st = stars();
    $('lesList').hidden = false; $('lesPlay').hidden = true; P = null;
    $('lesList').innerHTML = '<p class="sub">Học lần lượt từ bài 1. Đạt chính xác từ 85% là qua bài. Nên dùng bàn phím thật (máy tính, hoặc iPad có bàn phím rời). Trên điện thoại có thể bấm vào phím vẽ để làm quen vị trí.</p><div class="lgrid">' +
      LES.map(function (l, i) { var s = st[i] || 0; return '<button class="song" data-l="' + i + '"><b>' + (i + 1) + '. ' + l.t + '</b><span class="rt"><b>' + '★★★'.slice(0, s) + '☆☆☆'.slice(s) + '</b></span><span class="meta">' + l.d + '</span></button>'; }).join('') + '</div>';
  }
  function startLes(i) {
    var l = LES[i], txt = l.g();
    P = { i: i, txt: txt, pos: 0, err: 0, keys: 0, t0: 0, miss: false };
    $('lesList').hidden = true; $('lesPlay').hidden = false; $('lesDone').hidden = true;
    $('lesName').textContent = (i + 1) + '. ' + l.t; $('lesDesc').textContent = l.d;
    drawLes();
  }
  function drawLes() {
    var t = P.txt, from = t.lastIndexOf(' ', Math.max(0, P.pos - 14)) + 1, to = Math.min(t.length, from + 34), h = '', i, c;
    for (i = from; i < to; i++) { c = t[i] === ' ' ? '␣' : t[i]; h += '<span class="' + (i < P.pos ? 'ok' : i === P.pos ? 'cur' + (P.miss ? ' bad' : '') : '') + '">' + c + '</span>'; }
    $('lesText').innerHTML = h;
    if (LES[P.i].vi && telex) {
      var a = t.lastIndexOf(' ', P.pos - 1) + 1, ws = t.slice(a).split(' ').slice(0, 4);
      $('lesVi').textContent = ws.map(function (w) { return telex(w.split('')); }).join(' ');
    } else $('lesVi').textContent = '';
    var f = kbL.target(t[P.pos]);
    $('lesFinger').textContent = f >= 0 ? 'Bấm bằng: ' + FNAME[f] : '';
    $('lesProg').style.width = P.pos / t.length * 100 + '%';
    $('lesAcc').textContent = (P.keys ? Math.round(100 * (P.keys - P.err) / P.keys) : 100) + '%';
  }
  function press(k) {
    if (!P || P.pos >= P.txt.length) return;
    if (k.length !== 1) return;
    if (!P.t0) P.t0 = performance.now();
    P.keys++;
    if (k === P.txt[P.pos]) { kbL.flash(k, true); P.pos++; P.miss = false; }
    else { kbL.flash(k, false); P.err++; P.miss = true; }
    drawLes();
    if (P.pos >= P.txt.length) doneLes();
  }
  function doneLes() {
    var acc = Math.round(100 * (P.keys - P.err) / P.keys), wpm = Math.round(P.txt.length / 5 / Math.max(.02, (performance.now() - P.t0) / 60000));
    var s = acc >= 97 ? 3 : acc >= 92 ? 2 : acc >= 85 ? 1 : 0, st = stars(), i = P.i;
    if (s > (st[i] || 0)) { st[i] = s; set('lt_les', st); }
    $('lesDone').hidden = false;
    $('lesDone').innerHTML = '<b>' + (s ? '★★★'.slice(0, s) + ' Qua bài!' : 'Chưa đạt 85%, gõ chậm lại nhé') + '</b><div class="sub">Chính xác ' + acc + '% · ' + wpm + ' WPM</div><div class="row" style="justify-content:center"><button class="btn" id="lAgain">Làm lại</button>' + (i + 1 < LES.length && s ? '<button class="btn go" id="lNext">Bài tiếp ▶</button>' : '') + '</div>';
    $('lAgain').onclick = function () { startLes(i); };
    if ($('lNext')) $('lNext').onclick = function () { startLes(i + 1); };
  }
  function openLessons() { $('les').hidden = false; $('menu').hidden = true; document.body.classList.add('play'); if (!kbL) kbL = make($('lesKb'), press); showList(); }
  function closeLessons() { if (P) { showList(); return; } $('les').hidden = true; $('menu').hidden = false; document.body.classList.remove('play'); }
  document.addEventListener('keydown', function (e) {
    if ($('les').hidden || !P || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { showList(); return; }
    var k = keyOf(e); if (k && k.length === 1) { e.preventDefault(); press(k); }
  }, true);

  /* ============ BỐ CỤC THEO BÀN PHÍM ĐIỆN THOẠI ============ */
  var vv = window.visualViewport;
  function fit() {
    var g = $('game'); if (!g) return;
    var touch = window.matchMedia('(pointer:coarse)').matches;
    if (!vv || !touch) { g.style.height = g.style.top = g.style.bottom = ''; g.classList.remove('kbup'); return; }
    g.style.top = vv.offsetTop + 'px'; g.style.height = vv.height + 'px'; g.style.bottom = 'auto';
    g.classList.toggle('kbup', vv.height < 560);
  }
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }

  window.LTX = {
    make: make, keyOf: keyOf, nextKey: nextKey, record: record, showAch: showAch, fit: fit,
    init: function (h) {
      telex = h.telex;
      $('bAch').onclick = showAch; $('bLes').onclick = openLessons; $('lesBack').onclick = closeLessons;
      $('lesList').onclick = function (e) { var b = e.target.closest('[data-l]'); if (b) startLes(+b.dataset.l); };
    }
  };
})();
