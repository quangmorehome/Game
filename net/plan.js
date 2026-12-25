/* Tự vạch nước dự tính: dùng chung cho cờ vua, cờ vây, cờ caro.
   Chỉ là nháp của người chơi: không đụng vào ván thật. */
(function () {
  'use strict';
  window.PLAN = function (a) {
    var list = [], on = false, sel = -1, targets = [], msg = '', drag = null, lastId = null, lastMoves = [], sig = '';
    var st = document.createElement('style');
    st.textContent = '.planbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.planbar[hidden]{display:none}.planbar .btn{min-height:40px}' +
      '.planbar .pb{border:2px solid #8b2cf5}.planbar .pb.on{background:#8b2cf5;color:#fff}.planbar small{opacity:.75;font-size:.85rem}.planov{position:absolute;overflow:visible;z-index:2;pointer-events:none;touch-action:none;user-select:none;-webkit-user-select:none}.planov.on{pointer-events:auto;cursor:pointer}';
    document.head.appendChild(st);
    function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; if (tag === 'button') e.type = 'button'; return e; }
    var bar = mk('div', 'planbar'), bOn = mk('button', 'btn pb'), bUndo = mk('button', 'btn', '↶ Lùi 1'), bClr = mk('button', 'btn', '🗑 Xoá hết'), txt = mk('small');
    bar.appendChild(bOn); bar.appendChild(bUndo); bar.appendChild(bClr); bar.appendChild(txt);
    var wide = innerWidth >= 900 && innerWidth > innerHeight;
    if (wide) a.side.insertBefore(bar, a.side.firstChild); else a.below.parentNode.insertBefore(bar, a.below.nextSibling);
    var ov = null;
    if (a.svg) {
      ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ov.setAttribute('class', 'planov'); a.svg.parentNode.appendChild(ov);
      var banner = document.getElementById('banner'); if (banner) banner.style.zIndex = 5;
    }

    /* bàn nháp */
    function virtual() {
      var v = a.state(), sides = [], gone = {}, i;
      if (a.kind === 'move') list.forEach(function (m) { var c = v[m.f] > 0 ? 1 : -1; sides.push(c); v = a.apply(v, m.f, m.t); });
      else list.forEach(function (m) { sides.push(m.c); var n = a.apply(v, m.t, m.c); if (n) v = n; });
      return { b: v, sides: sides };
    }
    function color(c) { return c === a.me() ? '#8b2cf5' : '#0891d1'; }
    function num(x, y, k, col, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="' + col + '" stroke-width="' + r * .18 + '"/><text x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="central" font-size="' + r * 1.2 + '" font-weight="800" fill="' + col + '">' + k + '</text>'; }
    function arrow(m, k, col, used) {
      var u = a.size(), p = a.center(m.f), q = a.center(m.t), dx = q.x - p.x, dy = q.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / d, uy = dy / d, w = u * .1, head = u * .28,
        ex = q.x - ux * u * .1, ey = q.y - uy * u * .1, path = 'M' + p.x + ',' + p.y + 'L' + (ex - ux * head * .8) + ',' + (ey - uy * head * .8), step = u * .28, n = Math.max(2, Math.round((d - u * .3) / step)), i, s;
      s = '<path d="' + path + '" stroke="' + col + '" stroke-width="' + w * 2.2 + '" stroke-linecap="round" opacity=".18" fill="none"/><path d="' + path + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" opacity=".75" fill="none"/>';
      for (i = 0; i < n; i++) s += '<path d="M' + (-w * .4) + ',' + (-w * .5) + 'L' + (w * .25) + ',0L' + (-w * .4) + ',' + (w * .5) + '" fill="none" stroke="#fff" stroke-width="' + w * .27 + '" stroke-linecap="round"><animateMotion dur="' + (n * .28) + 's" begin="-' + (i * .28) + 's" repeatCount="indefinite" rotate="auto" path="' + path + '"/></path>';
      var nth = used[m.t] || 0; used[m.t] = nth + 1;
      return s + '<path d="M0,0L' + (-head) + ',' + (-head * .55) + 'L' + (-head * .75) + ',0L' + (-head) + ',' + (head * .55) + 'Z" transform="translate(' + ex + ',' + ey + ') rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI) + ')" fill="' + col + '"/>' +
        '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + w * .8 + '" fill="#fff" stroke="' + col + '" stroke-width="' + w * .5 + '"/>' + num(q.x + u * .28, q.y + u * (.28 - .36 * nth), k, col, u * .17);
    }
    function draw() {
      if (!ov) { a.redraw(); return; }
      var r = a.svg.getBoundingClientRect(), pr = a.svg.parentNode.getBoundingClientRect(), vb = a.svg.viewBox.baseVal;
      ov.style.left = (r.left - pr.left - a.svg.parentNode.clientLeft) + 'px'; ov.style.top = (r.top - pr.top - a.svg.parentNode.clientTop) + 'px'; ov.style.width = r.width + 'px'; ov.style.height = r.height + 'px';
      ov.setAttribute('viewBox', '0 0 ' + vb.width + ' ' + vb.height); ov.classList.toggle('on', on); ov.style.display = a.hidden() ? 'none' : '';
      if (a.hidden() || (!on && !list.length)) { ov.innerHTML = ''; return; }
      var u = a.size(), s = '<rect width="' + vb.width + '" height="' + vb.height + '" fill="transparent"/>', v = virtual(), real = a.state(), used = {}, i;
      if (a.kind === 'move') {
        for (i = 0; i < v.b.length; i++) if (v.b[i] && v.b[i] !== real[i]) s += '<g opacity=".62">' + a.ghost(v.b[i], i) + '</g>';
        if (sel >= 0) { var c = a.center(sel); s += '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + u * .46 + '" fill="none" stroke="#c084fc" stroke-width="' + u * .08 + '"/>'; }
        targets.forEach(function (t) { var c = a.center(t); s += '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + u * (v.b[t] ? .44 : .14) + '" fill="' + (v.b[t] ? 'none' : '#8b2cf5') + '" stroke="#8b2cf5" stroke-width="' + u * .06 + '" opacity=".85"/>'; });
        s += list.map(function (m, k) { return arrow(m, k + 1, color(v.sides[k]), used); }).join('');
        if (drag && drag.moved) s += '<g transform="translate(' + (drag.x - a.center(drag.sq).x) + ',' + (drag.y - a.center(drag.sq).y - u * .3) + ')" opacity=".9">' + a.ghost(v.b[drag.sq], drag.sq) + '</g>';
      } else {
        list.forEach(function (m, k) {
          var c = a.center(m.t), col = color(m.c);
          var live = v.b[m.t] === m.c; if (live) s += '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + u * .44 + '" fill="' + (m.c === 1 ? '#111' : '#fff') + '" opacity=".8"/><circle cx="' + c.x + '" cy="' + c.y + '" r="' + u * .46 + '" fill="none" stroke="' + col + '" stroke-width="' + u * .09 + '"/>';
          s += live ? '<text x="' + c.x + '" y="' + c.y + '" text-anchor="middle" dominant-baseline="central" font-size="' + u * .4 + '" font-weight="800" fill="' + (m.c === 1 ? '#fff' : '#111') + '">' + (k + 1) + '</text>' : num(c.x, c.y, k + 1, col, u * .2);
        });
        for (i = 0; i < real.length; i++) if (real[i] && !v.b[i]) { var p = a.center(i), h = u * .22; s += '<path d="M' + (p.x - h) + ',' + (p.y - h) + 'l' + 2 * h + ',' + 2 * h + 'm0,' + (-2 * h) + 'l' + (-2 * h) + ',' + 2 * h + '" stroke="#e11d48" stroke-width="' + u * .1 + '" stroke-linecap="round"/>'; }
      }
      ov.innerHTML = s;
    }
    function ui() {
      bar.hidden = a.hidden();
      bOn.textContent = on ? '✔ Xong' : '✏️ Tự vạch nước'; bOn.classList.toggle('on', on); bOn.setAttribute('aria-pressed', on);
      bUndo.hidden = bClr.hidden = !list.length;
      txt.textContent = msg || (on ? (list.length ? 'Đã vạch ' + list.length + ' nước.' : (a.kind === 'move' ? 'Chạm hoặc kéo quân, cho cả hai bên. ' : 'Chạm để đặt thử, hai màu thay phiên. ') + 'Quân thật chưa đi.') : '');
      msg = '';
    }
    function refresh() { ui(); draw(); }
    function clear() { list = []; sel = -1; targets = []; drag = null; }
    function add(m) { list.push(m); sel = -1; targets = []; }
    function place(sq) {
      var v = virtual(), c = list.length ? 3 - list[list.length - 1].c : a.turn();
      if (a.signed) c = list.length ? -list[list.length - 1].c : a.turn();
      if (v.b[sq]) msg = 'Ô này đã có quân.';
      else if (!a.apply(v.b, sq, c)) msg = 'Nước này không hợp lệ.';
      else add({ t: sq, c: c, key: a.key(sq) });
      refresh();
    }
    bOn.onclick = function () { on = !on; sel = -1; targets = []; if (a.toggle) a.toggle(on); refresh(); };
    bUndo.onclick = function () { list.pop(); sel = -1; targets = []; refresh(); };
    bClr.onclick = function () { clear(); refresh(); };

    if (ov) {
      var point = function (e) { var pt = ov.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(ov.getScreenCTM().inverse()); };
      var tryMove = function (from, to) { if (targets.indexOf(to) < 0) return false; add({ f: from, t: to, key: a.key(from, to) }); return true; };
      ov.addEventListener('pointerdown', function (e) {
        if (!on || (e.button || 0) > 0) return; e.preventDefault(); e.stopPropagation();
        var p = point(e), sq = a.at(p.x, p.y); if (sq < 0) return;
        if (a.kind === 'stone') { place(sq); return; }
        if (sel >= 0 && tryMove(sel, sq)) { refresh(); return; }
        var v = virtual().b;
        if (v[sq] && sq !== sel) { sel = sq; targets = a.targets(v, sq); drag = { sq: sq, sx: e.clientX, sy: e.clientY, x: p.x, y: p.y, moved: false }; try { ov.setPointerCapture(e.pointerId); } catch (x) { } }
        else { sel = -1; targets = []; }
        refresh();
      });
      ov.addEventListener('pointermove', function (e) { if (!drag) return; if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) return; var p = point(e); drag.moved = true; drag.x = p.x; drag.y = p.y; draw(); });
      var end = function (e) { if (!drag) return; var d = drag; drag = null; if (d.moved && e.type === 'pointerup') { var p = point(e); tryMove(d.sq, a.at(p.x, p.y)); } refresh(); };
      ov.addEventListener('pointerup', end); ov.addEventListener('pointercancel', end);
    }

    /* theo dõi ván thật: đi đúng dự tính thì giữ phần còn lại, khác thì xoá */
    function poll() {
      var id = a.id(); if (id === null) return;
      var mv = a.moves().slice(), r = a.svg ? a.svg.getBoundingClientRect() : null;
      var now = [String(id), mv.join(), a.hidden(), r ? [r.left, r.top, r.width, r.height].map(Math.round).join() : '', a.flip ? a.flip() : ''].join('|');
      if (now === sig || drag) return; sig = now;
      var grown = id === lastId && mv.length >= lastMoves.length && lastMoves.every(function (m, i) { return m === mv[i]; });
      if (!grown) clear();
      else mv.slice(lastMoves.length).forEach(function (m) { if (list.length && list[0].key === m) list.shift(); else list = []; sel = -1; targets = []; });
      lastId = id; lastMoves = mv;
      refresh();
    }
    setInterval(poll, 200); addEventListener('resize', function () { sig = ''; });
    ui();
    return { on: function () { return on; }, place: place, list: function () { return list; }, color: color };
  };
})();
