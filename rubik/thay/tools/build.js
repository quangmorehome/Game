const fs=require('fs');const T=require('./solve.js');const N=require('./narrate.js');
const C=fs.readdirSync('/tmp/py').filter(f=>/^cands\d\.jsonl$/.test(f)).flatMap(f=>fs.readFileSync('/tmp/py/'+f,'utf8').trim().split('\n').map(JSON.parse));
const pick=[[13,'xcross','Bài 1 · Xcross cơ bản'],[21,'xcross','Bài 2 · Xcross và nhịp tay'],[42,'lookahead','Bài 3 · Nhìn trước cặp kế tiếp'],[14,'lookahead','Bài 4 · Cặp có sẵn (F2L skip)'],[17,'backslot','Bài 5 · Cặp ở khe sau (1)'],[38,'backslot','Bài 6 · Cặp ở khe sau (2)'],[4,'flow','Bài 7 · Liền mạch cross → F2L'],[6,'flow','Bài 8 · Liền mạch F2L → OLL'],[44,'flow','Bài 9 · Liền mạch OLL → PLL'],[45,'flow','Bài 10 · Chạy cả bài không khựng']];
const out=[];
for(const [i,th,ti] of pick){const r=T.solveFull(C[i].sc);out.push(N.buildLesson(r,th,ti));console.error(ti,r.total);}
fs.writeFileSync('../lessons.js','window.LESSONS='+JSON.stringify(out)+';');
