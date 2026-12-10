/* Phòng chờ chung: một "mã nhà" do người dùng đặt; ai nhập cùng mã sẽ thấy nhau đang online
   và thấy lời mời vào phòng game đang mở. Đi qua kênh MQTT chuyển tiếp (Net, via 'rly'). */
(function (g) {
  'use strict';
  function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function fam() { return (ls('ht.family', '') || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20); }
  function who() { return (ls('ht.me', '') || ls('rm.name', '') || '').slice(0, 14); }
  function open(f, onMsg, onStatus) {
    if (!g.Net) return null; return g.Net.open({ room: 'fam' + f, app: 'hoanhtam-lobby', via: 'rly', role: 'guest', onMsg: onMsg, onStatus: onStatus || function () { } });
  }
  /* Game gọi khi chủ phòng mở phòng: tự báo lời mời tới phòng chờ (nếu đã đặt mã nhà) */
  function announce(title, url, stillOpen) {
    var f = fam(); if (!f || !g.Net) return function () { };
    var n = open(f, function () { }), t = null, done = false;
    function send() { if (done) return; if (stillOpen && !stillOpen()) { stop(); return; } try { n.send({ t: 'inv', name: who() || 'Ai đó', game: title, url: url, ts: Date.now() }); } catch (e) { } }
    setTimeout(send, 1800); t = setInterval(send, 8000);
    function stop() { done = true; clearInterval(t); try { n.close(); } catch (e) { } }
    return stop;
  }
  g.Lobby = { fam: fam, who: who, open: open, announce: announce };
})(window);
