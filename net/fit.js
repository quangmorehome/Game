/* Màn hình rộng (máy tính, iPad): dàn hai cột và phóng vừa khung để không bị bó giữa. Điện thoại giữ nguyên. */
(function () {
  'use strict';
  var game = (location.pathname.replace(/index\.html$/, '').replace(/\/$/, '').split('/').pop() || '');
  // main: các khối đưa sang cột phải (bàn chơi); phần còn lại ở cột trái
  var CFG = {
    g2048: { main: ['#bd'] }, mines: { main: ['#scr'] }, othello: { main: ['#bd'] },
    baucua: { main: ['#dice', '#msg', '#board', '#chips'] }, baicao: { main: ['#dl', '#gr', '#me'] },
    lieng: { main: ['#tbl', '#me'] }, xidach: { main: ['#tbl'] },
    dobua: {}, duahinh: {}, tinhnhanh: {}, domino: {}
  }[game];
  // bàn cờ có cột bên: r = rộng/cao của cột bàn, extra = phần chữ nằm cùng cột
  var BOARD = { chess: { r: 1 }, go: { r: 1, extra: 58 }, xiangqi: { r: .91, extra: innerHeight < 860 ? 84 : 112 }, sudoku: { r: 1 }, ganh: { r: 1, extra: 46 }, oanquan: { r: 1.45 } }[game];
  if (BOARD) { board(BOARD); return; }
  if (!CFG) return;
  function board(B) { // bàn to đúng bằng chiều cao còn lại, không đổi tỉ lệ trang nên kéo quân vẫn chính xác
    var st = document.createElement('style'), last = '';
    function set() {
      var g = document.querySelector('.wrap .grid'), css = '';
      if (g && g.offsetParent && innerWidth >= 900 && innerWidth > innerHeight && innerHeight >= 480) {
        var k = g.children[0], top = k.getBoundingClientRect().top + scrollY, avail = innerHeight - top - 12;
        var w = Math.round(Math.min((avail - (B.extra || 0)) * B.r, innerWidth - 390));
        if (w >= 300) css = '.wrap{max-width:' + (w + 478) + 'px!important;margin-left:auto!important;margin-right:auto!important}' +
          '.wrap .grid{grid-template-columns:' + w + 'px minmax(290px,460px)!important;justify-content:center}' +
          '.wrap .grid svg.board{max-height:none!important}.wrap .grid .bv{width:100%!important}' +
          '.wrap .grid>:nth-child(2){max-height:' + avail + 'px;overflow:auto}body{padding-bottom:0!important;min-height:0!important}';
      }
      if (css !== last) { last = css; st.textContent = css; }
    }
    function init() { document.head.appendChild(st); set(); setTimeout(set, 600); addEventListener('resize', set); document.addEventListener('click', function () { setTimeout(set, 100); }); }
    if (document.readyState === 'complete') init(); else addEventListener('load', init);
  }
  var W, cols = null, z = 1, timer = 0;
  function wide() { return innerWidth >= 760 && innerWidth > innerHeight && innerHeight >= 480; }
  function split() {
    if (cols || !CFG.main) return;
    var main = CFG.main.map(function (s) { return W.querySelector(':scope>' + s); }).filter(Boolean);
    if (!main.length) return;
    var kids = Array.prototype.slice.call(W.children), a = document.createElement('div'), b = document.createElement('div');
    a.className = 'fitA'; b.className = 'fitB';
    kids.forEach(function (k) { (main.indexOf(k) >= 0 ? b : a).appendChild(k); });
    W.appendChild(a); W.appendChild(b); W.classList.add('fit2'); cols = { kids: kids, a: a, b: b };
  }
  function join() {
    if (!cols) return;
    cols.kids.forEach(function (k) { W.appendChild(k); });
    cols.a.remove(); cols.b.remove(); W.classList.remove('fit2'); cols = null;
  }
  function size() { // khung thật của nội dung đang hiện, tính ở tỉ lệ 1
    var t = 1e9, btm = 0, l = 1e9, r = 0;
    Array.prototype.forEach.call(W.querySelectorAll('*'), function (e) {
      if (e.children.length && !/^(BUTTON|SVG|CANVAS)$/i.test(e.tagName)) return;
      if (!e.offsetParent && e.tagName.toLowerCase() !== 'svg') return;
      var q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2) return;
      t = Math.min(t, q.top); btm = Math.max(btm, q.bottom); l = Math.min(l, q.left); r = Math.max(r, q.right);
    });
    return { h: (btm - t) / z, w: (r - l) / z, top: Math.max(0, t + scrollY) / z };
  }
  function fit() {
    if (!wide()) { join(); z = 1; W.style.zoom = ''; return; }
    split();
    var s = size(); if (!(s.h > 40)) return;
    var n = Math.min(1.7, (innerHeight - 58) / (s.h + Math.min(s.top, 20)), (innerWidth - 32) / s.w);
    n = Math.max(0.8, Math.floor(n * 20) / 20);
    if (Math.abs(n - z) > 0.04) { z = n; W.style.zoom = n === 1 ? '' : n; }
  }
  function later() { if (!timer) timer = setTimeout(function () { timer = 0; fit(); }, 300); } // không dời hẹn: có game đổi giao diện liên tục
  function init() {
    W = document.querySelector('.wrap'); if (!W) return;
    var st = document.createElement('style');
    st.textContent = '.wrap.fit2{display:flex!important;flex-direction:row!important;align-items:flex-start;justify-content:center;gap:22px;width:min(100%,940px)!important;max-width:none!important;margin-left:auto;margin-right:auto}' +
      '.fitA,.fitB{display:flex;flex-direction:column;gap:10px;min-width:0}.fitA{flex:0 0 340px}.fitB{flex:1 1 0}';
    document.head.appendChild(st);
    fit(); setTimeout(fit, 700);
    addEventListener('resize', later);
    new MutationObserver(later).observe(W, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
  }
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
})();
