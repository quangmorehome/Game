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
  var COL = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#38d9a9', '#4dabf7', '#748ffc', '#b197fc', '#f783ac', '#a9e34b', '#66d9e8'];
  var store = { lv: 1, done: {} }; try { store = Object.assign(store, JSON.parse(localStorage.getItem('xh_hop') || '{}')); } catch (e) { }
  function save() { try { localStorage.setItem('xh_hop', JSON.stringify(store)); } catch (e) { } }
  var d = new Date(), DAY = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  var mode = 'day', L, ys, hist = [], hops = 0, look = false, sel = -1, preview = null, anim = null, won = false, geo;
  function load() {
    var seed, want;
    if (mode === 'day') { seed = DAY * 7 + 3; want = [6, 2, 3, 3, 4, 4, 5][d.getDay()]; $('name').textContent = 'Hộp ngày ' + d.getDate() + '/' + (d.getMonth() + 1); }
    else { seed = 1000 + store.lv * 97; want = Math.min(1 + Math.floor((store.lv + 2) / 4), 6); $('name').textContent = 'Màn ' + store.lv; }
    L = make(seed, want); ys = L.ys.slice(); hist = []; hops = 0; won = false; sel = -1; preview = null; anim = null;
    $('mD').setAttribute('aria-pressed', mode === 'day'); $('mL').setAttribute('aria-pressed', mode === 'lv');
    $('par').textContent = L.par; $('msg').textContent = 'Chạm một khối: nó nhảy lên trên cùng. Đưa hết xuống dưới vạch nắp.'; ui();
  }
  function ui() { $('n').textContent = hops; $('un').disabled = !hist.length || won; $('nx').hidden = !(won && mode === 'lv'); $('hi').hidden = won; }
  function layout() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * dpr; cv.height = r.height * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    geo = { w: r.width, h: r.height };
  }
  function rows() { var m = L.H + 2; [L.ys, ys].concat(preview ? [preview.to] : []).forEach(function (a) { a.forEach(function (y, i) { m = Math.max(m, top(L.pieces[i], y)); }); }); return m + 1; }
  function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  /* vẽ một khối liền: ô kề nhau được nối lại */
  function piece(i, x0, y0, s, alpha, ghost) {
    var p = L.pieces[i], has = function (a, b) { return p.cells.some(function (c) { return c[0] === a && c[1] === b; }); }, g = Math.max(2, s * 0.06);
    cx.globalAlpha = alpha; cx.fillStyle = COL[i % COL.length];
    p.cells.forEach(function (c) {
      var x = x0 + c[0] * s, y = y0 - (c[1] + 1) * s;
      if (ghost) { cx.strokeStyle = COL[i % COL.length]; cx.lineWidth = 3; rr(x + g + 2, y + g + 2, s - 2 * g - 4, s - 2 * g - 4, s * 0.16); cx.stroke(); return; }
      rr(x + g, y + g, s - 2 * g, s - 2 * g, s * 0.18); cx.fill();
      if (has(c[0] + 1, c[1])) cx.fillRect(x + s - g - s * 0.2, y + g, g * 2 + s * 0.4, s - 2 * g);
      if (has(c[0], c[1] + 1)) cx.fillRect(x + g, y - g - s * 0.2, s - 2 * g, g * 2 + s * 0.4);
      if (has(c[0] + 1, c[1]) && has(c[0], c[1] + 1) && has(c[0] + 1, c[1] + 1)) cx.fillRect(x + s - g * 2, y - g * 2, g * 4, g * 4);
    });
    if (!ghost) { cx.fillStyle = 'rgba(255,255,255,.4)'; p.cells.forEach(function (c) { if (!has(c[0], c[1] + 1)) { rr(x0 + c[0] * s + s * 0.18, y0 - (c[1] + 1) * s + s * 0.13, s * 0.64, s * 0.13, s * 0.06); cx.fill(); } }); }
    cx.globalAlpha = 1;
  }
  function draw(t) {
    requestAnimationFrame(draw); if (!L || !geo) return;
    var n = rows(), s = Math.min((geo.w - 16) / W, (geo.h - 12) / n, 72), x0 = (geo.w - s * W) / 2, y0 = (geo.h + s * n) / 2 - 4; geo.s = s; geo.x0 = x0; geo.y0 = y0;
    cx.clearRect(0, 0, geo.w, geo.h);
    cx.fillStyle = '#1b2250'; cx.fillRect(x0 - 6, y0 - L.H * s, s * W + 12, L.H * s + 6);
    cx.strokeStyle = '#c79a5b'; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(x0 - 6, y0 - L.H * s); cx.lineTo(x0 - 6, y0 + 6); cx.lineTo(x0 + W * s + 6, y0 + 6); cx.lineTo(x0 + W * s + 6, y0 - L.H * s); cx.stroke();
    var k = anim ? Math.min(1, (t - anim.t) / 450) : 1;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm) { k = 1; anim = null; }
    ys.forEach(function (y, i) {
      var yy = y, dy = 0;
      if (anim) { yy = anim.from[i] + (y - anim.from[i]) * (k * k * (3 - 2 * k)); if (i === anim.k) dy = Math.sin(Math.PI * k) * (n - Math.max(anim.from[i], y) - 1) * 0.6; }
      /* vẽ đặc để chỗ nối không lộ vệt */
      piece(i, x0 + L.pieces[i].x * s, y0 - (yy + dy) * s, s, preview && preview.k !== i ? 0.55 : 1);
    });
    if (anim && k >= 1) anim = null;
    if (sel >= 0 && !anim && !won) L.pieces[sel].cells.forEach(function (c) { cx.strokeStyle = '#fff'; cx.lineWidth = 3; rr(x0 + (L.pieces[sel].x + c[0]) * s + 4, y0 - (ys[sel] + c[1] + 1) * s + 4, s - 8, s - 8, s * 0.14); cx.stroke(); });
    if (preview) preview.to.forEach(function (y, i) { if (y !== ys[i] || i === preview.k) piece(i, x0 + L.pieces[i].x * s, y0 - y * s, s, 1, true); });
    cx.setLineDash([10, 7]); cx.strokeStyle = won ? '#69db7c' : '#ffd166'; cx.lineWidth = won ? 8 : 3; cx.beginPath(); cx.moveTo(x0 - 10, y0 - L.H * s); cx.lineTo(x0 + W * s + 10, y0 - L.H * s); cx.stroke(); cx.setLineDash([]);
  }
  function at(ev) {
    var r = cv.getBoundingClientRect(), gx = Math.floor((ev.clientX - r.left - geo.x0) / geo.s), gy = Math.floor((geo.y0 - (ev.clientY - r.top)) / geo.s), hit = -1;
    ys.forEach(function (y, i) { var p = L.pieces[i]; p.cells.forEach(function (c) { if (p.x + c[0] === gx && y + c[1] === gy) hit = i; }); });
    return hit;
  }
  function doHop(k) {
    var to = hop(L.pieces, ys, k); preview = null;
    if (to.join() === ys.join()) { $('msg').textContent = 'Khối này đã ở trên cùng, nhảy cũng về chỗ cũ.'; return; }
    hist.push(ys); anim = { from: ys, k: k, t: performance.now() }; ys = to; hops++;
    if (fits(L.pieces, ys, L.H)) {
      won = true; var key = mode === 'day' ? 'd' + DAY : 'l' + store.lv; store.done[key] = Math.min(hops, store.done[key] || 99); save();
      $('msg').textContent = hops <= L.par ? '🎉 Đậy nắp! Giải tối ưu: ' + hops + ' lần nhảy.' : '✅ Đậy nắp được sau ' + hops + ' lần. Ít nhất là ' + L.par + ', bấm Làm lại để thử.';
    } else $('msg').textContent = 'Còn khối nhô trên vạch nắp.';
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
