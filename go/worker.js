importScripts('engine.js');
onmessage = function (e) {
  var d = e.data, out = { id: d.id, kind: d.kind };
  if (d.kind === 'dead') out.dead = GO.deadStones(d.G);
  else { var r = GO.choose(d.G, d.level); out.move = r.move; out.rate = r.rate; }
  postMessage(out);
};
