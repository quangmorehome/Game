(function () {
  'use strict';
  var RX = window.RX, TP = window.TwoPhase, C3 = window.Cube3;
  var id = (new URLSearchParams(location.search).get('p') || 'mirror').replace(/[^a-z0-9]/g, '');
  var VAR = {
    '3x3': { name: '3×3', off: null, mirror: false, std: true },
    mirror: { name: 'Mirror', off: { x: [-0.45, 0.45], y: [-0.45, 0.45], z: [-0.45, 0.45] }, mirror: true },
    axis: { name: 'Axis', off: { x: [-0.22, 0.22], y: [-0.22, 0.22], z: [-0.22, 0.22] }, mirror: false }
  }[id] || { name: 'Mirror', off: { x: [-0.45, 0.45], y: [-0.45, 0.45], z: [-0.45, 0.45] }, mirror: true };
  var spec = RX.nxnSpec(3, VAR.off), P = RX.build(spec), c3 = C3.make(P);
  function mv(t) { return RX.nxnMove(P, t); }
  function run(st, toks) { toks.forEach(function (t) { st = RX.apply(st, mv(t)); }); return st; }
  function same(a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
  RX.sameState = same;
  function parity(p) { var s = 0, i, j; for (i = 0; i < p.length; i++) for (j = i + 1; j < p.length; j++) if (p[i] > p[j]) s++; return s & 1; }
  function validate(st) {
    var cnt = [0, 0, 0, 0, 0, 0], q;
    for (q = 0; q < P.n; q++) { if (st[q] > 5) return 'Còn ô chưa tô màu.'; cnt[st[q]]++; }
    for (q = 0; q < 6; q++) if (cnt[q] !== 9) return 'Mỗi màu phải có đúng 9 ô.';
    var cu = c3.toCubies(st); if (!cu) return 'Có mảnh với bộ màu không tồn tại trên khối thật, hãy kiểm tra lại màu.';
    var s = 0; cu.co.forEach(function (x) { s += x; }); if (s % 3) return 'Một góc bị xoắn: không thể có trên khối thật.';
    s = 0; cu.eo.forEach(function (x) { s += x; }); if (s % 2) return 'Một cạnh bị lật: không thể có trên khối thật.';
    if (parity(cu.cp) !== parity(cu.ep)) return 'Hai mảnh bị đổi chỗ: không thể có trên khối thật.';
    return null;
  }
  function solveOptimal(st) {
    TP.build(); var cu = c3.toCubies(st); if (!cu) return null; var sol = TP.solveState(cu, 25, 800); if (!sol) return null;
    var toks = sol.map(function (m) { return TP.moveStr(m); }); return same(run(st, toks), P.solved) ? toks : null;
  }
  function solveSteps(st) { var o = solveOptimal(st); if (!o) return null; return { solved: true, steps: [{ title: 'Lời giải (' + o.length + ' nước, thuật toán hai pha)', toks: o }] }; }
  var F = 'UDLRFB';
  function scramble() { var out = [], last = -1; while (out.length < 20) { var f = Math.floor(Math.random() * 6); if (f === last || (last >= 0 && (f >> 1) === (last >> 1) && 0)) continue; last = f; out.push(F[f] + ['', "'", '2'][Math.floor(Math.random() * 3)]); } return out; }
  function mk(name, alg, note, focus) { return { name: name, alg: RX.parseAlg(alg), setup: true, focus: focus || 'diff', note: note }; }
  var S = { P: P, validate: validate, solveOptimal: solveOptimal, solveSteps: solveSteps, target: function () { return P.solved; }, scramble: scramble };
  window.PZ = {
    id: id, name: VAR.name, S: S, P: P, mv: mv, colors: RX.CUBE_COLORS, colnames: ['Vàng', 'Trắng', 'Xanh lá', 'Xanh dương', 'Cam', 'Đỏ'],
    view: { rx: 0.5, ry: -0.75, dist: 8.2 }, pad: ['U', 'D', 'L', 'R', 'F', 'B'], padSuffix: ["'", '2'], keys: 'UDLRFB', hasSteps: true, optLabel: 'Lời giải (thường 20 nước, chưa chắc ngắn nhất)', mirror: VAR.mirror, algsTitle: 'Công thức ' + VAR.name + ' (như 3×3)',
    solveHelp: 'Tô màu 54 ô theo khối thật (chọn màu rồi <b>kéo ngón tay lướt qua các ô</b> trên 3D hoặc trên hình trải để tô nhanh), hoặc xáo trộn ngẫu nhiên. Mốc: tâm trắng ở dưới, xanh lá ở trước, vàng ở trên. Lời giải tính bằng thuật toán hai pha nên thường chỉ khoảng 20 nước.',
    trainHelp: 'Xáo trộn rồi tự giải bằng các nút hoặc phím <b>U D L R F B</b> (giữ Shift để xoay ngược).',
    cases: function (H) {
      return [
        { g: 'Cơ bản', items: [mk('Sexy move: R U R\' U\'', "R U R' U'", 'Nước ghép cơ bản nhất, lặp 6 lần thì về nguyên.'), mk('Đưa cạnh vào bên phải: U R U\' R\' U\' F\' U F', "U R U' R' U' F' U F", 'Đưa cạnh tầng giữa từ tầng trên vào khe bên phải.'), mk('Đưa cạnh vào bên trái: U\' L\' U L U F U\' F\'', "U' L' U L U F U' F'", 'Đối xứng gương của công thức bên phải.')] },
        { g: 'Mặt trên', items: [mk('Chữ thập vàng: F R U R\' U\' F\'', "F R U R' U' F'", 'Dùng khi tầng trên có hình chữ L, chữ I hoặc dấu chấm.', 'top'), mk('Sune: R U R\' U R U2 R\'', "R U R' U R U2 R'", 'Quay các góc tầng trên để cả mặt vàng cùng màu.', 'top'), mk('Anti-Sune: R U2 R\' U\' R U\' R\'', "R U2 R' U' R U' R'", 'Chiều ngược của Sune.', 'top')] },
        { g: 'Hoán vị tầng trên', items: [mk('T-perm: đổi hai góc và hai cạnh', "R U R' U' R' F R2 U' R' U' R U R' F'", 'Đổi hai góc kề nhau và hai cạnh bên phải.', 'top'), mk('Ua-perm: ba cạnh xoay vòng', "R U' R U R U R U' R' U' R2", 'Ba cạnh trên xoay vòng.', 'top'), mk('Y-perm: đổi hai góc chéo', "F R U' R' U' R U R' F' R U R' U' R' F R F'", 'Đổi hai góc chéo và hai cạnh.', 'top')] }
      ];
    },
    intro: function (H) {
      var d = H.demoBtn;
      var m = VAR.std ? '<p>Đây là Rubik 3×3 chuẩn. Ở đây có phần <b>Giải khối</b>: tô màu khối thật của bạn (kéo ngón tay qua nhiều ô để quét màu nhanh) rồi máy giải từng bước. Muốn học đầy đủ CFOP, thư viện F2L, OLL, PLL và nghe thầy giảng, mở <a href="../">trang 3×3 đầy đủ</a>.</p>' : VAR.mirror ? '<p>Mirror (Mirror Blocks) có cấu trúc hoán vị <b>giống hệt Rubik 3×3</b>: cùng 8 góc, 12 cạnh, 6 tâm, cùng các nước xoay mặt. Khác biệt là các mảnh có <b>kích cỡ khác nhau</b> và toàn bộ khối chỉ một màu bạc, nên bạn nhận biết mảnh bằng hình dạng thay vì màu. Trang này chỉ mô phỏng gần đúng: các mảnh đều phẳng, chỉ khác kích cỡ (tâm lớn, góc nhỏ) vì mô hình không dựng được độ cao khác nhau như đồ thật, bật/tắt <b>Chế độ gương</b> ở góc trái khung 3D để chuyển giữa một màu bạc và các màu thường.</p>' : '<p>Trang này mô phỏng kiểu <b>Axis</b> bằng khối 3×3 có lớp giữa mỏng, lớp ngoài dày. Lưu ý: đây không phải cơ chế thật của đồ chơi Axis cube mà là mô phỏng hình dạng; cấu trúc hoán vị và các nước xoay giống Rubik 3×3, nên mọi công thức 3×3 đều dùng được.</p>';
      return '<div class="box stack"><h2>' + VAR.name + (VAR.std ? '' : ' (kiểu 3×3 biến dạng)') + '</h2>' + m + '<p class="small muted">Có 43 tỷ tỷ trạng thái như 3×3 và luôn giải được trong tối đa 20 nước.</p></div>' +
        '<div class="box stack"><h2>Ký hiệu</h2><div class="tw"><table><thead><tr><th>Ký hiệu</th><th>Ý nghĩa</th><th>Xem</th></tr></thead><tbody>' +
        '<tr><td><b>R, L, U, D, F, B</b></td><td>Xoay mặt Phải, Trái, Trên, Dưới, Trước, Sau 90° theo chiều kim đồng hồ khi nhìn thẳng vào mặt đó.</td><td>' + d('R', 'R') + d('U', 'U') + d('F', 'F') + '</td></tr>' +
        '<tr><td><b>R\'</b></td><td>Dấu phẩy: ngược chiều kim đồng hồ.</td><td>' + d("R'", "R'") + '</td></tr>' +
        '<tr><td><b>R2</b></td><td>Xoay nửa vòng.</td><td>' + d('R2', 'R2') + '</td></tr></tbody></table></div>' +
        '<p class="muted small">Muốn học chi tiết từng bước (xếp từng lớp, CFOP...) hãy xem trang Rubik 3×3 đầy đủ ở nút "← Rubik 3×3".</p></div>';
    }
  };
})();
