/* Nhét Hộp: chạm một khối để nó nhảy lên trên cùng (giữ nguyên cột), các khối phía trên rơi xuống.
   Đưa mọi khối xuống dưới vạch nắp với ít lần nhảy nhất. */
(function () {
  var W = 6;
  var SHAPES = [[[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]],
    [[0, 0], [1, 0], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0]]];
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* y đếm từ đáy lên; order = các khối từ dưới lên, trạng thái là danh sách [chỉ số, y] */
  function drop(pieces, grid, i) {
    var p = pieces[i], y = 40;
    while (y > 0 && p.cells.every(function (c) { return !grid[(y - 1 + c[1]) * W + p.x + c[0]]; })) y--;
    p.cells.forEach(function (c) { grid[(y + c[1]) * W + p.x + c[0]] = 1; });
    return y;
  }
  /* bỏ khối k ra, cho các khối còn lại rơi, rồi thả k xuống từ trên cùng */
  function hop(pieces, ys, k) {
    var order = ys.map(function (y, i) { return i; }).filter(function (i) { return i !== k; }).sort(function (a, b) { return ys[a] - ys[b] || a - b; });
    var grid = new Uint8Array(W * 48), out = ys.slice(), moved = true;
    var cur = {}; order.forEach(function (i) { cur[i] = ys[i]; pieces[i].cells.forEach(function (c) { grid[(ys[i] + c[1]) * W + pieces[i].x + c[0]] = i + 1; }); });
    while (moved) {
      moved = false;
      order.forEach(function (i) {
        var p = pieces[i];
        while (cur[i] > 0 && p.cells.every(function (c) { var v = grid[(cur[i] - 1 + c[1]) * W + p.x + c[0]]; return !v || v === i + 1; })) {
          p.cells.forEach(function (c) { grid[(cur[i] + c[1]) * W + p.x + c[0]] = 0; }); cur[i]--;
          p.cells.forEach(function (c) { grid[(cur[i] + c[1]) * W + p.x + c[0]] = i + 1; }); moved = true;
        }
      });
    }
    order.forEach(function (i) { out[i] = cur[i]; });
    out[k] = drop(pieces, grid, k);
    return out;
  }
  function top(p, y) { var t = 0; p.cells.forEach(function (c) { t = Math.max(t, y + c[1] + 1); }); return t; }
  function fits(pieces, ys, H) { return ys.every(function (y, i) { return top(pieces[i], y) <= H; }); }
  function solve(pieces, ys, H, maxD, cap) {
    if (fits(pieces, ys, H)) return [];
    var seen = new Set([ys.join()]), front = [[ys, []]], total = 0;
    for (var d = 0; d < maxD; d++) {
      var next = [];
      for (var q = 0; q < front.length; q++) for (var k = 0; k < pieces.length; k++) {
        var s = hop(pieces, front[q][0], k), key = s.join();
        if (seen.has(key)) continue; seen.add(key);
        var path = front[q][1].concat(k);
        if (fits(pieces, s, H)) return path;
        next.push([s, path]); if (++total > (cap || 40000)) return null;
      }
      front = next;
    }
    return null;
  }
  function make(seed, want) {
    var R = rng(seed), best = null;
    for (var att = 0; att < 500; att++) {
      var H = want < 3 ? 4 : want < 5 ? 5 : 6, grid = new Uint8Array(W * 48), pieces = [], area = 0, fail = 0;
      var goal = Math.round(W * H * (want < 3 ? 0.8 : 0.86));
      while (area < goal && fail < 60) {
        var sh = SHAPES[(R() * (SHAPES.length - (R() < 0.85 ? 1 : 0))) | 0], wd = 1 + Math.max.apply(0, sh.map(function (c) { return c[0]; }));
        var p = { cells: sh, x: (R() * (W - wd + 1)) | 0 }, g2 = grid.slice(); pieces.push(p);
        var y = drop(pieces, g2, pieces.length - 1);
        if (top(p, y) > H) { pieces.pop(); fail++; continue; }
        grid = g2; area += sh.length;
      }
      if (area < goal || pieces.length > 11) continue;
      /* xáo: cho vài khối nhảy lung tung */
      var g0 = new Uint8Array(W * 48), ys = [], idx = pieces.map(function (x, i) { return i; });
      for (var i = idx.length - 1; i > 0; i--) { var j = (R() * (i + 1)) | 0, t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
      idx.forEach(function (i) { ys[i] = drop(pieces, g0, i); });
      if (fits(pieces, ys, H)) continue;
      var sol = solve(pieces, ys, H, want + 1, 30000);
      if (!sol) continue;
      var lv = { pieces: pieces, ys: ys, H: H, par: sol.length };
      if (sol.length === want) return lv;
      if (!best || Math.abs(sol.length - want) < Math.abs(best.par - want)) best = lv;
    }
    return best;
  }
  if (typeof module !== 'undefined') { module.exports = { make: make, solve: solve, hop: hop, fits: fits }; return; }

  var $ = function (i) { return document.getElementById(i); }, cv = $('cv'), cx = cv.getContext('2d');
  var store = { lv: 1, done: {} }; try { store = Object.assign(store, JSON.parse(localStorage.getItem('xh_hop') || '{}')); } catch (e) { }
  function save() { try { localStorage.setItem('xh_hop', JSON.stringify(store)); } catch (e) { } }
  var d = new Date(), DAY = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  var mode = 'day', L, ys, hist = [], hops = 0, look = false, land = 0, wonAt = 0, sel = -1, preview = null, anim = null, won = false, geo;
  function load() {
    var seed, want;
    if (mode === 'day') { seed = DAY * 7 + 3; want = [6, 2, 3, 3, 4, 4, 5][d.getDay()]; $('name').textContent = 'Hộp ngày ' + d.getDate() + '/' + (d.getMonth() + 1); }
    else { seed = 1000 + store.lv * 97; want = Math.min(1 + Math.floor((store.lv + 2) / 4), 6); $('name').textContent = 'Màn ' + store.lv; }
    L = make(seed, want); ys = L.ys.slice(); hist = []; hops = 0; won = false; sel = -1; preview = null; anim = null;
    $('mD').setAttribute('aria-pressed', mode === 'day'); $('mL').setAttribute('aria-pressed', mode === 'lv');
    $('par').textContent = L.par; $('msg').textContent = 'Chạm một bạn gỗ để bạn ấy nhảy lên trên cùng. Cho cả nhà xuống dưới nắp.'; ui();
  }
  function ui() { $('n').textContent = hops; $('un').disabled = !hist.length || won; $('nx').hidden = !(won && mode === 'lv'); $('hi').hidden = won; }
  function layout() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * dpr; cv.height = r.height * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    geo = { w: r.width, h: r.height };
  }
  function rows() { var m = L.H + 2; [L.ys, ys].concat(preview ? [preview.to] : []).forEach(function (a) { a.forEach(function (y, i) { m = Math.max(m, top(L.pieces[i], y)); }); }); return m + 1; }
  function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function box(x, y, w, h, fill, r) { cx.fillStyle = fill; rr(x, y, w, h, r); cx.fill(); }
  /* các ô của khối, đổi sang toạ độ y đi xuống */
  function flip(p) { return p.cells.map(function (c) { return [c[0], -c[1]]; }); }
  var calmQ = matchMedia('(prefers-reduced-motion: reduce)');
  function draw(t) {
    requestAnimationFrame(draw); if (!L || !geo) return;
    var n = rows(), s = Math.min((geo.w - 36) / W, (geo.h - 30) / n, 78), x0 = (geo.w - s * W) / 2, y0 = (geo.h + s * n) / 2 - 8; geo.s = s; geo.x0 = x0; geo.y0 = y0;
    var calm = calmQ.matches, w = s * W, h = s * L.H, top_ = y0 - h;
    if (anim && (calm || t - anim.t >= 420)) { anim = null; land = t; }
    cx.clearRect(0, 0, geo.w, geo.h);
    box(x0 - 14, top_ - 2, w + 28, h + 22, '#8c5626', 18); box(x0 - 14, top_ - 2, w + 28, h + 16, '#c8894a', 18); box(x0 - 3, top_ + 2, w + 6, h + 1, '#2d5a60', 8);
    var k = anim ? (t - anim.t) / 420 : 1, sleepers = [];
    ys.map(function (y, i) { return i; }).sort(function (a, b) { return ys[a] - ys[b]; }).forEach(function (i) {
      var p = L.pieces[i], y = ys[i], yy = y, dy = 0;
      if (anim) { yy = anim.from[i] + (y - anim.from[i]) * (k * k * (3 - 2 * k)); if (i === anim.k) dy = Math.sin(Math.PI * k) * 1.6; }
      var out = top(p, y) > L.H, mood = won ? (calm || t - wonAt > 1100 ? 'ngu' : 'vui') : anim && i === anim.k ? 'vui' : out ? 'thuc' : 'ngu';
      var wob = !calm && !anim && land && t - land < 240 ? Math.sin((t - land) / 240 * Math.PI) * 0.035 : 0;
      cx.save(); var bx = x0 + p.x * s, by = y0 - (yy + dy + 1) * s; cx.translate(0, by + s); cx.scale(1, 1 - wob); cx.translate(0, -by - s);
      Go.draw(cx, flip(p), bx, by, s, Go.COL[i % Go.COL.length], { alpha: preview && preview.k !== i ? 0.5 : 1, mood: mood, t: calm ? 1000 : t, seed: i });
      cx.restore();
      if (sel === i && !anim && !won) { cx.strokeStyle = '#fff'; cx.lineWidth = 3; p.cells.forEach(function (c) { rr(x0 + (p.x + c[0]) * s + 5, y0 - (y + c[1] + 1) * s + 2, s - 10, s - 10, s * 0.16); cx.stroke(); }); }
    });
    if (preview) preview.to.forEach(function (y, i) { if (y !== ys[i] || i === preview.k) { var p = L.pieces[i]; cx.setLineDash([6, 5]); cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; p.cells.forEach(function (c) { rr(x0 + (p.x + c[0]) * s + 4, y0 - (y + c[1] + 1) * s + 4, s - 8, s - 8, s * 0.18); cx.stroke(); }); cx.setLineDash([]); if (i === preview.k) Go.draw(cx, flip(p), x0 + p.x * s, y0 - (y + 1) * s, s, Go.COL[i % Go.COL.length], { ghost: 1 }); } });
    if (!won) { cx.setLineDash([9, 8]); cx.strokeStyle = '#1f3a40'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x0 - 14, top_ - 3); cx.lineTo(x0 + w + 14, top_ - 3); cx.stroke(); cx.setLineDash([]); }
    else { /* nắp gỗ hạ xuống, nảy một cái rồi mọi người ngủ */
      var q = calm ? 1 : Math.min(1, Math.max(0, (t - wonAt - 350) / 600)), e = q < 0.75 ? Math.pow(q / 0.75, 2) : 1 - Math.sin((q - 0.75) / 0.25 * Math.PI) * 0.05, ly = -40 + (top_ - 16 + 40) * e;
      if (q > 0) { cx.globalAlpha = 0.93; box(x0 - 20, ly, w + 40, 24, '#8c5626', 10); box(x0 - 20, ly - 3, w + 40, 20, '#dca465', 10); cx.globalAlpha = 1; box(x0 + w / 2 - 22, ly - 14, 44, 14, '#8c5626', 7); }
      if (calm || t - wonAt > 1100) { cx.fillStyle = '#1f3a40'; cx.textAlign = 'center'; for (var z = 0; z < 3; z++) { var f = calm ? 0.5 : ((t / 2200 + z / 3) % 1); cx.globalAlpha = Math.sin(f * Math.PI); cx.font = '800 ' + (14 + f * 14) + 'px "Baloo 2",system-ui'; cx.fillText('z', x0 + w * 0.72 + f * 34, top_ - 24 - f * 56); } cx.globalAlpha = 1; }
    }
  }
  function at(ev) {
    var r = cv.getBoundingClientRect(), gx = Math.floor((ev.clientX - r.left - geo.x0) / geo.s), gy = Math.floor((geo.y0 - (ev.clientY - r.top)) / geo.s), hit = -1;
    ys.forEach(function (y, i) { var p = L.pieces[i]; p.cells.forEach(function (c) { if (p.x + c[0] === gx && y + c[1] === gy) hit = i; }); });
    return hit;
  }
  function doHop(k) {
    var to = hop(L.pieces, ys, k); preview = null;
    if (to.join() === ys.join()) { Go.clack(200, 0.08); $('msg').textContent = 'Khối này đã ở trên cùng, nhảy cũng về chỗ cũ.'; return; }
    Go.clack(520); hist.push(ys); anim = { from: ys, k: k, t: performance.now() }; ys = to; hops++;
    if (fits(L.pieces, ys, L.H)) {
      won = true; wonAt = performance.now(); setTimeout(function () { Go.clack(180, 0.3); }, 800); var key = mode === 'day' ? 'd' + DAY : 'l' + store.lv; store.done[key] = Math.min(hops, store.done[key] || 99); save();
      $('msg').textContent = hops <= L.par ? 'Đóng nắp rồi, cả hộp ngủ ngon. Ít lần nhảy nhất luôn!' : 'Đóng được nắp rồi. Thử Làm lại, ' + L.par + ' lần là đủ.';
    } else $('msg').textContent = 'Bạn nào còn thức là còn thò ra ngoài hộp.';
    ui();
  }
  cv.addEventListener('click', function (ev) {
    if (won || anim) return; var k = at(ev); if (k < 0) { preview = null; return; }
    if (look && (!preview || preview.k !== k)) { preview = { k: k, to: hop(L.pieces, ys, k) }; $('msg').textContent = 'Đường viền là chỗ khối sẽ rơi. Chạm lần nữa để nhảy.'; return; }
    doHop(k);
  });
  /* bàn phím: ← → chọn khối (theo thứ tự trái sang phải, dưới lên trên), Enter hoặc cách để nhảy */
  cv.addEventListener('keydown', function (ev) {
    var d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key];
    if (d) {
      ev.preventDefault(); var order = L.pieces.map(function (p, i) { return i; }).sort(function (a, b) { return L.pieces[a].x - L.pieces[b].x || ys[a] - ys[b]; });
      var at_ = order.indexOf(sel); sel = order[at_ < 0 ? 0 : (at_ + d + order.length) % order.length];
      $('msg').textContent = 'Đang chọn khối ' + (order.indexOf(sel) + 1) + '/' + order.length + (top(L.pieces[sel], ys[sel]) > L.H ? ', đang nhô trên nắp.' : '.');
    } else if ((ev.key === 'Enter' || ev.key === ' ') && sel >= 0 && !won && !anim) { ev.preventDefault(); doHop(sel); }
  });
  $('un').onclick = function () { if (!hist.length) return; ys = hist.pop(); preview = null; anim = null; ui(); $('msg').textContent = 'Đã lùi một bước. Số lần nhảy vẫn được tính.'; };
  $('re').onclick = function () { ys = L.ys.slice(); hist = []; hops = 0; won = false; preview = null; anim = null; ui(); $('msg').textContent = 'Chơi lại từ đầu.'; };
  $('look').onclick = function () { look = !look; preview = null; this.setAttribute('aria-pressed', look); };
  $('hi').onclick = function () {
    if (won) return; var sol = solve(L.pieces, ys, L.H, L.par + 2, 60000);
    if (!sol) { $('msg').textContent = 'Từ thế này khó quá, bấm Làm lại rồi gợi ý tiếp.'; return; }
    preview = { k: sol[0], to: hop(L.pieces, ys, sol[0]) }; $('msg').textContent = 'Gợi ý: cho khối đang sáng nhảy (còn ' + sol.length + ' lần).';
  };
  $('mD').onclick = function () { mode = 'day'; load(); };
  $('mL').onclick = function () { mode = 'lv'; load(); };
  $('nx').onclick = function () { store.lv++; save(); load(); };
  addEventListener('resize', layout);
  if (window.ResizeObserver) new ResizeObserver(layout).observe($('wrap'));
  layout(); load(); requestAnimationFrame(draw);
  window.__hop = { get sel() { return sel; }, get L() { return L; }, get ys() { return ys; }, get won() { return won; }, tap: doHop, solve: function () { return solve(L.pieces, ys, L.H, L.par + 1, 60000); }, level: function (n) { mode = 'lv'; store.lv = n; load(); } };
})();
