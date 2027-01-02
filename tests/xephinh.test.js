// Chạy: python3 -m http.server 8123 &  rồi  NODE_PATH=$(npm root -g) node tests/xephinh.test.js
const assert = require('assert');
const H = require('../xephinh/hop.js');
const { chromium } = require('playwright');

// mọi màn đầu đều giải được đúng bằng số nhảy ít nhất
for (let lv = 1; lv <= 30; lv++) {
  const L = H.make(1000 + lv * 97, Math.min(1 + Math.floor((lv + 2) / 4), 6));
  let ys = L.ys; H.solve(L.pieces, ys, L.H, L.par, 60000).forEach(k => ys = H.hop(L.pieces, ys, k));
  assert(H.fits(L.pieces, ys, L.H), 'màn ' + lv);
}

(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ serviceWorkers: 'block' })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  try {
    // Nhét Hộp: giải trọn màn 1 chỉ bằng bàn phím
    await p.goto('http://localhost:8123/xephinh/hop.html');
    await p.evaluate(() => __hop.level(1));
    const target = await p.evaluate(() => __hop.solve()[0]);
    await p.focus('#cv');
    for (let i = 0; i < 20; i++) { await p.keyboard.press('ArrowRight'); if (await p.evaluate(() => __hop.sel) === target) break; }
    await p.keyboard.press('Enter');
    assert(await p.evaluate(() => __hop.won), 'phải thắng bằng bàn phím');

    // Xếp Hình: thắng 40 hàng, Đào đáy, và hết giờ 2 phút
    await p.goto('http://localhost:8123/xephinh/');
    const run = (mode, setup) => p.evaluate(([mode, setup]) => {
      document.querySelector('[data-m="' + mode + '"]').click(); document.getElementById('gg').click();
      const s = __xh.s, G = s.G;
      if (setup === 'lines') { __xh.set({ lines: 39 }); G[19].fill(1); G[19][0] = 0; }
      if (setup === 'dig') { G.forEach(r => r.fill(0)); G[19].fill(99); G[19][0] = 0; }
      if (setup !== 'time') { for (let x = 0; x < 10; x++) G[19][x] = G[19][x] || 1; __xh.hard(); } else __xh.set({ T: 119.99 });
      for (let i = 0; i < 20 && !__xh.s.over; i++) __xh.step(0.05);
      const r = __xh.s.res.t; document.getElementById('mb').click(); return r;
    }, [mode, setup]);
    assert.strictEqual(await run('40', 'lines'), 'Hoàn thành!');
    assert.strictEqual(await run('dao', 'dig'), 'Hoàn thành!');
    assert.strictEqual(await run('2p', 'time'), 'Hết giờ!');
    assert.deepStrictEqual(errs, []);
    console.log('ĐẠT');
  } finally { await b.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
