/* Lời người chơi tự dán: chuẩn hóa, ước lượng giờ, và canh giờ từng câu theo chữ máy nghe được */
(function () {
  function fold(t) { return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
  function words(t) { return fold(t).replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean); }
  function lines(txt) {
    var out = [];
    String(txt || '').split(/\r?\n/).forEach(function (row) {
      var t = row.normalize('NFC').replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/^\s*(đk|điệp khúc|verse|chorus|rap|bridge|intro|outro|pre-chorus|hook)\s*\d*\s*[:.\-]?\s*$/i, '').replace(/^\s*(đk|điệp khúc)\s*\d*\s*[:.]\s*/i, '').replace(/\s+/g, ' ').trim();
      if (!words(t).length) return;
      var w = t.split(' '), n = Math.ceil(w.length / 12), size = Math.ceil(w.length / n); // câu quá dài thì chia đôi
      for (var i = 0; i < w.length; i += size) out.push(w.slice(i, i + size).join(' '));
    });
    return out;
  }
  function stamp(t) { var m = Math.floor(t / 60), s = t - m * 60; return '[' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s.toFixed(2) + ']'; }
  function toLrc(L, times, end) { return L.map(function (l, i) { return stamp(times[i]) + ' ' + l; }).join('\n') + '\n' + stamp(end) + ' '; }
  function estimate(L, dur) { // chia đều theo số chữ, chừa đoạn nhạc dạo
    var a = Math.min(20, dur * .08), b = dur * .94, total = 0, acc = 0;
    L.forEach(function (l) { total += words(l).length + 1; });
    var times = L.map(function (l) { var t = a + (b - a) * acc / total; acc += words(l).length + 1; return t; });
    return toLrc(L, times, b);
  }
  // H: [{w,t}] chữ máy nghe được kèm giờ video
  function align(L, H, dur) {
    var A = [];
    L.forEach(function (l, i) { words(l).forEach(function (w, k) { A.push({ w: w, l: i, k: k }); }); });
    H = H.slice().sort(function (x, y) { return x.t - y.t; });
    var n = A.length, m = H.length, i, j, D = [], P = [];
    function score(i, j) { // khớp liền nhiều chữ thì tin hơn một chữ lẻ
      if (A[i].w !== H[j].w) return 0;
      return 1 + (i && j && A[i - 1].w === H[j - 1].w ? 2 : 0) + (i + 1 < n && j + 1 < m && A[i + 1].w === H[j + 1].w ? 2 : 0);
    }
    for (i = 0; i <= n; i++) { D[i] = new Float64Array(m + 1); P[i] = new Uint8Array(m + 1); }
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) {
      var best = D[i - 1][j], p = 1, s = score(i - 1, j - 1);
      if (D[i][j - 1] > best) { best = D[i][j - 1]; p = 2; }
      if (s && D[i - 1][j - 1] + s > best) { best = D[i - 1][j - 1] + s; p = 3; }
      D[i][j] = best; P[i][j] = p;
    }
    var hit = L.map(function () { return []; });
    for (i = n, j = m; i > 0 && j > 0;) {
      if (P[i][j] === 3) { if (score(i - 1, j - 1) > 1) hit[A[i - 1].l].push({ k: A[i - 1].k, t: H[j - 1].t }); i--; j--; }
      else if (P[i][j] === 1) i--; else j--;
    }
    var times = [], last = -1, found = 0;
    for (i = 0; i < L.length; i++) {
      var h = hit[i].reverse(), need = Math.min(2, words(L[i]).length);
      if (h.length >= need) { var t = Math.max(0, h[0].t - h[0].k * .4); if (t > last) { times[i] = last = t; found++; } }
    }
    if (found < Math.max(3, L.length * .3)) return { found: found, lrc: null };
    // câu không nghe được: chia khoảng trống giữa hai câu đã biết theo số chữ
    for (i = 0; i < L.length; i++) {
      if (times[i] !== undefined) continue;
      var a = i - 1, b = i; while (b < L.length && times[b] === undefined) b++;
      var cnt = 0; for (j = i; j < b; j++) cnt += words(L[j]).length;
      var t0 = a < 0 ? Math.max(0, times[b] - cnt * .5) : times[a] + Math.min(words(L[a]).length * .45, (b < L.length ? times[b] - times[a] : 1e9) / 2);
      var t1 = b < L.length ? times[b] : Math.min(dur - 1, t0 + cnt * .6);
      var acc = 0; for (j = i; j < b; j++) { times[j] = t0 + Math.max(0, t1 - t0) * acc / cnt; acc += words(L[j]).length; }
      i = b - 1;
    }
    return { found: found, lrc: toLrc(L, times, Math.min(dur, times[L.length - 1] + 8)) };
  }
  window.LTLOI = { lines: lines, estimate: estimate, align: align, timed: function (t) { return (String(t).match(/^\s*\[\d+:\d+/gm) || []).length >= 4; } };
})();
