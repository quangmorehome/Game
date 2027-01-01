/* Dựng bài giảng (lời nói + các bước + nước đi) từ lời giải dò bởi solve.js. Lời nói viết ngắn, dễ hiểu. */
const T = require('./solve.js'); const { S, P, RX } = T;
const CN = ['vàng', 'trắng', 'xanh lá', 'xanh dương', 'cam', 'đỏ'];
const SLOTCOL = [[2, 4], [4, 3], [3, 5], [5, 2]];
const BACKSLOT = [false, true, true, false];
function posMap(lab) { const pos = []; for (let i = 0; i < P.n; i++) pos[lab[i]] = i; return pos; }
function cols(p) { return P.pieces[p].map(i => P.solved[i]).sort((a, b) => (a === 1 ? -1 : b === 1 ? 1 : a - b)).map(c => CN[c]); }
function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' và ' + a[a.length - 1]; }
const edgeN = p => 'cạnh ' + cols(p).join('-'); const cornN = p => 'góc ' + cols(p).join('-');
const nameOf = p => (P.pieces[p].length === 3 ? cornN(p) : edgeN(p));
function centroid(p, pos) { let x = 0, y = 0, z = 0; P.pieces[p].forEach(o => { const c = P.st[pos[o]].c; x += c[0]; y += c[1]; z += c[2]; }); const n = P.pieces[p].length; return [x / n, y / n, z / n]; }
function where(p, lab) { const pos = posMap(lab), c = centroid(p, pos); const L = c[1] > 0.3 ? 'top' : c[1] < -0.3 ? 'bot' : 'mid';
  const f = c[2] > 0.3 ? 'phía trước' : c[2] < -0.3 ? 'phía sau' : '', s = c[0] > 0.3 ? 'bên phải' : c[0] < -0.3 ? 'bên trái' : '';
  const homeSlot = P.pieces[p].every(o => P.st[pos[o]].piece === P.st[o].piece);
  return { layer: L, inHomeSlot: homeSlot, txt: (L === 'top' ? 'ở tầng trên' : L === 'bot' ? 'ở tầng dưới' : 'ở tầng giữa') + ', ' + [f, s].filter(Boolean).join(' ') }; }
function maskFor(lab, pcs) { const set = new Set(); pcs.forEach(p => P.pieces[p].forEach(o => set.add(o))); const m = []; for (let i = 0; i < P.n; i++) m.push(set.has(lab[i]) ? 1 : 0); return m.join(''); }
const solvedSet = (lab, pcs) => pcs.filter(p => P.pieces[p].every(o => lab[o] === o));
// ---- đánh dấu tiếng Anh: [[en:HIỂN THỊ|CÁCH ĐỌC]]. Trang sẽ đọc phần này bằng giọng Anh, phần còn lại bằng giọng Việt
const EN = (d, s) => '[[en:' + d + (s ? '|' + s : '') + ']]';
const LETVI = { A: 'a', B: 'bê', C: 'xê', D: 'đê', E: 'e', F: 'ép', G: 'gờ', H: 'hát', I: 'i', J: 'gi', K: 'ca', L: 'lờ', M: 'mờ', N: 'nờ', O: 'ô', P: 'pê', Q: 'cu', R: 'rờ', S: 'sờ', T: 'tê', U: 'u', V: 'vê', W: 'vê kép', X: 'ích', Y: 'i', Z: 'dét' };
const CROSS = EN('cross', 'cờ rốt'), XCROSS = EN('xcross', 'ích cờ rốt'), F2L = EN('F2L', 'ép hai lờ'), OLL = EN('OLL', 'ô lờ lờ'), PLL = EN('PLL', 'pê lờ lờ'), AUF = EN('AUF', 'a u ép');
function tokEn(t) { const f = t[0], m = t.slice(1), up = f.toUpperCase(); return LETVI[up] + (f !== up ? ' rộng' : '') + (m === "'" ? ' phẩy' : m === '2' ? ' hai' : ''); }
function movesEN(ms) { return ms.length ? EN(ms.join(' '), ms.map(tokEn).join(', ')) : ''; }
const NAMEVI = { 'Anti-Sune': 'an ti xun', 'Sune': 'xun', 'Chameleon': 'ca mê lê ôn', 'Bowtie': 'bâu tai', 'Headlights': 'hét lai', 'perm': 'pơm' };
function latinWrap(s) { const B = '(?<![\\p{L}\\p{N}\\[:|])', E = '(?![\\p{L}\\p{N}\\]|])';
  s = s.replace(new RegExp(B + '([A-Z])(2|\')?' + E, 'gu'), (m) => EN(m, tokEn(m)));
  s = s.replace(new RegExp(B + '((?:A|U|J|R|N)[ab]|G[abcd])' + E, 'gu'), w => EN(w, LETVI[w[0]] + ' ' + ({ a: 'a', b: 'bê', c: 'xê', d: 'đê' })[w[1]]));
  return s.replace(new RegExp(B + '(Anti-Sune|Sune|Chameleon|Bowtie|Headlights)' + E, 'gu'), w => EN(w, NAMEVI[w])); }
function tipTxt(s) { s = (s || '').replace(/\([A-Za-z0-9 ,'\/\-]+\)/g, ''); return latinWrap(s).replace(/\s+/g, ' ').trim(); }
function nameTxt(c) { const w = latinWrap(c.n); return /^[A-Z][a-z]?$/.test(c.n) ? w + ' ' + EN('perm', 'pơm') : w; }
function chunkByProgress(lab, moves, pcs) { const chunks = []; let cur = [], l = lab; let have = new Set(solvedSet(l, pcs));
  moves.forEach(t => { cur.push(t); l = T.applySeq(l, [t]); const now = solvedSet(l, pcs), gained = now.filter(p => !have.has(p)); if (gained.length) { chunks.push({ moves: cur, gained }); cur = []; } have = new Set(now); });
  if (cur.length) { if (chunks.length) chunks[chunks.length - 1].moves = chunks[chunks.length - 1].moves.concat(cur); else chunks.push({ moves: cur, gained: [] }); }
  return chunks; }
const slotTxt = k => 'khe giữa tâm ' + CN[SLOTCOL[k][0]] + ' và tâm ' + CN[SLOTCOL[k][1]];
const THEME = {
  xcross: ['Xcross', 'Làm ' + CROSS + ' và một cặp góc-cạnh cùng lúc.'],
  lookahead: ['Nhìn trước', 'Mắt tìm sẵn cặp kế tiếp khi tay còn làm cặp trước.'],
  backslot: ['Khe sau', 'Có cặp nằm ở khe phía sau, giải mà không xoay cả khối.'],
  skip: ['Cặp có sẵn', 'Có một cặp đã ghép sẵn, chỉ việc bỏ qua.'],
  cf: ['Nối cross sang F2L', 'Chỗ chuyển từ ' + CROSS + ' sang cặp đầu tiên: tay không dừng.'],
  fo: ['Nối F2L sang OLL', 'Chỗ chuyển từ cặp cuối sang ' + OLL + '.'],
  op: ['Nối OLL sang PLL', 'Chỗ chuyển từ ' + OLL + ' sang ' + PLL + ': nhận dạng ' + PLL + ' ngay khi đang làm ' + OLL + '.'],
  all: ['Cả bài liền mạch', 'Chạy liền cả bốn phần, không dừng.']
};
const flat = s => s.replace(/\[\[en:([^|\]]*)(?:\|([^\]]*))?\]\]/g, (m, d, sp) => sp || (/^[A-Z]$/.test(d) ? LETVI[d] : d)).replace(/(\d)\/(\d)/g, (m, x, y) => ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'][x] + ' phần ' + (y === '4' ? 'tư' : ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'][y])).replace(/(?<=\p{L})-(?=\p{L})/gu, ' ').replace(/\s+/g, ' ');
const strip = s => s.replace(/\[\[en:([^|\]]*)(?:\|[^\]]*)?\]\]/g, '$1');

const cntP = {}; P.st.forEach(s => cntP[s.piece] = (cntP[s.piece] || 0) + 1);
function llFacts(lab) { const ye = [], f = {}; let yc = 0, hl = 0;
  P.st.forEach((s, i) => { if (s.face === 0 && cntP[s.piece] === 2 && P.solved[lab[i]] === 0) ye.push(s.c); if (s.face === 0 && cntP[s.piece] === 3 && P.solved[lab[i]] === 0) yc++; });
  [2, 3, 4, 5].forEach(fc => { const cs = []; P.st.forEach((s, i) => { if (s.face === fc && s.c[1] > 0.6 && cntP[s.piece] === 3) cs.push(P.solved[lab[i]]); }); if (cs.length === 2 && cs[0] === cs[1]) hl++; });
  let shape = ye.length === 4 ? 'chữ thập (đủ bốn cạnh)' : ye.length === 0 ? 'chấm (chỉ có tâm vàng)' : ye.length === 2 ? ((ye[0][0] * ye[1][0] + ye[0][2] * ye[1][2]) < -0.1 ? 'đường thẳng' : 'chữ L') : ye.length + ' cạnh';
  return { edges: ye.length, shape, corners: yc, hl }; }
function buildLesson(res, theme, title, num) {
  const sc = res.scramble; let lab = T.scrambleLab(sc); const steps = []; const crossP = T.crossP, pairP = T.pairP;
  const add = o => { o.speak = flat(o.say); o.say = strip(o.say); steps.push(o); };
  const seg0 = res.segs[0], isX = seg0.kind === 'xcross', pairSegs = res.segs.filter(s => s.kind === 'pair');
  const olls = res.segs.find(s => s.kind === 'oll'), plls = res.segs.find(s => s.kind === 'pll');
  const th = THEME[theme] || THEME.all; let total = 0;
  const facts = []; facts.push(res.total + ' nước, không xoay cả khối');
  facts.push(isX ? 'Xcross ở ' + slotTxt(seg0.pair) : 'Cross thường');
  const back = pairSegs.filter(s => BACKSLOT[s.pair]).length; if (back) facts.push(back + ' cặp ở khe phía sau');
  if (pairSegs.some(s => s.moves.length === 0)) facts.push('có cặp ghép sẵn');
  facts.push(olls ? 'OLL: ' + olls.c.n : 'OLL skip'); facts.push(plls ? 'PLL: ' + (plls.a ? plls.c.n : 'chỉ xoay lớp trên') : 'PLL skip');
  add({ id: 'intro', title: 'Mở đầu', moves: [], mask: null, say:
    (num ? 'Chào bạn, đây là bài ' + num + '. ' : 'Chào bạn, ta giải khối của bạn. ') + 'Bạn cầm khối trắng ở dưới, xanh lá hướng về phía mình. ' +
    'Ta giải bốn phần. Một, làm dấu cộng trắng ở đáy, gọi là ' + CROSS + '. Hai, ghép bốn cặp góc-cạnh vào hai tầng dưới, gọi là ' + F2L + '. Ba, làm cả mặt trên thành vàng, gọi là ' + OLL + '. Bốn, xếp các mảnh vàng về đúng chỗ, gọi là ' + PLL + '. ' +
    'Điểm nhấn bài này: ' + th[1] });
  if (!num || num <= 1) add({ id: 'notation', title: 'Ký hiệu công thức', moves: [], mask: null, say:
    'Công thức viết bằng chữ cái. ' + EN('U') + ' là lớp trên, ' + EN('D') + ' lớp dưới, ' + EN('L') + ' trái, ' + EN('R') + ' phải, ' + EN('F') + ' trước, ' + EN('B') + ' sau. ' +
    'Chữ đứng một mình là xoay một phần tư vòng theo chiều kim đồng hồ, khi nhìn thẳng vào lớp đó. Thêm dấu phẩy, đọc là ' + EN('prime', 'phẩy') + ', là xoay ngược lại. Thêm số hai là xoay nửa vòng. ' +
    'Ví dụ ' + movesEN(["R", "U", "R'", "U'"]) + ' là phải, trên, phải ngược, trên ngược.' });
  add({ id: 'method', title: 'Cách học để nhanh', moves: [], mask: null, say:
    'Cách học nhanh nhất là dồn sức vào ' + CROSS + ', ' + XCROSS + ' và ' + F2L + ', vì chúng chiếm hơn nửa thời gian giải. ' + OLL + ' và ' + PLL + ' chỉ cần hai việc: nhận ra dạng thật nhanh, rồi dùng công thức bạn thuộc chắc, không cần học công thức khó. ' +
    'Bài này đi theo thứ tự đó: quan sát kỹ, gộp nước ở ' + CROSS + ', nhìn trước ở ' + F2L + ', rồi nhận dạng nhanh ở cuối.' });
  const xs = isX ? crossP.concat([pairP[seg0.pair].corner, pairP[seg0.pair].edge]) : crossP;
  // quan sát từng cạnh trắng, mỗi cạnh một đoạn, mô hình xoay tới cạnh đó
  const cost = crossP.map(p => { const r = S.searchAll(lab, S.stickersOfPieces([p]), 6, 1); return r && r[0] ? r[0].length : null; });
  const sumCost = cost.reduce((a, b) => a + (b || 0), 0);
  add({ id: 'inspect', title: 'Quan sát cross', moves: [], mask: maskFor(lab, crossP), cam: 'below', say: 'Trước khi xoay, bạn quan sát. ' + CROSS + ' cần bốn cạnh có màu trắng, tôi làm sáng chúng lên. Giờ ta xem từng cạnh, mỗi cạnh nằm ở đâu và cần bao nhiêu nước.' });
  crossP.forEach((p, k) => { const w = where(p, lab);
    const hint = cost[k] === 0 ? '' : w.layer === 'bot' ? 'Cạnh này ở tầng dưới, có khi chỉ cần xoay đáy hoặc một nước.' : w.layer === 'mid' ? 'Cạnh ở tầng giữa, thường một hai nước là xuống đáy.' : 'Cạnh ở tầng trên, thường hai nước.';
    add({ id: 'obs-' + k, title: 'Cạnh ' + CN[1] + '-' + CN[crossP.length ? [2, 3, 4, 5][k] : 0], moves: [], mask: maskFor(lab, [p]), say: edgeN(p)[0].toUpperCase() + edgeN(p).slice(1) + ' đang ' + w.txt + '. ' + hint + (cost[k] === 0 ? ' Cạnh này đã đúng chỗ, không phải làm gì.' : cost[k] !== null ? ' Làm riêng khoảng ' + cost[k] + ' nước.' : '') }); });
  const chunks = chunkByProgress(lab, seg0.moves, xs); let l = lab;
  add({ id: 'cross-think', title: 'Cách nghĩ để rút gọn', moves: [], mask: maskFor(lab, crossP), say:
    'Cộng lại, làm riêng từng cạnh mất khoảng ' + sumCost + ' nước. ' + (seg0.moves.length < sumCost ? 'Lời giải này chỉ ' + seg0.moves.length + ' nước, nhờ gộp. ' : 'Lời giải này ' + seg0.moves.length + ' nước, ít chỗ để gộp. ') +
    'Bí quyết gộp có ba ý. Một, tìm nước làm được hai việc: đưa một cạnh vào chỗ mà cũng xếp sẵn cạnh khác. Hai, đừng phá cạnh đã xong, chọn thứ tự để nước sau không xoay lệch nó. Ba, trước khi chạm khối, chọn cạnh làm đầu tiên là cạnh giúp bạn nhìn ra cặp ' + F2L + ' đầu.' + (isX ? ' Ở đây còn gộp cả cặp góc-cạnh đầu tiên vào, đó là ' + XCROSS + '.' : '') });
  add({ id: 'cross-plan', title: isX ? 'Kế hoạch xcross' : 'Kế hoạch cross', moves: [], mask: maskFor(lab, xs), say:
    (isX ? 'Xcross này' : 'Cross này') + ' gồm ' + seg0.moves.length + ' nước, chia ' + chunks.length + ' đoạn. Sau mỗi đoạn thêm một mảnh vào đúng chỗ: mặt trắng xuống đáy, màu còn lại của cạnh trùng màu tâm bên cạnh. Bạn nhìn mảnh đang sáng.' });
  chunks.forEach((ch, ci) => { const g = ch.gained;
    add({ id: 'cross-' + ci, title: (isX ? 'Xcross' : 'Cross') + ' · đoạn ' + (ci + 1) + '/' + chunks.length, moves: ch.moves, mask: maskFor(l, g.length ? g : xs), say:
      (g.length ? 'Đưa ' + g.map(nameOf).join(', ') + ' vào chỗ. ' : '') + 'Làm ' + movesEN(ch.moves) + '.' + (g.length > 1 ? ' Một đoạn mà vào được hai mảnh, đó là cách rút gọn.' : '') });
    l = T.applySeq(l, ch.moves); });
  total += seg0.moves.length; lab = l;
  add({ id: 'cross-recap', title: 'Kiểm tra ' + (isX ? 'xcross' : 'cross') + ' từ dưới', moves: [], mask: maskFor(lab, xs), cam: 'below', say:
    'Nhìn từ dưới lên. Bốn cạnh trắng đã đủ, mỗi cạnh có màu bên cạnh khớp tâm: xanh lá, cam, xanh dương, đỏ.' + (isX ? ' Cặp góc-cạnh đầu tiên đã nằm sẵn trong ' + slotTxt(seg0.pair) + '.' : ' Bạn đã sẵn sàng sang ' + F2L + '.') });
  if (pairSegs.length) add({ id: 'f2l-think', title: 'Tư duy F2L', moves: [], mask: null, say:
    'Bốn nguyên tắc ' + F2L + '. Một, làm cặp dễ nhất trước, cặp ít nước và không phá cặp đã xong. Hai, luôn xoay lớp trên để đưa cặp ra phía trước thay vì xoay cả khối. Ba, nếu góc hoặc cạnh đang kẹt trong khe, gỡ nó lên tầng trên trước rồi ghép. Bốn, trong lúc tay làm cặp này, mắt tìm cặp kế tiếp, nên bạn không dừng.' });
  pairSegs.forEach((sg, idx) => {
    const pr = pairP[sg.pair], k = sg.pair, ord = (isX ? 2 : 1) + idx, wc = where(pr.corner, lab), we = where(pr.edge, lab), trk = [pr.corner, pr.edge];
    let a = [];
    if (idx === 0 && (theme === 'cf' || theme === 'all')) a.push('Chú ý, ' + CROSS + ' vừa xong là tìm cặp ngay, không dừng.');
    if (idx > 0) a.push('Nhìn trước: lúc tay còn làm cặp trước, mắt bạn đã tìm cặp này.');
    a.push('Cặp ' + ord + ': ' + cornN(pr.corner) + ' và ' + edgeN(pr.edge) + ', vào ' + slotTxt(k) + '.');
    if (sg.moves.length === 0) { a.push('Hai mảnh này đã ghép sẵn đúng chỗ. Đi tiếp.'); add({ id: 'f2l-' + idx, title: 'F2L cặp ' + ord + ' · có sẵn', moves: [], mask: maskFor(lab, trk), say: a.join(' ') }); return; }
    a.push('Góc đang ' + wc.txt + (wc.layer === 'bot' ? (wc.inHomeSlot ? ', đúng khe nhưng chưa đúng hướng' : ', trong khe khác') : '') + '. Cạnh đang ' + we.txt + '.');
    if (wc.layer === 'top' && we.layer === 'top') a.push('Cả hai ở tầng trên, ghép ở trên rồi cho xuống cùng nhau.');
    else a.push('Có mảnh đang nằm dưới hoặc tầng giữa, đưa nó lên tầng trên rồi ghép với mảnh kia.');
    if (BACKSLOT[k]) a.push('Khe này ở phía sau khối, nhìn hơi khó. Không cần xoay cả khối, các nước dưới đây đã tính sẵn.');
    add({ id: 'f2l-' + idx + 'a', title: 'F2L cặp ' + ord + ' · tìm cặp', moves: [], mask: maskFor(lab, trk), say: a.join(' ') });
    add({ id: 'f2l-' + idx + 'b', title: 'F2L cặp ' + ord + ' · ghép và cho vào khe', moves: sg.moves, mask: maskFor(lab, trk), say: 'Làm ' + movesEN(sg.moves) + '. ' + sg.moves.length + ' nước, một mạch.' });
    lab = T.applySeq(lab, sg.moves); total += sg.moves.length;
  });
  if (olls) { const c = olls.c, tp = c.tips || {}, fx = llFacts(lab);
    add({ id: 'oll-a', title: 'OLL · nhận nhanh', moves: [], mask: null, cam: 'top', say: 'Hai tầng dưới xong. Giờ làm cả mặt trên thành vàng. Nhận dạng trong ba bước. Một, đếm cạnh vàng trên mặt: ' + fx.edges + ' cạnh, hình ' + fx.shape + '. Hai, đếm góc vàng: ' + fx.corners + ' góc. Ba, hai con số này khoanh từ 57 dạng xuống còn vài dạng, nhìn thêm hướng các góc còn lại để chốt. Dạng này là ' + nameTxt(c) + '. ' + tipTxt(tp.nd) + (theme === 'fo' || theme === 'all' ? ' Chú ý, bạn nhận dạng ngay khi cặp cuối vừa vào khe.' : '') + ' Nếu công thức này khó, dùng cách hai bước: làm chữ thập vàng trước rồi xử lý góc, xem mục ' + OLL + ' hai bước trong tab Công thức.' });
    add({ id: 'oll-b', title: 'OLL · ' + c.n, moves: olls.moves, mask: null, cam: 'top', say: 'Làm ' + movesEN(olls.moves) + '. ' + (olls.pre.length ? 'Nước xoay lớp trên ở đầu để đặt đúng thế. ' : '') + 'Một nhịp, khi sắp xong nhìn trước xem ' + PLL + ' là dạng nào.' }); lab = T.applySeq(lab, olls.moves); total += olls.moves.length; }
  else add({ id: 'oll-skip', title: 'OLL · bỏ qua', moves: [], mask: null, cam: 'top', say: 'Mặt trên đã vàng sẵn nên bỏ qua ' + OLL + '. Rất hiếm gặp.' });
  if (plls) {
    if (!plls.a) add({ id: 'pll-b', title: 'Căn lớp trên', moves: plls.moves, mask: null, cam: 'top', say: 'Các mảnh đã đúng chỗ, chỉ lệch lớp trên. Xoay ' + movesEN(plls.moves) + ' là xong.' });
    else { const c = plls.c, tp = c.tips || {};
      const fx = llFacts(lab); const grp = latinWrap(fx.hl === 4 ? 'Góc đã đúng chỗ, chỉ còn cạnh: các dạng H, Ua, Ub, Z.' : fx.hl === 0 ? 'Không có đèn pha nghĩa là hai góc chéo đổi chỗ: các dạng E, Na, Nb, V, Y.' : 'Có một đèn pha: các dạng A, G, J, R, T, F. Đứng sao cho đèn pha ở bên trái rồi nhìn các cạnh.');
      add({ id: 'pll-a', title: 'PLL · nhận nhanh', moves: [], mask: null, cam: 'top', say: 'Cuối cùng đưa các mảnh vàng về đúng chỗ. Nhận dạng trong hai bước. Một, nhìn bốn mặt bên, đếm mặt có đèn pha, tức hai góc cạnh nhau cùng màu: ' + fx.hl + ' mặt. ' + grp + ' Hai, nhìn các cạnh để chốt. Dạng này là ' + nameTxt(c) + '. ' + tipTxt(tp.nd) + (theme === 'op' || theme === 'all' ? ' Chú ý, bạn đã đoán nhóm từ lúc đang làm ' + OLL + ' nên không phải dừng.' : '') + latinWrap(' Chưa thuộc công thức này, dùng hai bước: xếp góc bằng A hoặc Y, rồi xếp cạnh bằng U, H hoặc Z.') });
      add({ id: 'pll-b', title: 'PLL · ' + c.n, moves: plls.moves, mask: null, cam: 'top', say: 'Làm ' + movesEN(plls.moves) + '.' + (plls.pre.length ? ' Xoay lớp trên ở đầu để đặt đúng thế.' : '') + (plls.post.length ? ' Xoay lớp trên ở cuối để các mặt thẳng hàng.' : '') }); }
    lab = T.applySeq(lab, plls.moves); total += plls.moves.length; }
  else add({ id: 'pll-skip', title: 'PLL · bỏ qua', moves: [], mask: null, cam: 'top', say: 'Khối đã xong sau ' + OLL + ', không cần ' + PLL + '.' });
  add({ id: 'outro', title: 'Tổng kết', moves: [], mask: null, say: 'Xong. Tổng ' + total + ' nước, không xoay cả khối lần nào. Cách tập: chạy lại bài này thật chậm, chỉ chú ý nhìn trước cặp tiếp theo. Quen rồi thì tăng tốc, và cố không dừng giữa các phần.' });
  if (!T.isSolved(lab)) throw new Error('Lời giải không về đúng trạng thái giải');
  return { id: theme, title, scramble: sc, total, steps, focus: th[0], desc: strip(th[1]), facts };
}
module.exports = { buildLesson, THEME };
