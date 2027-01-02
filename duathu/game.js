/* Đua Thú 3D — luật đua, điều khiển, máy đua, vật phẩm, chướng ngại, giao diện. */
(function () {
  'use strict';
  var W = window.WORLD, T3 = THREE, V = T3.Vector3, HW = W.HW, LAPS = 3, $ = function (id) { return document.getElementById(id); };
  var store = { get: function (k, d) { try { var v = localStorage.getItem('dt.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem('dt.' + k, JSON.stringify(v)); } catch (e) { } } };
  var touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
  var opt = { ch: store.get('ch', 0), mode: store.get('mode', 'don'), tr: store.get('tr', 0), diff: store.get('diff', 1), auto: store.get('auto', touch), assist: store.get('assist', true), snd: store.get('snd', true), cc: store.get('cc', 1), cam: store.get('cam', 0), tilt: store.get('tilt', false) };
  var DIFF = [{ n: 'Dễ', v: .86 }, { n: 'Vừa', v: .94 }, { n: 'Khó', v: 1.01 }];
  var ITEMS = { ten: '🚀', chuoi: '🍌', khien: '🛡️', turbo: '🔥', set: '⚡', hut: '🧲' };
  var EX = window.DTX, CC = [.85, 1, 1.18];
  var SAY = {
    pass: ['Đi trước nhé!', 'Nhường đường nào!', 'Bái bai! 👋', 'Chậm quá đó!', 'Vèo vèo! 💨'],
    passed: ['Ơ kìa!', 'Chờ với! 🥺', 'Được lắm!', 'Tí nữa biết tay!', 'Không công bằng!'],
    hit: ['Ối! 😵', 'Đau quá!', 'Ai chơi kỳ vậy?', 'Chóng mặt…', 'Hu hu 😿'],
    win: ['Hoan hô! 🎉', 'Về nhất rồi!', 'Dễ ợt! 😎']
  };

  /* ---------- âm thanh ---------- */
  var AC = null, eng = null, engG = null;
  function sfx(k) { if (opt.snd && window.SFX) SFX.play(k); }
  function audioOn() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      if (!eng) { eng = AC.createOscillator(); eng.type = 'sawtooth'; var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; engG = AC.createGain(); engG.gain.value = 0; eng.connect(lp); lp.connect(engG); engG.connect(AC.destination); eng.start(); }
    } catch (e) { }
  }
  function engine(v, on) { if (!engG) return; engG.gain.setTargetAtTime(on && opt.snd ? .05 : 0, AC.currentTime, .1); eng.frequency.setTargetAtTime(48 + v * 3.1 + (v % 11) * 2.2, AC.currentTime, .05); }

  /* ---------- menu ---------- */
  function seg(id, list, key) {
    var el = $(id); el.innerHTML = '';
    list.forEach(function (it) { var b = document.createElement('button'); b.className = 'opt' + (opt[key] === it.v ? ' on' : ''); b.innerHTML = it.h; b.onclick = function () { opt[key] = it.v; store.set(key, it.v); if (key === 'ch' && (window.DTX.data.hat || window.DTX.data.paint)) portraits(); menu(); }; el.appendChild(b); });
  }
  function fmt(t) { if (!t) return '–'; var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); }
  var faces = [];
  function portraits() { /* chụp hình 3D từng tay đua cho menu */
    try {
      var cv = document.createElement('canvas'), r = new T3.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(240, 240, false);
      var sc = new T3.Scene(), cam = new T3.PerspectiveCamera(32, 1, .1, 60); sc.add(new T3.HemisphereLight(0xffffff, 0x8878b0, 2)); var sun = new T3.DirectionalLight(0xffffff, 1.6); sun.position.set(2, 4, 5); sc.add(sun);
      cam.position.set(3.6, 3.5, 7.4); cam.lookAt(0, 1.65, 0);
      W.CHARS.forEach(function (c, i) { var m = W.kartMesh(i === opt.ch ? EX.dress(c) : c); if (i === opt.ch) EX.wear(m); m.shadow.visible = false; sc.add(m.root); r.render(sc, cam); faces[i] = cv.toDataURL(); sc.remove(m.root); dispose(m.root); });
      r.dispose(); r.forceContextLoss();
    } catch (e) { }
  }
  function menu() {
    seg('mChar', W.CHARS.map(function (c, i) { return { v: i, h: (faces[i] ? '<img src="' + faces[i] + '" alt="">' : '<span class="e">' + c.icon + '</span>') + '<b>' + c.name + '</b><small>' + (c.spd > 1 ? 'Chạy nhanh' : c.acc > 1.05 ? 'Vọt nhanh' : c.turn > 1.01 ? 'Cua khéo' : 'Cân bằng') + '</small>' }; }), 'ch');
    seg('mMode', [{ v: 'don', h: '<b>Đua đơn</b><small>6 xe, 3 vòng</small>' }, { v: 'cup', h: '<b>🏆 Giải đấu</b><small>4 chặng tính điểm</small>' }, { v: 'gio', h: '<b>⏱ Tính giờ</b><small>Đua với bóng mình</small>' }, { v: 'loai', h: '<b>💥 Loại dần</b><small>Cuối bảng bị loại</small>' }], 'mode');
    seg('mTrack', W.TRACKS.map(function (t, i) { var best = store.get('best.' + t.id, 0); return { v: i, h: '<span class="e">' + t.icon + '</span><b>' + t.name + '</b><small>' + t.sub + (best ? '<br>Kỷ lục ' + fmt(best) : '') + '<br>' + EX.stars(t.id) + '</small>' }; }), 'tr');
    $('mTrack').style.opacity = opt.mode === 'cup' ? .45 : 1;
    seg('mCC', [{ v: 0, h: '<b>🐢 Thong thả</b>' }, { v: 1, h: '<b>🐇 Nhanh</b>' }, { v: 2, h: '<b>🚀 Tên lửa</b>' }], 'cc');
    seg('mDiff', DIFF.map(function (d, i) { return { v: i, h: '<b>' + d.n + '</b>' }; }), 'diff');
    $('oAuto').innerHTML = '<b>Tự nhấn ga: ' + (opt.auto ? 'BẬT' : 'TẮT') + '</b>'; $('oAuto').className = 'opt' + (opt.auto ? ' on' : '');
    $('oAssist').innerHTML = '<b>Trợ lái: ' + (opt.assist ? 'BẬT' : 'TẮT') + '</b>'; $('oAssist').className = 'opt' + (opt.assist ? ' on' : '');
    $('snd').textContent = opt.snd ? '🔊' : '🔇';
    $('oTilt').innerHTML = '<b>📱 Nghiêng máy để lái: ' + (opt.tilt ? 'BẬT' : 'TẮT') + '</b>'; $('oTilt').className = 'opt' + (opt.tilt ? ' on' : ''); $('oTilt').hidden = !touch;
    $('wallet').textContent = '🪙 ' + EX.data.coin;
  }
  $('oAuto').onclick = function () { opt.auto = !opt.auto; store.set('auto', opt.auto); menu(); };
  $('oAssist').onclick = function () { opt.assist = !opt.assist; store.set('assist', opt.assist); menu(); };
  $('snd').onclick = function () { opt.snd = !opt.snd; store.set('snd', opt.snd); menu(); };
  $('oTilt').onclick = function () { EX.tilt(!opt.tilt, function (ok) { opt.tilt = ok; store.set('tilt', ok); menu(); }); };
  $('garage').onclick = function () { EX.garage(function () { portraits(); menu(); }); };

  /* ---------- dựng cuộc đua ---------- */
  var renderer, camera = new T3.PerspectiveCamera(64, 1, .5, 1500), R = null, cup = null, demo = null;
  function initGL() {
    renderer = new T3.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.5 : 2)); resize(); addEventListener('resize', resize);
  }
  function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  function dispose(sc) { sc.traverse(function (o) { if (o.geometry) o.geometry.dispose(); var m = o.material; if (m) { if (m.map) m.map.dispose(); m.dispose(); } }); if (sc.background && sc.background.dispose) sc.background.dispose(); }

  function makeRacer(ci, i, player) {
    var c = W.CHARS[ci], m = W.kartMesh(player ? EX.dress(c) : c); if (player) EX.wear(m);
    return { c: c, m: m, player: player, s: 0, lat: 0, h: 0, vh: 0, th: 0, v: 0, prog: 0, lap: 0, coins: 0, turbo: 0, boost: 0, item: null, roll: 0, shield: 0, spin: 0, inv: 0, drift: 0, charge: 0, air: false, trick: 0, falling: 0, done: 0, lane: 0, laneT: 0, useT: 3, say: null, sayT: 0, rank: i + 1, steer: 0, boostP: 0 };
  }
  function newRace(trackIdx) {
    if (R) dispose(R.scene); if (demo) { dispose(demo.scene); demo = null; }
    var def = W.TRACKS[trackIdx], tr = new W.Track(def), world = W.build(tr), solo = opt.mode === 'gio';
    R = { tr: tr, def: def, world: world, scene: world.scene, t: -6.5, clock: 0, karts: [], shots: [], peels: [], haz: [], warns: [], parts: [], paused: false, over: false, sec: -1, hazT: 2, count: 4, outT: 25, fell: 0, hits: 0, ghost: null, rec: [], recT: 0, idx: trackIdx, gasAt: 0 };
    var others = [0, 1, 2, 3, 4, 5].filter(function (i) { return i !== opt.ch; });
    var grid = solo ? [opt.ch] : others.concat([opt.ch]);
    grid.forEach(function (ci, i) {
      var k = makeRacer(ci, i, ci === opt.ch); k.s = tr.len - 8 - Math.floor(i / 2) * 5 - (i % 2) * 2; k.lat = solo ? 0 : (i % 2 ? 3 : -3); k.prog = k.s - tr.len; R.karts.push(k); R.scene.add(k.m.root); if (k.player) R.me = k;
    });
    /* xu, hộp quà */
    var coinG = new T3.TorusGeometry(.55, .18, 6, 16), coinM = new T3.MeshLambertMaterial({ color: 0xffd23e, emissive: 0x805800 });
    tr.coins.forEach(function (q) { q.t = 0; q.m = new T3.Mesh(coinG, coinM); tr.at(q.s, q.lat, 1.1, q.m.position); R.scene.add(q.m); });
    var boxG = new T3.BoxGeometry(1.5, 1.5, 1.5), boxM = new T3.MeshBasicMaterial({ map: W.textTex('?', 64, 64, '#ff5fd2', '#fff', 50), transparent: true, opacity: .88 });
    if (!solo) tr.boxes.forEach(function (q) { q.t = 0; q.m = new T3.Mesh(boxG, boxM); tr.at(q.s, q.lat, 1.3, q.m.position); R.scene.add(q.m); });
    makeHazards();
    if (solo) {
      var g = store.get('ghost.' + def.id, null);
      if (g) { var gm = W.kartMesh(W.CHARS[g.ch]); gm.root.traverse(function (o) { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .35; o.material.depthWrite = false; } }); R.scene.add(gm.root); R.ghost = { m: gm, d: g.d }; }
    }
    $('menu').hidden = true; $('ov').hidden = true; $('hud').hidden = false; $('touch').hidden = !touch; document.body.classList.add('playing');
    $('itemB').hidden = solo; $('bG').hidden = opt.auto; mapBase();
    say(def.icon + ' ' + def.name, 2.6);
  }

  function makeHazards() {
    var tr = R.tr, h = R.def.hazard, L = tr.len;
    function free(f) { while (tr.special(f) || tr.inGap(f * L) || tr.gaps.some(function (q) { return Math.abs(q[0] - f * L) < 30; })) f += .015; return f * L; }
    function add(o) { o.m.position.set(0, -99, 0); R.scene.add(o.m); R.haz.push(o); }
    var VC = W.VC, merge = W.merge, B = function (a) { return new T3.SphereGeometry(a, 10, 8); };
    if (h === 'cua') [.18, .36, .63, .82].forEach(function (f, i) {
      var p = [[B(.9), 0xf0502a, [0, .7, 0], [0, 0, 0], [1.3, .65, 1]]]; [-1, 1].forEach(function (s) { p.push([B(.45), 0xff6a3a, [s * 1.3, .9, .6]], [B(.16), 0xffffff, [s * .3, 1.4, .5]], [B(.08), 0x111111, [s * .3, 1.42, .66]]); for (var j = 0; j < 3; j++) p.push([new T3.BoxGeometry(1, .14, .14), 0xd8401a, [s * 1.2, .35, -.5 + j * .45], [0, 0, -s * .4]]); });
      add({ type: 'sweep', s: free(f), m: new T3.Mesh(merge(p), VC()), ph: i * 1.7, w: .8 });
    });
    if (h === 'da') [.27, .66, .8, .9].forEach(function (f, i) {
      var m = new T3.Mesh(new T3.DodecahedronGeometry(1.5), new T3.MeshLambertMaterial({ color: 0x8a7a64, flatShading: true }));
      add({ type: 'sweep', s: free(f), m: m, ph: i * 2.1, w: .95, roll: true });
    });
    if (h === 'set' || R.def.id === 'troi') {
      [.27, .6].forEach(function (f) { [-4, 4].forEach(function (lat) { var m = new T3.Mesh(B(2), new T3.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a6a90 })); m.scale.set(1.2, .45, 1.2); var s = free(f); m.position.copy(tr.at(s, lat, .5)); R.scene.add(m); R.haz.push({ type: 'bounce', s: s, lat: lat, m: m }); }); });
      [.08, .5, .82].forEach(function (f) { var s = free(f), fr = tr.frame(s), m = new T3.Mesh(new T3.TorusGeometry(4, .45, 8, 36), new T3.MeshBasicMaterial({ color: 0xffd23e })); m.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(fr.r, fr.u, fr.t)); m.position.copy(tr.at(s, 0, 2.6)); R.scene.add(m); R.haz.push({ type: 'ring', s: s, lat: 0, m: m }); });
    }
  }

  function dropWarn() { /* bom dung nham, sét: vòng cảnh báo rồi nổ */
    var tr = R.tr, live = R.karts.filter(function (k) { return !k.done; }); if (!live.length) return;
    var k = live[Math.floor(Math.random() * live.length)], s = tr.wrap(k.s + 28 + Math.random() * 30), lat = (Math.random() - .5) * 11;
    if (tr.special(s / tr.len) || tr.inGap(s)) return;
    var fr = tr.frame(s), bolt = R.def.hazard === 'set', col = bolt ? 0xd8c0ff : 0xff3a10;
    var ring = new T3.Mesh(new T3.RingGeometry(2.2, 2.9, 30), new T3.MeshBasicMaterial({ color: col, side: T3.DoubleSide, transparent: true }));
    ring.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(fr.r, fr.t, fr.u)); ring.position.copy(tr.at(s, lat, .12)); R.scene.add(ring);
    var drop = new T3.Mesh(bolt ? new T3.CylinderGeometry(.25, .6, 34, 5) : new T3.SphereGeometry(1.2, 10, 8), new T3.MeshBasicMaterial({ color: bolt ? 0xf4ecff : 0xff7a1a })); drop.visible = false; R.scene.add(drop);
    R.warns.push({ s: s, lat: lat, ring: ring, drop: drop, t: 1.6, bolt: bolt, col: col });
  }

  function burst(pos, col, n) {
    var geo = new T3.BufferGeometry(), a = new Float32Array(n * 3), vel = [];
    for (var i = 0; i < n; i++) { a.set([pos.x, pos.y, pos.z], i * 3); vel.push(new V((Math.random() - .5) * 16, Math.random() * 12, (Math.random() - .5) * 16)); }
    geo.setAttribute('position', new T3.BufferAttribute(a, 3)); var m = new T3.Points(geo, new T3.PointsMaterial({ color: col, size: .5, transparent: true })); m.frustumCulled = false; R.scene.add(m); R.parts.push({ m: m, v: vel, t: .8 });
  }

  function bubble(k, kind) {
    if (k.sayT > 0 || Math.random() < .25) return;
    var list = SAY[kind], text = list[Math.floor(Math.random() * list.length)];
    if (!k.say) { k.say = new T3.Sprite(new T3.SpriteMaterial({ transparent: true, depthTest: false })); k.say.scale.set(5.2, 1.3, 1); k.say.position.y = 4; k.m.root.add(k.say); }
    var c = document.createElement('canvas'); c.width = 384; c.height = 96; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); if (x.roundRect) x.roundRect(4, 4, 376, 88, 34); else x.rect(4, 4, 376, 88); x.fill(); x.fillStyle = '#221850'; x.font = '800 40px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 192, 50);
    if (k.say.material.map) k.say.material.map.dispose(); k.say.material.map = new T3.CanvasTexture(c); k.say.material.map.colorSpace = T3.SRGBColorSpace; k.say.material.needsUpdate = true; k.say.visible = true; k.sayT = 2;
  }

  var msgT = 0;
  function say(t, d) { $('msg').textContent = t; $('msg').style.opacity = 1; msgT = d || 1.4; }

  function hit(k, hard) {
    if (k.inv > 0 || k.done) return false;
    if (k.shield > 0) { k.shield = 0; k.inv = 1; if (k.player) sfx('pop'); return false; }
    k.spin = hard ? 1.2 : .7; k.inv = 2.2; if (k.player) R.hits++; k.v *= hard ? .25 : .5; k.boost = 0; k.drift = 0; k.coins = Math.max(0, k.coins - 3); bubble(k, 'hit'); if (k.player) sfx('boom'); return true;
  }
  function boost(k, d) { if (k.boost < d) { k.boost = d; if (k.player) sfx('pop'); } }

  function giveItem(k) {
    var r = (k.rank - 1) / Math.max(1, R.karts.length - 1), x = Math.random();
    if (x > .88 && opt.mode !== 'gio') return 'hut';
    if (r < .2) return x < .55 ? 'chuoi' : x < .85 ? 'khien' : 'turbo';
    if (r < .65) return x < .35 ? 'ten' : x < .55 ? 'chuoi' : x < .75 ? 'turbo' : 'khien';
    return x < .35 ? 'turbo' : x < .7 ? 'ten' : x < .85 ? 'set' : 'khien';
  }
  function useItem(k) {
    var it = k.item; if (!it || k.roll > 0 || k.spin > 0 || k.done) return; k.item = null;
    var tr = R.tr;
    if (it === 'turbo') boost(k, 1.8);
    else if (it === 'hut') k.magnet = 8;
    else if (it === 'khien') k.shield = 7;
    else if (it === 'chuoi') {
      var m = new T3.Mesh(new T3.TorusGeometry(.7, .28, 6, 10, 4.2), new T3.MeshLambertMaterial({ color: 0xffe23e, emissive: 0x554400 })); m.rotation.x = 1.57; var s = tr.wrap(k.s - 4); tr.at(s, k.lat, .4, m.position); R.scene.add(m); R.peels.push({ s: s, lat: k.lat, m: m });
    } else if (it === 'ten') {
      var rk = new T3.Mesh(new T3.ConeGeometry(.5, 1.8, 8), new T3.MeshBasicMaterial({ color: 0xff3a5a })); R.scene.add(rk);
      var ahead = R.karts.filter(function (o) { return o !== k && o.prog > k.prog && !o.done; }).sort(function (a, b) { return a.prog - b.prog; })[0];
      R.shots.push({ s: k.s + 3, lat: k.lat, m: rk, from: k, to: ahead || null, life: 4, v: Math.max(58, k.v + 22) });
    } else if (it === 'set') {
      R.karts.forEach(function (o) { if (o !== k && o.prog > k.prog) { if (hit(o, false)) burst(tr.at(o.s, o.lat, 3), 0xfff080, 30); } }); say('⚡ SÉT ĐÁNH!', 1);
    }
    if (k.player) sfx('turn');
  }

  /* ---------- điều khiển ---------- */
  var key = {}, pad = {};
  var MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'g', KeyW: 'g', ArrowDown: 'b', KeyS: 'b', Space: 'd', ShiftLeft: 't', ShiftRight: 't', KeyX: 't', KeyE: 'i', KeyZ: 'i', Enter: 'i' };
  addEventListener('keydown', function (e) {
    if (!R || !$('menu').hidden) return;
    if (e.code === 'KeyP' || e.code === 'Escape') { pause(!R.paused); return; }
    if (e.code === 'KeyC') { view(); return; }
    var a = MAP[e.code]; if (!a || R.paused || R.over) return; e.preventDefault(); if (!key[a]) press(a); key[a] = true;
  });
  addEventListener('keyup', function (e) { var a = MAP[e.code]; if (a) key[a] = false; });
  addEventListener('blur', function () { key = {}; pad = {}; });
  document.addEventListener('visibilitychange', function () { if (document.hidden && R && !R.over && $('menu').hidden) pause(true); });
  function view() { opt.cam = (opt.cam + 1) % 3; store.set('cam', opt.cam); say(['📷 Góc thường', '📷 Góc xa', '📷 Góc gần'][opt.cam], .8); }
  $('camB').onclick = view;
  function press(a) {
    if (!R) return; var k = R.me;
    if (a === 'g' && R.t < 0) R.gasAt = R.t;
    if (a === 'i' && R.t >= 0) useItem(k);
    if (a === 't' && R.t >= 0 && k.turbo >= 1) { k.turbo = 0; boost(k, 1.7); say('TURBO!', .7); }
    if (a === 'd') { if (R.t < 0) R.gasAt = R.t; if (k.air && !k.trick && !k.falling) { k.trick = .001; sfx('flip'); } }
  }
  [['bL', 'l'], ['bR', 'r'], ['bG', 'g'], ['bB', 'b'], ['bD', 'd'], ['bT', 't']].forEach(function (p) {
    var el = $(p[0]), ids = {};
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); audioOn(); ids[e.pointerId] = 1; pad[p[1]] = true; el.classList.add('act'); try { el.setPointerCapture(e.pointerId); } catch (x) { } press(p[1]); });
    var up = function (e) { delete ids[e.pointerId]; if (!Object.keys(ids).length) { pad[p[1]] = false; el.classList.remove('act'); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  $('itemB').addEventListener('pointerdown', function (e) { e.preventDefault(); press('i'); });
  var down = function (a) { return key[a] || pad[a]; };

  /* ---------- mỗi bước mô phỏng ---------- */
  function stepKart(k, dt) {
    var tr = R.tr, L = tr.len, fr = tr.frame(k.s), curv = fr.k, me = k.player, steer = 0, gas = true, brake = false, drift = false;
    if (me && !k.done) { steer = (down('r') ? 1 : 0) - (down('l') ? 1 : 0); if (!steer && opt.tilt) steer = EX.steer(); gas = opt.auto || !!down('g'); brake = !!down('b'); drift = !!down('d'); }
    k.inv -= dt; k.shield -= dt; k.boost -= dt; k.sayT -= dt; if (k.sayT <= 0 && k.say) k.say.visible = false;
    if (k.roll > 0) { k.roll -= dt; if (k.roll <= 0) { k.item = giveItem(k); if (me) sfx('tick'); } }
    if (k.falling) {
      k.falling -= dt; k.h -= 22 * dt; k.s = tr.wrap(k.s + 4 * dt); k.prog += 4 * dt;
      if (k.falling <= 0) { var q = k.gap, to = tr.wrap(q[1] + 5); var adv = tr.wrap(to - k.s); k.prog += adv; k.s = to; k.h = 0; k.vh = 0; k.lat = 0; k.th = 0; k.v = 14; k.falling = 0; k.air = false; k.inv = 2; }
      return;
    }
    var mud = (R.def.mud || []).some(function (m) { return k.s > m[0] * L && k.s < m[1] * L && k.lat > m[2] && k.lat < m[3]; });
    k.magnet -= dt; var vmax = 32 * CC[opt.cc] * k.c.spd * (1 + Math.min(k.coins, 25) * .004) * (k.boost > 0 ? 1.4 : 1) * (mud && k.boost <= 0 && !k.air ? .6 : 1);
    if (!me) {
      var gapM = k.prog - R.me.prog; vmax *= DIFF[opt.diff].v * (gapM < -45 ? 1.07 : gapM > 70 ? .93 : 1);
    }
    if (k.spin > 0) { k.spin -= dt; gas = false; steer = 0; drift = false; }
    var accel = 19 * k.c.acc * (k.boost > 0 ? 2 : 1);
    if (brake) k.v = Math.max(0, k.v - 34 * dt);
    else if (k.v > vmax) k.v = Math.max(vmax, k.v - 16 * dt);
    else if (gas) k.v = Math.min(vmax, k.v + accel * dt * (1.15 - k.v / (vmax + 12)));
    else k.v = Math.max(0, k.v - 10 * dt);

    if (me && !k.done) {
      if (drift && !k.air && k.v > 14 && !k.drift && steer) { k.drift = steer; k.charge = 0; k.vh = 3.2; k.h = .01; k.air = true; k.hop = true; }
      if (k.drift && !drift) { if (k.charge > 1.7) { boost(k, 1.3); say('SIÊU DRIFT!', .7); } else if (k.charge > .75) boost(k, .7); k.drift = 0; }
      if (k.drift && k.v < 10) k.drift = 0;
      var rate = 1.75 * k.c.turn * Math.min(1, k.v / 9);
      if (k.drift) { if (!k.air) k.charge += dt; k.th += (k.drift * 1.15 + steer * .85) * rate * dt; }
      else k.th += steer * rate * dt;
      k.steer += ((k.drift ? k.drift * 1.4 : steer) - k.steer) * Math.min(1, dt * 10);
    } else {
      k.laneT -= dt; if (k.laneT <= 0) { k.laneT = 1.2 + Math.random() * 2.5; k.lane = (Math.random() - .5) * 11; var pd = tr.pads.filter(function (p) { var a = tr.wrap(p.s - k.s); return a > 8 && a < 40; })[0]; if (pd && Math.random() < .3 + opt.diff * .25) { k.lane = pd.lat; k.laneT = 1.2; } }
      if (k.spin <= 0) { var want = Math.atan((k.lane - k.lat) / 14); k.th += (want - k.th) * Math.min(1, dt * 5); }
      k.steer = k.th * 2;
      if (k.item) { k.useT -= dt; if (k.useT <= 0) { useItem(k); k.useT = 1.5 + Math.random() * 4; } }
    }
    var ds = k.v * Math.cos(k.th) * dt / Math.max(.6, 1 - k.lat * curv);
    if (me && !k.done) {
      k.th -= curv * ds * (opt.assist ? .3 : 1);
      if (!steer && !k.drift) k.th *= Math.exp(-dt * (opt.assist ? 3.2 : .8));
    }
    k.th = Math.max(-1.05, Math.min(1.05, k.th));
    k.lat += k.v * Math.sin(k.th) * dt;
    if (me && !opt.assist && !k.air) k.lat -= curv * k.v * k.v * .06 * dt;
    (R.def.wind || []).forEach(function (w) { if (k.s > w[0] * L && k.s < w[1] * L) k.lat += w[2] * 4.2 * dt; });
    var lim = HW - .5;
    if (Math.abs(k.lat) > lim) { var sg = k.lat > 0 ? 1 : -1; k.lat = lim * sg; if (k.th * sg > 0) { k.v *= 1 - Math.min(.3, k.th * sg * .5); k.th = -sg * .06; if (me && k.v > 12) { sfx('tick'); burst(tr.at(k.s, k.lat + sg * .6, .6), 0xffd060, 6); } if (k.drift) k.drift = 0; } }
    var old = k.s; k.s = tr.wrap(k.s + ds); k.prog += ds;
    /* nhảy qua đoạn đứt */
    if (!k.air) tr.gaps.forEach(function (q) { var lip = tr.wrap(q[0] - 1.5); if (tr.wrap(lip - old) <= ds && ds > 0) { k.vh = 9.2; k.h = .01; k.air = true; k.hop = false; k.ramp = true; } });
    if (k.air) {
      k.h += k.vh * dt; k.vh -= 26 * dt; if (k.trick) k.trick += dt;
      var gp = tr.inGap(k.s);
      if (k.h <= 0) {
        if (gp) { if (me) R.fell++; k.falling = 1.1; k.gap = gp; k.trick = 0; k.drift = 0; if (me) { sfx('lose'); say('RƠI RỒI! 😱', 1); } return; }
        k.h = 0; k.air = false; k.vh = 0; if (k.trick > .15) { boost(k, .8); if (me) say('NHÀO LỘN ĐẸP!', .8); } k.trick = 0; k.ramp = false;
      }
    } else if (tr.inGap(k.s)) { k.falling = 1.1; k.gap = tr.inGap(k.s); return; }
    if (!me && k.air && k.ramp && !k.trick && Math.random() < .02) k.trick = .001;

    /* vòng đua */
    var lap = Math.floor(k.prog / L) + 1;
    if (lap > k.lap) {
      k.lap = lap;
      if (lap > LAPS && !k.done && opt.mode !== 'loai') { k.done = R.clock; if (me) finish(); }
      else if (me && lap > 1) { say(lap === LAPS ? '🏁 VÒNG CUỐI!' : 'Vòng ' + lap, 1.4); sfx('turn'); }
    }
    /* nhặt đồ */
    var near = function (q, a, b) { var d = tr.wrap(q.s - old + 2); return d < ds + 4 && Math.abs(q.lat - k.lat) < a && k.h < b; };
    tr.pads.forEach(function (q) { if (near(q, 2.6, .6)) boost(k, 1); });
    if (me) tr.coins.forEach(function (q) { if (q.t <= 0 && near(q, k.magnet > 0 ? 9 : 1.7, 2.5)) { q.t = 12; k.coins++; k.turbo = Math.min(1, k.turbo + .075); sfx('chip'); if (k.turbo >= 1 && !k.told) { k.told = 1; say('TURBO ĐẦY! ⚡', 1); } if (k.turbo < 1) k.told = 0; } });
    if (opt.mode !== 'gio') tr.boxes.forEach(function (q) { if (q.t <= 0 && near(q, 1.8, 3)) { q.t = 4; burst(q.m.position, 0xff7ad8, 14); if (!k.item && k.roll <= 0) { k.roll = me ? 1 : .6; if (me) sfx('flip'); } } });
    R.peels = R.peels.filter(function (q) { if (!near(q, 1.5, .8)) return true; hit(k, false); R.scene.remove(q.m); return false; });
    R.haz.forEach(function (h) {
      if (h.type === 'sweep') { if (Math.abs(tr.wrap(h.s - k.s + 20) - 20) < 2.1 && Math.abs(h.lat - k.lat) < 2.1 && k.h < 1.8) hit(k, true); }
      else if (h.type === 'bounce') { if (!k.air && near(h, 2.4, .5)) { k.vh = 12; k.h = .01; k.air = true; k.ramp = true; if (me) sfx('pop'); } }
      else if (h.type === 'ring' && near(h, 4, 4)) boost(k, 1);
    });
  }

  function step(dt) {
    var tr = R.tr;
    R.t += dt;
    if (R.t < 0) {
      var c = Math.ceil(-R.t); if (c <= 3 && c !== R.count) { R.count = c; say(String(c), .8); sfx('tick'); }
      return;
    }
    if (R.count !== 0) { R.count = 0; say('XUẤT PHÁT!', .9); sfx('turn'); if ((down('g') || down('d')) && R.gasAt > -1) { boost(R.me, 1.2); say('XUẤT PHÁT THẦN TỐC! 🔥', 1.1); } R.karts.forEach(function (k) { if (!k.player && Math.random() < opt.diff * .25) k.boost = 1; }); }
    R.clock += dt;
    R.karts.forEach(function (k) { stepKart(k, dt); });
    /* va chạm giữa các xe */
    var K = R.karts, i, j;
    for (i = 0; i < K.length; i++) for (j = i + 1; j < K.length; j++) {
      var a = K[i], b = K[j]; if (a.falling || b.falling) continue;
      var d = tr.wrap(a.s - b.s + tr.len / 2) - tr.len / 2, dl = a.lat - b.lat;
      if (Math.abs(d) < 2.6 && Math.abs(dl) < 2.1 && Math.abs(a.h - b.h) < 1.5) {
        var push = (2.1 - Math.abs(dl)) * (dl >= 0 ? 1 : -1) * .5; a.lat += push * .5; b.lat -= push * .5;
        var back = d < 0 ? a : b, front = d < 0 ? b : a; if (back.v > front.v) { var m = (back.v - front.v) * .25; back.v -= m; front.v += m * .5; }
        if (a.shield > 0 && !b.shield) hit(b, false); else if (b.shield > 0 && !a.shield) hit(a, false);
      }
    }
    /* thứ hạng và lời thoại */
    var order = K.slice().sort(function (a, b) { return a.done && b.done ? a.done - b.done : a.done ? -1 : b.done ? 1 : b.prog - a.prog; });
    order.forEach(function (k, n) { var was = k.rank; k.rank = n + 1; if (R.clock > 4 && !k.player && was !== k.rank) { var dm = Math.abs(k.prog - R.me.prog); if (dm < 5) bubble(k, k.rank < was ? 'pass' : 'passed'); } });
    R.order = order;
    /* tên lửa */
    R.shots = R.shots.filter(function (p) {
      p.life -= dt; p.s = tr.wrap(p.s + p.v * dt); if (p.to) p.lat += Math.max(-14 * dt, Math.min(14 * dt, p.to.lat - p.lat));
      var gone = p.life <= 0;
      K.forEach(function (k) { if (!gone && k !== p.from && !k.falling && Math.abs(tr.wrap(k.s - p.s + 30) - 30) < 2.4 && Math.abs(k.lat - p.lat) < 2) { hit(k, true); burst(p.m.position, 0xff9030, 40); gone = true; } });
      var f = tr.frame(p.s); tr.at(p.s, p.lat, 1.1, p.m.position); p.m.quaternion.setFromUnitVectors(new V(0, 1, 0), f.t);
      if (gone) R.scene.remove(p.m); return !gone;
    });
    /* chướng ngại */
    R.haz.forEach(function (h) {
      if (h.type === 'sweep') { h.lat = Math.sin(R.clock * h.w + h.ph) * (HW - 1.6); tr.at(h.s, h.lat, h.roll ? 1.3 : 0, h.m.position); var f = tr.frame(h.s); h.m.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(f.r, f.u, f.t.clone().negate())); if (h.roll) h.m.rotateZ(-h.lat / 1.5); }
    });
    if (R.def.hazard === 'bom' || R.def.hazard === 'set') { R.hazT -= dt; if (R.hazT <= 0) { R.hazT = R.def.hazard === 'bom' ? 1.3 : 2.2; dropWarn(); } }
    R.warns = R.warns.filter(function (w) {
      w.t -= dt; w.ring.material.opacity = .5 + .5 * Math.abs(Math.sin(w.t * 12));
      if (w.t < .5 && w.t > 0) { w.drop.visible = true; tr.at(w.s, w.lat, w.bolt ? 17 : w.t * 60, w.drop.position); }
      if (w.t > 0) return true;
      var p = tr.at(w.s, w.lat, .5); burst(p, w.col, 36); R.scene.remove(w.ring); R.scene.remove(w.drop); w.ring.geometry.dispose(); w.drop.geometry.dispose();
      K.forEach(function (k) { if (Math.abs(tr.wrap(k.s - w.s + 30) - 30) < 2.9 && Math.abs(k.lat - w.lat) < 2.9 && k.h < 2) hit(k, true); });
      return false;
    });
    tr.coins.forEach(function (q) { if (q.t > 0) q.t -= dt; }); tr.boxes.forEach(function (q) { if (q.t > 0) q.t -= dt; });
    if (opt.mode === 'loai' && !R.me.done) {
      R.outT -= dt;
      if (R.outT <= 0 && R.karts.length > 1) {
        var lastK = order[order.length - 1]; R.outT = 20;
        if (lastK === R.me) { R.me.out = R.karts.length; finish(); }
        else { burst(tr.at(lastK.s, lastK.lat, 1.5), 0xff5a3a, 60); R.scene.remove(lastK.m.root); R.karts = R.karts.filter(function (x) { return x !== lastK; }); R.order = order.slice(0, -1); say('💥 ' + lastK.c.name + ' bị loại!', 1.4); if (R.karts.length === 1) finish(); }
      }
    }
    if (opt.mode === 'gio' && !R.me.done) { R.recT -= dt; if (R.recT <= 0) { R.recT += .1; var me = R.me; R.rec.push([+me.s.toFixed(1), +me.lat.toFixed(2), +me.h.toFixed(2), +me.th.toFixed(2)]); } }
    var f2 = R.me.s / tr.len, sec = -1; R.def.sections.forEach(function (s, i) { if (f2 >= s[0]) sec = i; }); if (sec !== R.sec) { if (sec >= 0 && R.clock > 2) say(R.def.sections[sec][1], 1.3); R.sec = sec; }
  }

  /* ---------- hiển thị ---------- */
  var mtx = new T3.Matrix4(), X = new V(), F = new V(), camP = new V(), camL = new V(), camU = new V(0, 1, 0), tmp = new V();
  function place(mesh, s, lat, h, th, spin, trick) {
    var f = R.tr.frame(s); F.copy(f.t).multiplyScalar(Math.cos(th)).addScaledVector(f.r, Math.sin(th)); X.crossVectors(f.u, F).normalize(); F.crossVectors(X, f.u);
    mtx.makeBasis(X, f.u, F); mesh.quaternion.setFromRotationMatrix(mtx); mesh.position.copy(f.p).addScaledVector(f.r, lat).addScaledVector(f.u, h);
    if (spin) mesh.rotateY(spin); if (trick) mesh.rotateX(trick);
  }
  function render(dt, now) {
    var tr = R.tr, me = R.me;
    R.karts.forEach(function (k) {
      place(k.m.root, k.s, k.lat, k.h, k.th + k.drift * .34, k.spin > 0 ? k.spin * 11 : 0, k.trick ? -Math.min(1, k.trick / .5) * Math.PI * 2 : 0);
      k.m.wheels.forEach(function (w, i) { w.rotation.x += k.v * dt / .45; if (i < 2) w.rotation.y = k.steer * .3; });
      k.m.flame.visible = k.boost > 0; if (k.boost > 0) k.m.flame.scale.set(1, 1, .8 + Math.random() * .5);
      if (k.say) k.say.visible = k.sayT > 0 && k.prog - me.prog > 3; /* bong bóng sát máy quay sẽ che màn hình */
      k.m.shield.visible = k.shield > 0; k.m.shadow.position.y = .09 - k.h; k.m.shadow.visible = !k.falling && !k.trick && k.h < 6; k.m.root.visible = !(k.inv > 0 && k.spin <= 0 && Math.floor(now * 14) % 2);
      if (k.drift && !k.air && k.charge > .75 && Math.random() < .5) burst(tr.at(k.s - 1.2, k.lat - k.drift, .2), k.charge > 1.7 ? 0xff60e0 : 0x50d0ff, 3);
    });
    if (R.ghost) { var i = Math.max(0, R.clock) * 10, n = Math.floor(i), A = R.ghost.d[n], B = R.ghost.d[n + 1]; R.ghost.m.root.visible = !!B; if (B) { var u = i - n, ds = tr.wrap(B[0] - A[0] + tr.len / 2) - tr.len / 2; place(R.ghost.m.root, A[0] + ds * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u, A[3]); } }
    tr.coins.forEach(function (q) { q.m.visible = q.t <= 0; q.m.rotation.y = now * 3; });
    if (opt.mode !== 'gio') tr.boxes.forEach(function (q) { q.m.visible = q.t <= 0; q.m.rotation.set(now, now * 1.4, 0); });
    R.parts = R.parts.filter(function (p) { p.t -= dt; var a = p.m.geometry.attributes.position; for (var i = 0; i < p.v.length; i++) { p.v[i].y -= 22 * dt; a.setXYZ(i, a.getX(i) + p.v[i].x * dt, a.getY(i) + p.v[i].y * dt, a.getZ(i) + p.v[i].z * dt); } a.needsUpdate = true; p.m.material.opacity = Math.max(0, p.t / .8); if (p.t <= 0) { R.scene.remove(p.m); p.m.geometry.dispose(); p.m.material.dispose(); } return p.t > 0; });
    R.world.anim.forEach(function (fn) { fn(now); });
    /* máy quay */
    var portrait = camera.aspect < 1;
    if (R.t < -3.5) {
      var u2 = Math.min(1, (R.t + 6.5) / 3), e = u2 * u2 * (3 - 2 * u2), back = tr.frame(me.s - 8);
      camP.copy(back.p).addScaledVector(back.r, 34 * (1 - e) + me.lat).addScaledVector(back.u, 4 + 26 * (1 - e)).addScaledVector(back.t, 40 * (1 - e));
      camL.copy(tr.at(me.s + 4, me.lat, 1.5)); camU.set(0, 1, 0);
    } else {
      var dist = (portrait ? 8.6 : 7.6) * [1, 1.5, .68][opt.cam], c = tr.frame(me.s - dist);
      tmp.copy(c.p).addScaledVector(c.r, me.lat * .85).addScaledVector(c.u, (portrait ? 4.4 : 3.5) * [1, 1.7, .75][opt.cam] + me.h * .5);
      if (me.falling) tmp.copy(camP);
      var follow = 1 - Math.exp(-dt * 12);
      if (camP.distanceTo(tmp) > 14) camP.copy(tmp); else camP.lerp(tmp, follow);
      var a2 = tr.frame(me.s + 6); camL.copy(a2.p).addScaledVector(a2.r, me.lat * .8).addScaledVector(a2.u, 1 + me.h * .6);
      camU.lerp(c.u, 1 - Math.exp(-dt * 8)).normalize();
    }
    camera.position.copy(camP); camera.up.copy(camU); camera.lookAt(camL);
    var fov = (portrait ? 78 : 62) + (me.boost > 0 ? 12 : 0) + me.v * .1; camera.fov += (fov - camera.fov) * Math.min(1, dt * 5); camera.updateProjectionMatrix();
    renderer.render(R.scene, camera);
    hud(dt);
  }
  var mapC = $('map').getContext('2d'), mapImg = document.createElement('canvas'), mapS = null;
  function mapBase() {
    mapImg.width = mapImg.height = 224; var x = mapImg.getContext('2d'), P = R.tr.P, mx = 0, i;
    for (i = 0; i < P.length; i++) mx = Math.max(mx, Math.abs(P[i].x), Math.abs(P[i].z));
    mapS = function (p) { return [112 + p.x / mx * 98, 112 + p.z / mx * 98]; };
    x.strokeStyle = '#fff'; x.lineWidth = 8; x.lineJoin = 'round'; x.beginPath(); for (i = 0; i <= P.length; i++) { var q = mapS(P[i % P.length]); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); } x.stroke();
    var s = mapS(P[0]); x.fillStyle = '#111'; x.fillRect(s[0] - 6, s[1] - 6, 12, 12);
  }
  function hud(dt) {
    var me = R.me;
    if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').style.opacity = 0; }
    $('pos').innerHTML = opt.mode === 'gio' ? '⏱' : me.rank + '<small>/' + R.karts.length + '</small>';
    $('info').innerHTML = (opt.mode === 'loai' ? '💥 Loại sau ' + Math.ceil(Math.max(0, R.outT)) + 's' : 'Vòng ' + Math.max(1, Math.min(LAPS, me.lap)) + '/' + LAPS) + '<br>' + fmtLive(me.done || R.clock) + '<br>🪙 ' + me.coins + (cup ? '<br>Chặng ' + (cup.n + 1) + '/4' : '');
    document.body.classList.toggle('fast', me.boost > 0); $('turbo').firstChild.style.width = me.turbo * 100 + '%'; $('turbo').className = me.turbo >= 1 ? 'full' : '';
    $('itemB').textContent = me.roll > 0 ? Object.values(ITEMS)[Math.floor(performance.now() / 80) % 5] : me.item ? ITEMS[me.item] : '';
    $('spd').textContent = Math.round(me.v * 3.6) + ' km/h';
    mapC.clearRect(0, 0, 224, 224); mapC.drawImage(mapImg, 0, 0);
    R.karts.slice().sort(function (a) { return a.player ? 1 : -1; }).forEach(function (k) { var p = mapS(R.tr.frame(k.s).p); mapC.fillStyle = '#' + ('00000' + k.c.kart.toString(16)).slice(-6); mapC.beginPath(); mapC.arc(p[0], p[1], k.player ? 11 : 8, 0, 7); mapC.fill(); if (k.player) { mapC.strokeStyle = '#ffe23e'; mapC.lineWidth = 4; mapC.stroke(); } });
  }
  function fmtLive(t) { var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }

  /* ---------- kết thúc ---------- */
  var PTS = [10, 7, 5, 4, 2, 1];
  function finish() {
    var race = R, me = R.me; if (race.ended) return; race.ended = true; if (opt.mode === 'loai') me.done = R.clock; me.turbo = 0; me.drift = 0; key = {}; pad = {};
    say('🏁 VỀ ĐÍCH!', 2); sfx('win'); if (window.SFX && SFX.confetti) SFX.confetti();
    var best = store.get('best.' + R.def.id, 0), rec = opt.mode !== 'loai' && opt.cc === 1 && (!best || me.done < best);
    if (rec) { store.set('best.' + R.def.id, +me.done.toFixed(2)); if (opt.mode === 'gio') store.set('ghost.' + R.def.id, { ch: opt.ch, d: R.rec }); }
    me.lane = 0; me.player = false; me.wasMe = true; me.laneT = 0;
    setTimeout(function () { if (R !== race) return; results(rec, best); }, 3200);
  }
  function results(rec, best) {
    var me = R.me, box = $('ovBox'), L = R.tr.len * LAPS; R.over = true;
    var order = R.karts.slice().map(function (k) { return { k: k, t: k.done || R.clock + (L - k.prog) / 30 }; }).sort(function (a, b) { return a.t - b.t; });
    var h = '';
    var place0 = opt.mode === 'loai' ? (me.out || 1) : order.findIndex(function (o) { return o.k === me; }) + 1;
    var got = EX.reward({ track: R.def.id, mode: opt.mode, place: place0, coins: me.coins, fell: R.fell, hits: R.hits });
    if (opt.mode === 'loai') { h = '<h2>' + (place0 === 1 ? '🏆 Trụ lại cuối cùng!' : 'Bị loại ở hạng ' + place0) + '</h2>'; order = []; }
    else if (opt.mode === 'gio') h = '<h2>⏱ ' + fmt(me.done) + '</h2><p>' + (rec ? '🎉 Kỷ lục mới! Bóng này sẽ đua cùng bạn lần sau.' : 'Kỷ lục: ' + fmt(best)) + '</p>';
    else {
      var place = order.findIndex(function (o) { return o.k === me; }) + 1;
      h = '<h2>' + (place === 1 ? '🥇 Vô địch chặng!' : place === 2 ? '🥈 Về nhì' : place === 3 ? '🥉 Về ba' : 'Về thứ ' + place) + '</h2>' + (rec ? '<p>Kỷ lục đường đua mới!</p>' : '') + '<table>';
      order.forEach(function (o, i) { if (cup) cup.pts[o.k.c.id] = (cup.pts[o.k.c.id] || 0) + PTS[i]; h += '<tr class="' + (o.k === me ? 'me' : '') + '"><td>' + (i + 1) + '. ' + o.k.c.icon + ' ' + o.k.c.name + '</td><td>' + fmt(o.t) + (cup ? ' · +' + PTS[i] : '') + '</td></tr>'; });
      h += '</table>';
    }
    if (opt.mode !== 'gio' && opt.mode !== 'loai') h = '<div class="podium">' + [1, 0, 2].map(function (i) { var o = order[i], ci = W.CHARS.indexOf(o.k.c); return '<div class="p' + (i + 1) + '">' + (faces[ci] ? '<img alt="" src="' + faces[ci] + '">' : o.k.c.icon) + '<b>' + (i + 1) + '</b></div>'; }).join('') + '</div>' + h;
    h += got;
    var label = 'Đua lại', next = function () { newRace(R.idx); };
    if (cup) {
      var tab = W.CHARS.map(function (c) { return { c: c, p: cup.pts[c.id] || 0 }; }).sort(function (a, b) { return b.p - a.p; });
      var mine = tab.findIndex(function (x) { return x.c === me.c; }) + 1;
      if (cup.n < 3) { h += '<p style="margin-top:8px">Bảng tổng: bạn đang hạng <b>' + mine + '</b> (' + tab[mine - 1].p + ' điểm)</p>'; label = 'Chặng tiếp: ' + W.TRACKS[cup.n + 1].name; next = function () { cup.n++; newRace(cup.n); }; }
      else { h = '<h2>' + (mine === 1 ? '🏆 BẠN ĐOẠT CÚP!' : 'Chung cuộc: hạng ' + mine) + '</h2><table>' + tab.map(function (x, i) { return '<tr class="' + (x.c === me.c ? 'me' : '') + '"><td>' + (i + 1) + '. ' + x.c.icon + ' ' + x.c.name + '</td><td>' + x.p + ' điểm</td></tr>'; }).join('') + '</table>'; label = 'Đua giải mới'; next = function () { cup = { n: 0, pts: {} }; newRace(0); }; if (mine === 1 && window.SFX && SFX.confetti) SFX.confetti(['🏆', '🎉', '⭐']); }
    }
    box.innerHTML = h + '<button class="pri" id="rNext">' + label + '</button><button id="rMenu">Về menu</button>';
    $('ov').hidden = false; $('touch').hidden = true; $('rNext').onclick = next; $('rMenu').onclick = toMenu;
  }
  function pause(on) {
    if (!R || R.over || (R.me.done)) return; R.paused = on; key = {}; pad = {}; $('ov').hidden = !on; engine(0, false);
    if (!on) return;
    $('ovBox').innerHTML = '<h2>⏸ Tạm dừng</h2><button class="pri" id="pGo">Chơi tiếp</button><button id="pAgain">Đua lại chặng này</button><button id="pSnd">Âm thanh: ' + (opt.snd ? 'Bật' : 'Tắt') + '</button><button id="pAssist">Trợ lái: ' + (opt.assist ? 'Bật' : 'Tắt') + '</button><button id="pMenu">Về menu</button>';
    $('pGo').onclick = function () { pause(false); }; $('pAgain').onclick = function () { newRace(R.idx); }; $('pMenu').onclick = toMenu;
    $('pSnd').onclick = function () { opt.snd = !opt.snd; store.set('snd', opt.snd); pause(true); }; $('pAssist').onclick = function () { opt.assist = !opt.assist; store.set('assist', opt.assist); pause(true); };
  }
  $('pause').onclick = function () { pause(true); };
  function toMenu() {
    if (R) { dispose(R.scene); R = null; } cup = null; engine(0, false); document.body.classList.remove('playing');
    $('ov').hidden = true; $('hud').hidden = true; $('touch').hidden = true; $('menu').hidden = false; menu(); showDemo();
  }
  function showDemo() {
    if (demo) dispose(demo.scene);
    var tr = new W.Track(W.TRACKS[opt.tr]), world = W.build(tr); demo = { tr: tr, scene: world.scene, anim: world.anim, id: opt.tr };
  }
  $('start').onclick = function () { audioOn(); cup = opt.mode === 'cup' ? { n: 0, pts: {} } : null; newRace(cup ? 0 : opt.tr); };

  var last = 0, acc = 0;
  function loop(ms) {
    requestAnimationFrame(loop);
    var dt = Math.min(.1, (ms - last) / 1000 || 0); last = ms;
    if (R) {
      if (!R.paused) {
        acc += dt; var n = 0; while (acc >= 1 / 60 && n++ < 6) { step(1 / 60); acc -= 1 / 60; }
        if (n >= 6) acc = 0;
        render(dt, ms / 1000);
        engine(R.me.v, !R.over && R.t > -3.5);
      }
    } else if (demo) {
      if (demo.id !== opt.tr) showDemo();
      var s = ms / 1000 * 14, a = demo.tr.frame(s), p = demo.tr.at(s, 0, 9), q = demo.tr.at(s + 30, 0, 1);
      camera.position.copy(p); camera.up.copy(a.u); camera.lookAt(q); demo.anim.forEach(function (f) { f(ms / 1000); }); renderer.render(demo.scene, camera);
    }
  }
  EX.init(W); portraits(); menu();
  try { initGL(); showDemo(); requestAnimationFrame(loop); }
  catch (e) { $('start').disabled = true; $('start').textContent = 'Máy này không mở được đồ hoạ 3D (WebGL)'; }
  /* cho kiểm thử */
  window.__dt = { get R() { return R; }, opt: opt, step: function (sec) { for (var i = 0; i < sec * 60 && R; i++) step(1 / 60); }, auto: function () { R.me.player = false; R.me.wasMe = true; }, finishNow: function () { var k = R.me; k.prog = R.tr.len * LAPS - 3; k.s = R.tr.len - 3; k.lap = LAPS; k.falling = 0; k.air = false; k.h = 0; } };
})();
