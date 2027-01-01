/* Dò công thức F2L không xoay khối: đưa một cặp vào khe mà giữ nguyên cross và các cặp đã xong */
(function (g) {
  var MOVES = ['U', "U'", 'U2', 'R', "R'", 'R2', 'L', "L'", 'L2', 'F', "F'", 'F2', 'B', "B'", 'B2'];
  g.F2LSearch = function (RX, P) {
    var N = P.st.length, id = []; for (var i = 0; i < N; i++) id.push(i);
    function table(t) { var s = RX.apply(id, RX.nxnMove(P, t)), to = new Array(N); for (var i = 0; i < N; i++) to[s[i]] = i; return to; }
    var T = MOVES.map(table);
    var pieces = {}; P.st.forEach(function (s, i) { (pieces[s.piece] = pieces[s.piece] || []).push(i); });
    var moved = {}; ['U', 'D', 'R', 'L', 'F', 'B'].forEach(function (f) { var t = table(f); moved[f] = {}; for (var i = 0; i < N; i++) if (t[i] !== i) moved[f][i] = 1; });
    var all = Object.keys(pieces).map(function (k) { return pieces[k]; });
    var at = function (p, f) { return !!moved[f][p[0]] || !!moved[f][p[p.length - 1]] || p.some(function (i) { return moved[f][i]; }); };
    var cross = all.filter(function (p) { return p.length === 2 && at(p, 'D'); });
    var slots = [['F', 'R'], ['B', 'R'], ['B', 'L'], ['F', 'L']].map(function (s) {
      return {
        corner: all.filter(function (p) { return p.length === 3 && at(p, 'D') && at(p, s[0]) && at(p, s[1]); })[0],
        edge: all.filter(function (p) { return p.length === 2 && !at(p, 'D') && !at(p, 'U') && at(p, s[0]) && at(p, s[1]); })[0]
      };
    });
    var home = cross.map(function (p) { return p[0]; }); slots.forEach(function (s) { home.push(s.corner[0], s.edge[0]); });
    function key(a) { return String.fromCharCode.apply(null, a); }
    function step(a, m) { var t = T[m], b = new Array(a.length); for (var i = 0; i < a.length; i++) b[i] = t[a[i]]; return b; }
    function okNext(prev2, prev, m) { var f = face[m]; if (prev === f) return false; return !(prev2 === f && prev === OPP[f]); }
    function inv(m) { var t = MOVES[m]; return t.length === 1 ? m + 1 : t[1] === "'" ? m - 1 : m; }
    function cost(a) { return a.reduce(function (s, t) { return s + COST[t[0]] * (t[1] === '2' ? 1.3 : 1); }, 0); }
    /* đòn cơ bản của từng khe (FR, BR, BL, FL): dễ quen tay, chỉ đụng tới khe đó và tầng trên */
    var TRIG = [
      [["R U R'", 1], ["R U' R'", 1], ["R U2 R'", 1.1], ["F' U F", 1.25], ["F' U' F", 1.25], ["F' U2 F", 1.35], ["F R' F' R", 1.7], ["R' F R F'", 1.7]],
      [["R' U R", 1], ["R' U' R", 1], ["R' U2 R", 1.1], ["B U B'", 2.2], ["B U' B'", 2.2], ["B U2 B'", 2.4], ["R B' R' B", 2.6], ["B' R B R'", 2.6]],
      [["L U L'", 1], ["L U' L'", 1], ["L U2 L'", 1.1], ["B' U B", 2.2], ["B' U' B", 2.2], ["B' U2 B", 2.4], ["B L' B' L", 2.6], ["L' B L B'", 2.6]],
      [["L' U L", 1], ["L' U' L", 1], ["L' U2 L", 1.1], ["F U F'", 1.25], ["F U' F'", 1.25], ["F U2 F'", 1.35], ["L F' L' F", 1.7], ["F' L F L'", 1.7]]
    ];
    var U = [["U", 0.35], ["U'", 0.35], ["U2", 0.45]];
    function word(str, c, isU) { return { t: str.split(' '), c: c, u: isU, m: str.split(' ').map(function (x) { return MOVES.indexOf(x); }) }; }
    function simplify(t) {
      var out = [];
      t.forEach(function (x) {
        var last = out[out.length - 1];
        if (!last || last[0] !== x[0]) { out.push(x); return; }
        var v = function (y) { return y[1] === '2' ? 2 : y[1] === "'" ? 3 : 1; }, n = (v(last) + v(x)) % 4;
        out.pop(); if (n) out.push(x[0] + (n === 2 ? '2' : n === 3 ? "'" : ''));
      });
      return out;
    }
    /* state: vị trí 12 ô đại diện; slot: khe cần làm; keep: các khe đã xong phải giữ nguyên.
       Trả về các lời giải khác nhau, dễ nhất đứng đầu. */
    function solve(state, slot, opt) {
      opt = opt || {}; var keep = opt.keep || [0, 1, 2, 3], idx = [0, 1, 2, 3];
      keep.concat([slot]).forEach(function (s) { idx.push(4 + 2 * s, 5 + 2 * s); });
      var use = [slot].concat([0, 1, 2, 3].filter(function (s) { return s !== slot && keep.indexOf(s) < 0; }));
      var words = U.map(function (u) { return word(u[0], u[1], true); });
      use.forEach(function (s) { TRIG[s].forEach(function (w) { words.push(word(w[0], w[1] * (s === slot ? 1 : 1.3), false)); }); });
      var goal = idx.map(function (i) { return home[i]; }), goalKey = key(goal), found = {}, list = [];
      var seen = new Map(), queue = [{ s: idx.map(function (i) { return state[i]; }), c: 0, t: [], u: false, n: 0 }], maxC = opt.maxCost || 9;
      /* tìm theo chi phí tăng dần */
      var buckets = [queue];
      for (var b = 0; b <= maxC * 20 && list.length < (opt.limit || 12); b++) {
        var q = buckets[b]; if (!q) continue;
        for (var i = 0; i < q.length && list.length < (opt.limit || 12); i++) {
          var node = q[i], ks = key(node.s), times = seen.get(ks) || 0;
          if (ks === goalKey) { var str = simplify(node.t).join(' '); if (str && !found[str]) { found[str] = 1; list.push({ a: str, c: node.c }); } continue; }
          if (times >= 3 || node.n >= 5) continue; seen.set(ks, times + 1);
          words.forEach(function (w) {
            if (w.u && node.u) return;
            var s = node.s; for (var k = 0; k < w.m.length; k++) s = step(s, w.m[k]);
            var c = node.c + w.c, bb = Math.max(b + 1, Math.round(c * 20));
            (buckets[bb] = buckets[bb] || []).push({ s: s, c: c, t: node.t.concat(w.t), u: w.u, n: node.n + (w.u ? 0 : 1) });
          });
        }
        buckets[b] = null;
      }
      return list;
    }
    function stateOf(lab) { var pos = new Array(N); for (var i = 0; i < N; i++) pos[lab[i]] = i; return home.map(function (h) { return pos[h]; }); }
    function after(alg) { var s = home.slice(); RX.parseAlg(alg).forEach(function (t) { s = step(s, MOVES.indexOf(t)); }); return s; }
    return { solve: solve, stateOf: stateOf, after: after, home: home, MOVES: MOVES };
  };
  if (typeof module !== 'undefined') module.exports = g.F2LSearch;
})(typeof self !== 'undefined' ? self : this);
