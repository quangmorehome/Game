/* Ivy: dựng từ mô hình Skewb. 4 góc nằm trên đầu trục (không đổi chỗ, chỉ xoay tại chỗ) là "đế" nên không có màu; chỉ còn 4 góc di động (3 mảnh mỗi góc) và 6 tâm.
   Cách dựng này là suy ra từ mô tả (4 góc, 6 tâm, lõi giống Pyraminx), chưa đối chiếu với khối thật. */
(function () {
  'use strict';
  var RX = window.RX, K = window.SSK, P = K.P, FL = ['U', 'D', 'F', 'B', 'R', 'L'];
  var locked = new Uint8Array(P.n);
  P.pieces.forEach(function (pc) { if (pc.length !== 3) return; var c = [0, 0, 0]; pc.forEach(function (i) { P.st[i].c.forEach(function (v, k) { c[k] += v; }); }); var s = c.map(function (v) { return Math.sign(Math.round(v)); }); if (s[0] * s[1] * s[2] < 0) pc.forEach(function (i) { locked[i] = 1; }); });
  var solved0 = new Uint8Array(P.solved); locked.forEach(function (l, i) { if (l) solved0[i] = 255; });
  P.solved = solved0;
  var NAMES = ['U', "U'", 'R', "R'", 'L', "L'", 'B', "B'"], MV = NAMES.map(function (t) { return K.mv(t); });
  function key(s) { var o = ''; for (var i = 0; i < s.length; i++) o += locked[i] ? '-' : String.fromCharCode(48 + s[i]); return o; }
  function uniform(s) { var f = {}; for (var i = 0; i < s.length; i++) { if (locked[i]) continue; var fc = P.st[i].face; if (f[fc] === undefined) f[fc] = s[i]; else if (f[fc] !== s[i]) return false; } return true; }
  function target(s) { var t = new Uint8Array(P.n), f = {}, i; for (i = 0; i < P.n; i++) if (!locked[i] && f[P.st[i].face] === undefined) f[P.st[i].face] = s[i]; for (i = 0; i < P.n; i++) t[i] = locked[i] ? 255 : f[P.st[i].face]; return t; }
  function validate(s) {
    var c = {}, i; for (i = 0; i < P.n; i++) { if (locked[i]) continue; if (s[i] === 255) return 'Còn ô chưa tô màu.'; c[s[i]] = (c[s[i]] || 0) + 1; }
    for (i = 0; i < 6; i++) if (c[i] !== 3) return 'Mỗi màu phải có đúng 3 ô (tâm và hai cánh góc). Hãy kiểm tra lại màu.'; return null;
  }
  function solveOptimal(s) { // BFS hai chiều đơn giản: khối nhỏ, tối đa khoảng 8 nước
    if (uniform(s)) return [];
    var seen = {}, layer = [[s, []]]; seen[key(s)] = 1;
    for (var d = 1; d <= 9; d++) { var nx = []; for (var q = 0; q < layer.length; q++) { for (var m = 0; m < 8; m++) { var t = RX.apply(layer[q][0], MV[m]), k = key(t); if (seen[k]) continue; seen[k] = 1; var seq = layer[q][1].concat(NAMES[m]); if (uniform(t)) return seq; nx.push([t, seq]); } } layer = nx; }
    return null;
  }
  function solveSteps(s) { var o = solveOptimal(s); if (!o) return null; return { solved: true, steps: [{ title: 'Lời giải ngắn nhất (' + o.length + ' nước)', toks: o, note: '' }] }; }
  function scramble() { var out = [], last = -1; while (out.length < 12) { var a = (Math.random() * 4) | 0; if (a === last) continue; last = a; out.push(['U', 'R', 'L', 'B'][a] + (Math.random() < .5 ? "'" : '')); } return out; }
  var S = { P: P, mv: K.mv, target: target, validate: validate, solveOptimal: solveOptimal, solveSteps: solveSteps, scramble: scramble };
  function pn(p) { return P.pieces[p].map(function (i) { return FL[P.st[i].face]; }).join(''); }
  function effect(alg) {
    var s = new Uint8Array(P.solved), ch = {}; RX.parseAlg(alg).forEach(function (t) { s = RX.apply(s, K.mv(t)); });
    for (var i = 0; i < P.n; i++) if (!locked[i] && s[i] !== P.solved[i]) ch[P.st[i].piece] = (ch[P.st[i].piece] || 0) + 1;
    var c = [], t = [], k; for (k in ch) (P.pieces[k].length === 3 ? c : t).push(pn(+k));
    return (c.length ? 'Góc bị đổi: ' + c.join(', ') + '. ' : '') + (t.length ? 'Tâm bị đổi: ' + t.join(', ') + '.' : '');
  }
  function mk(name, alg, note) { return { name: name, alg: RX.parseAlg(alg), setup: true, focus: 'diff', note: note + ' ' + effect(alg) }; }
  window.PZ = {
    id: 'ivy', name: 'Ivy', S: S, P: P, mv: K.mv, locked: locked, perColour: 3, colors: RX.CUBE_COLORS, colnames: ['Vàng', 'Trắng', 'Xanh lá', 'Xanh dương', 'Cam', 'Đỏ'],
    view: { rx: 0.5, ry: -0.75, dist: 6.6 }, pad: ['U', 'R', 'L', 'B'], padSuffix: ['', "'"], keys: 'URLB', hasSteps: true, algsTitle: 'Công thức Ivy',
    solveHelp: 'Tô 18 ô có màu (mỗi màu 3 ô: một tâm và hai cánh góc), chọn màu rồi <b>kéo ngón tay lướt qua các ô</b> trên 3D. Ô xám đậm là đế trục, không có màu. Máy tính lời giải ngắn nhất (thường dưới 8 nước).',
    trainHelp: 'Xáo trộn rồi tự giải bằng các nút <b>U R L B</b> (phím U R L B, giữ Shift để xoay ngược). Mỗi nước xoay một nửa khối 120° quanh một góc trục. Xong khi mỗi mặt chỉ còn một màu.',
    cases: function () {
      return [{ g: 'Nước cơ bản', items: [mk('U: quanh góc trục URF', 'U', 'Nửa khối chứa góc đó xoay 120°.'), mk('R: quanh góc trục DRF', 'R', ''), mk('L: quanh góc trục ULF', 'L', ''), mk('B: quanh góc trục URB', 'B', '')] },
        { g: 'Công thức ngắn (máy tìm, đã kiểm chứng)', items: [
          mk('Ba tâm đổi chỗ kèm xoay một góc (3 nước)', "R U R'", 'Công thức ngắn nhất, dùng để dịch ba tâm.'),
          mk('Đổi chỗ hai góc (4 nước)', "U R' U R'", 'Hai góc đổi chỗ và xoay.'),
          mk('Xoay hai góc tại chỗ (6 nước)', "U R L' U R L'", 'Chỉ xoay hai góc, tâm nguyên vẹn.'),
          mk('Xoay và đổi ba góc (5 nước)', "U R U' R U", 'Ba góc đổi.'),
          mk('Vòng năm tâm kèm một góc (5 nước)', "U R L' B' L", 'Dịch gần hết các tâm.')] }];
    },
    intro: function (H) {
      var d = H.demoBtn;
      return '<div class="box stack"><h2>Ivy</h2><p>Ivy là khối lập phương <b>bốn góc xoay</b>: mỗi mặt có hai cánh góc hình cung và một mảnh tâm hình lá. Tổng cộng <b>4 góc</b> (mỗi góc ba cánh) và <b>6 tâm</b>. Mỗi nước xoay một nửa khối 120° quanh một trục chéo, nên các góc và tâm đổi chỗ với nhau.</p>' +
        '<div class="note"><b>Lưu ý:</b> cách dựng mô hình này dựa trên mô tả (4 góc, 6 tâm, lõi giống Pyraminx), chưa đối chiếu với khối Ivy thật. Nếu khối của bạn khác, hãy báo để chỉnh.</div></div>' +
        '<div class="box stack"><h2>Ký hiệu</h2><div class="tw"><table><thead><tr><th>Ký hiệu</th><th>Ý nghĩa</th><th>Xem</th></tr></thead><tbody>' +
        '<tr><td><b>U</b></td><td>Quanh góc trục trên-phải-trước.</td><td>' + d('U', 'U') + d("U'", "U'") + '</td></tr>' +
        '<tr><td><b>R</b></td><td>Quanh góc trục dưới-phải-trước.</td><td>' + d('R', 'R') + d("R'", "R'") + '</td></tr>' +
        '<tr><td><b>L</b></td><td>Quanh góc trục trên-trái-trước.</td><td>' + d('L', 'L') + d("L'", "L'") + '</td></tr>' +
        '<tr><td><b>B</b></td><td>Quanh góc trục trên-phải-sau.</td><td>' + d('B', 'B') + d("B'", "B'") + '</td></tr></tbody></table></div></div>' +
        '<div class="box stack"><h2>Cách giải</h2><ol><li>Làm trọn một mặt: ghép tâm và hai cánh góc cùng màu.</li><li>Làm mặt đối diện (cặp màu đối: vàng và trắng, đỏ và cam, xanh lá và xanh dương).</li><li>Xếp bốn tâm còn lại bằng các công thức ở tab Công thức.</li></ol><p>Tab <b>Giải</b> tính lời giải ngắn nhất cho khối bạn nhập.</p></div>';
    }
  };
})();
