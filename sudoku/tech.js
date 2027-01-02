/* Kỹ thuật nâng cao cho luyện tập và gợi ý: cặp ẩn, bộ ba, X-Wing, Y-Wing. Trả về {k, cells, elim:[[ô,mặt nạ]], unit, why}. */
(function () {
  'use strict';
  var D = self.Sd, B = D.BIT;
  function name(i) { return 'hàng ' + (D.ROW[i] + 1) + ' cột ' + (D.COL[i] + 1); }
  function un(u) { return D.UNITS[u].t + ' ' + D.UNITS[u].n; }
  function free(g, u) { return D.UNITS[u].c.filter(function (x) { return !g[x]; }); }
  function sees(a, b) { return D.PEERS[a].indexOf(b) >= 0; }
  var F = {
    hpair: function (g, cd) {
      for (var u = 0; u < D.UNITS.length; u++) for (var a = 1; a <= 9; a++) for (var b = a + 1; b <= 9; b++) {
        var wa = free(g, u).filter(function (x) { return cd[x] & B[a]; }), wb = free(g, u).filter(function (x) { return cd[x] & B[b]; });
        if (wa.length !== 2 || wb.length !== 2 || wa[0] !== wb[0] || wa[1] !== wb[1]) continue;
        var el = wa.filter(function (x) { return cd[x] & ~(B[a] | B[b]); }).map(function (x) { return [x, cd[x] & ~(B[a] | B[b])]; });
        if (el.length) return { k: 'hpair', cells: wa, elim: el, unit: u, why: 'Trong ' + un(u) + ', số ' + a + ' và ' + b + ' chỉ vào được hai ô ' + name(wa[0]) + ' và ' + name(wa[1]) + ', nên hai ô đó bỏ hết số khác.' };
      }
      return null;
    },
    triple: function (g, cd) {
      for (var u = 0; u < D.UNITS.length; u++) {
        var c = free(g, u).filter(function (x) { var n = D.pc(cd[x]); return n === 2 || n === 3; });
        for (var i = 0; i < c.length; i++) for (var j = i + 1; j < c.length; j++) for (var k = j + 1; k < c.length; k++) {
          var m = cd[c[i]] | cd[c[j]] | cd[c[k]]; if (D.pc(m) !== 3) continue;
          var t = [c[i], c[j], c[k]], el = free(g, u).filter(function (x) { return t.indexOf(x) < 0 && (cd[x] & m); }).map(function (x) { return [x, m]; });
          if (el.length) return { k: 'triple', cells: t, elim: el, unit: u, why: 'Ba ô trong ' + un(u) + ' chỉ gồm ba số ' + D.bits(m).join(', ') + ', nên các ô khác ở đó không dùng ba số này.' };
        }
      }
      return null;
    },
    xwing: function (g, cd) {
      for (var o = 0; o < 2; o++) for (var v = 1; v <= 9; v++) {
        var L = []; for (var n = 0; n < 9; n++) { var w = D.UNITS[n * 3 + o].c.filter(function (x) { return !g[x] && (cd[x] & B[v]); }); if (w.length === 2) L.push(w); }
        var cross = o ? D.ROW : D.COL;
        for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) {
          var a = L[i], b = L[j]; if (cross[a[0]] !== cross[b[0]] || cross[a[1]] !== cross[b[1]]) continue;
          var four = a.concat(b), el = [];
          for (var x = 0; x < 81; x++) if (!g[x] && (cd[x] & B[v]) && four.indexOf(x) < 0 && (cross[x] === cross[a[0]] || cross[x] === cross[a[1]])) el.push([x, B[v]]);
          if (el.length) return { k: 'xwing', cells: four, elim: el, unit: (o ? D.COL : D.ROW)[a[0]] * 3 + o, why: 'Số ' + v + ' ở hai ' + (o ? 'cột' : 'hàng') + ' tạo thành hình chữ nhật (X-Wing), nên bị loại khỏi phần còn lại của hai ' + (o ? 'hàng' : 'cột') + ' cắt ngang.' };
        }
      }
      return null;
    },
    ywing: function (g, cd) {
      var two = []; for (var x = 0; x < 81; x++) if (!g[x] && D.pc(cd[x]) === 2) two.push(x);
      for (var i = 0; i < two.length; i++) {
        var p = two[i], arms = two.filter(function (q) { return q !== p && sees(p, q) && D.pc(cd[p] & cd[q]) === 1; });
        for (var a = 0; a < arms.length; a++) for (var b = a + 1; b < arms.length; b++) {
          var q = arms[a], r = arms[b], z = cd[q] & ~cd[p]; if (z !== (cd[r] & ~cd[p]) || (cd[p] & cd[q]) === (cd[p] & cd[r])) continue;
          var el = []; for (var y = 0; y < 81; y++) if (!g[y] && y !== p && y !== q && y !== r && (cd[y] & z) && sees(y, q) && sees(y, r)) el.push([y, z]);
          if (el.length) return { k: 'ywing', cells: [p, q, r], elim: el, unit: D.ROW[p] * 3, why: 'Y-Wing: ô trục ' + name(p) + ' cùng hai ô cánh ' + name(q) + ' và ' + name(r) + ' bảo đảm một trong hai cánh là ' + D.bits(z)[0] + ', nên ô thấy cả hai cánh không thể là số đó.' };
        }
      }
      return null;
    }
  };
  D.adv = function (g, cd, kind) { if (kind) return F[kind](g, cd); for (var k in F) { var r = F[k](g, cd); if (r) return r; } return null; };
})();
