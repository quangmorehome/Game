/* Giao diện bàn cờ và bộ quân, dùng chung cho Cờ vua và Giải đố. Mặt bàn tự vẽ trong boards/. */
(function () {
  'use strict';
  var base = (document.currentScript.src || '').replace(/skin\.js.*$/, '');
  var BOARDS = [['xua', 'Cổ điển'], ['go', 'Gỗ phong'], ['ngoc', 'Ngọc lục'], ['cam', 'Cẩm thạch đỏ'], ['lam', 'Lưu ly'], ['dem', 'Tím đêm']];
  var SETS = [['goc', 'Ngà và mun'], ['dong', 'Đồng và thép'], ['ngoc', 'Ngọc và hồng ngọc']];
  var F = { goc: ['none', 'none'], dong: ['sepia(.85) saturate(2.1) hue-rotate(-6deg) brightness(.95)', 'brightness(2.1) saturate(.15) contrast(1.05)'], ngoc: ['sepia(.7) saturate(1.7) hue-rotate(95deg) brightness(.98)', 'brightness(1.8) sepia(1) saturate(4) hue-rotate(-48deg)'] };
  var cur; try { cur = JSON.parse(localStorage.getItem('cv.skin')) || {}; } catch (e) { cur = {}; }
  var has = function (list, k) { return list.some(function (x) { return x[0] === k; }); };
  var self_ = window.Skin = {
    board: function (def) { return has(BOARDS, cur.b) ? cur.b : def; },
    url: function (def) { var b = self_.board(def); return b === 'xua' ? '' : base + 'boards/' + b + '.webp'; },
    onchange: null, button: button
  };
  var st = document.createElement('style'), css = document.createElement('style');
  function filters() { var f = F[cur.p] || F.goc; st.textContent = '#board image[href*="pieces/w"],#board img[src*="pieces/w"],.pghost[data-w="1"]{filter:' + f[0] + ' drop-shadow(0 3px 2px #0007)}#board image[href*="pieces/b"],#board img[src*="pieces/b"]{filter:' + f[1] + ' drop-shadow(0 3px 2px #0007)}'; }
  css.textContent = '#skinDlg{border:1px solid #6a5a3a;border-radius:18px;background:#1c1a24;color:#f4efe2;padding:16px;width:min(440px,94vw);max-height:86vh;font:15px system-ui,sans-serif}#skinDlg::backdrop{background:#000a}#skinDlg h3{margin:12px 0 8px;font-size:1rem}#skinDlg .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#skinDlg button{border:2px solid transparent;border-radius:12px;background:#2b2836;color:inherit;font:inherit;padding:6px;cursor:pointer;min-height:44px}#skinDlg button[aria-pressed=true]{border-color:#f0c869}#skinDlg i{display:block;aspect-ratio:1;border-radius:8px;background-size:400% 400%}#skinDlg img{width:30%;height:54px;object-fit:contain}#skinDlg .x{width:100%;margin-top:14px;background:#f0c869;color:#241a06;font-weight:700}';
  document.head.appendChild(st); document.head.appendChild(css); filters();
  function save() { try { localStorage.setItem('cv.skin', JSON.stringify(cur)); } catch (e) { } filters(); if (self_.onchange) self_.onchange(); }
  function button(def, cls) {
    var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.id = 'skinBtn'; b.textContent = '🎨'; b.setAttribute('aria-label', 'Chọn giao diện bàn cờ và quân'); b.title = 'Giao diện';
    var d = document.createElement('dialog'); d.id = 'skinDlg'; document.body.appendChild(d);
    function draw() {
      d.innerHTML = '<h3>Mặt bàn</h3><div class="g" id="skB"></div><h3>Bộ quân</h3><div class="g" id="skP"></div><button type="button" class="x">Xong</button>';
      BOARDS.forEach(function (x) { var o = document.createElement('button'); o.type = 'button'; o.setAttribute('aria-pressed', self_.board(def) === x[0]); o.innerHTML = '<i style="' + (x[0] === 'xua' ? 'background:conic-gradient(#34406a 25%,#ecdcb4 0 50%,#34406a 0 75%,#ecdcb4 0);background-size:50% 50%' : 'background-image:url(' + base + 'boards/' + x[0] + '.webp)') + '"></i>' + x[1]; o.onclick = function () { cur.b = x[0]; save(); draw(); }; d.querySelector('#skB').appendChild(o); });
      SETS.forEach(function (x) { var o = document.createElement('button'); o.type = 'button'; o.setAttribute('aria-pressed', (cur.p || 'goc') === x[0]); o.innerHTML = '<img alt="" src="' + base + 'pieces/wn.webp" style="filter:' + F[x[0]][0] + '"><img alt="" src="' + base + 'pieces/bn.webp" style="filter:' + F[x[0]][1] + '"><br>' + x[1]; o.onclick = function () { cur.p = x[0]; save(); draw(); }; d.querySelector('#skP').appendChild(o); });
      d.querySelector('.x').onclick = function () { d.close(); };
    }
    b.onclick = function () { draw(); d.showModal(); };
    return b;
  }
})();
