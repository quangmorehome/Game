/* Câu đố cờ vây bàn 9×9. Đen đi. Đáp án tính từ luật, trường "dap" chỉ để kiểm thử. */
(function (g) {
  'use strict';
  var L = 'ABCDEFGHJ';
  function pt(s) { return (9 - +s.slice(1)) * 9 + L.indexOf(s[0]); }
  function name(p) { return L[p % 9] + (9 - (p / 9 | 0)); }
  var list = [
    { t: 'Ở cạnh bàn', kieu: 'bat', can: 1, den: 'D1 F1', trang: 'E1', de: 'Bắt quân Trắng ở cạnh bàn.', dap: ['E2'] },
    { t: 'Trong góc', kieu: 'bat', can: 1, den: 'B9', trang: 'A9', de: 'Quân ở góc chỉ có 2 khí, đã mất một.', dap: ['A8'] },
    { t: 'Một mũi tên hai đích', kieu: 'bat', can: 2, den: 'C5 D6 D4 E6 E4', trang: 'D5 E5', de: 'Bắt cả hai quân Trắng.', dap: ['F5'] },
    { t: 'Điểm chung', kieu: 'bat', can: 2, den: 'C5 D6 D4 G5 F6 F4', trang: 'D5 F5', de: 'Một nước bắt được cả hai quân Trắng ở hai bên.', dap: ['E5'] },
    { t: 'Chạy ra ngoài', kieu: 'cuu', quan: 'E5', den: 'E5', trang: 'D5 E6 F5', de: 'Quân Đen sắp bị bắt. Hãy cứu nó.', dap: ['E4'] },
    { t: 'Ra tay trước', kieu: 'bat', can: 1, den: 'C5 D6 D4', trang: 'B5 C6 D5', de: 'Cả hai bên đều có quân sắp chết. Đen được đi trước.', dap: ['E5'] },
    { t: 'Dọc theo mép', kieu: 'bat', can: 3, den: 'B4 B5 B6 A7', trang: 'A4 A5 A6', de: 'Ba quân Trắng nằm sát mép. Bắt cả đám.', dap: ['A3'] },
    { t: 'Đánh đôi', kieu: 'doi', den: 'C5 D6 G5 F6', trang: 'D5 F5', de: 'Đi một nước khiến cả hai quân Trắng cùng chỉ còn 1 khí.', dap: ['E5'] },
    { t: 'Đánh đôi lần nữa', kieu: 'doi', den: 'B3 C4 E4 F3', trang: 'C3 E3', de: 'Hai quân Trắng đứng cách nhau một đường. Dọa cả hai cùng lúc.', dap: ['D3'] },
    { t: 'Khối vuông', kieu: 'bat', can: 4, den: 'E6 F6 D5 D4 G5 G4 E3', trang: 'E5 F5 E4 F4', de: 'Bốn quân Trắng chỉ còn một khí. Tìm đúng chỗ.', dap: ['F3'] },
    { t: 'Trông như tự sát', kieu: 'bat', can: 2, den: 'J7 H8 G9', trang: 'J8 H9', de: 'Góc trên bên phải bị vây kín. Đen có vào được không?', dap: ['J9'] },
    { t: 'Hai đường sống', kieu: 'cuu', quan: 'E1', den: 'E1 D2', trang: 'D1 F1', de: 'Cứu quân Đen ở E1. Có hơn một cách.', dap: ['C1', 'E2'] },
    { t: 'Bắt để cứu', kieu: 'cuu', quan: 'A2', den: 'A2 C1 B3', trang: 'A3 B2 B1', de: 'Quân Đen ở A2 chỉ còn một khí. Chạy hay đánh trả?', dap: ['A4'] }
  ];
  function setup(GO, q) {
    var G = GO.newGame(9, 'cn');
    q.den.split(' ').forEach(function (s) { G.b[pt(s)] = 1; });
    q.trang.split(' ').forEach(function (s) { G.b[pt(s)] = 2; });
    G.seen = {};
    return G;
  }
  function liberties(GO, b, n, p) {
    var N = GO.nbs(n), seen = {}, lib = {}, stones = [p], h = 0; seen[p] = 1;
    while (h < stones.length) N[stones[h++]].forEach(function (x) { if (!b[x]) lib[x] = 1; else if (b[x] === b[p] && !seen[x]) { seen[x] = 1; stones.push(x); } });
    return { stones: stones, libs: Object.keys(lib).map(Number) };
  }
  /* nước p có giải được câu đố q không */
  function solves(GO, q, p) {
    var G = setup(GO, q), before = G.b.slice();
    if (GO.play(G, p)) return false;
    var cap = G.cap[1];
    if (q.kieu === 'bat') return cap >= q.can;
    if (q.kieu === 'cuu') return liberties(GO, G.b, 9, pt(q.quan)).libs.length >= 2;
    /* đánh đôi: ít nhất hai đám Trắng kề quân vừa đặt còn 1 khí, quân mình không bị bắt ngay */
    var atari = {};
    GO.nbs(9)[p].forEach(function (x) { if (G.b[x] === 2) { var gr = liberties(GO, G.b, 9, x); if (gr.libs.length === 1) atari[Math.min.apply(0, gr.stones)] = 1; } });
    return before[p] === 0 && Object.keys(atari).length >= 2 && liberties(GO, G.b, 9, p).libs.length >= 2;
  }
  function answers(GO, q) { var a = []; for (var p = 0; p < 81; p++) if (solves(GO, q, p)) a.push(p); return a; }
  var api = { list: list, setup: setup, liberties: liberties, solves: solves, answers: answers, pt: pt, name: name };
  if (typeof module !== 'undefined') module.exports = api; else g.GOPZ = api;
})(this);
