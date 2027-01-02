/* Bộ máy ra đề và suy luận Sudoku (giữ nguyên từ bản trước). */
(function () {
  'use strict';
  var BIT = [0]; for (var i = 1; i <= 9; i++) BIT[i] = 1 << (i - 1);
  var ROW = [], COL = [], BOX = [], UNITS = [], PEERS = [];
  for (var c = 0; c < 81; c++) { ROW[c] = (c / 9) | 0; COL[c] = c % 9; BOX[c] = ((ROW[c] / 3) | 0) * 3 + ((COL[c] / 3) | 0); }
  for (var r = 0; r < 9; r++) { var a = [], b = [], d = []; for (i = 0; i < 9; i++) { a.push(r * 9 + i); b.push(i * 9 + r); d.push((((r / 3) | 0) * 3 + ((i / 3) | 0)) * 9 + (r % 3) * 3 + (i % 3)); } UNITS.push({ t: 'hàng', n: r + 1, c: a }, { t: 'cột', n: r + 1, c: b }, { t: 'khối', n: r + 1, c: d }); }
  for (c = 0; c < 81; c++) { var s = {}; UNITS.forEach(function (u) { if (u.c.indexOf(c) >= 0) u.c.forEach(function (x) { if (x !== c) s[x] = 1; }); }); PEERS[c] = Object.keys(s).map(Number); }
  function pc(m) { var n = 0; while (m) { m &= m - 1; n++; } return n; }
  function bits(m) { var o = []; for (var v = 1; v <= 9; v++) if (m & BIT[v]) o.push(v); return o; }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(a, rnd) { for (var i = a.length - 1; i > 0; i--) { var j = (rnd() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* giải quay lui: đếm tối đa lim nghiệm */
  function solveCount(g, lim, rnd, out) {
    var gr = g.slice(), rm = new Array(9).fill(0), cm = new Array(9).fill(0), bm = new Array(9).fill(0), n = 0, i;
    for (i = 0; i < 81; i++) if (gr[i]) { var m = BIT[gr[i]]; if ((rm[ROW[i]] & m) || (cm[COL[i]] & m) || (bm[BOX[i]] & m)) return 0; rm[ROW[i]] |= m; cm[COL[i]] |= m; bm[BOX[i]] |= m; }
    function rec() {
      var best = -1, bc = 10, bmk = 0, i;
      for (i = 0; i < 81; i++) if (!gr[i]) { var mk = 511 & ~(rm[ROW[i]] | cm[COL[i]] | bm[BOX[i]]), k = pc(mk); if (k < bc) { bc = k; best = i; bmk = mk; if (k <= 1) break; } }
      if (best < 0) { n++; if (out && n === 1) out.push(gr.slice()); return n >= lim; }
      if (!bc) return false;
      var vs = bits(bmk); if (rnd) shuffle(vs, rnd);
      for (var q = 0; q < vs.length; q++) { var v = vs[q], mm = BIT[v]; gr[best] = v; rm[ROW[best]] |= mm; cm[COL[best]] |= mm; bm[BOX[best]] |= mm; if (rec()) { return true; } gr[best] = 0; rm[ROW[best]] &= ~mm; cm[COL[best]] &= ~mm; bm[BOX[best]] &= ~mm; }
      return false;
    }
    rec(); return n;
  }
  function fullGrid(rnd) { var o = []; solveCount(new Array(81).fill(0), 1, rnd, o); return o[0]; }

  /* giải bằng suy luận: trả về mức kỹ thuật cao nhất cần dùng
     0 = chỉ ô duy nhất; 1 = + số duy nhất trong vùng; 2 = + cặp đôi, khóa hướng; 3 = cần hơn thế */
  function cands(g) { var cd = new Array(81).fill(0), i; for (i = 0; i < 81; i++) if (!g[i]) { var m = 511; PEERS[i].forEach(function (p) { if (g[p]) m &= ~BIT[g[p]]; }); cd[i] = m; } return cd; }
  function step(g, cd, maxLv) { /* trả về bước đầu tiên tìm được hoặc null */
    var i, u, v;
    for (i = 0; i < 81; i++) if (!g[i] && pc(cd[i]) === 1) return { lv: 0, k: 'naked', cell: i, val: bits(cd[i])[0] };
    if (maxLv < 1) return null;
    for (u = 0; u < UNITS.length; u++) for (v = 1; v <= 9; v++) { if (UNITS[u].c.some(function (x) { return g[x] === v; })) continue; var w = UNITS[u].c.filter(function (x) { return !g[x] && (cd[x] & BIT[v]); }); if (w.length === 1) return { lv: 1, k: 'hidden', cell: w[0], val: v, unit: u }; }
    if (maxLv < 2) return null;
    for (u = 0; u < UNITS.length; u++) { /* cặp đôi trần */
      var cs = UNITS[u].c.filter(function (x) { return !g[x] && pc(cd[x]) === 2; });
      for (var a = 0; a < cs.length; a++) for (var b = a + 1; b < cs.length; b++) if (cd[cs[a]] === cd[cs[b]]) {
        var rem = UNITS[u].c.filter(function (x) { return !g[x] && x !== cs[a] && x !== cs[b] && (cd[x] & cd[cs[a]]); });
        if (rem.length) return { lv: 2, k: 'pair', elim: rem.map(function (x) { return [x, cd[cs[a]]]; }), cells: [cs[a], cs[b]], unit: u };
      }
    }
    for (var bx = 0; bx < 9; bx++) for (v = 1; v <= 9; v++) { /* khóa hướng: khối -> hàng/cột */
      var bu = UNITS[bx * 3 + 2], cl = bu.c.filter(function (x) { return !g[x] && (cd[x] & BIT[v]); }); if (cl.length < 2) continue;
      var sr = cl.every(function (x) { return ROW[x] === ROW[cl[0]]; }), sc = cl.every(function (x) { return COL[x] === COL[cl[0]]; });
      var ln = sr ? UNITS[ROW[cl[0]] * 3] : sc ? UNITS[COL[cl[0]] * 3 + 1] : null;
      if (ln) { var el = ln.c.filter(function (x) { return !g[x] && BOX[x] !== bx && (cd[x] & BIT[v]); }); if (el.length) return { lv: 2, k: 'point', val: v, cells: cl, elim: el.map(function (x) { return [x, BIT[v]]; }), unit: bx * 3 + 2, line: ln }; }
    }
    for (u = 0; u < 18; u++) for (v = 1; v <= 9; v++) { /* khóa hướng: hàng/cột -> khối */
      if (u % 3 === 2) continue; var cl2 = UNITS[u].c.filter(function (x) { return !g[x] && (cd[x] & BIT[v]); }); if (cl2.length < 2) continue;
      if (cl2.every(function (x) { return BOX[x] === BOX[cl2[0]]; })) { var bu2 = UNITS[BOX[cl2[0]] * 3 + 2], el2 = bu2.c.filter(function (x) { return !g[x] && cl2.indexOf(x) < 0 && (cd[x] & BIT[v]); }); if (el2.length) return { lv: 2, k: 'claim', val: v, cells: cl2, elim: el2.map(function (x) { return [x, BIT[v]]; }), unit: u, box: bu2 }; }
    }
    return null;
  }
  function logic(g0, maxLv) {
    var g = g0.slice(), cd = cands(g), mx = 0, st = 0, s;
    while (true) {
      var left = g.indexOf(0); if (left < 0) return { solved: true, level: mx };
      s = step(g, cd, maxLv); if (!s) return { solved: false, level: 3 };
      if (s.lv > mx) mx = s.lv;
      if (s.elim) s.elim.forEach(function (e) { cd[e[0]] &= ~e[1]; });
      else { g[s.cell] = s.val; cd[s.cell] = 0; PEERS[s.cell].forEach(function (p) { cd[p] &= ~BIT[s.val]; }); }
      if (++st > 400) return { solved: false, level: 3 };
    }
  }
  function grade(g) { return logic(g, 2).level; }

  var TARGET = [42, 34, 29, 24];
  function make(level, seed) {
    var rnd = seed != null ? mulberry(seed) : Math.random, best = null, tries = level < 2 ? 6 : 12, t;
    for (t = 0; t < tries; t++) {
      var sol = fullGrid(rnd), g = sol.slice(), order = shuffle(Array.apply(null, { length: 81 }).map(function (_, i) { return i; }), rnd), clues = 81, k;
      for (k = 0; k < 81 && clues > TARGET[level]; k++) {
        var i = order[k], j = 80 - i, sv = g[i], sv2 = g[j]; if (!sv) continue;
        g[i] = 0; if (j !== i) g[j] = 0; /* đối xứng xoay 180° cho đẹp */
        var ok = solveCount(g, 2) === 1;
        if (ok && level < 3 && grade(g) > level) ok = false;
        if (ok) clues -= (j !== i && sv2 ? 2 : 1); else { g[i] = sv; g[j] = sv2; }
      }
      var gr = grade(g), cand = { puzzle: g.slice(), solution: sol, clues: g.filter(Boolean).length, lv: gr };
      if (!best || Math.abs(gr - level) < Math.abs(best.lv - level) || (gr === best.lv && cand.clues < best.clues)) best = cand;
      if (gr === level || (level === 3 && gr === 3)) break;
    }
    return best;
  }
  (typeof self !== 'undefined' ? self : globalThis).Sd = { make: make, solveCount: solveCount, cands: cands, step: step, logic: logic, grade: grade, PEERS: PEERS, UNITS: UNITS, ROW: ROW, COL: COL, BOX: BOX, BIT: BIT, bits: bits, pc: pc };
})();

