/* Bản đồ khai cuộc 3D. Luật cờ lấy từ trang Cờ vua, tên khai cuộc từ ../book.js */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  fetch('../index.html').then(function (r) { return r.text(); }).then(function (t) {
    var s = document.createElement('script'); s.textContent = t.split('<script id="chsrc">')[1].split('</scr' + 'ipt>')[0]; document.head.appendChild(s); start(self.Chess);
  }).catch(function () { $('name').textContent = 'Không tải được, hãy tải lại trang.'; });

  function start(X) {
    var T = self.THREE, cv = $('c'), ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); }
    catch (e) { $('name').textContent = 'Máy này không hỗ trợ đồ hoạ 3D (WebGL).'; return; }
    ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .1, 100);
    scene.add(new T.HemisphereLight(0xdfe6ff, 0x2a2018, 1.5));
    var sun = new T.DirectionalLight(0xfff0d0, 2.2); sun.position.set(5, 11, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    ['left', 'bottom'].forEach(function (k) { sun.shadow.camera[k] = -6; }); ['right', 'top'].forEach(function (k) { sun.shadow.camera[k] = 6; }); scene.add(sun);
    function mat(c, r, m) { return new T.MeshStandardMaterial({ color: c, roughness: r === undefined ? .55 : r, metalness: m || 0 }); }
    function box(w, h, d, m, x, y, z) { var o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.receiveShadow = true; scene.add(o); return o; }
    var light = mat(0xecdcb4), dark = mat(0x2a3560), squares = [];
    box(9.3, .42, 9.3, mat(0x4a2e14, .6), 0, -.24, 0); box(8.3, .04, 8.3, mat(0xc8922b, .35, .6), 0, -.035, 0);
    function pos3(sq, y) { return new T.Vector3((sq & 7) - 3.5, y || 0, (sq >> 3) - 3.5); }
    for (var q = 0; q < 64; q++) { var p0 = pos3(q), m0 = box(1, .1, 1, (((q >> 3) + (q & 7)) & 1) ? dark : light, p0.x, -.05, p0.z); m0.userData.sq = q; squares.push(m0); }
    /* chữ a-h, 1-8 */
    function textPlane(t, x, z) { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); g.fillStyle = '#f1d58a'; g.font = '700 42px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 32, 34); var o = new T.Mesh(new T.PlaneGeometry(.4, .4), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true })); o.rotation.x = -Math.PI / 2; o.position.set(x, -.02, z); scene.add(o); return o; }
    var coords = []; for (var i = 0; i < 8; i++) { coords.push(textPlane('abcdefgh'[i], i - 3.5, 4.4), textPlane('abcdefgh'[i], i - 3.5, -4.4), textPlane(String(8 - i), -4.4, i - 3.5), textPlane(String(8 - i), 4.4, i - 3.5)); }

    /* quân cờ tự dựng */
    var wm = mat(0xf4ead2, .35), bm = mat(0x23263a, .3, .25), gm = mat(0xd9a93e, .3, .7);
    function lathe(pts) { return new T.LatheGeometry(pts.map(function (a) { return new T.Vector2(a[0], a[1]); }), 28); }
    var BASE = [[0, 0], [.34, 0], [.34, .08], [.28, .11], [.3, .15], [.22, .2]];
    var BODY = { 1: [[.13, .42], [.2, .46], [.1, .5], [0, .5]], 3: [[.11, .66], [.2, .7], [.1, .74], [.17, .86], [.13, 1], [0, 1.08]], 4: [[.19, .28], [.18, .66], [.27, .7], [.27, .9], [.19, .9], [.19, .82], [0, .82]], 5: [[.11, .82], [.22, .86], [.12, .9], [.25, 1.14], [0, 1.08]], 6: [[.12, .86], [.23, .9], [.13, .94], [.22, 1.16], [0, 1.2]], 2: [[.2, .28], [0, .28]] };
    var geo = {}; for (var t = 1; t <= 6; t++) geo[t] = lathe(BASE.concat(BODY[t]));
    var horse = new T.Shape(); [[-.2, 0], [.22, 0], [.2, .22], [.05, .38], [.3, .34], [.34, .46], [.16, .66], [.06, .72], [.04, .84], [-.06, .72], [-.2, .62], [-.26, .36]].forEach(function (a, k) { horse[k ? 'lineTo' : 'moveTo'](a[0], a[1]); });
    var hg = new T.ExtrudeGeometry(horse, { depth: .24, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }); hg.translate(0, 0, -.12);
    function part(g, m, y, group) { var o = new T.Mesh(g, m); o.position.y = y || 0; o.castShadow = true; group.add(o); return o; }
    var ball = new T.SphereGeometry(.13, 20, 14), tiny = new T.SphereGeometry(.07, 14, 10);
    function piece(v) {
      var t = Math.abs(v), m = v > 0 ? wm : bm, g = new T.Group(); part(geo[t], m, 0, g);
      if (t === 1) part(ball, m, .6, g);
      if (t === 2) { var h = part(hg, m, .26, g); h.rotation.y = v > 0 ? .5 : Math.PI - .5; h.scale.setScalar(1.12); }
      if (t === 3) part(tiny, gm, 1.12, g);
      if (t === 5) part(ball, gm, 1.18, g).scale.setScalar(.75);
      if (t === 6) { part(new T.BoxGeometry(.07, .28, .07), gm, 1.32, g); part(new T.BoxGeometry(.2, .07, .07), gm, 1.34, g); }
      return g;
    }

    var moves = [], pos, sel = -1, legal = [], info, pieces = new T.Group(), marks = new T.Group(), roads = new T.Group(), labs = [], beads = [], wander = 0, anim = null;
    scene.add(pieces, marks, roads);
    function replay(n) { var p = X.fromFEN(X.START_FEN), sans = [], names = [], i, m; for (i = 0; i < n; i++) { m = X.parseMove(p, moves[i]); sans.push(X.san(p, m)); X.make(p, m); names.push(self.BOOK.look(moves.slice(0, i + 1)).name); } return { pos: p, sans: sans, names: names }; }
    function clear(g) { while (g.children.length) { var o = g.children[0]; g.remove(o); if (o.userData.own) o.geometry.dispose(); } }
    function flat(g, color, op, sq, y) { var o = new T.Mesh(g, new T.MeshBasicMaterial({ color: color, transparent: true, opacity: op, depthWrite: false })); o.userData.own = true; o.rotation.x = -Math.PI / 2; o.position.copy(pos3(sq, y || .012)); marks.add(o); }
    function drawMarks() {
      clear(marks);
      if (moves.length) { var l = moves[moves.length - 1]; [l.slice(0, 2), l.slice(2, 4)].forEach(function (s) { flat(new T.PlaneGeometry(1, 1), 0xffd640, .45, X.sqFrom(s), .006); }); }
      if (sel >= 0) { flat(new T.PlaneGeometry(1, 1), 0x46c27c, .6, sel); legal.forEach(function (m) { var to = X.mt(m); flat(pos.b[to] ? new T.RingGeometry(.4, .49, 32) : new T.CircleGeometry(.15, 24), 0x46e68c, .9, to); }); }
    }
    function drawRoads() {
      clear(roads); beads = []; labs = []; $('labels').innerHTML = '';
      info.next.slice(0, 5).forEach(function (n, k) {
        var a = pos3(X.sqFrom(n.uci.slice(0, 2)), .25), b = pos3(X.sqFrom(n.uci.slice(2, 4)), .15), mid = a.clone().lerp(b, .5); mid.y = 1.5 + a.distanceTo(b) * .25 + k * .12;
        var cur = new T.QuadraticBezierCurve3(a, mid, b), col = k ? 0xe9c98f : 0xa855f7;
        var tube = new T.Mesh(new T.TubeGeometry(cur, 40, k ? .025 : .05, 8), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: k ? .7 : .95 })); tube.userData.own = true; roads.add(tube);
        var cone = new T.Mesh(new T.ConeGeometry(k ? .09 : .13, .26, 16), new T.MeshBasicMaterial({ color: col })); cone.userData.own = true; cone.position.copy(cur.getPoint(.97)); cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), cur.getTangent(.97)); roads.add(cone);
        var bead = new T.Mesh(new T.SphereGeometry(k ? .055 : .08, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff })); bead.userData.own = true; roads.add(bead); beads.push({ m: bead, c: cur, o: k * .17 });
        var el = document.createElement('button'), bb = document.createElement('b'); el.type = 'button'; el.className = 'lab' + (k ? '' : ' top'); bb.textContent = n.san; el.appendChild(bb); if (!k || cv.clientWidth > 600) el.appendChild(document.createTextNode(short(n.name))); el.onclick = function () { go(n.uci); };
        $('labels').appendChild(el); labs.push({ el: el, p: cur.getPoint(.55) });
      });
    }
    function short(s) { var a = s.split(/[:,]/), t = a.length > 1 ? a[a.length - 1].trim() : s; return t.length > 30 ? t.slice(0, 29) + '…' : t; }
    function setPieces() { ren.shadowMap.needsUpdate = true; clear(pieces); for (var s = 0; s < 64; s++) if (pos.b[s]) { var g = piece(pos.b[s]); g.position.copy(pos3(s)); g.userData.sq = s; pieces.add(g); } }
    function row(cls, parts, fn) { var b = document.createElement('button'); b.type = 'button'; parts.forEach(function (p) { var e = document.createElement(p[0]); e.textContent = p[1]; if (p[2]) e.style.width = p[2]; b.appendChild(e); }); b.onclick = fn; return b; }
    function update(animate) {
      var r = replay(moves.length); pos = r.pos; sel = -1; legal = [];
      info = self.BOOK.look(moves);
      info.next.forEach(function (n) { n.san = X.san(pos, X.parseMove(pos, n.uci)); });
      setPieces(); drawMarks(); drawRoads();
      if (animate && moves.length) { var u = moves[moves.length - 1], to = X.sqFrom(u.slice(2, 4)), g = pieces.children.filter(function (c) { return c.userData.sq === to; })[0]; if (g) { anim = { g: g, a: pos3(X.sqFrom(u.slice(0, 2))), b: pos3(to), t: performance.now() }; g.position.copy(anim.a); } }
      $('name').textContent = info.name || (moves.length ? 'Ngoài sách' : 'Thế khởi đầu');
      var st = X.status(pos);
      $('line').textContent = (info.eco && info.name ? info.eco + ' · ' : '') + (st.over ? (st.mate ? 'Chiếu bí!' : 'Hòa.') : (pos.side > 0 ? 'Trắng' : 'Đen') + ' đi.');
      $('nMoves').textContent = moves.length; $('nAhead').textContent = info.next.reduce(function (s, n) { return s + n.count; }, 0).toLocaleString('vi-VN');
      $('sug').hidden = !info.next.length; if (info.next.length) { $('sugMove').textContent = info.next[0].san; $('sugName').textContent = info.next[0].name; }
      var R = $('roads'), max = info.next.length ? info.next[0].count : 1; R.innerHTML = '';
      info.next.forEach(function (n) { R.appendChild(row('', [['b', n.san], ['span', n.name], ['small', n.count + ' biến'], ['i', '', Math.max(3, n.count / max * 100) + '%']], function () { go(n.uci); })); });
      if (!info.next.length) R.textContent = 'Đã hết đường trong sách. Bạn vẫn đi tiếp được.';
      var H = $('route'); H.innerHTML = '';
      r.sans.forEach(function (s, k) { H.appendChild(row('', [['b', (k % 2 ? Math.floor(k / 2) + 1 + '… ' : k / 2 + 1 + '. ') + s], ['span', r.names[k] || '']], function () { stop(); moves = moves.slice(0, k + 1); update(); })); });
      $('undo').disabled = !moves.length;
    }
    function go(u) { var m = X.parseMove(pos, u); if (m < 0) return; stop(); moves.push(X.moveStr(m)); update(true); }
    function stop() { if (wander) { clearInterval(wander); wander = 0; $('wander').textContent = 'Dạo chơi'; } }
    $('wander').onclick = function () {
      if (wander) return stop();
      $('wander').textContent = '⏸ Dừng';
      function step() {
        var total = info.next.reduce(function (s, n) { return s + n.count; }, 0); if (!total) return stop();
        var x = Math.random() * total, i = 0; while (x >= info.next[i].count) x -= info.next[i++].count;
        moves.push(info.next[i].uci); update(true);
      }
      step(); wander = setInterval(step, 1800);
    };
    $('take').onclick = function () { if (info.next.length) go(info.next[0].uci); };
    $('undo').onclick = function () { stop(); moves.pop(); update(); };
    $('reset').onclick = function () { stop(); moves = []; update(); };
    var FAMOUS = [['Ý', 'e2e4 e7e5 g1f3 b8c6 f1c4'], ['Tây Ban Nha', 'e2e4 e7e5 g1f3 b8c6 f1b5'], ['Sicilia Najdorf', 'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6'], ['Phòng thủ Pháp', 'e2e4 e7e6 d2d4 d7d5'], ['Caro-Kann', 'e2e4 c7c6 d2d4 d7d5'], ['Gambit Hậu', 'd2d4 d7d5 c2c4'], ['Ấn Độ Vua', 'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6'], ['Gambit Vua', 'e2e4 e7e5 f2f4'], ['Khai cuộc Anh', 'c2c4'], ['London', 'd2d4 d7d5 c1f4']];
    FAMOUS.forEach(function (f) { $('famous').appendChild(row('', [['span', f[0]]], function () { stop(); moves = f[1].split(' '); update(true); })); });
    $('playOn').onclick = function () { try { localStorage.setItem('ch.save.two', JSON.stringify({ moves: moves })); } catch (e) { } location.href = '../#two'; };

    /* xoay, phóng, chạm ô */
    var yaw = 0, goal = null, home = innerWidth < 600 ? 1.02 : .86, pitch = home, zoom = 1, ptr = {}, moved = 0, pinch = 0, flipped = false;
    function place() {
      var w = cv.clientWidth, h = cv.clientHeight, d = 17.5 * Math.max(1, .98 * h / w) * zoom;
      cam.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(0, .1, 0);
      $('needle').style.transform = 'rotate(' + (yaw * 180 / Math.PI) + 'deg)';
    }
    function size() { var w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * ren.getPixelRatio()) || cv.height !== Math.round(h * ren.getPixelRatio())) { ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } }
    $('compass').onclick = function () { flipped = false; goal = Math.round(yaw / (2 * Math.PI)) * 2 * Math.PI; pitch = home; zoom = 1; };
    $('flip').onclick = function () { flipped = !flipped; goal = Math.round(yaw / (2 * Math.PI)) * 2 * Math.PI + (flipped ? Math.PI : 0); };
    var ray = new T.Raycaster();
    function tap(e) {
      var r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
      var hit = ray.intersectObjects(squares.concat(pieces.children), true)[0]; if (!hit) return;
      var o = hit.object; while (o && o.userData.sq === undefined) o = o.parent; if (!o) return;
      var sq = o.userData.sq, cand = legal.filter(function (m) { return X.mt(m) === sq; });
      if (cand.length) return go(X.moveStr(cand[0])); // phong cấp: lấy Hậu (đứng đầu danh sách)
      stop(); var v = pos.b[sq]; if (v && (v > 0) === (pos.side > 0) && sel !== sq) { sel = sq; legal = X.legalFrom(pos, sq); } else { sel = -1; legal = []; }
      drawMarks();
    }
    cv.addEventListener('pointerdown', function (e) { ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } if (Object.keys(ptr).length === 1) moved = 0; else { moved = 99; pinch = 0; } });
    cv.addEventListener('pointermove', function (e) {
      var p = ptr[e.pointerId]; if (!p) return; var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; var ids = Object.keys(ptr);
      if (ids.length >= 2) { var a = ptr[ids[0]], b = ptr[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoom = Math.max(.6, Math.min(1.5, zoom * pinch / d)); pinch = d; return; }
      moved += Math.abs(dx) + Math.abs(dy); if (moved > 8) { goal = null; yaw -= dx * .008; pitch = Math.max(.35, Math.min(1.45, pitch + dy * .006)); }
    });
    function up(e) { if (!ptr[e.pointerId]) return; delete ptr[e.pointerId]; pinch = 0; if (e.type === 'pointerup' && moved <= 8) tap(e); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { e.preventDefault(); zoom = Math.max(.6, Math.min(1.5, zoom * (e.deltaY > 0 ? 1.08 : .93))); }, { passive: false });

    var still = matchMedia('(prefers-reduced-motion: reduce)').matches, v3 = new T.Vector3();
    var last = 0;
    function frame(now) {
      requestAnimationFrame(frame); if (now - last < 32) return; last = now;
      if (anim) ren.shadowMap.needsUpdate = true;
      size(); if (goal !== null) { yaw += (goal - yaw) * (still ? 1 : .14); if (Math.abs(goal - yaw) < .002) { yaw = goal; goal = null; } } place();
      coords.forEach(function (c) { c.rotation.z = Math.cos(yaw) < 0 ? Math.PI : 0; });
      if (anim) { var k = Math.min(1, (now - anim.t) / 420), e = k * k * (3 - 2 * k); anim.g.position.lerpVectors(anim.a, anim.b, e); anim.g.position.y = Math.sin(Math.PI * k) * .6; if (k === 1) anim = null; }
      beads.forEach(function (b) { b.m.position.copy(b.c.getPoint(still ? .5 : (now / 1600 + b.o) % 1)); });
      ren.render(scene, cam);
      var w = cv.clientWidth, h = cv.clientHeight, used = [];
      labs.forEach(function (l) {
        v3.copy(l.p).project(cam); var half = l.el.offsetWidth / 2, x = Math.max(half + 4, Math.min(w - half - 4, (v3.x + 1) / 2 * w)), y = Math.max(34, (1 - v3.y) / 2 * h), i = 0;
        while (i < used.length) { var u = used[i]; if (Math.abs(x - u.x) < half + u.half && Math.abs(y - u.y) < 27) { y = u.y + 28; i = 0; } else i++; }
        used.push({ x: x, y: y, half: half }); l.el.style.left = x + 'px'; l.el.style.top = y + 'px';
      });
    }

    /* bưu thiếp */
    var blob = null, caption = '';
    $('post').onclick = function () {
      stop(); ren.render(scene, cam);
      var c = document.createElement('canvas'), g = c.getContext('2d'), W = 1080, H = 1350, r = replay(moves.length); c.width = W; c.height = H;
      g.fillStyle = '#0f1326'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a93e'; g.lineWidth = 8; g.strokeRect(24, 24, W - 48, H - 48);
      var bw = 1000, bh = 860, k = Math.min(bw / cv.width, bh / cv.height); g.drawImage(cv, (W - cv.width * k) / 2, 60 + (bh - cv.height * k) / 2, cv.width * k, cv.height * k);
      function wrap(text, y, font, col, lh, max) { g.font = font; g.fillStyle = col; var words = text.split(' '), line = '', n = 0; words.forEach(function (w) { if (line && g.measureText(line + ' ' + w).width > W - 140) { if (n < max) g.fillText(line, 70, y + n * lh); n++; line = w; } else line = line ? line + ' ' + w : w; }); if (n < max) g.fillText(line, 70, y + n * lh); return y + Math.min(n + 1, max) * lh; }
      var name = info.name || (moves.length ? 'Ngoài sách' : 'Thế khởi đầu'), pgn = r.sans.map(function (s, i) { return (i % 2 ? '' : i / 2 + 1 + '. ') + s; }).join(' ');
      var y = wrap(name, 990, '700 56px system-ui,sans-serif', '#f6d77a', 66, 3); wrap(pgn || 'Chưa đi nước nào', y + 12, '32px system-ui,sans-serif', '#eceef4', 42, 4);
      g.font = '26px system-ui,sans-serif'; g.fillStyle = '#9aa2b6'; g.fillText('Hoành Tâm Điện · Bản đồ khai cuộc', 70, H - 56);
      caption = name + (pgn ? ': ' + pgn : ''); $('pcImg').src = c.toDataURL('image/png'); c.toBlob(function (b) { blob = b; }); $('pc').hidden = false;
    };
    $('pcClose').onclick = function () { $('pc').hidden = true; };
    $('pcSave').onclick = function () {
      if (!blob) return; var f = new File([blob], 'khai-cuoc.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () { }); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'khai-cuoc.png'; a.click();
    };
    $('pcCap').onclick = function () { var b = this; function no() { $('pcMsg').textContent = caption; } if (navigator.clipboard) navigator.clipboard.writeText(caption).then(function () { b.textContent = '✔ Đã chép'; setTimeout(function () { b.textContent = 'Chép chú thích'; }, 1500); }, no); else no(); };

    update(); requestAnimationFrame(frame);
    window.__atlas = { get moves() { return moves; }, go: go };
  }
})();
