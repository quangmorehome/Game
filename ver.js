/* Số phiên bản hiển thị cuối trang. Mỗi lần đẩy bản mới, đổi cùng số với `V` trong sw.js. */
(function () {
  var VER = 'v221';
  window.GAME_VER = VER;

  /* Lớp giao diện dùng chung: vùng chạm, tiêu điểm bàn phím, bớt chuyển động */
  (function () {
    var st = document.createElement('style');
    st.textContent = 'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}button,a,[role=button],select,summary,label{touch-action:manipulation}' +
      ':focus-visible{outline:3px solid #ffd166!important;outline-offset:2px}' +
      'a.uxBack{display:inline-flex!important;align-items:center;justify-content:center;min-height:40px;min-width:40px;box-sizing:border-box}' +
      'button.uxTap{min-height:38px;box-sizing:border-box}.uxStick{position:sticky!important;bottom:-8px;z-index:5;box-shadow:0 -12px 14px -4px rgba(0,0,0,.45)}' +
      '@media (max-height:480px){.ov .card{padding:10px 14px!important}.ov .card h2{font-size:1.15rem!important;margin-bottom:2px!important}.ov .card .sub{font-size:.78rem!important;margin-bottom:4px!important;line-height:1.3}.ov .card .stat{padding:4px 10px!important;margin:2px 0!important}.ov .card .go2{margin-top:8px!important;padding:9px 12px!important}.ov .card .btn{padding-top:8px;padding-bottom:8px}.ov .card .row2{margin-top:6px!important}}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}}';
    (document.head || document.documentElement).appendChild(st);
    function pass() {
      var i, e, r, a = document.querySelectorAll('a[href="../"],a[href="../index.html"],a[href="./"]');
      for (i = 0; i < a.length; i++) { e = a[i]; if (e.offsetParent && /←|Trang chủ|Hoành/.test(e.textContent) && e.getBoundingClientRect().height < 40) e.classList.add('uxBack'); }
      var cs = document.querySelectorAll('.ov .card,.ov>div');
      for (i = 0; i < cs.length; i++) { var gs = cs[i].querySelectorAll('.go2,.btn.go'); if (gs.length && cs[i].scrollHeight > cs[i].clientHeight + 4) { for (var q = 0; q < gs.length; q++) gs[q].classList.remove('uxStick'); gs[gs.length - 1].classList.add('uxStick'); } }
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
