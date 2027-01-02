/* Đua Thú 3D — xu tích luỹ, sao thành tích, gara (mũ và màu xe), lái bằng nghiêng máy. */
(function () {
  'use strict';
  var T3 = THREE, W, tiltV = 0, on = false;
  var data; try { data = JSON.parse(localStorage.getItem('dt.gara')) || {}; } catch (e) { data = {}; }
  data.coin = data.coin || 0; data.own = data.own || {}; data.hat = data.hat || ''; data.paint = data.paint || ''; data.star = data.star || {};
  function save() { try { localStorage.setItem('dt.gara', JSON.stringify(data)); } catch (e) { } }
  var HATS = [['', '🚫', 'Không mũ', 0], ['non', '🧢', 'Mũ lưỡi trai', 40], ['la', '👒', 'Nón lá', 60], ['tiec', '🥳', 'Mũ tiệc', 80], ['phep', '🎩', 'Mũ ảo thuật', 150], ['vua', '👑', 'Vương miện', 300]];
  var PAINTS = [['', '🎨', 'Màu gốc', 0], ['do', '🔴', 'Đỏ lửa', 50, 0xe02030], ['ngoc', '🟢', 'Xanh ngọc', 50, 0x12b49a], ['dem', '⚫', 'Đen đêm', 120, 0x24243c], ['vang', '🟡', 'Vàng ròng', 250, 0xf0b418], ['tuyet', '⚪', 'Trắng tuyết', 120, 0xe8eef8]];
  var GOAL = ['về nhất', 'ăn từ 20 xu', 'không rơi, không trúng đòn'];
  function lam(c) { return new T3.MeshLambertMaterial({ color: c }); }
  function hat(k) {
    var g = new T3.Group(), add = function (geo, c, y, x, z) { var m = new T3.Mesh(geo, lam(c)); m.position.set(x || 0, y, z || 0); g.add(m); return m; };
    var cyl = function (a, b, h) { return new T3.CylinderGeometry(a, b, h, 24); };
    if (k === 'non') { add(new T3.SphereGeometry(.52, 24, 12, 0, 6.3, 0, 1.57), 0xe0304a, 0); add(new T3.BoxGeometry(.6, .07, .45), 0xe0304a, .04, 0, .62); add(new T3.SphereGeometry(.08, 8, 6), 0xffffff, .54); }
    if (k === 'la') { add(new T3.ConeGeometry(.95, .5, 32), 0xe8cf8a, .2); add(new T3.TorusGeometry(.93, .03, 6, 32), 0xb89450, -.04).rotation.x = 1.5708; }
    if (k === 'tiec') { add(new T3.ConeGeometry(.36, .85, 24), 0x8a4aff, .42); add(new T3.SphereGeometry(.13, 12, 8), 0xffd23e, .9); add(new T3.TorusGeometry(.26, .04, 6, 24), 0xffd23e, .3).rotation.x = 1.5708; }
    if (k === 'phep') { add(cyl(.66, .66, .07), 0x1c1830, 0); add(cyl(.4, .4, .7), 0x1c1830, .36); add(cyl(.42, .42, .14), 0xe0304a, .14); }
    if (k === 'vua') { add(new T3.CylinderGeometry(.46, .4, .3, 24, 1, true), 0xffc832, .14).material.side = T3.DoubleSide; for (var i = 0; i < 6; i++) { var a = i * 1.047; add(new T3.ConeGeometry(.11, .3, 8), 0xffc832, .42, Math.cos(a) * .43, Math.sin(a) * .43); add(new T3.SphereGeometry(.055, 8, 6), i % 2 ? 0x30a0ff : 0xff3060, .15, Math.cos(a + .52) * .45, Math.sin(a + .52) * .45); } }
    return g;
  }
  var X = window.DTX = {
    data: data,
    init: function (w) { W = w; if (localStorage.getItem('dt.tilt') === 'true') X.tilt(true, function () { }); },
    dress: function (c) { var p = PAINTS.filter(function (x) { return x[0] && x[0] === data.paint; })[0]; return p ? Object.assign({}, c, { kart: p[4] }) : c; },
    wear: function (mesh) { if (!data.hat) return; var h = hat(data.hat); h.position.set(0, 2.88, -.2); mesh.root.add(h); },
    stars: function (id) { var s = data.star[id] || 0; return [1, 2, 4].map(function (b) { return s & b ? '⭐' : '☆'; }).join(''); },
    reward: function (r) {
      var bonus = r.mode === 'gio' ? 0 : [0, 30, 18, 12, 6, 3, 2][r.place] || 0, sum = r.coins + bonus, news = [];
      data.coin += sum;
      if (r.mode !== 'gio') {
        var had = data.star[r.track] || 0, now = had | (r.place === 1 ? 1 : 0) | (r.coins >= 20 ? 2 : 0) | (!r.fell && !r.hits && r.place <= 3 ? 4 : 0);
        [1, 2, 4].forEach(function (b, i) { if ((now & b) && !(had & b)) news.push(GOAL[i]); }); data.star[r.track] = now;
      }
      save();
      return '<p style="margin-top:8px">+' + sum + ' 🪙 vào gara' + (news.length ? '<br>⭐ Sao mới: ' + news.join(', ') : '') + '</p>';
    },
    garage: function (done) {
      var ov = document.getElementById('ov'), box = document.getElementById('ovBox');
      function draw(msg) {
        box.innerHTML = '<h2>🎩 Gara</h2><p>Bạn có ' + data.coin + ' 🪙' + (msg ? ' · ' + msg : '') + '</p>';
        [['hat', 'Mũ', HATS], ['paint', 'Màu xe', PAINTS]].forEach(function (g) {
          var h = document.createElement('h3'); h.textContent = g[1]; box.appendChild(h); var row = document.createElement('div'); row.className = 'shop'; box.appendChild(row);
          g[2].forEach(function (it) {
            var id = g[0] + ':' + it[0], owned = !it[3] || data.own[id], b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.className = data[g[0]] === it[0] ? 'on' : ''; b.innerHTML = '<span>' + it[1] + '</span>' + it[2] + '<br>' + (owned ? (data[g[0]] === it[0] ? 'Đang dùng' : 'Dùng') : it[3] + ' 🪙');
            b.onclick = function () { if (!owned) { if (data.coin < it[3]) return draw('Chưa đủ xu'); data.coin -= it[3]; data.own[id] = 1; } data[g[0]] = it[0]; save(); draw(); }; row.appendChild(b);
          });
        });
        var x = document.createElement('button'); x.type = 'button'; x.className = 'pri'; x.id = 'gX'; x.textContent = 'Xong'; x.onclick = function () { ov.hidden = true; done(); }; box.appendChild(x);
      }
      draw(); ov.hidden = false;
    },
    tilt: function (want, cb) {
      function listen() { if (on) return; on = true; addEventListener('deviceorientation', function (e) { var a = screen.orientation ? screen.orientation.angle : (window.orientation || 0), v = a === 90 ? e.beta : a === -90 || a === 270 ? -e.beta : e.gamma; tiltV = Math.max(-1, Math.min(1, (v || 0) / 22)); if (Math.abs(tiltV) < .12) tiltV = 0; }); }
      if (!want) { tiltV = 0; return cb(false); }
      var D = window.DeviceOrientationEvent; if (!D) return cb(false);
      if (D.requestPermission) D.requestPermission().then(function (r) { if (r === 'granted') { listen(); cb(true); } else cb(false); }).catch(function () { cb(false); });
      else { listen(); cb(true); }
    },
    steer: function () { return on ? tiltV : 0; }
  };
})();
