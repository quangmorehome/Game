/* Ghép Hình: kéo, xoay, nối mảnh; đua với máy giả lập. */
(function () {
'use strict';
var $ = function (i) { return document.getElementById(i); };
function get(k, d) { try { var v = localStorage.getItem('gh.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function set(k, v) { try { localStorage.setItem('gh.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
var W = ART.W, H = ART.H;
var SIZES = [[12, 4, 3], [24, 6, 4], [54, 9, 6], [96, 12, 8], [150, 15, 10]];
/* giây mỗi mảnh của máy */
var BOTS = [['Máy thong thả', 9], ['Máy vừa', 5.5], ['Máy nhanh', 3.5], ['Không đua', 0]];
var opt = { pic: get('pic', 'phoco'), kind: get('kind', 'jig'), size: get('size', 24), rot: get('rot', 1), bot: get('bot', 1), sound: get('sound', 1) };
var photo = get('photo', null), images = {};

function picture(id, done) {
  if (images[id]) return done(images[id]);
  if (id === 'photo') { if (!photo) return done(null); var i = new Image(); i.onload = function () { var c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(i, 0, 0, W, H); images.photo = c; done(c); }; i.onerror = function () { done(null); }; i.src = photo; return; }
  images[id] = ART.make(id); done(images[id]);
}
function picName(id) { if (id === 'photo') return 'Ảnh của bạn'; var s = ART.list.filter(function (x) { return x.id === id; })[0]; return s ? s.name : ''; }
function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

/* ---------- âm thanh ---------- */
var actx;
function beep(f, d, v) { if (!opt.sound) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(v || .12, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d); } catch (e) { } }

/* ---------- menu ---------- */
function seg(id, items, key) {
  var box = $(id); box.innerHTML = '';
  items.forEach(function (it) { var b = document.createElement('button'); b.type = 'button'; b.textContent = it[1]; b.setAttribute('aria-pressed', opt[key] === it[0]); b.onclick = function () { opt[key] = it[0]; set(key, it[0]); menu(); }; box.appendChild(b); });
}
function menu() {
  var box = $('pics');
  if (!box.children.length) {
    ART.list.concat([{ id: 'photo' }]).forEach(function (s) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.id = s.id; box.appendChild(b);
      b.onclick = function () { if (s.id === 'photo' && (!photo || opt.pic === 'photo')) { $('file').click(); return; } opt.pic = s.id; set('pic', s.id); menu(); };
    });
  }
  Array.prototype.forEach.call(box.children, function (b) {
    var id = b.dataset.id; b.setAttribute('aria-pressed', id === opt.pic);
    if (b.dataset.done === (id === 'photo' ? String(!!photo) + (photo ? photo.length : '') : '1')) return;
    b.dataset.done = id === 'photo' ? String(!!photo) + (photo ? photo.length : '') : '1'; b.innerHTML = '';
    var label = document.createElement('span'); label.textContent = id === 'photo' ? (photo ? 'Ảnh của bạn (chạm lại để đổi)' : 'Chọn ảnh gia đình') : picName(id);
    if (id === 'photo' && !photo) { var p = document.createElement('div'); p.className = 'ph'; p.textContent = '📷'; b.appendChild(p); b.appendChild(label); return; }
    var c = document.createElement('canvas'); c.width = 300; c.height = 200; b.appendChild(c); b.appendChild(label);
    picture(id, function (im) { if (im) c.getContext('2d').drawImage(im, 0, 0, 300, 200); });
  });
  seg('sKind', [['jig', 'Răng cưa'], ['tile', 'Gạch vuông']], 'kind');
  seg('sSize', SIZES.map(function (s) { return [s[0], s[0] + ' mảnh']; }), 'size');
  seg('sRot', [[1, 'Có (khó hơn)'], [0, 'Không (cho bé)']], 'rot');
  seg('sBot', BOTS.map(function (b, i) { return [i, b[0]]; }), 'bot');
  var sv = get('save', null); $('resume').hidden = !sv;
  if (sv) $('resume').textContent = 'Chơi tiếp: ' + picName(sv.o.pic) + ', ' + sv.o.size + ' mảnh';
  var best = get('best', {})[bestKey(opt)]; $('best').textContent = best ? 'Kỷ lục của bạn với lựa chọn này: ' + fmt(best) : '';
}
function bestKey(o) { return [o.pic, o.kind, o.size, o.rot].join('|'); }
$('file').onchange = function () {
  var f = this.files[0]; this.value = ''; if (!f) return;
  var url = URL.createObjectURL(f), i = new Image();
  i.onload = function () {
    var c = document.createElement('canvas'); c.width = W; c.height = H; var k = Math.max(W / i.width, H / i.height);
    c.getContext('2d').drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); URL.revokeObjectURL(url);
    photo = c.toDataURL('image/jpeg', .85); images.photo = c; opt.pic = 'photo'; set('pic', 'photo');
    var sv = get('save', null); if (sv && sv.o.pic === 'photo') set('save', null);
    if (!set('photo', photo)) alert('Máy không đủ chỗ để nhớ ảnh, lần sau bạn cần chọn lại.');
    menu();
  };
  i.onerror = function () { alert('Không mở được ảnh này, hãy chọn ảnh JPG hoặc PNG.'); };
  i.src = url;
};

/* ---------- ván ghép ---------- */
var cv = $('cv'), g = cv.getContext('2d'), G = null, cam = { x: 0, y: 0, k: 1 }, DPR = 1, raf = 0, dirty = true;
function rand(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
/* một cạnh răng cưa từ (0,0) tới (1,0); d = hướng lồi */
function edgePts(d, j) {
  if (!d) return null; var a = j[0], b = j[1];
  return [[.2, 0, .38 + a, -.02 * d, .38 + a, .06 * d], [.38 + a, .14 * d, .28 + a, .24 * d + b, .5 + a, .25 * d + b], [.72 + a, .24 * d + b, .62 + a, .14 * d, .62 + a, .06 * d], [.62 + a, -.02 * d, .8, 0, 1, 0]];
}
function addEdge(path, x0, y0, x1, y1, e, rev) {
  if (!e) { path.lineTo(x1, y1); return; }
  var pts = [[0, 0]]; e.forEach(function (s) { pts.push([s[0], s[1]], [s[2], s[3]], [s[4], s[5]]); });
  if (rev) pts = pts.reverse().map(function (p) { return [1 - p[0], p[1]]; });
  var dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  /* lồi ra theo pháp tuyến của hướng gốc */
  var sg = rev ? -1 : 1;
  function at(p) { return [x0 + dx * p[0] + nx * len * p[1] * sg, y0 + dy * p[0] + ny * len * p[1] * sg]; }
  for (var i = 1; i < pts.length; i += 3) { var a = at(pts[i]), b = at(pts[i + 1]), c = at(pts[i + 2]); path.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1]); }
}
function build(o, img, seed) {
  var s = SIZES.filter(function (x) { return x[0] === o.size; })[0] || SIZES[1], C = s[1], R = s[2], pw = W / C, ph = H / R, rn = rand(seed), r, c;
  var hz = [], vt = [];
  function edge() { return o.kind === 'jig' ? edgePts(rn() < .5 ? 1 : -1, [(rn() - .5) * .09, (rn() - .5) * .05]) : null; }
  for (r = 0; r <= R; r++) { hz[r] = []; for (c = 0; c < C; c++) hz[r][c] = r > 0 && r < R ? edge() : null; }
  for (r = 0; r < R; r++) { vt[r] = []; for (c = 0; c <= C; c++) vt[r][c] = c > 0 && c < C ? edge() : null; }
  var pad = o.kind === 'jig' ? Math.max(pw, ph) * .34 : 4, pieces = [], res = Math.min(2, Math.max(1, 300 / Math.max(pw, ph)));
  for (r = 0; r < R; r++) for (c = 0; c < C; c++) {
    var x = -pw / 2, y = -ph / 2, p = new Path2D(); p.moveTo(x, y);
    addEdge(p, x, y, x + pw, y, hz[r][c], false);
    addEdge(p, x + pw, y, x + pw, y + ph, vt[r][c + 1], false);
    addEdge(p, x + pw, y + ph, x, y + ph, hz[r + 1][c], true);
    addEdge(p, x, y + ph, x, y, vt[r][c], true);
    p.closePath();
    var k = document.createElement('canvas'); k.width = Math.ceil((pw + pad * 2) * res); k.height = Math.ceil((ph + pad * 2) * res); var q = k.getContext('2d');
    q.setTransform(res, 0, 0, res, k.width / 2, k.height / 2);
    q.save(); q.clip(p); q.drawImage(img, -(c + .5) * pw, -(r + .5) * ph, W, H);
    var bw = Math.max(2, Math.min(pw, ph) * .045);
    q.lineWidth = bw * 2; q.translate(bw * .7, bw * .7); q.strokeStyle = 'rgba(255,255,255,.42)'; q.stroke(p); q.translate(-bw * 1.4, -bw * 1.4); q.strokeStyle = 'rgba(0,0,0,.36)'; q.stroke(p); q.restore();
    q.lineWidth = 1; q.strokeStyle = 'rgba(0,0,0,.6)'; q.stroke(p);
    pieces.push({ i: r * C + c, c: c, r: r, hx: (c + .5) * pw, hy: (r + .5) * ph, x: 0, y: 0, rot: 0, g: r * C + c, z: r * C + c, path: p, img: k, w: k.width / res, h: k.height / res });
  }
  return { o: o, img: img, C: C, R: R, pw: pw, ph: ph, pieces: pieces, seed: seed, time: 0, hints: 0, done: false, top: C * R };
}
/* rải mảnh quanh khoảng trống ở giữa, theo tỉ lệ màn hình */
function scatter(G) {
  var cell = Math.max(G.pw, G.ph) * (G.o.kind === 'jig' ? 1.42 : 1.18), aspect = Math.max(.45, Math.min(2.2, innerWidth / Math.max(1, innerHeight - 130)));
  var hw = W / 2 + cell * .25, hh = H / 2 + cell * .25, slots = [], m = 0, n = G.pieces.length;
  while (slots.length < n && m < 60) {
    m++; var th = hh + m * cell * .6, tw = hw + m * cell * .6; if (tw / th < aspect) tw = th * aspect; else th = tw / aspect;
    slots = [];
    var nx = Math.floor(2 * tw / cell), ny = Math.floor(2 * th / cell), i, j;
    for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var x = (i - (nx - 1) / 2) * cell, y = (j - (ny - 1) / 2) * cell; if (Math.abs(x) >= hw + cell * .35 || Math.abs(y) >= hh + cell * .35) slots.push([x + W / 2, y + H / 2]); }
  }
  slots.sort(function (a, b) { return Math.hypot((a[0] - W / 2) / aspect, a[1] - H / 2) - Math.hypot((b[0] - W / 2) / aspect, b[1] - H / 2); });
  slots = slots.slice(0, n);
  for (var k = slots.length - 1; k > 0; k--) { var z = (Math.random() * (k + 1)) | 0, t = slots[k]; slots[k] = slots[z]; slots[z] = t; }
  G.pieces.forEach(function (p, i) { p.x = slots[i][0] + (Math.random() - .5) * cell * .08; p.y = slots[i][1] + (Math.random() - .5) * cell * .08; p.rot = G.o.rot ? (Math.random() * 4) | 0 : 0; });
}
function rotv(x, y, r) { r = ((r % 4) + 4) % 4; return r === 0 ? [x, y] : r === 1 ? [-y, x] : r === 2 ? [-x, -y] : [y, -x]; }
function groupOf(G, id) { return G.pieces.filter(function (p) { return p.g === id; }); }
function joined(G) { var n = {}; G.pieces.forEach(function (p) { n[p.g] = (n[p.g] || 0) + 1; }); var best = 0, links = 0; Object.keys(n).forEach(function (k) { links += n[k] - 1; }); return links + (links ? 1 : 0); }
function progress(G) { var n = {}; G.pieces.forEach(function (p) { n[p.g] = 1; }); return (G.pieces.length - Object.keys(n).length) / (G.pieces.length - 1); }
function neighbours(G, p) { var out = []; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var c = p.c + d[0], r = p.r + d[1]; if (c >= 0 && c < G.C && r >= 0 && r < G.R) out.push(G.pieces[r * G.C + c]); }); return out; }
/* nối nhóm vừa thả với các nhóm đúng chỗ bên cạnh */
function snap(G, id) {
  var tol = Math.min(G.pw, G.ph) * .26, hit = false, again = true;
  while (again) {
    again = false; var mine = groupOf(G, id);
    for (var i = 0; i < mine.length && !again; i++) {
      var p = mine[i], nb = neighbours(G, p);
      for (var j = 0; j < nb.length; j++) {
        var q = nb[j]; if (q.g === id || q.rot !== p.rot) continue;
        var d = rotv(p.hx - q.hx, p.hy - q.hy, q.rot), dx = q.x + d[0] - p.x, dy = q.y + d[1] - p.y;
        if (Math.hypot(dx, dy) > tol) continue;
        mine.forEach(function (m) { m.x += dx; m.y += dy; m.g = q.g; }); id = q.g; hit = again = true; break;
      }
    }
  }
  if (hit) { G.top++; groupOf(G, id).forEach(function (m) { m.z = G.top; }); G.flash = { g: id, t: performance.now() }; }
  return hit;
}
function turn(G, p, dir) {
  var list = groupOf(G, p.g), cx = p.x, cy = p.y;
  list.forEach(function (m) { var d = rotv(m.x - cx, m.y - cy, dir); m.x = cx + d[0]; m.y = cy + d[1]; m.rot = (m.rot + dir + 4) % 4; });
}

/* ---------- vẽ ---------- */
function resize() { DPR = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(innerWidth * DPR); cv.height = Math.round(innerHeight * DPR); dirty = true; }
function bounds() { var a = [0, 0, W, H], m = Math.max(G.pw, G.ph) * .75; G.pieces.forEach(function (p) { a[0] = Math.min(a[0], p.x - m); a[1] = Math.min(a[1], p.y - m); a[2] = Math.max(a[2], p.x + m); a[3] = Math.max(a[3], p.y + m); }); return a; }
function fit() { var b = bounds(), w = innerWidth, h = innerHeight - 62 - 66; cam.k = Math.min(w / (b[2] - b[0]), h / (b[3] - b[1])); cam.x = (b[0] + b[2]) / 2; cam.y = (b[1] + b[3]) / 2; dirty = true; }
function toWorld(sx, sy) { return [(sx - innerWidth / 2) / cam.k + cam.x, (sy - (innerHeight / 2 - 2)) / cam.k + cam.y]; }
function draw() {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#3a3733'; g.fillRect(0, 0, cv.width, cv.height);
  var k = cam.k * DPR, ox = cv.width / 2 - cam.x * k, oy = cv.height / 2 - 2 * DPR - cam.y * k;
  g.setTransform(k, 0, 0, k, ox, oy);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, W, H); g.setLineDash([10, 10]); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2; g.strokeRect(0, 0, W, H); g.setLineDash([]);
  var order = G.pieces.slice().sort(function (a, b) { return a.z - b.z; }), size = {};
  G.pieces.forEach(function (p) { size[p.g] = (size[p.g] || 0) + 1; });
  var fl = G.flash && performance.now() - G.flash.t < 450 ? 1 - (performance.now() - G.flash.t) / 450 : 0;
  order.forEach(function (p) {
    var a = p.rot * Math.PI / 2, co = Math.cos(a), si = Math.sin(a), lift = drag && drag.piece && drag.piece.g === p.g;
    g.setTransform(k * co, k * si, -k * si, k * co, ox + p.x * k, oy + p.y * k);
    if (size[p.g] === 1 || lift) { g.save(); g.setTransform(k * co, k * si, -k * si, k * co, ox + p.x * k + (lift ? 9 : 3) * k, oy + p.y * k + (lift ? 13 : 5) * k); g.fillStyle = 'rgba(0,0,0,.32)'; g.fill(p.path); g.restore(); }
    g.drawImage(p.img, -p.w / 2, -p.h / 2, p.w, p.h);
    if (fl && G.flash.g === p.g) { g.fillStyle = 'rgba(255,240,170,' + fl * .5 + ')'; g.fill(p.path); }
  });
  if (fl) dirty = true;
}

/* ---------- máy ---------- */
function botTotal(G) { var s = BOTS[G.o.bot][1], n = G.pieces.length; return s ? Math.round(s * n * (1 + n / 500) * (G.o.rot ? 1 : .75) + 12) : 0; }
function botDone(G, t) { var T = botTotal(G); if (!T) return 0; var x = Math.min(1, t / T); var y = .55 * x + .45 * x * x * x; return Math.min(1, y); }
function hud() {
  if (!G) return; var me = progress(G), n = G.pieces.length, T = botTotal(G);
  $('time').textContent = fmt(G.time); $('yBar').style.width = me * 100 + '%'; $('yN').textContent = joined(G) + '/' + n;
  var bot = botDone(G, G.time); $('mBar').style.width = bot * 100 + '%'; $('mN').textContent = T ? Math.floor(bot * n) + '/' + n : '';
  $('mName').style.visibility = $('mBar').parentNode.style.visibility = T ? '' : 'hidden';
  if (T && !G.done && !G.toldBot && G.time >= T) { G.toldBot = true; note('Máy ghép xong rồi (' + fmt(T) + '). Bạn cứ ghép tiếp nhé.', 4000); beep(392, .4); }
}
var noteT = 0;
function note(t, ms) { $('note').textContent = t; $('note').hidden = false; clearTimeout(noteT); noteT = setTimeout(function () { $('note').hidden = true; }, ms || 2500); }

/* ---------- lưu ---------- */
function save() { if (!G || G.done || G.replay) return; set('save', { o: G.o, seed: G.seed, t: G.time, hints: G.hints, top: G.top, p: G.pieces.map(function (p) { return [Math.round(p.x), Math.round(p.y), p.rot, p.g, p.z]; }) }); }

/* ---------- vòng đời ---------- */
var lastT = 0, saveAt = 0, paused = false, anim = null, replayQ = null;
function loop(now) {
  raf = requestAnimationFrame(loop);
  var dt = Math.min(.25, (now - lastT) / 1000); lastT = now; if (!G || document.hidden) return;
  if (!paused && !G.done && !G.replay && G.started) { G.time += dt; if (now - saveAt > 4000) { saveAt = now; save(); } }
  if (anim && !paused) { dirty = true; anim.t += dt; var e = Math.min(1, anim.t / anim.dur); e = e * e * (3 - 2 * e); anim.list.forEach(function (m, i) { m.x = anim.from[i][0] + (anim.to[i][0] - anim.from[i][0]) * e; m.y = anim.from[i][1] + (anim.to[i][1] - anim.from[i][1]) * e; }); if (anim.t >= anim.dur) { var f = anim.then; anim = null; f(); } }
  if (replayQ && !anim && !paused) replayStep();
  hud(); if (dirty) { dirty = false; draw(); }
}
/* đưa nhóm của p tới đúng chỗ cạnh mảnh q */
function move(p, q, dur, then) {
  var list = groupOf(G, p.g), r = (q.rot - p.rot + 4) % 4; if (r) turn(G, p, r);
  var d = rotv(p.hx - q.hx, p.hy - q.hy, q.rot), dx = q.x + d[0] - p.x, dy = q.y + d[1] - p.y;
  G.top++; list.forEach(function (m) { m.z = G.top; });
  anim = { list: list, from: list.map(function (m) { return [m.x, m.y]; }), to: list.map(function (m) { return [m.x + dx, m.y + dy]; }), t: 0, dur: dur, then: function () { snap(G, p.g); beep(560, .12); dirty = true; if (then) then(); } };
}
/* cặp tiếp theo: mảnh nằm ngoài nhóm lớn nhất, kề với nhóm đó */
function nextPair() {
  var n = {}, big = null; G.pieces.forEach(function (p) { n[p.g] = (n[p.g] || 0) + 1; });
  Object.keys(n).forEach(function (k) { if (big === null || n[k] > n[big]) big = +k; });
  var base = n[big] > 1 ? G.pieces.filter(function (p) { return p.g === big; }) : [G.pieces[0]];
  for (var i = 0; i < base.length; i++) { var nb = neighbours(G, base[i]); for (var j = 0; j < nb.length; j++) if (nb[j].g !== base[i].g) return [nb[j], base[i]]; }
  return null;
}
function replayStep() {
  var pr = nextPair();
  if (!pr) { replayQ = null; note('Máy ghép xong. Bấm “Chọn tranh” để quay lại.', 8000); return; }
  if (!G.anchored) { G.anchored = true; var a = pr[1], r = (4 - a.rot) % 4; if (r) turn(G, a, r); var list = [a]; anim = { list: list, from: [[a.x, a.y]], to: [[a.hx, a.hy]], t: 0, dur: .5, then: function () { } }; return; }
  move(pr[0], pr[1], Math.max(.16, Math.min(.6, 14 / G.pieces.length)), null);
}
function start(o, saved, replay) {
  picture(o.pic, function (img) {
    if (!img) { note('Chưa có ảnh.'); return; }
    G = build(o, img, saved ? saved.seed : 1 + Math.floor(Math.random() * 1e9));
    document.body.classList.add('playing'); $('menu').hidden = true; $('play').hidden = false; $('end').hidden = true; $('pause').hidden = true; $('peek').hidden = true; $('note').hidden = true; $('bPeek').setAttribute('aria-pressed', 'false');
    paused = false; anim = null; replayQ = null; drag = null; ptr = {}; resize();
    if (saved) { saved.p.forEach(function (a, i) { var p = G.pieces[i]; p.x = a[0]; p.y = a[1]; p.rot = a[2]; p.g = a[3]; p.z = a[4]; }); G.time = saved.t; G.hints = saved.hints; G.top = saved.top; G.started = true; }
    else scatter(G);
    G.replay = !!replay; if (replay) { replayQ = true; }
    $('bHint').disabled = !!replay; $('peek').src = img.toDataURL('image/jpeg', .9); fit(); hud();
    if (!replay && !saved) note(o.rot ? 'Kéo để ghép. Chạm một cái để xoay mảnh.' : 'Kéo mảnh tới đúng chỗ để ghép.', 3500);
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); }
  });
}
function finish() {
  G.done = true; set('save', null); var T = botTotal(G), t = G.time, list = G.pieces.slice(); beep(523, .2); setTimeout(function () { beep(659, .2); }, 140); setTimeout(function () { beep(784, .5); }, 280);
  var best = get('best', {}), k = bestKey(G.o), rec = !G.hints && (!best[k] || t < best[k]); if (rec) { best[k] = t; set('best', best); }
  $('eTitle').textContent = !T ? 'Ghép xong rồi!' : t < T ? '🎉 Bạn thắng máy!' : 'Ghép xong, máy nhanh hơn một chút';
  $('eText').textContent = 'Thời gian của bạn: ' + fmt(t) + (T ? ' · Máy: ' + fmt(T) : '') + (G.hints ? ' · đã dùng ' + G.hints + ' gợi ý (không tính kỷ lục)' : rec ? ' · kỷ lục mới' : '');
  $('eImg').getContext('2d').drawImage(G.img, 0, 0, 600, 400);
  var mine = G; setTimeout(function () { if (G === mine) $('end').hidden = false; }, 700);
}
function toMenu() { document.body.classList.remove('playing'); save(); G = null; anim = null; replayQ = null; $('play').hidden = true; $('menu').hidden = false; menu(); }

/* ---------- chạm, kéo, phóng ---------- */
var ptr = {}, drag = null, pinch = null;
function pick(wx, wy) {
  var order = G.pieces.slice().sort(function (a, b) { return b.z - a.z; });
  g.setTransform(1, 0, 0, 1, 0, 0);
  for (var i = 0; i < order.length; i++) { var p = order[i], d = rotv(wx - p.x, wy - p.y, -p.rot); if (Math.abs(d[0]) < p.w / 2 && Math.abs(d[1]) < p.h / 2 && g.isPointInPath(p.path, d[0], d[1])) return p; }
  return null;
}
function busy() { return !G || G.done || paused || G.replay || anim || !$('peek').hidden; }
function raise(id) { G.top++; groupOf(G, id).forEach(function (m) { m.z = G.top; }); }
cv.addEventListener('pointerdown', function (e) {
  if (!G) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { }
  ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(ptr);
  if (ids.length === 2) { if (drag && drag.piece) drop(); drag = null; var a = ptr[ids[0]], b = ptr[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; return; }
  if (ids.length > 2) return;
  var w = toWorld(e.clientX, e.clientY), p = busy() ? null : pick(w[0], w[1]);
  drag = { id: e.pointerId, piece: p, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, right: e.button === 2 };
  if (p) { raise(p.g); G.started = true; dirty = true; }
});
cv.addEventListener('pointermove', function (e) {
  var at = ptr[e.pointerId]; if (!at || !G) return; at.x = e.clientX; at.y = e.clientY;
  var ids = Object.keys(ptr);
  if (pinch && ids.length >= 2) {
    var a = ptr[ids[0]], b = ptr[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    cam.x -= (mx - pinch.x) / cam.k; cam.y -= (my - pinch.y) / cam.k; zoom(d / (pinch.d || d), mx, my); pinch = { d: d, x: mx, y: my }; return;
  }
  if (!drag || drag.id !== e.pointerId) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) return;
  drag.moved = true; var dx = (e.clientX - drag.lx) / cam.k, dy = (e.clientY - drag.ly) / cam.k; drag.lx = e.clientX; drag.ly = e.clientY;
  if (drag.piece) groupOf(G, drag.piece.g).forEach(function (m) { m.x += dx; m.y += dy; }); else { cam.x -= dx; cam.y -= dy; }
  dirty = true;
});
function after(id) { var hit = snap(G, id); if (hit) { beep(520 + progress(G) * 420, .16); if (navigator.vibrate) navigator.vibrate(12); } if (progress(G) >= 1) finish(); else save(); dirty = true; return hit; }
function drop() { var p = drag && drag.piece; drag = null; if (p) after(p.g); }
function up(e) {
  if (!ptr[e.pointerId]) return; delete ptr[e.pointerId]; if (Object.keys(ptr).length < 2) pinch = null;
  if (!drag || drag.id !== e.pointerId || !G) return;
  var d = drag; drag = null; dirty = true; if (!d.piece) return;
  if (!d.moved && e.type === 'pointerup' && G.o.rot && !d.right) { turn(G, d.piece, 1); beep(330, .07, .08); }
  if (d.moved || (e.type === 'pointerup' && !d.right)) after(d.piece.g);
}
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('contextmenu', function (e) { e.preventDefault(); if (busy() || !G.o.rot) return; var w = toWorld(e.clientX, e.clientY), p = drag && drag.piece || pick(w[0], w[1]); if (p) { turn(G, p, -1); beep(330, .07, .08); if (!(drag && drag.piece)) after(p.g); dirty = true; } });
function zoom(f, sx, sy) { var a = toWorld(sx, sy); cam.k = Math.max(.08, Math.min(5, cam.k * f)); var b = toWorld(sx, sy); cam.x += a[0] - b[0]; cam.y += a[1] - b[1]; dirty = true; }
cv.addEventListener('wheel', function (e) { e.preventDefault(); if (!G) return; if (drag && drag.piece && G.o.rot) { turn(G, drag.piece, e.deltaY > 0 ? 1 : -1); dirty = true; return; } zoom(Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });

/* ---------- nút ---------- */
$('go').onclick = function () { if (opt.pic === 'photo' && !photo) { $('file').click(); return; } var sv = get('save', null); if (sv && !confirm('Đang có ván ghép dở. Bắt đầu ván mới sẽ bỏ ván đó, được chứ?')) return; set('save', null); start({ pic: opt.pic, kind: opt.kind, size: opt.size, rot: opt.rot, bot: opt.bot }); };
$('resume').onclick = function () { var sv = get('save', null); if (sv) start(sv.o, sv); };
$('bBack').onclick = function (e) { e.preventDefault(); toMenu(); };
$('bPeek').onclick = function () { var on = $('peek').hidden; $('peek').hidden = !on; this.setAttribute('aria-pressed', on); };
$('peek').onclick = function () { $('bPeek').onclick(); };
$('bHint').onclick = function () { if (busy() || drag) return; var pr = nextPair(); if (!pr) return; G.hints++; G.started = true; var mine = G; move(pr[0], pr[1], .7, function () { if (G === mine) { if (progress(G) >= 1) finish(); else save(); } }); };
$('bFit').onclick = function () { if (G) fit(); };
$('bPause').onclick = function () { if (!G || G.done) return; paused = true; save(); $('pause').hidden = false; };
$('bGo').onclick = function () { paused = false; $('pause').hidden = true; };
$('bRestart').onclick = function () { var o = G.o; set('save', null); start(o); };
$('bSound').onclick = function () { opt.sound = opt.sound ? 0 : 1; set('sound', opt.sound); this.textContent = opt.sound ? '🔊' : '🔇'; };
$('bSound').textContent = opt.sound ? '🔊' : '🔇';
$('eAgain').onclick = function () { start(G.o); };
$('eMenu').onclick = toMenu;
$('eWatch').onclick = function () { start(G.o, null, true); };
addEventListener('resize', function () { if (G) { resize(); fit(); } });
addEventListener('pagehide', save); document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
window.__gh = { get G() { return G; }, toScreen: function (x, y) { return [(x - cam.x) * cam.k + innerWidth / 2, (y - cam.y) * cam.k + innerHeight / 2 - 2]; }, rotv: rotv };
menu();
})();
