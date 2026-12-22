# Dựng 10 bài: giọng Piper vi_VN (vais1000, CC BY 4.0) + nhạc cụ TimGM6mb. Chạy: python3 make_songs.py <thư mục giọng> <thư mục ra> [id]
import sys, os, json, subprocess, re
import numpy as np, soundfile as sf, tinysoundfont, pretty_midi
from piper import PiperVoice
from scipy.signal import butter, sosfilt, resample_poly
from songs import S
SR=44100; VD=sys.argv[1]; OUT=sys.argv[2]
tts=PiperVoice.load(VD+'/vi_VN-vais1000-medium.onnx')
SF=os.path.join(os.path.dirname(pretty_midi.__file__),'TimGM6mb.sf2')
def trim(x,th=0.012):
    i=np.where(np.abs(x)>th*max(1e-6,np.abs(x).max())*3)[0]
    return x[max(0,i[0]-200):i[-1]+600] if len(i) else x
def atempo(x,sr,r):
    p=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af',f'atempo={r:.4f}','-f','f32le','-'],input=x.astype('f4').tobytes(),capture_output=True,check=True)
    return np.frombuffer(p.stdout,'f4').copy()
def voice(text,maxdur):
    ch=list(tts.synthesize(text)); sr=ch[0].sample_rate; x=trim(np.concatenate([c.audio_float_array for c in ch]).astype('f4'))
    d=len(x)/sr
    if d>maxdur: x=atempo(x,sr,min(1.6,d/maxdur))
    x=resample_poly(x,SR,sr).astype('f4')
    x=sosfilt(butter(2,110,'hp',fs=SR,output='sos'),x)
    x=np.tanh(x/max(1e-6,np.abs(x).max())*1.8)/np.tanh(1.8)
    return x.astype('f4')
DEG={'I':(0,'M'),'ii':(2,'m'),'iii':(4,'m'),'IV':(5,'M'),'V':(7,'M'),'vi':(9,'m'),'i':(0,'m'),'III':(3,'M'),'VI':(8,'M'),'VII':(10,'M')}
def chord(n,key):
    r,q=DEG[n]; r=(r+key)%12
    return r,[0,4,7,11 if q=='M' else 10] if q=='M' else [0,3,7,10]
def band(bpm,key,prog,style,bars,sections):
    beat=60/bpm; ev=[]  # (time, on, ch, note, vel)
    def nt(t,ch,n,dur,vel): ev.append((t,1,ch,n,vel)); ev.append((t+dur,0,ch,n,0))
    pr=prog.split()
    for b in range(bars):
        t=b*4*beat; r,iv=chord(pr[b%len(pr)],key); sec=sections[b]
        full=sec=='C'
        keys=[60+((r+i)%12) for i in iv]
        if style in('lofi','pop'):
            for k,s in enumerate([0,1.5,2.5] if style=='lofi' else [0,1,2,3]):
                for j,n in enumerate(keys): nt(t+s*beat+j*0.012,0,n,beat*(1.3 if style=='lofi' else .9),58 if k==0 else 44)
        else:
            for n in keys: nt(t,1,n,4*beat*.98,46 if full else 36)
        bass=36+r
        for s,d in ([(0,1.4),(1.5,.4),(2,1.4),(3.5,.4)] if style!='trap' else [(0,1.6),(1.75,.5),(2.5,1.3)]): nt(t+s*beat,2,bass,d*beat,86)
        if sec!='I':
            if style=='dance': kicks=[0,1,2,3]; snares=[1,3]; hats=[x+.5 for x in range(4)]
            elif style=='trap': kicks=[0,.75,2.5]; snares=[2]; hats=[x/4 for x in range(16)]
            elif style=='lofi': kicks=[0,2.5]; snares=[1,3]; hats=[x/2 for x in range(8)]
            else: kicks=[0,2,2.5]; snares=[1,3]; hats=[x/2 for x in range(8)]
            for s in kicks: nt(t+s*beat,9,36,.2,100)
            for s in snares: nt(t+s*beat,9,38 if style!='trap' else 39,.2,72)
            for i,s in enumerate(hats): nt(t+s*beat,9,42,.08,(46 if i%2==0 else 30) if style!='dance' else 55)
        if full or sec=='I':
            arp=[keys[0],keys[1],keys[2],keys[1]]
            for i in range(8): nt(t+i*beat/2,3,arp[i%4]+12,beat*.45,40)
    syn=tinysoundfont.Synth(samplerate=SR,gain=-6); sid=syn.sfload(SF)
    prg={'lofi':(4,89,33,11),'pop':(0,89,33,25),'trap':(4,89,38,10),'dance':(0,90,38,81)}[style]
    for ch,p in enumerate(prg): syn.program_select(ch,sid,0,p)
    syn.program_select(9,sid,128,0,True)
    ev.sort(key=lambda e:(e[0],e[1])); total=int((bars*4*beat+1.5)*SR); out=np.zeros((total,2),'f4'); pos=0
    def render(n):
        nonlocal pos
        if n>0:
            buf=np.frombuffer(bytes(syn.generate(n)),'f4').reshape(-1,2); out[pos:pos+n]=buf; pos+=n
    for t,on,ch,n,v in ev:
        render(min(total,int(t*SR))-pos)
        syn.noteon(ch,n,v) if on else syn.noteoff(ch,n)
    render(total-pos); return out
def make(song):
    sid,title,bpm,key,prog,style,v1,ch,v2=song
    beat=60/bpm; bar=4*beat; LB=2
    order=[('V',l) for l in v1]+[('C',l) for l in ch]+[('V',l) for l in v2]+[('C',l) for l in ch]
    intro=2; bars=intro+len(order)*LB+2
    secs=['I']*intro+[s for s,_ in order for _ in range(LB)]+['I']*2
    mix=band(bpm,key,prog,style,bars,secs); music=mix.copy()
    music*=0.55/max(1e-6,np.abs(music).max())
    vox=np.zeros(len(music),'f4'); lines=[]
    for i,(s,text) in enumerate(order):
        start=intro*bar+i*LB*bar
        x=voice(text,LB*bar-beat*0.9); n=int((start+0.02)*SR); vox[n:n+len(x)]+=x[:len(vox)-n]
        dur=len(x)/SR; ws=text.split(); tot=sum(len(w)+1 for w in ws); acc=0; wt=[]
        for w in ws: wt.append(round(start+dur*acc/tot,2)); acc+=len(w)+1
        lines.append([text,round(start,2),wt])
    echo=np.zeros_like(vox); d=int(beat*0.75*SR); echo[d:]+=vox[:-d]*0.18; echo[2*d:]+=vox[:-2*d]*0.07
    env=np.convolve(np.abs(vox),np.ones(2205)/2205,'same'); duck=1-0.3*np.clip(env*8,0,1)
    y=music*duck[:,None]; y[:,0]+=(vox+echo)*0.62; y[:,1]+=(vox+np.roll(echo,int(.02*SR)))*0.62
    y=np.tanh(y*1.1)*0.92
    fade=int(2*SR); y[-fade:]*=np.linspace(1,0,fade)[:,None]
    wav=f'/tmp/py/song/{sid}.wav'; sf.write(wav,y,SR)
    subprocess.run(['ffmpeg','-v','error','-y','-i',wav,'-af','loudnorm=I=-15:TP=-1.5','-ar','44100','-b:a','112k',f'{OUT}/{sid}.mp3'],check=True); os.remove(wav)
    end=intro*bar+len(order)*LB*bar
    return {'id':sid,'t':title,'bpm':bpm,'style':style,'end':round(end,2),'lines':lines}
only=sys.argv[3] if len(sys.argv)>3 else None
data=[make(s) for s in S if not only or s[0]==only]
if not only: open(OUT+'/songs.js','w').write('/* tự sinh bởi tools/make_songs.py */\nwindow.LT_AI='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
print('ok',[ (d['id'],d['end']) for d in data])
