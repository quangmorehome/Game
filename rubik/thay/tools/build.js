const fs=require('fs');const T=require('./solve.js');const N=require('./narrate.js');
const SC=require("./scrambles.json");
const pick=[[0,'xcross','Xcross'],[1,'xcross','Xcross (2)'],[2,'lookahead','Nhìn trước'],[3,'skip','Cặp có sẵn'],[4,'backslot','Khe sau'],[5,'backslot','Khe sau (2)'],[6,'cf','Nối cross–F2L'],[7,'fo','Nối F2L–OLL'],[8,'op','Nối OLL–PLL'],[9,'all','Cả bài']];
const out=[];
let n=0;for(const [i,th,ti] of pick){n++;const r=T.solveFull(SC[i]);out.push(N.buildLesson(r,th,ti,n));console.error(ti,r.total);}
fs.writeFileSync('../lessons.js','window.LESSONS='+JSON.stringify(out)+';');
