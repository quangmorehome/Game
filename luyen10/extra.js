/* Bàn phím ảo + bàn tay, bảng thành tích, bài tập 10 ngón, bố cục theo bàn phím điện thoại */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  /* mỗi người một bộ tiến độ: người đầu dùng khóa cũ */
  function pk(k) { if (k !== 'lt_stat' && k !== 'lt_les') return k; try { var n = JSON.parse(localStorage.getItem('lt_name') || '""'), l = JSON.parse(localStorage.getItem('lt_profiles') || '[]'); return l.indexOf(n) > 0 ? k + '@' + n : k; } catch (e) { return k; } }
  function get(k, d) { try { var v = localStorage.getItem(pk(k)); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(pk(k), JSON.stringify(v)); } catch (e) {} }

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
  // đầu ngón khi đặt tay ở hàng cơ sở (0..4 tay trái, 5..9 tay phải = đối xứng qua x=270)
  var TIP = [[91, 104], [131, 95], [171, 91], [210, 101], [248, 185], [292, 185], [330, 101], [369, 91], [409, 95], [449, 104]];
  var HAND = 'M96 420 C97 360 95 316 86 286 C74 262 70 232 74 206 C78 180 77 140 78 112 C78 99 83 93 91 93 C99 93 104 99 104 112 C105 138 105 160 108 181 C110 189 114 189 116 181 C116 150 116 122 117 100 C118 88 123 82 131 82 C139 82 145 88 145 100 C146 126 145 152 148 173 C150 181 154 181 156 173 C156 144 156 116 157 95 C158 83 163 77 171 77 C180 77 185 83 185 95 C186 122 184 150 186 174 C188 184 193 184 195 175 C196 150 196 126 196 106 C197 94 202 88 210 88 C219 88 224 94 224 106 C226 136 224 170 229 196 C231 208 231 214 233 216 C236 204 236 190 239 182 C243 171 253 169 259 175 C266 182 263 196 258 210 C250 236 244 258 232 276 C216 298 204 322 202 350 C201 376 202 400 203 420 Z';
  var LINES = 'M80 188 Q91 193 102 188 M119 176 Q131 182 144 175 M159 169 Q171 176 184 169 M198 180 Q210 186 224 179 M80 146 Q91 150 102 146 M119 135 Q131 139 143 135 M159 130 Q171 135 183 130 M198 140 Q210 144 222 140 M237 208 Q248 216 259 212 M108 236 Q150 222 214 232 M104 262 Q160 244 206 262';
  function handSvg(right) {
    var nails = '', i;
    for (i = 0; i < 4; i++) nails += '<ellipse cx="' + TIP[i][0] + '" cy="' + (TIP[i][1] - 1) + '" rx="7.5" ry="10"/>';
    nails += '<ellipse cx="250" cy="184" rx="7.5" ry="10" transform="rotate(24 250 184)"/>';
    return '<g class="hand"' + '><g' + (right ? ' transform="translate(540 0) scale(-1 1)"' : '') + '><path class="skin" d="' + HAND + '"/><path class="crease" d="' + LINES + '"/><g class="nail">' + nails + '</g></g></g>';
  }
  function fingerOf(k) { if (k === ' ') return 5; if (k === 'back' || k === 'enter' || k === 'shr') return 9; if (k === 'shl' || k === 'tab' || k === 'caps') return 0; for (var i = 0; i < 10; i++) if (FK[i].indexOf(k) >= 0) return i; return -1; }
  function center(k, f) { var p = POS[k]; if (k === ' ') return [f === 4 ? p.x + 62 : p.x + p.w - 62, p.y + 22]; return [p.x + p.w / 2, p.y + 22]; }
  var SH = '~!@#$%^&*()_+{}|:"<>?', SB = "`1234567890-=[]\\;',./"; // ký tự cần Shift và phím gốc tương ứng
  function baseOf(c) { var i = SH.indexOf(c); if (i >= 0) return SB[i]; return c.toLowerCase(); }
  function needShift(c) { return SH.indexOf(c) >= 0 || c !== c.toLowerCase(); }
  function typedChar(e) { var k = keyOf(e); if (!k || k.length !== 1) return k; if (/[a-z]/.test(k)) return e.shiftKey !== !!(e.getModifierState && e.getModifierState('CapsLock')) ? k.toUpperCase() : k; if (e.shiftKey) { var i = SB.indexOf(k); if (i >= 0) return SH[i]; } return k; }
  var CODE = { Space: ' ', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backspace: 'back', Enter: 'enter', Tab: 'tab', ShiftLeft: 'shl', ShiftRight: 'shr', CapsLock: 'caps', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Backquote: '`' };
  function keyOf(e) { var c = e.code || ''; if (/^Key[A-Z]$/.test(c)) return c[3].toLowerCase(); if (/^Digit\d$/.test(c)) return c[5]; if (CODE[c]) return CODE[c]; var k = (e.key || '').toLowerCase(); return POS[k] ? k : null; }
  function esc(s) { return s === '<' ? '&lt;' : s === '>' ? '&gt;' : s === '&' ? '&amp;' : s; }

  function make(box, onTap) {
    var h = '<svg class="kbsvg" viewBox="-4 -4 608 304" role="img" aria-label="Bàn phím ảo">';
    ROWS.forEach(function (r) {
      r.forEach(function (k) {
        var p = POS[k[0]], lab = k[1] !== undefined ? k[1] : k[0].toUpperCase(), f = k[0].indexOf('sp') === 0 ? -1 : fingerOf(k[0]);
        h += '<g class="kk f' + (f < 0 ? 'x' : f) + '" data-k="' + (k[0] === '\\' ? '\\' : k[0].replace('"', '&quot;')) + '"><rect x="' + (p.x + 2) + '" y="' + (p.y + 2) + '" width="' + (p.w - 4) + '" height="36" rx="7"/><text x="' + (p.x + p.w / 2) + '" y="' + (p.y + 25) + '">' + esc(lab) + '</text>' + (k[0] === 'f' || k[0] === 'j' ? '<line x1="' + (p.x + 14) + '" x2="' + (p.x + 26) + '" y1="' + (p.y + 32) + '" y2="' + (p.y + 32) + '"/>' : '') + '</g>';
      });
    });
    h += '<defs><radialGradient id="skinG" cx="45%" cy="62%" r="70%"><stop offset="0" stop-color="#ffd9bd"/><stop offset="1" stop-color="#d99a78"/></radialGradient></defs><g class="hands">' + handSvg(0) + handSvg(1) + '</g><g class="tips"></g></svg>';
    box.innerHTML = h;
    var svg = box.firstChild, hands = svg.querySelectorAll('.hand'), tips = svg.querySelector('.tips'), dots = [], keys = {}, off = [[0, 0], [0, 0]];
    Array.prototype.forEach.call(svg.querySelectorAll('.kk'), function (g) { keys[g.getAttribute('data-k')] = g; });
    var NS = 'http://www.w3.org/2000/svg';
    for (var i = 0; i < 10; i++) { var d = document.createElementNS(NS, 'circle'); d.setAttribute('class', 'dot'); d.setAttribute('r', '6'); d.setAttribute('cx', TIP[i][0]); d.setAttribute('cy', TIP[i][1]); tips.appendChild(d); dots.push(d); }
    var cur = null;
    function move(h, x, y) { // dời cả bàn tay
      off[h] = [x, y]; hands[h].style.transform = 'translate(' + x + 'px,' + y + 'px)';
      for (var i = h * 5; i < h * 5 + 5; i++) dots[i].style.transform = 'translate(' + x + 'px,' + y + 'px)';
    }
    function reach(f, k) { var c = center(k, f), h = f < 5 ? 0 : 1; if (k === ' ') move(h, 0, 0); else move(h, c[0] - TIP[f][0], c[1] - TIP[f][1]); }
    function rest() { move(0, 0, 0); move(1, 0, 0); dots.forEach(function (d) { d.classList.remove('on'); }); hands[0].classList.remove('on'); hands[1].classList.remove('on'); }
    function target(k) {
      if (cur && keys[cur]) keys[cur].classList.remove('next');
      if (keys.shl) keys.shl.classList.remove('next'); if (keys.shr) keys.shr.classList.remove('next');
      var sh = !!k && k.length === 1 && needShift(k); if (k && k.length === 1) k = baseOf(k);
      cur = k; rest(); if (!k || !keys[k]) return -1;
      keys[k].classList.add('next'); var f = fingerOf(k); if (f >= 0) { reach(f, k); dots[f].classList.add('on'); hands[f < 5 ? 0 : 1].classList.add('on'); }
      if (sh && f >= 0) { var sk = f < 5 ? 'shr' : 'shl', sf = fingerOf(sk); keys[sk].classList.add('next'); reach(sf, sk); dots[sf].classList.add('on'); hands[sf < 5 ? 0 : 1].classList.add('on'); } // Shift bằng ngón út tay kia
      return f;
    }
    function flash(k, ok) {
      if (k.length === 1) k = baseOf(k); var g = keys[k]; if (!g) return; var c = ok ? 'good' : 'bad', f = fingerOf(k);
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
    var sc = get('lt_sc', {}), pf = get('lt_profiles', []), me = get('lt_name', '');
    Object.keys(sc).forEach(function (id) { sc[id].forEach(function (r) { if (pf.indexOf(me) > 0 && r.n !== me) return; s.plays++; s.accSum += r.a; s.best = Math.max(s.best, r.w); s.songs[id] = 1; s.exp += 25; }); });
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
    { t: 'Hàng dưới: Z X C V B N M , . /', d: 'Tay phải: N và M bấm ngón trỏ, dấu phẩy ngón giữa, dấu chấm ngón áp út, dấu / ngón út. Ngón co xuống rồi trở về.', g: function () { return words(['can', 'man', 'box', 'van', 'zoom', 'cab', 'mix', 'nab', 'cam', 'xin', 'zen', 'm,n.', 'k,l.', 'n,m/', ';/.,'], 14); } },
    { t: 'Ghép cả bàn phím', d: 'Ngón cái bấm phím cách.', g: function () { return words(['nam', 'hoc', 'sinh', 'xanh', 'quen', 'vui', 'trong', 'nha', 'ban', 'gio', 'mua', 'phim', 'go', 'chu', 'lam', 'thanh'], 16); } },
    { t: 'Telex: â ê ô đ', d: 'Gõ aa = â, ee = ê, oo = ô, dd = đ.', vi: 1, g: function () { return words(['caan', 'ddi', 'teen', 'coo', 'ddeem', 'laau', 'beeb', 'tooi', 'ddaau', 'ngoo'], 12); } },
    { t: 'Telex: ă ơ ư', d: 'Gõ aw = ă, ow = ơ, uw = ư.', vi: 1, g: function () { return words(['awn', 'mow', 'tuw', 'trawng', 'nhuw', 'bown', 'muwa', 'nguwowi', 'chowi', 'lawm'], 12); } },
    { t: 'Telex: dấu thanh', d: 'f huyền, s sắc, r hỏi, x ngã, j nặng.', vi: 1, g: function () { return words(['maf', 'mas', 'mar', 'max', 'maj', 'nhaf', 'cas', 'hoir', 'ngax', 'hocj', 'vuif', 'banj'], 14); } },
    { t: 'Câu tiếng Việt', d: 'Ghép tất cả lại. Giữ nhịp đều, chậm mà đúng.', vi: 1, g: function () { return words(['tooi yeeu vieetj nam', 'hoom nay trowif ddepj', 'mej naaus cowm ngon', 'chungs ta cungf hocj', 'muwa rowi treen mais nhaf'], 3); } }
  ];
  /* ---- bài bổ sung: thêm vào cuối để không lệch số sao đã đạt ---- */
  function raw(vi) { // câu tiếng Việt -> chuỗi phím Telex (dấu thanh ở cuối từ)
    var TONE = { '\u0300': 'f', '\u0301': 's', '\u0309': 'r', '\u0303': 'x', '\u0323': 'j' };
    return vi.split(' ').map(function (w) {
      var t = '', end = /[^\p{L}\p{M}]*$/u.exec(w)[0], c = w.slice(0, w.length - end.length).normalize('NFD').replace(/[\u0300\u0301\u0309\u0303\u0323]/g, function (m) { t = TONE[m]; return ''; });
      return c.replace(/([aeoAEO])\u0302/g, '$1$1').replace(/([aA])\u0306/g, '$1w').replace(/([ouOU])\u031b/g, '$1w').replace(/đ/g, 'dd').replace(/Đ/g, 'Dd') + t + end;
    }).join(' ');
  }
  function add(t, d, g, vi) { LES.push({ t: t, d: d, g: g, vi: vi }); }
  function W(list, n) { var a = list.split(' '); return function () { return words(a, n); }; }
  function S(list, n) { return function () { return words(list, n); }; }
  function D(chars, n, len) { return function () { return drill(chars, n, len || 4); }; }
  function V(list, n) { return function () { return raw(words(list, n)); }; }
  var GROUPS = { 0: 'Cấp 1 · Làm quen bàn phím', 9: 'Cấp 2 · Tiếng Việt Telex' };
  function group(name) { GROUPS[LES.length] = name; }

  group('Cấp 3 · Luyện từng ngón');
  add('Hai ngón trỏ', 'R F V T G B và Y H N U J M.', D('rfvtgbyhnujm', 14));
  add('Hai ngón giữa', 'E D C (trái), I K và dấu phẩy (phải).', D('edcik,', 12));
  add('Hai ngón áp út', 'W S X (trái), O L và dấu chấm (phải).', D('wsxol.', 12));
  add('Hai ngón út', 'Q A Z (trái), P ; / (phải). Ngón yếu nhất, gõ chậm.', D('qazp;/', 12));
  add('Luân phiên hai tay', 'Mỗi tay bấm một phím, giữ nhịp đều.', W('the and pan dig man key pale lamb down form girl half work town rich visit panel', 16));
  add('Chữ kép và cùng một ngón', 'Nhấc ngón dứt khoát giữa hai lần bấm.', W('see too all off tree book room ball jump hunt deed loop mummy kick sunny', 16));

  group('Cấp 4 · Tăng tốc từ thông dụng');
  add('Từ tiếng Anh ngắn', 'Gõ liền cả từ, đừng dừng ở từng chữ.', W('the of and to in is you that it he was for on are as with his they at be this have from or one had', 22));
  add('Từ tiếng Anh dài', 'Nhìn trước từ kế tiếp.', W('people because different between important question another together example through thought children picture mountain keyboard practice', 14));
  add('Từ không dấu', 'Từ quen thuộc, gõ nhanh và đều.', W('con xe nha cay hoa sao ban anh em vui choi xinh ngoan trong xanh nhanh thanh cao thang ngay', 22));

  group('Cấp 5 · Chữ hoa (phím Shift)');
  add('Shift tay phải', 'Chữ hoa bên trái: giữ Shift bằng út phải.', W('An Ba Em Ga Sa Ta Va Da Ca Ra Ti To Bo De Xa', 16));
  add('Shift tay trái', 'Chữ hoa bên phải: giữ Shift bằng út trái.', W('Lan Mai Hoa Nam Phong Kim Linh Oanh Uyen Yen Minh Hung Ly My', 16));
  add('Tên người và địa danh', 'Đổi Shift hai bên theo chữ cái.', W('Ha Noi Da Nang Hue Can Tho Sai Gon Viet Nam Tokyo Paris London Seoul Bangkok', 18));
  add('CHỮ HOA LIÊN TỤC', 'Giữ Shift (hoặc bật Caps Lock) cho cả từ.', W('OK USA ASEAN NASA WIFI TV ATM PIN SOS VIP HTML', 12));

  group('Cấp 6 · Số');
  add('Số 1 đến 5 (tay trái)', 'Vươn lên hàng số rồi trở về A S D F.', D('12345', 12));
  add('Số 6 đến 0 (tay phải)', 'Vươn lên hàng số rồi trở về J K L ;.', D('67890', 12));
  add('Đủ mười số', 'Không nhìn phím.', D('1234567890', 14, 5));
  add('Ngày, giờ, tiền', 'Số đi cùng / : . và ,', S(['24/12/2026', '01/01/2027', '07:30', '19:45', '35.000', '1.250.000', '0,5', '99,9', '2-4-6', '3.14'], 10));

  group('Cấp 7 · Dấu câu và ký tự');
  add('Phẩy, chấm, nháy', ", . ' ; : không cần nhìn.", S(['a,', 'b.', 'c;', 'd:', "it's", "don't", 'yes,', 'no.', 'go;', 'ok:', "I'm", 'e.g.'], 16));
  add('Hỏi, than, ngoặc kép', '? ! " đều cần Shift.', S(['why?', 'wow!', '"yes"', '"no"', 'who?', 'go!', 'ha?', '"a b"', 'ok!', 'sao?'], 14));
  add('Các loại ngoặc', '( ) [ ] { } < >', S(['(a)', '[1]', '{x}', '<b>', '(ok)', '[id]', '{n}', '</a>', '(2+3)', 'a[i]', 'f(x)', '{}', '[]', '()'], 14));
  add('Ký tự trên hàng số', '! @ # $ % ^ & * ( )', D('!@#$%^&*()', 12, 3));
  add('Toán và gạch nối', '+ - = * / _', S(['2+3=5', '9-4=5', '6*7=42', '8/2=4', 'a_b', 'x+=1', 'y-=2', '50%', 'e-mail', 'n!=0', 'a<=b', 'c>=d'], 12));
  add('Ký hiệu hiếm', '` ~ \\ | ^ &', S(['~/a', 'a|b', 'c\\d', '`x`', '^2', 'a&&b', 'x||y', '~5', '\\n', '|0|'], 14));

  group('Cấp 8 · Nâng cao');
  add('Email, địa chỉ web', 'Mẫu địa chỉ giả để luyện.', S(['an.nguyen@example.com', 'https://example.com', 'www.example.org/a?b=1', 'hoa_99@example.net', '/home/user/file.txt', 'example.com/#top'], 5));
  add('Mã lệnh', 'Dành cho người muốn gõ ký tự thật nhanh.', S(['if (a > 0) { b++; }', 'let x = [1, 2, 3];', 'print("Hello!");', 'for (i = 0; i < n; i++)', 'y = x * (z + 1) % 5;', '<p class="big">Hi</p>'], 4));
  add('Mật khẩu mẫu', 'Trộn chữ hoa, số, ký tự. Đây chỉ là chuỗi để tập, đừng dùng làm mật khẩu thật.', D('aBcDeFgHjKmNpQrStUvWxYz23456789!@#$%&*?', 10, 6));
  add('Câu tiếng Anh có dấu câu', 'Chữ hoa đầu câu, chấm cuối câu.', S(['The sun rises, and the city wakes up.', 'Where are you going today?', "It's never too late to learn!", 'She said, "Practice makes progress."', 'We need 3 cups of tea by 7:30.'], 3));
  add('Câu tiếng Việt ngắn', 'Gõ Telex, chú ý dấu ở cuối từ.', V(['trời hôm nay trong xanh', 'mẹ đang nấu cơm trong bếp', 'bé thích đọc truyện tranh', 'cả nhà cùng đi dạo phố', 'con mèo nằm ngủ trên ghế'], 3), 1);
  add('Câu tiếng Việt có dấu câu', 'Chữ hoa, phẩy, chấm, hỏi.', V(['Hôm nay, chúng ta học gì?', 'Trời mưa, đường hơi trơn.', 'Bạn ăn cơm chưa?', 'Cố lên, sắp xong rồi!', 'Chủ nhật này, cả nhà về quê.'], 3), 1);
  add('Đoạn văn tiếng Việt', 'Bài dài: giữ tốc độ đều đến hết.', V(['Buổi sáng, sương còn đọng trên lá, lũ chim đã hót ríu rít ngoài vườn.', 'Mỗi ngày tập gõ mười lăm phút, sau một tháng tay sẽ tự nhớ phím.', 'Dòng sông chảy chậm qua làng, hai bên bờ là những cánh đồng lúa chín vàng.'], 2), 1);
  add('Thử thách tổng hợp', 'Chữ, số, ký tự và tiếng Việt trong một bài.', V(['Đơn hàng #25 giá 150.000đ, giao lúc 8:30.', 'Lớp 5A có 32 bạn (17 nữ, 15 nam).', 'Giảm 20% từ 24/12 đến 31/12!', 'Gửi thư về hoa@example.com nhé?'], 3), 1);
  var telex = null, P = null, kbL = null;
  function stars() { return get('lt_les', {}); }
  function showList() {
    var st = stars();
    $('lesList').hidden = false; $('lesPlay').hidden = true; P = null;
    $('lesList').innerHTML = '<p class="sub">Học lần lượt từ bài 1. Đạt chính xác từ 85% là qua bài. Nên dùng bàn phím thật (máy tính, hoặc iPad có bàn phím rời). Trên điện thoại có thể bấm vào phím vẽ để làm quen vị trí.</p><div class="lgrid">' +
      LES.map(function (l, i) { var s = st[i] || 0; return (GROUPS[i] ? '<h3 class="lg">' + GROUPS[i] + '</h3>' : '') + '<button class="song" data-l="' + i + '"><b>' + (i + 1) + '. ' + l.t + '</b><span class="rt"><b>' + '★★★'.slice(0, s) + '☆☆☆'.slice(s) + '</b></span><span class="meta">' + l.d + '</span></button>'; }).join('') + '</div>';
  }
  function startLes(i) {
    var l = LES[i], txt = l.g();
    P = { i: i, txt: txt, pos: 0, err: 0, keys: 0, t0: 0, miss: false };
    $('lesList').hidden = true; $('lesPlay').hidden = false; $('lesDone').hidden = true;
    $('lesName').textContent = (i + 1) + '. ' + l.t; $('lesDesc').textContent = l.d;
    drawLes();
  }
  function startCustom(o) { openLessons(); var txt = o.make(); P = { i: -1, kind: o.kind, txt: txt, pos: 0, err: 0, keys: 0, t0: 0, miss: false, again: function () { startCustom(o); } }; $('lesList').hidden = true; $('lesPlay').hidden = false; $('lesDone').hidden = true; $('lesName').textContent = o.t; $('lesDesc').textContent = o.d; drawLes(); }
  function drawLes() {
    var t = P.txt, from = t.lastIndexOf(' ', Math.max(0, P.pos - 14)) + 1, to = Math.min(t.length, from + 34), h = '', i, c;
    for (i = from; i < to; i++) { c = t[i] === ' ' ? '␣' : esc(t[i]); h += '<span class="' + (i < P.pos ? 'ok' : i === P.pos ? 'cur' + (P.miss ? ' bad' : '') : '') + '">' + c + '</span>'; }
    $('lesText').innerHTML = h;
    if (P.i >= 0 && LES[P.i].vi && telex) {
      var a = t.lastIndexOf(' ', P.pos - 1) + 1, ws = t.slice(a).split(' ').slice(0, 4);
      $('lesVi').textContent = ws.map(function (w) { var r = telex(w.toLowerCase().split('')); return w && w[0] !== w[0].toLowerCase() ? r.charAt(0).toUpperCase() + r.slice(1) : r; }).join(' ');
    } else $('lesVi').textContent = '';
    var f = kbL.target(t[P.pos]);
    $('lesFinger').textContent = f >= 0 ? 'Bấm bằng: ' + FNAME[f] + (needShift(t[P.pos]) ? ' + giữ Shift (út ' + (f < 5 ? 'phải' : 'trái') + ')' : '') : '';
    $('lesProg').style.width = P.pos / t.length * 100 + '%';
    $('lesAcc').textContent = (P.keys ? Math.round(100 * (P.keys - P.err) / P.keys) : 100) + '%';
  }
  function press(k) {
    if (!P || P.pos >= P.txt.length) return;
    if (k.length !== 1) return;
    var now = performance.now();
    if (!P.t0) P.t0 = now;
    P.keys++;
    if (hooks.key) hooks.key(P.txt[P.pos], k === P.txt[P.pos], P.last ? now - P.last : 0);
    P.last = now;
    if (k === P.txt[P.pos]) { kbL.flash(k, true); P.pos++; P.miss = false; }
    else { kbL.flash(k, false); P.err++; P.miss = true; }
    drawLes();
    if (P.pos >= P.txt.length) doneLes();
  }
  function doneLes() {
    var acc = Math.round(100 * (P.keys - P.err) / P.keys), wpm = Math.round(P.txt.length / 5 / Math.max(.02, (performance.now() - P.t0) / 60000));
    var s = acc >= 97 ? 3 : acc >= 92 ? 2 : acc >= 85 ? 1 : 0, st = stars(), i = P.i;
    if (i >= 0 && s > (st[i] || 0)) { st[i] = s; set('lt_les', st); }
    var sec = (performance.now() - P.t0) / 1000; if (hooks.done) hooks.done({ w: wpm, a: acc, sec: sec, kind: i >= 0 ? 'bai' : P.kind });
    $('lesDone').hidden = false;
    $('lesDone').innerHTML = '<b>' + (s ? '★★★'.slice(0, s) + ' Qua bài!' : 'Chưa đạt 85%, gõ chậm lại nhé') + '</b><div class="sub">Chính xác ' + acc + '% · ' + wpm + ' WPM</div><div class="row" style="justify-content:center"><button class="btn" id="lAgain">Làm lại</button>' + (i + 1 < LES.length && s ? '<button class="btn go" id="lNext">Bài tiếp ▶</button>' : '') + '</div>';
    $('lAgain').onclick = function () { if (i >= 0) startLes(i); else P.again(); };
    if ($('lNext') && i >= 0) $('lNext').onclick = function () { startLes(i + 1); };
  }
  function openLessons() { $('les').hidden = false; $('menu').hidden = true; document.body.classList.add('play'); if (!kbL) kbL = make($('lesKb'), function (k) { var c = P && P.txt[P.pos]; press(c && k.length === 1 && baseOf(c) === k ? c : k); }); showList(); }
  function closeLessons() { if (P) { var custom = P.i < 0; showList(); if (!custom) return; } $('les').hidden = true; $('menu').hidden = false; document.body.classList.remove('play'); }
  document.addEventListener('keydown', function (e) {
    if ($('les').hidden || !P || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { showList(); return; }
    var k = typedChar(e); if (k && k.length === 1) { e.preventDefault(); press(k); }
  }, true);

  /* ============ BỐ CỤC THEO BÀN PHÍM ĐIỆN THOẠI ============ */
  var vv = window.visualViewport;
  function fit() {
    var g = $('game'); if (!g) return;
    var touch = window.matchMedia('(pointer:coarse)').matches;
    if (!vv || !touch) { g.style.height = g.style.top = g.style.bottom = ''; g.classList.remove('kbup'); return; }
    /* chỉ đổi khi lệch đáng kể, tránh video bị vẽ lại liên tục */
    var top = Math.round(vv.offsetTop), h = Math.round(vv.height);
    if (Math.abs(top - (parseFloat(g.style.top) || 0)) > 2 || Math.abs(h - (parseFloat(g.style.height) || 0)) > 2) { g.style.top = top + 'px'; g.style.height = h + 'px'; g.style.bottom = 'auto'; }
    g.classList.toggle('kbup', h < 560);
  }
  var fitT = 0; function fitSoon() { clearTimeout(fitT); fitT = setTimeout(fit, 120); }
  if (vv) { vv.addEventListener('resize', fitSoon); vv.addEventListener('scroll', fitSoon); }

  var hooks = {};
  window.LTX = {
    hooks: hooks, startCustom: startCustom, drill: drill, raw: raw,
    make: make, keyOf: keyOf, nextKey: nextKey, record: record, showAch: showAch, fit: fit,
    init: function (h) {
      telex = h.telex;
      $('bAch').onclick = showAch; $('bLes').onclick = openLessons; $('lesBack').onclick = closeLessons;
      $('lesList').onclick = function (e) { var b = e.target.closest('[data-l]'); if (b) startLes(+b.dataset.l); };
    }
  };
})();
