(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, RX = window.RX, Z = window.PZ, S = Z.S, P = Z.P;
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var mv = Z.mv;
  var COLNAMES = Z.colnames;

  /* ---------- 3D + bộ phát ---------- */
  var view = new window.RView($('view'), P, Z.view);
  var focusOn = lsGet('rbx.focus', true);
  var pl = { start: P.solved, toks: [], i: 0, running: false, tm: 0, mask: null, onEnd: null, bounds: null };
  function same(a, b) { return RX.sameState(a, b); }
  function stateAfter(s, toks) { toks.forEach(function (t) { s = RX.apply(s, mv(t)); }); return s; }
  // mặt nạ theo danh tính ô (đi theo mảnh khi chúng di chuyển): 'diff' = mảnh nào bị dời chỗ bởi công thức; 'top' = mảnh thuộc tầng trên lúc bắt đầu
  function maskFor(kind, start, toks) {
    var m = new Array(P.n), i, pcs = {}, mvs = toks.map(function (t) { return mv(t); });
    if (kind === 'top') { for (i = 0; i < P.n; i++) if (P.st[i].c[1] > 0) pcs[P.st[i].piece] = 1; }
    else {
      for (i = 0; i < P.n; i++) { var pos = i; mvs.forEach(function (x) { pos = x.perm[pos]; }); if (pos !== i) pcs[P.st[i].piece] = 1; }
    }
    for (i = 0; i < P.n; i++) m[i] = !!pcs[P.st[i].piece];
    return m;
  }
  function applyMask() { view.setMask(focusOn && pl.mask ? pl.mask : null); $('vFocus').setAttribute('aria-pressed', focusOn && pl.mask ? 'true' : 'false'); }
  function renderTokens() {
    var h = '';
    pl.toks.forEach(function (t, k) { if (pl.bounds && pl.bounds.indexOf(k) >= 0 && k) h += '<span style="flex-basis:100%;height:0"></span>'; h += '<span class="tk ' + (k < pl.i ? 'done' : k === pl.i ? 'now' : '') + '">' + esc(t) + '</span>'; });
    $('algTokens').innerHTML = pl.toks.length ? h : '<span class="muted small">Chọn một mục bên phải để xem trên khối 3D.</span>';
    $('bBack').disabled = pl.i <= 0; $('bNext').disabled = pl.i >= pl.toks.length; $('bReset').disabled = pl.i <= 0;
    $('bPlay').textContent = pl.running ? 'Đang chạy' : (pl.i > 0 && pl.i < pl.toks.length ? 'Tiếp tục' : 'Chạy'); $('bPlay').disabled = !!pl.running; $('bStop').disabled = !pl.running;
  }
  function load(start, toks, opt) {
    opt = opt || {}; stop(); view.flush(); pl.start = start; pl.toks = toks; pl.i = 0; pl.bounds = opt.bounds || null;
    pl.mask = opt.focus === false ? null : maskFor(opt.focus || 'diff', start, toks); if (pl.mask && !pl.mask.some(Boolean)) pl.mask = null; pl.onEnd = opt.onEnd || null;
    view.setState(start); applyMask(); renderTokens(); $('caseNote').textContent = opt.note || '';
  }
  function stepFwd() { if (pl.i >= pl.toks.length || view.busy()) return false; var t = pl.toks[pl.i]; pl.i++; view.play(mv(t), function () { }); renderTokens(); return true; }
  function stepBack() { if (pl.i <= 0 || view.busy()) return false; pl.i--; var t = pl.toks[pl.i]; view.play(mv(RX.invertTok(t))); renderTokens(); return true; }
  function reset() { stop(); view.flush(); pl.i = 0; view.setState(pl.start); renderTokens(); }
  function stop() { pl.running = false; clearTimeout(pl.tm); if ($('bPlay')) { $('bPlay').textContent = 'Chạy'; $('bPlay').disabled = false; } if ($('bStop')) $('bStop').disabled = true; }
  function runLoop() {
    if (!pl.running) return;
    if (view.busy()) { pl.tm = setTimeout(runLoop, 40); return; }
    if (pl.i >= pl.toks.length) {
      if ($('optLoop').checked && pl.toks.length) { pl.tm = setTimeout(function () { if (!pl.running) return; view.setState(pl.start); pl.i = 0; renderTokens(); runLoop(); }, 900); return; }
      stop(); renderTokens(); return;
    }
    stepFwd(); pl.tm = setTimeout(runLoop, 60);
  }
  $('bNext').onclick = function () { stop(); stepFwd(); };
  $('bBack').onclick = function () { stop(); stepBack(); };
  $('bReset').onclick = reset;
  $('bStop').onclick = function () { stop(); renderTokens(); };
  $('bPlay').onclick = function () { if (pl.running) return; if (pl.i >= pl.toks.length) reset(); pl.running = true; renderTokens(); runLoop(); };
  $('speed').oninput = function () { view.speed = +$('speed').value; $('speedV').textContent = String(view.speed).replace('.', ',') + '×'; lsSet('rbx.speed', view.speed); };
  var sp0 = lsGet('rbx.speed', 1.5); $('speed').value = sp0; view.speed = sp0; $('speedV').textContent = String(sp0).replace('.', ',') + '×';
  if (Z.mirror) { view.setMirror(lsGet('rbx.mirror', true)); var mbtn = document.createElement('button'); mbtn.className = 'btn'; mbtn.style.cssText = 'position:absolute;left:10px;top:10px'; mbtn.textContent = 'Chế độ gương'; mbtn.setAttribute('aria-pressed', String(!!view.mirror)); mbtn.onclick = function () { view.setMirror(!view.mirror); lsSet('rbx.mirror', view.mirror); mbtn.setAttribute('aria-pressed', String(!!view.mirror)); }; $('vFocus').parentNode.parentNode.appendChild(mbtn); }
  $('vFocus').onclick = function () { focusOn = !focusOn; lsSet('rbx.focus', focusOn); applyMask(); };

  /* ---------- chọn loại ---------- */
  var PZL = [['3x3', '3×3'], ['2x2', '2×2'], ['4x4', '4×4'], ['5x5', '5×5'], ['pyraminx', 'Pyraminx'], ['skewb', 'Skewb'], ['megaminx', 'Megaminx'], ['sq1', 'Square-1', 0], ['mirror', 'Mirror'], ['axis', 'Axis'], ['ivy', 'Ivy']];
  $('pz').innerHTML = PZL.map(function (p) { var on = p[2] !== 0; return on ? '<a class="chip" href="?p=' + p[0] + '" aria-pressed="' + (p[0] === Z.id) + '">' + p[1] + '</a>' : '<button class="chip" disabled title="Sắp có">' + p[1] + ' · sắp có</button>'; }).join('');

  /* ---------- Nội dung 2x2 ---------- */
  function demoBtn(label, alg, opt) { return '<button class="btn sm demo" data-demo="' + esc(JSON.stringify({ alg: alg, o: opt || {} })).replace(/"/g, '&quot;') + '">' + esc(label) + '</button>'; }
  var H = { esc: esc, demoBtn: demoBtn, RX: RX };
  var CASES = Z.cases(H), curCase = null;
  function caseHtml(sel) {
    var h = '', idx = 0;
    CASES.forEach(function (g, gi) { h += '<h3>' + esc(g.g) + '</h3>'; g.items.forEach(function (c, ci) { h += '<button class="case" data-c="' + gi + ',' + ci + '"' + (sel === gi + ',' + ci ? ' aria-pressed="true"' : ' aria-pressed="false"') + '><span><b>' + esc(c.name) + '</b><code>' + esc(c.alg.length > 24 ? c.alg.slice(0, 24).join(' ') + ' …' : c.alg.join(' ')) + '</code></span></button>'; }); });
    return h;
  }
  function selectCase(gi, ci) {
    var c = CASES[gi].items[ci], setup = c.setup ? RX.invertAlg(c.alg.join(' ')).split(' ') : [], st = stateAfter(P.solved, setup);
    curCase = gi + ',' + ci;
    load(st, c.alg, { focus: c.focus, note: c.note });
    var ps = document.querySelectorAll('#panel .case'); Array.prototype.forEach.call(ps, function (b) { b.setAttribute('aria-pressed', b.dataset.c === curCase ? 'true' : 'false'); });
  }

  var TAB = 'intro';
  function panel(html) { $('panel').innerHTML = html; }
  function tabIntro() { panel(Z.intro(H)); load(P.solved, [], { focus: false }); }
  function tabAlgs() {
    panel('<div class="box"><h2>' + esc(Z.algsTitle) + '</h2><p class="small muted">Chọn một trường hợp: khối 3D dựng đúng thế đó và chạy công thức. Ô xám là phần không liên quan (bật/tắt bằng nút "Ẩn màu thừa").</p><div id="caseList">' + caseHtml(curCase) + '</div></div>');
    $('caseList').onclick = function (e) { var b = e.target.closest('.case'); if (!b) return; var p = b.dataset.c.split(','); selectCase(+p[0], +p[1]); };
    if (!curCase) selectCase(0, 1); else { var p = curCase.split(','); selectCase(+p[0], +p[1]); }
  }
  /* ----- Giải ----- */
  var work = { state: new Uint8Array(P.n).fill(255), paint: 1, editing: true, sol: null };
  function pal() {
    return '<div class="pal" id="pal">' + Z.colors.map(function (c, i) { return '<button style="background:' + c + '" data-k="' + i + '" aria-label="' + COLNAMES[i] + '" aria-pressed="' + (work.paint === i) + '"></button>'; }).join('') + '<button data-k="255" style="background:#9aa2b6" aria-label="Xoá" aria-pressed="' + (work.paint === 255) + '">✕</button></div>';
  }
  function paintNet(st) { Array.prototype.forEach.call(document.querySelectorAll('#net .nc'), function (b) { var v = st[+b.dataset.i]; b.style.background = v === 255 ? '#9aa0aa' : Z.colors[v]; }); }
  function netHtml() {
    if (P.st.some(function (t) { return t.face > 5; })) return "";
    var by = [[], [], [], [], [], []]; P.st.forEach(function (t, i) { by[t.face].push(i); });
    var N = Math.round(Math.sqrt(by[0].length)); if (by.some(function (f) { return f.length !== N * N; }) || N < 2) return '';
    var ax = [[0, 2, 1], [0, 2, -1], [0, 1, -1], [0, 1, -1], [2, 1, -1], [2, 1, -1]];
    /* mỗi mặt: [trục cột, trục hàng, dấu hàng]; cột/hàng theo hạng toạ độ */
    var cfg = { 0: [0, 2, 1, 1], 1: [0, 2, 1, -1], 2: [0, 1, 1, -1], 3: [0, 1, -1, -1], 4: [2, 1, -1, -1], 5: [2, 1, 1, -1] };
    var pos = { 0: [N, 0], 5: [0, N], 2: [N, N], 4: [2 * N, N], 3: [3 * N, N], 1: [N, 2 * N] };
    var cells = new Array(12 * N * N).fill('');
    for (var f = 0; f < 6; f++) {
      var c = cfg[f], key = function (i, ax) { return P.st[i].c[ax]; };
      var uc = Array.from(new Set(by[f].map(function (i) { return Math.round(key(i, c[0]) * 1000); }))).sort(function (a, b) { return (a - b) * c[2]; });
      var ur = Array.from(new Set(by[f].map(function (i) { return Math.round(key(i, c[1]) * 1000); }))).sort(function (a, b) { return (a - b) * c[3]; });
      if (uc.length !== N || ur.length !== N) return '';
      by[f].forEach(function (i) { var cc = uc.indexOf(Math.round(key(i, c[0]) * 1000)), rr = ur.indexOf(Math.round(key(i, c[1]) * 1000)); cells[(pos[f][1] + rr) * 4 * N + pos[f][0] + cc] = i; });
    }
    return '<div class="netw" id="net" style="grid-template-columns:repeat(' + 4 * N + ',1fr)">' + cells.map(function (v) { return v === '' ? '<span class="sp"></span>' : '<button type="button" class="nc" data-i="' + v + '" aria-label="ô ' + v + '"></button>'; }).join('') + '</div>';
  }
  function tabSolve() {
    panel('<div class="box stack"><h2>Giải khối của bạn</h2>' +
      '<p class="small muted">' + Z.solveHelp + '</p>' +
      '<div class="seg2" id="pmode"><button type="button" data-m="1" aria-pressed="true">🖌 Tô màu (kéo để quét)</button><button type="button" data-m="0" aria-pressed="false">↻ Xoay khối</button></div>' +
      pal() + '<div class="cnts" id="cnts"></div>' + netHtml() +
      '<div class="row"><button class="btn" id="sScr">Xáo trộn ngẫu nhiên</button><button class="btn" id="sClr">Xoá trắng</button><button class="btn" id="sSolved">Khối đã giải</button></div>' +
      '<div class="row"><button class="btn primary" id="sGo">Giải từng bước</button><button class="btn" id="sOpt">Giải nhanh (ít nước)</button></div>' +
      '<div id="sMsg"></div><div id="sSteps"></div></div>');
    $('pal').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; work.paint = +b.dataset.k; Array.prototype.forEach.call($('pal').children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); };
    function setW(s) { work.state = new Uint8Array(s); work.sol = null; $('sSteps').innerHTML = ''; $('sMsg').innerHTML = ''; load(work.state, [], { focus: false }); refresh(); }
    function refresh() {
      var cnt = {}, per = Z.perColour || P.n / Z.colors.length; work.state.forEach(function (v) { cnt[v] = (cnt[v] || 0) + 1; });
      $('cnts').innerHTML = Z.colors.map(function (c, i) { var n = cnt[i] || 0; return '<span class="' + (n === per ? 'ok' : n > per ? 'bad' : '') + '"><i style="background:' + c + '"></i>' + n + '/' + per + '</span>'; }).join('') + (cnt[255] - (Z.locked ? Z.locked.reduce(function (x, y) { return x + y; }, 0) : 0) > 0 ? '<span>Chưa tô: ' + (cnt[255] - (Z.locked ? Z.locked.reduce(function (x, y) { return x + y; }, 0) : 0)) + '</span>' : '');
      paintNet(work.state);
    }
    function paintAt(i) { if (i < 0 || (Z.locked && Z.locked[i]) || work.state[i] === work.paint) return; work.state[i] = work.paint; load(work.state, [], { focus: false }); work.sol = null; $('sSteps').innerHTML = ''; refresh(); }
    function setMode(on) { view.paintOn = !!on; view.onPaint = on ? paintAt : null; Array.prototype.forEach.call($('pmode').children, function (b) { b.setAttribute('aria-pressed', (+b.dataset.m === 1) === !!on ? 'true' : 'false'); }); }
    $('pmode').onclick = function (e) { var b = e.target.closest('button'); if (b) setMode(+b.dataset.m === 1); };
    var net = $('net'), nd = false;
    if (net) {
      var nAt = function (e) { var el = document.elementFromPoint(e.clientX, e.clientY); if (el && el.dataset && el.dataset.i !== undefined && net.contains(el)) paintAt(+el.dataset.i); };
      net.addEventListener('pointerdown', function (e) { nd = true; e.preventDefault(); nAt(e); });
      net.addEventListener('pointermove', function (e) { if (nd) nAt(e); });
      window.addEventListener('pointerup', function () { nd = false; }); window.addEventListener('pointercancel', function () { nd = false; });
    }
    setMode(true);
    $('sScr').onclick = function () { var sc = S.scramble(); setW(stateAfter(P.solved, sc)); $('sMsg').innerHTML = '<p class="note">Xáo trộn: <b>' + sc.join(' ') + '</b></p>'; };
    $('sClr').onclick = function () { setW(new Uint8Array(P.n).fill(255)); };
    $('sSolved').onclick = function () { setW(P.solved); };
    $('sGo').onclick = function () { go(false); };
    $('sOpt').onclick = function () { go(true); };
    load(work.state, [], { focus: false }); refresh();
  }
  function go(optimal) {
    var msg = S.validate(work.state);
    if (msg) { $('sMsg').innerHTML = '<p class="warn">' + esc(msg) + '</p>'; return; }
    $('sMsg').innerHTML = '<p class="muted small">Đang tính…</p>';
    setTimeout(function () {
      var toks = [], bounds = [], html = '', st = work.state;
      if (optimal) {
        var o = S.solveOptimal(st); if (!o) { $('sMsg').innerHTML = '<p class="warn">Không giải được: khối có thể bị lắp sai (xoắn một góc hoặc đổi hai góc), hãy kiểm tra lại màu.</p>'; return; }
        toks = o; html = '<p><b>' + (Z.optLabel || 'Lời giải ngắn nhất') + ': ' + o.length + ' nước</b></p>';
        load(st, toks, { focus: 'diff' });
      } else {
        var r = S.solveSteps(st); if (!r || !r.solved) { $('sMsg').innerHTML = '<p class="warn">Không giải được: khối có thể bị lắp sai, hãy kiểm tra lại màu.</p>'; return; }
        r.steps.forEach(function (s) { bounds.push(toks.length); toks = toks.concat(s.toks); html += '<div class="note" style="margin:6px 0"><b>' + esc(s.title) + '</b><br>' + (s.toks.length ? esc(s.toks.join(' ')) + ' <span class="muted">(' + s.toks.length + ' nước)</span><br>' : '') + esc(s.note || '') + '</div>'; });
        html = '<p><b>Tổng ' + toks.length + ' nước</b></p>' + html; load(st, toks, { focus: false, bounds: bounds });
      }
      $('sMsg').innerHTML = html; $('sSteps').innerHTML = '<p class="muted small">Bấm <b>Tiếp</b> hoặc <b>Chạy</b> bên trái để xem khối tự xoay theo lời giải.</p>';
    }, 30);
  }
  /* ----- Luyện ----- */
  var tr = { state: P.solved, moves: 0, hist: [] };
  function tabTrain() {
    var faces = Z.pad, pad = '';
    faces.forEach(function (f) { pad += '<button class="btn" data-m="' + f + '">' + f + '</button>'; });
    faces.forEach(function (f) { pad += '<button class="btn" data-m="' + f + '\'">' + f + '\'</button>'; });
    if (Z.padSuffix.indexOf('2') >= 0) faces.forEach(function (f) { pad += '<button class="btn" data-m="' + f + '2">' + f + '2</button>'; });
    panel('<div class="box stack"><h2>Luyện tay</h2><p class="small muted">' + Z.trainHelp + '</p>' +
      '<div class="row"><button class="btn primary" id="tScr">Xáo trộn</button><button class="btn" id="tUndo">Lùi một nước</button><button class="btn" id="tHint">Gợi ý nước tiếp theo</button><button class="btn" id="tSolveAll">Xem lời giải</button></div>' +
      netHtml().replace('id="net" style="', 'id="net" style="pointer-events:none;') + '<div class="pad">' + pad + '</div><div id="tMsg" class="note">Nhấn "Xáo trộn" để bắt đầu.</div></div>');
    function status() { var T = S.target(tr.state); $('tMsg').innerHTML = same(tr.state, T) && tr.moves ? '🎉 Đã giải xong sau <b>' + tr.moves + '</b> nước!' : 'Số nước đã đi: <b>' + tr.moves + '</b>'; }
    function doMove(t, rec) { if (view.busy()) return; var m = mv(t); tr.state = RX.apply(tr.state, m); if (rec !== false) { tr.hist.push(t); tr.moves++; } view.play(m); paintNet(tr.state); status(); }
    $('tScr').onclick = function () { stop(); var sc = S.scramble(); tr.state = stateAfter(P.solved, sc); tr.moves = 0; tr.hist = []; load(tr.state, [], { focus: false }); paintNet(tr.state); $('tMsg').innerHTML = 'Xáo trộn: <b>' + sc.join(' ') + '</b>. Hãy giải khối!'; };
    $('tUndo').onclick = function () { var t = tr.hist.pop(); if (!t) return; tr.moves--; doMove(RX.invertTok(t), false); };
    if (Z.noSolve) { $('tHint').hidden = true; $('tSolveAll').hidden = true; }
    $('tHint').onclick = function () { var v = S.validate(tr.state); if (v) { $('tMsg').textContent = v; return; } var r = S.solveSteps(tr.state); if (!r) return; var s0 = r.steps.filter(function (s) { return s.toks.length; })[0]; $('tMsg').innerHTML = s0 ? '<b>' + esc(s0.title) + '</b><br>Gợi ý: ' + esc(s0.toks.slice(0, 4).join(' ')) + (s0.toks.length > 4 ? ' …' : '') + '<br>' + esc(s0.note) : 'Khối đã xong.'; };
    $('tSolveAll').onclick = function () { var v = S.validate(tr.state); if (v) { $('tMsg').textContent = v; return; } var o = S.solveOptimal(tr.state); if (!o) return; load(tr.state, o, { focus: false }); $('tMsg').innerHTML = '' + (Z.optLabel || 'Lời giải ngắn nhất') + ': <b>' + o.length + '</b> nước. Bấm Chạy để xem.'; };
    $('panel').querySelector('.pad').onclick = function (e) { var b = e.target.closest('button'); if (b) doMove(b.dataset.m); };
    load(tr.state, [], { focus: false }); paintNet(tr.state); status();
  }
  document.addEventListener('keydown', function (e) {
    if (TAB !== 'train' || e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key.toUpperCase();
    if (Z.keys.indexOf(k) < 0 || k.length !== 1) return; var b = $('panel').querySelector('[data-m="' + k + (e.shiftKey ? "'" : '') + '"]'); if (b) { b.click(); e.preventDefault(); }
  });
  /* ----- Bấm giờ ----- */
  var tm = { st: 'idle', t0: 0, raf: 0, insp: 0, scr: [] };
  function fmt(ms) { if (ms === Infinity) return 'DNF'; var s = ms / 1000; return s < 60 ? s.toFixed(2).replace('.', ',') : Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60).toFixed(2).replace('.', ','); }
  function avg(list, n) { if (list.length < n) return null; var a = list.slice(-n).map(function (x) { return x; }).sort(function (x, y) { return x - y; }); a = a.slice(1, -1); var s = 0; a.forEach(function (x) { s += x; }); return s / a.length; }
  function tabTimer() {
    var times = lsGet('rbx.times.' + Z.id, []);
    function stats() { var b = times.length ? Math.min.apply(null, times) : null; return '<table><tbody><tr><td>Số lần</td><td>' + times.length + '</td></tr><tr><td>Tốt nhất</td><td>' + (b === null ? '-' : fmt(b)) + '</td></tr><tr><td>Ao5</td><td>' + (avg(times, 5) === null ? '-' : fmt(avg(times, 5))) + '</td></tr><tr><td>Ao12</td><td>' + (avg(times, 12) === null ? '-' : fmt(avg(times, 12))) + '</td></tr></tbody></table>'; }
    function newScr() { tm.scr = S.scramble(); $('tmScr').textContent = tm.scr.join(' '); load(stateAfter(P.solved, tm.scr), [], { focus: false }); }
    panel('<div class="box stack"><h2>Bấm giờ</h2><p class="small muted">Giữ ô lớn (hoặc phím Space) cho tới khi xanh, thả ra để bắt đầu. Chạm lần nữa để dừng. Có 15 giây quan sát.</p><div class="muted small">Xáo trộn:</div><div id="tmScr" style="font-weight:800;font-family:ui-monospace,monospace"></div><div class="timer" id="tmBox">0,00</div><div class="row"><label><input type="checkbox" id="tmInsp"> Quan sát 15 giây</label><button class="btn" id="tmNew">Xáo mới</button><button class="btn" id="tmDel">Xoá lần cuối</button><button class="btn" id="tmClr">Xoá tất cả</button></div><div id="tmStats">' + stats() + '</div><div class="small muted" id="tmList"></div></div>');
    function list() { $('tmList').textContent = times.slice(-12).reverse().map(fmt).join('  ·  '); $('tmStats').innerHTML = stats(); }
    var box = $('tmBox'), holdT = 0, ready = false, inspOn = lsGet('rbx.insp', false); $('tmInsp').checked = inspOn;
    function tickRun() { box.textContent = fmt(performance.now() - tm.t0); tm.raf = requestAnimationFrame(tickRun); }
    function down() { if (tm.st === 'run') { var t = performance.now() - tm.t0; cancelAnimationFrame(tm.raf); tm.st = 'idle'; times.push(t); lsSet('rbx.times.' + Z.id, times); box.textContent = fmt(t); box.className = 'timer'; list(); newScr(); return; }
      ready = false; box.className = 'timer hold'; clearTimeout(holdT); holdT = setTimeout(function () { ready = true; box.className = 'timer ready'; }, 350); tm.pressed = true; }
    function up() { if (!tm.pressed) return; tm.pressed = false; clearTimeout(holdT);
      if (!ready) { box.className = tm.st === 'insp' ? 'timer insp' : 'timer'; return; }
      if ($('tmInsp').checked && tm.st !== 'insp' && tm.st !== 'run') { tm.st = 'insp'; var t0 = performance.now(); box.className = 'timer insp'; (function ti() { if (tm.st !== 'insp') return; var left = 15 - (performance.now() - t0) / 1000; box.textContent = Math.max(0, Math.ceil(left)); if (left <= 0) { tm.st = 'idle'; box.className = 'timer'; box.textContent = 'DNF'; return; } tm.insp = requestAnimationFrame(ti); })(); return; }
      cancelAnimationFrame(tm.insp); tm.st = 'run'; tm.t0 = performance.now(); box.className = 'timer'; tickRun(); }
    box.addEventListener('pointerdown', function (e) { e.preventDefault(); down(); }); box.addEventListener('pointerup', up);
    tm.kd = function (e) { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); down(); } }; tm.ku = function (e) { if (e.code === 'Space') { e.preventDefault(); up(); } };
    document.addEventListener('keydown', tm.kd); document.addEventListener('keyup', tm.ku);
    $('tmInsp').onchange = function () { lsSet('rbx.insp', $('tmInsp').checked); };
    $('tmNew').onclick = newScr; $('tmDel').onclick = function () { times.pop(); lsSet('rbx.times.' + Z.id, times); list(); };
    $('tmClr').onclick = function () { if (confirm('Xoá toàn bộ thời gian ' + Z.name + '?')) { times = []; lsSet('rbx.times.' + Z.id, times); list(); } };
    list(); newScr();
  }
  var TABS = { intro: tabIntro, algs: tabAlgs, solve: tabSolve, train: tabTrain, timer: tabTimer };
  var GR = { hoc: ['intro'], tra: ['algs'], giai: ['solve', 'train', 'timer'] }, lastIn = {};
  function grpOf(t) { for (var g in GR) if (GR[g].indexOf(t) >= 0) return g; return 'hoc'; }
  function visT(g) { return GR[g].filter(function (t) { return !(t === 'solve' && Z.noSolve); }); }
  function syncGroups() {
    var cur = grpOf(TAB);
    Array.prototype.forEach.call(document.querySelectorAll('#groups .grp[data-g]'), function (b) { b.setAttribute('aria-pressed', b.dataset.g === cur ? 'true' : 'false'); });
    var vs = visT(cur);
    Array.prototype.forEach.call($('tabs').children, function (b) { b.hidden = vs.indexOf(b.dataset.t) < 0; });
    $('tabs').hidden = vs.length < 2;
  }
  $('groups').onclick = function (e) { var b = e.target.closest('button[data-g]'); if (!b) return; var vs = visT(b.dataset.g); setTab(vs.indexOf(lastIn[b.dataset.g]) >= 0 ? lastIn[b.dataset.g] : vs[0]); };
  function setTab(t) {
    if (tm.kd) { document.removeEventListener('keydown', tm.kd); document.removeEventListener('keyup', tm.ku); tm.kd = null; cancelAnimationFrame(tm.raf); cancelAnimationFrame(tm.insp); tm.st = 'idle'; }
    TAB = t; view.onTap = null; view.paintOn = false; view.onPaint = null; stop(); view.flush(); lastIn[grpOf(t)] = t; syncGroups();
    Array.prototype.forEach.call($('tabs').children, function (b) { b.setAttribute('aria-selected', b.dataset.t === t ? 'true' : 'false'); });
    $('ctrls').hidden = (t === 'timer'); TABS[t]();
    try { history.replaceState(null, '', '#' + t); } catch (e) { }
  }
  $('tabs').onclick = function (e) { var b = e.target.closest('button'); if (b) setTab(b.dataset.t); };
  $('panel').addEventListener('click', function (e) {
    var d = e.target.closest('[data-demo]'); if (!d) return; var o = JSON.parse(d.dataset.demo); var toks = RX.parseAlg(o.alg);
    var setup = o.o && o.o.focus === 'top' ? RX.invertAlg(o.alg).split(' ') : [];
    load(stateAfter(P.solved, setup), toks, { focus: o.o && o.o.focus ? o.o.focus : 'diff' });
    view.flush(); $('bPlay').click();
  });
  window.__rbx = { view: view, pl: pl, setTab: setTab, P: P, S: S };
  var h = (location.hash || '').slice(1); setTab(TABS[h] ? h : 'intro');
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load', function () { navigator.serviceWorker.register('../../sw.js').catch(function () { }); });
})();
