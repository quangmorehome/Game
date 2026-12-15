/* Dựng bài giảng (lời nói + các bước + nước đi) từ lời giải dò bởi solve.js. Lời nói viết ngắn, dễ hiểu. */
const T = require('./solve.js'); const { S, P, RX } = T;
const CN = ['vàng', 'trắng', 'lục', 'lam', 'cam', 'đỏ'];
const SLOTCOL = [[2, 4], [4, 3], [3, 5], [5, 2]];
const BACKSLOT = [false, true, true, false];
function posMap(lab) { const pos = []; for (let i = 0; i < P.n; i++) pos[lab[i]] = i; return pos; }
function cols(p) { return P.pieces[p].map(i => P.solved[i]).sort((a, b) => (a === 1 ? -1 : b === 1 ? 1 : a - b)).map(c => CN[c]); }
function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' và ' + a[a.length - 1]; }
const edgeN = p => 'cạnh ' + list(cols(p)); const cornN = p => 'góc ' + list(cols(p));
const nameOf = p => (P.pieces[p].length === 3 ? cornN(p) : edgeN(p));
function centroid(p, pos) { let x = 0, y = 0, z = 0; P.pieces[p].forEach(o => { const c = P.st[pos[o]].c; x += c[0]; y += c[1]; z += c[2]; }); const n = P.pieces[p].length; return [x / n, y / n, z / n]; }
function where(p, lab) { const pos = posMap(lab), c = centroid(p, pos); const L = c[1] > 0.3 ? 'top' : c[1] < -0.3 ? 'bot' : 'mid';
  const f = c[2] > 0.3 ? 'phía trước' : c[2] < -0.3 ? 'phía sau' : '', s = c[0] > 0.3 ? 'bên phải' : c[0] < -0.3 ? 'bên trái' : '';
  const homeSlot = P.pieces[p].every(o => P.st[pos[o]].piece === P.st[o].piece);
  return { layer: L, inHomeSlot: homeSlot, txt: (L === 'top' ? 'ở tầng trên' : L === 'bot' ? 'ở tầng dưới' : 'ở tầng giữa') + ', ' + [f, s].filter(Boolean).join(' ') }; }
function maskFor(lab, pcs) { const set = new Set(); pcs.forEach(p => P.pieces[p].forEach(o => set.add(o))); const m = []; for (let i = 0; i < P.n; i++) m.push(set.has(lab[i]) ? 1 : 0); return m.join(''); }
const solvedSet = (lab, pcs) => pcs.filter(p => P.pieces[p].every(o => lab[o] === o));
// đọc nước đi bằng lời: R = "mặt phải", R' = "mặt phải ngược chiều", R2 = "mặt phải hai lần"
const FN = { u: 'hai lớp trên', d: 'hai lớp dưới', l: 'hai lớp trái', r: 'hai lớp phải', f: 'hai lớp trước', b: 'hai lớp sau', M: 'lớp giữa', E: 'lớp giữa ngang', S: 'lớp giữa đứng', U: 'mặt trên', D: 'mặt dưới', L: 'mặt trái', R: 'mặt phải', F: 'mặt trước', B: 'mặt sau' };
function tokSay(t) { const f = t[0], m = t.slice(1); const n = FN[f] || f; return n + (m === "'" ? ' ngược chiều' : m === '2' ? ' hai lần' : ''); }
function movesSay(ms) { if (!ms.length) return ''; if (ms.length > 12) return 'một chuỗi ' + ms.length + ' nước, bạn xem công thức ở dưới mô hình'; return ms.map(tokSay).join(', rồi '); }
function chunkByProgress(lab, moves, pcs) { const chunks = []; let cur = [], l = lab; let have = new Set(solvedSet(l, pcs));
  moves.forEach(t => { cur.push(t); l = T.applySeq(l, [t]); const now = solvedSet(l, pcs), gained = now.filter(p => !have.has(p)); if (gained.length) { chunks.push({ moves: cur, gained }); cur = []; } have = new Set(now); });
  if (cur.length) { if (chunks.length) chunks[chunks.length - 1].moves = chunks[chunks.length - 1].moves.concat(cur); else chunks.push({ moves: cur, gained: [] }); }
  return chunks; }

// ---- bản để ĐỌC: bỏ chữ Anh, đọc thành tiếng Việt thuần để giọng đọc không bị lẫn
const LET = { A: 'a', B: 'bê', C: 'xê', D: 'đê', E: 'e', F: 'ép', G: 'gờ', H: 'hát', I: 'i', J: 'giây', K: 'ca', L: 'eo', M: 'em', N: 'nờ', O: 'ô', P: 'pê', Q: 'cu', R: 'rờ', S: 'ét', T: 'tê', U: 'u', V: 'vê', W: 'vê kép', X: 'ích', Y: 'i', Z: 'dét' };
const MV = { U: 'lớp trên', D: 'lớp dưới', L: 'lớp trái', R: 'lớp phải', F: 'lớp trước', B: 'lớp sau' };
function vn(s) {
  const B = '(?<![\\p{L}\\p{N}])', E = '(?![\\p{L}\\p{N}])'; const R = (p, f) => (s = s.replace(new RegExp(B + p + E, 'gu'), f));
  s = s.replace(/\(([A-Za-z0-9 ,'\/\-]+)\)/g, '').replace(/(\p{L})-(\p{L})/gu, '$1 $2');
  R('xcross', 'dấu cộng kèm một cặp'); R('cross', 'dấu cộng'); R('F2L', 'hai tầng đầu'); R('OLL skip', 'bước làm vàng mặt trên được bỏ qua'); R('PLL skip', 'bước xếp chỗ được bỏ qua');
  R('OLL', 'bước làm vàng mặt trên'); R('PLL', 'bước xếp chỗ mặt trên'); R('AUF', 'căn lớp trên'); R('Anti Sune', 'đối xun'); R('Sune', 'xun'); R('Chameleon', 'tắc kè'); R('Bowtie', 'cái nơ'); R('Headlights', 'đèn pha');
  s = s.replace(new RegExp('(Xoay|xoay) ([UDLRFB])(2|\'|’)?' + E, 'gu'), (m, v, f, q) => v + ' ' + MV[f] + (q === '2' ? ' hai lần' : q ? ' ngược chiều' : ''));
  s = s.replace(new RegExp(B + '((?:A|U|J|R|N)[ab]|G[abcd])' + E, 'gu'), (m, w) => LET[w[0]] + ' ' + ({ a: 'a', b: 'bê', c: 'xê', d: 'đê' })[w[1]]);
  s = s.replace(new RegExp(B + '([A-Za-z])' + E, 'gu'), (m, x) => LET[x.toUpperCase()]);
  return s.replace(/[()]/g, ',').replace(/\s+/g, ' ').replace(/ ,/g, ',');
}
const slotTxt = k => 'khe giữa tâm ' + CN[SLOTCOL[k][0]] + ' và tâm ' + CN[SLOTCOL[k][1]];
const THEME = {
  xcross: ['Xcross', 'Làm cross và một cặp góc-cạnh cùng lúc.'],
  lookahead: ['Nhìn trước', 'Mắt tìm sẵn cặp kế tiếp khi tay còn làm cặp trước.'],
  backslot: ['Khe sau', 'Có cặp nằm ở khe phía sau, giải mà không xoay cả khối.'],
  skip: ['Cặp có sẵn', 'Có một cặp đã ghép sẵn, chỉ việc bỏ qua.'],
  cf: ['Nối cross sang F2L', 'Chú ý chỗ chuyển từ cross sang cặp đầu tiên: tay không dừng.'],
  fo: ['Nối F2L sang OLL', 'Chú ý chỗ chuyển từ cặp cuối cùng sang OLL.'],
  op: ['Nối OLL sang PLL', 'Chú ý chỗ chuyển từ OLL sang PLL: nhận dạng PLL ngay khi đang làm OLL.'],
  all: ['Cả bài liền mạch', 'Chạy liền cả bốn phần, không dừng.']
};
function buildLesson(res, theme, title, num) {
  const sc = res.scramble; let lab = T.scrambleLab(sc); const steps = []; const crossP = T.crossP, pairP = T.pairP; const add = o => { o.speak = vn(o.say); steps.push(o); };
  const seg0 = res.segs[0], isX = seg0.kind === 'xcross', pairSegs = res.segs.filter(s => s.kind === 'pair');
  const olls = res.segs.find(s => s.kind === 'oll'), plls = res.segs.find(s => s.kind === 'pll');
  const th = THEME[theme] || THEME.all; let total = 0;
  const facts = []; facts.push(res.total + ' nước, không xoay cả khối');
  facts.push(isX ? 'Xcross ở ' + slotTxt(seg0.pair) : 'Cross thường');
  const back = pairSegs.filter(s => BACKSLOT[s.pair]).length; if (back) facts.push(back + ' cặp ở khe phía sau');
  if (pairSegs.some(s => s.moves.length === 0)) facts.push('có cặp ghép sẵn');
  facts.push(olls ? 'OLL: ' + olls.c.n : 'OLL skip'); facts.push(plls ? 'PLL: ' + (plls.a ? plls.c.n : 'chỉ xoay lớp trên') : 'PLL skip');
  add({ id: 'intro', title: 'Mở đầu', moves: [], mask: null, say:
    (num ? 'Chào bạn, đây là bài ' + num + '. ' : 'Chào bạn, ta giải khối của bạn. ') + 'Bạn cầm khối với mặt trắng ở dưới, mặt lục hướng về phía bạn. ' +
    'Ta giải bốn phần. Một: làm dấu cộng trắng ở đáy, gọi là cross. Hai: ghép bốn cặp, mỗi cặp gồm một góc và một cạnh, rồi nhét vào hai tầng dưới, gọi là F2L. Ba: làm mặt trên đồng màu vàng, gọi là OLL. Bốn: đưa các mảnh vàng về đúng chỗ, gọi là PLL. ' +
    'Điểm nhấn của bài này. ' + th[1] });
  const crossTr = crossP.slice(), xs = isX ? crossP.concat([pairP[seg0.pair].corner, pairP[seg0.pair].edge]) : crossP;
  const loc = crossP.map(p => edgeN(p) + ' đang ' + where(p, lab).txt);
  add({ id: 'inspect', title: 'Quan sát trước khi làm', moves: [], mask: maskFor(lab, crossP), say:
    'Trước khi xoay, bạn quan sát. Cross cần bốn cạnh có màu trắng. Tôi làm sáng chúng lên cho bạn thấy. ' + loc.join('. ') + '.' +
    (isX ? ' Ngoài ra, tôi để ý ' + cornN(pairP[seg0.pair].corner) + ' và ' + edgeN(pairP[seg0.pair].edge) + ', hai mảnh này ghép được vào ' + slotTxt(seg0.pair) + ' ngay trong lúc làm cross. Làm cross cùng một cặp như vậy gọi là xcross.' : ' Tôi vừa làm cross vừa nhìn xem cặp đầu tiên nằm ở đâu.') });
  const chunks = chunkByProgress(lab, seg0.moves, xs); let l = lab;
  add({ id: 'cross-plan', title: isX ? 'Kế hoạch xcross' : 'Kế hoạch cross', moves: [], mask: maskFor(lab, xs), say:
    (isX ? 'Xcross này gồm ' : 'Cross này gồm ') + seg0.moves.length + ' nước, chia thành ' + chunks.length + ' đoạn. Sau mỗi đoạn có thêm một mảnh vào đúng chỗ. Đúng chỗ nghĩa là mặt trắng quay xuống dưới, và màu còn lại của cạnh trùng với màu tâm bên cạnh. Bạn nhìn mảnh đang sáng.' });
  chunks.forEach((ch, ci) => { const g = ch.gained; const what = g.length ? 'Mục tiêu đoạn này: đưa ' + list(g.map(nameOf)) + ' vào đúng chỗ. ' : '';
    add({ id: 'cross-' + ci, title: (isX ? 'Xcross' : 'Cross') + ' · đoạn ' + (ci + 1) + '/' + chunks.length, moves: ch.moves, mask: maskFor(l, g.length ? g : xs), say: what + 'Xoay ' + movesSay(ch.moves) + '.' + (g.length ? ' Xong, mảnh này đã vào chỗ.' : '') }); l = T.applySeq(l, ch.moves); });
  total += seg0.moves.length; lab = l;
  const pcsDone = xs.slice();
  pairSegs.forEach((sg, idx) => {
    const pr = pairP[sg.pair], k = sg.pair, ord = (isX ? 2 : 1) + idx, wc = where(pr.corner, lab), we = where(pr.edge, lab), trk = [pr.corner, pr.edge];
    let a = [];
    if (idx === 0 && theme === 'cf' || idx === 0 && theme === 'all') a.push('Chú ý: cross vừa xong là tìm cặp ngay, không dừng lại.');
    if (idx > 0) a.push('Nhìn trước: lúc tay còn làm cặp trước, mắt bạn đã tìm cặp này.');
    a.push('Cặp thứ ' + ord + ' gồm ' + cornN(pr.corner) + ' và ' + edgeN(pr.edge) + '. Chúng sẽ vào ' + slotTxt(k) + '.');
    if (sg.moves.length === 0) { a.push('Hai mảnh này đã ghép sẵn đúng chỗ. Bạn không phải làm gì, đi tiếp.'); add({ id: 'f2l-' + idx, title: 'F2L cặp ' + ord + ' · đã có sẵn', moves: [], mask: maskFor(lab, trk), say: a.join(' ') }); pcsDone.push(pr.corner, pr.edge); return; }
    a.push('Lúc này ' + cornN(pr.corner) + ' đang ' + wc.txt + (wc.layer === 'bot' ? (wc.inHomeSlot ? ', đúng khe nhưng chưa đúng hướng' : ', nằm trong khe khác') : '') + ', còn ' + edgeN(pr.edge) + ' đang ' + we.txt + '.');
    if (wc.layer === 'top' && we.layer === 'top') a.push('Cả hai đều ở tầng trên, nên ta ghép chúng lại ở trên rồi cho xuống cùng nhau.');
    else a.push('Có mảnh đang nằm dưới hoặc ở tầng giữa, nên bước đầu là đưa nó lên tầng trên, rồi ghép với mảnh kia.');
    if (BACKSLOT[k]) a.push('Khe này nằm phía sau khối, hơi khó nhìn. Bạn không cần xoay cả khối: các nước bên dưới đã tính sẵn để làm từ phía bạn đang cầm.');
    add({ id: 'f2l-' + idx + 'a', title: 'F2L cặp ' + ord + ' · tìm cặp', moves: [], mask: maskFor(lab, trk), say: a.join(' ') });
    add({ id: 'f2l-' + idx + 'b', title: 'F2L cặp ' + ord + ' · ghép và cho vào khe', moves: sg.moves, mask: maskFor(lab, trk), say: 'Làm: ' + movesSay(sg.moves) + '. Tổng ' + sg.moves.length + ' nước. Cố làm một mạch, không dừng giữa chừng.' });
    lab = T.applySeq(lab, sg.moves); total += sg.moves.length; pcsDone.push(pr.corner, pr.edge);
  });
  // OLL
  if (olls) { const c = olls.c, tp = c.tips || {};
    add({ id: 'oll-a', title: 'OLL · nhận dạng', moves: [], mask: null, say: 'Hai tầng dưới đã xong. Giờ ta làm cho cả mặt trên thành màu vàng. Bạn nhìn mặt vàng: dạng này gọi là ' + c.n + '. ' + (tp.nd || '') + (theme === 'fo' || theme === 'all' ? ' Chú ý: bạn nhận dạng ngay khi cặp cuối vừa vào khe.' : '') });
    add({ id: 'oll-b', title: 'OLL · ' + c.n, moves: olls.moves, mask: null, say: 'Làm: ' + movesSay(olls.moves) + '. ' + (olls.pre.length ? 'Nước xoay lớp trên ở đầu là để đặt đúng thế trước khi làm công thức. ' : '') + 'Làm liền một nhịp. Khi sắp xong, nhìn trước xem PLL là dạng nào.' }); lab = T.applySeq(lab, olls.moves); total += olls.moves.length; }
  else add({ id: 'oll-skip', title: 'OLL · bỏ qua', moves: [], mask: null, say: 'Mặt trên đã đồng màu vàng sẵn, nên không cần làm OLL. Đây là OLL skip, rất hiếm gặp.' });
  if (plls) {
    if (!plls.a) { add({ id: 'pll-b', title: 'Căn lớp trên', moves: plls.moves, mask: null, say: 'Các mảnh đã đúng vị trí, chỉ lệch lớp trên. Xoay ' + movesSay(plls.moves) + ' là xong.' }); }
    else { const c = plls.c, tp = c.tips || {};
      add({ id: 'pll-a', title: 'PLL · nhận dạng', moves: [], mask: null, say: 'Cuối cùng là đưa các mảnh vàng về đúng chỗ. Dạng này gọi là ' + c.n + '. ' + (tp.nd || '') + (theme === 'op' || theme === 'all' ? ' Chú ý: bạn đã đoán dạng PLL từ lúc đang làm OLL, nên không phải dừng.' : '') });
      add({ id: 'pll-b', title: 'PLL · ' + c.n, moves: plls.moves, mask: null, say: 'Làm: ' + movesSay(plls.moves) + '.' + (plls.pre.length ? ' Xoay lớp trên ở đầu để đặt đúng thế.' : '') + (plls.post.length ? ' Xoay lớp trên ở cuối để các mặt thẳng hàng.' : '') }); }
    lab = T.applySeq(lab, plls.moves); total += plls.moves.length; }
  else add({ id: 'pll-skip', title: 'PLL · bỏ qua', moves: [], mask: null, say: 'Khối đã xong sau OLL, không cần PLL.' });
  add({ id: 'outro', title: 'Tổng kết', moves: [], mask: null, say: 'Xong rồi. Tổng cộng ' + total + ' nước và không xoay cả khối lần nào. Cách tập: chạy lại bài này với tốc độ chậm, chỉ để ý một việc là nhìn trước cặp tiếp theo. Khi quen thì tăng tốc, và cố không dừng giữa các phần.' });
  if (!T.isSolved(lab)) throw new Error('Lời giải không về đúng trạng thái giải');
  return { id: theme, title, scramble: sc, total, steps, focus: th[0], desc: th[1], facts };
}
module.exports = { buildLesson, THEME };
