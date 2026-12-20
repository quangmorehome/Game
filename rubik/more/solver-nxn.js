/* Bộ giải 4×4 theo phương pháp giảm: tâm → ghép cạnh → như 3×3 (+ parity).
   Cạnh: hoán vị vòng 3 mảnh có gán nhãn. Hai mảnh cạnh cùng màu coi như đổi chỗ được, nên chọn cách gán cho hoán vị chẵn. */
(function (g) {
  'use strict';
  var RX = g.RX;
  function create(P, N) {
    var Reducer = g.Reducer, TP = g.TwoPhase, C3 = g.Cube3;
    var R = new Reducer(P, N), P3 = RX.build(RX.nxnSpec(3)), c3 = C3.make(P3);
    function mvk(t) { return RX.nxnMove(P, t); }
    function runT(st, toks) { for (var i = 0; i < toks.length; i++) st = RX.apply(st, mvk(toks[i])); return st; }
    var big = 0; P.st.forEach(function (t) { big = Math.max(big, Math.abs(t.c[0]), Math.abs(t.c[1]), Math.abs(t.c[2])); }); var bigC = 0; P.st.forEach(function (t) { var m = 0; [0,1,2].forEach(function (k) { if (Math.abs(t.n[k]) < .5) m = Math.max(m, Math.abs(t.c[k])); }); bigC = Math.max(bigC, m); }); big = bigC;
    var M3 = [];
    P3.st.forEach(function (s, j) {
      var ax = s.n.findIndex(function (v) { return Math.abs(v) > .5; }), tang = [0, 1, 2].filter(function (a) { return a !== ax; });
      if (tang.every(function (a) { return Math.abs(s.c[a]) < 1e-6; })) { M3[j] = -1; return; }
      var found = -1;
      P.st.forEach(function (t, i) {
        if (t.face !== s.face || found >= 0) return; var ok = true;
        tang.forEach(function (a) { var v = s.c[a], w = t.c[a] / big; if (Math.abs(v) < 1e-6) { if (N % 2 ? !(Math.abs(w) < 1e-6) : !(Math.abs(w) < .6 && w > 0)) ok = false; } else if (!(Math.abs(w) > .9 && Math.sign(w) === Math.sign(v))) ok = false; });
        if (ok) found = i;
      });
      M3[j] = found;
    });
    /* ---- cạnh (wing) ---- */
    var slots = [], slotOf = {};
    var mids = [];
    P.pieces.forEach(function (pc) { if (pc.length === 2) { var s = pc.slice().sort(function (a, b) { return a - b; }); var isMid = [0, 1, 2].some(function (k) { return Math.abs(P.st[s[0]].c[k]) < 1e-6 && Math.abs(P.st[s[1]].c[k]) < 1e-6; }); if (isMid) { mids.push(s); return; } slotOf[s[0]] = slotOf[s[1]] = slots.length; slots.push(s); } });
    function midTarget(st, target) { /* cạnh giữa (khối lẻ) giữ nguyên, cạnh bên phải ghép theo nó */
      var t = new Uint8Array(target);
      slots.forEach(function (sl) { var fa = P.st[sl[0]].face, fb = P.st[sl[1]].face; mids.forEach(function (m) { var f0 = P.st[m[0]].face, f1 = P.st[m[1]].face; if ((f0 === fa && f1 === fb) || (f0 === fb && f1 === fa)) { m.forEach(function (x) { if (P.st[x].face === fa) t[sl[0]] = st[x]; else t[sl[1]] = st[x]; }); } }); });
      return t;
    }
    var A = null, TRI = null;
    function prep() {
      if (A) return; A = {}; TRI = {};
      var db = R.buildDB('edge');
      db.entries.forEach(function (e) {
        var m = {}, bad = false;
        e.from.forEach(function (f, k) { var s1 = slotOf[f], s2 = slotOf[e.to[k]]; if (s1 === undefined || s2 === undefined) { bad = true; return; } m[s1] = s2; var key = s1 + ',' + s2; A[key] = A[key] || {}; A[key][f] = e.to[k]; });
        if (bad) return; var xs = Object.keys(m); if (xs.length !== 3) return;
        var x = +xs[0], y = m[x], z = m[y], ks = [[x, y, z], [y, z, x], [z, x, y]];
        ks.forEach(function (k) { var key = k.join(','); if (!TRI[key] || TRI[key].toks.length > e.toks.length) TRI[key] = e; });
      });
    }
    function wings(st, target) {
      prep(); var n = slots.length, sig = new Array(n), s, d, i, j;
      function al(s0, d0) { if (s0 === d0) { var o = {}; slots[s0].forEach(function (x) { o[x] = x; }); return o; } return A[s0 + ',' + d0]; }
      function valid(s0, d0) { var a = al(s0, d0); if (!a) return false; return slots[s0].every(function (x) { return st[x] === target[a[x]]; }); }
      var cand = []; for (s = 0; s < n; s++) { cand[s] = []; for (d = 0; d < n; d++) if (valid(s, d)) cand[s].push(d); if (!cand[s].length) {create.fail=1;create.failSlot=s;return null;} }
      var owner = {};
      function aug(s0, seen) { for (var k = 0; k < cand[s0].length; k++) { var d0 = cand[s0][k]; if (seen[d0]) continue; seen[d0] = 1; if (owner[d0] === undefined || aug(owner[d0], seen)) { owner[d0] = s0; return true; } } return false; }
      for (s = 0; s < n; s++) if (!aug(s, {})) {create.fail=2;return null;}
      for (d in owner) sig[owner[d]] = +d;
      function parity() { var seen = {}, c = 0; for (var q = 0; q < n; q++) if (!seen[q]) { var x = q, L = 0; while (!seen[x]) { seen[x] = 1; x = sig[x]; L++; } c += L - 1; } return c & 1; }
      create.dbg={cs:cand.map(function(c){return c.join('/')}).join(' '),sig:sig.join(',')};
      if (parity()) {
        var done = false, pass;
        for (pass = 0; pass < 2 && !done; pass++) for (i = 0; i < n && !done; i++) for (j = i + 1; j < n && !done; j++) {
          if (pass === 0 && sig[i] === i && sig[j] === j) continue;
          if (cand[i].indexOf(sig[j]) >= 0 && cand[j].indexOf(sig[i]) >= 0) { var t = sig[i]; sig[i] = sig[j]; sig[j] = t; done = true; }
        }
        if (!done || parity()) return 'odd';
      }
      return execSigma(sig);
    }
    function execSigma(sig) {
      var n = slots.length, s, i;
      var cycles = [], seen = {};
      for (s = 0; s < n; s++) if (!seen[s] && sig[s] !== s) { var cyc = [], x = s; while (!seen[x]) { seen[x] = 1; cyc.push(x); x = sig[x]; } cycles.push(cyc); }
      var macs = [], twos = [];
      cycles.forEach(function (c) {
        while (c.length >= 3) { macs.push([c[0], c[1], c[2]]); c = [c[0]].concat(c.slice(3)); }
        if (c.length === 2) twos.push(c);
      });
      if (twos.length % 2) {create.fail=4;return null;}
      for (i = 0; i < twos.length; i += 2) { var a = twos[i][0], b = twos[i][1], c = twos[i + 1][0], dd = twos[i + 1][1]; macs.push([a, b, c]); macs.push([a, dd, c]); }
      var toks = [];
      for (i = 0; i < macs.length; i++) { var e = TRI[macs[i].join(',')]; if (!e) {create.fail=5;create.failKey=macs[i].join(',');return null;} e.toks.forEach(function (t) { toks.push(t); }); }
      return toks;
    }
    function par(p) { var s = 0, i, j; for (i = 0; i < p.length; i++) for (j = i + 1; j < p.length; j++) if (p[i] > p[j]) s++; return s & 1; }
    function cubOk(cu) { if (!cu) return false; var a = 0, b = 0; cu.co.forEach(function (v) { a += v; }); cu.eo.forEach(function (v) { b += v; }); return a % 3 === 0 && b % 2 === 0 && par(cu.cp) === par(cu.ep); }
    function check(st, target, kind) { for (var i = 0; i < P.n; i++) if (R.kind[i] === kind && (kind !== 'edge' || slotOf[i] !== undefined) && st[i] !== target[i]) return false; return true; }
    var PAR = ["Rw2 U2 Rw2 Uw2 Rw2 Uw2", "Rw2 B2 U2 Lw U2 Rw' U2 Rw U2 F2 Rw F2 Lw' B2 Rw2", "Rw U2 Rw U2 Rw' U2 Rw U2 Rw U2 Rw2 U2 Rw'"];
    function cubOf(st, tg) { var s3 = new Uint8Array(P3.n); P3.st.forEach(function (s, j) { s3[j] = M3[j] < 0 ? s.face : tg.indexOf(st[M3[j]]); }); return c3.toCubies(s3); }
    function parityFix(st, tg) {
      prep(); var n = slots.length, e1, e2, byEdge = {};
      slots.forEach(function (sl, i) { var k = sl.map(function (x) { return P.st[x].face + ':' + Math.round(P.st[x].c[0] * 100) + ',' + Math.round(P.st[x].c[1] * 100) + ',' + Math.round(P.st[x].c[2] * 100); }); (byEdge[Math.round(P.st[sl[0]].c[0] * 4 / 3) + '|' + P.pieces.length] = byEdge[Math.round(P.st[sl[0]].c[0] * 4 / 3) + '|' + P.pieces.length] || []).push(i); });
      /* nhóm hai mảnh cùng cạnh: cùng cặp mặt */
      var groups = {}; slots.forEach(function (sl, i) { var k = sl.map(function (x) { return P.st[x].face; }).sort().join(''); (groups[k] = groups[k] || []).push(i); });
      var keys = Object.keys(groups).filter(function (k) { return groups[k].length === 2; }), best = null;
      for (var x = 0; x < keys.length; x++) for (var y = x + 1; y < keys.length; y++) for (var c = 0; c < 2; c++) {
        var A1 = groups[keys[x]], B1 = groups[keys[y]], sig = []; for (var i = 0; i < n; i++) sig[i] = i;
        sig[A1[0]] = B1[c]; sig[B1[c]] = A1[0]; sig[A1[1]] = B1[1 - c]; sig[B1[1 - c]] = A1[1];
        var tk = execSigma(sig); if (!tk) continue;
        var cu = cubOf(runT(st, tk), tg); if (cubOk(cu) && (!best || tk.length < best.length)) best = tk;
        if (best && best.length < 60) return best;
      }
      return best;
    }
    function fixedScheme(st) { var t = []; P.st.forEach(function (s, i) { if (t[s.face] === undefined && [0, 1, 2].every(function (k) { return Math.abs(s.c[k]) < 1e-6 || Math.abs(s.n[k]) > .5; })) t[s.face] = st[i]; }); return t; }
    function solve(st0) {
      var steps = [], st = new Uint8Array(st0), tg = N % 2 ? fixedScheme(st) : R.bestScheme(st), target = R.targetFor(tg), tries, r, odd = N % 2;
      var all = [];
      function note(title, toks, text) { if (toks.length) { steps.push({ title: title, toks: toks, note: text }); } st = runT(st, toks); }
      for (tries = 0; tries < 6; tries++) {
        r = R.solveOrbit(st, "center", target); if (!r.ok) { create.why='center'; return null; } note(tries ? 'Dựng lại tâm' : 'Bước 1: dựng 6 tâm', r.toks, 'Mỗi mặt có đủ 4 ô tâm cùng màu.');
        var w = wings(st, odd ? midTarget(st, target) : target);
        if (w === 'odd') { note('Chỉnh chẵn lẻ cạnh', ['2R'], 'Xoay lớp giữa một lần để số mảnh cạnh cần hoán vị trở thành chẵn, rồi dựng lại tâm.'); r = R.solveOrbit(st, 'center', target); if (!r.ok) { create.why='center2'; return null; } note('Dựng lại tâm', r.toks, ''); w = wings(st, odd ? midTarget(st, target) : target); }
        if (!w || w === 'odd') { create.why='wings ' + w + ' ' + create.fail; return null; } note(tries ? 'Ghép lại cạnh' : 'Bước 2: ghép 12 cạnh đôi', w, 'Mỗi cạnh gồm hai mảnh cùng màu ghép thành một.');
        if (!check(st, target, 'center') || !check(st, odd ? midTarget(st, target) : target, 'edge')) { create.why='check'; return null; }
        var s3 = new Uint8Array(P3.n); P3.st.forEach(function (s, j) { s3[j] = M3[j] < 0 ? s.face : tg.indexOf(st[M3[j]]); });
        var cu = c3.toCubies(s3), sol = null;
        if (cubOk(cu)) { TP.build(); sol = TP.solveState(cu, 25, 900); }
        if (sol) { var t3 = sol.map(TP.moveStr); note('Bước 3: giải như khối 3×3', t3, 'Chỉ xoay các mặt ngoài, các cạnh đã ghép nên coi như khối 3×3.'); return { solved: true, steps: steps, state: st, ok: R.targetFor ? true : true }; }
        var fx = parityFix(st, tg); if (!fx) { create.why = 'parityfix'; return null; }
        note('Parity PLL (lỗi riêng của 4×4)', fx, 'Đổi chỗ hai cạnh đôi (hoán vị hai cặp mảnh) để khối 3×3 hợp lệ.');
        cu = cubOf(st, tg); sol = cubOk(cu) ? TP.solveState(cu, 25, 900) : null;
        if (!sol) { create.why = 'after parity'; return null; }
        note('Bước 3: giải như khối 3×3', sol.map(TP.moveStr), 'Chỉ xoay các mặt ngoài, các cạnh đã ghép nên coi như khối 3×3.'); return { solved: true, steps: steps, state: st };
      }
      return null;
    }
    return { cubOk: cubOk, solve: solve, R: R, runT: runT, wings: wings, M3: M3 };
  }
  g.NxNSolve = { create: create };
  if (typeof module !== 'undefined') module.exports = g.NxNSolve;
})(typeof window !== 'undefined' ? window : globalThis);
