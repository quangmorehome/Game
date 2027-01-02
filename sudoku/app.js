(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, D = self.Sd;
  function lg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ls(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  var LV = ['Dễ', 'Vừa', 'Khó', 'Rất khó'];
  /* tranh sau gạch: logo các game của nhà, dùng nguyên hình */
  var ART = 'caro xiangqi chess rubik vuon ran uno lieng tienlen domino oanquan cangua xephinh thap hamnguc phidoi chaynhay luyen10 dongnuoc khoi bong baucua othello mines line98 masoi tala sam'.split(' ');
  var set = Object.assign({ err: true, hl: true, dem: false, snd: true, auto: true, clock: true, men: 'lam' }, lg('sd2.set', {}));
  var saves = lg('sd2.saves', {}), wall = lg('sd2.wall', {}), stats = lg('sd2.stats', null);
  if (!stats) { var old = lg('sd.stats', {}); stats = {}; LV.forEach(function (n, l) { stats[l] = { n: (old.played || {})[l] || 0, best: (old.best || {})[l] || 0, sum: 0, timed: 0, clean: 0 }; }); }
  var G = null, sel = -1, note = false, held = 0, hint = null, paused = false, showNum = false, tick = 0;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function key(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function today() { return key(new Date()); }
  function fromKey(k) { var a = k.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); }
  function short(k) { var d = fromKey(k); return d.getDate() + '/' + (d.getMonth() + 1); }
  function fmt(t) { return (t / 60 | 0) + ':' + pad2(t % 60); }
  function artOf(day, lv) { var d = fromKey(day), n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); return '../gameart/' + ART[(n * 3 + lv) % ART.length] + '.webp'; }

  /* ---- ván ---- */
  function save() { if (!G) return; G.at = Date.now(); saves[G.id] = G; var ids = Object.keys(saves).sort(function (a, b) { return saves[b].at - saves[a].at; }); ids.slice(12).forEach(function (i) { delete saves[i]; }); ls('sd2.saves', saves); ls('sd2.cur', G.id); }
  function newG(id, r, lv, extra) {
    return Object.assign({ id: id, p: r.puzzle, s: r.solution, v: r.puzzle.slice(), n: new Array(81).fill(0), lv: lv, t: 0, hints: 0, mis: 0, hist: [], redo: [], done: false }, extra);
  }
  function open(g) {
    G = g; sel = -1; held = 0; hint = null; paused = false; showNum = false; $('veil').hidden = true;
    $('board').classList.remove('lat1'); save(); build(); render();
    say(G.done ? '' : 'Chạm ô rồi chọn số. Giữ lâu một số để cầm nó và điền liên tiếp.');
  }
  function busy(fn) { $('veilT').textContent = 'Đang lát gạch…'; $('bResume').hidden = true; $('veil').hidden = false; setTimeout(fn, 30); }
  function daily(day, lv) {
    var id = day + '/' + lv; if (saves[id]) return open(saves[id]);
    busy(function () { open(newG(id, D.make(lv, +day.replace(/-/g, '') * 10 + lv), lv, { day: day, art: artOf(day, lv) })); });
  }
  function extra(lv) { busy(function () { open(newG('x' + Date.now(), D.make(lv), lv, { art: '../gameart/' + ART[Math.random() * ART.length | 0] + '.webp' })); }); }
  /* luyện: đưa đề tới đúng chỗ mà kỹ thuật cần học là nước kế tiếp */
  function advancedState(kind) {
    var end = Date.now() + 6000;
    while (Date.now() < end) {
      var r = D.make(3, Math.random() * 1e9 | 0), g = r.puzzle.slice(), cd = D.cands(g);
      for (var k = 0; k < 200; k++) {
        var s = D.step(g, cd, 2);
        if (!s) { if (D.adv(g, cd, kind)) return { r: r, g: g, cd: cd }; s = D.adv(g, cd); if (!s) break; }
        if (s.elim) s.elim.forEach(function (e) { cd[e[0]] &= ~e[1]; });
        else { g[s.cell] = s.val; cd[s.cell] = 0; D.PEERS[s.cell].forEach(function (p) { cd[p] &= ~D.BIT[s.val]; }); }
      }
    }
    return null;
  }
  function findState(kind) {
    if (/^(hpair|triple|xwing|ywing)$/.test(kind)) return advancedState(kind);
    var want = kind === 'naked' || kind === 'hidden' ? 1 : 2;
    for (var t = 0; t < 40; t++) {
      var r = D.make(want, 500 + t * 13 + Math.random() * 1e6 | 0), g = r.puzzle.slice(), cd = D.cands(g);
      for (var k = 0; k < 120; k++) {
        var s = D.step(g, cd, 2); if (!s) break;
        if (kind === 'hidden') { var h = hiddenStep(g, cd); if (h && D.pc(cd[h.cell]) > 1) return { r: r, g: g, cd: cd }; }
        else if (s.k === kind || (kind === 'point' && s.k === 'claim')) return { r: r, g: g, cd: cd };
        if (s.elim) s.elim.forEach(function (e) { cd[e[0]] &= ~e[1]; });
        else { g[s.cell] = s.val; cd[s.cell] = 0; D.PEERS[s.cell].forEach(function (p) { cd[p] &= ~D.BIT[s.val]; }); }
      }
    }
    return null;
  }
  function hiddenStep(g, cd) {
    for (var u = 0; u < D.UNITS.length; u++) for (var v = 1; v <= 9; v++) { var c = D.UNITS[u].c; if (c.some(function (x) { return g[x] === v; })) continue; var w = c.filter(function (x) { return !g[x] && (cd[x] & D.BIT[v]); }); if (w.length === 1) return { cell: w[0], val: v, unit: u }; }
    return null;
  }
  var TECH = [['naked', 'Ô chỉ còn một số', 'Tìm ô mà hàng, cột và khối đã chiếm hết 8 số.'], ['hidden', 'Số chỉ còn một ô', 'Trong một hàng, cột hoặc khối, có số chỉ đặt được ở một chỗ.'], ['pair', 'Cặp đôi', 'Hai ô cùng hàng/cột/khối chỉ còn đúng hai số giống nhau.'], ['point', 'Khoá hướng', 'Một số trong khối chỉ nằm trên một hàng hoặc cột.'], ['hpair', 'Cặp ẩn', 'Hai số chỉ vào được đúng hai ô, dù hai ô đó còn nhiều số khác.'], ['triple', 'Bộ ba', 'Ba ô chỉ gồm ba số giống nhau.'], ['xwing', 'X-Wing', 'Một số tạo thành hình chữ nhật trên hai hàng hoặc hai cột.'], ['ywing', 'Y-Wing', 'Một ô trục và hai ô cánh, mỗi ô hai số.']];
  function practice(kind) {
    busy(function () {
      var f = findState(kind); if (!f) { $('veil').hidden = true; return say('Chưa tạo được thế này, bấm thử lại.'); }
      var g = newG('l' + Date.now(), { puzzle: f.r.puzzle, solution: f.r.solution }, f.r.lv, { practice: kind, art: '../gameart/logo.webp' });
      g.v = f.g; for (var i = 0; i < 81; i++) g.n[i] = f.g[i] ? 0 : f.cd[i];
      open(g); say('Thế luyện tập: ' + TECH.filter(function (t) { return t[0] === kind; })[0][2] + ' Bí thì bấm Gợi ý.');
    });
  }

  /* ---- vẽ ---- */
  var cells = [];
  function build() {
    var b = $('board'); b.innerHTML = ''; cells = [];
    for (var bx = 0; bx < 9; bx++) {
      var k = document.createElement('div'); k.className = 'khoi'; k.setAttribute('role', 'presentation'); b.appendChild(k);
      for (var j = 0; j < 9; j++) {
        var i = ((bx / 3 | 0) * 3 + (j / 3 | 0)) * 9 + (bx % 3) * 3 + j % 3, o = document.createElement('button');
        o.type = 'button'; o.dataset.i = i; o.setAttribute('role', 'gridcell');
        o.innerHTML = '<span class="lat"><span class="m"></span><span class="s"></span></span>';
        var s = o.querySelector('.s'); s.style.backgroundImage = 'url("' + G.art + '")'; s.style.backgroundPosition = (i % 9) * 12.5 + '% ' + (i / 9 | 0) * 12.5 + '%';
        o.querySelector('.lat').style.transitionDelay = ((i % 9) + (i / 9 | 0)) * 45 + 'ms';
        k.appendChild(o); cells[i] = o;
      }
    }
  }
  var ac;
  function tone(f, d, t) { if (!set.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); var o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + (t || 0); o.frequency.value = f; g.gain.setValueAtTime(.08, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + d); } catch (e) { } }
  function conflict(i) { var v = G.v[i]; return !!v && D.PEERS[i].some(function (p) { return G.v[p] === v; }); }
  function render() {
    var sv = held || (sel >= 0 ? G.v[sel] : 0), unit = hint ? D.UNITS[hint.unit] && D.UNITS[hint.unit].c : null;
    for (var i = 0; i < 81; i++) {
      var v = G.v[i], o = cells[i], c = 'o';
      if (v && !G.p[i]) c += ' nguoi';
      if (set.hl && !G.done) { if (sel >= 0 && D.PEERS[sel].indexOf(i) >= 0) c += ' quanh'; if (sv && v === sv) c += ' cung'; }
      if (unit && unit.indexOf(i) >= 0) c += ' vung';
      if (set.err && v && !G.p[i] && (v !== G.s[i] || conflict(i))) c += ' sai';
      if (i === sel && !G.done) c += ' chon';
      o.className = c;
      var h = v ? '' + v : '';
      if (!v && G.n[i]) { h = '<span class="nho">'; for (var k = 1; k <= 9; k++) h += '<i>' + (G.n[i] & D.BIT[k] ? k : '') + '</i>'; h += '</span>'; }
      o.querySelector('.m').innerHTML = h;
      o.setAttribute('aria-label', 'Hàng ' + (D.ROW[i] + 1) + ' cột ' + (D.COL[i] + 1) + (v ? ', số ' + v : ', trống'));
    }
    var cnt = new Array(10).fill(0); G.v.forEach(function (x) { cnt[x]++; });
    for (var d = 1; d <= 9; d++) { var b = $('pad').children[d - 1]; b.querySelector('small').textContent = Math.max(0, 9 - cnt[d]) || '✓'; b.classList.toggle('cam', held === d); b.setAttribute('aria-pressed', held === d); }
    $('board').classList.toggle('lat1', G.done && !showNum);
    $('clock').textContent = fmt(G.t);
    $('title').textContent = G.practice ? 'Luyện kỹ thuật' : G.day ? (G.day === today() ? 'Đề hôm nay ' : 'Đề ngày ') + short(G.day) : 'Đề thêm, mức ' + LV[G.lv];
    var day = G.day || today();
    Array.prototype.forEach.call($('levels').children, function (b, l) { b.setAttribute('aria-pressed', !!G.day && G.lv === l); b.classList.toggle('xong', !!(wall[day] || {})[l]); });
    $('tNote').setAttribute('aria-pressed', note); $('tUndo').disabled = G.done || !G.hist.length; $('tRedo').disabled = G.done || !G.redo.length; $('tErase').disabled = $('tHint').disabled = G.done;
    $('done').hidden = !G.done; $('pad').hidden = G.done; document.querySelector('.tools').hidden = G.done;
    $('rFlip').textContent = showNum ? 'Xem tranh' : 'Xem lại số';
    if (G.done) {
      $('rTitle').textContent = 'Lát xong bức tranh!'; $('rText').textContent = 'Mức ' + LV[G.lv] + ', ' + fmt(G.t) + (G.hints ? ', dùng ' + G.hints + ' gợi ý' : ', không cần gợi ý') + '.';
      var nx = nextLevel(); $('rNext').textContent = nx >= 0 ? 'Đề ' + LV[nx] + (day === today() ? ' hôm nay' : ' ngày ' + short(day)) : 'Thêm một đề';
    }
  }
  function nextLevel() { var day = G.day || today(); for (var l = 0; l < 3; l++) if (!(wall[day] || {})[l]) return l; return -1; }
  function say(t) { $('say').textContent = t; }

  /* ---- thao tác ---- */
  function snap() { return { v: G.v.slice(), n: G.n.slice() }; }
  function push() { G.hist.push(snap()); if (G.hist.length > 150) G.hist.shift(); G.redo = []; }
  function put(i, d) {
    if (!G || G.done || paused || G.p[i]) return; hint = null;
    if (note && d) { if (G.v[i]) return; push(); G.n[i] ^= D.BIT[d]; save(); return render(); }
    if (G.v[i] === d) d = 0;
    if (!d && !G.v[i] && !G.n[i]) return;
    push(); G.v[i] = d; G.n[i] = 0;
    if (d) { if (set.auto) D.PEERS[i].forEach(function (p) { G.n[p] &= ~D.BIT[d]; }); if (d !== G.s[i]) { G.mis++; say(set.err ? 'Số ' + d + ' chưa đúng ở ô này.' : ''); } else say(''); }
    save(); render(); if (d) tone(d === G.s[i] || !set.err ? 520 + d * 40 : 170, .08); check();
  }
  function check() {
    for (var i = 0; i < 81; i++) if (G.v[i] !== G.s[i]) return;
    G.done = true; held = 0; sel = -1;
    if (!G.practice) {
      var s = stats[G.lv]; s.n++; s.sum += G.t; s.timed++; if (!G.hints) { s.clean++; if (!s.best || G.t < s.best) s.best = G.t; } ls('sd2.stats', stats);
      if (G.day) { (wall[G.day] = wall[G.day] || {})[G.lv] = { t: G.t, h: G.hints, late: G.day !== today() }; ls('sd2.wall', wall); }
    }
    say(''); save(); render(); [523, 659, 784, 1047].forEach(function (f, n) { tone(f, .3, n * .12); });
    if (!G.practice && G.day) drawWall();
  }
  function undo(from, to) { if (!G || G.done || !from.length) return; to.push(snap()); var h = from.pop(); G.v = h.v; G.n = h.n; hint = null; save(); render(); }
  function nameCell(i) { return 'hàng ' + (D.ROW[i] + 1) + ' cột ' + (D.COL[i] + 1); }
  function nameUnit(u) { return D.UNITS[u].t + ' ' + D.UNITS[u].n; }
  /* gợi ý 3 nấc: nhìn ở đâu → vì sao → điền */
  function doHint() {
    if (!G || G.done || paused) return;
    for (var i = 0; i < 81; i++) if (G.v[i] && G.v[i] !== G.s[i]) { sel = i; hint = null; render(); return say('Ô ' + nameCell(i) + ' đang sai, sửa ô này trước nhé.'); }
    if (hint && hint.stage === 1) { hint.stage = 2; G.hints++; sel = hint.cell; save(); render(); return say(hint.why + ' Bấm Gợi ý lần nữa để làm giúp.'); }
    if (hint && hint.stage === 2) {
      var h = hint; hint = null;
      if (h.elim) { push(); var cd = D.cands(G.v); for (var k = 0; k < 81; k++) if (!G.v[k] && !G.n[k]) G.n[k] = cd[k]; h.elim.forEach(function (e) { G.n[e[0]] &= ~e[1]; }); save(); render(); return say('Đã gạch bớt các số bị loại trong ghi chú.'); }
      var n0 = note; note = false; G.v[h.cell] = 0; sel = h.cell; put(h.cell, h.val); note = n0; return;
    }
    var g = G.v.slice(), c = D.cands(g);
    for (i = 0; i < 81; i++) if (!g[i] && G.n[i] && (G.n[i] & D.BIT[G.s[i]])) c[i] &= G.n[i]; /* tin phần đã gạch đúng trong ghi chú */
    var s = D.step(g, c, 2), x = null;
    if (!s) { var av = D.adv(g, c); if (av) x = { cell: av.cells[0], elim: av.elim, unit: av.unit, why: av.why }; }
    if (s && s.k === 'naked') { var u = D.UNITS.map(function (q, n) { return n; }).filter(function (n) { return n % 3 === 2 && D.UNITS[n].c.indexOf(s.cell) >= 0; })[0]; x = { cell: s.cell, val: s.val, unit: u, why: 'Ô ' + nameCell(s.cell) + ' chỉ còn số ' + s.val + ': tám số kia đã có trong hàng, cột hoặc khối của nó.' }; }
    else if (s && s.k === 'hidden') x = { cell: s.cell, val: s.val, unit: s.unit, why: 'Trong ' + nameUnit(s.unit) + ', số ' + s.val + ' chỉ đặt được vào ô ' + nameCell(s.cell) + '.' };
    else if (s && s.k === 'pair') { var m = D.bits(s.elim[0][1]); x = { cell: s.cells[0], elim: s.elim, unit: s.unit, why: 'Cặp đôi ' + m.join(' và ') + ' nằm ở ô ' + nameCell(s.cells[0]) + ' và ' + nameCell(s.cells[1]) + ', nên các ô khác trong ' + nameUnit(s.unit) + ' không thể là hai số này.' }; }
    else if (s) x = { cell: s.cells[0], elim: s.elim, unit: s.unit, why: 'Trong ' + nameUnit(s.unit) + ', số ' + s.val + ' bị khoá trên một đường, nên bị loại khỏi các ô ngoài vùng giao nhau.' };
    else if (!x) { var best = -1, bc = 10; for (i = 0; i < 81; i++) if (!g[i] && D.pc(c[i]) < bc) { bc = D.pc(c[i]); best = i; } if (best < 0) return; x = { cell: best, val: G.s[best], unit: D.ROW[best] * 3, why: 'Chỗ này cần kỹ thuật cao. Ô ' + nameCell(best) + ' là ' + G.s[best] + '.' }; }
    x.stage = 1; hint = x; sel = -1; render(); say('Hãy nhìn vào ' + nameUnit(x.unit) + ' đang được tô. Bấm Gợi ý lần nữa để biết vì sao.');
  }
  function tapCell(i) { if (paused) return; if (!G.done) { sel = i; hint = null; if (held) { if (!G.p[i]) return put(i, held); } render(); } }
  $('board').addEventListener('click', function (e) { var o = e.target.closest('.o'); if (o) tapCell(+o.dataset.i); });
  var holdT = 0, wasHold = false;
  for (var d = 1; d <= 9; d++) (function (d) {
    var b = document.createElement('button'); b.type = 'button'; b.dataset.n = d; b.innerHTML = d + '<small></small>';
    b.onpointerdown = function () { wasHold = false; clearTimeout(holdT); holdT = setTimeout(function () { wasHold = true; held = held === d ? 0 : d; sel = -1; say(held ? 'Đang cầm số ' + d + ': chạm các ô cần điền. Chạm lại số để bỏ.' : ''); render(); }, 420); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = function () { clearTimeout(holdT); };
    b.oncontextmenu = function (e) { e.preventDefault(); };
    b.onclick = function () {
      if (wasHold) { wasHold = false; return; }
      if (held) { held = held === d ? 0 : d; say(held ? 'Đang cầm số ' + d + '.' : ''); return render(); }
      if (sel < 0) return say('Chọn một ô trước, hoặc giữ lâu số này để cầm nó.');
      put(sel, d);
    };
    $('pad').appendChild(b);
  })(d);
  $('tUndo').onclick = function () { undo(G.hist, G.redo); }; $('tRedo').onclick = function () { undo(G.redo, G.hist); };
  $('tErase').onclick = function () { if (sel >= 0) put(sel, 0); };
  $('tNote').onclick = function () { note = !note; say(note ? 'Đang ghi chú: số bấm vào sẽ viết nhỏ.' : ''); render(); };
  $('tHint').onclick = doHint;
  function pause(on) { if (!G || G.done) return; paused = on; $('veilT').textContent = 'Đang tạm dừng'; $('bResume').hidden = false; $('veil').hidden = !on; if (on) $('bResume').focus(); }
  $('timer').onclick = function () { pause(!paused); }; $('bResume').onclick = function () { pause(false); };
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (G) save(); pause(true); } });
  tick = setInterval(function () { if (!G || G.done || paused || document.hidden || $('dlg').open || !$('veil').hidden) return; G.t++; $('clock').textContent = fmt(G.t); if (G.t % 5 === 0) save(); }, 1000);
  $('rFlip').onclick = function () { showNum = !showNum; render(); };
  $('rNext').onclick = function () { var n = nextLevel(); if (n >= 0) daily(G.day || today(), n); else extra(G.lv); };
  $('rShare').onclick = function () {
    var t = 'Sudoku gạch men ' + (G.day ? 'ngày ' + short(G.day) : 'đề thêm') + ', mức ' + LV[G.lv] + ': ' + fmt(G.t) + (G.hints ? ', ' + G.hints + ' gợi ý' : ', không gợi ý') + '. Bạn làm được không? ' + location.href.split('#')[0];
    function fail() { say(t); }
    var pic = new Image(); pic.onload = function () {
      var c = document.createElement('canvas'); c.width = c.height = 900; var x = c.getContext('2d'); x.fillStyle = '#0f2f63'; x.fillRect(0, 0, 900, 900);
      for (var i = 0; i < 81; i++) { var cx = i % 9, cy = i / 9 | 0, px = 18 + cx * 96 + (cx / 3 | 0) * 6, py = 18 + cy * 96 + (cy / 3 | 0) * 6; if (G.p[i]) x.drawImage(pic, cx * pic.width / 9, cy * pic.height / 9, pic.width / 9, pic.height / 9, px, py, 90, 90); else { x.fillStyle = '#fdfdfa'; x.fillRect(px, py, 90, 90); x.fillStyle = '#1b4a8f'; x.font = '700 48px Georgia'; x.textAlign = 'center'; x.fillText('?', px + 45, py + 62); } }
      c.toBlob(function (bl) { var f = bl && window.File && new File([bl], 'sudoku.png', { type: 'image/png' }); if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: t }).catch(function () { }); else if (bl) { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'sudoku.png'; a.click(); if (navigator.clipboard) navigator.clipboard.writeText(t).catch(function () { }); say('Đã lưu ảnh đố và chép lời nhắn.'); } else fail(); });
    }; pic.onerror = fail; pic.src = G.art;
  };
  document.addEventListener('keydown', function (e) {
    if (!G || $('dlg').open || e.metaKey) return; var k = e.key;
    if (e.ctrlKey && k !== 'z' && k !== 'y') return;
    var mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[k];
    if (mv) { e.preventDefault(); var j = sel < 0 ? 40 : sel + mv; if (j >= 0 && j < 81 && (Math.abs(mv) === 9 || D.ROW[j] === D.ROW[sel < 0 ? j : sel])) { sel = j; render(); cells[j].focus(); } }
    else if (/^[1-9]$/.test(k)) { if (sel >= 0) put(sel, +k); }
    else if (k === '0' || k === 'Delete' || k === 'Backspace') { if (sel >= 0) put(sel, 0); }
    else if (k === 'n' || k === 'N') $('tNote').click(); else if (k === 'h' || k === 'H') doHint(); else if (k === 'p' || k === 'P') pause(!paused);
    else if (k === 'z' || k === 'Z') $('tUndo').click(); else if (k === 'y' || k === 'Y') $('tRedo').click();
  });

  /* ---- hộp thoại ---- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function dialog(title) { $('dT').textContent = title; $('dB').innerHTML = ''; if (!$('dlg').open) $('dlg').showModal(); return $('dB'); }
  function close() { $('dlg').close(); }
  $('dX').onclick = close;
  function streak() { var n = 0, d = new Date(); if (!wall[key(d)]) d.setDate(d.getDate() - 1); while (wall[key(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
  var wallAt = null;
  function drawWall(y, m) {
    var now = new Date(); if (y != null) wallAt = [y, m]; if (!wallAt) wallAt = [now.getFullYear(), now.getMonth()]; y = wallAt[0]; m = wallAt[1];
    var b = $('wall'); b.innerHTML = ''; var g = el('div', 'lich'); b.appendChild(el('h2', '', 'Tường tranh tháng ' + (m + 1) + '/' + y));
    ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].forEach(function (x) { g.appendChild(el('b', '', x)); });
    for (var i = 0; i < new Date(y, m, 1).getDay(); i++) g.appendChild(el('span'));
    var days = new Date(y, m + 1, 0).getDate();
    for (var d = 1; d <= days; d++) (function (d) {
      var k = key(new Date(y, m, d)), w = wall[k] || {}, lv = Object.keys(w), c = btn('ngay', d, function () { showDay(k); });
      if (lv.length) { c.className += ' co' + (lv.length > 1 ? ' c' + lv.length : ''); c.style.backgroundImage = 'url("' + artOf(k, +lv[0]) + '")'; }
      if (k === today()) c.className += ' nay';
      c.disabled = k > today(); c.setAttribute('aria-label', 'Ngày ' + d + ', đã giải ' + lv.length + ' đề');
      g.appendChild(c);
    })(d);
    b.appendChild(g);
    var nav = el('div', 'row'); nav.appendChild(btn('line', 'Tháng trước', function () { var p = new Date(y, m - 1, 1); drawWall(p.getFullYear(), p.getMonth()); }));
    var nx = btn('line', 'Tháng sau', function () { var p = new Date(y, m + 1, 1); drawWall(p.getFullYear(), p.getMonth()); }); nx.disabled = y === now.getFullYear() && m === now.getMonth(); nav.appendChild(nx); b.appendChild(nav);
    b.appendChild(el('p', '', 'Giải 1 đề: treo tranh. 2 đề: viền vàng nhạt. Đủ 3 đề: khung vàng. Chuỗi ngày liên tiếp: ' + streak() + '.'));
  }
  function showDay(k) {
    var b = dialog('Ngày ' + short(k)), w = wall[k] || {};
    [0, 1, 2].forEach(function (l) { b.appendChild(btn('line', LV[l] + (w[l] ? ': đã giải ' + fmt(w[l].t) : ''), function () { close(); daily(k, l); window.scrollTo(0, 0); })); });
    
  }
  $('bWall').onclick = function () { wallAt = null; drawWall(); $('wall').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $('bStats').onclick = function () {
    var b = dialog('Kỷ lục của bạn'), t = el('table');
    t.innerHTML = '<tr><th>Mức</th><th>Đã giải</th><th>Nhanh nhất</th><th>Trung bình</th><th>Tự giải</th></tr>' + LV.map(function (n, l) { var s = stats[l]; return '<tr><td>' + n + '</td><td>' + (s.n | 0) + '</td><td>' + (s.best ? fmt(s.best) : '—') + '</td><td>' + (s.timed ? fmt(Math.round(s.sum / s.timed)) : '—') + '</td><td>' + (s.clean | 0) + '</td></tr>'; }).join('');
    b.appendChild(t); b.appendChild(el('p', '', 'Chuỗi ngày liên tiếp: ' + streak() + '. "Tự giải" là số đề không dùng gợi ý. Kỷ lục lưu trên máy này.'));
  };
  $('bHow').onclick = function () {
    var b = dialog('Cách chơi');
    ['Điền số 1 đến 9 sao cho mỗi hàng, mỗi cột và mỗi khối 3×3 đều đủ 9 số, không lặp. Không cần đoán.',
      'Gạch trắng là đề cho sẵn, gạch xanh là số bạn điền. Giải xong, 81 viên gạch lật ra một bức tranh.',
      'Chạm ô rồi chạm số. Hoặc giữ lâu một số để cầm nó, rồi chạm vào mọi ô cần điền.',
      'Bật Ghi chú để viết nhỏ các số có thể. Bấm Gợi ý: lần đầu chỉ chỗ nhìn, lần hai giải thích, lần ba làm giúp.',
      'Bàn phím: mũi tên để đi, 1–9 điền, 0 xoá, N ghi chú, H gợi ý, P tạm dừng, Z lùi, Y tới.'].forEach(function (x) { b.appendChild(el('p', '', x)); });
    b.insertBefore(btn('go', 'Học bằng cách làm thử', function () { lesson(0); }), b.firstChild);
  };
  /* bài học cho người mới: mỗi bước một câu hỏi trên khối 3×3 hoặc một hàng */
  var LESSON = [
    ['Một hàng phải đủ 1 đến 9, không lặp. Ô trống là số nào?', [5, 3, 9, 1, 0, 7, 2, 8, 4], 9, 6, [4, 6, 8], 'Đếm từ 1 đến 9, chỉ thiếu số 6.'],
    ['Khối 3×3 cũng vậy. Ô trống là số nào?', [8, 1, 6, 3, 0, 7, 4, 9, 2], 3, 5, [1, 5, 9], 'Khối này thiếu đúng số 5.'],
    ['Khối còn hai ô trống, thiếu 2 và 7. Cột của ô vàng đã có số 2. Ô vàng là mấy?', [4, 9, 1, 0, 5, 8, 3, 6, -1], 3, 7, [2, 7], 'Cột đã có 2 rồi, nên ô vàng chỉ còn 7. Đây là cách loại trừ.']
  ];
  function lesson(n) {
    var L = LESSON[n], b = dialog('Bài ' + (n + 1) + '/' + LESSON.length), g = el('div', 'mini'); b.appendChild(el('p', '', L[0])); g.style.gridTemplateColumns = 'repeat(' + L[2] + ',1fr)'; g.style.maxWidth = L[2] * 40 + 'px';
    var hole; L[1].forEach(function (v) { var c = el('span', v === 0 ? 'ho' : '', v > 0 ? v : ''); if (v === 0) hole = c; g.appendChild(c); }); b.appendChild(g);
    var picks = el('div', 'row'), fb = el('p', ''); fb.setAttribute('aria-live', 'polite');
    L[4].forEach(function (d) { picks.appendChild(btn('line', d, function () { if (d !== L[3]) { fb.textContent = 'Chưa đúng, thử số khác nhé.'; return; } hole.textContent = d; fb.textContent = 'Đúng rồi. ' + L[5]; picks.remove(); b.appendChild(btn('go', n + 1 < LESSON.length ? 'Bài tiếp' : 'Vào chơi', function () { if (n + 1 < LESSON.length) lesson(n + 1); else close(); })); })); });
    b.appendChild(picks); b.appendChild(fb);
  }
  $('bSet').onclick = function () {
    var b = dialog('Cài đặt');
    [['err', 'Báo số sai ngay'], ['hl', 'Tô hàng, cột, khối và số giống'], ['auto', 'Tự xoá ghi chú khi điền số'], ['snd', 'Âm thanh'], ['clock', 'Hiện đồng hồ'], ['dem', 'Nền tối']].forEach(function (o) {
      var l = el('label', 'ct', o[1]), c = el('input'); c.type = 'checkbox'; c.checked = set[o[0]]; c.id = 's_' + o[0]; c.onchange = function () { set[o[0]] = c.checked; ls('sd2.set', set); theme(); render(); }; l.appendChild(c); b.appendChild(l);
    });
    b.appendChild(el('h3', '', 'Màu men gạch'));
    var row = el('div', 'mens'); MEN.forEach(function (x) { var o = btn('line', x[1], function () { set.men = x[0]; ls('sd2.set', set); theme(); Array.prototype.forEach.call(row.children, function (q) { q.setAttribute('aria-pressed', q === o); }); }); o.style.setProperty('--c', x[2]); o.setAttribute('aria-pressed', set.men === x[0]); row.appendChild(o); }); b.appendChild(row);
    if (!G.done) {
      b.appendChild(btn('line', 'Điền sẵn mọi ghi chú', function () { push(); var cd = D.cands(G.v); for (var i = 0; i < 81; i++) if (!G.v[i]) G.n[i] = cd[i]; save(); render(); close(); }));
      b.appendChild(btn('line', 'Chơi lại đề này từ đầu', function () { push(); G.v = G.p.slice(); G.n.fill(0); G.t = 0; hint = null; save(); render(); close(); }));
    }
  };
  $('bExtra').onclick = function () { var b = dialog('Đề thêm'); b.appendChild(el('p', '', 'Đề mới tạo ngay, tính vào kỷ lục nhưng không treo lên tường.')); LV.forEach(function (n, l) { b.appendChild(btn('line', n, function () { close(); extra(l); })); }); };
  $('bPractice').onclick = function () { var b = dialog('Luyện kỹ thuật'); TECH.forEach(function (t) { b.appendChild(btn('line', t[1], function () { close(); practice(t[0]); })); b.appendChild(el('p', '', t[2])); }); };
  ['Dễ', 'Vừa', 'Khó'].forEach(function (n, l) { $('levels').appendChild(btn('', n, function () { daily(G && G.day ? G.day : today(), l); })); });
  var MEN = [['lam', 'Lam', '#1b4a8f'], ['ngoc', 'Ngọc', '#0f6a4c'], ['nau', 'Đất nung', '#9a4a22'], ['tim', 'Tím', '#5b3a8c'], ['hong', 'Hồng', '#a8325f']];
  function theme() { MEN.forEach(function (x) { document.body.classList.toggle('men-' + x[0], set.men === x[0]); }); $('timer').style.visibility = set.clock ? '' : 'hidden'; document.body.classList.toggle('dem', !!set.dem); var m = document.querySelector('meta[name=theme-color]'); m.content = set.dem ? '#0e1626' : '#e9eef3'; }
  theme(); drawWall();
  var cur = lg('sd2.cur', null), g = cur && saves[cur];
  if (g && (!g.done || g.day === today())) open(g); else daily(today(), 0);
  window.__sd = { get G() { return G; }, D: D, today: today, daily: daily, practice: practice };
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load', function () { navigator.serviceWorker.register('../sw.js').catch(function () { }); });
})();
