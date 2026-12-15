const fs=require('fs');const rd=f=>fs.readFileSync(f,'utf8');
let o="/* TỰ SINH bởi tools/mkworker.js — không sửa tay */\nimportScripts('../more/engine.js');\nvar __M={};function __def(n,f){__M[n]=f}\nfunction __req(n){var k=n.replace(/^.*\\//,'');if(k==='engine.js')return self.RX;var m=__M[k];if(!m)throw new Error('no '+n);if(!m.e){m.e={};var md={exports:m.e};m.f(md,md.exports);m.e=md.exports}return m.e}\n";
o+="__def('data.json',{f:function(m){m.exports="+rd('data.json').trim()+"}});\n";
for(const f of ['search.js','solve.js','narrate.js'])o+="__def('"+f+"',{f:function(module,exports){var require=__req;\n"+rd(f)+"\n}});\n";
o+=`onmessage=function(e){try{var N=__req('narrate.js'),T=__req('solve.js');var sc=e.data.scramble;T.RX.parseAlg(sc);var r=T.solveFull(sc);if(!r){postMessage({err:'Không dò được lời giải ngắn cho xáo trộn này.'});return}postMessage({lesson:N.buildLesson(r,'flow','Xáo trộn của bạn')})}catch(x){postMessage({err:String(x.message||x)})}};`;
fs.writeFileSync('../worker.js',o);console.log(o.length);
