/* Dựng bài giảng (lời tôi + các bước + nước đi) từ lời giải dò bởi solve.js */
const T = require('./solve.js'); const { S, P, RX, DATA } = T;
const CN = ['vàng', 'trắng', 'lục', 'lam', 'cam', 'đỏ'];
const SLOTNAME = ['khe trước-phải', 'khe sau-phải', 'khe sau-trái', 'khe trước-trái'];
const BACKSLOT = [false, true, true, false];
function posMap(lab) { const pos = []; for (let i = 0; i < P.n; i++) pos[lab[i]] = i; return pos; }
function pieceName(p) { const cs = P.pieces[p].map(i => P.solved[i]).sort((a, b) => (a === 1 ? -1 : b === 1 ? 1 : a - b)); return cs.map(c => CN[c]).join('-'); }
function centroid(p, pos) { let x = 0, y = 0, z = 0; P.pieces[p].forEach(o => { const c = P.st[pos[o]].c; x += c[0]; y += c[1]; z += c[2]; }); const n = P.pieces[p].length; return [x / n, y / n, z / n]; }
function layerOf(c) { return c[1] > 0.3 ? 'top' : c[1] < -0.3 ? 'bot' : 'mid'; }
function sideName(c) { const f = c[2] > 0.3 ? 'trước' : c[2] < -0.3 ? 'sau' : '', s = c[0] > 0.3 ? 'phải' : c[0] < -0.3 ? 'trái' : ''; return [f, s].filter(Boolean).join('-'); }
function where(p, lab) { const pos = posMap(lab), c = centroid(p, pos), L = layerOf(c), sd = sideName(c); const home = P.pieces[p].every(o => pos[o] === o); const homeSlot = P.pieces[p].every(o => P.st[pos[o]].piece === P.st[o].piece);
  return { layer: L, side: sd, home, inHomeSlot: homeSlot, txt: (L === 'top' ? 'tầng trên' : L === 'bot' ? 'tầng dưới' : 'tầng giữa') + ', phía ' + sd };
}
function whiteDir(p, lab) { const pos = posMap(lab); const w = P.pieces[p].find(o => P.solved[o] === 1); if (w === undefined) return ''; const f = P.st[pos[w]].face; return ['trên', 'dưới', 'trước', 'sau', 'phải', 'trái'][f]; }
const solvedSet = (lab, pcs) => pcs.filter(p => P.pieces[p].every(o => lab[o] === o));
function maskFor(lab, pcs) { const set = new Set(); pcs.forEach(p => P.pieces[p].forEach(o => set.add(o))); const m = []; for (let i = 0; i < P.n; i++) m.push(set.has(lab[i]) ? 1 : 0); return m.join(''); } // mặt nạ theo vị trí lúc bắt đầu bước
const n2s = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai', 'mười ba', 'mười bốn', 'mười lăm'];
const num = n => n < n2s.length ? n2s[n] : String(n);
function tokSay(t) { const f = t[0], mod = t.slice(1); const nm = { U: 'U', D: 'D', L: 'L', R: 'R', F: 'F', B: 'B', M: 'M', u: 'u', d: 'd', l: 'l', r: 'r', f: 'f', b: 'b' }[f] || f; return nm + (mod === "'" ? ' phẩy' : mod === '2' ? ' hai' : ''); }
function movesSay(m) { return m.map(tokSay).join(', '); }
function chunkByProgress(lab, moves, pcs) { // cắt chuỗi nước tại mỗi lúc có thêm mảnh theo dõi vào đúng chỗ
  const chunks = []; let cur = [], l = lab, have = new Set(solvedSet(l, pcs)); const startLab = [lab];
  moves.forEach((t, i) => { cur.push(t); l = T.applySeq(l, [t]); const now = solvedSet(l, pcs), gained = now.filter(p => !have.has(p)); if (gained.length && (i === moves.length - 1 || true)) { chunks.push({ moves: cur, gained }); cur = []; } now.forEach(p => have.add(p)); [...have].forEach(p => { if (!now.includes(p)) have.delete(p); }); });
  if (cur.length) { if (chunks.length) chunks[chunks.length - 1].moves = chunks[chunks.length - 1].moves.concat(cur); else chunks.push({ moves: cur, gained: [] }); }
  return chunks;
}
const THEME = {
  cross: 'Chủ đề của bài này là cross gọn. Mục tiêu là làm đủ bốn cạnh trắng ở đáy bằng ít nước nhất, không xoay cả khối, và nhìn thấy trước cặp F2L đầu tiên trong lúc làm.',
  xcross: 'Chủ đề của bài này là xcross. Thay vì làm cross xong rồi mới tìm cặp, bạn tìm sẵn một cặp góc cạnh đầu tiên và làm cùng lúc với cross. Hình thành chữ x ở đáy, tiết kiệm được vài nước và đỡ phải dừng lại.',
  lookahead: 'Chủ đề của bài này là nhìn trước. Trong lúc tay làm cặp này, mắt đã tìm cặp kế tiếp, để hai cặp liền nhau không bị khựng.',
  backslot: 'Chủ đề của bài này là khe phía sau. Khe sau khó nhìn hơn khe trước, nên nhiều người xoay cả khối. Tôi sẽ chỉ bạn cách làm mà không xoay khối.',
  flow: 'Chủ đề của bài này là mượt từ đầu đến cuối: cross, F2L, OLL, PLL liền mạch, không dừng giữa các bước.'
};
function buildLesson(res, theme, title) {
  const sc = res.scramble; let lab = T.scrambleLab(sc); const steps = []; const crossP = T.crossP, pairP = T.pairP;
  const pcsSoFar = crossP.slice(); let total = 0, bkCount = 0;
  const add = (o) => { steps.push(o); };
  // 1. Giới thiệu
  add({ id: 'intro', title: 'Giới thiệu bài', moves: [], scramble: sc, mask: null, say: 'Chào bạn. ' + THEME[theme] + ' Cách cầm khối: mặt trắng ở dưới, mặt lục quay về phía bạn. Tôi sẽ làm chậm, nói rõ từng bước. Khi bạn đã hiểu, hãy tập lại cùng một xáo trộn rồi tăng dần tốc độ.' , text: THEME[theme] + ' Cầm khối: <b>trắng ở dưới, lục ở trước</b>. Xáo trộn: <code>' + sc + '</code>' });
  // 2. Quan sát
  const insp = crossP.map(p => { const w = where(p, lab); return 'cạnh ' + pieceName(p) + ' ở ' + w.txt; });
  const seg0 = res.segs[0], isX = seg0.kind === 'xcross';
  let inspSay = 'Bước một là quan sát, chưa chạm vào khối. Tôi tìm bốn cạnh trắng: ' + insp.join('; ') + '. ';
  if (isX) { const pr = pairP[seg0.pair]; inspSay += 'Trong lúc tìm cross, tôi để ý cặp ' + pieceName(pr.corner) + ' và ' + pieceName(pr.edge) + ': hai khối này đang ở vị trí thuận lợi để làm cùng lúc với cross, tạo thành xcross.'; }
  else inspSay += 'Tôi nhẩm kế hoạch cross trước, rồi lướt mắt tìm sẵn cặp F2L đầu tiên để lúc làm xong cross là tay đi tiếp ngay.';
  add({ id: 'inspect', title: 'Quan sát', moves: [], mask: maskFor(lab, crossP.concat(isX ? [pairP[seg0.pair].corner, pairP[seg0.pair].edge] : [])), say: inspSay, text: inspSay });
  // 3. Cross / xcross
  const trackedX = isX ? crossP.concat([pairP[seg0.pair].corner, pairP[seg0.pair].edge]) : crossP;
  const chunks = chunkByProgress(lab, seg0.moves, trackedX);
  const ntot = seg0.moves.length; total += ntot;
  add({ id: 'cross-plan', title: isX ? 'Kế hoạch xcross' : 'Kế hoạch cross', moves: [], mask: maskFor(lab, trackedX), say: (isX ? 'Xcross này gồm ' + num(ntot) + ' nước, đã gồm cả cặp đầu tiên.' : 'Cross này gồm ' + num(ntot) + ' nước.') + ' Không có nước nào xoay cả khối. Bây giờ tôi làm từng đoạn, bạn nhìn xem mỗi đoạn đưa thêm khối nào vào chỗ.', text: '' });
  let l = lab;
  chunks.forEach((ch, ci) => { const names = ch.gained.map(pieceName).join(' và '); const sayt = ch.gained.length ? 'Đoạn ' + num(ci + 1) + ': ' + movesSay(ch.moves) + '. Xong đoạn này, ' + (P.pieces[ch.gained[0]].length === 3 ? 'góc ' : 'cạnh ') + names + ' đã vào đúng chỗ.' : 'Đoạn ' + num(ci + 1) + ': ' + movesSay(ch.moves) + '.';
    add({ id: 'cross-' + ci, title: (isX ? 'Xcross' : 'Cross') + ' · đoạn ' + (ci + 1), moves: ch.moves, mask: maskFor(l, trackedX), say: sayt, text: sayt }); l = T.applySeq(l, ch.moves); });
  lab = l; pcsSoFar.length = 0; trackedX.forEach(p => pcsSoFar.push(p));
  // 4. Các cặp F2L
  const pairSegs = res.segs.filter(s => s.kind === 'pair');
  pairSegs.forEach((sg, idx) => {
    const pr = pairP[sg.pair], k = sg.pair, slot = SLOTNAME[k], back = BACKSLOT[k];
    const wc = where(pr.corner, lab), we = where(pr.edge, lab); const ord = (isX ? 2 : 1) + idx;
    const next = pairSegs[idx + 1]; let sayParts = [];
    sayParts.push('Cặp F2L thứ ' + num(ord) + ': góc ' + pieceName(pr.corner) + ' và cạnh ' + pieceName(pr.edge) + ', cho vào ' + slot + '.');
    sayParts.push('Lúc này góc đang ở ' + wc.txt + (wc.layer === 'bot' ? (wc.inHomeSlot ? ', đúng khe nhưng chưa đúng hướng' : ', trong một khe khác') : '') + '; cạnh đang ở ' + we.txt + '.');
    if (wc.layer === 'top' && we.layer === 'top') sayParts.push('Cả hai đều ở tầng trên, nên ý tưởng là ghép chúng lại ở tầng trên trước rồi cho xuống cùng nhau.');
    else if (wc.layer === 'bot' || we.layer === 'mid') sayParts.push('Có một khối đang kẹt dưới, nên việc đầu tiên là đưa nó lên tầng trên bằng một cụm nước ngắn, rồi xử lý như cặp thường.');
    else sayParts.push('Tôi xoay lớp trên cho hai khối nằm cạnh nhau rồi cho vào khe.');
    if (back) { bkCount++; sayParts.push('Khe này nằm phía sau, khó nhìn. Tôi không xoay cả khối mà dùng mặt L hoặc B cho tiện: bạn nhìn bằng khoé mắt rồi xoay lớp trên để cặp trượt ra phía trước nếu cần.'); }
    const mvsay = 'Các nước: ' + movesSay(sg.moves) + '. Tổng cộng ' + num(sg.moves.length) + ' nước, không xoay khối.';
    let la = '';
    if (next) { const pn = pairP[next.pair], afterLab = T.applySeq(lab, sg.moves); const a = where(pn.corner, lab), b = where(pn.edge, lab), a2 = where(pn.corner, afterLab), b2 = where(pn.edge, afterLab);
      la = 'Nhìn trước: trong khi tay làm các nước cuối, mắt bạn tìm cặp kế tiếp, góc ' + pieceName(pn.corner) + ' và cạnh ' + pieceName(pn.edge) + '. Hiện góc ở ' + a.txt + ', cạnh ở ' + b.txt + '. Sau cặp này, góc ở ' + a2.txt + ', cạnh ở ' + b2.txt + '. Bạn thấy trước vị trí nên không cần dừng để tìm.'; }
    const prev = pcsSoFar.slice(); pcsSoFar.push(pr.corner, pr.edge); const trk = prev.concat([pr.corner, pr.edge]);
    add({ id: 'f2l-' + idx + 'a', title: 'F2L cặp ' + ord + ' · quan sát', moves: [], mask: maskFor(lab, trk), say: sayParts.join(' '), text: sayParts.join(' ') });
    add({ id: 'f2l-' + idx + 'b', title: 'F2L cặp ' + ord + ' · làm', moves: sg.moves, mask: maskFor(lab, trk), say: mvsay + (la ? ' ' + la : ''), text: mvsay + (la ? '<br>' + la : '') });
    lab = T.applySeq(lab, sg.moves); total += sg.moves.length;
  });
  // 5. OLL
  const olls = res.segs.find(s => s.kind === 'oll'), plls = res.segs.find(s => s.kind === 'pll'); const all = pcsSoFar.slice();
  const lastLL = []; const mk = (pcs) => maskFor(lab, pcs);
  if (olls) { const c = olls.c, tp = c.tips || {}; const tx = 'OLL: ' + c.n + (c.num ? ' (số ' + c.num + ')' : '') + '. ' + (tp.nd || '') + ' ' + (tp.nham || '') + ' ' + (tp.loi || '');
    add({ id: 'oll-a', title: 'OLL · nhận dạng', moves: [], mask: null, say: 'Hai tầng dưới đã xong, bây giờ làm mặt vàng. ' + tx, text: tx });
    add({ id: 'oll-b', title: 'OLL · ' + c.n, moves: olls.moves, mask: null, say: 'Công thức: ' + olls.a + (olls.pre.length ? ', sau khi xoay lớp trên ' + olls.pre.join(' ') + ' cho đúng thế.' : '.') + ' Làm liền mạch, không dừng giữa chừng. Khi sắp xong, nhìn ngay vị trí đèn pha hoặc dạng của PLL kế tiếp.', text: 'Công thức: <b>' + olls.a + '</b>' }); lab = T.applySeq(lab, olls.moves); total += olls.moves.length; }
  else add({ id: 'oll-skip', title: 'OLL', moves: [], mask: null, say: 'Mặt vàng đã đồng màu sẵn, nên bước OLL được bỏ qua. Đây là OLL skip.', text: 'OLL skip' });
  if (plls) { const c = plls.c, tp = c.tips || {}; const tx = 'PLL: ' + c.n + '. ' + (tp.nd || '') + ' ' + (tp.nham || '') + ' ' + (tp.loi || '');
    add({ id: 'pll-a', title: 'PLL · nhận dạng', moves: [], mask: null, say: 'Cuối cùng là xếp đúng chỗ lớp vàng. ' + tx, text: tx });
    if (!plls.a) { add({ id: 'pll-b', title: 'Căn lớp trên', moves: plls.moves, mask: null, say: 'Các mảnh đã đúng vị trí, chỉ cần xoay lớp trên: ' + movesSay(plls.moves) + '. Đây gọi là AUF, bước căn lớp cuối.', text: 'AUF: ' + plls.moves.join(" ") }); lab = T.applySeq(lab, plls.moves); total += plls.moves.length; } else {
  add({ id: 'pll-b', title: 'PLL · ' + c.n, moves: plls.moves, mask: null, say: 'Công thức: ' + plls.a + (plls.pre.length ? ' sau khi xoay lớp trên ' + plls.pre.join(' ') : '') + (plls.post.length ? ', rồi xoay lớp trên ' + plls.post.join(' ') + ' để khớp hẳn' : '') + '. Xong rồi.', text: 'Công thức: <b>' + plls.a + '</b>' }); lab = T.applySeq(lab, plls.moves); total += plls.moves.length; } }
  else add({ id: 'pll-skip', title: 'PLL', moves: [], mask: null, say: 'Khối đã xong sau OLL, bỏ qua PLL.', text: 'PLL skip' });
  add({ id: 'outro', title: 'Tổng kết', moves: [], mask: null, say: 'Tổng cộng ' + num(total) + ' nước, hoàn toàn không xoay cả khối. Để mượt như người thi đấu, hãy nhớ ba điều: một, nhìn trước cặp kế tiếp khi tay đang làm cặp hiện tại. Hai, tay không dừng giữa các bước, cross sang F2L sang OLL sang PLL phải liền một nhịp. Ba, mỗi lần chỉ tập một điểm thôi. Hãy tập lại xáo trộn này thật chậm trước.', text: 'Tổng ' + total + ' nước, không xoay khối.' });
  if (!T.isSolved(lab)) throw new Error('Lời giải không về đúng trạng thái giải');
  return { id: theme, title, scramble: sc, total, steps };
}
module.exports = { buildLesson, THEME };
