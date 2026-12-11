/* Bàn cờ cá ngựa 3D (three.js): khối thật, đổ bóng, vật liệu vàng/ngọc/kim cương */
(function () {
  'use strict';
  var T = window.THREE;
  if (!T) { window.B3 = { init: function () { return false; } }; return; }
  var R, SC, CAM, cv, W = 1, H = 1, dirty = true, world = null, pcs = {}, mk = [], mkG = null, ray = new T.Raycaster(), ptr = new T.Vector2(), t0 = performance.now(), M = {}, started = false;
  var B = { ok: false, onPiece: null, onMark: null };
  var Y0 = .6, mkKey = ''; /* mặt bàn */
  function X(g) { return g - 7.5; }
  function rr(w, r) { var h = w / 2, s = new T.Shape(); s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.absarc(h - r, -h + r, r, -Math.PI / 2, 0, false); s.lineTo(h, h - r); s.absarc(h - r, h - r, r, 0, Math.PI / 2, false); s.lineTo(-h + r, h); s.absarc(-h + r, h - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-h, -h + r); s.absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5, false); return s; }
  function slab(shape, depth, bev) { var g = new T.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, bev, 0); return g; }
  function lattice(line, base, per) { var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = line; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 64); g.lineTo(64, 0); g.lineTo(128, 64); g.lineTo(64, 128); g.closePath(); g.stroke(); var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.repeat.set(1 / per, 1 / per); t.anisotropy = 4; return t; }
  function mkEnv() {
    var es = new T.Scene(), c = document.createElement('canvas'); c.width = 16; c.height = 256; var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#cfe2ff'); gr.addColorStop(.45, '#6a84c4'); gr.addColorStop(.55, '#2d3a6d'); gr.addColorStop(1, '#0b1126'); g.fillStyle = gr; g.fillRect(0, 0, 16, 256);
    var tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    es.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ map: tx, side: T.BackSide })));
    [[0, 30, 0, 34, 34], [-30, 16, 12, 8, 22], [30, 14, -6, 8, 22], [0, 12, -32, 44, 9], [0, 10, 34, 40, 6]].forEach(function (b) { var m = new T.Mesh(new T.PlaneGeometry(b[3], b[4]), new T.MeshBasicMaterial({ color: new T.Color(3.2, 3.2, 3.2), side: T.DoubleSide })); m.position.set(b[0], b[1], b[2]); m.lookAt(0, 0, 0); es.add(m); });
    var pm = new T.PMREMGenerator(R); SC.environment = pm.fromScene(es, 0.02).texture; pm.dispose();
  }
  function mats() {
    M.gold = new T.MeshStandardMaterial({ color: 0xf5c542, metalness: 1, roughness: .3, envMapIntensity: 1.0 });
    M.goldDark = new T.MeshStandardMaterial({ color: 0xb98a1e, metalness: 1, roughness: .35, envMapIntensity: 1.1 });
    M.navy = new T.MeshPhysicalMaterial({ color: 0x24367a, metalness: .2, roughness: .35, clearcoat: .6, clearcoatRoughness: .2, envMapIntensity: .6 });
    M.slab = new T.MeshPhysicalMaterial({ color: 0xffffff, map: lattice('rgba(240,196,80,.35)', '#142048', 1.2), metalness: .35, roughness: .3, clearcoat: .8, clearcoatRoughness: .15, envMapIntensity: .9 });
    M.dark = new T.MeshStandardMaterial({ color: 0x0a1233, metalness: .3, roughness: .45 });
    M.diam = new T.MeshPhysicalMaterial({ color: 0xf4fbff, metalness: .05, roughness: .03, clearcoat: 1, flatShading: true, emissive: 0x7fb4ff, emissiveIntensity: .12, envMapIntensity: 1.4 });
    M.lat = lattice('rgba(40,50,110,.55)', '#ffffff', .9);
  }
  function jewel(c, map) { return new T.MeshPhysicalMaterial({ color: new T.Color(c), map: map || null, metalness: .05, roughness: .3, clearcoat: .7, clearcoatRoughness: .12, emissive: new T.Color(c), emissiveIntensity: .32, envMapIntensity: .55 }); }
  function add(geo, mat, x, y, z, noCast, parent) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = !noCast; m.receiveShadow = true; (parent || world).add(m); return m; }
  function init(canvas) {
    try {
      R = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      if (!R.getContext()) return false;
      cv = canvas; R.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
      R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .72; R.outputColorSpace = T.SRGBColorSpace;
      SC = new T.Scene(); CAM = new T.PerspectiveCamera(27, 1, 1, 300); mkEnv(); mats();
      var hl = new T.HemisphereLight(0xaec4ff, 0x141a38, .55); SC.add(hl);
      var d = new T.DirectionalLight(0xfff1d6, 2.2); d.position.set(-9, 22, 13); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); var sc = d.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; sc.near = 5; sc.far = 60; d.shadow.bias = -.0004; d.shadow.normalBias = .03; d.shadow.radius = 3; SC.add(d);
      var f = new T.DirectionalLight(0x8fb2ff, .6); f.position.set(12, 10, -8); SC.add(f);
      var gnd = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .5 })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -.02; gnd.receiveShadow = true; SC.add(gnd);
      world = new T.Group(); SC.add(world); mkG = new T.Group(); SC.add(mkG);
      cv.addEventListener('click', click);
      if (window.ResizeObserver) new ResizeObserver(resize).observe(cv.parentNode); window.addEventListener('resize', resize);
      B.ok = true; return true;
    } catch (e) { return false; }
  }
  function clearWorld() { world.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); while (world.children.length) world.remove(world.children[0]); pcs = {}; }
  /* o: {colors:[idx|-1 ×4 theo ô hiển thị], COL, ring, yard(sl,i), lane(sl,k), pcol:[idx theo người chơi]} */
  function build(o) {
    clearWorld(); var COL = o.COL, J = o.colors.map(function (ci) { return ci >= 0 ? jewel(COL[ci], null) : jewel('#555a66'); }), JL = o.colors.map(function (ci) { return ci >= 0 ? jewel(COL[ci], M.lat) : jewel('#555a66', M.lat); }), i, sl, k;
    /* khung vàng + mặt bàn */
    add(slab(rr(16.2, .9), .42, .06), M.gold, 0, 0, 0);
    add(slab(rr(15.0, .6), .1, .03), M.slab, 0, .42, 0);
    var beadG = new T.SphereGeometry(.13, 12, 8), beads = new T.InstancedMesh(beadG, M.gold, 64), dm = new T.Object3D(), n = 0;
    for (i = 0; i < 16; i++) { var v = -7.5 + i * 1; [[v, -7.92], [v, 7.92], [-7.92, v], [7.92, v]].forEach(function (z) { if (n < 64) { dm.position.set(z[0], .5, z[1]); dm.updateMatrix(); beads.setMatrixAt(n++, dm.matrix); } }); }
    beads.castShadow = true; world.add(beads);
    var octa = new T.OctahedronGeometry(.28), mid = [[0, -7.92], [0, 7.92], [-7.92, 0], [7.92, 0], [-7.92, -7.92], [7.92, -7.92], [-7.92, 7.92], [7.92, 7.92]];
    mid.forEach(function (z) { var m = add(octa, M.diam, z[0], .72, z[1]); m.scale.set(1, 1.3, 1); });
    var top = Y0 + .02;
    /* chuồng */
    var SLC = [[0, 0], [9, 0], [9, 9], [0, 9]];
    for (sl = 0; sl < 4; sl++) {
      var cx = X(SLC[sl][0] + 3), cz = X(SLC[sl][1] + 3);
      add(slab(rr(5.9, .7), .06, .03), M.gold, cx, Y0 - .04, cz);
      add(slab(rr(5.6, .6), .2, .05), JL[sl], cx, Y0 + .02, cz);
      add(slab(rr(4.5, .5), .05, .02), M.gold, cx, Y0 + .3, cz);
      add(slab(rr(4.3, .45), .06, .02), M.dark, cx, Y0 + .33, cz);
      for (i = 0; i < 4; i++) { var y = o.yard(sl, i), px = X(y[0] + .5), pz = X(y[1] + .5);
        var tor = add(new T.TorusGeometry(.5, .07, 10, 28), M.gold, px, Y0 + .5, pz); tor.rotation.x = Math.PI / 2;
        var disc = add(new T.CylinderGeometry(.47, .47, .04, 24), M.dark, px, Y0 + .43, pz, true);
        var gm = add(octa, J[sl], px, Y0 + .48, pz, true); gm.scale.set(.6, .25, .6); }
    }
    /* đường đi */
    var tileG = slab(rr(.8, .14), .05, .02), plateG = slab(rr(.94, .18), .04, .015);
    var startSlot = { 0: 0, 13: 1, 26: 2, 39: 3 };
    for (i = 0; i < o.ring.length; i++) { var q = o.ring[i], tx = X(q[0] + .5), tz = X(q[1] + .5), isStart = i % 13 === 0, ssl = startSlot[i];
      add(plateG, M.gold, tx, Y0, tz); add(tileG, isStart ? J[ssl] : M.navy, tx, Y0 + .04, tz);
      if (isStart) { var g1 = add(octa, M.diam, tx, Y0 + .17, tz); g1.scale.set(.85, .5, .85); }
      else if (i % 13 === 8) { var g2 = add(octa, M.gold, tx, Y0 + .17, tz); g2.scale.set(.85, .4, .85); } }
    for (sl = 0; sl < 4; sl++) for (k = 0; k < 5; k++) { var l = o.lane(sl, k), lx = X(l[0] + .5), lz = X(l[1] + .5); add(plateG, M.gold, lx, Y0, lz); add(tileG, J[sl], lx, Y0 + .04, lz); var g3 = add(octa, M.diam, lx, Y0 + .16, lz, true); g3.scale.set(.4, .2, .4); }
    /* đích: bốn mặt ngọc + viên kim cương trung tâm */
    var TR = [[[6, 6], [6, 9], [7.5, 7.5]], [[6, 6], [9, 6], [7.5, 7.5]], [[9, 6], [9, 9], [7.5, 7.5]], [[6, 9], [9, 9], [7.5, 7.5]]];
    for (sl = 0; sl < 4; sl++) { var sh = new T.Shape(); TR[sl].forEach(function (z, j) { var px2 = X(z[0]), pz2 = -X(z[1]); if (j) sh.lineTo(px2, pz2); else sh.moveTo(px2, pz2); }); sh.closePath();
      var tg = new T.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2 }); tg.rotateX(-Math.PI / 2); tg.translate(0, .03, 0); add(tg, J[sl], 0, Y0, 0); }
    var cg = add(new T.OctahedronGeometry(.62), M.diam, 0, Y0 + .55, 0); cg.scale.set(1, 1.25, 1);
    var cr = add(new T.TorusGeometry(.7, .07, 10, 32), M.gold, 0, Y0 + .26, 0); cr.rotation.x = Math.PI / 2;
    /* quân cờ: thân ngọc tiện + đế vàng + vòng cổ vàng + viên kim cương đội đầu */
    var P = [[0, .08], [.4, .08], [.42, .04], [.4, 0]], baseG = new T.LatheGeometry([new T.Vector2(.001, 0), new T.Vector2(.41, 0), new T.Vector2(.43, .035), new T.Vector2(.41, .075), new T.Vector2(.001, .075)], 28);
    var bodyG = new T.LatheGeometry([[.001, .06], [.33, .06], [.34, .11], [.28, .17], [.2, .27], [.145, .4], [.135, .5], [.16, .55], [.001, .56]].map(function (z) { return new T.Vector2(z[0], z[1]); }), 32);
    var headG = new T.SphereGeometry(.2, 24, 16), colG = new T.TorusGeometry(.16, .04, 10, 24), gemG = new T.OctahedronGeometry(.14), ringG = new T.TorusGeometry(.42, .05, 10, 32), hitG = new T.CylinderGeometry(.55, .55, 1.1, 8);
    var hitM = new T.MeshBasicMaterial({ visible: false });
    for (var p = 0; p < o.pcol.length; p++) { var jm = jewel(COL[o.pcol[p]], null);
      for (i = 0; i < 4; i++) {
        var g = new T.Group(), inner = new T.Group(); g.add(inner);
        add(baseG, M.gold, 0, 0, 0, false, inner); add(bodyG, jm, 0, 0, 0, false, inner);
        var c1 = add(colG, M.gold, 0, .5, 0, false, inner); c1.rotation.x = Math.PI / 2;
        add(headG, jm, 0, .68, 0, false, inner); var gm2 = add(gemG, M.diam, 0, .95, 0, false, inner); gm2.scale.set(.9, 1.3, .9);
        var rg = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: 0xffe39a, toneMapped: false })); rg.rotation.x = Math.PI / 2; rg.position.y = .04; rg.visible = false; g.add(rg);
        var hit = new T.Mesh(hitG, hitM); hit.position.y = .5; hit.userData = { p: p, i: i }; g.add(hit);
        g.scale.set(1.55, 1.6, 1.55); world.add(g);
        pcs[p + '_' + i] = { g: g, inner: inner, ring: rg, hit: hit, x: 0, z: 0, q: [], from: null, t: 0, can: false, init: false };
      } }
    dirty = true; resize();
  }
  function piece(p, i, wps, instant) {
    var o = pcs[p + '_' + i]; if (!o) return; var last = wps[wps.length - 1], lx = X(last[0]), lz = X(last[1]);
    if (!o.init || instant) { o.init = true; o.x = lx; o.z = lz; o.tx = lx; o.tz = lz; o.q = []; o.g.position.set(lx, Y0 + .02, lz); dirty = true; return; }
    if (Math.abs(o.tx - lx) < .001 && Math.abs(o.tz - lz) < .001) return; /* cùng đích: không khởi động lại hoạt ảnh */
    o.tx = lx; o.tz = lz;
    o.q = wps.map(function (w) { return [X(w[0]), X(w[1])]; }); o.from = [o.x, o.z]; o.t = performance.now(); o.leg = wps.length > 1 ? 230 : 420;
  }
  function can(p, i, v) { var o = pcs[p + '_' + i]; if (o && o.can !== v) { o.can = v; o.ring.visible = v; if (!v) o.inner.position.y = 0; dirty = true; } }
  function marks(list) {
    var key = JSON.stringify(list); if (key === mkKey) return; mkKey = key;
    while (mkG.children.length) mkG.remove(mkG.children[0]); mk = [];
    list.forEach(function (z, k) { var g = new T.Group(); g.position.set(X(z[0]), Y0 + .2, X(z[1])); var d = new T.Mesh(new T.CircleGeometry(.44, 28), new T.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: .5, toneMapped: false })); d.rotation.x = -Math.PI / 2; g.add(d);
      var r = new T.Mesh(new T.TorusGeometry(.44, .05, 8, 32), new T.MeshBasicMaterial({ color: 0xfff0b8, toneMapped: false })); r.rotation.x = Math.PI / 2; g.add(r);
      var h = new T.Mesh(new T.CylinderGeometry(.6, .6, .5, 8), new T.MeshBasicMaterial({ visible: false })); h.userData = { k: k }; g.add(h); mkG.add(g); mk.push(g); });
    dirty = true;
  }
  function click(e) {
    if (!B.ok) return; var rc = cv.getBoundingClientRect(); ptr.x = (e.clientX - rc.left) / rc.width * 2 - 1; ptr.y = -((e.clientY - rc.top) / rc.height * 2 - 1); ray.setFromCamera(ptr, CAM);
    var hm = ray.intersectObjects(mkG.children, true).filter(function (h) { return h.object.userData && h.object.userData.k != null; });
    if (hm.length) { if (B.onMark) B.onMark(hm[0].object.userData.k); return; }
    var hs = []; Object.keys(pcs).forEach(function (k) { hs.push(pcs[k].hit); }); var h = ray.intersectObjects(hs, false);
    if (h.length && B.onPiece) B.onPiece(h[0].object.userData.p, h[0].object.userData.i);
  }
  function resize() {
    if (!R || !cv) return; var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; W = w; H = h; R.setSize(w, h, false);
    CAM.aspect = w / h; var e = 56 * Math.PI / 180, fov = CAM.fov * Math.PI / 180, a = w / h, dw = 8.45 / (Math.tan(fov / 2) * a), dh = (8.45 * Math.sin(e) + 1.9) / Math.tan(fov / 2), d = Math.max(dw, dh) * 1.1;
    CAM.position.set(0, d * Math.sin(e), d * Math.cos(e) + .2); CAM.lookAt(0, .2, .2); CAM.updateProjectionMatrix(); dirty = true;
  }
  function frame(now) {
    requestAnimationFrame(frame); if (!B.ok || !W) return; var act = false, k;
    for (k in pcs) { var o = pcs[k];
      if (o.q.length) { act = true; var u = (now - o.t) / o.leg;
        while (u >= 1 && o.q.length) { var w = o.q.shift(); o.from = [w[0], w[1]]; o.x = w[0]; o.z = w[1]; o.t += o.leg; u = (now - o.t) / o.leg; }
        if (o.q.length) { var tg = o.q[0]; o.x = o.from[0] + (tg[0] - o.from[0]) * u; o.z = o.from[1] + (tg[1] - o.from[1]) * u; o.g.position.set(o.x, Y0 + .02 + Math.sin(Math.PI * Math.min(1, u)) * .35, o.z); }
        else { o.g.position.set(o.x, Y0 + .02, o.z); } }
      if (o.can) { act = true; o.inner.position.y = .1 + Math.sin(now / 160) * .09; o.ring.scale.setScalar(1 + Math.sin(now / 160) * .06); } }
    if (mk.length) { act = true; var s = 1 + Math.sin(now / 200) * .1; mk.forEach(function (g) { g.scale.set(s, 1, s); }); }
    if (act || dirty) { R.render(SC, CAM); dirty = false; }
  }
  B.init = function (c) { var ok = init(c); if (ok && !started) { started = true; requestAnimationFrame(frame); } return ok; };
  B.project = function (gx, gy) { var v = new T.Vector3(X(gx), Y0 + .3, X(gy)).project(CAM), rc = cv.getBoundingClientRect(); return [rc.left + (v.x + 1) / 2 * rc.width, rc.top + (1 - v.y) / 2 * rc.height]; };
  B.pos = function (p, i) { var o = pcs[p + '_' + i]; return o ? [o.g.position.x, o.g.position.y, o.g.position.z] : null; };
  B.build = build; B.piece = piece; B.can = can; B.marks = marks; B.resize = resize; B.dirty = function () { dirty = true; };
  window.B3 = B;
})();
