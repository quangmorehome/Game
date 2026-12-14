/* Pyraminx: mô hình + bộ giải (MITM tối ưu trên các nước 2 lớp, đỉnh xử lý riêng) */
(function (g) {
  'use strict';
  var RX = g.RX;
  var R0 = 1.7320508075688772, rho = R0 * 2 * Math.SQRT2 / 3, yb = -R0 / 3, c30 = Math.cos(Math.PI / 6);
  var V = [[0, R0, 0], [-c30 * rho, yb, 0.5 * rho], [c30 * rho, yb, 0.5 * rho], [0, yb, -rho]]; // U, L, R, B
  var NAMES = ['U', 'L', 'R', 'B'];
  var D1 = 5 * R0 / 9, D2 = R0 / 9;
  var AX = V.map(function (v) { return [v[0] / R0, v[1] / R0, v[2] / R0]; });
  var faces = [], planes = [];
  for (var k = 0; k < 4; k++) {
    var vs = [0, 1, 2, 3].filter(function (j) { return j !== k; }).map(function (j) { return V[j]; });
    faces.push({ verts: vs, color: k });
    planes.push({ n: AX[k], d: D1, axis: k }); planes.push({ n: AX[k], d: D2, axis: k });
  }
  var spec = { id: 'pyraminx', name: 'Pyraminx', faces: faces, planes: planes, colors: ['#f2c500', '#d92b3a', '#1f5fe0', '#1faa55'], inset: 0.86 };
  var P = RX.build(spec);
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  // phân loại ô
  var tipOf = [], axOf = [], i, j;
  for (i = 0; i < P.n; i++) {
    var s = P.st[i], best = -1, bd = -9;
    for (k = 0; k < 4; k++) { var h = dot(AX[k], s.c); if (h > bd) { bd = h; best = k; } }
    tipOf[i] = (bd > D1 + 1e-6) ? best : -1;
    axOf[i] = (tipOf[i] < 0 && P.pieces[s.piece].length === 3) ? best : -1;
  }
  var nonTip = []; for (i = 0; i < P.n; i++) if (tipOf[i] < 0) nonTip.push(i);
  var MV = {};
  function mvTok(tok) {
    var m = /^([ULRBulrb])('?)$/.exec(tok); if (!m) throw new Error('Nước không hợp lệ: ' + tok);
    var key = tok; if (MV[key]) return MV[key];
    var k = NAMES.indexOf(m[1].toUpperCase()), tip = m[1] === m[1].toLowerCase(), thr = tip ? D1 : D2, ang = (m[2] ? 1 : -1) * 2 * Math.PI / 3;
    var mvv = RX.makeMove(P, AX[k], ang, function (c) { return dot(AX[k], c) > thr; }); mvv.tok = tok; MV[key] = mvv; return mvv;
  }
  var BIG = ['U', "U'", 'L', "L'", 'R', "R'", 'B', "B'"], bigMv = BIG.map(mvTok);
  function run(st, toks) { toks.forEach(function (t) { st = RX.apply(st, mvTok(t)); }); return st; }
  function keyOf(st) { var h = ''; for (var q = 0; q < nonTip.length; q++) h += st[nonTip[q]]; return h; }
  function same(a, b) { for (var q = 0; q < a.length; q++) if (a[q] !== b[q]) return false; return true; }
  var back = null;
  function build() {
    if (back) return; back = {}; var layer = [{ s: P.solved, seq: [], f: -1 }]; back[keyOf(P.solved)] = [];
    for (var d = 1; d <= 6; d++) { var nl = []; layer.forEach(function (e) { bigMv.forEach(function (m, mi) { var f = mi >> 1; if (f === e.f) return; var ns = RX.apply(e.s, m), kk = keyOf(ns); if (back[kk] !== undefined) return; var seq = [BIG[mi]].concat(e.seq); back[kk] = seq; nl.push({ s: ns, seq: seq, f: f }); }); }); layer = nl; }
  }
  // back[key] = chuỗi nước đưa trạng thái đó về đã giải (đã nghịch đảo thứ tự: seq là lời giải)
  // Lưu ý: BFS tiến từ solved bằng m cho ns; để về solved từ ns ta cần m^-1 rồi tiếp seq cũ → seq = [inv(m)] ... nên ta dựng lại như dưới.
  function build2() {
    if (back) return; back = {}; var layer = [{ s: P.solved, seq: [], f: -1 }]; back[keyOf(P.solved)] = [];
    for (var d = 1; d <= 6; d++) { var nl = []; layer.forEach(function (e) { bigMv.forEach(function (m, mi) { var f = mi >> 1; if (f === e.f) return; var ns = RX.apply(e.s, m), kk = keyOf(ns); if (back[kk] !== undefined) return; var seq = [RX.invertTok(BIG[mi])].concat(e.seq); back[kk] = seq; nl.push({ s: ns, seq: seq, f: f }); }); }); layer = nl; }
  }
  function solveBig(st) { // tối ưu trên nước 2 lớp, bỏ qua đỉnh
    build2(); var h0 = back[keyOf(st)]; if (h0) return h0.slice();
    var layer = [{ s: st, seq: [], f: -1 }];
    for (var d = 1; d <= 6; d++) { var nl = []; for (var a = 0; a < layer.length; a++) { var e = layer[a]; for (var mi = 0; mi < 8; mi++) { var f = mi >> 1; if (f === e.f) continue; var ns = RX.apply(e.s, bigMv[mi]), kk = keyOf(ns), seq = e.seq.concat(BIG[mi]), hit = back[kk]; if (hit) return seq.concat(hit); nl.push({ s: ns, seq: seq, f: f }); } } layer = nl; }
    return null;
  }
  // đỉnh: xoay đỉnh k sao cho khớp màu với ô trục (axial) cùng mặt
  function tipSteps(st) {
    var toks = [];
    for (var k = 0; k < 4; k++) {
      var cand = [[], [NAMES[k].toLowerCase()], [NAMES[k].toLowerCase() + "'"]];
      for (var c = 0; c < 3; c++) { var s2 = run(st, cand[c]), ok = true; for (i = 0; i < P.n && ok; i++) if (tipOf[i] === k) { var f = P.st[i].face, m = -1; for (j = 0; j < P.n; j++) if (axOf[j] === k && P.st[j].face === f) m = j; if (m >= 0 && s2[i] !== s2[m]) ok = false; } if (ok) { toks = toks.concat(cand[c]); st = s2; break; } }
    }
    return { toks: toks, state: st };
  }
  function validate(st) {
    var cnt = [0, 0, 0, 0], q;
    for (q = 0; q < P.n; q++) { if (st[q] > 3) return 'Còn ô chưa tô màu.'; cnt[st[q]]++; }
    for (q = 0; q < 4; q++) if (cnt[q] !== 9) return 'Mỗi màu phải có đúng 9 ô (màu ' + (q + 1) + ' có ' + cnt[q] + ').';
    var seen = {};
    for (var pi = 0; pi < P.pieces.length; pi++) {
      var pc = P.pieces[pi], cols = pc.map(function (x) { return st[x]; }).sort().join(''), want = pc.map(function (x) { return P.solved[x]; }).sort().join('');
      if (pc.length === 3) { if (cols !== want && !isThree(cols)) return 'Một mảnh ba ô có màu không hợp lệ.'; }
      else { var k2 = cols; if (cols[0] === cols[1]) return 'Một cạnh có hai ô cùng màu, không hợp lệ.'; seen[k2] = (seen[k2] || 0) + 1; if (seen[k2] > 1) return 'Có hai cạnh giống hệt nhau (màu ' + cols + '), không hợp lệ.'; }
    }
    return null;
  }
  function isThree(c) { return c[0] !== c[1] && c[1] !== c[2]; }
  function solveSteps(st) {
    var steps = [], t = tipSteps(st); steps.push({ title: 'Bước 1 · Xoay bốn đỉnh (chữ thường) cho khớp màu với tâm bên dưới', toks: t.toks });
    var big = solveBig(t.state); if (!big) return null;
    steps.push({ title: 'Bước 2 · Giải phần còn lại (cạnh và tâm) bằng các nước hai lớp, lời giải ngắn nhất', toks: big });
    var fin = run(t.state, big); return { steps: steps, solved: same(fin, P.solved) };
  }
  function solveOptimal(st) { var r = solveSteps(st); return r && r.solved ? r.steps[0].toks.concat(r.steps[1].toks) : null; }
  function target() { return P.solved; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function scramble() { var out = [], last = -1; while (out.length < 11) { var m = rnd(8), f = m >> 1; if (f === last) continue; last = f; out.push(BIG[m]); } for (var k = 0; k < 4; k++) { var r = rnd(3); if (r) out.push(NAMES[k].toLowerCase() + (r === 2 ? "'" : '')); } return out; }
  RX.sameState = same;
  g.SPY = { P: P, mv: mvTok, run: run, solveBig: solveBig, tipSteps: tipSteps, validate: validate, solveSteps: solveSteps, solveOptimal: solveOptimal, target: target, scramble: scramble, tipOf: tipOf, axOf: axOf, nonTip: nonTip, BIG: BIG, keyOf: keyOf };
  if (typeof module !== 'undefined') module.exports = g.SPY;
})(typeof window !== 'undefined' ? window : globalThis);
