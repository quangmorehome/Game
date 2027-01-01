(function () {
  'use strict';
  var RX = window.RX, S = window.SSK, P = S.P, FL = ['U', 'D', 'F', 'B', 'R', 'L'];
  function pname(p) { return P.pieces[p].map(function (i) { return FL[P.st[i].face]; }).sort(function (a, b) { return 'UDFBRL'.indexOf(a) - 'UDFBRL'.indexOf(b); }).join(''); }
  function effect(algStr) {
    var toks = RX.parseAlg(algStr), cyc = [];
    P.pieces.forEach(function (pc, p) { var pos = pc[0]; toks.forEach(function (t) { pos = S.mv(t).perm[pos]; }); var q = P.st[pos].piece; if (q !== p) cyc.push(pname(p) + ' → ' + pname(q)); });
    return cyc.join(', ');
  }
  function mk(name, alg, note) { return { name: name, alg: RX.parseAlg(alg), setup: true, focus: 'diff', note: note }; }
  function conj(a, m) { return m + ' ' + a + ' ' + RX.invertTok(m); }
  window.PZ = {
    id: 'skewb', name: 'Skewb', S: S, P: P, mv: S.mv, colors: RX.CUBE_COLORS, colnames: ['Vàng', 'Trắng', 'Xanh lá', 'Xanh dương', 'Cam', 'Đỏ'],
    view: { rx: 0.5, ry: -0.75, dist: 6.6 }, pad: ['U', 'R', 'L', 'B'], padSuffix: ['', "'"], keys: 'URLB',
    hasSteps: true, algsTitle: 'Công thức Skewb',
    solveHelp: 'Tô màu 30 ô theo khối thật (chọn màu rồi <b>kéo ngón tay lướt qua các ô</b> trên 3D hoặc trên hình trải để tô nhanh), hoặc xáo trộn ngẫu nhiên. Cầm khối sao cho góc <b>dưới-trái-sau</b> (DBL) hướng về phía sau-dưới-trái và <b>không xoay góc này</b>: màu ba ô của nó phải là trắng, xanh dương, đỏ (mốc đứng yên).',
    trainHelp: 'Xáo trộn rồi tự giải bằng các nút <b>U R L B</b> (phím U R L B, giữ Shift để xoay ngược). Mỗi nút xoay nửa khối quanh một góc, 120°.',
    cases: function (H) {
      var base = [["U R U' B' L R L' R'", 'Hoán vị vòng ba tâm'], ["U R U L' U' B' U' L", 'Đổi chỗ bốn tâm (hai cặp)'], ["U R U' B R' B' R B'", 'Xoay bốn góc']];
      var G = [{ g: 'Nước cơ bản', items: [
        mk('U: xoay nửa khối quanh góc URF', 'U', 'Nửa khối chứa góc trên-phải-trước (URF) xoay 120° theo chiều kim đồng hồ khi nhìn vào góc đó. Skewb chỉ có 3.149.280 trạng thái, tối đa 11 nước.'),
        mk('R: quanh góc DRF', 'R', 'Góc dưới-phải-trước (DRF).'),
        mk('L: quanh góc ULF', 'L', 'Góc trên-trái-trước (ULF).'),
        mk('B: quanh góc URB', 'B', 'Góc trên-phải-sau (URB). Góc dưới-trái-sau (DBL) không bao giờ bị xoay.')
      ] }];
      base.forEach(function (b, bi) {
        var items = [];
        items.push(mk(b[1] + ' (gốc): ' + b[0], b[0], 'Chỉ đổi: ' + effect(b[0]) + '. Các mảnh khác trở lại đúng chỗ.'));
        var inv = RX.invertAlg(b[0]); items.push(mk(b[1] + ' (chiều ngược): ' + inv, inv, 'Chỉ đổi: ' + effect(inv) + '.'));
        ['U', 'R', 'L', 'B'].forEach(function (m) { var a = conj(b[0], m); items.push(mk(b[1] + ' (biến thể ' + m + '): ' + a, a, 'Cùng loại, ở chỗ khác: ' + effect(a) + '. Mẹo: xoay một nước (' + m + ') để đưa mảnh cần sửa vào vị trí, chạy công thức, rồi xoay ngược lại.')); });
        G.push({ g: 'Công thức ' + (bi + 1) + ' · ' + b[1], items: items });
      });
      return G;
    },
    intro: function (H) {
      var d = H.demoBtn;
      return '<div class="box stack"><h2>Skewb</h2>' +
        '<p>Skewb là khối lập phương với <b>bốn trục chéo</b> đi qua các góc. Mỗi nước xoay một nửa khối 120° quanh một góc. Có <b>8 góc</b> và <b>6 tâm</b> (hình thoi); các tâm cũng bị di chuyển nên không có màu cố định. Có 3.149.280 trạng thái và luôn giải được trong tối đa <b>11 nước</b>.</p>' +
        '<p>Mốc đứng yên: góc <b>dưới-trái-sau (DBL)</b> (màu trắng, xanh dương, đỏ). Bốn nước dưới đây không bao giờ xoay góc này, nên màu các mặt xác định được từ nó.</p></div>' +
        '<div class="box stack"><h2>Ký hiệu</h2><div class="tw"><table><thead><tr><th>Ký hiệu</th><th>Ý nghĩa</th><th>Xem</th></tr></thead><tbody>' +
        '<tr><td><b>U</b></td><td>Quanh góc trên-phải-trước (URF), 120° theo chiều kim đồng hồ khi nhìn vào góc.</td><td>' + d('U', 'U') + d("U'", "U'") + '</td></tr>' +
        '<tr><td><b>R</b></td><td>Quanh góc dưới-phải-trước (DRF).</td><td>' + d('R', 'R') + d("R'", "R'") + '</td></tr>' +
        '<tr><td><b>L</b></td><td>Quanh góc trên-trái-trước (ULF).</td><td>' + d('L', 'L') + d("L'", "L'") + '</td></tr>' +
        '<tr><td><b>B</b></td><td>Quanh góc trên-phải-sau (URB).</td><td>' + d('B', 'B') + d("B'", "B'") + '</td></tr>' +
        '</tbody></table></div><p class="muted small">Dấu phẩy trên là xoay ngược chiều. Không có nước 180°.</p></div>' +
        '<div class="box stack"><h2>Cách giải cho người mới</h2><ol>' +
        '<li><b>Làm một mặt:</b> chọn một mặt rồi tự ghép bốn góc và tâm của nó. Dùng các nước đơn và cặp nước đảo ngược nhau (ví dụ U rồi U\') để không phá phần đã làm.</li>' +
        '<li><b>Hoàn thiện mặt đối diện:</b> dùng ba công thức ở tab Công thức: vòng ba tâm, đổi hai cặp tâm, xoay bốn góc. Chúng chỉ đổi đúng các mảnh được ghi chú, mọi thứ khác trở về nguyên.</li>' +
        '<li>Khi còn lệch, dùng biến thể (xoay một nước trước, chạy công thức, xoay ngược lại) để đưa đúng mảnh vào vị trí.</li></ol>' +
        '<p>Tab <b>Giải</b> tính lời giải ngắn nhất cho khối bạn nhập và chạy từng bước.</p></div>';
    }
  };
})();
