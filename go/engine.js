/* Cờ vây: luật và máy đánh. Dùng chung cho trang, Web Worker và node (kiểm thử).
   Bàn là mảng 1 chiều n*n: 0 trống, 1 Đen, 2 Trắng. Đen đi trước. Nước -1 là bỏ lượt. */
(function (g) {
  'use strict';
  var NB = {}, DG = {};
  function nbs(n) {
    if (NB[n]) return NB[n];
    var a = [], d = [], i, x, y;
    for (i = 0; i < n * n; i++) {
      x = i % n; y = i / n | 0; var l = [], q = [];
      if (x) l.push(i - 1); if (x < n - 1) l.push(i + 1); if (y) l.push(i - n); if (y < n - 1) l.push(i + n);
      if (x && y) q.push(i - n - 1); if (x < n - 1 && y) q.push(i - n + 1); if (x && y < n - 1) q.push(i + n - 1); if (x < n - 1 && y < n - 1) q.push(i + n + 1);
      a.push(l); d.push(q);
    }
    DG[n] = d; return NB[n] = a;
  }
  var mark = new Int32Array(361), lmark = new Int32Array(361), gen = 0, stack = new Int16Array(361), grp = new Int16Array(361), grpN = 0;
  // gom đám quân chứa s, trả số khí (dừng đếm sớm khi đã đạt max); đám nằm trong grp[0..grpN)
  function libs(b, N, s, max) {
    var c = b[s], sp = 0, L = 0, i, p, q, nb;
    gen++; grpN = 0; stack[sp++] = s; mark[s] = gen;
    while (sp) {
      p = stack[--sp]; grp[grpN++] = p; nb = N[p];
      for (i = 0; i < nb.length; i++) {
        q = nb[i];
        if (b[q] === 0) { if (lmark[q] !== gen) { lmark[q] = gen; L++; if (max && L >= max) return L; } }
        else if (b[q] === c && mark[q] !== gen) { mark[q] = gen; stack[sp++] = q; }
      }
    }
    return L;
  }
  // đặt quân c vào p trên bàn b (sửa trực tiếp). Trả null nếu trái luật, ngược lại {cap:[...], ko}
  function place(b, n, p, c, ko) {
    if (b[p] !== 0 || p === ko) return null;
    var N = nbs(n), nb = N[p], o = 3 - c, cap = [], i, k, q;
    b[p] = c;
    for (i = 0; i < nb.length; i++) {
      q = nb[i];
      if (b[q] === o && libs(b, N, q, 1) === 0) for (k = 0; k < grpN; k++) { b[grp[k]] = 0; cap.push(grp[k]); }
    }
    var l = libs(b, N, p, 2);
    if (l === 0) { b[p] = 0; return null; } // tự sát: cấm
    var nk = -1;
    if (cap.length === 1 && grpN === 1 && l === 1) nk = cap[0]; // hình cướp (ko)
    return { cap: cap, ko: nk };
  }
  function newGame(n, rules, handicap) {
    var G = { n: n, rules: rules || 'cn', hc: handicap || 0, b: new Array(n * n).fill(0), turn: 1, ko: -1, cap: [0, 0, 0], passes: 0, moves: [], seen: {} };
    G.komi = G.hc ? 0.5 : G.rules === 'jp' ? 6.5 : 7.5;
    if (G.hc > 1) { handicapPoints(n, G.hc).forEach(function (p) { G.b[p] = 1; }); G.turn = 2; }
    G.seen[key(G.b)] = 1;
    return G;
  }
  function handicapPoints(n, k) {
    var e = n < 13 ? 2 : 3, f = n - 1 - e, m = (n - 1) / 2;
    function P(x, y) { return y * n + x; }
    var tr = P(f, e), bl = P(e, f), br = P(f, f), tl = P(e, e), c = P(m, m), L = P(e, m), R = P(f, m), T = P(m, e), B = P(m, f);
    var S = { 2: [tr, bl], 3: [tr, bl, br], 4: [tr, bl, br, tl], 5: [tr, bl, br, tl, c], 6: [tr, bl, br, tl, L, R], 7: [tr, bl, br, tl, L, R, c], 8: [tr, bl, br, tl, L, R, T, B], 9: [tr, bl, br, tl, L, R, T, B, c] };
    return S[k] || [];
  }
  function key(b) { return b.join(''); }
  // trả lý do trái luật ('' nếu đi được); nếu đi được thì cập nhật G
  function play(G, p) {
    if (p < 0) { G.passes++; G.ko = -1; G.moves.push(-1); G.turn = 3 - G.turn; return ''; }
    if (G.b[p] !== 0) return 'Chỗ này đã có quân';
    if (p === G.ko) return 'Đang là thế cướp (ko): phải đi nơi khác một nước rồi mới được bắt lại';
    var b = G.b.slice(), r = place(b, G.n, p, G.turn, -1);
    if (!r) return 'Nước tự sát: quân đặt xuống không còn khí';
    var k = key(b);
    if (G.seen[k]) return 'Không được lặp lại thế cờ đã xuất hiện (luật cướp)';
    G.b = b; G.seen[k] = 1; G.ko = r.ko; G.cap[G.turn] += r.cap.length; G.passes = 0; G.moves.push(p); G.turn = 3 - G.turn; G.lastCap = r.cap;
    return '';
  }
  function legal(G, p) { if (p < 0) return true; if (G.b[p] || p === G.ko) return false; var b = G.b.slice(); return !!place(b, G.n, p, G.turn, -1) && !G.seen[key(b)]; }
  // vùng đất: mỗi ô trống thuộc bên duy nhất bao quanh nó
  function territory(b, n) {
    var N = nbs(n), own = new Array(n * n).fill(0), done = new Array(n * n).fill(false), i;
    for (i = 0; i < n * n; i++) {
      if (b[i] || done[i]) continue;
      var reg = [i], touch = 0, h = 0; done[i] = true;
      while (h < reg.length) { var nb = N[reg[h++]], k; for (k = 0; k < nb.length; k++) { var q = nb[k]; if (b[q]) touch |= b[q]; else if (!done[q]) { done[q] = true; reg.push(q); } } }
      if (touch === 1 || touch === 2) reg.forEach(function (q) { own[q] = touch; });
    }
    return own;
  }
  // dead: {chỉ số: true} các quân chết
  function score(G, dead) {
    var n = G.n, b = G.b.slice(), pris = [0, G.cap[1], G.cap[2]], i;
    for (i in dead || {}) if (dead[i] && b[i]) { pris[3 - b[i]]++; b[i] = 0; }
    var own = territory(b, n), terr = [0, 0, 0], stones = [0, 0, 0];
    for (i = 0; i < n * n; i++) { if (b[i]) stones[b[i]]++; else terr[own[i]]++; }
    var B, W;
    if (G.rules === 'jp') { B = terr[1] + pris[1]; W = terr[2] + pris[2] + G.komi; }
    else { B = stones[1] + terr[1]; W = stones[2] + terr[2] + G.komi + (G.hc > 1 ? G.hc : 0); }
    return { b: B, w: W, terr: terr, stones: stones, pris: pris, own: own, winner: B > W ? 1 : 2, margin: Math.abs(B - W) };
  }

  /* ================= MÁY ================= */
  function eye(b, n, p, c) { // mắt thật của c: không lấp
    var nb = nbs(n)[p], i;
    for (i = 0; i < nb.length; i++) if (b[nb[i]] !== c) return false;
    var d = DG[n][p], bad = 0;
    for (i = 0; i < d.length; i++) if (b[d[i]] === 3 - c) bad++;
    return d.length < 4 ? bad === 0 : bad < 2;
  }
  // nước cấp bách quanh nước vừa đi: bắt đám đang bị chiếu, hoặc cứu đám mình
  function urgent(b, n, last, c) {
    if (last < 0) return [];
    var N = nbs(n), around = [last].concat(N[last]), out = [], i, k, j;
    for (i = 0; i < around.length; i++) {
      var s = around[i]; if (!b[s] || libs(b, N, s, 2) !== 1) continue;
      var lib = -1;
      for (k = 0; k < grpN && lib < 0; k++) { var nb = N[grp[k]]; for (j = 0; j < nb.length; j++) if (!b[nb[j]]) { lib = nb[j]; break; } }
      if (lib >= 0) out.push(lib);
    }
    return out;
  }
  function selfAtari(b, n, p, c) { // đi vào p xong chỉ còn 1 khí mà không bắt được gì, đám từ 3 quân
    var t = b.slice(), r = place(t, n, p, c, -1);
    if (!r || r.cap.length) return false;
    return libs(t, nbs(n), p, 2) === 1 && grpN > 2;
  }
  var emp = new Int16Array(361);
  function playout(b, n, turn, ko, last, amaf) {
    var passes = 0, max = n * n * 2, step, i, len;
    for (step = 0; step < max && passes < 2; step++) {
      var mv = -1, r = null, u = urgent(b, n, last, turn);
      for (i = 0; i < u.length && mv < 0; i++) { if (Math.random() < 0.9 && !selfAtari(b, n, u[i], turn)) { r = place(b, n, u[i], turn, ko); if (r) mv = u[i]; } }
      if (mv < 0) {
        len = 0; for (i = 0; i < n * n; i++) if (!b[i]) emp[len++] = i;
        var tries = len;
        while (tries > 0) {
          var k = Math.random() * tries | 0, p = emp[k]; emp[k] = emp[--tries];
          if (eye(b, n, p, turn)) continue;
          r = place(b, n, p, turn, ko); if (!r) continue;
          // tự đưa đám từ 3 quân vào thế bị chiếu: thường bỏ
          if (!r.cap.length && libs(b, nbs(n), p, 2) === 1 && grpN > 2 && Math.random() < 0.85) { b[p] = 0; r = null; continue; }
          mv = p; break;
        }
      }
      if (mv < 0) { passes++; ko = -1; }
      else { passes = 0; ko = r.ko; if (amaf && !amaf[mv]) amaf[mv] = turn; }
      last = mv; turn = 3 - turn;
    }
    return b;
  }
  function areaWinner(b, n, komi) {
    var own = territory(b, n), s = 0, i;
    for (i = 0; i < n * n; i++) { var v = b[i] || own[i]; if (v === 1) s++; else if (v === 2) s--; }
    return s > komi ? 1 : 2;
  }
  function moveList(b, n, turn, ko, moveNo) {
    var out = [], i, occupied = 0;
    for (i = 0; i < n * n; i++) if (b[i]) occupied++;
    for (i = 0; i < n * n; i++) {
      if (b[i] || i === ko || eye(b, n, i, turn)) continue;
      var t = b.slice(), r = place(t, n, i, turn, ko); if (!r) continue;
      var x = i % n, y = i / n | 0, edge = Math.min(x, y, n - 1 - x, n - 1 - y), prior = 0.5, w = 4;
      var near = false, dx, dy;
      for (dy = -2; dy <= 2 && !near; dy++) for (dx = -2; dx <= 2; dx++) { var X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n && b[Y * n + X]) { near = true; break; } }
      if (occupied < n * n / 4 && !near) { if (edge === 0) { prior = 0.1; w = 20; } else if (edge === 1) { prior = 0.3; w = 14; } else if (edge === 2 || edge === 3) { prior = 0.7; w = 14; } else if (n > 9) { prior = 0.4; w = 10; } }
      if (r.cap.length) { prior = 0.9; w = 10 + r.cap.length * 8; }
      else if (selfAtari(b, n, i, turn)) { prior = 0.1; w = 20; }
      out.push({ p: i, prior: prior, w: w, pb: r.cap.length ? 0.1 + 0.05 * Math.min(r.cap.length, 6) : 0 });
    }
    return out;
  }
  // tìm nước đi: MCTS có RAVE. opt: {ms, maxSims}
  function think(G, opt) {
    var n = G.n, root = { kids: null, v: 0, turn: G.turn }, t0 = Date.now(), sims = 0;
    var komi = G.komi + (G.rules !== 'jp' && G.hc > 1 ? G.hc : 0);
    function expand(node, b, turn, ko) { node.kids = moveList(b, n, turn, ko).map(function (m) { return { p: m.p, pb: m.pb, v: m.w, win: m.w * m.prior, av: 0, aw: 0, kids: null }; }); }
    expand(root, G.b.slice(), G.turn, G.ko);
    root.kids = root.kids.filter(function (k) { return legal(G, k.p); });
    if (!root.kids.length) return { move: -1, rate: 0.5, sims: 0 };
    var urg = urgent(G.b.slice(), n, G.moves.length ? G.moves[G.moves.length - 1] : -1, G.turn);
    root.kids.forEach(function (k) { if (urg.indexOf(k.p) >= 0) { k.v += 30; k.win += 27; k.pb += 0.1; } });
    var max = opt.maxSims || 1e9, ms = opt.ms || 1000;
    while (sims < max && (Date.now() - t0 < ms || sims < 30)) {
      var b = G.b.slice(), node = root, turn = G.turn, ko = G.ko, last = -1, path = [root], amaf = new Uint8Array(n * n), moved = [];
      while (node.kids && node.kids.length) {
        var best = null, bv = -1e9, i, logv = Math.log(node.v + 1);
        for (i = 0; i < node.kids.length; i++) {
          var k = node.kids[i], q = k.win / k.v, rq = k.av ? k.aw / k.av : q, beta = k.av / (k.av + k.v + k.av * k.v / 500 + 1e-9);
          var val = (1 - beta) * q + beta * rq + 0.2 * Math.sqrt(logv / (k.v + 1)) + k.pb * 300 / (k.v + 300) + Math.random() * 1e-4;
          if (val > bv) { bv = val; best = k; }
        }
        var r = place(b, n, best.p, turn, ko); if (!r) { best.v += 1000; break; }
        ko = r.ko; last = best.p; moved.push([best.p, turn]); node = best; path.push(node); turn = 3 - turn;
        if (!node.kids && node.v >= (node.base === undefined ? (node.base = node.v + 8) : node.base)) { expand(node, b, turn, ko); }
      }
      playout(b, n, turn, ko, last, amaf);
      var winner = areaWinner(b, n, komi), j, d;
      for (d = 0; d < moved.length; d++) if (!amaf[moved[d][0]]) amaf[moved[d][0]] = moved[d][1];
      for (j = 0; j < path.length; j++) {
        var nd = path[j], mover = j === 0 ? 3 - G.turn : (j % 2 ? G.turn : 3 - G.turn), toPlay = 3 - mover;
        nd.v++; if (winner === mover) nd.win = (nd.win || 0) + 1;
        if (nd.kids) for (i = 0; i < nd.kids.length; i++) { var c = nd.kids[i]; if (amaf[c.p] === toPlay) { c.av++; if (winner === toPlay) c.aw++; } }
      }
      sims++;
    }
    var top = root.kids.slice().sort(function (a, b) { return b.v - a.v || b.win / b.v - a.win / a.v; })[0];
    return { move: top.p, rate: top.win / top.v, sims: sims };
  }
  // chủ sở hữu ước tính (để gợi ý quân chết)
  function ownership(G, count, ms) {
    var n = G.n, sum = new Array(n * n).fill(0), t0 = Date.now(), done = 0, i;
    while (done < count && (done < 40 || Date.now() - t0 < (ms || 1500))) {
      var b = playout(G.b.slice(), n, done % 2 ? 1 : 2, -1, -1), own = territory(b, n);
      for (i = 0; i < n * n; i++) { var v = b[i] || own[i]; sum[i] += v === 1 ? 1 : v === 2 ? -1 : 0; }
      done++;
    }
    return sum.map(function (s) { return s / done; });
  }
  function deadStones(G) {
    var own = ownership(G, 300, 2000), dead = {}, N = nbs(G.n), seen = {}, i, k;
    for (i = 0; i < G.n * G.n; i++) {
      if (!G.b[i] || seen[i]) continue;
      libs(G.b, N, i, 0); var s = 0, mem = []; for (k = 0; k < grpN; k++) { mem.push(grp[k]); seen[grp[k]] = 1; s += own[grp[k]] * (G.b[i] === 1 ? 1 : -1); }
      if (s / mem.length < (mem.length <= 3 ? -0.15 : -0.4)) mem.forEach(function (p) { dead[p] = true; });
    }
    return dead;
  }
  // mức dễ: phần lớn theo bản năng (bắt, cứu), ít tính
  function choose(G, level) {
    var last = G.moves.length ? G.moves[G.moves.length - 1] : -1, n = G.n;
    var L = [{ ms: 150, maxSims: 60, blunder: 0.35 }, { ms: 700, maxSims: 900 }, { ms: 2000 }, { ms: 5000 }][level] || { ms: 1000 };
    var ms = L.ms * (n === 19 ? 1.6 : n === 13 ? 1.3 : 1);
    if (G.passes) { // đối thủ vừa bỏ lượt: nếu đang thắng thì cũng bỏ lượt để tính điểm
      var sc = score(G, deadStones(G)); if (sc.winner === G.turn) return { move: -1, rate: 0.9, sims: 0 };
    }
    var r = think(G, { ms: ms, maxSims: L.maxSims });
    if (L.blunder && Math.random() < L.blunder) {
      var u = urgent(G.b.slice(), n, last, G.turn).filter(function (p) { return legal(G, p); }), all = moveList(G.b.slice(), n, G.turn, G.ko).filter(function (m) { return m.prior >= 0.4 && legal(G, m.p); });
      if (u.length) r.move = u[0]; else if (all.length) r.move = all[Math.random() * all.length | 0].p;
    }
    if (G.moves.length > n * n * 0.6 && r.rate < 0.06) r.move = -1;
    return r;
  }
  g.GO = { ownership: ownership, newGame: newGame, play: play, legal: legal, place: place, territory: territory, score: score, think: think, choose: choose, deadStones: deadStones, handicapPoints: handicapPoints, nbs: nbs };
  if (typeof module !== 'undefined') module.exports = g.GO;
})(typeof self !== 'undefined' ? self : this);
