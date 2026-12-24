/* Game tự nghe tiếng của tab để tìm độ lệch giữa lời và video (đã thử ở thu-nghe.html) */
(function () {
function fold(t){return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase()}
function words(t){return fold(t).replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean)}
// so chữ nghe được với lời bài hát, bỏ phiếu cho độ lệch (giây): giờ video = giờ lời + lệch
function lrcWords(L){var o=[];L.forEach(function(l){var w=words(l.tx),span=Math.min(l.e-l.s,w.length*.6);w.forEach(function(x,k){o.push({w:x,t:l.s+span*.9*k/w.length})})});return o}
function makeMatcher(L){
  var A=lrcWords(L),idx={},votes=[];
  for(var i=0;i<A.length;i++)for(var n=2;n<=3;n++)if(i+n<=A.length){var k=A.slice(i,i+n).map(function(a){return a.w}).join(' ');(idx[k]=idx[k]||[]).push(A[i].t)}
  return {
    add:function(H){ // H: [{w,t}] t = giờ video
      for(var i=0;i<H.length;i++)for(var n=2;n<=3;n++)if(i+n<=H.length){
        var k=H.slice(i,i+n).map(function(a){return a.w}).join(' '),hit=idx[k];
        if(!hit)continue;
        hit.forEach(function(t){var off=H[i].t-t;if(off>-60&&off<180)votes.push({o:off,v:(n===3?3:1)/hit.length,k:k})});
      }
    },
    best:function(){
      var top=null,second=0;
      function around(c){var s=0,sum=0,keys={};votes.forEach(function(v){if(Math.abs(v.o-c)<=1){s+=v.v;sum+=v.o*v.v;keys[v.k]=1}});return {score:s,off:sum/s,n:Object.keys(keys).length}}
      votes.forEach(function(v){var a=around(v.o);if(!top||a.score>top.score)top=a});
      if(!top)return null;
      votes.forEach(function(v){if(Math.abs(v.o-top.off)>2.5)second=Math.max(second,around(v.o).score)});
      top.sure=top.score>=3&&top.n>=3&&top.score>=second*1.5;
      return top;
    }
  };
}
var WORKER_SRC=`
import {pipeline,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
env.allowLocalModels=false;
let asr=null,size=null;
async function load(s){
  if(asr&&size===s)return;
  const prog=p=>{if(p.status==='progress'&&p.total>1e6)postMessage({type:'load',file:p.file,pct:Math.round(p.progress)})};
  const id='onnx-community/whisper-'+s+'_timestamped';
  let gpu=false;try{gpu=!!(navigator.gpu&&await navigator.gpu.requestAdapter())}catch(e){}
  try{
    if(!gpu)throw 0;
    asr=await pipeline('automatic-speech-recognition',id,{device:'webgpu',dtype:{encoder_model:'fp32',decoder_model_merged:'q4'},progress_callback:prog});
  }catch(e){gpu=false;asr=await pipeline('automatic-speech-recognition',id,{device:'wasm',dtype:'q8',progress_callback:prog})}
  size=s;postMessage({type:'ready',gpu});
}
let chain=Promise.resolve();
onmessage=e=>{const m=e.data;chain=chain.then(async()=>{
  try{
    await load(m.size);
    if(m.type!=='audio')return;
    const t0=performance.now();
    const r=await asr(m.pcm,{language:m.lang||'vietnamese',task:'transcribe',return_timestamps:'word',max_new_tokens:100,no_repeat_ngram_size:4});
    postMessage({type:'text',id:m.id,chunks:r.chunks||[],ms:performance.now()-t0});
  }catch(err){postMessage({type:'error',msg:String(err&&err.message||err)})}
})};
`;
function mkWorker(){return window.__mkWorker?window.__mkWorker():new Worker(URL.createObjectURL(new Blob([WORKER_SRC],{type:'text/javascript'})),{type:'module'})}


var W = null;
window.LTNGHE = {
  supported: function () {
    var ua = navigator.userAgent;
    return !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) && /Chrome\//.test(ua) && !/Mobi|Android|iPhone|iPad/.test(ua);
  },
  // o: {lines, time(), playing(), play(), status(chữ), done(lệch), fail(lý do)}; phải gọi ngay trong cú bấm chuột
  listen: function (o) {
    var dead = false, stream = null, ac = null, pending = {}, nextId = 0, heard = 0, M = o.all ? null : makeMatcher(o.lines), all = [], closing = false, flush = null, watch = 0;
    function stop() {
      if (dead) return; dead = true;
      clearInterval(watch);
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      if (ac) ac.close();
      if (W) W.onmessage = null;
    }
    function fail(why) { if (dead) return; stop(); o.fail(why); }
    function drain() { if (!Object.keys(pending).length) { stop(); o.done(all); } else o.status('Đang xử lý phần còn lại… (' + Object.keys(pending).length + ' đoạn)'); }
    function finish() { // nghe hết bài (hoặc bấm Xong): xử lý nốt rồi trả kết quả
      if (dead || closing) return; if (flush) flush(); closing = true; clearInterval(watch);
      if (stream) stream.getTracks().forEach(function (t) { t.onended = null; t.stop(); });
      drain();
    }
    function onMsg(e) {
      var m = e.data;
      if (dead) return;
      if (m.type === 'load') o.status('Đang tải bộ nghe (chỉ lần đầu): ' + m.pct + '%');
      else if (m.type === 'ready') o.status('🎧 Đang nghe để canh lời…');
      else if (m.type === 'error') { W.terminate && W.terminate(); W = null; fail('Bộ nghe bị lỗi'); }
      else if (m.type === 'text') {
        var from = pending[m.id]; if (from === undefined) return; delete pending[m.id];
        var H = [];
        m.chunks.forEach(function (c) { var t = c.timestamp && c.timestamp[0]; if (t == null) return; words(c.text).forEach(function (w) { H.push({ w: w, t: from + t }); }); });
        if (o.all) { all = all.concat(H); o.heard(all); if (closing) drain(); return; }
        M.add(H);
        var b = M.best();
        if (b && b.sure) { stop(); o.done(Math.round(b.off * 10) / 10); }
        else if (heard >= 18) fail('Nghe 3 phút vẫn chưa canh được');
        else o.status('🎧 Đang nghe để canh lời… (' + (b ? b.n : 0) + ' cụm khớp)');
      }
    }
    navigator.mediaDevices.getDisplayMedia({ video: true, audio: true, preferCurrentTab: true, selfBrowserSurface: 'include' }).then(function (s) {
      if (dead) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = s;
      if (!s.getAudioTracks().length) return fail('Chưa có âm thanh: nhớ chọn tab này và bật chia sẻ âm thanh');
      if (!W) W = mkWorker();
      W.onmessage = onMsg;
      W.onerror = function () { W = null; fail('Không tải được bộ nghe'); };
      W.postMessage({ type: 'load', size: 'base' });
      o.status('Đang tải bộ nghe…');
      ac = new AudioContext({ sampleRate: 16000 });
      var src = ac.createMediaStreamSource(new MediaStream(s.getAudioTracks())), node = ac.createScriptProcessor(4096, 1, 1), mute = ac.createGain();
      mute.gain.value = 0; src.connect(node); node.connect(mute); mute.connect(ac.destination);
      var buf = [], n = 0, from = null;
      node.onaudioprocess = function (ev) {
        if (dead || closing) return;
        if (!o.playing()) { if (o.all && n >= 32000) send(); buf = []; n = 0; from = null; return; }
        var t = o.time(), d = ev.inputBuffer.getChannelData(0);
        if (from === null) from = t - d.length / 16000;
        buf.push(new Float32Array(d)); n += d.length;
        if (n >= 160000) {
          if (Math.abs((t - from) - n / 16000) < 1.5 && (o.all || Object.keys(pending).length < 3)) send();
          buf = []; n = 0; from = null;
        }
      };
      function send() {
        var pcm = new Float32Array(n), p = 0; buf.forEach(function (b) { pcm.set(b, p); p += b.length; });
        var id = ++nextId; pending[id] = from; heard++;
        W.postMessage({ type: 'audio', id: id, size: 'base', lang: o.lang, pcm: pcm }, [pcm.buffer]);
      }
      if (o.all) { flush = function () { if (n >= 32000) send(); buf = []; n = 0; from = null; }; watch = setInterval(function () { if (o.ended()) finish(); }, 1000); }
      s.getTracks().forEach(function (tr) { tr.onended = function () { fail('Đã ngừng chia sẻ âm thanh'); }; });
      o.play();
    }).catch(function () { fail('Bạn chưa cho phép nghe tab'); });
    return { stop: stop, finish: finish };
  }
};
})();
