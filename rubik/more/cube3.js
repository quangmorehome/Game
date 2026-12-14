/* Cầu nối: trạng thái ô màu (engine N=3, kể cả Mirror/Axis) -> hoán vị mảnh kiểu Kociemba -> TwoPhase */
(function (g) {
  'use strict';
  var RX = g.RX, FI = { U: 0, D: 1, F: 2, B: 3, R: 4, L: 5 };
  var CS = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'], ES = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
  function key(a) { return a.slice().sort().join(''); }
  function slotStickers(P, slot) { // trả về chỉ số các ô theo đúng thứ tự mặt trong tên slot
    var faces = slot.split('').map(function (c) { return FI[c]; }), pcs = P.pieces.filter(function (pc) { var fs = pc.map(function (i) { return P.st[i].face; }); return fs.length === faces.length && faces.every(function (f) { return fs.indexOf(f) >= 0; }); });
    var pc = pcs[0]; return faces.map(function (f) { return pc.filter(function (i) { return P.st[i].face === f; })[0]; });
  }
  function make(P) {
    var cs = CS.map(function (s) { return slotStickers(P, s); }), es = ES.map(function (s) { return slotStickers(P, s); });
    var ch = CS.map(function (s) { return key(s.split('').map(function (c) { return FI[c]; })); }), eh = ES.map(function (s) { return key(s.split('').map(function (c) { return FI[c]; })); });
    return {
      toCubies: function (st) {
        var cp = [], co = [], ep = [], eo = [], i, j;
        for (i = 0; i < 8; i++) { var c = cs[i].map(function (x) { return st[x]; }); j = ch.indexOf(key(c)); if (j < 0) return null; cp[i] = j; var o = 0; for (var k = 0; k < 3; k++) if (c[k] < 2) o = k; co[i] = o; }
        for (i = 0; i < 12; i++) { var e = es[i].map(function (x) { return st[x]; }); j = eh.indexOf(key(e)); if (j < 0) return null; ep[i] = j; eo[i] = e[0] === FI[ES[j][0]] ? 0 : 1; }
        return { cp: cp, co: co, ep: ep, eo: eo };
      }
    };
  }
  g.Cube3 = { make: make };
  if (typeof module !== 'undefined') module.exports = g.Cube3;
})(typeof window !== 'undefined' ? window : globalThis);
