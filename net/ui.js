/* Giao diện chung: sáng/tối/tự động + cỡ chữ. Lưu ở localStorage, áp dụng cho mọi trang có nạp file này. */
(function (g) {
  'use strict';
  var KT = 'ui.theme', KF = 'ui.fs', FS = { s: 92, m: 100, l: 112 };
  function lg(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function apply() {
    var t = lg(KT, 'auto'), f = lg(KF, 'm'), de = document.documentElement;
    var st = document.getElementById('uiLight');
    if (t === 'light') { if (!st) { st = document.createElement('style'); st.id = 'uiLight'; st.textContent = ':root[data-theme=light]{--bg:#eef0f6;--panel:#fff;--panel2:#f3f5fb;--ink:#14161b;--muted:#596073;--line:#dfe3ee;color-scheme:light}'; (document.head || de).appendChild(st); } } else if (st) st.remove();
    if (t === 'light' || t === 'dark') de.setAttribute('data-theme', t); else de.removeAttribute('data-theme');
    de.style.fontSize = f === 'm' ? '' : (FS[f] || 100) + '%';
  }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } apply(); }
  function panel() {
    if (document.getElementById('uiPanel')) { document.getElementById('uiPanel').remove(); return; }
    var p = document.createElement('div'); p.id = 'uiPanel';
    p.style.cssText = 'position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.55);display:grid;place-items:center;padding:14px';
    var box = document.createElement('div'); box.style.cssText = 'width:min(360px,100%);background:var(--panel,#161a26);color:var(--ink,#eceef4);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:12px;font:15px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.5)';
    function row(title, key, opts, cur) {
      var h = '<div><div style="font-weight:700;margin-bottom:6px">' + title + '</div><div style="display:flex;gap:6px">';
      opts.forEach(function (o) { h += '<button type="button" data-k="' + key + '" data-v="' + o[0] + '" style="flex:1;min-height:44px;border-radius:12px;border:2px solid ' + (cur === o[0] ? 'var(--accent,#3b5bdb)' : 'transparent') + ';background:var(--panel2,#1d2233);color:inherit;font:inherit;font-weight:700;cursor:pointer">' + o[1] + '</button>'; });
      return h + '</div></div>';
    }
    function draw() {
      box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:1.1rem">Giao diện</b><button type="button" id="uiX" style="border:0;background:none;color:inherit;font-size:1.4rem;cursor:pointer;min-width:44px;min-height:44px">✕</button></div>' +
        row('Chế độ màu', KT, [['auto', 'Tự động'], ['light', '☀️ Sáng'], ['dark', '🌙 Tối']], lg(KT, 'auto')) +
        row('Cỡ chữ', KF, [['s', 'Nhỏ'], ['m', 'Vừa'], ['l', 'Lớn']], lg(KF, 'm')) +
        '<div style="font-size:.8rem;opacity:.7">Đổi màu áp dụng đầy đủ ở trang chủ và phần lớn game; một số game bàn cờ vẫn giữ màu riêng. Cỡ chữ chỉ đổi phần chữ tính theo rem.</div>';
      box.querySelector('#uiX').onclick = function () { p.remove(); };
      Array.prototype.forEach.call(box.querySelectorAll('button[data-k]'), function (b) { b.onclick = function () { set(b.dataset.k, b.dataset.v); draw(); }; });
    }
    draw(); p.appendChild(box); p.onclick = function (e) { if (e.target === p) p.remove(); }; document.body.appendChild(p);
  }
  apply();
  g.UI = { apply: apply, panel: panel, set: set };
})(window);

/* Giữ màn hình sáng khi đang chơi (trang game), tự xin lại khi quay về tab. Không hỗ trợ thì bỏ qua. */
(function () {
  try {
    if (!('wakeLock' in navigator)) return;
    var lock = null;
    function want() { if (document.visibilityState !== 'visible' || lock) return; navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }).catch(function () { }); }
    // trang chủ có các nhóm game (.grp) nên bỏ qua
    function init() { if (document.querySelector('.grp')) return; want(); document.addEventListener('visibilitychange', want); document.addEventListener('pointerdown', want, { passive: true }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  } catch (e) { }
})();
