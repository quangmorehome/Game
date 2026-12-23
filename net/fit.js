/* Màn hình rộng (máy tính, iPad): dàn hai cột và phóng vừa khung để không bị bó giữa. Điện thoại giữ nguyên. */
(function () {
  'use strict';
  var game = (location.pathname.replace(/index\.html$/, '').replace(/\/$/, '').split('/').pop() || '');
  // main: các khối đưa sang cột phải (bàn chơi); phần còn lại ở cột trái
  var CFG = {
    g2048: { main: ['#bd'] }, mines: { main: ['#scr'] }, othello: { main: ['#bd'] },
    baucua: { main: ['#dice', '#msg', '#board', '#chips'] }, baicao: { main: ['#dl', '#gr', '#me'] },
    lieng: { main: ['#tbl', '#me'] }, xidach: { main: ['#tbl'] },
    dobua: {}, duahinh: {}, tinhnhanh: {}, domino: {}, ganh: {}, oanquan: {}, sudoku: {}
  }[game];
  if (!CFG) return;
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
    n = Math.max(1, Math.floor(n * 20) / 20);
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
