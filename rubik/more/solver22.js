/* Bộ giải 2x2: tối ưu (gặp nhau giữa đường) và giải từng bước kiểu người (tầng 1 → định hướng tầng cuối → hoán vị tầng cuối). */
(function (g) {
  'use strict';
  var RX = g.RX, P = RX.build(RX.nxnSpec(2)), MV = {}, NAMES = [];
  ['R', 'U', 'F'].forEach(function (f) { ['', "'", '2'].forEach(function (s) { var t = f + s; MV[t] = RX.nxnMove(P, t); NAMES.push(t); }); });
  var OPP = { 0: 1, 1: 0, 2: 3, 3: 2, 4: 5, 5: 4 };
  function key(s) { return String.fromCharCode.apply(null, s); }
  function run(s, alg) { var a = Array.isArray(alg) ? alg : RX.parseAlg(alg); a.forEach(function (t) { s = RX.apply(s, RX.nxnMove(P, t)); }); return s; }
  function posOf(fn) { var o = []; P.st.forEach(function (s, i) { if (fn(s)) o.push(i); }); return o; }
  var TOP = posOf(function (s) { return s.c[1] > 0; }), BOT = posOf(function (s) { return s.c[1] < 0; }), UFACE = posOf(function (s) { return s.face === 0; });
  var DLB = P.pieces.filter(function (pc) { var s = P.st[pc[0]]; return pc.every(function (i) { return P.st[i].sig === s.sig; }) && P.st[pc[0]].sig; }).length;
  // đích: lấy màu 3 mặt D,L,B từ góc DLB, 3 mặt đối diện là màu đối
  function target(state) {
    var colorOfFace = {}, i;
    for (i = 0; i < P.n; i++) { var s = P.st[i]; if (s.c[0] < 0 && s.c[1] < 0 && s.c[2] < 0) colorOfFace[s.face] = state[i]; }
    // mặt: 0 U,1 D,2 F,3 B,4 R,5 L ; DLB có mặt D(1), B(3), L(5)
    var want = {}; [1, 3, 5].forEach(function (f) { want[f] = colorOfFace[f]; want[OPP[f]] = OPP[colorOfFace[f]]; });
    var T = new Uint8Array(P.n); for (i = 0; i < P.n; i++) T[i] = want[P.st[i].face]; return T;
  }
  /* kiểm tra trạng thái nhập vào có hợp lệ (màu, 8 góc đúng, đúng chiều) */
  function validate(state) {
    var cnt = {}, i, k; for (i = 0; i < P.n; i++) { if (state[i] === 255) return 'Còn ô chưa tô màu.'; cnt[state[i]] = (cnt[state[i]] || 0) + 1; }
    for (k = 0; k < 6; k++) if (cnt[k] !== 4) return 'Mỗi màu phải có đúng 4 ô (màu ' + k + ' có ' + (cnt[k] || 0) + ').';
    var T = target(state);
    // mỗi góc: bộ 3 màu (theo chiều quay quanh góc) phải khớp một góc của khối chuẩn
    var good = {}; P.pieces.forEach(function (pc) { good[tripleKey(P.solved, pc)] = (good[tripleKey(P.solved, pc)] || 0); });
    var seen = {};
    for (k = 0; k < P.pieces.length; k++) { var tk = tripleKey(state, P.pieces[k]); if (good[tk] === undefined) return 'Có góc có màu không tồn tại trên khối thật (kiểm tra lại màu).'; if (seen[tk]) return 'Hai góc trùng nhau, kiểm tra lại màu.'; seen[tk] = 1; }
    return null;
  }
  function tripleKey(state, pc) { // chuẩn hoá vòng quanh góc theo hướng nhìn từ ngoài
    var st = pc.map(function (i) { return P.st[i]; }), c = st.reduce(function (a, s) { return [a[0] + s.c[0], a[1] + s.c[1], a[2] + s.c[2]]; }, [0, 0, 0]);
    var o = [0, 1, 2].sort(function (a, b) { return a - b; });
    var A = st[0], B = st[1], C = st[2], det = RX.dot(RX.cross(A.n, B.n), C.n);
    var cols = det > 0 ? [state[pc[0]], state[pc[1]], state[pc[2]]] : [state[pc[0]], state[pc[2]], state[pc[1]]];
    var m = cols.indexOf(Math.min.apply(null, cols)); return [cols[m], cols[(m + 1) % 3], cols[(m + 2) % 3]].join('');
  }
  // ---- giải tối ưu ----
  var MIDDLE = null, MIDKEY = null;
  function buildMiddle(T) {
    var tk = key(T);
    if (MIDKEY === tk) return MIDDLE;
    var map = new Map(), fr = [T], d, i, j; map.set(tk, { d: 0, m: -1 });
    for (d = 0; d < 6; d++) { var nx = []; for (i = 0; i < fr.length; i++) for (j = 0; j < NAMES.length; j++) { var ns = RX.apply(fr[i], MV[NAMES[j]]), k = key(ns); if (!map.has(k)) { map.set(k, { d: d + 1, m: j }); nx.push(ns); } } fr = nx; }
    MIDDLE = map; MIDKEY = tk; return map;
  }
  function inv(t) { return RX.invertTok(t); }
  function solveOptimal(state) {
    var T = target(state), map = buildMiddle(T), best = null, bestLen = 99, path = [];
    function back(k) { // chuỗi từ trạng thái k về đích
      var seq = []; var s = null; // dựng bằng cách đi ngược theo nước đã lưu
      var cur = k;
      while (true) { var e = map.get(cur); if (e.m < 0) break; var t = NAMES[e.m]; seq.push(inv(t)); // đến cur bằng t từ cha ⇒ về cha bằng t'
        // trạng thái cha = áp dụng nghịch đảo t lên cur
        var arr = new Uint8Array(cur.length); for (var q = 0; q < cur.length; q++) arr[q] = cur.charCodeAt(q); cur = key(RX.apply(arr, MV[inv(t)])); }
      return seq;
    }
    // ta cần đường từ trạng thái hiện tại đến đích: hiện → ... → x (trong map) → đích; đoạn x→đích = ngược lại của đường đích→x
    function toTarget(k) { // đường từ x về đích
      var seq = [], cur = k;
      while (true) { var e = map.get(cur); if (e.m < 0) break; var t = NAMES[e.m]; seq.push(inv(t)); var arr = new Uint8Array(cur.length); for (var q = 0; q < cur.length; q++) arr[q] = cur.charCodeAt(q); cur = key(RX.apply(arr, MV[inv(t)])); }
      return seq;
    }
    function dfs(s, depth, last, lim) {
      if (depth === lim) { var k = key(s), e = map.get(k); if (e && depth + e.d < bestLen) { bestLen = depth + e.d; best = path.slice().concat(toTarget(k)); } return; }
      for (var j = 0; j < NAMES.length; j++) { var f = NAMES[j][0]; if (f === last) continue; path.push(NAMES[j]); dfs(RX.apply(s, MV[NAMES[j]]), depth + 1, f, lim); path.pop(); }
    }
    for (var lim = 0; lim <= 6; lim++) { if (lim >= bestLen) break; dfs(state, 0, '', lim); if (best && bestLen <= lim + 1) break; }
    return best;
  }
  // ---- giải từng bước ----
  var OLLS = [["R U R' U R U2 R'", 'Sune'], ["R U2 R' U' R U' R'", 'Anti-Sune'], ["F R U R' U' F'", 'Hai góc kề (kiểu 1)'], ["R U R' U' R' F R F'", 'Hai góc kề (kiểu 2)'], ["F R' F' R U R U' R'", 'Hai góc chéo'], ["R U2 R2 U' R2 U' R2 U2 R", 'Pi'], ["F R U R' U' R U R' U' R U R' U' F'", 'H']];
  var PBLS = [["F2 R' F' R F2 R' U F' U' R2", 'Hoán đổi hai góc kề'], ["F2 U' R U' R' U F2 U R U R'", 'Hoán đổi hai góc chéo'], ["R' F R' F2 R U' R' F2 R2", 'Xoay vòng ba góc (chiều 1)'], ["R U' R F2 R' U R F2 R2", 'Xoay vòng ba góc (chiều 2)']];
  function U(k) { return k === 0 ? [] : [['U'], ['U2'], ["U'"]][k - 1].slice(); }
  function uk(k) { return ['', 'U', 'U2', "U'"][k]; }
  function stageFirst(state, T) {
    var goal = function (s) { for (var i = 0; i < BOT.length; i++) if (s[BOT[i]] !== T[BOT[i]]) return false; return true; };
    if (goal(state)) return [];
    var res = null;
    function dfs(s, d, lim, last, path) {
      if (d === lim) return goal(s) ? path.slice() : null;
      for (var j = 0; j < NAMES.length; j++) { var f = NAMES[j][0]; if (f === last) continue; path.push(NAMES[j]); var r = dfs(RX.apply(s, MV[NAMES[j]]), d + 1, lim, f, path); path.pop(); if (r) return r; }
      return null;
    }
    for (var lim = 1; lim <= 10; lim++) { res = dfs(state, 0, lim, '', []); if (res) return res; }
    return null;
  }
  function uniform(s, T, pos) { for (var i = 0; i < pos.length; i++) if (s[pos[i]] !== T[pos[i]]) return false; return true; }
  function macroSearch(state, goal, algs, maxN) {
    var frontier = [{ s: state, seq: [] }], i, a, k, n;
    if (goal(state)) return [];
    for (n = 1; n <= maxN; n++) {
      var nx = [];
      for (i = 0; i < frontier.length; i++) for (a = 0; a < algs.length; a++) for (k = 0; k < 4; k++) {
        var pre = uk(k) ? uk(k).split(' ') : [], al = RX.parseAlg(algs[a][0]), seq = frontier[i].seq.concat(pre, al), s2 = run(frontier[i].s, pre.concat(al));
        if (goal(s2)) return { seq: seq, alg: algs[a][1], pre: pre, algTokens: al, mid: s2 };
        nx.push({ s: s2, seq: seq });
      }
      frontier = nx;
    }
    return null;
  }
  function stageLast(state, T, algs, goalFn) {
    var best = null, n;
    if (goalFn(state)) return { seq: [], pre: [], algTokens: [], alg: '', mid: state };
    for (n = 1; n <= 2; n++) { var r = macroSearch(state, goalFn, algs, n); if (r && !Array.isArray(r)) return r; }
    return null;
  }
  function solveSteps(state) {
    var T = target(state), steps = [], s = state, r;
    var f1 = stageFirst(s, T); if (!f1) return null; s = run(s, f1);
    steps.push({ id: 'l1', title: 'Bước 1: Tầng đáy (mặt trắng + màu bên khớp)', toks: f1, note: f1.length ? 'Đưa 4 góc của tầng đáy về đúng chỗ, mặt đáy cùng màu và các màu bên cạnh khớp nhau.' : 'Tầng đáy đã xong sẵn.' });
    var oll = stageLast(s, T, OLLS, function (x) { return uniform(x, T, UFACE); });
    if (!oll) return null;
    // chuẩn hoá: thêm U cuối nếu cần không (OLL chỉ cần mặt trên cùng màu)
    var ollSeq = oll.seq; s = run(s, ollSeq);
    steps.push({ id: 'oll', title: 'Bước 2: Mặt trên cùng màu (định hướng)', toks: ollSeq, note: ollSeq.length ? ('Dùng công thức ' + (oll.alg || '—') + (oll.pre.length ? ' sau khi xoay ' + oll.pre.join(' ') + ' để vào đúng thế.' : '.')) : 'Mặt trên đã cùng màu, bỏ qua bước này.', alg: oll.alg });
    var pbl = stageLast(s, T, PBLS, function (x) { return RX.isSolvedWith(P, x, T) ; });
    if (!pbl) {
      var fin = null; for (var k = 0; k < 4; k++) { var s2 = run(s, uk(k) ? uk(k).split(' ') : []); if (RX.sameState(s2, T)) { fin = k; break; } }
      if (fin !== null) pbl = { seq: uk(fin) ? uk(fin).split(' ') : [], alg: '', pre: [], algTokens: [] };
    }
    if (!pbl) return null;
    var pre = pbl.seq; s = run(s, pre);
    // căn tầng trên cho đúng
    var ending = [];
    if (!RX.sameState(s, T)) { for (var q = 0; q < 4; q++) { var s3 = run(s, uk(q) ? uk(q).split(' ') : []); if (RX.sameState(s3, T)) { ending = uk(q) ? uk(q).split(' ') : []; break; } } s = run(s, ending); }
    steps.push({ id: 'pbl', title: 'Bước 3: Hoán vị các góc tầng trên', toks: pre.concat(ending), note: pbl.alg ? ('Dùng công thức ' + pbl.alg + ', rồi căn tầng trên bằng U.') : 'Chỉ cần xoay tầng trên cho khớp.', alg: pbl.alg });
    return { steps: steps, final: s, solved: RX.sameState(s, T) };
  }
  RX.sameState = function (a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  RX.isSolvedWith = function (Pq, s, T) { return RX.sameState(s, T); };
  function randomState(n) { var s = P.solved, last = '', i; for (i = 0; i < (n || 25); i++) { var f; do { f = 'RUF'[Math.random() * 3 | 0]; } while (f === last); last = f; s = RX.apply(s, MV[f + ['', "'", '2'][Math.random() * 3 | 0]]); } return s; }
  function scramble() { // dãy xáo trộn ngẫu nhiên (chỉ R U F) đủ xáo
    var seq = [], last = ''; for (var i = 0; i < 11; i++) { var f; do { f = 'RUF'[Math.random() * 3 | 0]; } while (f === last); last = f; seq.push(f + ['', "'", '2'][Math.random() * 3 | 0]); } return seq;
  }
  g.S22 = { P: P, run: run, target: target, validate: validate, solveOptimal: solveOptimal, solveSteps: solveSteps, OLLS: OLLS, PBLS: PBLS, scramble: scramble, randomState: randomState, MV: MV };
  if (typeof module !== 'undefined') module.exports = g.S22;
})(typeof window !== 'undefined' ? window : globalThis);
