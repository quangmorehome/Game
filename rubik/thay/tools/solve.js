/* Bộ dò lời giải kiểu CFOP không xoay khối: xcross/cross, 4 cặp F2L có nhìn trước, OLL, PLL */
const S = require('./search.js'); const { P, RX } = S; const DATA = require('./data.json');
const SLOTS = [[2, 4], [4, 3], [3, 5], [5, 2]]; // cặp F-R, R-B, B-L, L-F (màu cạnh bên)
const crossP = [2, 3, 4, 5].map(c => S.findPiece([1, c]));
const pairP = SLOTS.map(([a, b]) => ({ corner: S.findPiece([1, a, b]), edge: S.findPiece([a, b]), cols: [a, b] }));
const track = pcs => S.stickersOfPieces(pcs);
function applySeq(lab, toks) { return S.applyAll(lab, toks); }
function scrambleLab(sc) { return S.applyAll(S.IDENT, RX.parseAlg(sc)); }
function best(list) { return list[0]; }
function solveCross(lab, maxD) { return S.searchAll(lab, track(crossP), maxD || 8, 12); }
function solveXCross(lab, k, maxD) { return S.searchAll(lab, track(crossP.concat([pairP[k].corner, pairP[k].edge])), maxD || 9, 12); }
function solvePair(lab, solved, k, maxD, lim) { const pcs = crossP.concat(solved.flatMap(i => [pairP[i].corner, pairP[i].edge]), [pairP[k].corner, pairP[k].edge]); return S.searchAll(lab, track(pcs), maxD || 9, lim || 10); }
function f2lSolved(lab) { const pcs = crossP.concat(pairP.flatMap(p => [p.corner, p.edge])); return track(pcs).every(i => lab[i] === i); }
function topUniform(lab) { for (let i = 0; i < P.n; i++) if (P.st[i].face === 0) { /* vị trí i đang chứa ô gốc lab[i]: màu = solved[lab[i]] */ if (P.solved[lab[i]] !== 0) return false; } return true; }
function isSolved(lab) { for (let i = 0; i < P.n; i++) if (lab[i] !== i) return false; return true; }
const BAD = /[xyz]/;
function llOptions(list) { const out = []; list.forEach(c => [c.a].concat(c.alts).forEach((a, k) => { if (BAD.test(a)) return; out.push({ c, a, k, toks: RX.parseAlg(a) }); })); return out; }
const OLLS = llOptions(DATA.oll), PLLS = llOptions(DATA.pll);
const AUFS = [[], ['U'], ["U'"], ['U2']];
function solveLL(lab) {
  if (isSolved(lab)) return { oll: null, pll: null, moves: [] };
  let bestRes = null;
  const tryOll = (labO, ollMoves, ollCase) => {
    for (const pre of AUFS) if (isSolved(applySeq(labO, pre))) { const mv = ollMoves.concat(pre), cand = { oll: ollCase, pll: pre.length ? { c: { n: 'Chỉ xoay lớp trên', tips: {} }, a: '', pre, post: [] } : null, moves: mv }; if (!bestRes || mv.length < bestRes.moves.length) bestRes = cand; }
    for (const pre of AUFS) for (const pl of PLLS) { const l1 = applySeq(labO, pre.concat(pl.toks)); for (const post of AUFS) { const l2 = applySeq(l1, post); if (isSolved(l2)) { const mv = ollMoves.concat(pre, pl.toks, post), cand = { oll: ollCase, pll: { c: pl.c, a: pl.a, pre, post }, moves: mv }; if (!bestRes || mv.length < bestRes.moves.length) bestRes = cand; } } }
  };
  if (topUniform(lab)) { tryOll(lab, [], null); }
  else for (const pre of AUFS) for (const o of OLLS) { const l1 = applySeq(lab, pre.concat(o.toks)); if (f2lSolved(l1) && topUniform(l1)) tryOll(l1, pre.concat(o.toks), { c: o.c, a: o.a, pre }); }
  if (!bestRes && !topUniform(lab)) { // dự phòng: OLL hai lần (hai công thức liên tiếp)
    for (const pre of AUFS) for (const o of OLLS) { const l1 = applySeq(lab, pre.concat(o.toks)); if (!f2lSolved(l1)) continue;
      for (const pre2 of AUFS) for (const o2 of OLLS) { const l2 = applySeq(l1, pre2.concat(o2.toks)); if (f2lSolved(l2) && topUniform(l2)) { const mv0 = pre.concat(o.toks, pre2, o2.toks); const sv = bestRes; tryOll(l2, mv0, { c: { n: o.c.n + ' rồi ' + o2.c.n, tips: { nd: 'Mặt vàng cần làm hai lần: lần đầu ' + o.c.n + ', lần sau ' + o2.c.n + '.' } }, a: o.a + ' rồi ' + o2.a, pre: [], moves: mv0 }); if (bestRes && bestRes !== sv) return bestRes; } } }
  }
  return bestRes;
}
// giải đầy đủ: trả về các đoạn
function solveFull(scramble, opt) {
  opt = opt || {}; let lab = scrambleLab(scramble), segs = [];
  const cr = solveCross(lab, 8); if (!cr) return null; const crossLen = cr[0].length;
  // xcross?
  let pick = null;
  for (let k = 0; k < 4; k++) { const x = solveXCross(lab, k, Math.min(crossLen + 3, 9)); if (x && (!pick || x[0].length < pick.sol[0].length)) pick = { k, sol: x }; }
  const solvedPairs = []; let order = [];
  if (pick && pick.sol[0].length <= crossLen + 3 && !opt.noX) { lab = applySeq(lab, pick.sol[0]); segs.push({ kind: 'xcross', moves: pick.sol[0], pair: pick.k, crossLen, alts: pick.sol.length }); solvedPairs.push(pick.k); }
  else { lab = applySeq(lab, cr[0]); segs.push({ kind: 'cross', moves: cr[0] }); }
  while (solvedPairs.length < 4) {
    const rem = [0, 1, 2, 3].filter(k => !solvedPairs.includes(k)); let bestC = null;
    for (const dd of [9, 11]) { if (bestC) break;
    for (const k of rem) { const sols = solvePair(lab, solvedPairs, k, dd, dd > 9 ? 3 : 8); if (!sols) continue;
      for (const s of sols.slice(0, 6)) { const l2 = applySeq(lab, s); let nxt = 0; if (rem.length > 1) { let m = 99; for (const k2 of rem) { if (k2 === k) continue; const s2 = solvePair(l2, solvedPairs.concat([k]), k2, 8, 1); if (s2) m = Math.min(m, s2[0].length); } nxt = m === 99 ? 8 : m; }
        const score = s.length + 0.8 * nxt; if (!bestC || score < bestC.score) bestC = { k, s, score, nxt }; } } }
    if (!bestC) { if (process.env.DBG) console.error("pair fail", solvedPairs, segs.map(s=>s.kind)); return null; } lab = applySeq(lab, bestC.s); solvedPairs.push(bestC.k); segs.push({ kind: 'pair', pair: bestC.k, moves: bestC.s, nextLen: bestC.nxt });
  }
  if (!f2lSolved(lab)) return null;
  const ll = solveLL(lab); if (!ll) { if (process.env.DBG) console.error("LL fail"); return null; }
  if (ll.oll) { segs.push({ kind: 'oll', moves: ll.oll.moves || ll.oll.pre.concat(RX.parseAlg(ll.oll.a)), c: ll.oll.c, a: ll.oll.a, pre: ll.oll.pre }); }
  const ollLen = ll.oll ? (ll.oll.moves ? ll.oll.moves.length : ll.oll.pre.length + RX.parseAlg(ll.oll.a).length) : 0;
  if (ll.pll) { segs.push({ kind: 'pll', moves: ll.moves.slice(ollLen), c: ll.pll.c, a: ll.pll.a, pre: ll.pll.pre, post: ll.pll.post }); }
  return { scramble, segs, total: segs.reduce((s, x) => s + x.moves.length, 0) };
}
module.exports = { solveFull, scrambleLab, crossP, pairP, SLOTS, isSolved, f2lSolved, applySeq, solveCross, topUniform, S, P, RX, DATA };
