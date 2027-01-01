/* Hiển thị 3D bằng three.js cho mọi câu đố (dùng RX.build). */
(function (g) {
  'use strict';
  var T = g.THREE;
  function View(el, P, opt) {
    opt = opt || {};
    var self = this; this.P = P; this.el = el; this.state = new Uint8Array(P.solved); this.mask = null; this.ident = new Uint8Array(P.n); for (var ii = 0; ii < P.n; ii++) this.ident[ii] = ii; this.anim = null; this.queue = []; this.speed = 1; this.cubeH = opt.cubeH || 1 / 3;
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(32, 1, 0.1, 100);
    this.root = new T.Group(); this.scene.add(this.root);
    this.scene.add(new T.AmbientLight(0xffffff, 1.25));
    var l1 = new T.DirectionalLight(0xffffff, 0.55); l1.position.set(3, 5, 4); this.scene.add(l1);
    var l2 = new T.DirectionalLight(0xffffff, 0.2); l2.position.set(-4, -2, -3); this.scene.add(l2);
    this.ren = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opt.preserve });
    this.ren.setPixelRatio(Math.min(2, g.devicePixelRatio || 1));
    this.ren.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y';
    el.appendChild(this.ren.domElement);
    this.colors = P.spec.colors.map(function (c) { return new T.Color(c); });
    this.silver = new T.Color('#c9ced8'); this.dim = new T.Color('#2b2f3a'); this.blank = new T.Color('#9aa2b6');
    this.groups = []; this.cm = [];
    var inset = P.spec.inset || 0.9; this.edges = []; this.bodies = []; this.core = []; this.bm = []; this.glow = null; this.t0g = 0;
    P.st.forEach(function (s, i) {
      var grp = new T.Group(), c = s.c, n = s.n;
      function poly(scale, off, mat, flip) {
        var pts = s.verts.map(function (v) { return [c[0] + (v[0] - c[0]) * scale + n[0] * off, c[1] + (v[1] - c[1]) * scale + n[1] * off, c[2] + (v[2] - c[2]) * scale + n[2] * off]; });
        var geo = new T.BufferGeometry(), pos = [], idx = [], k;
        pts.forEach(function (p) { pos.push(p[0], p[1], p[2]); });
        for (k = 1; k < pts.length - 1; k++) idx.push(0, k, k + 1);
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
        mat.side = T.DoubleSide; return new T.Mesh(geo, mat);
      }
      var cm = new T.MeshBasicMaterial({ color: 0xffffff });
      var body = new T.MeshBasicMaterial({ color: 0x15171d }); self.bm.push(body); var bmesh = poly(1.0, 0.0, body); grp.add(bmesh);
      if (opt.ghost) {
        var lp = [], lg = new T.BufferGeometry();
        s.verts.forEach(function (v) { for (var a = 0; a < 3; a++) lp.push(c[a] + (v[a] - c[a]) * inset + n[a] * 0.014); });
        lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3));
        var lm = new T.LineBasicMaterial({ color: 0x8f9ab8, transparent: true }), line = new T.LineLoop(lg, lm);
        line.visible = false; grp.add(line); self.edges.push(line); self.bodies.push(bmesh);
      } var m = poly(inset, 0.012, cm); m.userData.i = i; grp.add(m);
      self.root.add(grp); self.groups.push(grp); self.cm.push(cm); grp.userData.mesh = m;
    });
    // lõi tối chặn nhìn xuyên (mỗi mặt nhỏ lại một chút)
    var tones = [0x262a33, 0x1f232b, 0x2d313b, 0x1b1e26, 0x242830, 0x30353f, 0x20242c, 0x292d36], coreMats = tones.map(function (c) { return new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }); }), fi = 0;
    P.spec.faces.forEach(function (f) { var c = [0, 0, 0]; var pts = f.verts.map(function (v) { return [v[0] * 0.55, v[1] * 0.55, v[2] * 0.55]; }); var geo = new T.BufferGeometry(), pos = [], idx = []; pts.forEach(function (p) { pos.push(p[0], p[1], p[2]); }); for (var k = 1; k < pts.length - 1; k++) idx.push(0, k, k + 1); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); var core = new T.Mesh(geo, coreMats[(fi++) % coreMats.length]); self.core.push(core); self.root.add(core); });
    this.rx = opt.rx !== undefined ? opt.rx : -0.55; this.ry = opt.ry !== undefined ? opt.ry : 0.7; this.dist = opt.dist || 6.4;
    this.applyView(); this.paint(); this.resize();
    // kéo để xoay khối
    var dn = null, moved = 0;
    var cv = this.ren.domElement, grab = false;
    cv.addEventListener('touchstart', function (e) { var t = e.touches[0]; grab = self.pick(t.clientX, t.clientY) >= 0; if (grab) e.preventDefault(); }, { passive: false });
    cv.addEventListener('touchmove', function (e) { if (grab) e.preventDefault(); }, { passive: false });
    cv.addEventListener('pointerdown', function (e) { try { cv.setPointerCapture(e.pointerId); } catch (_) { } if (self.paintOn && self.onPaint) { self.painting = true; dn = null; var i0 = self.pick(e.clientX, e.clientY); if (i0 >= 0) self.onPaint(i0); return; } dn = { x: e.clientX, y: e.clientY }; moved = 0; });
    cv.addEventListener('pointermove', function (e) { if (self.painting) { var i1 = self.pick(e.clientX, e.clientY); if (i1 >= 0) self.onPaint(i1); return; } if (!dn) return; var dx = e.clientX - dn.x, dy = e.clientY - dn.y; dn = { x: e.clientX, y: e.clientY }; moved += Math.abs(dx) + Math.abs(dy); self.ry += dx * 0.01; self.rx += dy * 0.01; self.rx = Math.max(-1.45, Math.min(1.45, self.rx)); self.applyView(); });
    cv.addEventListener('pointerup', function (e) { if (self.painting) { self.painting = false; return; } var was = dn; dn = null; if (was && moved < 6 && self.onTap) self.onTap(self.pick(e.clientX, e.clientY)); });
    cv.addEventListener('pointercancel', function () { dn = null; self.painting = false; });
    if (g.ResizeObserver) new ResizeObserver(function () { self.resize(); }).observe(el);
    this.loop = function (t) { self.tick(t); self.raf = requestAnimationFrame(self.loop); };
    this.raf = requestAnimationFrame(this.loop);
  }
  var V = View.prototype;
  V.applyView = function () {
    var q = new T.Quaternion().setFromEuler(new T.Euler(this.rx, this.ry, 0, 'XYZ')); this.root.quaternion.copy(q);
    this.cam.position.set(0, 0, this.dist); this.cam.lookAt(0, 0, 0); this.dirty = true;
  };
  V.resize = function () { var w = this.el.clientWidth || 300, h = this.el.clientHeight || 300; this.ren.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 2 * Math.atan(Math.tan(16 * Math.PI / 180) * h / w) * 180 / Math.PI : 32; this.cam.updateProjectionMatrix(); this.dirty = true; };
  V.pick = function (cx, cy) {
    var r = this.ren.domElement.getBoundingClientRect(), v = new T.Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), rc = new T.Raycaster();
    this.root.updateMatrixWorld(true); rc.setFromCamera(v, this.cam);
    var meshes = this.groups.map(function (gr) { return gr.userData.mesh; }), h = rc.intersectObjects(meshes, false);
    return h.length ? h[0].object.userData.i : -1;
  };
  V.setState = function (s) { this.state = new Uint8Array(s); for (var ii = 0; ii < this.P.n; ii++) this.ident[ii] = ii; this.paint(); };
  V.setMirror = function (b) { this.mirror = !!b; this.paint(); };
  // viền sáng + phình to nhẹ + nhấp nháy cho các ô được chỉ ra (mask theo danh tính ô, giống setMask); null = tắt
  V.setGlow = function (mask) { this.glow = mask; if (!mask) this.glowReset(); this.dirty = true; };
  V.glowEdge = function (i, on, ph) { if (!this.mask || !this.edges.length) return; if (on) { this.edges[i].material.color.setRGB(1, 0.78 + 0.2 * ph, 0.2 + 0.5 * ph); this.edges[i].material.opacity = 1; } };
  V.glowReset = function () { for (var i = 0; i < this.P.n; i++) { var gr = this.groups[i]; gr.scale.set(1, 1, 1); gr.position.set(0, 0, 0); this.bm[i].color.setHex(0x15171d); } };
  // phình theo TỪNG MẢNH (góc/cạnh): mọi ô cùng một mảnh biến đổi quanh tâm mảnh nên vẫn liền khối, không hở viền đen
  V.glowTick = function (t) {
    var ph = 0.5 + 0.5 * Math.sin(t / 280), P = this.P, h = this.cubeH || 1 / 3, i, p;
    if (!this.cub) { this.cub = {}; for (i = 0; i < P.n; i++) { p = P.st[i].piece; (this.cub[p] = this.cub[p] || { ids: [], c: [0, 0, 0] }).ids.push(i); } for (p in this.cub) { var cb = this.cub[p], s0 = P.st[cb.ids[0]]; cb.c = [s0.c[0] - s0.n[0] * h, s0.c[1] - s0.n[1] * h, s0.c[2] - s0.n[2] * h]; var l = Math.sqrt(cb.c[0] * cb.c[0] + cb.c[1] * cb.c[1] + cb.c[2] * cb.c[2]) || 1; cb.d = [cb.c[0] / l, cb.c[1] / l, cb.c[2] / l]; } }
    for (p in this.cub) {
      var cb2 = this.cub[p], on = false;
      for (i = 0; i < cb2.ids.length; i++) if (this.glow[this.ident[cb2.ids[i]]]) on = true;
      for (i = 0; i < cb2.ids.length; i++) {
        var id = cb2.ids[i], gr = this.groups[id];
        if (on) { var k = 1.06 + 0.04 * ph, lift = 0.05 + 0.04 * ph; gr.scale.set(k, k, k); gr.position.set(cb2.c[0] * (1 - k) + cb2.d[0] * lift, cb2.c[1] * (1 - k) + cb2.d[1] * lift, cb2.c[2] * (1 - k) + cb2.d[2] * lift); this.bm[id].color.setRGB(1, 0.78 + 0.2 * ph, 0.2 + 0.5 * ph); this.glowEdge(id, true, ph); }
        else { gr.scale.set(1, 1, 1); gr.position.set(0, 0, 0); this.bm[id].color.setHex(0x15171d); }
      }
    }
    this.dirty = true;
  };
  V.setMask = function (mask) { this.mask = mask; this.paint(); }; // mask: mảng bool theo vị trí; false = làm tối
  V.paint = function () {
    for (var i = 0; i < this.P.n; i++) {
      var col = this.state[i], c = col === 255 ? this.blank : this.mirror ? this.silver : this.colors[col];
      var off = !!this.mask && !this.mask[this.ident[i]];
      this.cm[i].color.copy(off ? this.dim : c);
      if (this.edges.length) {
        var see = !!this.mask, m = this.cm[i];
        if (!this.nPc) { var np = this.nPc = {}; this.P.st.forEach(function (x) { np[x.piece] = (np[x.piece] || 0) + 1; }); }
        var center = this.nPc[this.P.st[i].piece] === 1; /* tâm mờ vẫn giữ màu để định hướng */
        if (see && off && center) this.cm[i].color.copy(c);
        m.transparent = see && off; m.opacity = see && off ? (center ? 0.4 : 0.07) : 1; m.depthWrite = !(see && off); m.needsUpdate = true;
        this.bodies[i].visible = !see;
        this.edges[i].visible = see;
        this.edges[i].material.color.setHex(off ? 0x8f9ab8 : 0x05070c);
        this.edges[i].material.opacity = off ? 0.55 : 1;
      }
    }
    for (var q = 0; q < this.core.length; q++) this.core[q].visible = !(this.edges.length && this.mask);
    this.dirty = true;
  };
  // chạy một nước (có hoạt ảnh); mv = {perm,moved,axis,ang}
  V.play = function (mvv, cb, instant) {
    this.queue.push({ m: mvv, cb: cb }); if (instant) this.flush(); else this.next();
  };
  V.flush = function () { var self = this; if (this.anim) this.endAnim(); while (this.queue.length) { var q = this.queue.shift(); this.state = g.RX.apply(this.state, q.m); this.ident = g.RX.apply(this.ident, q.m); if (q.cb) q.cb(); } this.paint(); };
  V.next = function () {
    if (this.anim || !this.queue.length) return;
    var q = this.queue.shift(), self = this, grp = new T.Group(); this.root.add(grp);
    q.m.moved.forEach(function (i) { grp.add(self.groups[i]); });
    var dur = Math.max(60, 330 / this.speed * (Math.abs(q.m.ang) > 2 ? 1.5 : 1));
    this.anim = { m: q.m, cb: q.cb, grp: grp, t0: performance.now(), dur: dur, axis: new T.Vector3(q.m.axis[0], q.m.axis[1], q.m.axis[2]).normalize() };
  };
  V.endAnim = function () {
    var a = this.anim; if (!a) return; var self = this;
    a.m.moved.forEach(function (i) { self.root.add(self.groups[i]); }); this.root.remove(a.grp);
    this.state = g.RX.apply(this.state, a.m); this.ident = g.RX.apply(this.ident, a.m); this.paint(); this.anim = null; if (a.cb) a.cb();
  };
  V.tick = function (t) {
    var a = this.anim; if (this.glow) this.glowTick(t);
    if (a) { var p = Math.min(1, (t - a.t0) / a.dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; a.grp.quaternion.setFromAxisAngle(a.axis, a.m.ang * e); this.dirty = true; if (p >= 1) { this.endAnim(); this.next(); } }
    if (this.dirty) { this.dirty = false; this.ren.render(this.scene, this.cam); }
  };
  V.busy = function () { return !!this.anim || this.queue.length > 0; };
  V.destroy = function () { cancelAnimationFrame(this.raf); this.ren.dispose(); if (this.ren.domElement.parentNode) this.ren.domElement.parentNode.removeChild(this.ren.domElement); };
  g.RView = View;
})(window);
