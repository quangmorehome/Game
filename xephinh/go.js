/* Khối gỗ sơn có khuôn mặt, dùng chung cho Khối Rơi và Nhét Hộp. Toạ độ ô: x sang phải, y đi xuống. */
var Go = (function () {
  var COL = ['#2fb8c9', '#f6c02f', '#9a6bd6', '#55b95a', '#ec5548', '#3f7fd9', '#f6892b', '#f3e7d3', '#ef7aa0', '#25a88c', '#d96bb8', '#9cc43a'];
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f); }); return 'rgb(' + c + ')'; }
  function path(cx, cells, x0, y0, s, dy) {
    var has = {}; cells.forEach(function (c) { has[c[0] + ',' + c[1]] = 1; });
    var g = Math.max(1, s * 0.045), r = s * 0.22;
    function rr(x, y, w, h, q) { cx.moveTo(x + q, y); cx.arcTo(x + w, y, x + w, y + h, q); cx.arcTo(x + w, y + h, x, y + h, q); cx.arcTo(x, y + h, x, y, q); cx.arcTo(x, y, x + w, y, q); cx.closePath(); }
    cx.beginPath();
    cells.forEach(function (c) {
      var x = x0 + c[0] * s, y = y0 + c[1] * s + dy, R = has[(c[0] + 1) + ',' + c[1]], D = has[c[0] + ',' + (c[1] + 1)];
      rr(x + g, y + g, s - 2 * g, s - 2 * g, r);
      if (R) { cx.rect(x + s - g - r, y + g, 2 * g + 2 * r, s - 2 * g); }
      if (D) { cx.rect(x + g, y + s - g - r, s - 2 * g, 2 * g + 2 * r); }
      if (R && D && has[(c[0] + 1) + ',' + (c[1] + 1)]) cx.rect(x + s - r, y + s - r, 2 * r, 2 * r);
    });
  }
  /* mood: 'thuc' mắt mở, 'ngu' mắt nhắm, 'vui' cười tít, null không mặt */
  function face(cx, x, y, s, mood, t, seed) {
    var e = s * 0.17, ey = y + s * 0.47, blink = mood === 'thuc' && ((t / 1000 + seed * 1.7) % 4.2) < 0.13;
    cx.strokeStyle = cx.fillStyle = '#3a2418'; cx.lineWidth = Math.max(1.4, s * 0.055); cx.lineCap = 'round';
    [-1, 1].forEach(function (d) {
      var ex = x + s / 2 + d * e;
      cx.beginPath();
      if (mood === 'thuc' && !blink) { cx.arc(ex, ey, s * 0.07, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(ex + s * 0.022, ey - s * 0.025, s * 0.024, 0, 7); cx.fill(); cx.fillStyle = '#3a2418'; }
      else if (mood === 'vui') { cx.arc(ex, ey + s * 0.03, s * 0.075, Math.PI * 1.12, Math.PI * 1.88); cx.stroke(); }
      else { cx.arc(ex, ey - s * 0.03, s * 0.075, Math.PI * 0.15, Math.PI * 0.85); cx.stroke(); }
    });
    cx.beginPath();
    if (mood === 'vui') { cx.arc(x + s / 2, y + s * 0.6, s * 0.1, 0, Math.PI); cx.fill(); }
    else if (mood === 'thuc') { cx.arc(x + s / 2, y + s * 0.65, s * 0.045, 0, 7); cx.fill(); }
    else { cx.arc(x + s / 2, y + s * 0.6, s * 0.065, 0.2 * Math.PI, 0.8 * Math.PI); cx.stroke(); }
    cx.fillStyle = 'rgba(255,90,90,.35)';
    [-1, 1].forEach(function (d) { cx.beginPath(); cx.ellipse(x + s / 2 + d * s * 0.28, y + s * 0.61, s * 0.075, s * 0.045, 0, 0, 7); cx.fill(); });
  }
  function draw(cx, cells, x0, y0, s, col, o) {
    o = o || {};
    cx.save(); if (o.alpha != null) cx.globalAlpha = o.alpha;
    var dep = Math.max(2, s * 0.11);
    if (o.ghost) { path(cx, cells, x0, y0, s, 0); cx.globalAlpha = 0.4; cx.fillStyle = col; cx.fill(); cx.restore(); return; }
    path(cx, cells, x0, y0, s, 0); cx.fillStyle = shade(col, -0.38); cx.fill();            /* cạnh gỗ phía dưới */
    path(cx, cells, x0, y0, s, -dep); cx.fillStyle = col; cx.fill();                        /* mặt sơn */
    cx.save(); cx.clip();
    cells.forEach(function (c) {
      var x = x0 + c[0] * s, y = y0 + c[1] * s - dep, k = (c[0] * 7 + c[1] * 13) & 3;
      cx.strokeStyle = 'rgba(80,40,10,.13)'; cx.lineWidth = Math.max(1, s * 0.03);
      cx.beginPath(); cx.moveTo(x, y + s * (0.3 + k * 0.09)); cx.bezierCurveTo(x + s * 0.35, y + s * (0.18 + k * 0.1), x + s * 0.65, y + s * (0.46 + k * 0.06), x + s, y + s * (0.3 + k * 0.09)); cx.stroke();
      cx.beginPath(); cx.moveTo(x, y + s * 0.8); cx.quadraticCurveTo(x + s * 0.5, y + s * (0.7 + k * 0.05), x + s, y + s * 0.8); cx.stroke();
    });
    cx.restore();
    var has = {}; cells.forEach(function (c) { has[c[0] + ',' + c[1]] = 1; });
    cx.fillStyle = 'rgba(255,255,255,.42)';
    cells.forEach(function (c) { if (!has[c[0] + ',' + (c[1] - 1)]) { cx.beginPath(); cx.ellipse(x0 + c[0] * s + s * 0.38, y0 + c[1] * s - dep + s * 0.16, s * 0.22, s * 0.055, -0.08, 0, 7); cx.fill(); } });
    if (o.mood) {
      var best = cells.slice().sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
      var f = best[(best.length - 1) >> 1];
      face(cx, x0 + f[0] * s, y0 + f[1] * s - dep, s, o.mood, o.t || 0, o.seed || 0);
    }
    cx.restore();
  }
  var AC = null;
  function clack(f, v) {
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      var o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime; o.type = 'triangle';
      o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f * 0.55, n + 0.09);
      g.gain.setValueAtTime(v || 0.16, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.12); o.connect(g); g.connect(AC.destination); o.start(); o.stop(n + 0.13);
    } catch (e) { }
  }
  return { COL: COL, draw: draw, shade: shade, clack: clack };
})();
