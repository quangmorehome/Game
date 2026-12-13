/* Domino — luật thuần (không DOM). Bộ double-six 28 quân.
   Chế độ: 'draw' (bốc kho) | 'block' (không bốc). Chấm: chuẩn (điểm nút còn lại) | All Fives (spinner 4 hướng, ghi khi tổng đầu chia hết 5).
   Bàn: S.C = quân đầu tiên; S.arms = {L,R,U,D}, mỗi quân trong nhánh lưu [nút chạm, nút hướng ra]. */
(function (g) {
  'use strict';
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pips(h) { var s = 0; h.forEach(function (t) { s += t[0] + t[1]; }); return s; }
  function r5(x) { return Math.round(x / 5) * 5; }
  function unit(S, seat) { return S.teams ? seat % 2 : seat; }
  function newMatch(n, names, bot, target, o) {
    o = o || {};
    var teams = !!o.teams && n === 4, nu = teams ? 2 : n, sc = []; for (var i = 0; i < nu; i++) sc.push(0);
    var S = { n: n, names: names.slice(), bot: bot.slice(), target: target, mode: o.mode === 'block' ? 'block' : 'draw', fives: !!o.fives, teams: teams,
      scores: sc, round: 0, hands: [], yard: [], C: null, arms: { L: [], R: [], U: [], D: [] }, turn: 0, passes: 0, phase: 'play', lastWin: -1, res: null, msg: '', rid: 0, gain: null };
    deal(S, -1); return S;
  }
  function deal(S, starter) {
    var all = []; for (var a = 0; a <= 6; a++) for (var b = a; b <= 6; b++) all.push([a, b]);
    shuffle(all); var per = (S.n === 2 || S.mode === 'block') ? 7 : 5, k;
    S.hands = []; for (k = 0; k < S.n; k++) S.hands.push(all.splice(0, per));
    S.yard = all; S.C = null; S.arms = { L: [], R: [], U: [], D: [] }; S.passes = 0; S.phase = 'play'; S.res = null; S.gain = null; S.round++; S.rid++;
    if (starter < 0 || starter >= S.n) { // ván đầu: đôi lớn nhất đi trước (không có đôi: quân tổng lớn nhất)
      var best = -1, who = 0, ti = 0;
      for (k = 0; k < S.n; k++) S.hands[k].forEach(function (t, i) { var v = (t[0] === t[1] ? 100 : 0) + t[0] + t[1] + Math.max(t[0], t[1]) / 10; if (v > best) { best = v; who = k; ti = i; } });
      S.turn = who; play(S, who, ti, 'R'); if (S.phase === 'play') S.msg = S.names[who] + ' đánh quân lớn nhất trước.';
    } else { S.turn = starter; S.msg = S.names[starter] + ' đi trước (thắng ván trước).'; }
  }
  function spinOpen(S) { return !!(S.fives && S.C && S.C[0] === S.C[1] && S.arms.L.length && S.arms.R.length); }
  function sides(S) { return spinOpen(S) ? ['L', 'R', 'U', 'D'] : ['L', 'R']; }
  function endVal(S, X) {
    var arm = S.arms[X]; if (arm.length) return arm[arm.length - 1][1];
    if (!S.C) return null; return X === 'R' ? S.C[1] : S.C[0];
  }
  function ends(S) { return S.C ? { L: endVal(S, 'L'), R: endVal(S, 'R'), U: spinOpen(S) ? endVal(S, 'U') : null, D: spinOpen(S) ? endVal(S, 'D') : null } : null; }
  // tổng nút các đầu mở (đôi ở đầu tính cả hai nửa)
  function endsSum(S) {
    if (!S.C) return 0; var tot = 0, C = S.C, dbl = C[0] === C[1], X, arm, t;
    ['L', 'R', 'U', 'D'].forEach(function (X) {
      arm = S.arms[X];
      if (arm.length) { t = arm[arm.length - 1]; tot += t[0] === t[1] ? 2 * t[1] : t[1]; }
      else if (X === 'L' || X === 'R') {
        if (dbl) tot += (!S.arms.L.length && !S.arms.R.length) ? (X === 'L' ? 2 * C[0] : 0) : 2 * C[0];
        else tot += X === 'L' ? C[0] : C[1];
      }
    });
    return tot;
  }
  function legal(S, seat) {
    var out = [], sd = sides(S);
    S.hands[seat].forEach(function (t, i) {
      if (!S.C) { out.push({ i: i, side: 'R' }); return; }
      sd.forEach(function (X) { var v = endVal(S, X); if (t[0] === v || t[1] === v) out.push({ i: i, side: X }); });
    });
    return out;
  }
  function isLegal(S, seat, i, side) { return legal(S, seat).some(function (m) { return m.i === i && m.side === side; }); }
  function advance(S) { S.turn = (S.turn + 1) % S.n; }
  function put(S, t, side) { // đặt quân (không đổi tay)
    var v, nt;
    if (!S.C) { S.C = [t[0], t[1]]; return S.C; }
    v = endVal(S, side); nt = t[0] === v ? [t[0], t[1]] : [t[1], t[0]]; S.arms[side].push(nt); return nt;
  }
  function play(S, seat, i, side) {
    var t = S.hands[seat][i], nt;
    S.hands[seat].splice(i, 1); nt = put(S, t, side);
    S.passes = 0; S.msg = S.names[seat] + ' đánh ' + t[0] + '-' + t[1] + '.'; S.gain = null;
    if (S.fives) {
      var sm = endsSum(S);
      if (sm > 0 && sm % 5 === 0) { var u = unit(S, seat); S.scores[u] += sm; S.gain = { seat: seat, pts: sm }; S.msg += ' Ghi ' + sm + ' điểm!'; }
    }
    if (!S.hands[seat].length) endRound(S, seat, 'out');
    else if (checkOver(S)) { S.res = { w: topUnit(S), how: 'points', pts: 0, tot: S.hands.map(pips) }; S.lastWin = seat; S.phase = 'over'; }
    else advance(S);
    return nt;
  }
  function topUnit(S) { var b = 0; S.scores.forEach(function (x, k) { if (x > S.scores[b]) b = k; }); return b; }
  function checkOver(S) { return Math.max.apply(null, S.scores) >= S.target; }
  function canDraw(S, seat) { return S.mode === 'draw' && S.phase === 'play' && S.turn === seat && !legal(S, seat).length && S.yard.length > 0; }
  function canPass(S, seat) { return S.phase === 'play' && S.turn === seat && !legal(S, seat).length && !(S.mode === 'draw' && S.yard.length > 0); }
  function draw(S, seat) { var t = S.yard.pop(); S.hands[seat].push(t); S.msg = S.names[seat] + ' bốc 1 quân.'; return t; }
  function pass(S, seat) {
    S.passes++; S.msg = S.names[seat] + ' không có quân, qua lượt.'; S.gain = null;
    if (S.passes >= S.n) endRound(S, -1, 'block'); else advance(S);
  }
  function endRound(S, seat, how) {
    var tot = S.hands.map(pips), nu = S.scores.length, ut = [], k, w = -1, pts = 0, sum;
    for (k = 0; k < nu; k++) ut.push(0); tot.forEach(function (x, s) { ut[unit(S, s)] += x; });
    sum = ut.reduce(function (a, b) { return a + b; }, 0);
    if (how === 'out') { w = unit(S, seat); pts = sum - ut[w]; }
    else {
      var mn = Math.min.apply(null, ut), c = ut.filter(function (x) { return x === mn; }).length;
      if (c === 1) { w = ut.indexOf(mn); pts = sum - nu * ut[w]; if (pts < 0) pts = 0; }
    }
    if (S.fives) pts = r5(pts);
    if (w >= 0) S.scores[w] += pts;
    var ws = how === 'out' ? seat : -1;
    if (w >= 0 && how === 'block') { var bs = -1, bv = 1e9; tot.forEach(function (x, s) { if (unit(S, s) === w && x < bv) { bv = x; bs = s; } }); ws = bs; }
    S.lastWin = ws; S.res = { w: w, how: how, pts: pts, tot: tot, ws: ws };
    S.phase = checkOver(S) ? 'over' : 'round';
    if (S.phase === 'over') S.res.w = topUnit(S);
  }
  function nextRound(S) { deal(S, S.lastWin); }
  // ---- máy ----
  function botChoose(S, seat) {
    var L = legal(S, seat), best = null, bs = -1e9;
    L.forEach(function (m) {
      var t = S.hands[seat][m.i], sc = t[0] + t[1] + (t[0] === t[1] ? 3 : 0), open = [], rest = S.hands[seat].filter(function (_, k) { return k !== m.i; });
      if (!S.C) open = [t[0], t[1]];
      else {
        var sv = S.C, snap = S.arms[m.side].length; var tmp = put(S, t, m.side);
        if (S.fives) { var sm = endsSum(S); if (sm > 0 && sm % 5 === 0) sc += sm * 1.6; }
        sides(S).forEach(function (X) { open.push(endVal(S, X)); });
        S.arms[m.side].pop();
      }
      open.forEach(function (v) { rest.forEach(function (r) { if (r[0] === v || r[1] === v) sc += 1.2; }); });
      sc += Math.random() * .5; if (sc > bs) { bs = sc; best = m; }
    });
    return best;
  }
  function botStep(S, seat) {
    var m = botChoose(S, seat);
    if (m) { play(S, seat, m.i, m.side); return 'play'; }
    if (canDraw(S, seat) || (S.mode === 'draw' && S.yard.length)) { draw(S, seat); return 'draw'; }
    pass(S, seat); return 'pass';
  }
  g.DM = { newMatch: newMatch, deal: deal, ends: ends, endVal: endVal, endsSum: endsSum, sides: sides, spinOpen: spinOpen, unit: unit, legal: legal, isLegal: isLegal, play: play, draw: draw, pass: pass, canDraw: canDraw, canPass: canPass, nextRound: nextRound, botStep: botStep, pips: pips };
  if (typeof module !== 'undefined') module.exports = g.DM;
})(typeof window !== 'undefined' ? window : globalThis);
