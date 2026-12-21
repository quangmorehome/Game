/* Số phiên bản hiển thị cuối trang. Mỗi lần đẩy bản mới, đổi cùng số với `V` trong sw.js. */
(function () {
  var VER = 'v198';
  window.GAME_VER = VER;

  /* Lớp giao diện dùng chung: vùng chạm, tiêu điểm bàn phím, bớt chuyển động */
  (function () {
    var st = document.createElement('style');
    st.textContent = 'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}button,a,[role=button],select,summary,label{touch-action:manipulation}' +
      ':focus-visible{outline:3px solid #ffd166!important;outline-offset:2px}' +
      'a.uxBack{display:inline-flex!important;align-items:center;justify-content:center;min-height:40px;min-width:40px;box-sizing:border-box}' +
      'button.uxTap{min-height:38px;box-sizing:border-box}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}}';
    (document.head || document.documentElement).appendChild(st);
    function pass() {
      var i, e, r, a = document.querySelectorAll('a[href="../"],a[href="../index.html"],a[href="./"]');
      for (i = 0; i < a.length; i++) { e = a[i]; if (e.offsetParent && /←|Trang chủ|Hoành/.test(e.textContent) && e.getBoundingClientRect().height < 40) e.classList.add('uxBack'); }
      var b = document.querySelectorAll('button');
      for (i = 0; i < b.length; i++) { e = b[i]; if (!e.offsetParent || e.classList.contains('uxTap')) continue; r = e.getBoundingClientRect(); if (r.height > 6 && r.height < 36 && r.width > r.height * 1.25 && e.textContent.trim().length > 1) e.classList.add('uxTap'); }
    }
    var tm = 0; function later() { clearTimeout(tm); tm = setTimeout(pass, 250); }
    function go() { pass(); try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (x) { } addEventListener('resize', later); }
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  })();
  if (/[?&]embed=1/.test(location.search)) return;
  function add() {
    var d = document.createElement('div');
    d.id = 'gameVer'; d.textContent = 'Phiên bản ' + VER;
    d.style.cssText = 'text-align:center;font:12px/1.4 system-ui,sans-serif;opacity:.55;padding:14px 0 18px;user-select:text';
    document.body.appendChild(d);
    try {
      if (window.caches) caches.keys().then(function (ks) {
        var v = ks.filter(function (k) { return /^games-v\d+$/.test(k); }).map(function (k) { return +k.slice(7); }).sort(function (a, b) { return b - a; })[0];
        if (v && 'v' + v !== VER) d.textContent += ' · máy đã tải bản v' + v + ', hãy tải lại trang';
      });
    } catch (e) { }
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
