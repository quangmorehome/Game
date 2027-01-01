/* Tìm lời giải kiểu thi đấu (không xoay cả khối) bằng meet-in-the-middle trên danh tính mảnh. Chạy bằng node. */
globalThis.RX = globalThis.RX || require('../../more/engine.js');
const RX = globalThis.RX;
const P = RX.build(RX.nxnSpec(3));
const FACES = 'UDLRFB', POW = ['', "'", '2'];
const MOVES = []; FACES.split('').forEach((f, fi) => POW.forEach(p => MOVES.push({ t: f + p, f: fi, m: RX.nxnMove(P, f + p) })));
const INV = {}; MOVES.forEach(x => { INV[x.t] = RX.invertTok(x.t); });
const N = P.n;
const IDENT = new Uint8Array(N); for (let i = 0; i < N; i++) IDENT[i] = i;
function apply(lab, t) { return RX.apply(lab, RX.nxnMove(P, t)); }
function applyAll(lab, toks) { toks.forEach(t => { lab = apply(lab, t); }); return lab; }
// các ô theo mảnh
const pieceOf = P.st.map(s => s.piece);
function stickersOfPieces(pcs) { const o = []; pcs.forEach(p => P.pieces[p].forEach(i => o.push(i))); return o; }
// tên màu của mảnh (theo màu đã giải)
const CN = ['vàng', 'trắng', 'xanh lá', 'xanh dương', 'cam', 'đỏ']; // U D F B R L
function colourSet(p) { return P.pieces[p].map(i => P.solved[i]).sort(); }
function findPiece(cols) { const k = cols.slice().sort().join(); for (let p = 0; p < P.pieces.length; p++) if (P.pieces[p].length === cols.length && colourSet(p).join() === k) return p; return -1; }
function keyOf(lab, tracked, posOf) { // vị trí hiện tại của từng ô được theo dõi
  for (let i = 0; i < N; i++) posOf[lab[i]] = i; let k = ''; for (let j = 0; j < tracked.length; j++) k += String.fromCharCode(48 + posOf[tracked[j]]); return k;
}
// Tìm tất cả lời giải ngắn nhất (tối đa lim) đưa các ô theo dõi về đúng chỗ. start là nhãn (lab).
function searchAll(start, tracked, maxDepth, lim, allowed) {
  const posOf = new Uint8Array(N); allowed = allowed || MOVES;
  const goal = keyOf(IDENT, tracked, posOf), k0 = keyOf(start, tracked, posOf);
  if (k0 === goal) return [[]];
  for (let total = 1; total <= maxDepth; total++) {
    const df = Math.ceil(total / 2), db = total - df;
    // lớp ngược: từ trạng thái giải, áp dụng nước (nghịch đảo của nước khi dùng thuận)
    const back = new Map(); let layer = [{ s: IDENT, seq: [], last: -1 }]; back.set(goal, [[]]);
    for (let d = 1; d <= db; d++) { const nl = []; for (const e of layer) for (const x of allowed) { if (x.f === e.last) continue; const ns = RX.apply(e.s, x.m); const seq = [x.t].concat(e.seq); const k = keyOf(ns, tracked, posOf); let arr = back.get(k); if (!arr) { arr = []; back.set(k, arr); } if (d === db || true) arr.push(seq); nl.push({ s: ns, seq, last: x.f }); } layer = nl; }
    const out = []; layer = [{ s: start, seq: [], last: -1 }];
    const check = (s, seq) => { const k = keyOf(s, tracked, posOf), arr = back.get(k); if (arr) for (const b of arr) { const sol = seq.concat(b.map(t => INV[t])); // b là chuỗi để đi từ goal tới trạng thái; đảo lại để về goal
        if (sol.length === total && validSeq(sol)) out.push(sol); } };
    if (df === 0) check(start, []);
    for (let d = 1; d <= df; d++) { const nl = []; for (const e of layer) for (const x of allowed) { if (x.f === e.last) continue; const ns = RX.apply(e.s, x.m), seq = e.seq.concat(x.t); nl.push({ s: ns, seq, last: x.f }); if (d === df) check(ns, seq); } layer = nl; }
    if (out.length) { const seen = new Set(), uniq = []; for (const o of out) { const k = o.join(' '); if (!seen.has(k)) { seen.add(k); uniq.push(o); } } return uniq.slice(0, lim); }
  }
  return null;
}
function validSeq(seq) { for (let i = 1; i < seq.length; i++) { const a = seq[i - 1][0], b = seq[i][0]; if (a === b) return false; if ('UDLRFB'.indexOf(a) >> 1 === 'UDLRFB'.indexOf(b) >> 1 && 'UDLRFB'.indexOf(a) > 'UDLRFB'.indexOf(b)) return false; } return true; }
module.exports = { RX, P, MOVES, IDENT, apply, applyAll, searchAll, findPiece, colourSet, CN, stickersOfPieces, INV, keyOf };
