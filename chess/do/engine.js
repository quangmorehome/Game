/* Engine cờ vua: luật đầy đủ (nhập thành, bắt tốt qua đường, phong cấp), tìm kiếm alpha-beta, ghi nước đi SAN.
   Bàn 8x8: ô = r*8 + c, r=0 là hàng 8 (trên cùng), c=0 là cột a. Trắng dương, Đen âm. 1 Tốt 2 Mã 3 Tượng 4 Xe 5 Hậu 6 Vua. */
(function (root) {
  'use strict';
  var P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  var START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var LET = { p: P, n: N, b: B, r: R, q: Q, k: K }, CH = ['', 'P', 'N', 'B', 'R', 'Q', 'K'];
  var VAL = [0, 100, 320, 330, 500, 900, 20000];
  var KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  var KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  var DB = [[-1, -1], [-1, 1], [1, -1], [1, 1]], DR = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  var MATE = 100000;
  // cờ nước đi
  var F_EP = 1, F_KS = 2, F_QS = 3, F_DP = 4;

  function Pos() { this.b = new Int8Array(64); this.side = 1; this.cr = 0; this.ep = -1; this.half = 0; this.full = 1; this.kp = [0, 0, 0]; this.stack = []; }
  Pos.prototype.clone = function () { var p = new Pos(); p.b.set(this.b); p.side = this.side; p.cr = this.cr; p.ep = this.ep; p.half = this.half; p.full = this.full; p.kp = this.kp.slice(); p.stack = []; return p; };
  function mk(f, t, promo, flag) { return f | (t << 6) | ((promo || 0) << 12) | ((flag || 0) << 15); }
  function mf(m) { return m & 63; } function mt(m) { return (m >> 6) & 63; } function mp(m) { return (m >> 12) & 7; } function mg(m) { return (m >> 15) & 7; }

  function fromFEN(fen) {
    var p = new Pos(), parts = fen.trim().split(/\s+/), rows = parts[0].split('/'), r, c, i, ch;
    for (r = 0; r < 8; r++) { c = 0; var row = rows[r] || ''; for (i = 0; i < row.length; i++) { ch = row[i]; if (ch >= '1' && ch <= '8') c += +ch; else { var t = LET[ch.toLowerCase()], v = ch === ch.toUpperCase() ? t : -t; p.b[r * 8 + c] = v; if (t === K) p.kp[v > 0 ? 1 : 2] = r * 8 + c; c++; } } }
    p.side = parts[1] === 'b' ? -1 : 1;
    var cs = parts[2] || '-'; p.cr = (cs.indexOf('K') >= 0 ? 1 : 0) | (cs.indexOf('Q') >= 0 ? 2 : 0) | (cs.indexOf('k') >= 0 ? 4 : 0) | (cs.indexOf('q') >= 0 ? 8 : 0);
    p.ep = parts[3] && parts[3] !== '-' ? sqFrom(parts[3]) : -1;
    p.half = +(parts[4] || 0); p.full = +(parts[5] || 1);
    return p;
  }
  function sqFrom(s) { return (8 - +s[1]) * 8 + 'abcdefgh'.indexOf(s[0]); }
  function sqName(i) { return 'abcdefgh'[i & 7] + (8 - (i >> 3)); }
  function toFEN(p) {
    var s = [], r, c;
    for (r = 0; r < 8; r++) { var row = '', e = 0; for (c = 0; c < 8; c++) { var v = p.b[r * 8 + c]; if (!v) e++; else { if (e) { row += e; e = 0; } var ch = CH[v > 0 ? v : -v]; row += v > 0 ? ch : ch.toLowerCase(); } } if (e) row += e; s.push(row); }
    var cs = (p.cr & 1 ? 'K' : '') + (p.cr & 2 ? 'Q' : '') + (p.cr & 4 ? 'k' : '') + (p.cr & 8 ? 'q' : '');
    return s.join('/') + ' ' + (p.side > 0 ? 'w' : 'b') + ' ' + (cs || '-') + ' ' + (p.ep >= 0 ? sqName(p.ep) : '-') + ' ' + p.half + ' ' + p.full;
  }
  function posKey(p) { var f = toFEN(p).split(' '); return f[0] + ' ' + f[1] + ' ' + f[2] + ' ' + (epUsable(p) ? f[3] : '-'); }
  function epUsable(p) { // ô bắt qua đường chỉ tính khi có tốt bắt được
    if (p.ep < 0) return false; var r = p.ep >> 3, c = p.ep & 7, pr = p.side > 0 ? r + 1 : r - 1, k;
    for (k = -1; k <= 1; k += 2) { if (c + k < 0 || c + k > 7) continue; if (p.b[pr * 8 + c + k] === p.side * P) return true; }
    return false;
  }

  function attacked(p, sq, by) { // ô sq có bị bên by tấn công không
    var b = p.b, r = sq >> 3, c = sq & 7, i, rr, cc, v, d;
    var pr = by > 0 ? r + 1 : r - 1;
    if (pr >= 0 && pr < 8) { if (c > 0 && b[pr * 8 + c - 1] === by * P) return true; if (c < 7 && b[pr * 8 + c + 1] === by * P) return true; }
    for (i = 0; i < 8; i++) { rr = r + KN[i][0]; cc = c + KN[i][1]; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by * N) return true; }
    for (i = 0; i < 8; i++) { rr = r + KG[i][0]; cc = c + KG[i][1]; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by * K) return true; }
    for (d = 0; d < 4; d++) {
      rr = r + DB[d][0]; cc = c + DB[d][1];
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { v = b[rr * 8 + cc]; if (v) { if (v === by * B || v === by * Q) return true; break; } rr += DB[d][0]; cc += DB[d][1]; }
      rr = r + DR[d][0]; cc = c + DR[d][1];
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { v = b[rr * 8 + cc]; if (v) { if (v === by * R || v === by * Q) return true; break; } rr += DR[d][0]; cc += DR[d][1]; }
    }
    return false;
  }
  function inCheck(p, side) { return attacked(p, p.kp[side > 0 ? 1 : 2], -side); }

  function pseudo(p, capsOnly) {
    var b = p.b, side = p.side, out = [], sq, v, t, r, c, i, rr, cc, to, tv, d, k;
    function add(f, t2, pr, fl) { out.push(mk(f, t2, pr, fl)); }
    for (sq = 0; sq < 64; sq++) {
      v = b[sq]; if (!v || (v > 0) !== (side > 0)) continue; t = v > 0 ? v : -v; r = sq >> 3; c = sq & 7;
      if (t === P) {
        var dir = side > 0 ? -1 : 1, start = side > 0 ? 6 : 1, last = side > 0 ? 0 : 7;
        rr = r + dir;
        if (rr >= 0 && rr < 8 && !b[rr * 8 + c]) {
          if (rr === last) { if (true) for (k = 5; k >= 2; k--) add(sq, rr * 8 + c, k, 0); }
          else if (!capsOnly) { add(sq, rr * 8 + c, 0, 0); if (r === start && !b[(rr + dir) * 8 + c]) add(sq, (rr + dir) * 8 + c, 0, F_DP); }
        }
        for (k = -1; k <= 1; k += 2) {
          cc = c + k; if (cc < 0 || cc > 7 || rr < 0 || rr > 7) continue; to = rr * 8 + cc; tv = b[to];
          if (tv && (tv > 0) !== (side > 0)) { if (rr === last) { for (i = 5; i >= 2; i--) add(sq, to, i, 0); } else add(sq, to, 0, 0); }
          else if (to === p.ep && !tv) add(sq, to, 0, F_EP);
        }
      } else if (t === N || t === K) {
        var T = t === N ? KN : KG;
        for (i = 0; i < 8; i++) { rr = r + T[i][0]; cc = c + T[i][1]; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue; to = rr * 8 + cc; tv = b[to]; if (tv && (tv > 0) === (side > 0)) continue; if (capsOnly && !tv) continue; add(sq, to, 0, 0); }
        if (t === K && !capsOnly) {
          var home = side > 0 ? 60 : 4, ks = side > 0 ? 1 : 4, qs = side > 0 ? 2 : 8;
          if (sq === home && !attacked(p, home, -side)) {
            if ((p.cr & ks) && !b[home + 1] && !b[home + 2] && b[home + 3] === side * R && !attacked(p, home + 1, -side) && !attacked(p, home + 2, -side)) add(sq, home + 2, 0, F_KS);
            if ((p.cr & qs) && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === side * R && !attacked(p, home - 1, -side) && !attacked(p, home - 2, -side)) add(sq, home - 2, 0, F_QS);
          }
        }
      } else {
        for (d = 0; d < 8; d++) {
          if (t === B && d >= 4) break; if (t === R && d < 4) { d = 3; continue; }
          var dv = d < 4 ? DB[d] : DR[d - 4];
          rr = r + dv[0]; cc = c + dv[1];
          while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
            to = rr * 8 + cc; tv = b[to];
            if (!tv) { if (!capsOnly) add(sq, to, 0, 0); } else { if ((tv > 0) !== (side > 0)) add(sq, to, 0, 0); break; }
            rr += dv[0]; cc += dv[1];
          }
        }
      }
    }
    return out;
  }
  function make(p, m) {
    var f = mf(m), t = mt(m), pr = mp(m), fl = mg(m), pc = p.b[f], cap = p.b[t], side = p.side, capSq = t;
    var u = { m: m, cap: cap, cr: p.cr, ep: p.ep, half: p.half, full: p.full, capSq: t };
    if (fl === F_EP) { capSq = side > 0 ? t + 8 : t - 8; u.cap = p.b[capSq]; u.capSq = capSq; p.b[capSq] = 0; }
    p.b[t] = pr ? side * pr : pc; p.b[f] = 0;
    if (fl === F_KS) { p.b[t - 1] = p.b[t + 1]; p.b[t + 1] = 0; } else if (fl === F_QS) { p.b[t + 1] = p.b[t - 2]; p.b[t - 2] = 0; }
    var ap = pc > 0 ? pc : -pc;
    if (ap === K) p.kp[side > 0 ? 1 : 2] = t;
    // quyền nhập thành
    if (ap === K) p.cr &= side > 0 ? ~3 : ~12;
    if (f === 63 || t === 63) p.cr &= ~1; if (f === 56 || t === 56) p.cr &= ~2; if (f === 7 || t === 7) p.cr &= ~4; if (f === 0 || t === 0) p.cr &= ~8;
    p.ep = fl === F_DP ? (side > 0 ? t + 8 : t - 8) : -1;
    p.half = (ap === P || u.cap) ? 0 : p.half + 1; if (side < 0) p.full++;
    p.side = -side; p.stack.push(u); return u;
  }
  function unmake(p) {
    var u = p.stack.pop(), m = u.m, f = mf(m), t = mt(m), pr = mp(m), fl = mg(m);
    p.side = -p.side; var side = p.side;
    var pc = pr ? side * P : p.b[t];
    p.b[f] = pc; p.b[t] = 0;
    if (fl === F_EP) p.b[u.capSq] = u.cap; else p.b[t] = u.cap;
    if (fl === F_KS) { p.b[t + 1] = p.b[t - 1]; p.b[t - 1] = 0; } else if (fl === F_QS) { p.b[t - 2] = p.b[t + 1]; p.b[t + 1] = 0; }
    if ((pc > 0 ? pc : -pc) === K) p.kp[side > 0 ? 1 : 2] = f;
    p.cr = u.cr; p.ep = u.ep; p.half = u.half; p.full = u.full;
  }
  function legalMoves(p) {
    var ms = pseudo(p), out = [], i, side = p.side;
    for (i = 0; i < ms.length; i++) { make(p, ms[i]); if (!inCheck(p, side)) out.push(ms[i]); unmake(p); }
    return out;
  }
  function legalFrom(p, sq) { return legalMoves(p).filter(function (m) { return mf(m) === sq; }); }
  function perft(p, d) { if (!d) return 1; var ms = legalMoves(p); if (d === 1) return ms.length; var n = 0, i; for (i = 0; i < ms.length; i++) { make(p, ms[i]); n += perft(p, d - 1); unmake(p); } return n; }

  function insufficient(p) {
    var minors = [], i, v, t;
    for (i = 0; i < 64; i++) { v = p.b[i]; if (!v) continue; t = v > 0 ? v : -v; if (t === K) continue; if (t === P || t === R || t === Q) return false; minors.push([t, v > 0 ? 1 : -1, ((i >> 3) + (i & 7)) & 1]); }
    if (minors.length <= 1) return true;
    var allB = minors.every(function (x) { return x[0] === B; });
    if (allB) { var col = minors[0][2]; return minors.every(function (x) { return x[2] === col; }); }
    return false;
  }
  function status(p) { // kết quả theo luật cơ bản (chưa tính lặp thế)
    var n = legalMoves(p).length, chk = inCheck(p, p.side);
    if (!n) return { over: true, mate: chk, stalemate: !chk, loser: chk ? p.side : 0, check: chk };
    if (insufficient(p)) return { over: true, draw: 'insufficient', check: chk };
    if (p.half >= 100) return { over: true, draw: 'fifty', check: chk };
    return { over: false, check: chk };
  }

  /* ---- SAN ---- */
  function san(p, m) {
    var f = mf(m), t = mt(m), pc = p.b[f], ap = pc > 0 ? pc : -pc, fl = mg(m), s;
    if (fl === F_KS) s = 'O-O'; else if (fl === F_QS) s = 'O-O-O';
    else {
      var cap = p.b[t] || fl === F_EP;
      if (ap === P) { s = cap ? 'abcdefgh'[f & 7] + 'x' + sqName(t) : sqName(t); if (mp(m)) s += '=' + CH[mp(m)]; }
      else {
        s = CH[ap]; var others = legalMoves(p).filter(function (x) { return x !== m && mt(x) === t && p.b[mf(x)] === pc; });
        if (others.length) { var sameFile = others.some(function (x) { return (mf(x) & 7) === (f & 7); }), sameRank = others.some(function (x) { return (mf(x) >> 3) === (f >> 3); }); if (!sameFile) s += 'abcdefgh'[f & 7]; else if (!sameRank) s += (8 - (f >> 3)); else s += sqName(f); }
        if (cap) s += 'x'; s += sqName(t);
      }
    }
    make(p, m); var st = status(p); unmake(p);
    if (st.mate) s += '#'; else if (st.check) s += '+';
    return s;
  }
  function moveStr(m) { return sqName(mf(m)) + sqName(mt(m)) + (mp(m) ? CH[mp(m)].toLowerCase() : ''); }
  function parseMove(p, s) { var f = sqFrom(s.slice(0, 2)), t = sqFrom(s.slice(2, 4)), pr = s[4] ? LET[s[4]] : 0, ms = legalMoves(p), i; for (i = 0; i < ms.length; i++) if (mf(ms[i]) === f && mt(ms[i]) === t && mp(ms[i]) === (pr || 0)) return ms[i]; return -1; }

  /* ---- đánh giá ---- */
  function evaluate(p) {
    var b = p.b, s = 0, sq, v, t, r, c, sd, val, wb = 0, bb = 0, mat = 0, wk = 0, bk = 0;
    for (sq = 0; sq < 64; sq++) { v = b[sq]; if (!v) continue; t = v > 0 ? v : -v; if (t !== K && t !== P) mat += VAL[t]; }
    var endg = mat <= 2600;
    for (sq = 0; sq < 64; sq++) {
      v = b[sq]; if (!v) continue; sd = v > 0 ? 1 : -1; t = v * sd; r = sq >> 3; c = sq & 7; val = VAL[t];
      var rr = sd > 0 ? 7 - r : r; // số hàng đã tiến
      var cd = 3.5 - Math.max(Math.abs(c - 3.5), Math.abs(rr - 3.5)); // gần tâm
      var cf = 3.5 - Math.abs(c - 3.5);
      switch (t) {
        case P: val += [0, 0, 4, 10, 22, 40, 70, 0][rr] + (c === 3 || c === 4 ? (rr < 5 ? rr * 3 : 0) : 0) + (endg ? rr * 4 : 0); break;
        case N: val += cd * 12 - (rr === 0 ? 8 : 0); break;
        case B: val += cd * 6 - (rr === 0 ? 6 : 0); wb += sd > 0 ? 1 : 0; bb += sd < 0 ? 1 : 0; break;
        case R: val += (rr === 6 ? 18 : 0) + cf * 1; break;
        case Q: val += cd * 3; break;
        case K: if (endg) val += cd * 10; else { val += (rr === 0 ? 14 : -rr * 12) + (c <= 2 || c >= 6 ? 12 : -8 * (rr === 0 ? 1 : 0)); } break;
      }
      s += sd * val;
    }
    if (wb >= 2) s += 30; if (bb >= 2) s -= 30;
    return p.side > 0 ? s : -s;
  }

  var nodes, deadline, stopped, killers;
  function score(p, m) {
    var cap = p.b[mt(m)], f = p.b[mf(m)], sc = 0;
    if (cap || mg(m) === F_EP) sc = 10 * VAL[cap ? (cap > 0 ? cap : -cap) : 1] - VAL[f > 0 ? f : -f] / 10 + 100000;
    if (mp(m)) sc += 90000 + mp(m);
    return sc;
  }
  function orderMoves(p, ms, ply) {
    var sc = ms.map(function (m) { var s = score(p, m); if (!s && killers[ply] && (killers[ply][0] === m || killers[ply][1] === m)) s = 50000; return s; });
    var idx = ms.map(function (_, i) { return i; }).sort(function (a, c) { return sc[c] - sc[a]; });
    return idx.map(function (i) { return ms[i]; });
  }
  function qsearch(p, alpha, beta, ply, qd) {
    var stand = evaluate(p);
    if (qd <= 0) return stand; if (stand >= beta) return stand; if (stand > alpha) alpha = stand;
    var side = p.side, ms = orderMoves(p, pseudo(p, true), 99), i, sc;
    for (i = 0; i < ms.length; i++) {
      make(p, ms[i]); if (inCheck(p, side)) { unmake(p); continue; }
      sc = -qsearch(p, -beta, -alpha, ply + 1, qd - 1); unmake(p);
      if (sc >= beta) return sc; if (sc > alpha) alpha = sc;
    }
    return alpha;
  }
  function negamax(p, depth, alpha, beta, ply) {
    if ((++nodes & 1023) === 0 && Date.now() > deadline) stopped = true; if (stopped) return 0;
    var side = p.side, chk = inCheck(p, side);
    if (chk && ply < 8) depth++;
    if (p.half >= 100) return 0;
    if (depth <= 0) return qsearch(p, alpha, beta, ply, 5);
    var ms = orderMoves(p, pseudo(p), ply), i, sc, best = -MATE - 1, any = false;
    for (i = 0; i < ms.length; i++) {
      make(p, ms[i]); if (inCheck(p, side)) { unmake(p); continue; } any = true;
      sc = -negamax(p, depth - 1, -beta, -alpha, ply + 1); unmake(p); if (stopped) return 0;
      if (sc > best) best = sc;
      if (sc > alpha) alpha = sc;
      if (alpha >= beta) { var cp = p.b[mt(ms[i])]; if (!cp) { killers[ply] = killers[ply] || [0, 0]; if (killers[ply][0] !== ms[i]) { killers[ply][1] = killers[ply][0]; killers[ply][0] = ms[i]; } } break; }
    }
    if (!any) return chk ? -MATE + ply : 0;
    return best;
  }
  function search(p0, opts) {
    opts = opts || {}; var p = p0.clone(), maxD = opts.depth || 3, limit = opts.ms || 2500, noise = opts.noise || 0;
    nodes = 0; stopped = false; killers = []; deadline = Date.now() + limit;
    var root = legalMoves(p); if (!root.length) return null; if (root.length === 1) return { move: root[0], score: 0, depth: 0 };
    root = orderMoves(p, root, 0);
    var bestMove = root[0], bestScore = 0, done = 0, d, i, sc;
    for (d = 1; d <= maxD; d++) {
      var alpha = -MATE - 10, beta = MATE + 10, cur = [], curBest = null, curS = -Infinity;
      for (i = 0; i < root.length; i++) {
        make(p, root[i]); sc = -negamax(p, d - 1, -beta, -alpha, 1); unmake(p);
        if (stopped) break;
        if (noise) sc += (Math.random() - 0.5) * noise;
        cur.push([root[i], sc]); if (sc > curS) { curS = sc; curBest = root[i]; }
        if (!noise && sc > alpha) alpha = sc;
      }
      if (stopped) break;
      bestMove = curBest; bestScore = curS; done = d;
      cur.sort(function (a, c) { return c[1] - a[1]; }); root = cur.map(function (x) { return x[0]; });
      if (bestScore > MATE - 50) break;
    }
    return { move: bestMove, score: bestScore, depth: done };
  }
  var LEVELS = [
    { id: 0, name: 'Tập sự', depth: 1, ms: 300, noise: 420 },
    { id: 1, name: 'Dễ', depth: 2, ms: 600, noise: 160 },
    { id: 2, name: 'Vừa', depth: 3, ms: 1500, noise: 40 },
    { id: 3, name: 'Khá', depth: 4, ms: 3000, noise: 10 },
    { id: 4, name: 'Khó', depth: 6, ms: 5500, noise: 0 }
  ];
  root.Chess = { START_FEN: START_FEN, fromFEN: fromFEN, toFEN: toFEN, posKey: posKey, pseudo: pseudo, legalMoves: legalMoves, legalFrom: legalFrom, make: make, unmake: unmake, inCheck: inCheck, status: status, perft: perft, san: san, moveStr: moveStr, parseMove: parseMove, sqName: sqName, sqFrom: sqFrom, evaluate: evaluate, search: search, LEVELS: LEVELS, MATE: MATE, mf: mf, mt: mt, mp: mp, mg: mg, VAL: VAL, insufficient: insufficient };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Chess;
})(typeof self !== 'undefined' ? self : this);
