/* Bộ giải NxN theo phương pháp "giảm": tâm → cạnh → như 3x3. Dựa trên cơ sở dữ liệu các nước hoán vị vòng 3 ô (commutator) sinh từ lõi hình học. */
(function (g) {
  'use strict';
  var RX = g.RX;
  var FACE_L = 'UDFBRL';
  function Reducer(P, N) {
    this.P = P; this.N = N; var self = this;
    this.kind = []; this.okey = [];
    P.st.forEach(function (s, i) {
      var pc = P.pieces[s.piece].length, ab = s.c.map(function (v) { return Math.round(Math.abs(v) * 1000) / 1000; }).sort(function (a, b) { return a - b; });
      self.kind[i] = pc === 3 ? 'corner' : pc === 2 ? 'edge' : 'center';
      self.okey[i] = self.kind[i] + ':' + ab.join(',');
    });
    this.orbits = {}; P.st.forEach(function (s, i) { var k = self.okey[i]; (self.orbits[k] = self.orbits[k] || []).push(i); });
    this.T = this.moveList();
    this.db = {};
    this.schemes = this.makeSchemes();
  }
  var R = Reducer.prototype;
  R.moveList = function () {
    var N = this.N, out = [], faces = ['U', 'D', 'L', 'R', 'F', 'B'], suf = ['', '2', "'"];
    faces.forEach(function (f) { suf.forEach(function (s) { out.push(f + s); }); });
    for (var d = 2; d <= Math.floor(N / 2) + (N % 2 ? 0 : 0); d++) faces.forEach(function (f) { suf.forEach(function (s) { out.push(d + f + s); }); });
    for (d = 2; d <= Math.floor(N / 2); d++) faces.forEach(function (f) { suf.forEach(function (s) { out.push((d > 2 ? d : '') + f + 'w' + s); }); });
    if (N % 2) { ['M', 'E', 'S'].forEach(function (f) { suf.forEach(function (s) { out.push(f + s); }); }); }
    return out;
  };
  R.mv = function (t) { return RX.nxnMove(this.P, t).perm; };
  R.makeSchemes = function () { // 24 phép xoay của bảng màu chuẩn
    var P = this.P, seen = {}, out = [], q = [[0, 1, 2, 3, 4, 5]];
    function face(s) { var a = []; for (var f = 0; f < 6; f++) { for (var i = 0; i < P.n; i++) if (P.st[i].face === f) { a.push(s[i]); break; } } return a; }
    var rot = ['x', 'y'].map(function (t) { return RX.nxnMove(P, t); });
    var starts = [P.solved];
    seen[face(P.solved).join()] = 1; out.push(face(P.solved));
    for (var k = 0; k < starts.length; k++) rot.forEach(function (m) { var s = RX.apply(starts[k], m), f = face(s), key = f.join(); if (!seen[key]) { seen[key] = 1; out.push(f); starts.push(s); } });
    return out; // mỗi phần tử: màu của mặt U,D,F,B,R,L
  };
  /* ---- cơ sở dữ liệu hoán vị vòng ---- */
  R.buildDB = function (kindKey) {
    var maxMv = kindKey === 'center' ? 3 : 6; // kindKey: 'center' hoặc 'edge'
    if (this.db[kindKey]) return this.db[kindKey];
    var P = this.P, T = this.T, self = this, set = {}, okey = this.okey, kind = this.kind;
    this.orbits; var isK = function (i) { return kind[i] === kindKey; };
    var inv = RX.invertTok, perms = {}; T.forEach(function (t) { perms[t] = self.mv(t); });
    var ip = {}; T.forEach(function (t) { ip[t] = RX.invertPerm(perms[t]); });
    var base = {};
    function seq(toks) { var p = null; for (var k = 0; k < toks.length; k++) { var m = perms[toks[k]] || self.mv(toks[k]); if (!perms[toks[k]]) perms[toks[k]] = m; p = p ? RX.compose(p, m) : m.slice(); } return p; }
    function consider(toks) {
      var p = seq(toks), mv = [], i;
      for (i = 0; i < P.n; i++) if (p[i] !== i) { if (!isK(i) || mv.length > maxMv) return; mv.push(i); }
      if (!mv.length || mv.length > maxMv) return;
      var o = okey[mv[0]]; for (i = 1; i < mv.length; i++) if (okey[mv[i]] !== o) return;
      var key = mv.join(',') + ':' + mv.map(function (j) { return p[j]; }).join(',');
      if (!base[key] || base[key].toks.length > toks.length) base[key] = { toks: toks, from: mv, to: mv.map(function (j) { return p[j]; }) };
    }
    var x, y, z;
    for (var a = 0; a < T.length; a++) for (var b = 0; b < T.length; b++) {
      x = T[a]; y = T[b]; if (x[x.length - 1] === "'" ? false : false) continue;
      consider([x, y, inv(x), inv(y)]);
      for (var c = 0; c < T.length; c++) { z = T[c]; consider([x, y, inv(x), z, x, inv(y), inv(x), inv(z)]); }
    }
    // dịch chuyển bằng nước chuẩn bị: s · macro · s^-1
    var all = {}, list = [];
    function add(e) { var k = e.from.join(',') + ':' + e.to.join(','); if (!all[k] || all[k].toks.length > e.toks.length) { if (!all[k]) list.push(null); all[k] = e; } }
    Object.keys(base).forEach(function (k) { add(base[k]); });
    function conj(e, s) {
      var pm = perms[s], pi = ip[s], from = [], to = [];
      // nội dung ở x → pm[x]; macro chuyển pm[x] → to; rồi s^-1 đưa về pi[to]
      var map = {}; e.from.forEach(function (f, k) { map[f] = e.to[k]; });
      e.from.forEach(function (f) { var x = pi[f]; from.push(x); to.push(pi[map[f]]); });
      // chuẩn hoá thứ tự theo from tăng dần
      var idx = from.map(function (_, k) { return k; }).sort(function (a, b) { return from[a] - from[b]; });
      return { toks: [s].concat(e.toks, [inv(s)]), from: idx.map(function (k) { return from[k]; }), to: idx.map(function (k) { return to[k]; }) };
    }
    var lvl = Object.keys(all).map(function (k) { return all[k]; });
    for (var round = 0; round < 2; round++) {
      var next = [];
      lvl.forEach(function (e) { T.forEach(function (s) { var ne = conj(e, s), k = ne.from.join(',') + ':' + ne.to.join(','); if (!all[k]) { all[k] = ne; next.push(ne); } else if (all[k].toks.length > ne.toks.length) { all[k] = ne; } }); });
      lvl = next; if (all && Object.keys(all).length > 60000) break;
    }
    var entries = Object.keys(all).map(function (k) { return all[k]; });
    var idx2 = {}; entries.forEach(function (e, n) { e.to.forEach(function (t) { (idx2[t] = idx2[t] || []).push(n); }); });
    var db = { entries: entries, idx: idx2 }; this.db[kindKey] = db; return db;
  };

  /* ---- giải tâm / cạnh bằng hoán vị vòng ---- */
  R.bestScheme = function (state) {
    var best = null, bs = -1, self = this;
    this.schemes.forEach(function (sc) { var n = 0; for (var i = 0; i < self.P.n; i++) if (self.kind[i] === 'center' && state[i] === sc[self.P.st[i].face]) n++; if (n > bs) { bs = n; best = sc; } });
    return best;
  };
  R.solveOrbit = function (state, kindKey, target, maxIter) {
    var db = this.buildDB(kindKey), P = this.P, self = this, toks = [], it = 0, slots = [], i;
    for (i = 0; i < P.n; i++) if (this.kind[i] === kindKey) slots.push(i);
    var cur = new Uint8Array(state), seed = 12345;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    maxIter = maxIter || 400;
    while (it++ < maxIter) {
      var wrong = slots.filter(function (j) { return cur[j] !== target[j]; });
      if (!wrong.length) return { state: cur, toks: toks, ok: true };
      var best = null, bg = -1e9, bl = 1e9, tried = 0, cand = {};
      wrong.forEach(function (w) { (db.idx[w] || []).forEach(function (n) { cand[n] = 1; }); });
      Object.keys(cand).forEach(function (n) {
        var e = db.entries[n], gain = 0, k;
        for (k = 0; k < e.to.length; k++) { var before = cur[e.to[k]] === target[e.to[k]], after = cur[e.from[k]] === target[e.to[k]]; gain += (after ? 1 : 0) - (before ? 1 : 0); }
        if (gain > bg || (gain === bg && e.toks.length < bl)) { bg = gain; bl = e.toks.length; best = e; }
      });
      if (!best) return { state: cur, toks: toks, ok: false };
      if (bg <= 0) { // kẹt: thử một nước ngẫu nhiên không làm xấu đi
        var keys = Object.keys(cand), pick = null, tries = 0;
        while (tries++ < 200 && !pick) { var e2 = db.entries[keys[(rnd() * keys.length) | 0]], g2 = 0; for (var k2 = 0; k2 < e2.to.length; k2++) g2 += (cur[e2.from[k2]] === target[e2.to[k2]] ? 1 : 0) - (cur[e2.to[k2]] === target[e2.to[k2]] ? 1 : 0); if (g2 >= 0) pick = e2; }
        if (!pick) return { state: cur, toks: toks, ok: false }; best = pick;
      }
      // áp dụng
      best.toks.forEach(function (t) { cur = RX.apply(cur, RX.nxnMove(P, t)); toks.push(t); });
    }
    return { state: cur, toks: toks, ok: false };
  };
  R.targetFor = function (scheme, swapLines) {
    var P = this.P, self = this, t = new Uint8Array(P.n);
    P.st.forEach(function (s, i) { t[i] = scheme[s.face]; });
    if (swapLines) { // đổi chỗ cặp cạnh UF và UB: ô mặt F của đường UF mang màu mặt B và ngược lại
      var N = self.N;
      P.st.forEach(function (s, i) {
        if (self.kind[i] !== 'edge') return;
        var c = s.c, fcs = s.face;
        if (Math.abs(c[1] - 1) < 1e-6 || c[1] > 0.5) { /* có thể thuộc mặt U */ }
      });
    }
    return t;
  };

  R.PARITY4 = "Rw2 U2 Rw2 Uw2 Rw2 Uw2";
  // tâm + cạnh với khởi động lại ngẫu nhiên và công thức parity khi cần
  R.solveAll = function (state, target, opt) {
    opt = opt || {};
    var P = this.P, self = this, toks = [], cur = new Uint8Array(state), log = [], tries, i;
    function run(a) { a.forEach(function (t) { cur = RX.apply(cur, RX.nxnMove(P, t)); toks.push(t); }); }
    function orbit(kind) {
      var res = self.solveOrbit(cur, kind, target); cur = res.state; res.toks.forEach(function (t) { toks.push(t); }); return res.ok;
    }
    var centersOk = orbit('center');
    var edgeKinds = this.edgeKinds || ['edge'];
    function wings() { var ok = true; edgeKinds.forEach(function (k) { var r = self.solveOrbit(cur, k, target); cur = r.state; r.toks.forEach(function (t) { toks.push(t); }); if (!r.ok) ok = false; }); return ok; }
    var ok = wings(), parityUsed = false;
    if (!ok) {
      var T = this.T.filter(function (t) { return !/^[xyzMES]/.test(t); });
      var M = RX.parseAlg(this.PARITY4), a, b, c;
      function wrong(st) { var w = 0; for (var q = 0; q < P.n; q++) if (self.kind[q] === 'edge' && st[q] !== target[q]) w++; return w; }
      if (!this._setups) { var ss = [[]]; T.forEach(function (x) { ss.push([x]); T.forEach(function (y) { ss.push([x, y]); }); }); this._setups = ss; }
      var db = this.buildDB('edge'), rnd = (opt.seed || 1) * 7919 + 17;
      for (c = 0; c < 60 && !ok; c++) {
        var best = null, bestW = wrong(cur);
        this._setups.forEach(function (su) {
          var sq = su.concat(M, su.slice().reverse().map(RX.invertTok)), st = cur;
          sq.forEach(function (t) { st = RX.apply(st, RX.nxnMove(P, t)); });
          var w = wrong(st); if (w < bestW) { bestW = w; best = sq; }
        });
        if (best) { run(best); parityUsed = true; orbit('center'); ok = wings(); }
        else { rnd = (rnd * 1103515245 + 12345) & 0x7fffffff; run(db.entries[rnd % db.entries.length].toks); ok = wings(); }
      }
    }
    var cOk = true; for (i = 0; i < P.n; i++) if (this.kind[i] === 'center' && cur[i] !== target[i]) cOk = false;
    return { state: cur, toks: toks, ok: ok && cOk, parityUsed: parityUsed };
  };
  g.Reducer = Reducer;
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.Reducer;
