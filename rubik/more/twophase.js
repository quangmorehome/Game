/* Bộ giải hai pha kiểu Kociemba, dùng để tạo scramble ngẫu nhiên theo trạng thái. */
(function (root) {
  var URF = 0, UFL = 1, ULB = 2, UBR = 3, DFR = 4, DLF = 5, DBL = 6, DRB = 7;
  var UR = 0, UF = 1, UL = 2, UB = 3, DR = 4, DF = 5, DL = 6, DB = 7, FR = 8, FL = 9, BL = 10, BR = 11;
  var Z8 = [0, 0, 0, 0, 0, 0, 0, 0], Z12 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  var BASE = [
    { cp: [UBR, URF, UFL, ULB, DFR, DLF, DBL, DRB], co: Z8, ep: [UB, UR, UF, UL, DR, DF, DL, DB, FR, FL, BL, BR], eo: Z12 },
    { cp: [DFR, UFL, ULB, URF, DRB, DLF, DBL, UBR], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [FR, UF, UL, UB, BR, DF, DL, DB, DR, FL, BL, UR], eo: Z12 },
    { cp: [UFL, DLF, ULB, UBR, URF, DFR, DBL, DRB], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [UR, FL, UL, UB, DR, FR, DL, DB, UF, DF, BL, BR], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
    { cp: [URF, UFL, ULB, UBR, DLF, DBL, DRB, DFR], co: Z8, ep: [UR, UF, UL, UB, DF, DL, DB, DR, FR, FL, BL, BR], eo: Z12 },
    { cp: [URF, ULB, DBL, UBR, DFR, UFL, DLF, DRB], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [UR, UF, BL, UB, DR, DF, FL, DB, FR, UL, DL, BR], eo: Z12 },
    { cp: [URF, UFL, UBR, DRB, DFR, DLF, ULB, DBL], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [UR, UF, UL, BR, DR, DF, DL, BL, FR, FL, UB, DB], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] }
  ];
  var FACES = 'URFDLB';
  function ident() { return { cp: [0, 1, 2, 3, 4, 5, 6, 7], co: Z8.slice(), ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: Z12.slice() }; }
  function mult(a, b) {
    var r = { cp: [], co: [], ep: [], eo: [] }, i;
    for (i = 0; i < 8; i++) { r.cp[i] = a.cp[b.cp[i]]; r.co[i] = (a.co[b.cp[i]] + b.co[i]) % 3; }
    for (i = 0; i < 12; i++) { r.ep[i] = a.ep[b.ep[i]]; r.eo[i] = (a.eo[b.ep[i]] + b.eo[i]) % 2; }
    return r;
  }
  var MV = []; // 18 moves: face*3 + power (0 = cw, 1 = half, 2 = ccw)
  BASE.forEach(function (b) { var m1 = b, m2 = mult(b, b), m3 = mult(m2, b); MV.push(m1, m2, m3); });
  var C = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]];
  function binom(n, k) { if (k < 0 || k > n) return 0; var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }
  // ---- coordinates
  function getTwist(c) { var t = 0; for (var i = 0; i < 7; i++) t = t * 3 + c.co[i]; return t; }
  function setTwist(c, t) { var s = 0; for (var i = 6; i >= 0; i--) { c.co[i] = t % 3; s += c.co[i]; t = (t - c.co[i]) / 3; } c.co[7] = (3 - s % 3) % 3; }
  function getFlip(c) { var t = 0; for (var i = 0; i < 11; i++) t = t * 2 + c.eo[i]; return t; }
  function setFlip(c, t) { var s = 0; for (var i = 10; i >= 0; i--) { c.eo[i] = t % 2; s += c.eo[i]; t = (t - c.eo[i]) / 2; } c.eo[11] = s % 2; }
  function getSlice(c) { var k = 0, r = 0; for (var p = 0; p < 12; p++) if (c.ep[p] >= 8) { k++; r += binom(p, k); } return r; }
  function setSlice(c, r) {
    var pos = [], k = 4, p;
    for (p = 11; p >= 0 && k > 0; p--) { var b = binom(p, k); if (r >= b) { r -= b; pos.push(p); k--; } }
    var used = {}; pos.forEach(function (q) { used[q] = 1; });
    var sl = 8, oth = 0;
    for (p = 0; p < 12; p++) c.ep[p] = used[p] ? sl++ : oth++;
  }
  function rankPerm(a, n) { var r = 0; for (var i = 0; i < n - 1; i++) { var c = 0; for (var j = i + 1; j < n; j++) if (a[j] < a[i]) c++; r = r * (n - i) + c; } return r; }
  function unrankPerm(r, n) {
    var a = [], d = [], i, j; for (i = n - 1; i >= 0; i--) { var base = n - i; d[i] = r % base; r = (r - d[i]) / base; }
    var avail = []; for (i = 0; i < n; i++) avail.push(i);
    for (i = 0; i < n; i++) a.push(avail.splice(d[i], 1)[0]);
    return a;
  }
  var NT = 2187, NF = 2048, NS = 495, NC = 40320, NU = 40320, NSP = 24;
  var P2 = [0, 1, 2, 9, 10, 11, 4, 13, 7, 16]; // các nước của pha 2
  var T = null;
  function build() {
    if (T) return T;
    var t = {}, i, m, c, k;
    function mk(n, set, get) {
      var tab = new Int32Array(n * 18);
      for (i = 0; i < n; i++) { c = ident(); set(c, i); for (m = 0; m < 18; m++) tab[i * 18 + m] = get(mult(c, MV[m])); }
      return tab;
    }
    t.twM = mk(NT, setTwist, getTwist); t.flM = mk(NF, setFlip, getFlip); t.slM = mk(NS, setSlice, getSlice);
    function mk2(n, set, get) {
      var tab = new Int32Array(n * 10);
      for (i = 0; i < n; i++) { c = ident(); set(c, i); for (k = 0; k < 10; k++) tab[i * 10 + k] = get(mult(c, MV[P2[k]])); }
      return tab;
    }
    t.cpM = mk2(NC, function (c, r) { c.cp = unrankPerm(r, 8); }, function (c) { return rankPerm(c.cp, 8); });
    t.udM = mk2(NU, function (c, r) { var p = unrankPerm(r, 8); for (var q = 0; q < 8; q++) c.ep[q] = p[q]; }, function (c) { return rankPerm(c.ep.slice(0, 8), 8); });
    t.spM = mk2(NSP, function (c, r) { var p = unrankPerm(r, 4); for (var q = 0; q < 4; q++) c.ep[8 + q] = 8 + p[q]; }, function (c) { return rankPerm(c.ep.slice(8).map(function (x) { return x - 8; }), 4); });
    function prune(na, nb, ma, mb, nm, startA, startB) {
      var tab = new Uint8Array(na * nb).fill(255); tab[startA * nb + startB] = 0;
      var d = 0, cnt = 1;
      while (cnt > 0) {
        cnt = 0;
        for (var x = 0; x < na * nb; x++) if (tab[x] === d) {
          var a = (x / nb) | 0, b = x % nb;
          for (var mm = 0; mm < nm; mm++) { var y = ma[a * nm + mm] * nb + mb[b * nm + mm]; if (tab[y] === 255) { tab[y] = d + 1; cnt++; } }
        }
        d++;
      }
      return tab;
    }
    var solvedSlice = getSlice(ident());
    t.solvedSlice = solvedSlice;
    t.pTS = prune(NT, NS, t.twM, t.slM, 18, 0, solvedSlice);
    t.pFS = prune(NF, NS, t.flM, t.slM, 18, 0, solvedSlice);
    t.pCS = prune(NC, NSP, t.cpM, t.spM, 10, 0, 0);
    t.pUS = prune(NU, NSP, t.udM, t.spM, 10, 0, 0);
    T = t; return t;
  }
  function solveState(st, maxTotal, ms) {
    var t = build(), best = null, t0 = Date.now();
    var tw = getTwist(st), fl = getFlip(st), sl = getSlice(st);
    var path = [], bestLen = maxTotal + 1;
    function phase2(cs) {
      var c0 = rankPerm(cs.cp, 8), u0 = rankPerm(cs.ep.slice(0, 8), 8), s0 = rankPerm(cs.ep.slice(8).map(function (x) { return x - 8; }), 4);
      var lim = bestLen - 1 - path.length; if (lim < 0) return null;
      var p2 = [];
      function dfs(c, u, s, left, last) {
        var h = Math.max(t.pCS[c * NSP + s], t.pUS[u * NSP + s]);
        if (h > left) return false;
        if (c === 0 && u === 0 && s === 0) return true;
        if (left === 0) return false;
        for (var k = 0; k < 10; k++) {
          var mv = P2[k], f = (mv / 3) | 0;
          if (f === last || ((f % 3) === (last % 3) && last >= 0 && f < last)) continue;
          p2.push(mv);
          if (dfs(t.cpM[c * 10 + k], t.udM[u * 10 + k], t.spM[s * 10 + k], left - 1, f)) return true;
          p2.pop();
        }
        return false;
      }
      var h0 = Math.max(t.pCS[c0 * NSP + s0], t.pUS[u0 * NSP + s0]);
      for (var d = h0; d <= lim; d++) { p2.length = 0; if (dfs(c0, u0, s0, d, path.length ? ((path[path.length - 1] / 3) | 0) : -1)) return p2.slice(); }
      return null;
    }
    function dfs1(tw, fl, sl, left, last, cs) {
      if (Date.now() - t0 > ms && best) return;
      var h = Math.max(t.pTS[tw * NS + sl], t.pFS[fl * NS + sl]);
      if (h > left) return;
      if (left === 0) {
        if (tw === 0 && fl === 0 && sl === t.solvedSlice) {
          var r = phase2(cs);
          if (r) { best = path.concat(r); bestLen = best.length; }
        }
        return;
      }
      for (var f = 0; f < 6; f++) {
        if (f === last || (last >= 0 && (f % 3) === (last % 3) && f < last)) continue;
        for (var p = 0; p < 3; p++) {
          var mv = f * 3 + p;
          path.push(mv);
          dfs1(t.twM[tw * 18 + mv], t.flM[fl * 18 + mv], t.slM[sl * 18 + mv], left - 1, f, left > 1 ? cs : mult(cs, MV[mv]));
          path.pop();
          if (best && bestLen <= 18) return;
        }
      }
    }
    // cubie sau khi áp dụng đường đi pha 1: tính khi đến lá
    function dfs1b(tw, fl, sl, left, last, cs) {
      if (best && Date.now() - t0 > ms) return;
      var h = Math.max(t.pTS[tw * NS + sl], t.pFS[fl * NS + sl]);
      if (h > left) return;
      if (left === 0) {
        if (tw === 0 && fl === 0 && sl === t.solvedSlice) { var r = phase2(cs); if (r) { best = path.concat(r); bestLen = best.length; } }
        return;
      }
      for (var f = 0; f < 6; f++) {
        if (f === last || (last >= 0 && (f % 3) === (last % 3) && f < last)) continue;
        for (var p = 0; p < 3; p++) {
          var mv = f * 3 + p; path.push(mv);
          dfs1b(t.twM[tw * 18 + mv], t.flM[fl * 18 + mv], t.slM[sl * 18 + mv], left - 1, f, mult(cs, MV[mv]));
          path.pop();
          if (best && Date.now() - t0 > ms) return;
        }
      }
    }
    var h0 = Math.max(t.pTS[tw * NS + sl], t.pFS[fl * NS + sl]);
    for (var d = h0; d <= 12 && d < bestLen; d++) {
      dfs1b(tw, fl, sl, d, -1, st);
      if (best && Date.now() - t0 > ms) break;
    }
    return best;
  }
  function moveStr(m) { return FACES[(m / 3) | 0] + ['', '2', "'"][m % 3]; }
  function randomState() {
    function shuffle(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    function parity(p) { var s = 0; for (var i = 0; i < p.length; i++) for (var j = i + 1; j < p.length; j++) if (p[i] > p[j]) s++; return s & 1; }
    var c = ident(); c.cp = shuffle(8); c.ep = shuffle(12);
    if (parity(c.cp) !== parity(c.ep)) { var x = c.ep[0]; c.ep[0] = c.ep[1]; c.ep[1] = x; }
    var s = 0, i; for (i = 0; i < 7; i++) { c.co[i] = Math.floor(Math.random() * 3); s += c.co[i]; } c.co[7] = (3 - s % 3) % 3;
    s = 0; for (i = 0; i < 11; i++) { c.eo[i] = Math.floor(Math.random() * 2); s += c.eo[i]; } c.eo[11] = s % 2;
    return c;
  }
  function invertMoves(sol) { return sol.slice().reverse().map(function (m) { var f = (m / 3) | 0, p = m % 3; return f * 3 + (p === 0 ? 2 : p === 2 ? 0 : 1); }); }
  // scramble là nghịch đảo của lời giải
  function scramble(maxTotal, ms) {
    var st = randomState(), sol = solveState(st, maxTotal || 24, ms || 350);
    if (!sol) return null;
    // trạng thái st = (lời giải)^-1 áp dụng cho khối đã giải => scramble = nghịch đảo lời giải
    return invertMoves(sol).map(moveStr).join(' ');
  }
  root.TwoPhase = { build: build, scramble: scramble, solveState: solveState, randomState: randomState, mult: mult, MV: MV, ident: ident, moveStr: moveStr };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = (typeof window !== 'undefined' ? window : globalThis).TwoPhase;
