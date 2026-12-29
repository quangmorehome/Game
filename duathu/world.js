/* Đua Thú 3D — đường đua, cảnh vật và nhân vật, dựng hoàn toàn bằng mã (three.js r158). */
(function (g) {
  'use strict';
  var T3 = THREE, V = T3.Vector3, Y = new V(0, 1, 0), HW = 8;
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function smooth(u) { return u * u * (3 - 2 * u); }

  var TRACKS = [
    { id: 'bien', name: 'Vịnh San Hô', sub: 'Hoàng hôn trên biển', icon: '🏖️', seed: 11,
      r: function (a) { return 165 + 32 * Math.sin(2 * a + 1) + 20 * Math.sin(3 * a); }, kz: .82,
      y: function (a) { return 5 + 4 * Math.sin(2 * a) + 2 * Math.sin(5 * a); },
      sky: ['#5a4a9a', '#ff9e7a', '#ffd9a0'], fog: 0xf2a982, ground: 0x1aa0bd, gy: -1, road: 0x55506a, curb: [0xff4a5c, 0xffffff], side: 0xe8c98a, sun: 0xffe0b0, amb: 0x9a86b0,
      gaps: [.47], sections: [[.04, 'VỊNH CÁ HEO'], [.25, 'CẦU TÀU ĐÈN LỒNG'], [.45, 'CÚ NHẢY XÁC TÀU'], [.68, 'ĐỒI DỪA'], [.86, 'SÓNG LỚN']], hazard: 'cua' },
    { id: 'rung', name: 'Đền Sấm', sub: 'Rừng già và đền cổ', icon: '🌴', seed: 23,
      r: function (a) { return 170 + 26 * Math.sin(3 * a + 2) + 24 * Math.sin(2 * a) + 8 * Math.sin(6 * a); }, kz: .9,
      y: function (a) { return 9 + 7 * Math.sin(a + 1) + 4 * Math.sin(3 * a); },
      sky: ['#1d5a68', '#6fb88e', '#d8e8a0'], fog: 0x8fbe8a, ground: 0x2f7a33, gy: -1, road: 0x6a5a44, curb: [0xe8a81c, 0x4a3420], side: 0x5c6650, sun: 0xfff0c0, amb: 0x88a878,
      gaps: [.36, .74], mud: [[.14, .19, -7, 0], [.55, .60, 0, 7]], sections: [[.04, 'THUNG LŨNG DÂY LEO'], [.2, 'PHẾ TÍCH ĐỀN'], [.34, 'CẦU GÃY'], [.53, 'ĐẦM LẦY'], [.72, 'DỐC ĐÁ LĂN']], hazard: 'da' },
    { id: 'lua', name: 'Đỉnh Dung Nham', sub: 'Đua đêm quanh núi lửa', icon: '🌋', seed: 37,
      r: function (a) { return 180 + 30 * Math.sin(2 * a) + 22 * Math.sin(3 * a + 1); }, kz: .86,
      y: function (a) { return 6 + 26 * Math.pow(Math.max(0, Math.sin(a - .4)), 2) + 3 * Math.sin(4 * a); },
      sky: ['#05041a', '#1c1240', '#5a2230'], fog: 0x2a1426, ground: 0x2a2030, gy: -1, road: 0x3a3646, curb: [0xff5a12, 0x2a2228], side: 0x46323a, sun: 0xaab8ff, amb: 0x6a4a60, night: true,
      gaps: [.29, .62, .83], sections: [[.04, 'BỜ THAN HỒNG'], [.2, 'ĐƯỜNG LÊN ĐỈNH'], [.42, 'MIỆNG NÚI'], [.6, 'THÁC DUNG NHAM'], [.86, 'VỀ ĐÍCH']], hazard: 'bom' },
    { id: 'troi', name: 'Lâu Đài Mây', sub: 'Vòng lộn và xoáy ốc trên trời đêm', icon: '🏰', seed: 51,
      r: function (a) { return 185 + 30 * Math.sin(3 * a) + 18 * Math.sin(2 * a + 2); }, kz: .88,
      y: function (a) { return 40 + 9 * Math.sin(2 * a + 1) + 5 * Math.sin(3 * a); },
      sky: ['#04051c', '#1c1050', '#6a3a90'], fog: 0x241652, ground: null, road: 0x6a7ad8, curb: [0xffffff, 0x9a7aff], side: 0xb8c8ff, sun: 0xd8e0ff, amb: 0x8a80c0, night: true,
      gaps: [.44, .9], loops: [[.14, .22, 15]], cork: [[.66, .76, 8]], wind: [[.33, .40, 1], [.52, .57, -1]], sections: [[.03, 'CẦU VỒNG'], [.12, 'VÒNG LỘN!'], [.3, 'GIÓ MẠNH'], [.48, 'LÂU ĐÀI TRÊN MÂY'], [.64, 'XOÁY ỐC BÃO']], hazard: 'set' }
  ];

  function Track(def) {
    var pts = [], i, n = 40;
    for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2, r = def.r(a); pts.push(new V(Math.cos(a) * r, def.y(a), Math.sin(a) * r * def.kz)); }
    var curve = new T3.CatmullRomCurve3(pts, true, 'centripetal');
    this.def = def; this.len = curve.getLength(); var N = this.N = Math.round(this.len / 1.5); this.seg = this.len / N;
    var sp = curve.getSpacedPoints(N); sp.pop();
    var P = [], U = [], R = [], Tn = [], flatT = [], k = new Float32Array(N), self = this;
    for (i = 0; i < N; i++) { flatT.push(sp[(i + 1) % N].clone().sub(sp[(i - 1 + N) % N]).normalize()); }
    for (i = 0; i < N; i++) {
      var t0 = flatT[(i - 3 + N) % N], t1 = flatT[(i + 3) % N];
      var d = Math.atan2(t1.z, t1.x) - Math.atan2(t0.z, t0.x); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      k[i] = d / (6 * this.seg); /* dương = cua phải */
      var T = flatT[i], right = new V().crossVectors(T, Y).normalize(), up = Y.clone(), p = sp[i].clone(), f = i / N;
      (def.loops || []).forEach(function (l) {
        if (f < l[0] || f > l[1]) return; var u = (f - l[0]) / (l[1] - l[0]), an = 2 * Math.PI * smooth(u), rr = l[2];
        var fwd = new V(T.x, 0, T.z).normalize();
        p.addScaledVector(fwd, rr * Math.sin(an)).addScaledVector(Y, rr * (1 - Math.cos(an))).addScaledVector(right, -11 * Math.sin(2 * Math.PI * u) * (1 - .0));
        up = Y.clone().multiplyScalar(Math.cos(an)).addScaledVector(fwd, -Math.sin(an));
      });
      (def.cork || []).forEach(function (l) {
        if (f < l[0] || f > l[1]) return; var an = 2 * Math.PI * smooth((f - l[0]) / (l[1] - l[0])), rr = l[2];
        up = Y.clone().multiplyScalar(Math.cos(an)).addScaledVector(right, Math.sin(an));
        p.addScaledVector(Y, rr).addScaledVector(up, -rr);
      });
      P.push(p); U.push(up);
    }
    for (i = 0; i < N; i++) {
      var tt = P[(i + 1) % N].clone().sub(P[(i - 1 + N) % N]).normalize();
      var u2 = U[i].clone().addScaledVector(tt, -U[i].dot(tt)).normalize();
      Tn.push(tt); U[i] = u2; R.push(new V().crossVectors(tt, u2).normalize());
    }
    this.P = P; this.T = Tn; this.U = U; this.R = R; this.k = k;
    this.special = function (f) { var a = (def.loops || []).concat(def.cork || []); for (var j = 0; j < a.length; j++) if (f > a[j][0] - .01 && f < a[j][1] + .01) return true; return false; };
    this.gaps = (def.gaps || []).map(function (f) { return [f * self.len, f * self.len + 12]; });
    /* miếng tăng tốc, hộp quà, xu */
    var ran = rnd(def.seed);
    function clear(f) { var s = f * self.len; return !self.special(f) && self.gaps.every(function (q) { return s < q[0] - 16 || s > q[1] + 16; }); }
    this.boxes = []; [.1, .31, .5, .71, .93].forEach(function (f) { while (!clear(f)) f += .012; for (var j = -1.5; j <= 1.5; j++) self.boxes.push({ s: f * self.len, lat: j * 3.4, t: 0 }); });
    this.pads = []; [.07, .24, .41, .58, .79, .96].forEach(function (f) { while (!clear(f)) f += .012; self.pads.push({ s: f * self.len, lat: (ran() - .5) * 9 }); });
    this.gaps.forEach(function (q) { self.pads.push({ s: q[0] - 14, lat: 0 }); });
    this.coins = []; for (var f = .03; f < .99; f += .065) { var lat = (ran() - .5) * 10, bend = (ran() - .5) * 1.4; for (var j = 0; j < 5; j++) { var cf = f + j * .005; if (clear(cf)) self.coins.push({ s: cf * self.len, lat: Math.max(-6, Math.min(6, lat + bend * j)), t: 0 }); } }
  }
  Track.prototype.wrap = function (s) { s %= this.len; return s < 0 ? s + this.len : s; };
  /* khung toạ độ tại quãng s: điểm giữa đường, hướng đi, hướng lên, hướng phải */
  var FR = [0, 1, 2, 3].map(function () { return { p: new V(), t: new V(), u: new V(), r: new V(), k: 0 }; }), fi = 0;
  Track.prototype.frame = function (s, out) {
    var x = this.wrap(s) / this.seg, i = Math.floor(x) % this.N, j = (i + 1) % this.N, a = x - Math.floor(x), o = out || FR[fi = (fi + 1) % 4];
    o.p.copy(this.P[i]).lerp(this.P[j], a); o.t.copy(this.T[i]).lerp(this.T[j], a).normalize(); o.u.copy(this.U[i]).lerp(this.U[j], a).normalize(); o.r.copy(this.R[i]).lerp(this.R[j], a).normalize();
    o.k = this.special(x / this.N) ? this.k[i] * .2 : this.k[i]; return o;
  };
  Track.prototype.at = function (s, lat, h, out) { var f = this.frame(s); return (out || new V()).copy(f.p).addScaledVector(f.r, lat).addScaledVector(f.u, h || 0); };
  Track.prototype.inGap = function (s) { s = this.wrap(s); for (var i = 0; i < this.gaps.length; i++) if (s > this.gaps[i][0] && s < this.gaps[i][1]) return this.gaps[i]; return null; };

  /* ---------- hình khối gộp một lưới, tô màu theo đỉnh ---------- */
  function merge(parts) {
    var pos = [], nor = [], col = [], c = new T3.Color(), m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler();
    parts.forEach(function (pt) {
      var geo = pt[0].index ? pt[0].toNonIndexed() : pt[0].clone(); var rot = pt[3] || [0, 0, 0], sc = pt[4] || [1, 1, 1];
      m.compose(new V(pt[2][0], pt[2][1], pt[2][2]), q.setFromEuler(e.set(rot[0], rot[1], rot[2])), new V(sc[0], sc[1], sc[2])); geo.applyMatrix4(m);
      c.set(pt[1]); var p = geo.attributes.position.array, nn = geo.attributes.normal.array;
      for (var i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(nn[i], nn[i + 1], nn[i + 2]); col.push(c.r, c.g, c.b); }
    });
    var out = new T3.BufferGeometry();
    out.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new T3.Float32BufferAttribute(col, 3));
    return out;
  }
  var box = function (a, b, c) { return new T3.BoxGeometry(a, b, c); }, cyl = function (a, b, h, n) { return new T3.CylinderGeometry(a, b, h, n || 8); }, cone = function (r, h, n) { return new T3.ConeGeometry(r, h, n || 8); }, ball = function (r, a, b) { return new T3.SphereGeometry(r, a || 12, b || 9); };
  var VC = function (o) { return new T3.MeshLambertMaterial(Object.assign({ vertexColors: true }, o || {})); };

  function propGeos(id) {
    var i, list = [], leaf;
    if (id === 'bien') {
      leaf = [[cyl(.35, .55, 7), 0x8a6238, [0, 3.5, 0], [0, 0, .08]]];
      for (i = 0; i < 6; i++) { var a = i * Math.PI / 3; leaf.push([ball(1, 8, 5), i % 2 ? 0x2f9a4a : 0x46b852, [Math.cos(a) * 1.8 - .3, 7, Math.sin(a) * 1.8], [0, -a, -.28], [2.3, .16, .6]]); }
      leaf.push([ball(.35), 0x5a3a18, [-.3, 6.6, .3]]); list.push({ g: merge(leaf), n: 130, d: [13, 40] });
      list.push({ g: merge([[cyl(.12, .12, 3), 0xdddddd, [0, 1.5, 0]], [cone(2.6, 1.1, 10), 0xff5a6a, [0, 3.3, 0]], [cone(1.5, .65, 10), 0xffffff, [0, 3.65, 0]]]), n: 36, d: [12, 22] });
      list.push({ g: merge([[ball(1.6, 7, 5), 0x9a8270, [0, .4, 0], [0, 0, 0], [1.3, .9, 1]]]), n: 60, d: [14, 60] });
    } else if (id === 'rung') {
      list.push({ g: merge([[cyl(.5, .9, 6), 0x5a3c20, [0, 3, 0]], [ball(3.2, 9, 7), 0x2f8a3a, [0, 7.5, 0], [0, 0, 0], [1, .8, 1]], [ball(2.2, 8, 6), 0x46a840, [1.8, 9, .6]], [ball(2, 8, 6), 0x1f6a30, [-1.7, 8.6, -.8]]]), n: 260, d: [12, 55] });
      list.push({ g: merge([[box(2, 7, 2), 0x8a8e70, [0, 3.5, 0]], [box(2.8, 1, 2.8), 0x6a7056, [0, 7.4, 0]], [box(.5, .5, .2), 0x7affc0, [-.5, 5.6, 1.05]], [box(.5, .5, .2), 0x7affc0, [.5, 5.6, 1.05]], [box(1.2, .35, .2), 0x2a2a20, [0, 4.4, 1.05]]]), n: 46, d: [11, 15] });
      list.push({ g: merge([[cone(1.4, 1.8, 6), 0x58b84a, [0, .8, 0]], [cone(1, 1.4, 6), 0x2f9a3a, [.9, .6, .4]]]), n: 200, d: [11, 26] });
    } else if (id === 'lua') {
      list.push({ g: merge([[cone(1.6, 7, 5), 0x4a3848, [0, 3, 0], [.06, 0, .1]], [cone(1, 4, 5), 0x322838, [1.4, 1.6, .5], [0, 0, -.2]]]), n: 190, d: [13, 50] });
      list.push({ g: merge([[cyl(.16, .2, 3.4), 0x3a2a22, [0, 1.7, 0]], [cone(.55, 1.4, 6), 0xffb020, [0, 4, 0]], [ball(.45), 0xff5a10, [0, 3.45, 0]]]), n: 90, d: [10.5, 11], glow: true });
      list.push({ g: merge([[ball(1.4, 6, 4), 0x2a1c28, [0, .3, 0], [0, 0, 0], [1.6, .6, 1.2]], [ball(.5, 6, 4), 0xff6a1a, [.6, .8, .2]]]), n: 70, d: [14, 46], glow: true });
    } else {
      list.push({ g: merge([[ball(3, 9, 7), 0xbcc4f4, [0, 0, 0], [0, 0, 0], [1.6, .65, 1]], [ball(2.2, 8, 6), 0xd8dcff, [2.6, .6, .5]], [ball(2, 8, 6), 0x9aa0dc, [-3, -.2, -.4]]]), n: 130, d: [18, 90], dy: -12 });
      list.push({ g: merge([[cone(3.4, 6, 7), 0x7a68a8, [0, -3, 0], [Math.PI, 0, 0]], [cyl(3.4, 3.4, .8), 0x5ac890, [0, .3, 0]], [cyl(1.1, 1.2, 5), 0xf4ecff, [0, 3, 0]], [cone(1.7, 3, 8), 0x6a5af0, [0, 7, 0]], [box(.4, .8, .2), 0xffe27a, [0, 4, 1.15]]]), n: 34, d: [20, 70], dy: -3, glow: true });
      list.push({ g: merge([[new T3.OctahedronGeometry(.8), 0xffe27a, [0, 0, 0]]]), n: 110, d: [14, 70], dy: 9, glow: true });
    }
    return list;
  }

  function ribbon(tr, scene, a, b, dyA, dyB, colorAt, mat, step, skip) {
    var pos = [], col = [], c = new T3.Color(), va = new V(), vb = new V(), vc = new V(), vd = new V(), N = tr.N;
    step = step || 1;
    for (var i = 0; i < N; i += step) {
      if (skip && skip(i)) continue;
      var j = (i + step) % N;
      va.copy(tr.P[i]).addScaledVector(tr.R[i], a).addScaledVector(tr.U[i], dyA); vb.copy(tr.P[i]).addScaledVector(tr.R[i], b).addScaledVector(tr.U[i], dyB);
      vc.copy(tr.P[j]).addScaledVector(tr.R[j], a).addScaledVector(tr.U[j], dyA); vd.copy(tr.P[j]).addScaledVector(tr.R[j], b).addScaledVector(tr.U[j], dyB);
      var cc = colorAt(i); if (cc === null) continue; c.set(cc);
      [va, vb, vc, vb, vd, vc].forEach(function (v) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); });
    }
    var geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T3.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    var m = new T3.Mesh(geo, mat); scene.add(m); return m;
  }

  function textTex(text, w, h, bg, fg, size) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d');
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
    x.fillStyle = fg; x.font = '900 ' + size + 'px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 2);
    var t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return t;
  }

  function build(tr) {
    var d = tr.def, scene = new T3.Scene(), ran = rnd(d.seed + 7), world = { scene: scene, anim: [] };
    var sc = document.createElement('canvas'); sc.width = 4; sc.height = 256; var sx = sc.getContext('2d'), gr = sx.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, d.sky[0]); gr.addColorStop(.45, d.sky[1]); gr.addColorStop(.62, d.sky[2]); gr.addColorStop(1, d.sky[2]); sx.fillStyle = gr; sx.fillRect(0, 0, 4, 256);
    var skyT = new T3.CanvasTexture(sc); skyT.colorSpace = T3.SRGBColorSpace; scene.background = skyT;
    scene.fog = new T3.Fog(d.fog, 90, d.ground === null ? 520 : 430);
    scene.add(new T3.HemisphereLight(d.sun, d.amb, d.night ? 1.6 : 1.9));
    var sun = new T3.DirectionalLight(d.sun, d.night ? 1.1 : 1.7); sun.position.set(-1, 1.4, .6); scene.add(sun);
    var lam = VC({ side: T3.DoubleSide }), N = tr.N;
    var gapSeg = function (i) { return !!tr.inGap((i + .5) * tr.seg); };
    var cA = new T3.Color(d.road), cB = cA.clone().multiplyScalar(1.13);
    ribbon(tr, scene, -HW, HW, 0, 0, function (i) { return (d.id === 'troi' ? Math.floor(i / 3) % 2 : Math.floor(i / 8) % 2) ? cA : cB; }, lam, 1, gapSeg);
    [-1, 1].forEach(function (s) {
      ribbon(tr, scene, s * (HW - .2), s * (HW + .9), .03, .12, function (i) { return d.curb[Math.floor(i / 2) % 2]; }, VC({ side: T3.DoubleSide, emissive: d.night ? 0x222222 : 0 }), 1, gapSeg);
      ribbon(tr, scene, s * (HW + .9), s * (HW + .9), .12, 1.1, function (i) { return i % 6 < 5 ? d.curb[1 - Math.floor(i / 6) % 2] : null; }, lam, 1, gapSeg);
    });
    ribbon(tr, scene, -.15, .15, .04, .04, function (i) { return i % 5 < 2 ? 0xfff2b0 : null; }, new T3.MeshBasicMaterial({ vertexColors: true }), 1, gapSeg);
    ribbon(tr, scene, -HW - .9, HW + .9, -1.2, -1.2, function () { return d.side; }, lam, 2, function (i) { return gapSeg(i) || gapSeg(i + 1); });
    [-1, 1].forEach(function (s) { ribbon(tr, scene, s * (HW + .9), s * (HW + .9), -1.2, .12, function () { return d.side; }, lam, 1, gapSeg); });

    if (d.ground !== null) {
      var ground = new T3.Mesh(new T3.PlaneGeometry(1600, 1600, 1, 1), new T3.MeshLambertMaterial({ color: d.ground })); ground.rotation.x = -Math.PI / 2; ground.position.y = d.gy; scene.add(ground);
      /* trụ đỡ dưới đường cao */
      var pil = new T3.InstancedMesh(cyl(1.1, 1.4, 1, 7), new T3.MeshLambertMaterial({ color: d.side }), Math.ceil(N / 14)), o = new T3.Object3D(), n = 0;
      for (var i = 0; i < N; i += 14) { var p = tr.P[i], h = p.y - d.gy - 1.2; if (h < 1 || gapSeg(i)) continue; o.position.set(p.x, d.gy + h / 2, p.z); o.scale.set(1, h, 1); o.updateMatrix(); pil.setMatrixAt(n++, o.matrix); }
      pil.count = n; scene.add(pil);
      if (d.id !== 'bien') { /* đắp đất hai bên */
        [-1, 1].forEach(function (s) {
          var pos = [], q = function (i) { var a = tr.P[i].clone().addScaledVector(tr.R[i], s * (HW + .9)); a.y -= 1.2; var b = tr.P[i].clone().addScaledVector(tr.R[i], s * (HW + 2 + Math.max(0, tr.P[i].y) * .9)); b.y = d.gy; return [a, b]; };
          for (var i = 0; i < N; i += 2) { if (gapSeg(i) || gapSeg(i + 1)) continue; var A = q(i), B = q((i + 2) % N);[A[0], A[1], B[0], A[1], B[1], B[0]].forEach(function (v) { pos.push(v.x, v.y, v.z); }); }
          var geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
          scene.add(new T3.Mesh(geo, new T3.MeshLambertMaterial({ color: d.id === 'lua' ? 0x3a2630 : 0x3f8a36, side: T3.DoubleSide })));
        });
      }
    }
    /* cảnh vật */
    var near = function (x, z, min) { for (var i = 0; i < N; i += 6) { var p = tr.P[i]; if ((p.x - x) * (p.x - x) + (p.z - z) * (p.z - z) < min * min) return true; } return false; };
    propGeos(d.id).forEach(function (pr) {
      var mesh = new T3.InstancedMesh(pr.g, VC(pr.glow ? { emissive: 0x332018 } : {}), pr.n), o = new T3.Object3D(), n = 0, tries = 0;
      while (n < pr.n && tries++ < pr.n * 6) {
        var i = Math.floor(ran() * N), side = ran() < .5 ? -1 : 1, dist = pr.d[0] + ran() * (pr.d[1] - pr.d[0]), p = tr.P[i].clone().addScaledVector(tr.R[i], side * dist);
        if (near(p.x, p.z, Math.min(pr.d[0], 11) - .5)) continue;
        var y = d.ground === null ? p.y + (pr.dy || 0) - ran() * 8 : d.gy + Math.max(0, Math.max(0, tr.P[i].y) - (dist - HW) * 1.1) * (d.id === 'bien' ? 0 : 1);
        o.position.set(p.x, y, p.z); o.rotation.set(0, d.id === 'rung' && pr.d[1] < 16 ? Math.atan2(tr.P[i].x - p.x, tr.P[i].z - p.z) : ran() * 6.28, 0); var k = .75 + ran() * .6; o.scale.set(k, k, k); o.updateMatrix(); mesh.setMatrixAt(n++, o.matrix);
      }
      mesh.count = n; scene.add(mesh);
    });
    landmarks(tr, scene, world, ran);
    /* cổng đích và cổng từng khu */
    function arch(f, text, col, big) {
      var fr = tr.frame(f * tr.len, { p: new V(), t: new V(), u: new V(), r: new V() }), grp = new T3.Group();
      var mat = new T3.MeshLambertMaterial({ color: col });
      [-1, 1].forEach(function (s) { var post = new T3.Mesh(cyl(.45, .55, 8), mat); post.position.set(s * (HW + 1.4), 4, 0); grp.add(post); var k = new T3.Mesh(ball(.8), mat); k.position.set(s * (HW + 1.4), 8.4, 0); grp.add(k); });
      var sign = new T3.Mesh(new T3.PlaneGeometry(HW * 2 + 2, big ? 2.6 : 2), new T3.MeshBasicMaterial({ map: textTex(text, 768, big ? 110 : 84, big ? '#111' : '#2a1d6a', '#ffe27a', big ? 74 : 54), side: T3.DoubleSide })); sign.position.y = 7.2; sign.rotation.y = Math.PI; grp.add(sign);
      grp.position.copy(fr.p); grp.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(fr.r, fr.u, fr.t.clone().negate())); grp.rotateY(0); scene.add(grp);
    }
    arch(.004, '🏁 ĐÍCH 🏁', 0xffffff, true);
    d.sections.forEach(function (s, i) { if (i && !tr.special(s[0])) arch(s[0], s[1], d.curb[0], false); });
    var checker = document.createElement('canvas'); checker.width = 128; checker.height = 32; var cx = checker.getContext('2d');
    for (var a = 0; a < 16; a++) for (var b = 0; b < 4; b++) { cx.fillStyle = (a + b) % 2 ? '#111' : '#fff'; cx.fillRect(a * 8, b * 8, 8, 8); }
    function decal(s, lat, w, l, tex) {
      var f = tr.frame(s), m = new T3.Mesh(new T3.PlaneGeometry(w, l), new T3.MeshBasicMaterial({ map: tex, transparent: true, side: T3.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 }));
      m.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(f.r, f.t, f.u)); m.position.copy(f.p).addScaledVector(f.r, lat).addScaledVector(f.u, .07); scene.add(m); return m;
    }
    var ct = new T3.CanvasTexture(checker); ct.colorSpace = T3.SRGBColorSpace; decal(1, 0, HW * 2, 4, ct);
    var pc = document.createElement('canvas'); pc.width = 64; pc.height = 96; var px = pc.getContext('2d'); px.fillStyle = '#ff7a1a'; px.fillRect(0, 0, 64, 96); px.strokeStyle = '#fff'; px.lineWidth = 9;
    for (var j = 0; j < 3; j++) { px.beginPath(); px.moveTo(10, 34 + j * 28); px.lineTo(32, 14 + j * 28); px.lineTo(54, 34 + j * 28); px.stroke(); }
    var pt = new T3.CanvasTexture(pc); pt.colorSpace = T3.SRGBColorSpace; tr.pads.forEach(function (q) { decal(q.s, q.lat, 4, 6, pt); });
    var mc = textTex('', 8, 8, '#4a2c14', '#000', 1); (d.mud || []).forEach(function (m) { for (var s = m[0] * tr.len; s < m[1] * tr.len; s += 3) decal(s, (m[2] + m[3]) / 2, m[3] - m[2], 3.4, mc); });
    var wt = textTex('💨', 64, 64, null, '#fff', 46); (d.wind || []).forEach(function (w) { for (var s = w[0] * tr.len; s < w[1] * tr.len; s += 9) decal(s, 0, 5, 5, wt); });
    /* vạch đầu cú nhảy */
    tr.gaps.forEach(function (q) { var r = textTex('▲ ▲ ▲', 256, 48, '#ffd23e', '#c0203a', 40); decal(q[0] - 2, 0, HW * 2, 3.5, r); });
    return world;
  }

  function landmarks(tr, scene, world, ran) {
    var d = tr.def, parts = [], i;
    var add = function (geo, mat, x, y, z) { var m = new T3.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); return m; };
    var L = function (c, e) { return new T3.MeshLambertMaterial({ color: c, emissive: e || 0 }); };
    if (d.id === 'bien') {
      add(cyl(4, 6, 40, 12), L(0xf4f0e8), 30, 18, -20); add(cyl(4.6, 4.8, 5, 12), L(0xd8384a), 30, 26, -20); add(cyl(4.2, 4.3, 5, 12), L(0xd8384a), 30, 12, -20); add(ball(3), L(0xfff0a0, 0xaa8830), 30, 40, -20); add(cone(5, 5, 12), L(0xd8384a), 30, 44, -20);
      add(cyl(46, 58, 6, 16), L(0xe8cc8a), 30, -1, -20);
      add(box(26, 7, 9), L(0x7a4a2a), -70, 2, 40).rotation.set(.1, .7, .14); add(cyl(.6, .6, 26), L(0x5a3418), -70, 14, 40).rotation.z = .15; add(new T3.PlaneGeometry(10, 12), new T3.MeshLambertMaterial({ color: 0xf0e8d0, side: T3.DoubleSide }), -68, 18, 40);
      add(ball(26, 24, 16), new T3.MeshBasicMaterial({ color: 0xffd890, fog: false }), -620, 40, -260);
    } else if (d.id === 'rung') {
      for (i = 0; i < 5; i++) add(box(60 - i * 11, 7, 60 - i * 11), L(i % 2 ? 0x8a8e70 : 0x767c5e), 0, 2 + i * 7, 0);
      add(box(12, 10, 12), L(0x9a9a7a), 0, 40, 0); add(cone(11, 8, 4), L(0xc89a3a, 0x332200), 0, 49, 0).rotation.y = .785;
      add(new T3.PlaneGeometry(9, 34), new T3.MeshBasicMaterial({ color: 0xbfeee8, transparent: true, opacity: .75, side: T3.DoubleSide }), 0, 16, 30.6);
    } else if (d.id === 'lua') {
      add(new T3.CylinderGeometry(22, 120, 110, 24, 1, true), new T3.MeshLambertMaterial({ color: 0x3a2432, side: T3.DoubleSide }), 0, 52, 0);
      var lava = add(new T3.CircleGeometry(21, 24), new T3.MeshBasicMaterial({ color: 0xff6a10 }), 0, 104, 0); lava.rotation.x = -Math.PI / 2;
      for (i = 0; i < 7; i++) { var an = i * .9 + .3, flow = add(new T3.PlaneGeometry(4 + i % 3, 140), new T3.MeshBasicMaterial({ color: i % 2 ? 0xff5a12 : 0xff8a1e, side: T3.DoubleSide, fog: false }), Math.cos(an) * 74, 52, Math.sin(an) * 74); flow.lookAt(Math.cos(an) * 300, 52 + 190, Math.sin(an) * 300); flow.rotateX(0); }
      var glow = [], gm = new T3.MeshBasicMaterial({ color: 0xffa030 });
      for (i = 0; i < 40; i++) glow.push(add(ball(1.2, 6, 4), gm, 0, -10, 0));
      world.anim.push(function (t) { glow.forEach(function (m, i) { var u = (t * .18 + i * .137) % 1, a = i * 2.4; m.position.set(Math.cos(a) * u * 50, 104 + 90 * u - 100 * u * u, Math.sin(a) * u * 50); }); });
      for (i = 0; i < 30; i++) { var p = add(new T3.CircleGeometry(8 + ran() * 22, 14), new T3.MeshBasicMaterial({ color: i % 2 ? 0xd8400c : 0xff7a1a }), (ran() - .5) * 560, -0.8 + i * .004, (ran() - .5) * 480); p.rotation.x = -Math.PI / 2; }
    } else {
      var wall = L(0xf4ecff, 0x2a2440), roof = L(0x6a5af0, 0x14104a), gold = L(0xffd24a, 0x554000);
      add(cone(60, 50, 9), L(0x7a68a8), 0, -5, 0).rotation.x = Math.PI; add(cyl(60, 60, 4, 24), L(0x4ab884), 0, 21, 0);
      add(box(44, 24, 34), wall, 0, 35, 0);
      [[-24, -19, 34], [24, -19, 34], [-24, 19, 34], [24, 19, 34], [0, 0, 62]].forEach(function (a) { var h = a[2]; add(cyl(6, 7, h, 10), wall, a[0], 23 + h / 2, a[1]); add(cone(9, 16, 10), roof, a[0], 31 + h, a[1]); add(ball(1.3), gold, a[0], 40 + h, a[1]); });
      var win = new T3.MeshBasicMaterial({ color: 0xffd86a }); for (i = -3; i <= 3; i++) { add(box(2.4, 4, .4), win, i * 5.4, 38, 17.3); add(box(2.4, 4, .4), win, i * 5.4, 38, -17.3); }
      /* sao trời và pháo hoa */
      var sp = []; for (i = 0; i < 700; i++) { var u = ran() * 6.283, v = ran() * 1.3; sp.push(Math.cos(u) * Math.cos(v) * 700, Math.sin(v) * 700, Math.sin(u) * Math.cos(v) * 700); }
      var sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.Float32BufferAttribute(sp, 3)); scene.add(new T3.Points(sg, new T3.PointsMaterial({ color: 0xdde4ff, size: 2, sizeAttenuation: false, fog: false })));
      var fws = []; [0xff5fd2, 0x5ad8ff, 0xffd23e, 0x7fffa0].forEach(function (col, k) {
        var dirs = [], geo = new T3.BufferGeometry(); for (var j = 0; j < 90; j++) { var d3 = new V(ran() - .5, ran() - .5, ran() - .5).normalize(); dirs.push(d3); }
        geo.setAttribute('position', new T3.Float32BufferAttribute(new Float32Array(270), 3)); var m = new T3.PointsMaterial({ color: col, size: 3, transparent: true, fog: false }); var pts = new T3.Points(geo, m); pts.frustumCulled = false; scene.add(pts); fws.push({ pts: pts, dirs: dirs, k: k, c: new V(), n: -1 });
      });
      world.anim.push(function (t) { fws.forEach(function (f) { var x = t / 2.6 + f.k * .27, n = Math.floor(x), u = x - n; if (n !== f.n) { f.n = n; var a = n * 2.3 + f.k * 1.7; f.c.set(Math.cos(a) * 290, 80 + (n * 37 % 50), Math.sin(a) * 260); } var p = f.pts.geometry.attributes.position; for (var j = 0; j < 90; j++) { var r = 34 * (1 - Math.pow(1 - u, 3)); p.setXYZ(j, f.c.x + f.dirs[j].x * r, f.c.y + f.dirs[j].y * r - 16 * u * u, f.c.z + f.dirs[j].z * r); } p.needsUpdate = true; f.pts.material.opacity = 1 - u * u; }); });
      (d.loops || []).concat(d.cork || []).forEach(function (l) { var col = [0xff5f7a, 0xffb02a, 0xffe23e, 0x5ae08a, 0x4ab8ff, 0xb06aff]; for (var j = 0; j <= 6; j++) { var f = tr.frame((l[0] + (l[1] - l[0]) * j / 6) * tr.len, { p: new V(), t: new V(), u: new V(), r: new V() }), ring = add(new T3.TorusGeometry(HW + 2, .35, 8, 40), new T3.MeshBasicMaterial({ color: col[j % 6] }), 0, 0, 0); ring.position.copy(f.p).addScaledVector(f.u, 2.5); ring.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(f.r, f.u, f.t)); } });
    }
  }

  /* ---------- tay đua ---------- */
  var CHARS = [
    { id: 'canhcut', name: 'Cụt Bảnh', icon: '🐧', kart: 0x2a7aff, fur: 0x2a3050, face: 0xffffff, nose: 0xffa020, ear: 'none', spd: 1.0, acc: 1.0, turn: 1.02 },
    { id: 'meo', name: 'Mướp Lém', icon: '🐱', kart: 0xff3a5a, fur: 0xe8862a, face: 0xfff0d8, nose: 0xd85a6a, ear: 'tri', spd: 1.02, acc: .96, turn: 1.0 },
    { id: 'tho', name: 'Thỏ Bông', icon: '🐰', kart: 0xff6ac0, fur: 0xf6eeee, face: 0xffffff, nose: 0xff7aa0, ear: 'long', spd: .98, acc: 1.08, turn: 1.0 },
    { id: 'chuot', name: 'Hạt Dẻ', icon: '🐹', kart: 0xffb81e, fur: 0xd89a58, face: 0xfff4e0, nose: 0xc86a5a, ear: 'round', spd: .97, acc: 1.1, turn: 1.05 },
    { id: 'gau', name: 'Trúc Béo', icon: '🐼', kart: 0x35c46a, fur: 0xf4f4f4, face: 0xffffff, nose: 0x222222, ear: 'round', earC: 0x222222, patch: true, spd: 1.04, acc: .92, turn: .95 },
    { id: 'cao', name: 'Cáo Lửa', icon: '🦊', kart: 0x8a4aff, fur: 0xf2641e, face: 0xfff6ea, nose: 0x2a1a1a, ear: 'tri', tail: true, spd: 1.0, acc: 1.02, turn: 1.0 }
  ];
  /* hộp bo tròn, pháp tuyến mượt để viền nét không bị hở */
  function rbox(w, h, d, r) {
    var geo = new T3.BoxGeometry(w, h, d, 8, 8, 8), p = geo.attributes.position, n = geo.attributes.normal, v = new V(), q = new V();
    var ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r, cl = function (x, m) { return Math.max(-m, Math.min(m, x)); };
    for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); q.set(cl(v.x, ix), cl(v.y, iy), cl(v.z, iz)); v.sub(q).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(q); p.setXYZ(i, v.x, v.y, v.z); }
    return geo;
  }
  var gradT = null;
  function grad() { if (!gradT) { gradT = new T3.DataTexture(new Uint8Array([110, 170, 235, 255]), 4, 1, T3.RedFormat); gradT.minFilter = gradT.magFilter = T3.NearestFilter; gradT.needsUpdate = true; } return gradT; }
  function lineMat(w) {
    var m = new T3.MeshBasicMaterial({ color: 0x1a1030, side: T3.BackSide });
    m.onBeforeCompile = function (sh) { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * ' + w.toFixed(3) + ';'); };
    m.customProgramCacheKey = function () { return 'line' + w; };
    return m;
  }
  function inked(geo, w) { var g3 = new T3.Group(); g3.add(new T3.Mesh(geo, new T3.MeshToonMaterial({ vertexColors: true, gradientMap: grad() }))); g3.add(new T3.Mesh(geo, lineMat(w))); return g3; }
  function kartMesh(c) {
    var p = [], k = c.kart, dark = 0x2a2a3a, wheels = [], white = 0xffffff;
    var cap = function (r, l) { return new T3.CapsuleGeometry(r, l, 6, 14); }, B = function (r) { return new T3.SphereGeometry(r, 24, 18); };
    /* thân xe */
    p.push([rbox(1.7, .5, 2.5, .24), k, [0, .62, -.05]], [rbox(1.15, .42, 1.0, .2), k, [0, .8, 1.02], [.2, 0, 0]], [rbox(.34, .1, .95, .05), white, [0, 1.02, 1.05], [.2, 0, 0]], [cap(.17, 1.75), white, [0, .48, 1.55], [0, 0, 1.5708]], [cap(.17, 1.4), dark, [0, .5, -1.42], [0, 0, 1.5708]]);
    [-1, 1].forEach(function (s) {
      p.push([rbox(.42, .38, 1.35, .18), k, [s * .88, .6, -.05]], [B(.13), 0xfff2a0, [s * .42, .8, 1.52]], [rbox(.55, .2, .7, .09), k, [s * 1.05, 1.0, -.98]], [cap(.08, .5), dark, [s * .65, 1.1, -1.32], [-.25, 0, 0]], [cyl(.15, .12, .55, 14), 0xc8ccd8, [s * .42, .72, -1.66], [1.5708, 0, 0]], [B(.11), dark, [s * .42, .72, -1.92]]);
    });
    p.push([rbox(1.9, .14, .5, .07), k, [0, 1.42, -1.42], [-.12, 0, 0]], [rbox(1.1, .85, .32, .15), dark, [0, 1.15, -.78], [-.18, 0, 0]], [new T3.TorusGeometry(.27, .065, 10, 24), dark, [0, 1.28, .52], [-.5, 0, 0]], [cyl(.05, .05, .5, 8), dark, [0, 1.08, .6], [-.9, 0, 0]]);
    /* tay đua: đầu to kiểu hoạt hình */
    p.push([cap(.36, .3), c.fur, [0, 1.3, -.3]], [B(.28), c.face, [0, 1.27, -.02], [0, 0, 0], [1, 1.25, .55]]);
    p.push([B(.72), c.fur, [0, 2.2, -.22], [0, 0, 0], [1.08, .98, 1]], [B(.5), c.face, [0, 2.03, .12], [0, 0, 0], [1.15, .78, .85]]);
    p.push([new T3.TorusGeometry(.34, .11, 10, 24), k, [0, 1.62, -.2], [1.5708, 0, 0]], [rbox(.22, .5, .1, .05), k, [.3, 1.4, .12], [-.2, 0, -.25]]);
    [-1, 1].forEach(function (s) {
      if (c.patch) p.push([B(.24), dark, [s * .28, 2.3, .38], [0, 0, s * .55], [1, 1.35, .45]]);
      p.push([B(.17), white, [s * .27, 2.3, .45], [0, 0, 0], [1, 1.2, .62]], [B(.112), 0x1c1430, [s * .265, 2.285, .545], [0, 0, 0], [1, 1.2, .6]], [B(.04), white, [s * .3, 2.35, .625]], [B(.018), white, [s * .23, 2.24, .625]]);
      p.push([B(.12), 0xff8a9a, [s * .5, 2.02, .42], [0, s * .6, 0], [1.1, .65, .3]]);
      p.push([cap(.13, .42), c.fur, [s * .42, 1.34, .18], [1.25, -s * .35, 0]], [B(.15), c.face, [s * .28, 1.29, .5]]);
      if (c.ear === 'tri') p.push([cone(.3, .62, 16), c.fur, [s * .46, 2.9, -.24], [0, 0, -s * .36]], [cone(.17, .38, 16), 0xffb8b0, [s * .455, 2.87, -.1], [0, 0, -s * .36]]);
      if (c.ear === 'long') p.push([cap(.17, .72), c.fur, [s * .32, 3.18, -.32], [-.12, 0, -s * .2]], [cap(.085, .6), 0xffaac4, [s * .32, 3.19, -.18], [-.12, 0, -s * .2]]);
      if (c.ear === 'round') p.push([B(.27), c.earC || c.fur, [s * .55, 2.8, -.26], [0, 0, 0], [1, 1, .55]], [B(.14), c.patch ? dark : 0xffb8b0, [s * .545, 2.79, -.13], [0, 0, 0], [1, 1, .35]]);
    });
    if (c.id === 'canhcut') p.push([cone(.2, .42, 18), c.nose, [0, 2.07, .72], [1.5708, 0, 0], [1.25, 1, .7]], [B(.14), c.fur, [0, 2.92, -.15], [-.3, 0, .3], [.5, 1.3, .5]]);
    else p.push([B(.09), c.nose, [0, 2.1, .56], [0, 0, 0], [1.25, .85, 1]], [new T3.TorusGeometry(.085, .022, 8, 14, Math.PI), 0x3a1a2a, [-.085, 1.99, .555], [0, 0, Math.PI]], [new T3.TorusGeometry(.085, .022, 8, 14, Math.PI), 0x3a1a2a, [.085, 1.99, .555], [0, 0, Math.PI]]);
    if (c.tail) p.push([cap(.26, .55), c.fur, [0, 1.6, -1.02], [-.75, 0, 0]], [B(.27), white, [0, 1.98, -1.42]]);
    var g3 = new T3.Group(); g3.add(inked(merge(p), .045));
    var wg = merge([[new T3.TorusGeometry(.32, .19, 14, 28), 0x2a2838, [0, 0, 0], [0, 1.5708, 0]], [cyl(.22, .22, .3, 20), 0xf4f4ff, [0, 0, 0], [0, 0, 1.5708]], [cyl(.1, .1, .36, 12), k, [0, 0, 0], [0, 0, 1.5708]], [box(.33, .07, .38), 0x8888a0, [0, 0, 0]]]);
    [[-1.12, .5, .95], [1.12, .5, .95], [-1.18, .5, -.92], [1.18, .5, -.92]].forEach(function (a, i) { var w = inked(wg, .04); w.position.set(a[0], a[1], a[2]); if (i > 1) w.scale.set(1.15, 1.08, 1.08); g3.add(w); wheels.push(w); });
    var flame = new T3.Group(); [-.42, .42].forEach(function (x) { [[.24, 1.4, 0xff7a10], [.13, .9, 0xfff0a0]].forEach(function (q) { var f = new T3.Mesh(cone(q[0], q[1], 12), new T3.MeshBasicMaterial({ color: q[2], transparent: true, opacity: .92, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.position.set(x, .72, -1.9 - q[1] / 2); flame.add(f); }); }); flame.visible = false; g3.add(flame);
    var bub = new T3.Mesh(ball(2.3, 24, 18), new T3.MeshBasicMaterial({ color: 0x7ad8ff, transparent: true, opacity: .25, depthWrite: false })); bub.position.y = 1.5; bub.visible = false; g3.add(bub);
    var sh = new T3.Mesh(new T3.CircleGeometry(1.6, 24), new T3.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 })); sh.rotation.x = -Math.PI / 2; sh.scale.set(1, 1.2, 1); sh.position.y = .09; g3.add(sh);
    return { root: g3, wheels: wheels, flame: flame, shield: bub, shadow: sh };
  }

  g.WORLD = { TRACKS: TRACKS, CHARS: CHARS, HW: HW, Track: Track, build: build, kartMesh: kartMesh, textTex: textTex, merge: merge, VC: VC };
})(window);
