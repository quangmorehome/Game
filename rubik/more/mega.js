/* Megaminx: mô hình 12 mặt ngũ giác, mỗi mặt một mặt phẳng cắt song song */
(function (g) {
  'use strict';
  var RX = g.RX, ph = (1 + Math.sqrt(5)) / 2;
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function nrm(a) { var l = Math.sqrt(dot(a, a)); return [a[0] / l, a[1] / l, a[2] / l]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  // pháp tuyến 12 mặt: đỉnh khối 20 mặt (0,±1,±φ) hoán vị vòng, xoay để mặt đầu hướng lên (+y)
  var raw = []; [[0, 1, ph], [0, 1, -ph], [0, -1, ph], [0, -1, -ph]].forEach(function (v) { raw.push(v, [v[1], v[2], v[0]], [v[2], v[0], v[1]]); });
  raw = raw.map(nrm);
  // xoay cho raw[0] trùng +y
  function rotTo(v, t) { var ax = cross(v, t), s = Math.sqrt(dot(ax, ax)), c = dot(v, t); if (s < 1e-9) return function (x) { return x; }; ax = [ax[0] / s, ax[1] / s, ax[2] / s]; return function (x) { var d = dot(ax, x), cr = cross(ax, x); return [x[0] * c + cr[0] * s + ax[0] * d * (1 - c), x[1] * c + cr[1] * s + ax[1] * d * (1 - c), x[2] * c + cr[2] * s + ax[2] * d * (1 - c)]; }; }
  var rt = rotTo(raw[0], [0, 1, 0]), N = raw.map(rt);
  // quay quanh y để một mặt ở vòng trên nằm chính diện (+z)
  var up = N.filter(function (n) { return n[1] > 0.1 && n[1] < 0.9; }); var a0 = Math.atan2(up[0][0], up[0][2]);
  function roty(v, a) { var c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }
  N = N.map(function (n) { return roty(n, -a0); });
  // sắp xếp: 0 = U, 1..5 vòng trên theo góc (F, R, BR, BL, L), 6..10 mặt đối diện của 1..5, 11 = D
  var U = N.filter(function (n) { return n[1] > 0.99; })[0], D = N.filter(function (n) { return n[1] < -0.99; })[0];
  var ring = N.filter(function (n) { return n[1] > 0.1 && n[1] < 0.9; }).sort(function (a, b) { return Math.atan2(a[0], a[2]) - Math.atan2(b[0], b[2]); });
  // góc tăng theo atan2(x,z): z=+1 (F) ở 0, sau đó x dương (R) ... F, R, BR, BL, L
  var f0 = ring.reduce(function (best, n, i) { return Math.abs(Math.atan2(n[0], n[2])) < Math.abs(Math.atan2(ring[best][0], ring[best][2])) ? i : best; }, 0);
  var order = []; for (var i = 0; i < 5; i++) order.push(ring[(f0 + i) % 5]);
  var Fs = [U].concat(order); order.forEach(function (n) { Fs.push([-n[0], -n[1], -n[2]]); }); Fs.push(D);
  var NAMES = ['U', 'F', 'R', 'BR', 'BL', 'L', 'dF', 'dR', 'dBR', 'dBL', 'dL', 'D'];
  var r = 1; // khoảng cách mặt tới tâm
  // đỉnh: giao 3 mặt phẳng
  var verts = [];
  for (i = 0; i < 12; i++) for (var j = i + 1; j < 12; j++) for (var k = j + 1; k < 12; k++) {
    var a = Fs[i], b = Fs[j], c = Fs[k], det = dot(a, cross(b, c)); if (Math.abs(det) < 1e-9) continue;
    var x = cross(b, c).map(function (t) { return t * r; }), y = cross(c, a).map(function (t) { return t * r; }), z = cross(a, b).map(function (t) { return t * r; });
    var p = [(x[0] + y[0] + z[0]) / det, (x[1] + y[1] + z[1]) / det, (x[2] + y[2] + z[2]) / det], ok = true;
    for (var m = 0; m < 12; m++) if (dot(Fs[m], p) > r + 1e-6) { ok = false; break; }
    if (ok && !verts.some(function (q) { return Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) + Math.abs(q[2] - p[2]) < 1e-6; })) verts.push(p);
  }
  var faces = Fs.map(function (n, fi) {
    var vs = verts.filter(function (p) { return Math.abs(dot(n, p) - r) < 1e-6; });
    var c = [0, 0, 0]; vs.forEach(function (p) { c = [c[0] + p[0], c[1] + p[1], c[2] + p[2]]; }); c = c.map(function (t) { return t / vs.length; });
    var e1 = nrm(sub(vs[0], c)), e2 = cross(n, e1);
    vs.sort(function (p, q) { return Math.atan2(dot(sub(p, c), e2), dot(sub(p, c), e1)) - Math.atan2(dot(sub(q, c), e2), dot(sub(q, c), e1)); });
    return { verts: vs, color: fi };
  });
  // độ sâu mặt phẳng cắt
  var edgeLen = Math.sqrt(dot(sub(faces[0].verts[0], faces[0].verts[1]), sub(faces[0].verts[0], faces[0].verts[1])));
  var rhoF = edgeLen / (2 * Math.tan(Math.PI / 5)), alpha = Math.acos(dot(Fs[0], Fs[1])), DELTA = 0.42 * rhoF, DCUT = r - DELTA * Math.sin(alpha);
  var planes = Fs.map(function (n, i) { return { n: n, d: DCUT, axis: i }; });
  var COLS = ['#f4f4f4', '#d92b3a', '#1f5fe0', '#f2c500', '#7a3fb8', '#1faa55', '#9aa0aa', '#ff8a1f', '#e86aa6', '#8ad03a', '#f0dca0', '#19b8c9'];
  var spec = { id: 'megaminx', name: 'Megaminx', faces: faces, planes: planes, colors: COLS, inset: 0.86 };
  var P = RX.build(spec), MV = {};
  function mv(tok) {
    if (MV[tok]) return MV[tok]; var m = /^(U|F|R|BR|BL|L|dF|dR|dBR|dBL|dL|D)(2'?|')?$/.exec(tok); if (!m) throw new Error('Nước không hợp lệ: ' + tok);
    var k = NAMES.indexOf(m[1]), n = Fs[k], turns = m[2] === "2" ? 2 : m[2] === "2'" ? -2 : m[2] === "'" ? -1 : 1, ang = -turns * 2 * Math.PI / 5;
    var res = RX.makeMove(P, n, ang, function (c) { return dot(n, c) > DCUT; }); res.tok = tok; return (MV[tok] = res);
  }
  function run(st, toks) { toks.forEach(function (t) { st = RX.apply(st, mv(t)); }); return st; }
  function same(a, b) { for (var q = 0; q < a.length; q++) if (a[q] !== b[q]) return false; return true; }
  function scramble(n) { var out = [], last = -1; n = n || 25; while (out.length < n) { var f = Math.floor(Math.random() * 12); if (f === last) continue; last = f; var t = Math.floor(Math.random() * 4); out.push(NAMES[f] + ["", "'", "2", "2'"][t]); } return out; }
  function validate(st) { var cnt = {}, q; for (q = 0; q < P.n; q++) { if (st[q] > 11) return 'Còn ô chưa tô màu.'; cnt[st[q]] = (cnt[st[q]] || 0) + 1; } for (q = 0; q < 12; q++) if (cnt[q] !== 11) return 'Mỗi màu phải có đúng 11 ô.'; return null; }
  RX.sameState = same;
  g.SMG = { P: P, mv: mv, run: run, scramble: scramble, validate: validate, target: function () { return P.solved; }, NAMES: NAMES, Fs: Fs, COLS: COLS, DCUT: DCUT };
  if (typeof module !== 'undefined') module.exports = g.SMG;
})(typeof window !== 'undefined' ? window : globalThis);
