(function () {
  'use strict';
  var RX = window.RX, id = (new URLSearchParams(location.search).get('p') || '4x4').replace(/[^a-z0-9]/g, '');
  var N = id === '5x5' ? 5 : 4, P = RX.build(RX.nxnSpec(N));
  function mv(t) { return RX.nxnMove(P, t); }
  RX.sameState = function (a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  var first = {}; P.st.forEach(function (s, i) { if (first[s.face] === undefined) first[s.face] = i; });
  /* Khối nxn: "đã giải" nghĩa là mỗi mặt một màu (không cần đúng hướng cầm khối) */
  var S = {
    P: P,
    target: function (st) { var t = new Uint8Array(P.n); for (var i = 0; i < P.n; i++) t[i] = st[first[P.st[i].face]]; return t; },
    scramble: function () {
      var faces = ['U', 'D', 'L', 'R', 'F', 'B'], deep = N === 5 ? ['', 'w', '2'] : ['', 'w'], out = [], last = '', len = N === 5 ? 50 : 40;
      while (out.length < len) {
        var f = faces[(Math.random() * 6) | 0]; if (f === last) continue; last = f;
        var kind = deep[(Math.random() * deep.length) | 0], suf = ["", "'", "2"][(Math.random() * 3) | 0];
        out.push((kind === '2' ? '2' + f : f + kind) + suf);
      }
      return out;
    },
    validate: function (st) { return null; }
  };
  var NX = window.NxNSolve ? window.NxNSolve.create(P, N) : null;
  if (NX) {
    S.validate = function (st) { var c = {}; for (var i = 0; i < st.length; i++) c[st[i]] = (c[st[i]] || 0) + 1; for (var k = 0; k < 6; k++) if (c[k] !== N * N) return 'Mỗi màu phải có đúng ' + N * N + ' ô, hãy kiểm tra lại các ô đã tô.'; return null; };
    S.solveSteps = function (st) { return NX.solve(st); };
    S.solveOptimal = function (st) { var r = NX.solve(st); if (!r) return null; var t = []; r.steps.forEach(function (x) { t = t.concat(x.toks); }); return t; };
  }
  var big = N === 5, nm = N + '×' + N;
  var pad = ['U', 'D', 'L', 'R', 'F', 'B', 'Uw', 'Rw', 'Fw'];
  window.PZ = {
    id: id, name: nm, S: S, P: P, mv: mv, noSolve: !NX, optLabel: 'Giải liền một mạch',
    colors: RX.CUBE_COLORS, colnames: ['Vàng', 'Trắng', 'Xanh lá', 'Xanh dương', 'Cam', 'Đỏ'],
    view: { rx: 0.5, ry: -0.75, dist: big ? 8.4 : 7.8 }, pad: pad, padSuffix: ['', "'", '2'], keys: 'UDLRFB',
    algsTitle: 'Ký hiệu ' + nm,
    solveHelp: NX ? 'Tô màu ' + P.n + ' ô theo khối thật (mỗi màu đúng ' + N * N + ' ô) hoặc bấm Xáo trộn, rồi bấm Giải. Máy giải theo 3 bước: dựng 6 tâm, ghép cạnh, giải như khối 3×3 (kèm parity nếu có). Mất vài giây đến vài chục giây trên điện thoại.' : '',
    trainHelp: 'Xáo trộn rồi tự xoay bằng các nút (hoặc phím U D L R F B, giữ Shift để xoay ngược). Chữ w là xoay <b>hai lớp ngoài cùng</b> (Rw = R + lớp kế bên). Khối coi là xong khi <b>mỗi mặt chỉ còn một màu</b>, không cần đúng hướng cầm. ' + 'Nước lớp trong như 2R xem ở tab Tra cứu (nút Xem).' + (NX ? ' Bấm Gợi ý hoặc Giải hết để máy giải bằng phương pháp giảm (tâm, ghép cạnh, như 3×3).' : ' Trang này chưa có bộ giải tự động.'),
    cases: function (H) {
      function it(name, tok, note) { return { name: name, alg: [tok], setup: false, focus: false, note: note }; }
      var G = [
        { g: 'Xoay mặt ngoài', items: [it('R: mặt phải', 'R', 'Chỉ xoay lớp ngoài cùng bên phải, như khối 3×3.'), it("U': mặt trên ngược chiều", "U'", 'Dấu phẩy trên nghĩa là xoay ngược chiều kim đồng hồ.'), it('F2: mặt trước nửa vòng', 'F2', 'Số 2 là xoay nửa vòng 180°.')] },
        { g: 'Xoay nhiều lớp', items: [it('Rw: hai lớp phải', 'Rw', 'w (wide) là xoay lớp ngoài cùng và lớp kế bên cùng lúc. Một số sách viết là r nhỏ. Dùng nhiều khi ghép tâm và ghép cạnh.'), it('Uw: hai lớp trên', 'Uw', 'Hai lớp trên cùng cùng xoay, tâm mặt trên không đổi.'), it('Fw2: hai lớp trước nửa vòng', 'Fw2', 'Xoay hai lớp phía trước 180°.')] }
      ];
      var inner = [it('2R: lớp thứ hai bên phải', '2R', 'Số đứng trước là lớp thứ mấy tính từ mặt, nên 2R chỉ xoay lớp ngay sau lớp ngoài bên phải. Dùng để ghép tâm.'), it('2U: lớp thứ hai bên trên', '2U', 'Lớp thứ hai từ trên xuống.')];
      if (big) inner.push(it('3Rw: ba lớp phải', '3Rw', 'Ba lớp ngoài cùng bên phải cùng xoay.'));
      if (big) inner.push(it('3R: lớp giữa bên phải (5×5)', '3R', 'Trên 5×5, lớp thứ ba chính là lớp giữa.'));
      G.push({ g: 'Lớp bên trong', items: inner });
      G.push({ g: 'Xoay cả khối', items: [it('x: xoay cả khối theo R', 'x', 'Cầm khối xoay như R. Không đổi trạng thái giải, chỉ đổi cách cầm.'), it('y: xoay cả khối theo U', 'y', 'Cầm khối xoay quanh trục dọc.')] });
      function fx(name, alg, note) { return { name: name, alg: RX.parseAlg(alg), setup: true, focus: 'diff', note: note }; }
      G.push({ g: 'Ghép tâm', items: [fx("Đổi chỗ mảnh tâm (2R 2U 2R' 2U')", "2R 2U 2R' 2U'", 'Chỉ đổi chỗ vài mảnh tâm, không đụng góc và cạnh. Dùng để gom tâm: đưa mảnh tâm sai màu vào chỗ hợp lý rồi chạy, xoay mặt trên (U) để đổi vị trí. Mọi công thức ghép tâm đều là biến thể của dạng này: xoay lớp trong, xoay lớp khác, trả lớp trong.'),
        fx('Chiều ngược lại', "2U 2R 2U' 2R'", 'Cùng loại, các mảnh tâm đi theo chiều ngược lại. Hữu ích khi mảnh cần chuyển nằm ở phía còn lại.')] });
      G.push({ g: 'Ghép cạnh (đổi chỗ các mảnh cạnh)', items: [
        fx('Chuyển một mảnh cạnh (8 nước)', "R 2U R' U R 2U' R' U'", 'Chỉ đổi chỗ bốn ô của vài mảnh cạnh, tâm và góc nguyên vẹn. Dùng để mang một mảnh cạnh sang đúng cặp của nó. Muốn làm ở vị trí khác thì xoay cả khối (y, x) trước, hoặc xoay mặt trên U để đưa mảnh cần chuyển vào chỗ.'),
        fx('Chuyển mảnh cạnh, biến thể 1 (8 nước)', "R U R' 2U R U' R' 2U'", 'Cùng kiểu commutator: xoay lớp ngoài, lớp trong, trả lại. Đổi chỗ ba mảnh cạnh, không đụng tâm và góc.'),
        fx('Chuyển mảnh cạnh, biến thể 2 (8 nước)', "R U R' 2U' R U' R' 2U", 'Đổi chiều xoay của lớp trong so với biến thể 1, nên các mảnh cạnh đi theo chiều ngược.'),
        fx('Chuyển mảnh cạnh ở mặt trước (8 nước)', "R F R' 2F R F' R' 2F'", 'Cùng dạng nhưng dùng mặt trước F và lớp thứ hai 2F.')] });
      if (!big) G.push({ g: 'Parity (chỉ ở 4×4)', items: [
        fx('Parity lật cạnh (17 nước)', "2R' F2 2L' U2 2L F2 2R' F2 2R U2 2R' U2 2R U2 2R F2 2R", 'Dùng khi ở bước cuối còn đúng MỘT cạnh bị lật. Cầm khối để cạnh đó nằm ở <b>trên-trước (UF)</b> rồi chạy. Công thức do máy tìm và đã kiểm chứng trên mô hình: kết quả chỉ lật đúng một cạnh, tâm và góc nguyên vẹn.'),
        fx('Parity đổi chỗ hai cạnh (9 nước)', '2U2 U2 2F2 U2 2F2 U2 2F2 U2 2U2', 'Dùng khi ở bước cuối còn HAI cạnh bị đổi chỗ. Cầm khối để hai cạnh đó nằm ở <b>trên-phải và trên-trái (UR và UL)</b> rồi chạy. Công thức do máy tìm và đã kiểm chứng trên mô hình: chỉ đổi chỗ hai cạnh, tâm và góc nguyên vẹn. Sau đó giải tiếp như 3×3.')] });
      return G;
    },
    intro: function (H) {
      var d = H.demoBtn;
      return '<div class="box stack"><h2>Rubik ' + nm + (big ? ' (Professor’s Cube)' : ' (Revenge)') + '</h2>' +
        '<p>' + (big ? '5×5 có <b>tâm cố định ở giữa mỗi mặt</b> (như 3×3), mỗi cạnh gồm <b>ba mảnh</b> (một mảnh giữa và hai mảnh bên) và mỗi mặt có <b>9 mảnh tâm</b> (1 tâm cố định và 8 mảnh quanh nó).' : '4×4 <b>không có tâm cố định</b>: mỗi mặt có <b>4 mảnh tâm</b> tự do, mỗi cạnh gồm <b>hai mảnh</b> ghép lại.') + ' Có tám góc như mọi khối lập phương.</p>' +
        '<div class="note"><b>Mẹo:</b> khi chưa có tâm cố định, hãy chọn một góc làm mốc rồi chỉ xoay ba mặt gắn với góc đó, như cách làm ở 2×2.</div></div>' +
        '<div class="box stack"><h2>Cách giải: ghép về 3×3 (reduction)</h2><ol>' +
        '<li><b>Ghép tâm:</b> gom các mảnh tâm cùng màu thành khối ' + (big ? '3×3' : '2×2') + ' ở mỗi mặt. Dùng nước lớp trong như 2R, 2U và các nước hai lớp (Rw, Uw).</li>' +
        '<li><b>Ghép cạnh:</b> (công thức ở tab Tra cứu, mục Ghép cạnh) ghép các mảnh cạnh cùng màu thành cặp ' + (big ? '(ba mảnh)' : '') + ' đủ 12 cạnh. Nên giữ cặp đã ghép ở lớp tầng trước khi tiếp tục.</li>' +
        '<li><b>Giải như 3×3:</b> cả khối giờ như 3×3 lớn. Dùng cách giải 3×3 (tầng, CFOP…). Xem <a href="../">trang 3×3</a>.</li>' +
        '<li><b>Parity:</b> ' + (big ? '5×5 <b>không có parity</b> như 4×4: ghép cạnh và tâm đúng là giải tiếp như 3×3.' : 'trên 4×4, ở bước cuối có thể còn <b>một cạnh bị lật</b> hoặc <b>hai cạnh bị đổi chỗ</b> mà 3×3 thật không bao giờ có. Đó không phải khối hỏng. Hai công thức xử lý nằm ở tab <b>Tra cứu</b> (mục Parity).') + '</li></ol></div>' +
        '<div class="box stack"><h2>Ký hiệu nhanh</h2><div class="tw"><table><thead><tr><th>Ký hiệu</th><th>Ý nghĩa</th><th>Xem</th></tr></thead><tbody>' +
        '<tr><td><b>U D L R F B</b></td><td>Xoay lớp ngoài cùng của mặt đó, theo chiều kim đồng hồ khi nhìn vào mặt.</td><td>' + d('R', 'R') + d('U', 'U') + d('F', 'F') + '</td></tr>' +
        '<tr><td><b>Rw, Uw, Fw…</b></td><td>Xoay hai lớp ngoài cùng cùng lúc (wide).</td><td>' + d('Rw', 'Rw') + d('Uw', 'Uw') + '</td></tr>' +
        '<tr><td><b>2R, 2U…</b></td><td>Chỉ xoay lớp thứ hai tính từ mặt đó.</td><td>' + d('2R', '2R') + d('2U', '2U') + '</td></tr>' +
        (big ? '<tr><td><b>3Rw</b></td><td>Xoay ba lớp ngoài cùng.</td><td>' + d('3Rw', '3Rw') + '</td></tr>' : '') +
        '<tr><td><b>\' và 2</b></td><td>Dấu phẩy trên là ngược chiều, số 2 là nửa vòng.</td><td>' + d("Rw'", "Rw'") + d('2R2', '2R2') + '</td></tr>' +
        '</tbody></table></div><p class="muted small">Kéo mô hình để xoay, chạm nút để xem nước chạy. Tab <b>Luyện</b> cho phép xáo trộn và tự thử, tab <b>Bấm giờ</b> tính thời gian.</p></div>';
    }
  };
})();
