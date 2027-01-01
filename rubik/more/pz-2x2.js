(function () {
  'use strict';
  var RX = window.RX, S = window.S22, P = S.P;
  function sexy(n) { var a = []; for (var i = 0; i < n; i++) a = a.concat(['R', 'U', "R'", "U'"]); return a; }
  window.PZ = {
    id: '2x2', name: '2×2', S: S, P: P, mv: function (t) { return RX.nxnMove(P, t); },
    colors: RX.CUBE_COLORS, colnames: ['Vàng', 'Trắng', 'Xanh lá', 'Xanh dương', 'Cam', 'Đỏ'],
    view: { rx: 0.5, ry: -0.75, dist: 6.6 }, pad: ['U', 'D', 'L', 'R', 'F', 'B'], padSuffix: ['', "'", '2'], keys: 'UDLRFB',
    hasSteps: true, solveHelp: 'Tô màu 24 ô theo khối thật (chọn màu rồi <b>kéo ngón tay lướt qua các ô</b> trên 3D hoặc trên hình trải để tô nhanh), hoặc xáo trộn ngẫu nhiên. Mốc đứng yên là góc <b>dưới-trái-sau</b>; xoay khối trong tay cho giống hình.', trainHelp: 'Xáo trộn rồi tự giải bằng các nút, phím <b>U D L R F B</b> (giữ Shift để xoay ngược). Khối ở bên trái.', algsTitle: 'Công thức 2×2',
    cases: function (H) {
      var esc = H.esc, demoBtn = H.demoBtn;
  function sexy(n) { var a = []; for (var i = 0; i < n; i++) a = a.concat(["R", "U", "R'", "U'"]); return a; }
  var CASES = [
    { g: 'Bước 1 · Tầng đáy', items: [
      { name: 'Trắng hướng sang phải', alg: sexy(1), setup: true, note: 'Góc trắng nằm ngay trên khe, mặt trắng quay sang phải. Lặp (R U R\' U\') cho tới khi góc vào đúng chỗ — ở ví dụ này chỉ cần 1 lần.', focus: 'diff' },
      { name: 'Trắng hướng lên trên', alg: sexy(3), setup: true, note: 'Mặt trắng ở trên cùng. Lặp (R U R\' U\') 3 lần.', focus: 'diff' },
      { name: 'Trắng hướng ra trước', alg: sexy(5), setup: true, note: 'Mặt trắng quay ra trước. Lặp (R U R\' U\') 5 lần.', focus: 'diff' },
      { name: 'Kiểm chứng: lặp 6 lần thì khối về nguyên', alg: sexy(6), setup: false, note: '(R U R\' U\') lặp 6 lần đưa khối về đúng như lúc đầu, nên mọi trường hợp đều xong trong tối đa 5 lần.', focus: 'diff' }
    ] },
    { g: 'Bước 2 · Mặt trên cùng màu', items: [
      { name: 'Sune (1 góc đúng)', alg: RX.parseAlg(S.OLLS[0][0]), setup: true, focus: 'top', note: 'Một góc đã có mặt vàng ở trên. Đặt góc đó ở dưới-trái trước (nhìn từ trên), rồi chạy công thức.' },
      { name: 'Anti-Sune (1 góc đúng)', alg: RX.parseAlg(S.OLLS[1][0]), setup: true, focus: 'top', note: 'Giống Sune nhưng các màu vàng ở các góc kia xoay ngược chiều.' },
      { name: 'Hai góc kề đúng (kiểu 1)', alg: RX.parseAlg(S.OLLS[2][0]), setup: true, focus: 'top', note: 'Hai góc vàng kề nhau ở mặt trên. Để hai góc vàng nằm phía sau rồi chạy.' },
      { name: 'Hai góc kề đúng (kiểu 2)', alg: RX.parseAlg(S.OLLS[3][0]), setup: true, focus: 'top', note: 'Kiểu đối xứng gương của kiểu 1.' },
      { name: 'Hai góc đúng nằm chéo', alg: RX.parseAlg(S.OLLS[4][0]), setup: true, focus: 'top', note: 'Hai góc vàng nằm chéo nhau.' },
      { name: 'Pi (không góc nào đúng)', alg: RX.parseAlg(S.OLLS[5][0]), setup: true, focus: 'top', note: 'Không góc nào vàng ở trên; hai góc kề cùng quay vàng ra một phía.' },
      { name: 'H (không góc nào đúng)', alg: RX.parseAlg(S.OLLS[6][0]), setup: true, focus: 'top', note: 'Không góc nào vàng ở trên; vàng quay sang hai phía đối nhau.' }
    ] },
    { g: 'Bước 3 · Hoán vị tầng trên', items: [
      { name: 'Đèn pha: hai góc kề cùng màu bên', alg: RX.parseAlg(S.PBLS[0][0]), setup: true, focus: 'top', note: 'Hai góc kề nhau bị đổi chỗ. Để hai góc đúng (đèn pha) ở phía sau rồi chạy; xong xoay U cho khớp tầng dưới.' },
      { name: 'Không có đèn pha: hai góc chéo đổi chỗ', alg: RX.parseAlg(S.PBLS[1][0]), setup: true, focus: 'top', note: 'Hai góc nằm chéo nhau bị đổi chỗ. Chạy một lần, rồi xoay U cho khớp.' },
      { name: 'Một góc đúng, ba góc xoay vòng (chiều 1)', alg: RX.parseAlg(S.PBLS[2][0]), setup: true, focus: 'top', note: 'Có đúng một góc ở đúng chỗ — để nó ở phía sau-phải rồi chạy. Nếu ba góc kia đi sai chiều, dùng chiều 2.' },
      { name: 'Một góc đúng, ba góc xoay vòng (chiều 2)', alg: RX.parseAlg(S.PBLS[3][0]), setup: true, focus: 'top', note: 'Chiều ngược lại của công thức trước.' }
    ] }
  ];
      return CASES;
    },
    intro: function (H) {
      var esc = H.esc, demoBtn = H.demoBtn;
    return (
      '<div class="box stack"><h2>Rubik 2×2 (Pocket Cube)</h2>' +
      '<p>2×2 chỉ có <b>8 mảnh góc</b>, 24 ô màu và không có cạnh hay tâm. Có 3.674.160 trạng thái, và luôn giải được trong tối đa <b>11 nước</b> (tính nửa vòng là một nước).</p>' +
      '<p>Vì không có tâm cố định nên màu của mỗi mặt do chính các góc quyết định. Mẹo: coi <b>góc dưới-trái-sau</b> là mốc đứng yên rồi chỉ xoay ba mặt <b>R, U, F</b>. Khi đó khối không bị trôi và công thức nào cũng dùng được.</p>' +
      '<p class="note">Quy ước màu trên trang này: trên vàng, đáy trắng, trước xanh lá, sau xanh dương, phải cam, trái đỏ (giống phần 3×3).</p></div>' +
      '<div class="box stack"><h2>Ký hiệu nước xoay</h2><div class="tw"><table><thead><tr><th>Ký hiệu</th><th>Ý nghĩa</th><th>Xem</th></tr></thead><tbody>' +
      '<tr><td><b>R, L, U, D, F, B</b></td><td>Xoay mặt Phải, Trái, Trên, Dưới, Trước, Sau 90° theo chiều kim đồng hồ khi nhìn thẳng vào mặt đó.</td><td>' + demoBtn('R', 'R') + demoBtn('U', 'U') + demoBtn('F', 'F') + demoBtn('L', 'L') + demoBtn('D', 'D') + demoBtn('B', 'B') + '</td></tr>' +
      '<tr><td><b>R\'</b></td><td>Dấu phẩy trên: xoay ngược chiều kim đồng hồ.</td><td>' + demoBtn("R'", "R'") + demoBtn("U'", "U'") + '</td></tr>' +
      '<tr><td><b>R2</b></td><td>Số 2: xoay nửa vòng (180°), không phân biệt chiều.</td><td>' + demoBtn('R2', 'R2') + demoBtn('U2', 'U2') + '</td></tr>' +
      '<tr><td><b>x, y, z</b></td><td>Xoay cả khối theo hướng R, U, F (đổi cách cầm, không đổi trạng thái khối).</td><td>' + demoBtn('x', 'x') + demoBtn('y', 'y') + demoBtn('z', 'z') + '</td></tr>' +
      '</tbody></table></div><p class="muted small">Nhấn nút để xem nước đi chạy ngay trên khối bên trái.</p></div>' +
      '<div class="box stack"><h2>Cách giải cho người mới (3 bước)</h2><ol>' +
      '<li><b>Tầng đáy:</b> ghép đủ 4 góc có mặt trắng ở dưới, các màu bên cạnh khớp nhau. Công thức chính: <code>R U R\' U\'</code> lặp lại. ' + demoBtn('Xem 1 lần', "R U R' U'") + demoBtn('Lặp 3 lần', sexy(3).join(' ')) + '</li>' +
      '<li><b>Mặt trên cùng màu:</b> dùng Sune, Anti-Sune và vài công thức khác để cả 4 góc tầng trên quay vàng lên. ' + demoBtn('Sune', S.OLLS[0][0], { focus: 'top' }) + '</li>' +
      '<li><b>Hoán vị tầng trên:</b> tìm "đèn pha" (hai góc kề nhau cùng màu bên). Có đèn pha thì để nó ở phía sau; hoán đổi kề hoặc xoay vòng ba góc tuỳ trường hợp, không có thì dùng công thức đường chéo. ' + demoBtn('Hoán đổi kề', S.PBLS[0][0], { focus: 'top' }) + demoBtn('Xoay vòng ba góc', S.PBLS[2][0], { focus: 'top' }) + '</li></ol>' +
      '<p>Sau đó xoay tầng trên (U) cho khớp màu là xong. Học công thức ở tab <b>Công thức</b>, thử giải khối của bạn ở tab <b>Giải</b>.</p></div>' +
      '<div class="box stack"><h2>Lộ trình luyện (khoảng 2 tuần)</h2><div class="tw"><table><thead><tr><th>Giai đoạn</th><th>Việc cần làm</th><th>Mục tiêu</th></tr></thead><tbody>' +
      '<tr><td>Ngày 1–2</td><td>Học ký hiệu, tự làm tầng đáy không công thức</td><td>Dưới 3 phút</td></tr>' +
      '<tr><td>Ngày 3–5</td><td>Học Sune/Anti-Sune và hai công thức hoán vị</td><td>Dưới 90 giây</td></tr>' +
      '<tr><td>Tuần 2</td><td>Học đủ 7 trường hợp mặt trên, nhận dạng nhanh, xoay U trước khi chạy</td><td>Dưới 45 giây</td></tr>' +
      '<tr><td>Sau đó</td><td>Giải hai tầng liền (Ortega), rồi CLL một bước</td><td>Dưới 15 giây, rồi dưới 8 giây</td></tr>' +
      '</tbody></table></div></div>' +
      '<div class="box stack"><h2>So sánh các phương pháp</h2><div class="tw"><table><thead><tr><th>Phương pháp</th><th>Ý chính</th><th>Cần học</th></tr></thead><tbody>' +
      '<tr><td>Từng lớp (người mới)</td><td>Tầng đáy, rồi mặt trên, rồi hoán vị</td><td>khoảng 9 công thức</td></tr>' +
      '<tr><td>Ortega</td><td>Làm một mặt (không cần ghép màu bên), rồi OLL, rồi PBL</td><td>khoảng 12 công thức</td></tr>' +
      '<tr><td>CLL</td><td>Làm tầng đáy rồi xong tầng trên bằng đúng một công thức</td><td>42 trường hợp</td></tr>' +
      '<tr><td>EG</td><td>Giải một mặt cùng lúc thấy trước các góc còn lại</td><td>hàng trăm trường hợp</td></tr>' +
      '</tbody></table></div></div>'
    );

    }
  };
})();