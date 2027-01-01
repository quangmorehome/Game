(function () {
  'use strict';
  var RX = window.RX, S = window.SPY, P = S.P;
  var VN = ['U', 'L', 'R', 'B'];
  function edgeName(p) { var f = P.pieces[p].map(function (i) { return P.st[i].face; }); return [0, 1, 2, 3].filter(function (v) { return f.indexOf(v) < 0; }).map(function (v) { return VN[v]; }).join(''); }
  function effectNote(algStr) { // mô tả các cạnh bị dịch chuyển bởi công thức, tính bằng mô hình
    var toks = RX.parseAlg(algStr), pos = {}, out = [];
    P.pieces.forEach(function (pc, p) { if (pc.length === 2) pos[p] = pc[0]; });
    var cur = {}; Object.keys(pos).forEach(function (p) { cur[p] = pos[p]; });
    toks.forEach(function (t) { var m = S.mv(t); Object.keys(cur).forEach(function (p) { cur[p] = m.perm[cur[p]]; }); });
    Object.keys(cur).forEach(function (p) { var q = P.st[cur[p]].piece; if (q !== +p) out.push(edgeName(+p) + ' → ' + edgeName(q)); });
    return out.join(', ');
  }
  function mk(name, alg, note) { return { name: name, alg: RX.parseAlg(alg), setup: true, focus: 'diff', note: note }; }
  window.PZ = {
    id: 'pyraminx', name: 'Pyraminx', S: S, P: P, mv: S.mv,
    colors: ['#f2c500', '#d92b3a', '#1f5fe0', '#1faa55'], colnames: ['Vàng', 'Đỏ', 'Xanh dương', 'Xanh lá'],
    view: { rx: 0.3, ry: -0.95, dist: 6.4 }, pad: ['U', 'L', 'R', 'B', 'u', 'l', 'r', 'b'], padSuffix: ['', "'"], keys: 'ULRB',
    hasSteps: true, algsTitle: 'Công thức Pyraminx',
    solveHelp: 'Tô màu 36 ô theo khối thật (chọn màu rồi <b>kéo ngón tay lướt qua các ô</b> trên 3D hoặc trên hình trải để tô nhanh), hoặc xáo trộn ngẫu nhiên. Cầm khối với đỉnh <b>U</b> hướng lên, mặt xanh lá quay về phía bạn; bốn màu là vàng (đáy), đỏ, xanh dương, xanh lá.',
    trainHelp: 'Xáo trộn rồi tự giải bằng các nút (chữ hoa: xoay hai lớp, chữ thường: chỉ xoay đỉnh). Phím <b>U L R B</b>, giữ Shift để xoay ngược.',
    cases: function (H) {
      var G = [];
      G.push({ g: 'Bước 1 · Đỉnh (chữ thường)', items: [
        mk('Xoay đỉnh U', "u", 'Chữ thường chỉ xoay riêng chóp nhỏ ở đỉnh. Bốn đỉnh độc lập nhau nên chỉ cần xoay cho khớp màu với tâm bên dưới.'),
        mk('Xoay đỉnh L ngược', "l'", 'Dấu phẩy trên: xoay ngược chiều kim đồng hồ.'),
        mk('Xoay đỉnh R', "r", 'Mỗi đỉnh chỉ có 3 vị trí, tối đa 1 nước để chỉnh.'),
        mk('Xoay đỉnh B ngược', "b'", 'Đỉnh sau.')
      ] });
      G.push({ g: 'Bước 2 · Tầng đầu quanh một đỉnh', items: [
        mk('Đưa cạnh vào: R U R\'', "R U R'", 'Ba nước: xoay lớp R, xoay U, rồi hoàn lại R. Dùng để đưa một cạnh vào cạnh của tâm U. Xem ô sáng: những mảnh thay đổi.'),
        mk('Đưa cạnh vào: L\' U\' L', "L' U' L", 'Phiên bản đối xứng, dùng khi cạnh ở bên trái.'),
        mk('Đưa cạnh vào: L U L\'', "L U L'", 'Cùng ý tưởng, chiều ngược lại.'),
        mk('Đưa cạnh vào: B U B\'', "B U B'", 'Dùng khi cạnh ở phía sau.')
      ] });
      var cyc = [["U L U' L'", 'Vòng ba cạnh (kiểu 1)'], ["U' L' U L", 'Vòng ba cạnh (kiểu 2)'], ["U R U' R'", 'Vòng ba cạnh phía R'], ["U B U' B'", 'Vòng ba cạnh phía B'], ["L R L' R'", 'Vòng ba cạnh đáy'], ["R B R' B'", 'Vòng ba cạnh đáy (kiểu 2)']];
      G.push({ g: 'Bước 3 · Hoán vị vòng ba cạnh (tầng cuối)', items: cyc.map(function (c) { return mk(c[1] + ': ' + c[0], c[0], 'Chu trình cạnh (tính theo mô hình): ' + effectNote(c[0]) + '. Bốn nước, giữ nguyên các mảnh còn lại ở cùng loại; có thể kèm đổi hướng cạnh, hãy lặp lại hoặc dùng công thức đối xứng nếu cần.'); }) });
      var fl = [["U L R L' R' U'", 'Hoán vị kèm lật (kiểu 1)'], ["U L R' L' R U'", 'Hoán vị kèm lật (kiểu 2)'], ["L U R U' R' L'", 'Hoán vị kèm lật (kiểu 3)'], ["R B' U' B U R'", 'Hoán vị kèm lật (kiểu 4)']];
      G.push({ g: 'Bước 4 · Cạnh bị lật', items: fl.map(function (c) { var a = c[0]; return mk(c[1] + ': ' + a, a, 'Sáu nước, chỉ tác động lên ba cạnh. Chu trình: ' + effectNote(a) + '. Dùng khi các cạnh đã đúng chỗ nhưng bị lật hướng.'); }) });
      return G;
    },
    intro: function (H) {
      var d = H.demoBtn;
      return '<div class="box stack"><h2>Pyraminx (tứ diện)</h2>' +
        '<p>Pyraminx là khối <b>bốn mặt tam giác</b>, mỗi mặt 9 ô (tổng 36 ô). Có <b>4 đỉnh</b> (chóp nhỏ), <b>4 tâm trục</b> (nằm dưới đỉnh), và <b>6 cạnh</b>. Có 933.120 trạng thái; bỏ qua đỉnh còn 11.520 trạng thái nên luôn giải được trong tối đa <b>11 nước</b>, và tối đa <b>15 nước</b> kể cả đỉnh.</p>' +
        '<p>Các tâm trục không đổi chỗ, chúng quyết định màu của mỗi mặt: <b>vàng</b> (đáy), <b>đỏ</b>, <b>xanh dương</b>, <b>xanh lá</b>. Chỉ có cạnh là thật sự bị xáo trộn.</p></div>' +
        '<div class="box stack"><h2>Ký hiệu</h2><div class="tw"><table><thead><tr><th>Ký hiệu</th><th>Ý nghĩa</th><th>Xem</th></tr></thead><tbody>' +
        '<tr><td><b>U, L, R, B</b></td><td>Bốn đỉnh: Trên, Trái, Phải, Sau. Chữ hoa: xoay <b>hai lớp</b> quanh đỉnh đó 120° theo chiều kim đồng hồ khi nhìn thẳng vào đỉnh.</td><td>' + d('U', 'U') + d('L', 'L') + d('R', 'R') + d('B', 'B') + '</td></tr>' +
        '<tr><td><b>u, l, r, b</b></td><td>Chữ thường: chỉ xoay riêng chóp ở đỉnh đó.</td><td>' + d('u', 'u') + d('l', 'l') + d('r', 'r') + d('b', 'b') + '</td></tr>' +
        '<tr><td><b>U\'</b></td><td>Dấu phẩy trên: xoay ngược chiều kim đồng hồ.</td><td>' + d("U'", "U'") + d("u'", "u'") + '</td></tr>' +
        '</tbody></table></div><p class="muted small">Nhấn nút để xem nước đi chạy ngay trên khối bên trái. Không có nước 180° vì mỗi lần xoay là 120°.</p></div>' +
        '<div class="box stack"><h2>Cách giải cho người mới</h2><ol>' +
        '<li><b>Đỉnh:</b> xoay bốn chóp (chữ thường) cho cùng màu với tâm bên dưới. Thao tác này không ảnh hưởng gì đến phần còn lại.</li>' +
        '<li><b>Tầng đầu:</b> chọn một tâm (ví dụ U) rồi ghép ba cạnh quanh nó cho khớp màu. Thường làm bằng mắt, dùng các công thức ba nước ở tab Công thức.</li>' +
        '<li><b>Tầng cuối:</b> còn ba cạnh ở đáy. Dùng công thức hoán vị vòng ba cạnh (4 nước) cho đúng chỗ, và công thức lật cạnh (6 nước) cho đúng hướng.</li>' +
        '<li>Chỉnh lại các đỉnh nếu cần, vì khi xoay hai lớp thì đỉnh cũng xoay theo.</li></ol>' +
        '<p>Tab <b>Giải</b> tính lời giải ngắn nhất cho khối bạn nhập và chạy từng bước.</p></div>' +
        '<div class="box stack"><h2>Lộ trình luyện</h2><div class="tw"><table><thead><tr><th>Giai đoạn</th><th>Việc cần làm</th><th>Mục tiêu</th></tr></thead><tbody>' +
        '<tr><td>Ngày 1</td><td>Học ký hiệu, giải bằng mắt</td><td>Dưới 3 phút</td></tr>' +
        '<tr><td>Ngày 2–3</td><td>Học công thức hoán vị vòng ba cạnh và lật cạnh</td><td>Dưới 90 giây</td></tr>' +
        '<tr><td>Tuần 2</td><td>Nhìn trước các cạnh, giải tầng đầu trong lúc quan sát</td><td>Dưới 30 giây</td></tr>' +
        '<tr><td>Sau đó</td><td>Phương pháp L4E, Keyhole, Oka</td><td>Dưới 10 giây</td></tr>' +
        '</tbody></table></div></div>';
    }
  };
})();
