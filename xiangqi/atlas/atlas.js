/* Bản đồ khai cuộc cờ tướng 3D. Luật lấy từ trang Cờ tướng, sách từ ../book.js, hình quân từ ../art */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  fetch('../index.html').then(function (r) { return r.text(); }).then(function (t) {
    var s = document.createElement('script'); s.textContent = t.split('<script id="xqsrc">')[1].split('</scr' + 'ipt>')[0]; document.head.appendChild(s); start(self.XQ);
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
    function pos3(sq, y) { return new T.Vector3(sq % 9 - 4, y || 0, ((sq / 9) | 0) - 4.5); }
    var aniso = ren.capabilities.getMaxAnisotropy();
    function tex(c) { var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t; }
    function img(src, done) { var i = new Image(); i.onload = function () { done(i); ren.shadowMap.needsUpdate = true; }; i.src = src; }

    /* mặt bàn: ảnh bàn cờ của game + đường kẻ, cùng kích thước như bàn 2D */
    var S = 60, M = 62, BW = 604, BH = 664, bc = document.createElement('canvas'); bc.width = BW * 2; bc.height = BH * 2;
    var bg = bc.getContext('2d'), btex = tex(bc);
    function paintBoard(im) {
      bg.setTransform(2, 0, 0, 2, 0, 0); if (im) bg.drawImage(im, 0, 0, BW, BH); else { bg.fillStyle = '#e3c58a'; bg.fillRect(0, 0, BW, BH); }
      function X_(c) { return M + c * S; } function Y_(r) { return M + r * S; }
      function seg(c1, r1, c2, r2) { bg.moveTo(X_(c1), Y_(r1)); bg.lineTo(X_(c2), Y_(r2)); }
      bg.strokeStyle = '#4a2d0c'; bg.lineWidth = 2; bg.beginPath(); var i;
      for (i = 0; i < 10; i++) seg(0, i, 8, i);
      seg(0, 0, 0, 9); seg(8, 0, 8, 9); for (i = 1; i < 8; i++) { seg(i, 0, i, 4); seg(i, 5, i, 9); }
      seg(3, 0, 5, 2); seg(5, 0, 3, 2); seg(3, 7, 5, 9); seg(5, 7, 3, 9); bg.stroke();
      bg.fillStyle = '#5b3a0e'; bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.font = '700 30px "Noto Serif TC",KaiTi,STKaiti,serif';
      bg.fillText('楚　河', X_(2), Y_(4.5)); bg.fillText('漢　界', X_(6), Y_(4.5));
      btex.needsUpdate = true;
    }
    paintBoard(); img('../art/board.webp', paintBoard);
    var side = mat(0x4a2e14, .6), base = new T.Mesh(new T.BoxGeometry(BW / S, .42, BH / S), side); base.position.y = -.23; base.receiveShadow = true; scene.add(base);
    var top = new T.Mesh(new T.PlaneGeometry(BW / S, BH / S), new T.MeshStandardMaterial({ map: btex, roughness: .7 })); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; scene.add(top);
    var squares = [], hidden = new T.MeshBasicMaterial({ visible: false });
    for (var q = 0; q < 90; q++) { var m0 = new T.Mesh(new T.PlaneGeometry(1, 1), hidden); m0.rotation.x = -Math.PI / 2; m0.position.copy(pos3(q, .005)); m0.userData.sq = q; scene.add(m0); squares.push(m0); }
    /* số cột hai bên */
    var coords = [];
    function textPlane(t, x, z) { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); g.fillStyle = '#5b3a0e'; g.font = '700 40px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 32, 34); var o = new T.Mesh(new T.PlaneGeometry(.42, .42), new T.MeshBasicMaterial({ map: tex(c), transparent: true })); o.rotation.x = -Math.PI / 2; o.position.set(x, .004, z); scene.add(o); return o; }
    for (var i = 0; i < 9; i++) coords.push(textPlane(String(i + 1), i - 4, -5.12), textPlane(String(9 - i), i - 4, 5.12));

    /* quân: khối tròn viền vàng, mặt trên là đúng hình quân của game (chỉ căn khung, không vẽ lại) */
    var gold = mat(0xc8922b, .35, .65), disc = new T.CylinderGeometry(.43, .45, .2, 40), face = new T.CircleGeometry(.455, 48), faces = {}, tops = [];
    function faceMat(name) {
      if (faces[name]) return faces[name];
      var c = document.createElement('canvas'); c.width = c.height = 256; var t = tex(c);
      /* hình gốc 256px, mặt quân nằm quanh tâm (128, 127.5) */
      img('../art/' + name + '.webp', function (im) { c.getContext('2d').drawImage(im, 21, 20.5, 214, 214, 0, 0, 256, 256); t.needsUpdate = true; });
      return (faces[name] = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .4 }));
    }
    var style = 'han'; try { style = localStorage.getItem('xq.piece') || 'han'; } catch (e) { } style = style.indexOf('vi') >= 0 ? 'vi' : 'han';
    function piece(v) {
      var t = Math.abs(v), g = new T.Group(), d = new T.Mesh(disc, gold); d.position.y = .1; d.castShadow = true; g.add(d);
      var f = new T.Mesh(face, faceMat((style === 'han' ? 'h' : 'v') + t + (v > 0 ? 'r' : 'b'))); f.rotation.x = -Math.PI / 2; f.position.y = .205; g.add(f); tops.push(f);
      return g;
    }

    var moves = [], pos, sel = -1, legal = [], info, pieces = new T.Group(), marks = new T.Group(), roads = new T.Group(), labs = [], beads = [], wander = 0, anim = null;
    scene.add(pieces, marks, roads);
    function nums(list) { return list.map(function (u) { return X.parseMove(u); }); }
    function replay(n) { var p = X.fromFEN(X.START_FEN), sans = [], names = [], i, m; for (i = 0; i < n; i++) { m = X.parseMove(moves[i]); sans.push(X.notation(p, m)); X.make(p, m); names.push(self.XQBOOK.look(nums(moves.slice(0, i + 1))).name); } return { pos: p, sans: sans, names: names }; }
    function sqOf(s) { return X.parseMove(s + s) & 127; }
    function clear(g) { while (g.children.length) { var o = g.children[0]; g.remove(o); if (o.userData.own) o.geometry.dispose(); } }
    function flat(g, color, op, sq, y) { var o = new T.Mesh(g, new T.MeshBasicMaterial({ color: color, transparent: true, opacity: op, depthWrite: false })); o.userData.own = true; o.rotation.x = -Math.PI / 2; o.position.copy(pos3(sq, y || .014)); marks.add(o); }
    function drawMarks() {
      clear(marks);
      if (moves.length) { var l = moves[moves.length - 1]; [l.slice(0, 2), l.slice(2, 4)].forEach(function (s) { flat(new T.PlaneGeometry(1, 1), 0xffd640, .45, sqOf(s), .01); }); }
      if (sel >= 0) { flat(new T.RingGeometry(.46, .56, 40), 0x2fd1ff, 1, sel); legal.forEach(function (m) { var to = m >> 7; flat(pos.b[to] ? new T.RingGeometry(.47, .57, 40) : new T.CircleGeometry(.15, 24), 0x14b866, .95, to); }); }
    }
    function drawRoads() {
      clear(roads); beads = []; labs = []; $('labels').innerHTML = '';
      info.next.slice(0, 5).forEach(function (n, k) {
        var a = pos3(sqOf(n.uci.slice(0, 2)), .25), b = pos3(sqOf(n.uci.slice(2, 4)), .15), mid = a.clone().lerp(b, .5); mid.y = 1.5 + a.distanceTo(b) * .25 + k * .12;
        var cur = new T.QuadraticBezierCurve3(a, mid, b), col = k ? 0xe9c98f : 0xa855f7;
        var tube = new T.Mesh(new T.TubeGeometry(cur, 40, k ? .025 : .05, 8), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: k ? .7 : .95 })); tube.userData.own = true; roads.add(tube);
        var cone = new T.Mesh(new T.ConeGeometry(k ? .09 : .13, .26, 16), new T.MeshBasicMaterial({ color: col })); cone.userData.own = true; cone.position.copy(cur.getPoint(.97)); cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), cur.getTangent(.97)); roads.add(cone);
        var bead = new T.Mesh(new T.SphereGeometry(k ? .055 : .08, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff })); bead.userData.own = true; roads.add(bead); beads.push({ m: bead, c: cur, o: k * .17 });
        var el = document.createElement('button'), bb = document.createElement('b'); el.type = 'button'; el.className = 'lab' + (k ? '' : ' top'); bb.textContent = n.san; el.appendChild(bb); if (!k || cv.clientWidth > 600) el.appendChild(document.createTextNode(short(n.name))); el.onclick = function () { go(n.uci); };
        if (!k || cv.clientWidth > 600) { $('labels').appendChild(el); labs.push({ el: el, p: cur.getPoint(.55) }); }
      });
    }
    function short(s) { var a = s.split(/[:,]/), t = a.length > 1 ? a[a.length - 1].trim() : s; return t.length > 30 ? t.slice(0, 29) + '…' : t; }
    function setPieces() { ren.shadowMap.needsUpdate = true; clear(pieces); tops = []; for (var s = 0; s < 90; s++) if (pos.b[s]) { var g = piece(pos.b[s]); g.position.copy(pos3(s)); g.userData.sq = s; pieces.add(g); } }
    function row(cls, parts, fn) { var b = document.createElement('button'); b.type = 'button'; parts.forEach(function (p) { var e = document.createElement(p[0]); e.textContent = p[1]; if (p[2]) e.style.width = p[2]; b.appendChild(e); }); b.onclick = fn; return b; }
    function update(animate) {
      var r = replay(moves.length); pos = r.pos; sel = -1; legal = [];
      info = self.XQBOOK.look(nums(moves));
      info.next.forEach(function (n) { n.san = X.notation(pos, X.parseMove(n.uci)); });
      setPieces(); drawMarks(); drawRoads();
      if (animate && moves.length) { var u = moves[moves.length - 1], to = sqOf(u.slice(2, 4)), g = pieces.children.filter(function (c) { return c.userData.sq === to; })[0]; if (g) { anim = { g: g, a: pos3(sqOf(u.slice(0, 2))), b: pos3(to), t: performance.now() }; g.position.copy(anim.a); } }
      $('name').textContent = info.name || (moves.length ? 'Ngoài sách' : 'Thế khởi đầu');
      var st = X.status(pos);
      $('line').textContent = st.over ? (st.mate ? 'Chiếu bí!' : 'Hết nước đi.') : (pos.side > 0 ? 'Đỏ' : 'Đen') + ' đi.';
      $('nMoves').textContent = moves.length; $('nAhead').textContent = info.next.reduce(function (s, n) { return s + n.count; }, 0).toLocaleString('vi-VN');
      $('sug').hidden = !info.next.length; if (info.next.length) { $('sugMove').textContent = info.next[0].san; $('sugName').textContent = info.next[0].name; }
      var R = $('roads'), max = info.next.length ? info.next[0].count : 1; R.innerHTML = '';
      info.next.forEach(function (n) { R.appendChild(row('', [['b', n.san], ['span', n.name], ['small', n.count + ' biến'], ['i', '', Math.max(3, n.count / max * 100) + '%']], function () { go(n.uci); })); });
      if (!info.next.length) R.textContent = 'Đã hết đường trong sách. Bạn vẫn đi tiếp được.';
      var H = $('route'); H.innerHTML = '';
      r.sans.forEach(function (s, k) { H.appendChild(row('', [['b', (k % 2 ? Math.floor(k / 2) + 1 + '… ' : k / 2 + 1 + '. ') + s], ['span', r.names[k] || '']], function () { stop(); moves = moves.slice(0, k + 1); update(); })); });
      $('undo').disabled = !moves.length;
    }
    function go(u) { var m = X.parseMove(u); if (X.legalFrom(pos, m & 127).indexOf(m) < 0) return; stop(); moves.push(u); update(true); }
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
    var FAMOUS = self.XQBOOK.lines.filter(function (l) { return l[2]; }).map(function (l) { return [l[0], l[1]]; });
    FAMOUS.forEach(function (f) { $('famous').appendChild(row('', [['span', f[0]]], function () { stop(); moves = f[1].split(' '); update(true); })); });
    $('playOn').onclick = function () { try { localStorage.setItem('xq.save.two', JSON.stringify({ moves: nums(moves), dark: false, limit: 0 })); } catch (e) { } location.href = '../#two'; };

    /* xoay, phóng, chạm ô */
    var yaw = 0, goal = null, home = innerWidth < 600 ? 1.1 : .95, pitch = home, zoom = 1, ptr = {}, moved = 0, pinch = 0, flipped = false;
    function place() {
      var w = cv.clientWidth, h = cv.clientHeight, d = 19.5 * Math.max(1, .93 * h / w) * zoom;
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
      var sq = o.userData.sq, cand = legal.filter(function (m) { return (m >> 7) === sq; });
      if (cand.length) return go(X.moveStr(cand[0]));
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
      coords.forEach(function (c) { c.rotation.z = Math.cos(yaw) < 0 ? Math.PI : 0; }); tops.forEach(function (c) { c.rotation.z = yaw; });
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
      g.font = '26px system-ui,sans-serif'; g.fillStyle = '#9aa2b6'; g.fillText('Hoành Tâm Điện · Bản đồ khai cuộc cờ tướng', 70, H - 56);
      caption = name + (pgn ? ': ' + pgn : ''); $('pcImg').src = c.toDataURL('image/png'); c.toBlob(function (b) { blob = b; }); $('pc').hidden = false;
    };
    $('pcClose').onclick = function () { $('pc').hidden = true; };
    $('pcSave').onclick = function () {
      if (!blob) return; var f = new File([blob], 'khai-cuoc-co-tuong.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () { }); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'khai-cuoc-co-tuong.png'; a.click();
    };
    $('pcCap').onclick = function () { var b = this; function no() { $('pcMsg').textContent = caption; } if (navigator.clipboard) navigator.clipboard.writeText(caption).then(function () { b.textContent = '✔ Đã chép'; setTimeout(function () { b.textContent = 'Chép chú thích'; }, 1500); }, no); else no(); };

    update(); requestAnimationFrame(frame);
    window.__atlas = { get moves() { return moves; }, go: go };
  }
})();
