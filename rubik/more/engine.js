/* Rubik các loại — lõi hình học chung (không DOM).
   Một câu đố = các mặt đa giác + các mặt phẳng cắt. Cắt mặt thành "ô màu" (sticker), mỗi nước xoay = hoán vị các ô.
   Trạng thái = mảng màu theo vị trí ô. Dùng chung cho 2x2, 4x4, 5x5, Pyraminx, Skewb, Megaminx, Mirror/Axis/Ivy. */
(function (g) {
  'use strict';
  var EPS = 1e-6;
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function norm(a) { var l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; }
  function centroid(vs) { var c = [0, 0, 0]; vs.forEach(function (v) { c = add(c, v); }); return mul(c, 1 / vs.length); }
  function polyNormal(vs) { // pháp tuyến hướng ra ngoài với thứ tự ngược chiều kim đồng hồ nhìn từ ngoài
    var n = [0, 0, 0]; for (var i = 0; i < vs.length; i++) n = add(n, cross(vs[i], vs[(i + 1) % vs.length])); return norm(n);
  }
  function rotMat(axis, ang) { // Rodrigues, quay quanh trục đơn vị theo quy tắc bàn tay phải
    var a = norm(axis), c = Math.cos(ang), s = Math.sin(ang), t = 1 - c, x = a[0], y = a[1], z = a[2];
    return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]];
  }
  function mv(M, v) { return [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]]; }
  // cắt đa giác lồi theo mặt phẳng n·x = d → {a: phía dương, b: phía âm}
  function clip(poly, n, d) {
    var A = [], B = [], k, s = poly.map(function (v) { return dot(n, v) - d; }), pos = 0, neg = 0;
    s.forEach(function (x) { if (x > EPS) pos++; else if (x < -EPS) neg++; });
    if (!pos || !neg) return pos ? { a: poly, b: null } : { a: null, b: poly };
    for (k = 0; k < poly.length; k++) {
      var p = poly[k], q = poly[(k + 1) % poly.length], sp = s[k], sq = s[(k + 1) % poly.length];
      if (sp >= -EPS) A.push(p); if (sp <= EPS) B.push(p);
      if ((sp > EPS && sq < -EPS) || (sp < -EPS && sq > EPS)) { var t = sp / (sp - sq), x = add(p, mul(sub(q, p), t)); A.push(x); B.push(x); }
    }
    return { a: A.length >= 3 ? A : null, b: B.length >= 3 ? B : null };
  }
  function dedupe(poly) { var out = []; poly.forEach(function (v) { if (!out.length || len(sub(v, out[out.length - 1])) > 1e-7) out.push(v); }); if (out.length > 1 && len(sub(out[0], out[out.length - 1])) < 1e-7) out.pop(); return out; }
  function key3(v) { return Math.round(v[0] * 2000) + ',' + Math.round(v[1] * 2000) + ',' + Math.round(v[2] * 2000); }

  /* spec: {id,name,faces:[{verts,color}],planes:[{n,d}],colors:[css...],frame?} */
  function build(spec) {
    var P = { spec: spec, st: [], pieces: [], moveCache: {} };
    spec.faces.forEach(function (f, fi) {
      var polys = [dedupe(f.verts)];
      spec.planes.forEach(function (pl) {
        var out = [];
        polys.forEach(function (poly) { var r = clip(poly, pl.n, pl.d); if (r.a) out.push(dedupe(r.a)); if (r.b) out.push(dedupe(r.b)); });
        polys = out;
      });
      polys.forEach(function (poly) {
        if (poly.length < 3) return;
        var nm = polyNormal(poly), c = centroid(poly);
        if (dot(nm, c) < 0) { poly = poly.slice().reverse(); nm = polyNormal(poly); }
        var sig = spec.planes.map(function (pl) { var x = dot(pl.n, c) - pl.d; return x > 1e-6 ? '+' : x < -1e-6 ? '-' : '0'; }).join('');
        P.st.push({ verts: poly, c: c, n: nm, color: f.color, face: fi, sig: sig });
      });
    });
    var pm = {}; P.st.forEach(function (s, i) { s.i = i; if (pm[s.sig] === undefined) { pm[s.sig] = P.pieces.length; P.pieces.push([]); } s.piece = pm[s.sig]; P.pieces[s.piece].push(i); });
    var map = {}; P.st.forEach(function (s, i) { map[key3(s.c) + '|' + key3(s.n)] = i; });
    P.find = function (c, n) { var r = map[key3(c) + '|' + key3(n)]; return r === undefined ? -1 : r; };
    P.n = P.st.length;
    P.solved = new Uint8Array(P.n); P.st.forEach(function (s, i) { P.solved[i] = s.color; });
    return P;
  }
  // hoán vị cho một nước: lớp = {n:trục chiếu, lo, hi} (các mảnh có lo < n·c < hi), góc xoay quanh axis
  function makeMove(P, axis, ang, test) {
    var M = rotMat(axis, ang), perm = new Array(P.n), moved = [], i, j, used = {};
    for (i = 0; i < P.n; i++) {
      var s = P.st[i];
      if (test(s.c, s)) {
        j = P.find(mv(M, s.c), mv(M, s.n));
        if (j < 0) throw new Error('Nước đi không khớp hình (ô ' + i + ')');
        perm[i] = j; moved.push(i);
      } else perm[i] = i;
      if (used[perm[i]]) throw new Error('Hoán vị trùng'); used[perm[i]] = 1;
    }
    return { perm: perm, moved: moved, axis: axis, ang: ang };
  }
  function apply(state, mvv) { var out = new Uint8Array(state.length), p = mvv.perm; for (var i = 0; i < p.length; i++) out[p[i]] = state[i]; return out; }
  function compose(a, b) { var out = new Array(a.length); for (var i = 0; i < a.length; i++) out[i] = b[a[i]]; return out; }
  function invertPerm(a) { var o = new Array(a.length); for (var i = 0; i < a.length; i++) o[a[i]] = i; return o; }
  function isSolved(P, state) {
    var byFace = {}; for (var i = 0; i < P.n; i++) { var f = P.st[i].face, col = state[i]; if (byFace[f] === undefined) byFace[f] = col; else if (byFace[f] !== col) return false; }
    return true;
  }

  /* ---------- hình khối ---------- */
  function cubeFaces(colors) { // U D F B R L = 0..5 theo thứ tự colors
    var h = 1, V = { U: [[-h, h, h], [h, h, h], [h, h, -h], [-h, h, -h]], D: [[-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h]], F: [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h]], B: [[h, -h, -h], [-h, -h, -h], [-h, h, -h], [h, h, -h]], R: [[h, -h, h], [h, -h, -h], [h, h, -h], [h, h, h]], L: [[-h, -h, -h], [-h, -h, h], [-h, h, h], [-h, h, -h]] };
    return ['U', 'D', 'F', 'B', 'R', 'L'].map(function (k, i) { return { name: k, verts: V[k], color: i }; });
  }
  // U vàng, D trắng, F xanh lá, B xanh dương, R cam, L đỏ (giống trang 3x3)
  var CUBE_COLORS = ['#f6d11a', '#f3f3ee', '#1faa59', '#1d5fd0', '#ff7a1a', '#d62b3b'];
  var FACE_N = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] };
  function nxnSpec(N, offsets) { // offsets: tuỳ chọn {x:[],y:[],z:[]} để làm Mirror/Axis
    var planes = [], k, ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    ax.forEach(function (n, a) {
      var list = offsets ? offsets['xyz'[a]] : null;
      if (!list) { list = []; for (k = 1; k < N; k++) list.push(-1 + 2 * k / N); }
      list.forEach(function (d) { planes.push({ n: n, d: d, axis: a }); });
    });
    return { id: N + 'x' + N, name: N + '×' + N, N: N, faces: cubeFaces(), planes: planes, colors: CUBE_COLORS, kind: 'nxn', offsets: offsets || null };
  }
  /* ---------- ký hiệu NxN ---------- */
  function layerBounds(P, axisIdx) { // các mặt phẳng theo trục (tăng dần), thêm ±1
    var d = P.spec.planes.filter(function (p) { return p.axis === axisIdx; }).map(function (p) { return p.d; }).sort(function (a, b) { return a - b; });
    return [-1].concat(d, [1]);
  }
  // trả về {layers:[lo,hi) theo độ sâu tính từ mặt, ...}
  function nxnMove(P, tok) {
    var key = tok; if (P.moveCache[key]) return P.moveCache[key];
    var N = P.spec.N, m = /^(\d+)?([UDLRFBudlrfb])(w)?(2'?|')?$|^([xyzMES])(2'?|')?$/.exec(tok), res;
    if (!m) throw new Error('Ký hiệu lạ: ' + tok);
    var turns, suf = m[4] !== undefined ? m[4] : m[6], face, lo, hi, axisV, sgn;
    turns = !suf ? 1 : suf === "'" ? -1 : suf === '2' ? 2 : -2;
    if (m[2]) {
      var wide = !!m[3] || m[2] === m[2].toLowerCase(), depth = m[1] ? +m[1] : 1; face = m[2].toUpperCase();
      if (wide) { lo = 0; hi = m[1] ? depth : 2; } else { lo = depth - 1; hi = depth; }
      if (N === 2 && wide) { lo = 0; hi = 2; }
      axisV = FACE_N[face]; sgn = -1; // theo chiều kim đồng hồ nhìn từ ngoài mặt
    } else {
      var t = m[5];
      if (t === 'x') { axisV = [1, 0, 0]; lo = 0; hi = N; sgn = -1; face = 'R'; }
      else if (t === 'y') { axisV = [0, 1, 0]; lo = 0; hi = N; sgn = -1; face = 'U'; }
      else if (t === 'z') { axisV = [0, 0, 1]; lo = 0; hi = N; sgn = -1; face = 'F'; }
      else { // M theo L, E theo D, S theo F: lớp giữa (N lẻ → 1 lớp; N chẵn → các lớp giữa)
        var fm = t === 'M' ? 'L' : t === 'E' ? 'D' : 'F'; face = fm; axisV = FACE_N[fm]; sgn = -1;
        lo = Math.floor((N - 1) / 2); hi = N - lo; if (N % 2 === 1) { lo = (N - 1) / 2; hi = lo + 1; } else { lo = N / 2 - 1; hi = N / 2 + 1; }
      }
    }
    var ai = axisV[0] ? 0 : axisV[1] ? 1 : 2, sign = axisV[ai]; // sign=+1 nếu mặt ở phía dương
    var b = layerBounds(P, ai), count = b.length - 1;
    // độ sâu lớp tính từ mặt: mặt + → lớp 0 là [b[count-1], b[count]]
    var test = function (c) {
      var t0 = c[ai], idx = -1; for (var k = 0; k < count; k++) if (t0 > b[k] - 1e-9 && t0 < b[k + 1] + 1e-9) { idx = k; if (t0 < b[k + 1] - 1e-9) break; }
      var depthIdx = sign > 0 ? count - 1 - idx : idx; return depthIdx >= lo && depthIdx < hi;
    };
    res = makeMove(P, axisV, sgn * turns * Math.PI / 2, test);
    res.tok = tok; P.moveCache[key] = res; return res;
  }
  function parseAlg(str) { return String(str).replace(/[()]/g, ' ').replace(/’/g, "'").split(/\s+/).filter(Boolean); }
  function invertTok(t) { var m = /^(.*?)(2'?|')?$/.exec(t); return m[2] === "'" ? m[1] : m[2] ? m[1] + '2' : m[1] + "'"; }
  function invertAlg(a) { return parseAlg(a).reverse().map(invertTok).join(' '); }

  g.RX = { build: build, makeMove: makeMove, apply: apply, compose: compose, invertPerm: invertPerm, isSolved: isSolved, nxnSpec: nxnSpec, nxnMove: nxnMove, parseAlg: parseAlg, invertTok: invertTok, invertAlg: invertAlg, rotMat: rotMat, mv: mv, dot: dot, sub: sub, add: add, mul: mul, cross: cross, norm: norm, len: len, centroid: centroid, CUBE_COLORS: CUBE_COLORS, FACE_N: FACE_N, clip: clip };
  if (typeof module !== 'undefined') module.exports = g.RX;
})(typeof window !== 'undefined' ? window : globalThis);
