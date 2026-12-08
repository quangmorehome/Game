/* CG — lõi chung cho game bài đánh lượt (Tiến lên miền Nam, Sâm lốc): luật, máy đánh, giao diện, online.
   CG.start({key,title,min,max,hand,dd,chop,bao,help}) — bản luật R = {dd (đôi thông), chop (chặt heo), hand (số lá), bao (báo sâm)}.
   Phần luật (CG.eng) chạy được không cần giao diện (để thử bằng Node). */
(function (g) {
  'use strict';
  var RK = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'], SU = ['♠', '♣', '♦', '♥'];
  function rk(c) { return c >> 2; } function su(c) { return c & 3; }
  function lab(c) { return RK[rk(c)] + SU[su(c)]; }
  function rnd(n) { return Math.floor(Math.random() * n); }

  /* ---------- luật ---------- */
  function classify(cs, R) {
    var n = cs.length, i; if (!n) return null;
    var s = cs.slice().sort(function (a, b) { return a - b; }), top = s[n - 1], rs = s.map(rk);
    if (n === 1) return { t: 'S', len: 1, key: top };
    if (rs.every(function (r) { return r === rs[0]; })) return n === 2 ? { t: 'P', len: 2, key: top } : n === 3 ? { t: 'T', len: 3, key: top } : n === 4 ? { t: 'Q', len: 4, key: top } : null;
    if (rs[n - 1] >= 12) return null;
    var ok = n >= 3; for (i = 1; i < n; i++) if (rs[i] !== rs[i - 1] + 1) ok = false;
    if (ok) return { t: 'R', len: n, key: top };
    if (R.dd && n >= 6 && n % 2 === 0) {
      ok = true;
      for (i = 0; i < n; i += 2) { if (rs[i] !== rs[i + 1]) ok = false; if (i >= 2 && rs[i] !== rs[i - 2] + 1) ok = false; }
      if (ok) return { t: 'D', len: n / 2, key: top };
    }
    return null;
  }
  function isChop(p, x) { return !(x.t === p.t && x.len === p.len); }
  function beats(p, x, R) {
    if (x.t === p.t && x.len === p.len) return x.key > p.key;
    if (!R.chop) return false;
    if (p.t === 'S' && rk(p.key) === 12) return x.t === 'Q' || (x.t === 'D' && x.len >= 3);
    if (p.t === 'P' && rk(p.key) === 12) return x.t === 'Q' || (x.t === 'D' && x.len >= 4);
    if (p.t === 'D' && p.len === 3) return x.t === 'Q' || (x.t === 'D' && x.len >= 4);
    if (p.t === 'Q') return x.t === 'D' && x.len >= 4;
    return false;
  }
  function combos(hand, R) {
    var by = {}, out = [], rs, i, j, k, a, b, c;
    hand.forEach(function (x) { (by[rk(x)] = by[rk(x)] || []).push(x); });
    Object.keys(by).forEach(function (r) { by[r].sort(function (p, q) { return p - q; }); });
    function add(cs) { var f = classify(cs, R); if (f) { f.cards = cs; out.push(f); } }
    rs = Object.keys(by).map(Number).sort(function (p, q) { return p - q; });
    rs.forEach(function (r) {
      var gp = by[r], n = gp.length;
      for (i = 0; i < n; i++) add([gp[i]]);
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) add([gp[i], gp[j]]);
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) for (k = j + 1; k < n; k++) add([gp[i], gp[j], gp[k]]);
      if (n === 4) add(gp.slice());
    });
    rs.forEach(function (r) {
      var lows = [], len = 0, q;
      for (q = r; q < 12 && by[q]; q++) {
        len++;
        if (len >= 3) { lows = []; for (c = r; c < q; c++) lows.push(by[c][0]); by[q].forEach(function (t) { add(lows.concat([t])); }); }
      }
      if (R.dd) {
        len = 0;
        for (q = r; q < 12 && by[q] && by[q].length >= 2; q++) {
          len++;
          if (len >= 3) {
            var base = []; for (c = r; c < q; c++) base.push(by[c][0], by[c][1]);
            for (a = 0; a < by[q].length; a++) for (b = a + 1; b < by[q].length; b++) add(base.concat([by[q][a], by[q][b]]));
          }
        }
      }
    });
    return out;
  }

  function eff(S, R) { var o = {}, k; for (k in R) o[k] = R[k]; if (S && S.opt) for (k in S.opt) o[k] = S.opt[k]; return o; }
  function trangOf(hand, R) {
    var cnt = {}, pairs = 0, i; hand.forEach(function (c) { cnt[rk(c)] = (cnt[rk(c)] || 0) + 1; });
    if (cnt[12] === 4) return 'Tứ quý 2';
    var run = 0, best = 0; for (i = 0; i < 12; i++) { if (cnt[i]) { run++; if (run > best) best = run; } else run = 0; }
    if (best >= R.hand - (R.hand === 13 ? 1 : 0)) return 'Sảnh rồng';
    Object.keys(cnt).forEach(function (r) { pairs += Math.floor(cnt[r] / 2); });
    if (pairs >= (R.hand === 13 ? 6 : 5)) return pairs + ' đôi';
    return null;
  }
  /* ---------- trạng thái ---------- */
  function deal(S, R, win) {
    var d = [], i, j, n = S.n;
    for (i = 0; i < 52; i++) d.push(i);
    for (i = 51; i > 0; i--) { j = rnd(i + 1); var t = d[i]; d[i] = d[j]; d[j] = t; }
    S.hands = []; for (i = 0; i < n; i++) S.hands.push(d.slice(i * R.hand, (i + 1) * R.hand).sort(function (a, b) { return a - b; }));
    var low = 99, who = 0; S.hands.forEach(function (h, k) { if (h[0] < low) { low = h[0]; who = k; } });
    S.low = low; S.first = !(win >= 0); S.leader = win >= 0 ? win : who;
    S.turn = S.leader; S.last = null; S.passed = []; S.plays = []; S.seen = []; for (i = 0; i < n; i++) { S.passed.push(false); S.plays.push(0); }
    S.sam = -1; S.res = null; S.msg = []; S.askN = 0; S.ask = S.leader;
    S.phase = R.bao ? 'bao' : 'play'; S.game = (S.game || 0) + 1;
    if (S.opt && S.opt.trang) {
      for (i = 0; i < n; i++) {
        var w = (S.leader + i) % n, tn = trangOf(S.hands[w], R);
        if (tn) {
          var dl = S.hands.map(function () { return 0; }), sum = 0;
          for (j = 0; j < n; j++) if (j !== w) { dl[j] = -20; sum += 20; } dl[w] = sum;
          S.phase = 'over'; S.res = { win: w, d: dl, desc: [S.names[w] + ' tới trắng (' + tn + ')! Mỗi nhà trả 20 điểm.'], type: 'trang' };
          for (j = 0; j < n; j++) S.scores[j] += dl[j];
          log(S, '✨ ' + S.names[w] + ' tới trắng: ' + tn); break;
        }
      }
    }
  }
  function create(R, names, hu, win, scores, opt) {
    var S = { opt: opt || { chop: R.chop, trang: true, force: true, lv: 2 }, n: names.length, names: names.slice(), hu: hu.slice(), gone: names.map(function () { return false; }), scores: scores ? scores.slice() : names.map(function () { return 0; }), game: 0 };
    deal(S, R, win == null ? -1 : win); return S;
  }
  function log(S, t) { S.msg.push(t); if (S.msg.length > 6) S.msg.shift(); }
  function view(S, seat) {
    var v = JSON.parse(JSON.stringify(S)); v.me = seat;
    v.hands = S.hands.map(function (h, i) { return (i === seat || S.phase === 'over') ? h.slice() : h.map(function () { return -1; }); });
    return v;
  }
  function actor(S) { return S.phase === 'bao' ? S.ask : S.phase === 'play' ? S.turn : -1; }

  function check(S, seat, a, R) {
    R = eff(S, R);
    if (S.phase === 'over') return 'Ván đã kết thúc';
    if (S.phase === 'bao') {
      if (seat !== S.ask) return 'Chưa tới lượt bạn';
      if (a.t === 'bao' || a.t === 'nobao') return null; return 'Hãy chọn báo sâm hoặc không';
    }
    if (seat !== S.turn) return 'Chưa tới lượt bạn';
    if (a.t === 'pass') return S.last ? null : 'Bạn đang dẫn lượt, phải đánh bài';
    if (a.t !== 'play' || !Array.isArray(a.cards) || !a.cards.length) return 'Hãy chọn bài để đánh';
    var h = S.hands[seat], seen = {}, ok = a.cards.every(function (c) { if (seen[c] || h.indexOf(c) < 0) return false; seen[c] = 1; return true; });
    if (!ok) return 'Bài không có trong tay';
    var f = classify(a.cards, R); if (!f) return 'Bộ bài không hợp lệ';
    if (S.last) { if (!beats(S.last, f, R)) return 'Không đủ lớn để chặn bài trên bàn'; }
    else if (S.first && R.force !== false && a.cards.indexOf(S.low) < 0) return 'Ván đầu phải đánh kèm lá nhỏ nhất (' + lab(S.low) + ')';
    return null;
  }
  function finish(S, w, R) {
    var d = S.n ? S.hands.map(function () { return 0; }) : [], i, sum = 0, desc = [];
    if (S.sam >= 0) {
      for (i = 0; i < S.n; i++) if (i !== w) { d[i] = -20; sum += 20; }
      d[w] = sum; desc.push(S.names[w] + ' báo sâm thành công! Mỗi nhà trả 20 điểm.');
    } else {
      for (i = 0; i < S.n; i++) if (i !== w) {
        var left = S.hands[i].length, twos = S.hands[i].filter(function (c) { return rk(c) === 12; }).length, p = left + 2 * twos, cong = S.plays[i] === 0;
        if (cong) p *= 2; d[i] = -p; sum += p;
        desc.push(S.names[i] + ': còn ' + left + ' lá' + (twos ? ', thối ' + twos + ' heo' : '') + (cong ? ', cóng ×2' : '') + ' → -' + p);
      }
      d[w] = sum;
    }
    S.phase = 'over'; S.res = { win: w, d: d, desc: desc, type: S.sam >= 0 ? 'sam' : 'normal' };
    for (i = 0; i < S.n; i++) S.scores[i] += d[i];
    log(S, '🏆 ' + S.names[w] + ' thắng ván!');
  }
  function advance(S) {
    var i = (S.turn + 1) % S.n, guard = 0;
    while (S.passed[i] && guard++ < 10) i = (i + 1) % S.n;
    if (S.last && i === S.last.seat) { S.turn = S.last.seat; S.last = null; for (i = 0; i < S.n; i++) S.passed[i] = false; log(S, S.names[S.turn] + ' dẫn lượt mới'); }
    else S.turn = i;
  }
  function act(S, seat, a, R) {
    var e = check(S, seat, a, R); if (e) return e; R = eff(S, R);
    var nm = S.names[seat];
    if (S.phase === 'bao') {
      if (a.t === 'bao') { S.sam = seat; S.phase = 'play'; S.turn = seat; S.last = null; S.first = false; log(S, '📣 ' + nm + ' báo SÂM!'); return null; }
      S.askN++; if (S.askN >= S.n) { S.phase = 'play'; S.turn = S.leader; } else S.ask = (S.ask + 1) % S.n; return null;
    }
    if (a.t === 'pass') { S.passed[seat] = true; log(S, nm + ' bỏ lượt'); advance(S); return null; }
    var f = classify(a.cards, R);
    if (S.sam >= 0 && seat !== S.sam) {  // chặn sâm
      S.hands[seat] = S.hands[seat].filter(function (c) { return a.cards.indexOf(c) < 0; });
      var d = S.n ? S.hands.map(function () { return 0; }) : [];
      d[S.sam] = -20; d[seat] = 20; S.phase = 'over'; S.res = { win: seat, d: d, desc: [nm + ' chặn được sâm của ' + S.names[S.sam] + ' → ' + S.names[S.sam] + ' trả 20 điểm.'], type: 'block' };
      S.scores.forEach(function (_, i) { S.scores[i] += d[i]; }); log(S, '🛡 ' + nm + ' chặn sâm!'); return null;
    }
    var chop = S.last && isChop(S.last, f);
    if (chop && R.chop) {
      var pv = S.last.cards.reduce(function (s, c) { return s + (rk(c) === 12 ? (su(c) < 2 ? 2 : 4) : 0); }, 0) || 4;
      S.scores[seat] += pv; S.scores[S.last.seat] -= pv; log(S, '⚔ ' + nm + ' chặt ' + S.names[S.last.seat] + ' (+' + pv + ')');
    }
    S.hands[seat] = S.hands[seat].filter(function (c) { return a.cards.indexOf(c) < 0; }); S.plays[seat]++;
    S.last = { seat: seat, t: f.t, len: f.len, key: f.key, cards: a.cards.slice().sort(function (x, y) { return x - y; }) }; S.first = false; S.seen = (S.seen || []).concat(a.cards);
    if (!S.hands[seat].length) { finish(S, seat, R); return null; }
    if (!chop) log(S, nm + ' đánh ' + a.cards.map(lab).join(' '));
    advance(S); return null;
  }

  /* ---------- máy đánh ---------- */
  function grp(hand) { var by = {}; hand.forEach(function (c) { by[rk(c)] = (by[rk(c)] || 0) + 1; }); return by; }
  var TM = {}, TMN = 0;
  function planTurns(hand, R) {  /* số lượt ít nhất để đánh hết bài (chia bộ tối ưu) */
    if (!hand.length) return 0;
    var key = hand.slice().sort(function (a, b) { return a - b; }).join(','), cached = TM[key]; if (cached != null) return cached;
    var low = hand.reduce(function (m, c) { return c < m ? c : m; }, 99), lowR = rk(low), best = 99;
    var cs = combos(hand, R).filter(function (c) { return c.cards.some(function (x) { return rk(x) === lowR; }) && c.cards.indexOf(low) >= 0; });
    for (var i = 0; i < cs.length; i++) { var cd = cs[i].cards, t = 1 + planTurns(hand.filter(function (x) { return cd.indexOf(x) < 0; }), R); if (t < best) best = t; }
    if (TMN++ > 60000) { TM = {}; TMN = 0; } TM[key] = best; return best;
  }
  function bot(S, seat, R) {
    R = eff(S, R); var lv = (S.opt && S.opt.lv) || 2, hand = S.hands[seat], by = grp(hand);
    if (S.phase === 'bao') {
      var strong = hand.filter(function (c) { return rk(c) >= 11; }).length, quad = Object.keys(by).some(function (r) { return by[r] === 4; });
      return { t: (strong >= 6 || (quad && strong >= 4)) ? 'bao' : 'nobao' };
    }
    var all = combos(hand, R), others = S.hands.map(function (h, i) { return i === seat || S.phase === 'over' ? 99 : h.length; }), minOpp = Math.min.apply(null, others);
    if (S.sam >= 0 && seat !== S.sam) { /* chặn sâm bằng bất kỳ bài hợp lệ */
      var bl = all.filter(function (c) { return !S.last || beats(S.last, c, R); }); if (bl.length) { bl.sort(function (a, b) { return a.key - b.key; }); return { t: 'play', cards: bl[0].cards }; } return { t: 'pass' };
    }
    function cost(c) {
      var lowR = rk(c.cards[0]), br = 0, tw = c.cards.filter(function (x) { return rk(x) === 12; }).length;
      if (c.t === 'S' || c.t === 'P' || c.t === 'T') { var r = rk(c.key); if (by[r] > c.len) br = 1; }
      return rk(c.key) + br * (lv === 3 ? 9 : 4) + tw * 6 + (c.t === 'Q' ? 6 : 0) - (c.len > 1 ? c.cards.length * 2.5 : 0) + (c.t === 'D' ? 0 : 0) + lowR * 0;
    }
    function rest(c) { return hand.filter(function (x) { return c.cards.indexOf(x) < 0; }); }
    function sc3(c) { return planTurns(rest(c), R) * 10 + cost(c) * 0.6; }
    if (!S.last) {
      var cand = all; if (S.first) cand = all.filter(function (c) { return c.cards.indexOf(S.low) >= 0; });
      var fin = cand.filter(function (c) { return c.cards.length === hand.length; }); if (fin.length) return { t: 'play', cards: fin[0].cards };
      var all2 = all.filter(function (c) { return c.cards.length === hand.length; }); if (all2.length) return { t: 'play', cards: all2[0].cards };
      if (S.first) { cand.sort(function (a, b) { return cost(a) - cost(b) - (b.cards.length - a.cards.length) * 3; }); return { t: 'play', cards: cand[0].cards }; }
      if (lv === 3 && minOpp === 1) {  // đối thủ còn 1 lá: không dẫn lẻ nhỏ
        var ns = cand.filter(function (c) { return c.t !== 'S'; });
        if (ns.length) cand = ns; else { var sg = cand.slice().sort(function (a, b) { return b.key - a.key; }); return { t: 'play', cards: sg[0].cards }; }
      }
      if (lv === 3) { var sc = {}; cand.forEach(function (c) { sc[c.cards.join()] = sc3(c); }); cand.sort(function (a, b) { return sc[a.cards.join()] - sc[b.cards.join()]; }); } else cand.sort(function (a, b) { return cost(a) - cost(b); });
      if (lv === 1) return { t: 'play', cards: cand[rnd(Math.min(3, cand.length))].cards };
      if (minOpp <= 2) {  // đối thủ sắp hết: dẫn bằng bộ lớn
        var big = cand.slice().sort(function (a, b) { return b.cards.length - a.cards.length || b.key - a.key; }); return { t: 'play', cards: big[0].cards };
      }
      return { t: 'play', cards: cand[0].cards };
    }
    var leg = all.filter(function (c) { return beats(S.last, c, R); });
    var fin2 = leg.filter(function (c) { return c.cards.length === hand.length; }); if (fin2.length) return { t: 'play', cards: fin2[0].cards };
    if (!leg.length) return { t: 'pass' };
    if (lv === 1 && Math.random() < 0.25) return { t: 'pass' };
    var plain = leg.filter(function (c) { return !isChop(S.last, c); }), chops = lv === 1 ? [] : leg.filter(function (c) { return isChop(S.last, c); }), danger = minOpp <= 3 || hand.length <= 4 || (lv === 3 && S.hands[S.last.seat].length <= 4);
    var heoTarget = S.last.t === 'S' && rk(S.last.key) === 12 || S.last.t === 'P' && rk(S.last.key) === 12;
    if (plain.length) {
      if (lv === 3) { var sp = {}; plain.forEach(function (c) { sp[c.cards.join()] = sc3(c); }); plain.sort(function (a, b) { return sp[a.cards.join()] - sp[b.cards.join()]; }); } else plain.sort(function (a, b) { return cost(a) - cost(b); });
      if (lv === 3 && minOpp <= 2 && S.last.t === 'S') {  // đối thủ sắp hết bài: chặn bằng lá lớn nhất, không để họ ra nốt
        var seenU = {}, ii; hand.forEach(function (x) { seenU[x] = 1; }); (S.seen || []).forEach(function (x) { seenU[x] = 1; });
        var mxu = -1; for (ii = 51; ii >= 0; ii--) if (!seenU[ii]) { mxu = ii; break; }
        var top = plain.slice().sort(function (x, y) { return y.key - x.key; })[0]; if (top.key > mxu || others.some(function (o) { return o === 1; })) return { t: 'play', cards: top.cards };
      }
      var pk = plain[0], usesTwo = pk.cards.some(function (x) { return rk(x) === 12; });
      if (lv === 3 && !danger && hand.length > 6 && rk(pk.key) >= 8 && planTurns(rest(pk), R) >= planTurns(hand, R)) return { t: 'pass' };  // không phá đôi/sám để chặn bài nhỏ
      if (!usesTwo || danger || hand.length <= 6 || rk(S.last.key) >= 10) return { t: 'play', cards: pk.cards };
      var nonTwo = plain.filter(function (c) { return !c.cards.some(function (x) { return rk(x) === 12; }); }); if (nonTwo.length) return { t: 'play', cards: nonTwo[0].cards };
    }
    if (chops.length && (heoTarget || danger)) { chops.sort(function (a, b) { return a.cards.length - b.cards.length || a.key - b.key; }); return { t: 'play', cards: chops[0].cards }; }
    return { t: 'pass' };
  }

  g.CG = { eng: { classify: classify, beats: beats, combos: combos, create: create, deal: deal, act: act, check: check, view: view, bot: bot, actor: actor, lab: lab, rk: rk, su: su, RK: RK, SU: SU } };

  /* ---------- giao diện ---------- */
  g.CG.start = function (R) {
    var $ = function (id) { return document.getElementById(id); }, S = null, ON = null, me = 0, sel = [], tmr = null, nxt = null, hint = '', note = '';
    var AV = ['🧑', '🤖', '🦊', '🐼', '🐯'], KEY = R.key;
    function lsG(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
    function lsS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
    var cfg = lsG(KEY + '.cfg', {}); cfg.n = cfg.n || 4; cfg.name = cfg.name || 'Bạn'; cfg.lv = cfg.lv || 2; if (cfg.chop == null) cfg.chop = R.chop; if (cfg.trang == null) cfg.trang = true; if (cfg.force == null) cfg.force = true; if (cfg.snd == null) cfg.snd = true;
    function optNow() { return { chop: !!cfg.chop, trang: !!cfg.trang, force: !!cfg.force, lv: cfg.lv }; } if (cfg.n < R.min || cfg.n > R.max) cfg.n = Math.min(R.max, Math.max(R.min, 4));
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function human(s) { return S.hu[s] && !S.gone[s]; }
    function card(c, cls, ix) { var red = su(c) >= 2; return '<div class="cd' + (red ? ' r' : '') + (cls ? ' ' + cls : '') + '" data-c="' + c + '"' + (ix != null ? ' style="--i:' + ix + '"' : '') + '><b>' + RK[rk(c)] + '</b><i>' + SU[su(c)] + '</i></div>'; }
    function mini(c) { return '<span class="mc' + (su(c) >= 2 ? ' r' : '') + '">' + RK[rk(c)] + SU[su(c)] + '</span>'; }

    function newGame(win) {
      var names = [cfg.name || 'Bạn'], hu = [true], k;
      for (k = 1; k < cfg.n; k++) { names.push('Máy ' + k); hu.push(false); }
      S = CG.eng.create(R, names, hu, win, null, optNow()); me = 0; ON = null; sel = []; note = ''; after();
    }
    function nextGame() {
      if (ON && ON.role === 'guest') return;
      var win = S.res ? S.res.win : -1, sc = S.scores, names = S.names, hu = S.hu, gone = S.gone, gm = S.game;
      S = CG.eng.create(R, names, hu, win, sc, S.opt); S.gone = gone; S.game = gm + 1; sel = []; note = ''; after();
    }
    function after() { render(); push(); sched(); }
    function push() {
      if (!ON || ON.role !== 'host') return;
      for (var s = 1; s < S.n; s++) if (S.hu[s] && !S.gone[s]) Room.send({ t: 'st', s: CG.eng.view(S, s) }, s);
    }
    function sched() {
      clearTimeout(tmr); clearTimeout(nxt); if (!S || (ON && ON.role === 'guest')) return;
      if (S.phase === 'over') { if (ON) nxt = setTimeout(function () { if (S && S.phase === 'over') nextGame(); }, 12000); return; }
      var a = CG.eng.actor(S); if (a < 0 || human(a)) return;
      tmr = setTimeout(function () {
        if (!S || S.phase === 'over' || CG.eng.actor(S) !== a || human(a)) return;
        var mv = CG.eng.bot(S, a, R), e = CG.eng.act(S, a, mv, R);
        if (e) { mv = S.last ? { t: 'pass' } : { t: 'play', cards: [S.hands[a][0]] }; e = CG.eng.act(S, a, mv, R); }
        after();
      }, 650 + rnd(500));
    }
    function doAct(a) {
      if (!S) return;
      var e = CG.eng.check(S, me, a, R); if (e) { note = e; render(); return; }
      if (ON && ON.role === 'guest') { Room.send({ t: 'a', a: a }); sel = []; note = ''; return; }
      e = CG.eng.act(S, me, a, R); if (e) { note = e; render(); return; }
      sel = []; note = ''; after();
    }

    /* ----- âm thanh & hiệu ứng ----- */
    var pv = { g: 0, lk: '', ph: '', my: false }, AC = null;
    function tone(f, d, ty, v, at, f2) {
      try {
        AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
        var o = AC.createOscillator(), gn = AC.createGain(), t0 = AC.currentTime + (at || 0);
        o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
        gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(v || 0.12, t0 + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        o.connect(gn); gn.connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02);
      } catch (e) { }
    }
    function snd(k) {
      if (!cfg.snd) return;
      if (k === 'play') tone(320, 0.07, 'triangle', 0.16, 0, 110);
      else if (k === 'chop') { tone(140, 0.22, 'sawtooth', 0.14, 0, 60); tone(520, 0.12, 'square', 0.08, 0.05); }
      else if (k === 'deal') for (var i = 0; i < 6; i++) tone(260 + i * 25, 0.05, 'triangle', 0.1, i * 0.06, 120);
      else if (k === 'turn') { tone(660, 0.08, 'sine', 0.1); tone(880, 0.1, 'sine', 0.08, 0.08); }
      else if (k === 'win') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.18, 'triangle', 0.14, i * 0.12); });
      else if (k === 'lose') [392, 330, 262].forEach(function (f, i) { tone(f, 0.22, 'sine', 0.12, i * 0.16); });
    }
    function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
    function fx(newGame_, newLast) {
      var act = S.phase === 'over' ? -1 : CG.eng.actor(S), my = act === me;
      if (newGame_) snd('deal');
      else if (S.phase === 'over' && pv.ph !== 'over') { snd(S.res.win === me ? 'win' : 'lose'); buzz(S.res.win === me ? [30, 40, 30] : 60); }
      else if (newLast) snd(/chặt/.test(S.msg.slice(-2).join(' ')) ? 'chop' : 'play');
      if (my && !pv.my && S.phase !== 'over') { snd('turn'); buzz(15); }
      pv = { g: S.game, lk: S.last ? S.last.seat + ':' + S.last.cards.join(',') : '', ph: S.phase, my: my };
    }
    /* ----- bố cục quanh bàn trên màn hình rộng (máy tính / máy tính bảng ngang) ----- */
    (function () {
      var st = document.createElement('style');
      st.textContent = '@media (min-width:820px) and (min-height:520px){' +
        '#table{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) minmax(0,1.5fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:10px 14px;align-items:center}' +
        '#table .opps{display:contents}#table .opp{min-width:0;padding:10px 14px;align-self:center;justify-self:center;width:min(200px,100%)}' +
        '#table .opp .av{font-size:2rem}#table .mid{grid-area:m}#table .me{grid-area:me}' +
        '#table .p-T{grid-area:t}#table .p-L{grid-area:L}#table .p-R{grid-area:R}#table .p-tl{grid-area:tl}#table .p-tr{grid-area:tr}' +
        '#table[data-n="2"]{grid-template-areas:"t t t t" "m m m m" "me me me me"}' +
        '#table[data-n="3"]{grid-template-areas:"L m m R" "me me me me";grid-template-rows:minmax(0,1fr) auto}' +
        '#table[data-n="4"]{grid-template-areas:". t t ." "L m m R" "me me me me"}' +
        '#table[data-n="5"]{grid-template-areas:"tl tl tr tr" "L m m R" "me me me me"}' +
        '#table[data-n="2"] .p-T,#table[data-n="4"] .p-T{justify-self:center}}';
      document.head.appendChild(st);
    })();
    /* ----- vẽ ----- */
    function render() {
      if (!S) { $('table').innerHTML = '<div class="wait">Đang chờ chủ phòng chia bài…</div>'; return; }
      $('table').setAttribute('data-n', S.n);
      var n = S.n, k, h = '', act = CG.eng.actor(S), lk = S.last ? S.last.seat + ':' + S.last.cards.join(',') : '', newLast = lk && lk !== pv.lk, newGame_ = S.game !== pv.g;
      h += '<div class="opps">';
      for (k = 1; k < n; k++) {
        var i = (me + k) % n, nm = S.names[i], cnt = S.hands[i].length, isT = act === i && S.phase !== 'over', pas = S.passed[i] && S.phase === 'play';
        h += '<div class="opp p-' + (({ 2: ['T'], 3: ['L', 'R'], 4: ['L', 'T', 'R'], 5: ['L', 'tl', 'tr', 'R'] }[n] || [])[k - 1] || 'x') + (isT ? ' turn' : '') + (pas ? ' pas' : '') + '"><div class="av">' + AV[i % 5] + '</div><div class="nm">' + esc(nm) + '</div>' +
          '<div class="ct"><span class="bk"></span>×' + cnt + '</div><div class="sc">' + (S.scores[i] > 0 ? '+' : '') + S.scores[i] + ' đ</div>' +
          '<div class="tg">' + (S.sam === i ? '<em>SÂM</em>' : '') + (pas ? '<span>bỏ lượt</span>' : '') + (cnt === 1 && S.phase !== 'over' ? '<em>1 lá!</em>' : '') + '</div></div>';
      }
      h += '</div><div class="mid">';
      if (S.phase === 'bao') h += '<div class="info">' + (act === me ? 'Bạn có muốn <b>báo sâm</b> (đánh hết 10 lá, không ai chặn được)?' : esc(S.names[act]) + ' đang cân nhắc báo sâm…') + '</div>';
      else if (S.last) h += '<div class="lastw"><div class="who">' + esc(S.names[S.last.seat]) + (S.last.seat === me ? ' (bạn)' : '') + ' đánh</div><div class="cards' + (newLast ? ' pop' : '') + '">' + S.last.cards.map(function (c) { return card(c, 'big'); }).join('') + '</div></div>';
      else h += '<div class="info">' + (S.phase === 'over' ? '' : (act === me ? 'Bạn dẫn lượt — đánh bất kỳ bộ nào' : esc(S.names[act]) + ' dẫn lượt')) + '</div>';
      h += '<div class="lg">' + S.msg.slice(-3).map(function (t) { return '<div>' + esc(t) + '</div>'; }).join('') + '</div></div>';
      var mine = S.hands[me] || [], W = Math.max(280, ($('table').clientWidth || 360) - 8), cw = Math.max(34, Math.min(62, Math.floor(W / (mine.length * 0.6 + 0.4))));
      h += '<div class="me' + (act === me && S.phase !== 'over' ? ' turn' : '') + '"><div class="mh"><b>' + esc(S.names[me]) + '</b> <span class="sc">' + (S.scores[me] > 0 ? '+' : '') + S.scores[me] + ' đ</span>' + (S.sam === me ? ' <em>SÂM</em>' : '') + (S.passed[me] && S.phase === 'play' ? ' <span class="muted">(đã bỏ lượt)</span>' : '') + '</div>' +
        '<div class="hand' + (newGame_ ? ' deal' : '') + '" style="--cw:' + cw + 'px">' + mine.map(function (c, ix) { return card(c, sel.indexOf(c) >= 0 ? 'sel' : '', ix); }).join('') + '</div>' +
        '<div class="nt">' + esc(note || hint) + '</div><div class="bt">';
      if (S.phase === 'bao') h += act === me ? '<button class="btn primary" data-a="bao">Báo sâm</button><button class="btn" data-a="nobao">Không báo</button>' : '';
      else if (S.phase === 'play') h += '<button class="btn primary" data-a="play"' + (act === me ? '' : ' disabled') + '>Đánh</button><button class="btn" data-a="pass"' + (act === me && S.last ? '' : ' disabled') + '>Bỏ lượt</button><button class="btn" data-a="hint"' + (act === me ? '' : ' disabled') + '>Gợi ý</button><button class="btn" data-a="clr">Bỏ chọn</button>';
      h += '</div></div>';
      $('table').innerHTML = h;
      var tl = $('tag'); tl.textContent = (ON ? '🌐 ' : '') + 'Ván ' + S.game;
      if (S.phase === 'over') showOver(); else $('ov').hidden = true;
      fx(newGame_, newLast);
    }
    function showOver() {
      var r = S.res, h = '<h2>' + (r.win === me ? '🏆 Bạn thắng!' : esc(S.names[r.win]) + ' thắng') + '</h2>';
      h += '<table>' + S.names.map(function (nm, i) { return '<tr' + (i === r.win ? ' class="w"' : '') + '><td>' + esc(nm) + '</td><td class="r">' + (r.d[i] > 0 ? '+' : '') + r.d[i] + '</td><td class="r">' + (S.scores[i] > 0 ? '+' : '') + S.scores[i] + '</td><td class="cs">' + (S.hands[i].length ? S.hands[i].map(mini).join(' ') : '') + '</td></tr>'; }).join('') + '</table>';
      h += '<div class="small muted">' + r.desc.map(esc).join('<br>') + '</div>';
      h += (ON && ON.role === 'guest') ? '<div class="small muted">Chờ chủ phòng chia ván mới…</div>' : '<button class="btn primary" id="again">Ván mới</button>';
      $('ovc').innerHTML = h; $('ov').hidden = false; var b = $('again'); if (b) b.onclick = nextGame;
    }
    $('table').addEventListener('click', function (e) {
      var t = e.target.closest('[data-a]');
      if (t && !t.disabled) {
        var a = t.getAttribute('data-a'); hint = '';
        if (a === 'play') doAct({ t: 'play', cards: sel.slice() });
        else if (a === 'pass') { doAct({ t: 'pass' }); }
        else if (a === 'bao' || a === 'nobao') doAct({ t: a });
        else if (a === 'clr') { sel = []; note = ''; render(); }
        else if (a === 'hint') {
          var mv = CG.eng.bot(S, me, R); if (mv.t === 'pass') { note = 'Gợi ý: nên bỏ lượt'; sel = []; } else { sel = mv.cards.slice(); note = ''; } render();
        }
        return;
      }
      var c = e.target.closest('.hand .cd'); if (!c || !S || S.phase === 'over') return;
      var id = +c.getAttribute('data-c'), ix = sel.indexOf(id); if (ix >= 0) sel.splice(ix, 1); else sel.push(id); note = ''; render();
    });

    /* ----- online ----- */
    function onlineStart(i) {
      ON = { role: Room.host() ? 'host' : 'guest' }; sel = []; note = '';
      if (ON.role === 'guest') { me = i.seat; S = null; render(); return; }
      var tot = Math.min(R.max, Math.max(i.total, i.names.length)), names = i.names.slice(), hu = names.map(function () { return true; });
      while (names.length < tot) { names.push('Máy ' + (names.length - i.names.length + 1)); hu.push(false); }
      S = CG.eng.create(R, names, hu, null, null, optNow()); me = 0; after();
    }
    Room.init({
      app: KEY, title: R.title, max: R.max,
      getSettings: function () { return {}; },
      onStart: onlineStart,
      getSave: function () { return ON && ON.role === 'host' && S ? S : null; },
      onRestore: function (d) { ON = { role: 'host' }; S = d; me = 0; sel = []; note = ''; after(); },
      onMsg: function (m, seat) {
        if (m.t === 'st' && m.s) { if (!ON || ON.role !== 'guest') { if (ON && ON.role === 'host') return; ON = { role: 'guest' }; } S = m.s; me = S.me; render(); return; }
        if (m.t === 'err') { note = m.e || ''; render(); return; }
        if (m.t === 'a' && ON && ON.role === 'host' && S && m.a) {
          var e = CG.eng.act(S, seat, m.a, R); if (e) { Room.send({ t: 'err', e: e }, seat); return; } after();
        }
      },
      onSeatLeft: function (seat, name) { if (!ON || !S) return; S.gone[seat] = true; S.names[seat] = name + ' (máy)'; after(); },
      onSeatFree: function (name) {
        if (!ON || !S) return -1;
        for (var j = 1; j < S.n; j++) if (S.hu[j] && S.gone[j]) { S.gone[j] = false; S.names[j] = name; return j; } return -1;
      },
      onRejoin: function (seat) { push(); render(); sched(); },
      onGone: function () { },
      onLeave: function () { if (ON) { ON = null; newGame(); } }
    });

    /* ----- menu ----- */
    function sheet(h) { $('shc').innerHTML = h; $('sh').hidden = false; }
    function closeSheet() { $('sh').hidden = true; }
    $('sh').addEventListener('click', function (e) { if (e.target === $('sh')) closeSheet(); });
    function menu() {
      var opts = ''; for (var n = R.min; n <= R.max; n++) opts += '<option value="' + n + '"' + (cfg.n === n ? ' selected' : '') + '>' + n + ' người (bạn + ' + (n - 1) + ' máy)</option>';
      sheet('<h2>' + esc(R.title) + '</h2><label>Tên của bạn<input id="cName" maxlength="14" value="' + esc(cfg.name) + '"></label><label>Số người chơi<select id="cN">' + opts + '</select></label>' +
        '<label>Độ khó của máy<select id="cLv"><option value="1"' + (cfg.lv === 1 ? ' selected' : '') + '>Dễ</option><option value="2"' + (cfg.lv === 2 ? ' selected' : '') + '>Thường</option><option value="3"' + (cfg.lv === 3 ? ' selected' : '') + '>Khó</option></select></label>' +
        '<div class="chk"><label><input type="checkbox" id="cChop"' + (cfg.chop ? ' checked' : '') + '> ' + (R.dd ? 'Chặt heo (tứ quý, đôi thông)' : 'Tứ quý chặt heo') + '</label><label><input type="checkbox" id="cTr"' + (cfg.trang ? ' checked' : '') + '> Tới trắng (' + (R.dd ? 'sảnh rồng, tứ quý 2, 6 đôi' : 'sảnh 10 lá, tứ quý 2, 5 đôi') + ')</label><label><input type="checkbox" id="cFo"' + (cfg.force ? ' checked' : '') + '> Ván đầu phải đánh kèm lá nhỏ nhất</label><label><input type="checkbox" id="cSn"' + (cfg.snd ? ' checked' : '') + '> Âm thanh và rung</label></div>' +
        '<div class="small muted">Luật và độ khó áp dụng từ ván mới' + (ON ? ' (online: chỉ chủ phòng đổi được)' : '') + '.</div>' +
        '<div class="row"><button class="btn primary" id="cGo">Ván mới</button><button class="btn" id="cOn">🌐 ' + (ON ? 'Phòng online' : 'Chơi online với bạn bè') + '</button><button class="btn" id="cHelp">Luật chơi</button><button class="btn" id="cX">Đóng</button></div>');
      $('cX').onclick = closeSheet; $('cOn').onclick = function () { closeSheet(); Room.show(); };
      $('cSn').onchange = function () { cfg.snd = $('cSn').checked; lsS(KEY + '.cfg', cfg); };
      $('cGo').onclick = function () { cfg.lv = +$('cLv').value; cfg.chop = $('cChop').checked; cfg.trang = $('cTr').checked; cfg.force = $('cFo').checked; if (ON) { lsS(KEY + '.cfg', cfg); if (ON.role === 'host' && S) { S.opt = optNow(); } closeSheet(); return; } cfg.n = +$('cN').value; cfg.name = $('cName').value.trim().slice(0, 14) || 'Bạn'; lsS(KEY + '.cfg', cfg); closeSheet(); newGame(); };
      $('cHelp').onclick = function () { sheet('<h2>Luật tóm tắt</h2>' + R.help + '<button class="btn" id="cX2">Đóng</button>'); $('cX2').onclick = closeSheet; };
    }
    $('bMenu').onclick = menu;
    window.addEventListener('resize', function () { if (S) render(); });
    window.__cg = { get S() { return S; }, get me() { return me; }, act: function (s, a) { var e = CG.eng.act(S, s, a, R); after(); return e; }, R: R };
    newGame();
  };
})(typeof window !== 'undefined' ? window : globalThis);
