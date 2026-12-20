/* Số phiên bản hiển thị cuối trang. Mỗi lần đẩy bản mới, đổi cùng số với `V` trong sw.js. */
(function () {
  var VER = 'v186';
  window.GAME_VER = VER;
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
