// Chạy: node tests/covay.test.js — mỗi câu đố phải hợp lệ và có đáp án theo đúng luật cờ vây
const assert = require('assert');
const GO = require('../go/engine.js');
const PZ = require('../go/puzzles.js');
assert(PZ.list.length >= 12, 'cần ít nhất 12 câu');
PZ.list.forEach((q, i) => {
  const G = PZ.setup(GO, q);
  G.b.forEach((v, p) => { if (v) assert(PZ.liberties(GO, G.b, 9, p).libs.length > 0, 'câu ' + (i + 1) + ': có quân hết khí'); });
  const ans = PZ.answers(GO, q);
  assert.deepStrictEqual(ans.map(PZ.name).sort(), q.dap.slice().sort(), 'câu ' + (i + 1));
});
console.log('ĐẠT', PZ.list.length, 'câu đố');
