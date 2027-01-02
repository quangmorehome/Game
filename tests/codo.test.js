/* Kiểm tra Giải đố cờ vua: node tests/codo.test.js  (cần: python3 -m http.server 8123) */
const assert = require('assert');
const X = require('../chess/do/engine.js'), P = require('../chess/do/puzzles.js');
for (const s of P) {
  const [fen, setup, sol, th] = s.split('|'), p = X.fromFEN(fen), steps = [setup, ...sol.split(' ')];
  steps.forEach((u, i) => { const alts = u.split('/'); alts.forEach(a => assert(X.parseMove(p, a) >= 0, 'nước sai: ' + s)); if (i === steps.length - 1 && /(^|,)m\d/.test(th)) alts.forEach(a => { X.make(p, X.parseMove(p, a)); assert(X.status(p).mate, 'không bí: ' + s); X.unmake(p); }); X.make(p, X.parseMove(p, alts[0])); });
}
(async () => {
  const { chromium } = require('playwright'), b = await chromium.launch(), errs = [];
  for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 720 }, { width: 744, height: 1133 }]) {
    const pg = await b.newPage({ viewport: vp, serviceWorkers: 'block', hasTouch: true });
    pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('http://localhost:8123/chess/do/');
    const ready = () => pg.waitForFunction(() => !__do.locked);
    const play = async () => {
      for (let n = 0; n < 6; n++) {
        if (await pg.evaluate(() => __do.done)) return;
        await ready();
        const u = await pg.evaluate(() => __do.cur.sol[__do.step].split('/')[0]);
        const flip = await pg.evaluate(() => Chess.fromFEN(__do.cur.f).side > 0);
        for (const q of [u.slice(0, 2), u.slice(2, 4)]) { let v = (8 - +q[1]) * 8 + 'abcdefgh'.indexOf(q[0]); if (flip) v = 63 - v; await pg.click(`.sq[data-v="${v}"]`); }
        if (u[4]) return;
        await pg.waitForTimeout(120);
      }
    };
    for (let i = 0; i < 4; i++) { await ready(); await play(); assert(await pg.evaluate(() => __do.done), 'chưa xong: ' + await pg.evaluate(() => __do.cur.f)); await pg.click('#acts .main'); }
    assert(await pg.evaluate(() => __do.st.r > 800), 'điểm không tăng');
    await ready(); await pg.click('text=Xem lời giải'); await pg.waitForFunction(() => __do.done);
    await pg.click('nav [data-m=daily]'); await ready(); await play(); assert(await pg.locator('.days .done').count() === 1);
    await pg.click('nav [data-m=theme]'); await ready(); await pg.click('text=Gợi ý'); await pg.click('text=Gợi ý'); assert(await pg.locator('.sq.hint').count() === 2);
    await pg.click('#skinBtn'); await pg.click('#skinDlg >> text=Ngọc lục'); await pg.click('#skinDlg >> text=Đồng và thép'); await pg.click('#skinDlg .x'); assert((await pg.evaluate(() => document.getElementById('sqs').style.backgroundImage)).includes('ngoc'));
    await pg.click('nav [data-m=stats]'); assert(await pg.locator('.cards.stat').count() === 1);
    await pg.click('nav [data-m=rush]'); await pg.click('text=Bắt đầu'); await ready(); await play(); assert(/1 câu/.test(await pg.textContent('#extra')) || /câu/.test(await pg.textContent('#extra')));
    const w = await pg.evaluate(() => document.documentElement.scrollWidth); assert(w <= vp.width, 'tràn ngang ' + w);
    await pg.close();
  }
  await b.close(); assert.deepStrictEqual(errs, []); console.log('ĐẠT', P.length, 'câu');
})().catch(e => { console.error(e); process.exit(1); });
