/* Cờ gánh — luật thuần (không DOM). Bàn 5×5, ô i = r*5+c. 1 = Xanh (đi trước, hàng trên), -1 = Đỏ. */
(function (g) {
  'use strict';
  var N = 5, DIRS8 = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
  var ADJ = [], LINES = []; // LINES[i] = danh sách [a,b] hai ô đối diện nhau qua i
  function ok(r, c) { return r >= 0 && r < N && c >= 0 && c < N; }
  for (var i = 0; i < 25; i++) {
    var r = (i / 5) | 0, c = i % 5, diag = (r + c) % 2 === 0, a = [], ls = [];
    DIRS8.forEach(function (d) { if ((d[0] && d[1]) && !diag) return; var rr = r + d[0], cc = c + d[1]; if (ok(rr, cc)) a.push(rr * 5 + cc); });
    ADJ.push(a);
    [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(function (d) {
      if ((d[0] && d[1]) && !diag) return;
      var r1 = r - d[0], c1 = c - d[1], r2 = r + d[0], c2 = c + d[1];
      if (ok(r1, c1) && ok(r2, c2)) ls.push([r1 * 5 + c1, r2 * 5 + c2]);
    });
    LINES.push(ls);
  }
  function stepDir(i, j) { return j - i; }
  function newBoard() {
    var b = []; for (var i = 0; i < 25; i++) b.push(0);
    [0, 1, 2, 3, 4, 5, 9, 10].forEach(function (i) { b[i] = 1; });
    [20, 21, 22, 23, 24, 19, 15, 14].forEach(function (i) { b[i] = -1; });
    return b;
  }
  var cfg = { mo: true }; // luật "mở": đối thủ vừa đi quân để lại ô trống nằm giữa hai quân của họ → bên kia BẮT BUỘC đi vào ô đó để gánh
  function allMoves(b, p) {
    var out = [];
    for (var i = 0; i < 25; i++) if (b[i] === p) for (var k = 0; k < ADJ[i].length; k++) if (!b[ADJ[i][k]]) out.push([i, ADJ[i][k]]);
    return out;
  }
  // nước bị ép (nếu có) sau khi đối thủ vừa đi `last`
  function forced(b, p, last) {
    if (!cfg.mo || !last) return null;
    var f = last[0], q = -p, open = false;
    if (b[f]) return null;
    LINES[f].forEach(function (l) { if (b[l[0]] === q && b[l[1]] === q) open = true; });
    if (!open) return null;
    var out = allMoves(b, p).filter(function (m) {
      if (m[1] !== f) return false;
      return apply(b, m, p).caps.some(function (c) { return c.kind === 'ganh'; });
    });
    return out.length ? out : null;
  }
  function moves(b, p, last) { return forced(b, p, last) || allMoves(b, p); }
  // đi quân, trả về {b, caps:[{i,kind}]}; b là bản sao
  function apply(b0, mv, p) {
    var b = b0.slice(), f = mv[0], t = mv[1], caps = [], seen = {};
    b[f] = 0; b[t] = p;
    function cap(i, kind) { if (!seen[i]) { seen[i] = 1; caps.push({ i: i, kind: kind }); } }
    // gánh: mình ở giữa hai quân địch
    LINES[t].forEach(function (l) { if (b[l[0]] === -p && b[l[1]] === -p) { cap(l[0], 'ganh'); cap(l[1], 'ganh'); } });
    // chẹt: mình ở một đầu, hai quân địch liền kề, đầu kia là quân mình
    ADJ[t].forEach(function (n1) {
      var d = n1 - t, r = (t / 5) | 0, c = t % 5, dr = ((n1 / 5) | 0) - r, dc = (n1 % 5) - c;
      var r2 = r + 2 * dr, c2 = c + 2 * dc, r3 = r + 3 * dr, c3 = c + 3 * dc;
      if (!ok(r3, c3)) return;
      // các ô liên tiếp trên cùng đường chéo đều phải là điểm chẵn (đường nối hợp lệ)
      var n2 = r2 * 5 + c2, n3 = r3 * 5 + c3;
      if (ADJ[n1].indexOf(n2) < 0 || ADJ[n2].indexOf(n3) < 0) return;
      if (b[n1] === -p && b[n2] === -p && b[n3] === p) { cap(n1, 'chet'); cap(n2, 'chet'); }
    });
    caps.forEach(function (x) { b[x.i] = p; });
    // vây: nhóm quân địch liên thông không còn ô trống để đi
    var vis = {}, i, q;
    for (i = 0; i < 25; i++) {
      if (b[i] !== -p || vis[i]) continue;
      var grp = [i], free = false; vis[i] = 1;
      for (q = 0; q < grp.length; q++) ADJ[grp[q]].forEach(function (n) { if (!b[n]) free = true; else if (b[n] === -p && !vis[n]) { vis[n] = 1; grp.push(n); } });
      if (!free) grp.forEach(function (x) { cap(x, 'vay'); });
    }
    caps.forEach(function (x) { b[x.i] = p; });
    return { b: b, caps: caps };
  }
  function count(b, p) { var n = 0; for (var i = 0; i < 25; i++) if (b[i] === p) n++; return n; }
  // sau khi p vừa đi: trả về {winner} nếu kết thúc, ngược lại null (đến lượt -p)
  function result(b, p, last) {
    if (count(b, -p) === 0) return { winner: p, why: 'Hết quân' };
    if (!moves(b, -p, last).length) return { winner: p, why: 'Đối thủ hết nước đi' };
    return null;
  }
  var MAXPLY = 200;
  function adjudicate(b) { var a = count(b, 1), c = count(b, -1); return { winner: a > c ? 1 : c > a ? -1 : 0, why: 'Hết ' + MAXPLY + ' nước: tính theo số quân' }; }
  // ---- máy ----
  function evalB(b, p) { // điểm cho p
    var s = 0, i; for (i = 0; i < 25; i++) if (b[i]) s += b[i] === p ? 10 : -10;
    var mp = moves(b, p).length, mo = moves(b, -p).length; return s + (mp - mo) * .3;
  }
  var nodes, limit, t0, stop;
  function nega(b, p, d, al, be, me, last) { // điểm cho p đến lượt đi
    if (++nodes > limit) stop = true;
    var ms = moves(b, p, last); if (!ms.length) return -1000 - d;
    if (d === 0 || stop) return evalB(b, p);
    var best = -1e9, k;
    var list = ms.map(function (m) { var r = apply(b, m, p); return { r: r, m: m }; });
    list.sort(function (x, y) { return y.r.caps.length - x.r.caps.length; });
    for (k = 0; k < list.length; k++) {
      var rr = list[k].r, v;
      if (!count(rr.b, -p)) v = 1000 + d; else v = -nega(rr.b, -p, d - 1, -be, -al, me, list[k].m);
      if (v > best) best = v; if (best > al) al = best; if (al >= be) break;
    }
    return best;
  }
  var LEVELS = [{ name: 'Dễ', depth: 1, noise: 6 }, { name: 'Vừa', depth: 3, noise: 1.2 }, { name: 'Khó', depth: 5, noise: 0 }, { name: 'Cao thủ', depth: 7, noise: 0 }];
  function think(b, p, lv, last) {
    var L = LEVELS[lv] || LEVELS[1], ms = moves(b, p, last); if (!ms.length) return null;
    var best = null, bs = -1e9, k, res = [];
    nodes = 0; stop = false; limit = [60000, 120000, 300000, 500000][lv] || 120000;
    for (k = 0; k < ms.length; k++) {
      var r = apply(b, ms[k], p), v;
      if (!count(r.b, -p)) v = 1000; else v = -nega(r.b, -p, L.depth - 1, -1e9, 1e9, p, ms[k]);
      v += Math.random() * L.noise; res.push(v);
      if (v > bs) { bs = v; best = ms[k]; }
    }
    return best;
  }
  g.GX = { cfg: cfg, forced: forced, allMoves: allMoves, N: N, ADJ: ADJ, LINES: LINES, newBoard: newBoard, moves: moves, apply: apply, count: count, result: result, adjudicate: adjudicate, think: think, LEVELS: LEVELS, MAXPLY: MAXPLY };
  if (typeof module !== 'undefined') module.exports = g.GX;
})(typeof window !== 'undefined' ? window : globalThis);
