(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, RX = window.RX, S = window.S22, P = S.P;
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var mv = function (t) { return RX.nxnMove(P, t); };
  var COLNAMES = ['Vàng', 'Trắng', 'Lục', 'Lam', 'Cam', 'Đỏ'];

  /* ---------- 3D + bộ phát ---------- */
  var view = new window.RView($('view'), P, { rx: -0.5, ry: 0.75, dist: 6.6 });
  var focusOn = lsGet('rbx.focus', true);
  var pl = { start: P.solved, toks: [], i: 0, running: false, tm: 0, mask: null, onEnd: null, bounds: null };
  function same(a, b) { return RX.sameState(a, b); }
  function stateAfter(s, toks) { toks.forEach(function (t) { s = RX.apply(s, mv(t)); }); return s; }
  function maskFor(kind, start, toks) {
    var end = stateAfter(start, toks), m = new Array(P.n), i, pcs = {};
    if (kind === 'top') { for (i = 0; i < P.n; i++) m[i] = P.st[i].c[1] > 0; return m; }
    for (i = 0; i < P.n; i++) if (start[i] !== end[i] || (kind === 'low+diff' && P.st[i].c[1] < 0)) pcs[P.st[i].piece] = 1;
    for (i = 0; i < P.n; i++) m[i] = !!pcs[P.st[i].piece];
    if (kind === 'low+diff') for (i = 0; i < P.n; i++) if (P.st[i].c[1] < 0) m[i] = true;
    return m;
  }
  function applyMask() { view.setMask(focusOn && pl.mask ? pl.mask : null); $('vFocus').setAttribute('aria-pressed', focusOn && pl.mask ? 'true' : 'false'); }
  function renderTokens() {
    var h = '';
    pl.toks.forEach(function (t, k) { if (pl.bounds && pl.bounds.indexOf(k) >= 0 && k) h += '<span style="flex-basis:100%;height:0"></span>'; h += '<span class="tk ' + (k < pl.i ? 'done' : k === pl.i ? 'now' : '') + '">' + esc(t) + '</span>'; });
    $('algTokens').innerHTML = pl.toks.length ? h : '<span class="muted small">Chọn một mục bên phải để xem trên khối 3D.</span>';
    $('bBack').disabled = pl.i <= 0; $('bNext').disabled = pl.i >= pl.toks.length; $('bReset').disabled = pl.i <= 0;
    $('bPlay').textContent = pl.running ? 'Dừng' : 'Chạy';
  }
  function load(start, toks, opt) {
    opt = opt || {}; stop(); view.flush(); pl.start = start; pl.toks = toks; pl.i = 0; pl.bounds = opt.bounds || null;
    pl.mask = opt.focus === false ? null : maskFor(opt.focus || 'diff', start, toks); pl.onEnd = opt.onEnd || null;
    view.setState(start); applyMask(); renderTokens(); $('caseNote').textContent = opt.note || '';
  }
  function stepFwd() { if (pl.i >= pl.toks.length || view.busy()) return false; var t = pl.toks[pl.i]; pl.i++; view.play(mv(t), function () { }); renderTokens(); return true; }
  function stepBack() { if (pl.i <= 0 || view.busy()) return false; pl.i--; var t = pl.toks[pl.i]; view.play(mv(RX.invertTok(t))); renderTokens(); return true; }
  function reset() { stop(); view.flush(); pl.i = 0; view.setState(pl.start); renderTokens(); }
  function stop() { pl.running = false; clearTimeout(pl.tm); if ($('bPlay')) $('bPlay').textContent = 'Chạy'; }
  function runLoop() {
    if (!pl.running) return;
    if (view.busy()) { pl.tm = setTimeout(runLoop, 40); return; }
    if (pl.i >= pl.toks.length) {
      if ($('optLoop').checked && pl.toks.length) { pl.tm = setTimeout(function () { if (!pl.running) return; view.setState(pl.start); pl.i = 0; renderTokens(); runLoop(); }, 900); return; }
      stop(); renderTokens(); return;
    }
    stepFwd(); pl.tm = setTimeout(runLoop, 60);
  }
  $('bNext').onclick = function () { stop(); stepFwd(); };
  $('bBack').onclick = function () { stop(); stepBack(); };
  $('bReset').onclick = reset;
  $('bPlay').onclick = function () { if (pl.running) { stop(); renderTokens(); return; } if (pl.i >= pl.toks.length) reset(); pl.running = true; renderTokens(); runLoop(); };
  $('speed').oninput = function () { view.speed = +$('speed').value; $('speedV').textContent = String(view.speed).replace('.', ',') + '×'; lsSet('rbx.speed', view.speed); };
  var sp0 = lsGet('rbx.speed', 1.5); $('speed').value = sp0; view.speed = sp0; $('speedV').textContent = String(sp0).replace('.', ',') + '×';
  $('vFocus').onclick = function () { focusOn = !focusOn; lsSet('rbx.focus', focusOn); applyMask(); };

  /* ---------- chọn loại ---------- */
  var PZ = [['2x2', '2×2', true], ['4x4', '4×4', false], ['5x5', '5×5', false], ['pyraminx', 'Pyraminx', false], ['skewb', 'Skewb', false], ['megaminx', 'Megaminx', false], ['sq1', 'Square-1', false], ['mirror', 'Mirror', false], ['axis', 'Axis', false], ['ivy', 'Ivy', false]];
  $('pz').innerHTML = PZ.map(function (p) { return '<button class="chip" data-p="' + p[0] + '" aria-pressed="' + (p[0] === '2x2') + '"' + (p[2] ? '' : ' disabled title="Sắp có"') + '>' + p[1] + (p[2] ? '' : ' · sắp có') + '</button>'; }).join('');

  /* ---------- Nội dung 2x2 ---------- */
  function sexy(n) { var a = []; for (var i = 0; i < n; i++) a = a.concat(["R", "U", "R'", "U'"]); return a; }
  function demoBtn(label, alg, opt) { return '<button class="btn sm demo" data-demo="' + esc(JSON.stringify({ alg: alg, o: opt || {} })).replace(/"/g, '&quot;') + '">' + esc(label) + '</button>'; }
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
  var curCase = null;
  function caseHtml(sel) {
    var h = '', idx = 0;
    CASES.forEach(function (g, gi) { h += '<h3>' + esc(g.g) + '</h3>'; g.items.forEach(function (c, ci) { h += '<button class="case" data-c="' + gi + ',' + ci + '"' + (sel === gi + ',' + ci ? ' aria-pressed="true"' : ' aria-pressed="false"') + '><span><b>' + esc(c.name) + '</b><code>' + esc(c.alg.length > 24 ? c.alg.slice(0, 24).join(' ') + ' …' : c.alg.join(' ')) + '</code></span></button>'; }); });
    return h;
  }
  function selectCase(gi, ci) {
    var c = CASES[gi].items[ci], setup = c.setup ? RX.invertAlg(c.alg.join(' ')).split(' ') : [], st = stateAfter(P.solved, setup);
    curCase = gi + ',' + ci;
    load(st, c.alg, { focus: c.focus, note: c.note });
    var ps = document.querySelectorAll('#panel .case'); Array.prototype.forEach.call(ps, function (b) { b.setAttribute('aria-pressed', b.dataset.c === curCase ? 'true' : 'false'); });
  }

  var TAB = 'intro';
  function panel(html) { $('panel').innerHTML = html; }
  function tabIntro() {
    panel(
      '<div class="box stack"><h2>Rubik 2×2 (Pocket Cube)</h2>' +
      '<p>2×2 chỉ có <b>8 mảnh góc</b>, 24 ô màu và không có cạnh hay tâm. Có 3.674.160 trạng thái, và luôn giải được trong tối đa <b>11 nước</b> (tính nửa vòng là một nước).</p>' +
      '<p>Vì không có tâm cố định nên màu của mỗi mặt do chính các góc quyết định. Mẹo: coi <b>góc dưới-trái-sau</b> là mốc đứng yên rồi chỉ xoay ba mặt <b>R, U, F</b>. Khi đó khối không bị trôi và công thức nào cũng dùng được.</p>' +
      '<p class="note">Quy ước màu trên trang này: trên vàng, đáy trắng, trước lục, sau lam, phải cam, trái đỏ (giống phần 3×3).</p></div>' +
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
    load(P.solved, [], { focus: false });
  }
  function tabAlgs() {
    panel('<div class="box"><h2>Công thức 2×2</h2><p class="small muted">Chọn một trường hợp: khối 3D dựng đúng thế đó và chạy công thức. Ô xám là phần không liên quan (bật/tắt bằng nút "Ẩn màu thừa").</p><div id="caseList">' + caseHtml(curCase) + '</div></div>');
    $('caseList').onclick = function (e) { var b = e.target.closest('.case'); if (!b) return; var p = b.dataset.c.split(','); selectCase(+p[0], +p[1]); };
    if (!curCase) selectCase(0, 1); else { var p = curCase.split(','); selectCase(+p[0], +p[1]); }
  }
  /* ----- Giải ----- */
  var work = { state: new Uint8Array(P.n).fill(255), paint: 1, editing: true, sol: null };
  function pal() {
    return '<div class="pal" id="pal">' + RX.CUBE_COLORS.map(function (c, i) { return '<button style="background:' + c + '" data-k="' + i + '" aria-label="' + COLNAMES[i] + '" aria-pressed="' + (work.paint === i) + '"></button>'; }).join('') + '<button data-k="255" style="background:#9aa2b6" aria-label="Xoá" aria-pressed="' + (work.paint === 255) + '">✕</button></div>';
  }
  function tabSolve() {
    panel('<div class="box stack"><h2>Giải khối của bạn</h2>' +
      '<p class="small muted">Tô màu 24 ô theo khối thật (chạm một ô trên 3D để tô bằng màu đang chọn), hoặc xáo trộn ngẫu nhiên. Mốc đứng yên là góc <b>dưới-trái-sau</b>; xoay khối trong tay cho giống hình.</p>' +
      pal() +
      '<div class="row"><button class="btn" id="sScr">Xáo trộn ngẫu nhiên</button><button class="btn" id="sClr">Xoá trắng</button><button class="btn" id="sSolved">Khối đã giải</button></div>' +
      '<div class="row"><button class="btn primary" id="sGo">Giải từng bước</button><button class="btn" id="sOpt">Giải ít nước nhất</button></div>' +
      '<div id="sMsg"></div><div id="sSteps"></div></div>');
    $('pal').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; work.paint = +b.dataset.k; Array.prototype.forEach.call($('pal').children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); };
    function setW(s) { work.state = new Uint8Array(s); work.sol = null; $('sSteps').innerHTML = ''; $('sMsg').innerHTML = ''; load(work.state, [], { focus: false }); }
    $('sScr').onclick = function () { var sc = S.scramble(); setW(stateAfter(P.solved, sc)); $('sMsg').innerHTML = '<p class="note">Xáo trộn: <b>' + sc.join(' ') + '</b></p>'; };
    $('sClr').onclick = function () { setW(new Uint8Array(P.n).fill(255)); };
    $('sSolved').onclick = function () { setW(P.solved); };
    $('sGo').onclick = function () { go(false); };
    $('sOpt').onclick = function () { go(true); };
    view.onTap = function (i) { if (TAB !== 'solve' || i < 0 || view.busy()) return; work.state[i] = work.paint; load(work.state, [], { focus: false }); work.sol = null; $('sSteps').innerHTML = ''; };
    load(work.state, [], { focus: false });
  }
  function go(optimal) {
    var msg = S.validate(work.state);
    if (msg) { $('sMsg').innerHTML = '<p class="warn">' + esc(msg) + '</p>'; return; }
    $('sMsg').innerHTML = '<p class="muted small">Đang tính…</p>';
    setTimeout(function () {
      var toks = [], bounds = [], html = '', st = work.state;
      if (optimal) {
        var o = S.solveOptimal(st); if (!o) { $('sMsg').innerHTML = '<p class="warn">Không giải được: khối có thể bị lắp sai (xoắn một góc hoặc đổi hai góc), hãy kiểm tra lại màu.</p>'; return; }
        toks = o; html = '<p><b>Lời giải ngắn nhất: ' + o.length + ' nước</b></p>';
        load(st, toks, { focus: 'diff' });
      } else {
        var r = S.solveSteps(st); if (!r || !r.solved) { $('sMsg').innerHTML = '<p class="warn">Không giải được: khối có thể bị lắp sai, hãy kiểm tra lại màu.</p>'; return; }
        r.steps.forEach(function (s) { bounds.push(toks.length); toks = toks.concat(s.toks); html += '<div class="note" style="margin:6px 0"><b>' + esc(s.title) + '</b><br>' + (s.toks.length ? esc(s.toks.join(' ')) + ' <span class="muted">(' + s.toks.length + ' nước)</span><br>' : '') + esc(s.note) + '</div>'; });
        html = '<p><b>Tổng ' + toks.length + ' nước</b></p>' + html; load(st, toks, { focus: false, bounds: bounds });
      }
      $('sMsg').innerHTML = html; $('sSteps').innerHTML = '<p class="muted small">Bấm <b>Tiếp</b> hoặc <b>Chạy</b> bên trái để xem khối tự xoay theo lời giải.</p>';
    }, 30);
  }
  /* ----- Luyện ----- */
  var tr = { state: P.solved, moves: 0, hist: [] };
  function tabTrain() {
    var faces = ['U', 'D', 'L', 'R', 'F', 'B'], pad = '';
    faces.forEach(function (f) { pad += '<button class="btn" data-m="' + f + '">' + f + '</button>'; });
    faces.forEach(function (f) { pad += '<button class="btn" data-m="' + f + '\'">' + f + '\'</button>'; });
    faces.forEach(function (f) { pad += '<button class="btn" data-m="' + f + '2">' + f + '2</button>'; });
    panel('<div class="box stack"><h2>Luyện tay</h2><p class="small muted">Xáo trộn rồi tự giải bằng các nút, phím <b>U D L R F B</b> (giữ Shift để xoay ngược). Khối ở bên trái.</p>' +
      '<div class="row"><button class="btn primary" id="tScr">Xáo trộn</button><button class="btn" id="tUndo">Lùi một nước</button><button class="btn" id="tHint">Gợi ý nước tiếp theo</button><button class="btn" id="tSolveAll">Xem lời giải</button></div>' +
      '<div class="pad">' + pad + '</div><div id="tMsg" class="note">Nhấn "Xáo trộn" để bắt đầu.</div></div>');
    function status() { var T = S.target(tr.state); $('tMsg').innerHTML = same(tr.state, T) && tr.moves ? '🎉 Đã giải xong sau <b>' + tr.moves + '</b> nước!' : 'Số nước đã đi: <b>' + tr.moves + '</b>'; }
    function doMove(t, rec) { if (view.busy()) return; var m = mv(t); tr.state = RX.apply(tr.state, m); if (rec !== false) { tr.hist.push(t); tr.moves++; } view.play(m); status(); }
    $('tScr').onclick = function () { stop(); var sc = S.scramble(); tr.state = stateAfter(P.solved, sc); tr.moves = 0; tr.hist = []; load(tr.state, [], { focus: false }); $('tMsg').innerHTML = 'Xáo trộn: <b>' + sc.join(' ') + '</b>. Hãy giải khối!'; };
    $('tUndo').onclick = function () { var t = tr.hist.pop(); if (!t) return; tr.moves--; doMove(RX.invertTok(t), false); };
    $('tHint').onclick = function () { var v = S.validate(tr.state); if (v) { $('tMsg').textContent = v; return; } var r = S.solveSteps(tr.state); if (!r) return; var s0 = r.steps.filter(function (s) { return s.toks.length; })[0]; $('tMsg').innerHTML = s0 ? '<b>' + esc(s0.title) + '</b><br>Gợi ý: ' + esc(s0.toks.slice(0, 4).join(' ')) + (s0.toks.length > 4 ? ' …' : '') + '<br>' + esc(s0.note) : 'Khối đã xong.'; };
    $('tSolveAll').onclick = function () { var v = S.validate(tr.state); if (v) { $('tMsg').textContent = v; return; } var o = S.solveOptimal(tr.state); if (!o) return; load(tr.state, o, { focus: false }); $('tMsg').innerHTML = 'Lời giải ngắn nhất: <b>' + o.length + '</b> nước. Bấm Chạy để xem.'; };
    $('panel').querySelector('.pad').onclick = function (e) { var b = e.target.closest('button'); if (b) doMove(b.dataset.m); };
    load(tr.state, [], { focus: false }); status();
  }
  document.addEventListener('keydown', function (e) {
    if (TAB !== 'train' || e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key.toUpperCase();
    if ('UDLRFB'.indexOf(k) < 0 || k.length !== 1) return; var b = $('panel').querySelector('[data-m="' + k + (e.shiftKey ? "'" : '') + '"]'); if (b) { b.click(); e.preventDefault(); }
  });
  /* ----- Bấm giờ ----- */
  var tm = { st: 'idle', t0: 0, raf: 0, insp: 0, scr: [] };
  function fmt(ms) { if (ms === Infinity) return 'DNF'; var s = ms / 1000; return s < 60 ? s.toFixed(2).replace('.', ',') : Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60).toFixed(2).replace('.', ','); }
  function avg(list, n) { if (list.length < n) return null; var a = list.slice(-n).map(function (x) { return x; }).sort(function (x, y) { return x - y; }); a = a.slice(1, -1); var s = 0; a.forEach(function (x) { s += x; }); return s / a.length; }
  function tabTimer() {
    var times = lsGet('rbx.times.2x2', []);
    function stats() { var b = times.length ? Math.min.apply(null, times) : null; return '<table><tbody><tr><td>Số lần</td><td>' + times.length + '</td></tr><tr><td>Tốt nhất</td><td>' + (b === null ? '-' : fmt(b)) + '</td></tr><tr><td>Ao5</td><td>' + (avg(times, 5) === null ? '-' : fmt(avg(times, 5))) + '</td></tr><tr><td>Ao12</td><td>' + (avg(times, 12) === null ? '-' : fmt(avg(times, 12))) + '</td></tr></tbody></table>'; }
    function newScr() { tm.scr = S.scramble(); $('tmScr').textContent = tm.scr.join(' '); load(stateAfter(P.solved, tm.scr), [], { focus: false }); }
    panel('<div class="box stack"><h2>Bấm giờ</h2><p class="small muted">Giữ ô lớn (hoặc phím Space) cho tới khi xanh, thả ra để bắt đầu. Chạm lần nữa để dừng. Có 15 giây quan sát.</p><div class="muted small">Xáo trộn:</div><div id="tmScr" style="font-weight:800;font-family:ui-monospace,monospace"></div><div class="timer" id="tmBox">0,00</div><div class="row"><label><input type="checkbox" id="tmInsp"> Quan sát 15 giây</label><button class="btn" id="tmNew">Xáo mới</button><button class="btn" id="tmDel">Xoá lần cuối</button><button class="btn" id="tmClr">Xoá tất cả</button></div><div id="tmStats">' + stats() + '</div><div class="small muted" id="tmList"></div></div>');
    function list() { $('tmList').textContent = times.slice(-12).reverse().map(fmt).join('  ·  '); $('tmStats').innerHTML = stats(); }
    var box = $('tmBox'), holdT = 0, ready = false, inspOn = lsGet('rbx.insp', false); $('tmInsp').checked = inspOn;
    function tickRun() { box.textContent = fmt(performance.now() - tm.t0); tm.raf = requestAnimationFrame(tickRun); }
    function down() { if (tm.st === 'run') { var t = performance.now() - tm.t0; cancelAnimationFrame(tm.raf); tm.st = 'idle'; times.push(t); lsSet('rbx.times.2x2', times); box.textContent = fmt(t); box.className = 'timer'; list(); newScr(); return; }
      ready = false; box.className = 'timer hold'; clearTimeout(holdT); holdT = setTimeout(function () { ready = true; box.className = 'timer ready'; }, 350); tm.pressed = true; }
    function up() { if (!tm.pressed) return; tm.pressed = false; clearTimeout(holdT);
      if (!ready) { box.className = tm.st === 'insp' ? 'timer insp' : 'timer'; return; }
      if ($('tmInsp').checked && tm.st !== 'insp' && tm.st !== 'run') { tm.st = 'insp'; var t0 = performance.now(); box.className = 'timer insp'; (function ti() { if (tm.st !== 'insp') return; var left = 15 - (performance.now() - t0) / 1000; box.textContent = Math.max(0, Math.ceil(left)); if (left <= 0) { tm.st = 'idle'; box.className = 'timer'; box.textContent = 'DNF'; return; } tm.insp = requestAnimationFrame(ti); })(); return; }
      cancelAnimationFrame(tm.insp); tm.st = 'run'; tm.t0 = performance.now(); box.className = 'timer'; tickRun(); }
    box.addEventListener('pointerdown', function (e) { e.preventDefault(); down(); }); box.addEventListener('pointerup', up);
    tm.kd = function (e) { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); down(); } }; tm.ku = function (e) { if (e.code === 'Space') { e.preventDefault(); up(); } };
    document.addEventListener('keydown', tm.kd); document.addEventListener('keyup', tm.ku);
    $('tmInsp').onchange = function () { lsSet('rbx.insp', $('tmInsp').checked); };
    $('tmNew').onclick = newScr; $('tmDel').onclick = function () { times.pop(); lsSet('rbx.times.2x2', times); list(); };
    $('tmClr').onclick = function () { if (confirm('Xoá toàn bộ thời gian 2×2?')) { times = []; lsSet('rbx.times.2x2', times); list(); } };
    list(); newScr();
  }
  var TABS = { intro: tabIntro, algs: tabAlgs, solve: tabSolve, train: tabTrain, timer: tabTimer };
  function setTab(t) {
    if (tm.kd) { document.removeEventListener('keydown', tm.kd); document.removeEventListener('keyup', tm.ku); tm.kd = null; cancelAnimationFrame(tm.raf); cancelAnimationFrame(tm.insp); tm.st = 'idle'; }
    TAB = t; view.onTap = null; stop(); view.flush();
    Array.prototype.forEach.call($('tabs').children, function (b) { b.setAttribute('aria-selected', b.dataset.t === t ? 'true' : 'false'); });
    $('ctrls').hidden = (t === 'timer'); TABS[t]();
    try { history.replaceState(null, '', '#' + t); } catch (e) { }
  }
  $('tabs').onclick = function (e) { var b = e.target.closest('button'); if (b) setTab(b.dataset.t); };
  $('panel').addEventListener('click', function (e) {
    var d = e.target.closest('[data-demo]'); if (!d) return; var o = JSON.parse(d.dataset.demo); var toks = RX.parseAlg(o.alg);
    var setup = o.o && o.o.focus === 'top' ? RX.invertAlg(o.alg).split(' ') : [];
    load(stateAfter(P.solved, setup), toks, { focus: o.o && o.o.focus ? o.o.focus : 'diff' });
    view.flush(); $('bPlay').click();
  });
  window.__rbx = { view: view, pl: pl, setTab: setTab, P: P, S: S };
  var h = (location.hash || '').slice(1); setTab(TABS[h] ? h : 'intro');
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load', function () { navigator.serviceWorker.register('../../sw.js').catch(function () { }); });
})();
