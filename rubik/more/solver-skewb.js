/* Skewb: mô hình + bộ giải tối ưu (MITM). Góc dưới-trái-sau (DBL) đứng yên. */
(function (g) {
  'use strict';
  var RX = g.RX, s3 = Math.sqrt(3);
  var base = RX.nxnSpec(1);
  var planes = [[1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]].map(function (v, i) { return { n: [v[0] / s3, v[1] / s3, v[2] / s3], d: 0, axis: i }; });
  var spec = { id: 'skewb', name: 'Skewb', faces: base.faces, planes: planes, colors: RX.CUBE_COLORS, inset: 0.9 };
  var P = RX.build(spec);
  var NAMES = ['U', 'R', 'L', 'B'], ENDS = [[1, 1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, -1]].map(function (v) { return [v[0] / s3, v[1] / s3, v[2] / s3]; });
  var MV = {};
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function mv(tok) {
    if (MV[tok]) return MV[tok]; var m = /^([URLB])('?)$/.exec(tok); if (!m) throw new Error('Nước không hợp lệ: ' + tok);
    var k = NAMES.indexOf(m[1]), ax = ENDS[k], ang = (m[2] ? 1 : -1) * 2 * Math.PI / 3;
    var r = RX.makeMove(P, ax, ang, function (c) { return dot(ax, c) > 1e-6; }); r.tok = tok; return (MV[tok] = r);
  }
  var TOK = ['U', "U'", 'R', "R'", 'L', "L'", 'B', "B'"], MS = TOK.map(mv);
  function run(st, toks) { toks.forEach(function (t) { st = RX.apply(st, mv(t)); }); return st; }
  function key(st) { return st.join(''); }
  function same(a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
  var back = null;
  function build() {
    if (back) return; back = {}; var layer = [{ s: P.solved, seq: [], f: -1 }]; back[key(P.solved)] = [];
    for (var d = 1; d <= 6; d++) { var nl = []; layer.forEach(function (e) { MS.forEach(function (m, mi) { var f = mi >> 1; if (f === e.f) return; var ns = RX.apply(e.s, m), kk = key(ns); if (back[kk] !== undefined) return; var seq = [RX.invertTok(TOK[mi])].concat(e.seq); back[kk] = seq; nl.push({ s: ns, seq: seq, f: f }); }); }); layer = nl; }
  }
  function solveOptimal(st) {
    build(); var h0 = back[key(st)]; if (h0) return h0.slice();
    var layer = [{ s: st, seq: [], f: -1 }];
    for (var d = 1; d <= 6; d++) { var nl = []; for (var a = 0; a < layer.length; a++) { var e = layer[a]; for (var mi = 0; mi < 8; mi++) { var f = mi >> 1; if (f === e.f) continue; var ns = RX.apply(e.s, MS[mi]), kk = key(ns), seq = e.seq.concat(TOK[mi]), hit = back[kk]; if (hit) return seq.concat(hit); nl.push({ s: ns, seq: seq, f: f }); } } layer = nl; }
    return null;
  }
  function validate(st) {
    var cnt = [0, 0, 0, 0, 0, 0], q;
    for (q = 0; q < P.n; q++) { if (st[q] > 5) return 'Còn ô chưa tô màu.'; cnt[st[q]]++; }
    for (q = 0; q < 6; q++) if (cnt[q] !== 5) return 'Mỗi màu phải có đúng 5 ô (màu ' + (q + 1) + ' có ' + cnt[q] + ').';
    for (var pi = 0; pi < P.pieces.length; pi++) { var pc = P.pieces[pi]; if (pc.length === 3) { var c = pc.map(function (x) { return st[x]; }); if (c[0] === c[1] || c[1] === c[2] || c[0] === c[2]) return 'Một góc có hai ô cùng màu.'; if (Math.floor(c[0] / 2) === Math.floor(c[1] / 2) || Math.floor(c[1] / 2) === Math.floor(c[2] / 2) || Math.floor(c[0] / 2) === Math.floor(c[2] / 2)) return 'Một góc có hai màu đối diện nhau, không hợp lệ.'; } }
    var bad = false; P.st.forEach(function (x, i) { if (x.c[0] < 0 && x.c[1] < 0 && x.c[2] < 0 && P.pieces[x.piece].length === 3 && st[i] !== P.solved[i]) bad = true; });
    if (bad) return 'Góc dưới-trái-sau (DBL) là mốc đứng yên, phải có màu trắng, xanh dương, đỏ đúng như khối đã giải. Hãy xoay khối trong tay cho đúng mốc.';
    return null;
  }
  function solveSteps(st) { var o = solveOptimal(st); if (!o) return null; return { solved: true, steps: [{ title: 'Lời giải ngắn nhất (' + o.length + ' nước)', toks: o }] }; }
  function target() { return P.solved; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function scramble() { var out = [], last = -1; while (out.length < 10) { var m = rnd(8), f = m >> 1; if (f === last) continue; last = f; out.push(TOK[m]); } return out; }
  RX.sameState = same;
  g.SSK = { P: P, mv: mv, run: run, validate: validate, solveSteps: solveSteps, solveOptimal: solveOptimal, target: target, scramble: scramble, TOK: TOK };
  if (typeof module !== 'undefined') module.exports = g.SSK;
})(typeof window !== 'undefined' ? window : globalThis);
