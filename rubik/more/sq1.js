/* Square-1: bộ máy riêng (không dùng khung cắt mặt phẳng). Không có bộ giải tự động. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, T = window.THREE;
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  var CAPT = '#f6d11a', CAPB = '#f3f3ee', FACE = ['#1faa59', '#d62b3b', '#1d5fd0', '#ff7a1a']; // trước, trái, sau, phải (theo chiều kim đồng hồ nhìn từ trên)
  var NAMEF = ['xanh lá', 'đỏ', 'xanh dương', 'cam'];
  function faceOf(j) { return Math.floor(((j + 11) % 12) / 3); }
  /* ---------- trạng thái ---------- */
  function solved() {
    var top = [], bot = [], mid = [], j;
    function layer(cap) { var a = []; for (var s = 0; s < 12; s++) { var m = s % 3; a.push({ t: m === 2 ? 'E' : 'C', h: m === 1 ? 1 : 0, c: FACE[faceOf(s)], cap: cap }); } return a; }
    // slot 0,1: góc; 2: cạnh; lặp
    top = layer(CAPT); bot = layer(CAPB); for (j = 0; j < 12; j++) mid.push(FACE[faceOf(j)]);
    return { top: top, bot: bot, mid: mid };
  }
  function clone(s) { return { top: s.top.map(function (e) { return Object.assign({}, e); }), bot: s.bot.map(function (e) { return Object.assign({}, e); }), mid: s.mid.slice() }; }
  function shift(a, k) { var o = new Array(12); for (var s = 0; s < 12; s++) o[(((s + k) % 12) + 12) % 12] = a[s]; return o; }
  function okCut(a) { return !(a[0].t === 'C' && a[0].h === 1) && !(a[6].t === 'C' && a[6].h === 1); }
  function canSlash(s) { return okCut(s.top) && okCut(s.bot); }
  function flipE(e) { var n = Object.assign({}, e); if (n.t === 'C') n.h = 1 - n.h; return n; }
  function slash(s) {
    var o = clone(s), i, m = s.mid.slice();
    for (i = 0; i < 6; i++) { o.top[i] = flipE(s.bot[5 - i]); o.bot[5 - i] = flipE(s.top[i]); o.mid[i] = m[5 - i]; }
    return o;
  }
  function isSolved(s) {
    for (var j = 0; j < 12; j++) { if (s.top[j].cap !== CAPT || s.bot[j].cap !== CAPB) return false; }
    for (var f = 0; f < 4; f++) { var c = null; for (var q = 1; q <= 3; q++) { var j2 = (3 * f + q) % 12; var a = [s.top[j2].c, s.mid[j2], s.bot[j2].c]; for (var z = 0; z < 3; z++) { if (c === null) c = a[z]; else if (a[z] !== c) return false; } } }
    return true;
  }
  var st = solved(), hist = [];
  /* ---------- hình học ---------- */
  var D = Math.PI / 180, YT = 1, YM = 0.36, R0 = 1 / Math.cos(15 * D), RC = Math.SQRT2;
  function pol(a, r) { return [-Math.sin(a * D) * r, Math.cos(a * D) * r]; } // a độ, theo chiều kim đồng hồ từ trên
  function slotAng(j) { return 30 * j - 75; }
  var mats = {}; function mat(c) { return mats[c] || (mats[c] = new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); }
  var dark = new T.MeshBasicMaterial({ color: '#16181f', side: T.DoubleSide }), lineM = new T.LineBasicMaterial({ color: 0x000000 });
  function quad(p, q, y0, y1, color) { // mặt đứng giữa hai điểm (x,z)
    var g = new T.BufferGeometry(), v = [p[0], y0, p[1], q[0], y0, q[1], q[0], y1, q[1], p[0], y0, p[1], q[0], y1, q[1], p[0], y1, p[1]];
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); var m = new T.Mesh(g, mat(color));
    var e = new T.LineSegments(new T.EdgesGeometry(g), lineM); var gr = new T.Group(); gr.add(m); gr.add(e); return gr;
  }
  function fan(pts, y, color) { // đa giác lồi nhìn từ trên, điểm đầu là tâm
    var g = new T.BufferGeometry(), v = [], i; for (i = 1; i < pts.length - 1; i++) v.push(pts[0][0], y, pts[0][1], pts[i][0], y, pts[i][1], pts[i + 1][0], y, pts[i + 1][1]);
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); var gr = new T.Group(); gr.add(new T.Mesh(g, mat(color)));
    var l = []; for (i = 1; i < pts.length; i++) l.push(new T.Vector3(pts[i][0], y, pts[i][1])); l.push(new T.Vector3(pts[1][0], y, pts[1][1]));
    gr.add(new T.Line(new T.BufferGeometry().setFromPoints(l), lineM)); return gr;
  }
  function pieceGroup(entries, j0, top) { // entries: 1 hoặc 2 phần tử liên tiếp bắt đầu ở khe j0
    var g = new T.Group(), a0 = slotAng(j0), y0 = top ? YM : -YT, y1 = top ? YT : -YM, yc = top ? YT : -YT, e = entries[0], corner = entries.length === 2;
    var ring = corner ? [pol(a0, R0), pol(a0 + 30, RC), pol(a0 + 60, R0)] : [pol(a0, R0), pol(a0 + 30, R0)];
    var pts = [[0, 0]].concat(ring);
    g.add(fan(pts, yc, e.cap));
    var dp = []; pts.forEach(function (p) { dp.push(p); });
    g.add(fan(pts, top ? YM : -YM, '#16181f'));
    for (var i = 0; i < ring.length - 1; i++) g.add(quad(ring[i], ring[i + 1], y0, y1, entries[i].c));
    g.add(quad([0, 0], ring[0], y0, y1, '#16181f')); g.add(quad([0, 0], ring[ring.length - 1], y0, y1, '#16181f'));
    return g;
  }
  function midGroup(c, j) {
    var a0 = slotAng(j), p0 = pol(a0, 1 / Math.cos(((((a0 % 90) + 90) % 90) - 45) * D) * Math.cos(45 * D) * Math.SQRT2 / Math.SQRT2), g = new T.Group();
    function onSq(a) { var d = pol(a, 1), t = 1 / Math.max(Math.abs(d[0]), Math.abs(d[1])); return [d[0] * t, d[1] * t]; }
    var A = onSq(a0), B = onSq(a0 + 30), cs = [];
    [-45, 45, 135, 225].forEach(function (ca) { if (ca > a0 + 0.1 && ca < a0 + 29.9) cs.push(pol(ca, RC)); });
    var ring = [A].concat(cs, [B]); for (var i = 0; i < ring.length - 1; i++) g.add(quad(ring[i], ring[i + 1], -YM, YM, c));
    g.add(quad([0, 0], A, -YM, YM, '#16181f')); g.add(quad([0, 0], B, -YM, YM, '#16181f'));
    g.add(fan([[0, 0]].concat(ring), YM, '#16181f')); g.add(fan([[0, 0]].concat(ring), -YM, '#16181f'));
    return g;
  }
  /* ---------- cảnh 3D ---------- */
  var host = $('view'), scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.1, 50), rend = new T.WebGLRenderer({ antialias: true, alpha: true });
  rend.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); host.insertBefore(rend.domElement, host.firstChild); rend.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
  var yaw = 0.7, pitch = 0.55, dist = 7.2;
  function camPlace() { cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(0, 0, 0); }
  function fit() { var w = host.clientWidth || 300, h = host.clientHeight || 300; rend.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(); }
  var root = new T.Group(); scene.add(root);
  var G = { top: null, bot: null, half: null };
  function build(s, mode) { // mode: null | 'top' | 'bot' | 'slash'
    while (root.children.length) root.remove(root.children[0]);
    var gt = new T.Group(), gb = new T.Group(), gh = new T.Group(), gm = new T.Group(); G = { top: gt, bot: gb, half: gh };
    [['top', s.top, true], ['bot', s.bot, false]].forEach(function (L) {
      var a = L[1], j = 0; while (j < 12) { var e = a[j]; if (e.t === 'C' && e.h === 1) { j++; continue; } var ent = e.t === 'C' ? [a[j], a[(j + 1) % 12]] : [e], pg = pieceGroup(ent, j, L[2]);
        var inHalf = mode === 'slash' && j <= 5 && (e.t === 'E' || j + 1 <= 5 || true) && j < 6; (inHalf ? gh : (L[2] ? gt : gb)).add(pg); j += ent.length; }
    });
    for (var j = 0; j < 12; j++) { var m = midGroup(s.mid[j], j); (mode === 'slash' && j < 6 ? gh : gm).add(m); }
    root.add(gt); root.add(gb); root.add(gm); root.add(gh);
  }
  var needDraw = 0; function draw() { camPlace(); rend.render(scene, cam); }
  var dn = null; host.addEventListener('pointerdown', function (e) { dn = { x: e.clientX, y: e.clientY }; try { host.setPointerCapture(e.pointerId); } catch (x) { } });
  host.addEventListener('pointermove', function (e) { if (!dn) return; yaw -= (e.clientX - dn.x) * 0.01; pitch = Math.max(-1.3, Math.min(1.3, pitch + (e.clientY - dn.y) * 0.01)); dn = { x: e.clientX, y: e.clientY }; draw(); });
  host.addEventListener('pointerup', function () { dn = null; }); host.addEventListener('pointercancel', function () { dn = null; });
  window.addEventListener('resize', fit);
  /* ---------- nước đi + hoạt hình ---------- */
  var busy = false, queue = [], speed = lsGet('sq1.speed', 1);
  function anim(grp, axis, ang, done) {
    var t0 = performance.now(), dur = 260 / speed;
    (function f(now) { var k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      if (axis === 'y') grp.rotation.y = -ang * D * e; else grp.rotateOnAxis(AX, 0), grp.setRotationFromAxisAngle(AX, ang * D * e); draw();
      if (k < 1) requestAnimationFrame(f); else done(); })(t0);
  }
  var AX = new T.Vector3(-Math.sin(15 * D), 0, Math.cos(15 * D)).normalize();
  function doMove(mv, quick, cb) { // mv: {k:'t'|'b'|'s', n}
    var s2;
    if (mv.k === 't') s2 = Object.assign(clone(st), { top: shift(st.top, mv.n) });
    else if (mv.k === 'b') s2 = Object.assign(clone(st), { bot: shift(st.bot, mv.n) });
    else { if (!canSlash(st)) { say('Chưa cắt được: hai lớp phải có mép khớp. Hãy xoay lớp trên hoặc dưới để đường cắt không nằm giữa một mảnh góc.', true); if (cb) cb(false); return false; } s2 = slash(st); }
    function fin() { st = s2; build(st, null); draw(); busy = false; after(); if (cb) cb(true); pump(); }
    if (quick) { fin(); return true; }
    busy = true; build(st, mv.k === 's' ? 'slash' : null);
    if (mv.k === 't') anim(G.top, 'y', mv.n * 30, fin); else if (mv.k === 'b') anim(G.bot, 'y', mv.n * 30, fin); else anim(G.half, 'x', 180, fin);
    return true;
  }
  function pump() { if (busy || !queue.length) return; var q = queue.shift(); doMove(q.mv, false, q.cb); }
  function push(mv, rec) { if (mv.k === 's' && !canSlash(st) && !queue.length) { say('Chưa cắt được: hai lớp phải có mép khớp. Hãy xoay lớp trên hoặc dưới để đường cắt không nằm giữa một mảnh góc.', true); return; } queue.push({ mv: mv, cb: function (ok) { if (ok && rec !== false) { hist.push(mv); tmStart(); } } }); pump(); }
  function inv(mv) { return mv.k === 's' ? mv : { k: mv.k, n: -mv.n }; }
  function fmt(mv) { return mv.k === 's' ? '/' : (mv.k === 't' ? 'T' : 'D') + (mv.n > 0 ? '+' : '') + mv.n; }
  /* ---------- giao diện ---------- */
  var msgEl, histEl, timeEl, tm = { run: false, t0: 0, raf: 0, ready: false }, times = lsGet('sq1.times', []);
  function say(t, warn) { msgEl.innerHTML = '<p class="' + (warn ? 'warn' : 'note') + '">' + t + '</p>'; }
  function ftime(ms) { return (ms / 1000).toFixed(2); }
  function tick() { if (!tm.run) return; timeEl.textContent = ftime(performance.now() - tm.t0); tm.raf = requestAnimationFrame(tick); }
  function tmStart() { if (tm.ready && !tm.run) { tm.run = true; tm.t0 = performance.now(); tick(); } }
  function listTimes() { $('sqList').innerHTML = times.length ? times.slice(-8).reverse().map(function (x) { return '<span class="chip">' + ftime(x) + '</span>'; }).join(' ') + ' <span class="muted small">tốt nhất ' + ftime(Math.min.apply(null, times)) + '</span>' : '<span class="muted small">Chưa có lần nào.</span>'; }
  function after() {
    histEl.textContent = hist.length ? 'Đã đi ' + hist.length + ' nước: ' + hist.slice(-14).map(fmt).join(' ') : '';
    if (isSolved(st) && hist.length) {
      if (tm.run) { tm.run = false; var ms = performance.now() - tm.t0; timeEl.textContent = ftime(ms); times.push(ms); lsSet('sq1.times', times.slice(-100)); listTimes(); tm.ready = false; }
      say('🎉 Đã giải xong!');
    }
  }
  function shapeStr(a) { return a.map(function (e) { return e.t === 'E' ? 'e' : (e.h ? '' : 'C'); }).join(''); }
  function randScr() {
    var out = [], s = clone(st), n = 0;
    s = solved();
    while (out.length < 16 && n++ < 500) {
      var a = ((Math.random() * 12) | 0) - 5, b = ((Math.random() * 12) | 0) - 5; if (!a && !b) continue;
      var t = Object.assign(clone(s), { top: shift(s.top, a), bot: shift(s.bot, b) }); if (!canSlash(t)) continue;
      s = slash(t); out.push('(' + a + ',' + b + ')/');
    }
    return { s: s, txt: out.join(' ') };
  }
  /* gợi ý lời giải cho khối trộn nhẹ: tìm hai chiều (từ khối hiện tại và từ khối đã giải), mỗi chiều tối đa DEP nước đơn vị */
  function skey(s) { var o = '', i, e; for (i = 0; i < 12; i++) { e = s.top[i]; o += e.t + e.h + e.c + e.cap; } o += '|'; for (i = 0; i < 12; i++) { e = s.bot[i]; o += e.t + e.h + e.c + e.cap; } return o + '|' + s.mid.join(''); }
  var UM = [{ k: 't', n: 1 }, { k: 't', n: -1 }, { k: 'b', n: 1 }, { k: 'b', n: -1 }, { k: 's' }];
  function apply1(s, mv) { if (mv.k === 't') return Object.assign(clone(s), { top: shift(s.top, mv.n) }); if (mv.k === 'b') return Object.assign(clone(s), { bot: shift(s.bot, mv.n) }); return canSlash(s) ? slash(s) : null; }
  function expand(startS, depth) {
    var seen = new Map(), layer = [startS], k0 = skey(startS), i; seen.set(k0, []);
    for (var d = 0; d < depth; d++) { var nx = []; for (i = 0; i < layer.length; i++) { var s = layer[i], path = seen.get(skey(s)); for (var m = 0; m < 5; m++) { var t = apply1(s, UM[m]); if (!t) continue; var k = skey(t); if (seen.has(k)) continue; seen.set(k, path.concat(m)); nx.push(t); } } layer = nx; }
    return seen;
  }
  var DEP = 13;
  function hint(s0) {
    var A = expand(s0, DEP), B = expand(solved(), DEP), best = null;
    A.forEach(function (pa, k) { var pb = B.get(k); if (pb && (!best || pa.length + pb.length < best.a.length + best.b.length)) best = { a: pa, b: pb }; });
    if (!best) return null;
    var inv1 = [1, 0, 3, 2, 4], seq = best.a.slice().concat(best.b.slice().reverse().map(function (m) { return inv1[m]; }));
    var out = []; seq.forEach(function (m) { var mv = UM[m], last = out[out.length - 1]; if (mv.k !== 's' && last && last.k === mv.k) last.n += mv.n; else out.push(mv.k === 's' ? { k: 's' } : { k: mv.k, n: mv.n }); });
    return out.filter(function (m) { return m.k === 's' || m.n; });
  }
  function parse(str) {
    var mv = [], re = /\(?\s*(-?\d+)\s*,\s*(-?\d+)\s*\)?\s*(\/)?|(\/)/g, m;
    while ((m = re.exec(str))) { if (m[4]) mv.push({ k: 's' }); else { if (+m[1]) mv.push({ k: 't', n: +m[1] }); if (+m[2]) mv.push({ k: 'b', n: +m[2] }); if (m[3]) mv.push({ k: 's' }); } }
    return mv;
  }
  function reset(s) { st = s; hist = []; queue = []; busy = false; build(st, null); draw(); histEl.textContent = ''; }
  function mount() {
    $('panel').innerHTML =
      '<div class="box stack"><h2>Square-1</h2>' +
      '<p>Square-1 có <b>hai lớp</b> (trên và dưới) gồm <b>cạnh</b> (mảnh hẹp 30°) và <b>góc</b> (mảnh rộng 60°), cộng một lớp giữa. Xoay lớp trên hoặc lớp dưới tự do từng bước 30°. Nhát cắt <b>/</b> đổi chỗ nửa bên phải của hai lớp, chỉ làm được khi đường cắt không xẻ ngang một mảnh góc.</p>' +
      '<div class="note"><b>Ký hiệu:</b> <b>(a,b)/</b> là xoay lớp trên a bước, lớp dưới b bước (dương là theo chiều kim đồng hồ khi nhìn từ trên xuống, cho cả hai lớp), rồi cắt. Ví dụ (3,0)/ (0,-3)/. Một bước = 30°.</div>' +
      '<div class="note"><b>Mục tiêu:</b> mỗi mặt bên cùng một màu, mặt trên vàng, mặt dưới trắng, lớp giữa khớp. Thường giải theo ba việc: đưa về hình khối lập phương (hai lớp đều xen kẽ góc và cạnh), xếp góc và cạnh vào đúng chỗ, rồi sửa lớp giữa. Trang này chưa có bộ giải và chưa có công thức.</div></div>' +
      '<div class="box stack"><h2>Điều khiển</h2><div class="small muted">Kéo khối để xoay góc nhìn.</div>' +
      '<div class="row"><b style="min-width:54px">Trên</b><button class="btn" data-m="t-3">−3</button><button class="btn" data-m="t-1">−1</button><button class="btn" data-m="t1">+1</button><button class="btn" data-m="t3">+3</button></div>' +
      '<div class="row"><b style="min-width:54px">Dưới</b><button class="btn" data-m="b-3">−3</button><button class="btn" data-m="b-1">−1</button><button class="btn" data-m="b1">+1</button><button class="btn" data-m="b3">+3</button></div>' +
      '<div class="row"><button class="btn primary" data-m="s">/ Cắt</button><button class="btn" id="sqUndo">Lùi một nước</button><button class="btn" id="sqReset">Khối đã giải</button></div>' +
      '<div class="row"><input id="sqIn" type="text" placeholder="Ví dụ: (3,0)/ (0,-3)/" aria-label="Nhập công thức" style="flex:1;min-width:160px;padding:9px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:inherit"><button class="btn" id="sqRun">Chạy</button></div>' +
      '<label class="small">Tốc độ <input type="range" id="sqSp" min="0.5" max="4" step="0.5" value="' + speed + '"></label><div id="sqHist" class="small muted"></div><div id="sqMsg"></div></div>' +
      '<div class="box stack"><h2>Luyện và bấm giờ</h2><div class="timer" id="sqTime">0.00</div><div class="row"><button class="btn primary" id="sqScr">Xáo trộn và sẵn sàng</button></div><p class="small muted">Bấm xáo trộn (khối tự xoay đến thế trộn), thời gian tự chạy ở nước đầu tiên và dừng khi khối được giải.</p><div id="sqList"></div></div>' +
      '<div class="box stack"><h2>Gợi ý lời giải</h2><p class="small muted">Tìm lời giải cho khối đang cầm khi nó chỉ còn lệch ít (khoảng 5 nhát cắt trở lại). Khối trộn nặng thì máy không tìm được.</p><div class="row"><button class="btn" id="sqLight">Trộn nhẹ (3 nhát cắt)</button><button class="btn primary" id="sqHint">Gợi ý lời giải</button><button class="btn" id="sqRunHint" hidden>Chạy lời giải</button></div><div id="sqHintOut" class="small"></div></div>';
    msgEl = $('sqMsg'); histEl = $('sqHist'); timeEl = $('sqTime'); listTimes();
    $('panel').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; var m = b.dataset.m; push(m === 's' ? { k: 's' } : { k: m[0], n: +m.slice(1) }); });
    $('sqUndo').onclick = function () { if (!hist.length || busy) return; var mv = hist.pop(); queue.push({ mv: inv(mv), cb: function () { histEl.textContent = hist.length ? 'Đã đi ' + hist.length + ' nước' : ''; } }); pump(); };
    $('sqReset').onclick = function () { reset(solved()); tm.run = false; tm.ready = false; timeEl.textContent = '0.00'; say('Khối đã giải.'); };
    $('sqRun').onclick = function () { var mv = parse($('sqIn').value); if (!mv.length) { say('Không đọc được. Dùng dạng (3,0)/ (0,-3)/', true); return; } mv.forEach(function (m) { push(m); }); };
    $('sqSp').oninput = function () { speed = +$('sqSp').value; lsSet('sq1.speed', speed); };
    var hintSol = null;
    $('sqLight').onclick = function () { var s = solved(), out = [], n = 0; while (out.length < 3 && n++ < 500) { var a = ((Math.random() * 12) | 0) - 5, b = ((Math.random() * 12) | 0) - 5; if (!a && !b) continue; var t = Object.assign(clone(s), { top: shift(s.top, a), bot: shift(s.bot, b) }); if (!canSlash(t)) continue; s = slash(t); out.push('(' + a + ',' + b + ')/'); } reset(s); tm.run = false; tm.ready = true; timeEl.textContent = '0.00'; $('sqHintOut').textContent = ''; $('sqRunHint').hidden = true; say('Trộn nhẹ: <b>' + out.join(' ') + '</b>'); };
    $('sqHint').onclick = function () { $('sqHintOut').textContent = 'Đang tìm…'; $('sqRunHint').hidden = true; setTimeout(function () { var r = isSolved(st) ? [] : hint(st); if (r === null) { $('sqHintOut').textContent = 'Khối còn lệch quá nhiều, máy chưa tìm được. Hãy tự đưa về gần trạng thái giải hơn rồi thử lại.'; return; } hintSol = r; $('sqHintOut').innerHTML = r.length ? 'Lời giải (' + r.length + ' bước): <b>' + r.map(function (m) { return m.k === 's' ? '/' : (m.k === 't' ? 'Trên ' : 'Dưới ') + (m.n > 0 ? '+' : '') + m.n; }).join(' · ') + '</b>' : 'Khối đã được giải.'; $('sqRunHint').hidden = !r.length; }, 30); };
    $('sqRunHint').onclick = function () { if (hintSol) hintSol.forEach(function (m) { push(m, false); }); $('sqRunHint').hidden = true; };
    $('sqScr').onclick = function () { var r = randScr(); reset(r.s); tm.run = false; tm.ready = true; timeEl.textContent = '0.00'; say('Xáo trộn: <b>' + r.txt + '</b>. Bắt đầu đi nước đầu tiên là tính giờ.'); };
  }
  mount(); build(st, null); fit();
  window.__sq1 = { hint: hint, apply1: apply1, UM: UM, get st() { return st; }, solved: solved, slash: slash, shift: shift, canSlash: canSlash, isSolved: isSolved, parse: parse, push: push, reset: reset };
})();
