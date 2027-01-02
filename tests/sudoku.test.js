// Chạy: python3 -m http.server 8123 &  rồi  NODE_PATH=$(npm root -g) node tests/sudoku.test.js
const assert = require('assert'); const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const G = () => p.evaluate(() => JSON.parse(JSON.stringify(__sd.G)));
  const cell = i => p.click(`#board [data-i="${i}"]`), num = n => p.click(`#pad [data-n="${n}"]`);
  try {
    await p.goto('http://localhost:8123/sudoku/'); await p.waitForFunction(() => window.__sd && __sd.G);
    let g = await G(); const blanks = g.p.map((v, i) => v ? -1 : i).filter(i => i >= 0), i = blanks[0];
    await cell(i); await num(g.s[i]); assert.strictEqual((await G()).v[i], g.s[i], 'điền số');
    await p.click('#tUndo'); assert.strictEqual((await G()).v[i], 0, 'lùi'); await p.click('#tRedo'); assert.strictEqual((await G()).v[i], g.s[i], 'tới'); await p.click('#tUndo');
    // giữ lâu để cầm số
    await p.locator(`#pad [data-n="${g.s[i]}"]`).click({ delay: 600 }); await cell(i); assert.strictEqual((await G()).v[i], g.s[i], 'cầm số'); await num(g.s[i]); await p.click('#tUndo');
    // gợi ý 3 nấc điền đúng
    for (let k = 0; k < 3; k++) await p.click('#tHint'); g = await G(); assert(g.v.some((v, j) => v && !g.p[j] && v === g.s[j]), 'gợi ý');
    await p.click('#timer'); assert(await p.isVisible('#veil')); await p.click('#bResume');
    for (const j of blanks) { const c = await G(); if (c.v[j] === c.s[j]) continue; await cell(j); await num(c.s[j]); }
    assert((await G()).done, 'thắng'); assert(await p.isVisible('#done'));
    await p.click('#bWall'); assert.strictEqual(await p.locator('.ngay.co').count(), 1, 'treo tranh'); 
    await p.click('#bSet'); await p.click('text=Ngọc'); assert(await p.evaluate(() => document.body.classList.contains('men-ngoc'))); await p.click('#dX');
    await p.click('#bHow'); await p.click('text=Học bằng cách làm thử'); for (const d of ['6', '5', '7']) { await p.click(`#dB .row button:text-is("${d}")`); await p.click('#dB .go'); }
    await p.click('#rNext'); await p.waitForFunction(() => __sd.G.lv === 1);
    // đề hôm nay cố định
    const a = (await G()).p; await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__sd && __sd.G); await p.click('#levels button:nth-child(2)'); await p.waitForFunction(() => __sd.G.lv === 1); assert.deepStrictEqual((await G()).p, a, 'đề ngày cố định');
    for (const k of ['naked', 'hidden', 'pair', 'point', 'hpair', 'triple', 'xwing', 'ywing']) { await p.evaluate(k => __sd.practice(k), k); await p.waitForFunction(k => __sd.G.practice === k, k, { timeout: 60000 }); await p.click('#tHint'); await p.click('#tHint'); }
    assert.deepStrictEqual(errs, []); console.log('ĐẠT');
  } finally { await b.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
