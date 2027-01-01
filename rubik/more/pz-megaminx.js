(function () {
  'use strict';
  var RX = window.RX, S = window.SMG, P = S.P, NM = S.NAMES;
  var CN = ['Trắng', 'Đỏ', 'Xanh dương', 'Vàng', 'Tím', 'Xanh lá', 'Xám', 'Cam', 'Hồng', 'Xanh chanh', 'Be', 'Ngọc'];
  // Megaminx: F2 và F2' là hai nước khác nhau (±144°)
  RX.invertTok = function (t) { var m = /^(.*?)(2'|2|')?$/.exec(t); return m[2] === "'" ? m[1] : m[2] === '2' ? m[1] + "2'" : m[2] === "2'" ? m[1] + '2' : m[1] + "'"; };
  RX.invertAlg = function (a) { return RX.parseAlg(a).reverse().map(RX.invertTok).join(' '); };
  function pname(p) { var pc = P.pieces[p]; return pc.map(function (i) { return CN[P.st[i].face]; }).join('-'); }
  function effect(algStr) {
    var toks = RX.parseAlg(algStr), cyc = [];
    P.pieces.forEach(function (pc, p) { if (pc.length === 1) return; var pos = pc[0]; toks.forEach(function (t) { pos = S.mv(t).perm[pos]; }); var q = P.st[pos].piece; if (q !== p) cyc.push(pname(p) + ' → ' + pname(q)); });
    return cyc.join('; ');
  }
  function rep(a, n) { var o = []; for (var i = 0; i < n; i++) o = o.concat(a); return o; }
  function mk(name, algToks, note) { return { name: name, alg: algToks, setup: true, focus: 'diff', note: note }; }
  function conj(toks, m) { return [m].concat(toks, [RX.invertTok(m)]); }
  window.PZ = {
    id: 'megaminx', name: 'Megaminx', S: S, P: P, mv: S.mv, colors: S.COLS, colnames: CN,
    view: { rx: 0.45, ry: -0.5, dist: 7.4 }, pad: NM, padSuffix: ["'"], keys: 'UFRLD', noSolve: true,
    algsTitle: 'Công thức Megaminx',
    solveHelp: '', trainHelp: 'Xáo trộn rồi tự giải bằng các nút. Tên mặt: U trên, D dưới, F R BR BL L là vòng trên (từ chính diện theo chiều kim đồng hồ khi nhìn từ trên), chữ d + tên là mặt đối diện (dF đối diện F...). Mỗi nước xoay một mặt 72° theo chiều kim đồng hồ khi nhìn thẳng vào mặt đó; dấu phẩy là ngược chiều. Phím U F R L D, giữ Shift để xoay ngược.',
    cases: function (H) {
      var c4 = rep(["U", "F", "U'", "F'"], 3), e3 = rep(["U", "F2", "U'", "F2'"], 5), G = [];
      G.push({ g: 'Nước cơ bản', items: [mk('U: xoay mặt trên', ['U'], 'Xoay mặt trên 72° theo chiều kim đồng hồ. Mỗi mặt có 11 ô: 1 tâm, 5 cạnh, 5 góc. 5 lần liên tiếp thì về nguyên.'), mk('F: xoay mặt chính diện', ['F'], 'Mặt F là mặt chính diện ở vòng trên.'), mk("R': xoay mặt phải ngược chiều", ["R'"], 'Dấu phẩy: ngược chiều kim đồng hồ.'), mk('Kết hợp bốn nước U F U\' F\'', ["U", "F", "U'", "F'"], 'Nước đi ghép cơ bản để đưa góc/cạnh vào chỗ; nó đổi chỗ 3 cạnh và 4 góc quanh hai mặt nên chưa phải công thức "sạch". Lặp lại 3 lần ở công thức 1 sẽ chỉ còn lại góc.')] });
      var base = [[c4, 'Xoay/đổi chỗ bốn góc: (U F U\' F\') lặp 3 lần', 'Chỉ đổi các góc: '], [e3, 'Vòng ba cạnh: (U F2 U\' F2\') lặp 5 lần', 'Chỉ đổi các cạnh: ']];
      base.forEach(function (b, bi) {
        var items = [], a = b[0], s = a.join(' ');
        items.push(mk(b[1] + ' (gốc)', a, b[2] + effect(s) + '. Các mảnh khác (kể cả tâm) trở về nguyên.'));
        var inv = RX.parseAlg(RX.invertAlg(s)); items.push(mk(b[1] + ' (chiều ngược)', inv, b[2] + effect(inv.join(' ')) + '.'));
        ['D', 'L', 'BR'].forEach(function (m) { var v = conj(a, m); items.push(mk(b[1] + ' (biến thể ' + m + ')', v, 'Cùng loại ở chỗ khác. Xoay ' + m + ' để đưa mảnh cần sửa vào vị trí, chạy công thức, rồi xoay ' + m + ' ngược lại. ' + b[2] + effect(v.join(' ')) + '.')); });
        G.push({ g: 'Công thức ' + (bi + 1) + ' · ' + (bi ? 'cạnh' : 'góc'), items: items });
      });
      return G;
    },
    intro: function (H) {
      var d = H.demoBtn;
      return '<div class="box stack"><h2>Megaminx (12 mặt)</h2>' +
        '<p>Megaminx là khối <b>mười hai mặt ngũ giác</b>. Mỗi mặt có 11 ô: 1 <b>tâm</b>, 5 <b>cạnh</b>, 5 <b>góc</b>. Tổng cộng 12 tâm, 30 cạnh, 20 góc (132 ô). Mỗi nước xoay một mặt 72° (một phần năm vòng). Có khoảng 10<sup>68</sup> trạng thái, số quá lớn để tính sẵn lời giải ngắn nhất như 2×2 hay Pyraminx, nên trang này dạy phương pháp và cho bạn luyện thay vì giải tự động.</p>' +
        '<p>Tâm không di chuyển, nên màu tâm cho biết màu của mặt: trắng ở trên, xám ở dưới, rồi bốn cặp màu đối diện còn lại.</p></div>' +
        '<div class="box stack"><h2>Ký hiệu</h2><div class="tw"><table><thead><tr><th>Ký hiệu</th><th>Ý nghĩa</th><th>Xem</th></tr></thead><tbody>' +
        '<tr><td><b>U, D</b></td><td>Mặt trên và mặt dưới.</td><td>' + d('U', 'U') + d('D', 'D') + '</td></tr>' +
        '<tr><td><b>F, R, BR, BL, L</b></td><td>Năm mặt vòng trên: chính diện, rồi theo chiều kim đồng hồ khi nhìn từ trên xuống.</td><td>' + d('F', 'F') + d('R', 'R') + d('BR', 'BR') + d('BL', 'BL') + d('L', 'L') + '</td></tr>' +
        '<tr><td><b>dF, dR, dBR, dBL, dL</b></td><td>Năm mặt vòng dưới: chữ d + tên mặt đối diện với nó.</td><td>' + d('dF', 'dF') + d('dR', 'dR') + d('dBR', 'dBR') + '</td></tr>' +
        '<tr><td><b>U\'</b></td><td>Dấu phẩy trên: ngược chiều. Số 2 là hai lần 72°.</td><td>' + d("U'", "U'") + d('U2', 'U2') + '</td></tr>' +
        '</tbody></table></div><p class="muted small">Xoay mô hình bằng cách kéo; chạm nút để xem nước chạy.</p></div>' +
        '<div class="box stack"><h2>Phương pháp từng lớp (người mới)</h2><ol>' +
        '<li><b>Ngôi sao trắng:</b> đưa 5 cạnh trắng về quanh tâm trắng, khớp màu bên.</li>' +
        '<li><b>Góc trắng:</b> đặt 5 góc trắng vào chỗ bằng ba bốn nước ghép (như U F U\' F\' lặp theo ý).</li>' +
        '<li><b>Lớp 2 và 3:</b> đưa các cạnh vào bằng cách xoay mặt chứa cạnh để chèn bằng cặp nước đảo ngược.</li>' +
        '<li><b>Lớp cuối:</b> dùng hai công thức trong tab Công thức (đổi chỗ góc, vòng ba cạnh) và biến thể của chúng để sửa các mảnh còn lại.</li></ol>' +
        '<p>Tab <b>Luyện</b> cho phép xáo trộn và tự giải bằng nút. Tab <b>Bấm giờ</b> tính thời gian.</p></div>';
    }
  };
})();
