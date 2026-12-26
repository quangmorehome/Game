/* Sách khai cuộc: tra tên theo thế cờ (kể cả đảo thứ tự nước) và các hướng đi tiếp đã có tên. */
(function () {
  'use strict';
  var tree = null;
  /* tên tiếng Việt cho các khai cuộc lớn; phần biến thể giữ tên quốc tế */
  var VI = [['Sicilian Defense', 'Phòng thủ Sicilia'], ['French Defense', 'Phòng thủ Pháp'], ['Caro-Kann Defense', 'Phòng thủ Caro-Kann'], ['Italian Game', 'Khai cuộc Ý'], ['Ruy Lopez', 'Khai cuộc Tây Ban Nha'],
    ["Queen's Gambit Declined", 'Gambit Hậu từ chối'], ["Queen's Gambit Accepted", 'Gambit Hậu chấp nhận'], ["Queen's Gambit", 'Gambit Hậu'], ["King's Gambit", 'Gambit Vua'], ["King's Indian Defense", 'Phòng thủ Ấn Độ Vua'], ["Queen's Indian Defense", 'Phòng thủ Ấn Độ Hậu'],
    ['Nimzo-Indian Defense', 'Phòng thủ Nimzo-Ấn'], ['Indian Defense', 'Phòng thủ Ấn Độ'], ['Slav Defense', 'Phòng thủ Slav'], ['Semi-Slav Defense', 'Phòng thủ Bán Slav'], ['Grünfeld Defense', 'Phòng thủ Grünfeld'], ['Dutch Defense', 'Phòng thủ Hà Lan'],
    ['Scandinavian Defense', 'Phòng thủ Scandinavia'], ["Alekhine Defense", 'Phòng thủ Alekhine'], ['Pirc Defense', 'Phòng thủ Pirc'], ['Modern Defense', 'Phòng thủ Hiện đại'], ["Petrov's Defense", 'Phòng thủ Petrov'], ['Philidor Defense', 'Phòng thủ Philidor'], ['Benoni Defense', 'Phòng thủ Benoni'],
    ['English Opening', 'Khai cuộc Anh'], ['Scotch Game', 'Khai cuộc Scotland'], ['Vienna Game', 'Khai cuộc Vienna'], ['Four Knights Game', 'Khai cuộc Bốn Mã'], ["Bishop's Opening", 'Khai cuộc Tượng'], ["King's Pawn Game", 'Khai cuộc Tốt Vua'], ["Queen's Pawn Game", 'Khai cuộc Tốt Hậu'],
    ['Zukertort Opening', 'Khai cuộc Zukertort'], ['Réti Opening', 'Khai cuộc Réti'], ['Catalan Opening', 'Khai cuộc Catalan'], ['Bird Opening', 'Khai cuộc Bird']];
  function vi(n) { for (var i = 0; i < VI.length; i++) if (n === VI[i][0] || n.indexOf(VI[i][0] + ':') === 0 || n.indexOf(VI[i][0] + ',') === 0) return VI[i][1] + n.slice(VI[i][0].length); return n; }
  function build() {
    var X = self.Chess, map = new Map();
    function node(k) { var n = map.get(k); if (!n) { n = { name: null, eco: '', next: {} }; map.set(k, n); } return n; }
    self.ECO.split('\n').forEach(function (line) {
      var a = line.split('|'), mv = a[2].split(' '), p = X.fromFEN(X.START_FEN), cur = node(X.posKey(p)), i, m, e;
      for (i = 0; i < mv.length; i++) {
        m = X.parseMove(p, mv[i]); X.make(p, m);
        e = cur.next[mv[i]] || (cur.next[mv[i]] = { n: 0, name: a[1], eco: a[0], len: mv.length, to: null });
        e.n++; if (mv.length < e.len) { e.len = mv.length; e.name = a[1]; e.eco = a[0]; }
        cur = node(X.posKey(p)); e.to = cur;
      }
      cur.name = a[1]; cur.eco = a[0];
    });
    return map;
  }
  self.BOOK = {
    vi: vi,
    /* moves: chuỗi nước của ván, ví dụ ['e2e4','c7c5'] */
    look: function (moves) {
      if (!self.ECO) return null;
      if (!tree) tree = build();
      var X = self.Chess, p = X.fromFEN(X.START_FEN), n = tree.get(X.posKey(p)), name = null, eco = '', i, m;
      for (i = 0; i < moves.length; i++) {
        m = X.parseMove(p, moves[i]); if (m < 0) break; X.make(p, m); n = tree.get(X.posKey(p));
        if (n && n.name) { name = n.name; eco = n.eco; }
      }
      var next = n ? Object.keys(n.next).map(function (u) { var e = n.next[u]; return { uci: u, count: e.n, name: vi((e.to && e.to.name) || e.name) }; }).sort(function (a, b) { return b.count - a.count; }) : [];
      return { name: name ? vi(name) : null, eco: eco, next: next, inBook: !!n };
    }
  };
})();
