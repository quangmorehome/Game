/* SFX — âm thanh tổng hợp bằng WebAudio (không cần file), rung nhẹ và nút bật/tắt 🔊. SFX.play(kind), SFX.mount() */
(function (g) {
  'use strict';
  var AC = null, on = true;
  try { on = localStorage.getItem('sfx.on') !== '0'; } catch (e) { }
  function tone(f, d, ty, v, at, f2) {
    try {
      AC = AC || new (g.AudioContext || g.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      var o = AC.createOscillator(), gn = AC.createGain(), t0 = AC.currentTime + (at || 0);
      o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
      gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(v || 0.12, t0 + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(gn); gn.connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02);
    } catch (e) { }
  }
  function buzz(ms) { try { if (on && navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
  var K = {
    play: function () { tone(320, 0.07, 'triangle', 0.16, 0, 110); },
    deal: function () { for (var i = 0; i < 6; i++) tone(260 + i * 25, 0.05, 'triangle', 0.1, i * 0.06, 120); },
    flip: function () { tone(500, 0.06, 'triangle', 0.12, 0, 900); tone(700, 0.08, 'sine', 0.08, 0.05); },
    chip: function () { tone(1200, 0.05, 'square', 0.06); tone(1600, 0.07, 'square', 0.06, 0.05); },
    fold: function () { tone(220, 0.12, 'sine', 0.1, 0, 110); },
    turn: function () { tone(660, 0.08, 'sine', 0.1); tone(880, 0.1, 'sine', 0.08, 0.08); buzz(15); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.18, 'triangle', 0.14, i * 0.12); }); buzz([30, 40, 30]); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, 0.22, 'sine', 0.12, i * 0.16); }); buzz(60); },
    click: function () { tone(520, 0.04, 'triangle', 0.08); },
    pop: function () { tone(400, 0.06, 'sine', 0.1, 0, 800); },
    sap: function () { tone(180, 0.18, 'sawtooth', 0.14, 0, 70); tone(240, 0.2, 'square', 0.08, 0.1, 90); tone(120, 0.3, 'sawtooth', 0.12, 0.22, 50); buzz([40, 30, 80]); },
    jackpot: function () { [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, 0.16, 'triangle', 0.14, i * 0.09); tone(f * 2, 0.1, 'sine', 0.05, i * 0.09 + 0.04); }); buzz([40, 40, 40, 40, 90]); },
    tick: function () { tone(900, 0.03, 'square', 0.05); },
    boom: function () { tone(120, 0.3, 'sawtooth', 0.14, 0, 40); buzz(80); }
  };
  function play(k) { if (!on || !K[k]) return; K[k](); }
  /* mưa confetti/emoji khi thắng lớn; tôn trọng 'giảm chuyển động' */
  function confetti(set) {
    try {
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (!document.getElementById('cfSty')) { var st = document.createElement('style'); st.id = 'cfSty'; st.textContent = '@keyframes cffall{to{transform:translateY(105vh) rotate(540deg);opacity:.9}}#cfBox{position:fixed;inset:0;pointer-events:none;z-index:900;overflow:hidden}#cfBox span{position:absolute;top:-6vh;animation:cffall linear forwards;will-change:transform}'; document.head.appendChild(st); }
      var box = document.createElement('div'); box.id = 'cfBox'; var E = set || ['🎉', '✨', '🪙', '⭐', '🎊'], i;
      for (i = 0; i < 28; i++) { var s = document.createElement('span'); s.textContent = E[i % E.length]; s.style.left = (Math.random() * 100) + 'vw'; s.style.fontSize = (16 + Math.random() * 18) + 'px'; s.style.animationDuration = (1.6 + Math.random() * 1.4) + 's'; s.style.animationDelay = (Math.random() * .5) + 's'; box.appendChild(s); }
      document.body.appendChild(box); setTimeout(function () { if (box.parentNode) box.remove(); }, 3600);
    } catch (e) { }
  }
  function mount() {
    if (document.getElementById('sfxBtn')) return;
    var st = document.createElement('style'); st.textContent = '#sfxBtn{position:fixed;left:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:800;width:34px;height:34px;border-radius:50%;border:0;background:rgba(20,24,36,.55);color:#fff;font-size:1rem;cursor:pointer;opacity:.7;padding:0}#sfxBtn:active{opacity:1}';
    document.head.appendChild(st);
    var b = document.createElement('button'); b.id = 'sfxBtn'; b.type = 'button'; b.setAttribute('aria-label', 'Bật tắt âm thanh');
    function paint() { b.textContent = on ? '🔊' : '🔇'; }
    b.onclick = function () { on = !on; try { localStorage.setItem('sfx.on', on ? '1' : '0'); } catch (e) { } paint(); if (on) play('click'); };
    paint(); document.body.appendChild(b);
  }
  g.SFX = { play: play, confetti: confetti, mount: mount, buzz: buzz, get on() { return on; } };
})(window);
