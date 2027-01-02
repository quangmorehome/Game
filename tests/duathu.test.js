// Chạy: python3 -m http.server 8123 &  rồi  NODE_PATH=$(npm root -g) node tests/duathu.test.js
const assert = require('assert'); const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block', hasTouch: true });
  p.on('pageerror', e => errs.push(e.message));
  try {
    await p.goto('http://localhost:8123/duathu/'); await p.waitForFunction(() => window.__dt);
    await p.evaluate(() => { localStorage.setItem('dt.gara', JSON.stringify({ coin: 1000 })); }); await p.reload(); await p.waitForFunction(() => window.__dt);
    await p.click('#garage'); await p.click('[data-id="hat:vua"]'); await p.click('[data-id="paint:vang"]'); await p.click('#gX');
    assert.strictEqual(await p.textContent('#wallet'), '🪙 450');
    await p.click('text=Loại dần'); await p.click('#start');
    await p.evaluate(() => { __dt.auto(); __dt.R.me.player = true; __dt.step(8); });
    await p.click('#camB');
    await p.evaluate(() => { for (let i = 0; i < 40 && __dt.R && !__dt.R.ended; i++) { __dt.R.me.prog += 60; __dt.R.me.s = __dt.R.tr.wrap(__dt.R.me.s + 60); __dt.step(5); } });
    await p.waitForSelector('#rMenu', { timeout: 60000 }); assert(/Trụ lại|Bị loại/.test(await p.textContent('#ovBox')));
    await p.click('#rMenu'); await p.click('text=Đua đơn'); await p.click('text=Tên lửa'); await p.click('#start');
    await p.evaluate(() => { __dt.step(8); __dt.finishNow(); __dt.step(3); });
    await p.waitForSelector('.podium', { timeout: 60000 }); await p.screenshot({ path: '/tmp/py/lp/d2.png' });
    await p.click('#rMenu'); await p.screenshot({ path: '/tmp/py/lp/d1.png' });
    await p.click('#start'); await p.evaluate(() => { __dt.step(12); __dt.R.me.boost = 3; }); await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/py/lp/d3.png' });
    assert.deepStrictEqual(errs, []); console.log('ĐẠT');
  } finally { await b.close(); }
})().catch(e => { console.error(e.message, errs); process.exit(1); });
