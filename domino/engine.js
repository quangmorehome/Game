/* Domino — luật thuần (không DOM). Bộ 28 quân (0-0 … 6-6). */
(function (g) {
  'use strict';
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pips(h) { var s = 0; h.forEach(function (t) { s += t[0] + t[1]; }); return s; }
  function newMatch(n, names, bot, target) {
    var sc = []; for (var i = 0; i < n; i++) sc.push(0);
    var S = { n: n, names: names.slice(), bot: bot.slice(), target: target, scores: sc, round: 0, hands: [], yard: [], chain: [], turn: 0, passes: 0, phase: 'play', lastWin: -1, res: null, msg: '', rid: 0 };
    deal(S, -1); return S;
  }
  function deal(S, starter) {
    var all = []; for (var a = 0; a <= 6; a++) for (var b = a; b <= 6; b++) all.push([a, b]);
    shuffle(all); var per = S.n === 2 ? 7 : 5, k;
    S.hands = []; for (k = 0; k < S.n; k++) S.hands.push(all.splice(0, per));
    S.yard = all; S.chain = []; S.passes = 0; S.phase = 'play'; S.res = null; S.round++; S.rid++;
    if (starter < 0 || starter >= S.n) { // ván đầu: ai có đôi lớn nhất (không có thì quân tổng lớn nhất) đánh trước
      var best = -1, who = 0, ti = 0;
      for (k = 0; k < S.n; k++) S.hands[k].forEach(function (t, i) { var v = (t[0] === t[1] ? 100 : 0) + t[0] + t[1] + Math.max(t[0], t[1]) / 10; if (v > best) { best = v; who = k; ti = i; } });
      S.turn = who; play(S, who, ti, 'R'); S.msg = S.names[who] + ' đánh quân lớn nhất trước.';
    } else { S.turn = starter; S.msg = S.names[starter] + ' thắng ván trước nên đi trước.'; }
  }
  function ends(S) { return S.chain.length ? [S.chain[0][0], S.chain[S.chain.length - 1][1]] : null; }
  function legal(S, seat) {
    var out = [], e = ends(S);
    S.hands[seat].forEach(function (t, i) {
      if (!e) { out.push({ i: i, side: 'R' }); return; }
      if (t[0] === e[1] || t[1] === e[1]) out.push({ i: i, side: 'R' });
      if ((t[0] === e[0] || t[1] === e[0]) && !(e[0] === e[1] && (t[0] === e[1] || t[1] === e[1]))) out.push({ i: i, side: 'L' });
    });
    return out;
  }
  function isLegal(S, seat, i, side) { return legal(S, seat).some(function (m) { return m.i === i && m.side === side; }); }
  function advance(S) { S.turn = (S.turn + 1) % S.n; }
  function play(S, seat, i, side) {
    var t = S.hands[seat][i], e = ends(S), nt;
    if (!e) nt = [t[0], t[1]];
    else if (side === 'L') nt = t[1] === e[0] ? [t[0], t[1]] : [t[1], t[0]];
    else nt = t[0] === e[1] ? [t[0], t[1]] : [t[1], t[0]];
    S.hands[seat].splice(i, 1);
    if (side === 'L' && e) S.chain.unshift(nt); else S.chain.push(nt);
    S.passes = 0; S.msg = S.names[seat] + ' đánh ' + t[0] + '-' + t[1] + '.';
    if (!S.hands[seat].length) endRound(S, seat, 'out'); else advance(S);
    return nt;
  }
  function canDraw(S, seat) { return S.phase === 'play' && S.turn === seat && !legal(S, seat).length && S.yard.length > 0; }
  function canPass(S, seat) { return S.phase === 'play' && S.turn === seat && !legal(S, seat).length && S.yard.length === 0; }
  function draw(S, seat) { var t = S.yard.pop(); S.hands[seat].push(t); S.msg = S.names[seat] + ' bốc 1 quân.'; return t; }
  function pass(S, seat) {
    S.passes++; S.msg = S.names[seat] + ' không có quân, qua lượt.';
    if (S.passes >= S.n) endRound(S, -1, 'block'); else advance(S);
  }
  function endRound(S, seat, how) {
    var tot = S.hands.map(pips), w = seat, pts = 0, sum = tot.reduce(function (a, b) { return a + b; }, 0);
    if (how === 'block') {
      var mn = Math.min.apply(null, tot), c = tot.filter(function (x) { return x === mn; }).length;
      w = c === 1 ? tot.indexOf(mn) : -1;
    }
    if (w >= 0) { pts = sum - tot[w]; S.scores[w] += pts; }
    S.lastWin = w; S.res = { w: w, how: how, pts: pts, tot: tot };
    S.phase = w >= 0 && S.scores[w] >= S.target ? 'over' : 'round';
  }
  function nextRound(S) { deal(S, S.lastWin); }
  // máy
  function botChoose(S, seat) {
    var L = legal(S, seat), e = ends(S), best = null, bs = -1e9;
    L.forEach(function (m) {
      var t = S.hands[seat][m.i], sc = t[0] + t[1] + (t[0] === t[1] ? 3 : 0), open;
      if (!e) open = [t[0], t[1]]; else if (m.side === 'L') open = [t[1] === e[0] ? t[0] : t[1], e[1]]; else open = [e[0], t[0] === e[1] ? t[1] : t[0]];
      var rest = S.hands[seat].filter(function (_, k) { return k !== m.i; });
      open.forEach(function (v) { rest.forEach(function (r) { if (r[0] === v || r[1] === v) sc += 1.2; }); });
      sc += Math.random() * .5; if (sc > bs) { bs = sc; best = m; }
    });
    return best;
  }
  // máy đi một bước; trả về mô tả
  function botStep(S, seat) {
    var m = botChoose(S, seat);
    if (m) { play(S, seat, m.i, m.side); return 'play'; }
    if (S.yard.length) { draw(S, seat); return 'draw'; }
    pass(S, seat); return 'pass';
  }
  g.DM = { newMatch: newMatch, deal: deal, ends: ends, legal: legal, isLegal: isLegal, play: play, draw: draw, pass: pass, canDraw: canDraw, canPass: canPass, nextRound: nextRound, botStep: botStep, pips: pips };
  if (typeof module !== 'undefined') module.exports = g.DM;
})(typeof window !== 'undefined' ? window : globalThis);
