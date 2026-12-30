# part 3 voice: one narrator recording -> cut into lines, tightened, brother's lines added. Writes voice/p20.wav + src/timing20.json
# python p20.py <recording> [tempo]
import json,os,re,subprocess,sys,difflib; REC=os.path.abspath(sys.argv[1]); Q=float(sys.argv[2]) if len(sys.argv)>2 else 1.10; os.chdir("/home/user/scary-videos-nurlan/voice"); import numpy as np,soundfile as sf; from scipy.signal import resample_poly,fftconvolve; from faster_whisper import WhisperModel
SR=48000; exec(re.search(r"T=\[.*?\]\n",open("../doll/v3/mk_tm.py").read(),re.S).group(0)); NL=19
GAP={0:.10,1:.42,2:.55,3:.22,4:.16,5:.12,6:.22,7:.26,8:.20,9:.20,10:.12,11:.22,12:.38,13:.32,14:.62,15:.85,16:.22,17:.18,18:.55,19:1.35,20:.26}; ORDER=[0,1,2,3,4,5,19,6,7,8,9,10,20,11,12,13,14,15,16,17,18]; BEAT=.35
subprocess.run(["ffmpeg","-v","error","-y","-i",REC,"-ac","1","-ar",str(SR),"narr4_48.wav"],check=True); x,_=sf.read("narr4_48.wav"); w=lambda s:np.ones(int(s*SR))/int(s*SR)
p=x**2; act=(fftconvolve(p,w(.02),"same")>1e-5).astype(float); lev=10*np.log10(fftconvolve(p*act,w(.45),"same").clip(1e-12)/fftconvolve(act,w(.45),"same").clip(1e-3)); g=np.where(lev<-52,0,np.clip((-21-lev)*.7,-4,11)); y=x*10**(fftconvolve(g,w(.12),"same")/20); pk=np.abs(y); y=np.where(pk>.5,np.sign(y)*(.5+.4*np.tanh((pk-.5)/.4)),y); sf.write("narr4_lev.wav",y,SR)
subprocess.run(["ffmpeg","-v","error","-y","-i","narr4_lev.wav","-af",f"rubberband=tempo={Q}:formant=preserved:transients=smooth","-ar",str(SR),"narr4_fast.wav"],check=True); y,_=sf.read("narr4_fast.wav")
e=np.sqrt(fftconvolve(y**2,w(.016),"same").clip(0)); th=max(.0035,np.percentile(e,97)*.022); q=np.concatenate([[1],(e<th).astype(int),[1]]); d=np.diff(q); on=np.where(d==-1)[0]; of=np.where(d==1)[0]; S=[]
for a,b in zip(on,of): # pieces of sound; tiny gaps joined
    if S and a-S[-1][1]<.07*SR: S[-1][1]=b
    elif b-a>.03*SR: S.append([a,b])
S=[(a/SR,b/SR) for a,b in S]; NUM=dict(zip("123456",("one","two","three","four","five","six"))); nz=lambda s:(lambda z:NUM.get(z,z))(re.sub(r"[^a-z0-9]","",s.lower()))
toks=[(v,i) for i in range(NL) for v in T[i].split()]; est=[[] for _ in toks]; xs=resample_poly(y,1,3).astype("float32")
for sz in ("base.en","small.en"):
    WW=[(z.start,z.end,nz(z.word)) for s in WhisperModel(sz,compute_type="int8").transcribe(xs,word_timestamps=True,condition_on_previous_text=False,initial_prompt="One. Two. Three. Four. Five. Six.")[0] for z in s.words]
    for a,b,n in difflib.SequenceMatcher(None,[nz(v) for v,_ in toks],[z[2] for z in WW],autojunk=False).get_matching_blocks():
        for j in range(n): est[a+j].append(WW[b+j][:2])
st=[np.mean([z[0] for z in q]) if q else None for q in est]; en=[np.mean([z[1] for z in q]) if q else None for q in est]; miss=[v for (v,_),q in zip(toks,st) if q is None]; print("words not heard:",miss)
idx=[[k for k,(_,l) in enumerate(toks) if l==i] for i in range(NL)]
for k in range(len(st)): # unheard words sit between their neighbours
    if st[k] is None: a=next((en[j] for j in range(k-1,-1,-1) if en[j] is not None),0.); b=next((st[j] for j in range(k+1,len(st)) if st[j] is not None),a+.3); st[k]=a+(b-a)*.2; en[k]=a+(b-a)*.8
gaps=[(a[1],b[0]) for a,b in zip(S,S[1:])]; SP=[]
def split(k): # the silence between word k-1 and word k
    c=[(b-a-.6*abs((a+b)/2-(en[k-1]+st[k])/2),a,b) for a,b in gaps if a>st[k-1]+.03 and b<en[k]+.10]; return max(c)[1:] if c else ((en[k-1]+st[k])/2,)*2
cuts=[None]+[split(k) for k in range(1,len(toks))]; R=[]
for i in range(NL): a,b=idx[i][0],idx[i][-1]; R.append((S[0][0] if a==0 else cuts[a][1], S[-1][1] if b==len(toks)-1 else cuts[b+1][0]))
def piece(a,b): s=y[int(max(0,a-.018)*SR):int((b+.045)*SR)].copy(); n=int(.012*SR); s[:n]*=np.linspace(0,1,n); m=int(.03*SR); s[-m:]*=np.linspace(1,0,m); return s
rms=lambda z:np.sqrt((z[np.abs(z)>.01]**2).mean()); ref=rms(y); out=np.zeros(int(70*SR)); t=.06; LS=[None]*21; WD=[]
for i in ORDER:
    a0=t
    if i>=NL:
        z,sr=sf.read(f"p20_w{i-NL+1}.wav"); z=resample_poly(z,SR//sr,1); z*=ref/rms(z)*.92; n=len(z)/SR; out[int(t*SR):int(t*SR)+len(z)]+=z; ws=T[i].split(); tot=sum(len(v)+1 for v in ws); c=t+.03
        for v in ws: WD.append(dict(l=i,w=v,t=round(c,3))); c+=(n-.12)*(len(v)+1)/tot
        t+=n
    elif i in (1,14): # the count keeps a steady beat
        ks=idx[i]
        for j,k in enumerate(ks): a=R[i][0] if j==0 else cuts[k][1]; b=R[i][1] if j==len(ks)-1 else cuts[k+1][0]; z=piece(a,b)[:int(.52*SR)]; at=a0+BEAT*(1. if i==1 else 1.05)*j; out[int(at*SR):int(at*SR)+len(z)]+=z; WD.append(dict(l=i,w=toks[k][0],t=round(at+.018,3))); t=at+len(z)/SR
    else: # pauses inside a line are shortened
        a,b=R[i]; seg=[(max(a,u),min(b,v)) for u,v in S if v>a+.005 and u<b-.005]; pos=[]
        for j,(u,v) in enumerate(seg):
            if j: ps=u-seg[j-1][1]; nxt=any(abs(cuts[k][1]-u)<.03 and re.search(r"[.?!]$",toks[k-1][0]) for k in idx[i][1:]); t+=min(ps,.20 if nxt else .12)
            z=piece(u,v); s0=max(0,int((t-.018)*SR)); out[s0:s0+len(z)]+=z; pos.append((u,v,t)); t+=v-u
        for k in idx[i]: s0=cuts[k][1] if k!=idx[i][0] and cuts[k][1]>cuts[k][0] and abs(cuts[k][1]-st[k])<.25 else (a if k==idx[i][0] else st[k]); u,v,tt=min(pos,key=lambda q_:0 if q_[0]-.02<=s0<=q_[1] else min(abs(q_[0]-s0),abs(q_[1]-s0))); WD.append(dict(l=i,w=toks[k][0],t=round(tt+min(max(0,s0-u),v-u),3)))
    LS[i]=dict(text=T[i],a=round(a0,3),b=round(t,3),whisper=int(i>=NL)); t+=GAP[i]
for a,b in zip(WD,WD[1:]):
    if a["l"]==b["l"] and b["t"]<a["t"]+.05: b["t"]=round(a["t"]+.06,3)
D=LS[18]["b"]+.55; F=round(D*24); json.dump(dict(dur=F/24,frames=F/24*30,lines=LS,words=WD),open(os.environ.get("OUTT","../src/timing20.json"),"w")); out=out[:int(F/24*SR)]; sf.write(os.environ.get("OUTW","p20.wav"),out/max(1,np.abs(out).max()/.95),SR); print("length",round(F/24,2),"s"); print(" | ".join(f"{i}:{LS[i]['a']:.2f}-{LS[i]['b']:.2f}" for i in ORDER))
