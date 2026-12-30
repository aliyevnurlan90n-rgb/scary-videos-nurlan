# Horror final voice: the user's ElevenLabs narrator (narr3.wav) + the same whispers. Writes voice/p13.wav, src/timing13.json, src/env13.json
import json,os,re,subprocess,sys,numpy as np,soundfile as sf; from scipy.signal import resample_poly,fftconvolve
os.chdir(os.path.dirname(os.path.abspath(__file__))); SR=48000; Q=float(sys.argv[1]) if len(sys.argv)>1 else 1.16
subprocess.run(["ffmpeg","-v","error","-y","-i","narr3.mp3","-ac","1","-ar",str(SR),"narr3_48.wav"],check=True); x,_=sf.read("narr3_48.wav")
OT=json.load(open("../src/timing6.json")); old,osr=sf.read("p6.wav"); old=resample_poly(old,SR//osr,1); T12=json.load(open("../src/timing12.json")); w=lambda s:np.ones(int(s*SR))/int(s*SR)
# even level: lift quiet phrases, never silence
p=x**2; act=(fftconvolve(p,w(.02),"same")>1e-5).astype(float); m=fftconvolve(p*act,w(.45),"same").clip(1e-12)/fftconvolve(act,w(.45),"same").clip(1e-3); lev=10*np.log10(m); tgt=-21.
g=np.clip((tgt-lev)*.7,-4,11); g=np.where(lev<-52,0,g); g=fftconvolve(g,w(.12),"same"); y=x*10**(g/20); pk=np.abs(y); y=np.where(pk>.5,np.sign(y)*(.5+.4*np.tanh((pk-.5)/.4)),y); sf.write("narr3_lev.wav",y,SR)
subprocess.run(["ffmpeg","-v","error","-y","-i","narr3_lev.wav","-af",f"rubberband=tempo={Q}:formant=preserved:transients=smooth","-ar",str(SR),"narr3_fast.wav"],check=True); y,_=sf.read("narr3_fast.wav")
# line spans in the recording's own seconds; longest pause inside; pause after
N=[(0,2.16,.12,.3),(2.63,7.08,.26,.32),(7.71,10.79,.36,.42),(11.16,13.44,.2,.75),(13.98,15.88,.2,.3),(16.40,19.38,.36,.4),(19.78,21.57,.2,.5),(None,1.15),(22.10,22.83,.2,.5),(23.36,26.43,.32,.4),(26.86,30.66,.4,.2),(None,.36),(31.06,33.84,.4,.3),(34.19,35.52,.2,.34),(36.02,39.16,.32,.34),(39.65,42.28,.36,.5),(42.71,45.18,.26,.24),(45.61,46.49,.2,.95),(46.84,49.92,.3,.3),(50.15,51.60,.2,1.12),(51.92,54.32,.3,.36),(54.68,55.90,.2,.34),(56.27,58.84,.3,.3),(59.31,62.01,.28,.26),(62.44,65.72,.3,.75)]
OLDI={7:4,11:8}
from faster_whisper import WhisperModel
xs=resample_poly(x,1,3).astype("float32"); W=[]
for sz in ("base.en","small.en"): W.append([(q.start,re.sub(r"[^a-z0-9]","",q.word.lower())) for s in WhisperModel(sz,compute_type="int8").transcribe(xs,word_timestamps=True,condition_on_previous_text=False)[0] for q in s.words])
er=np.sqrt(fftconvolve(x**2,w(.02),"same").clip(0)); quiet=er<.0035; sil=[]; i=0
d=np.diff(np.concatenate([[0],quiet.astype(int),[0]])); sil=[(a/SR,b/SR) for a,b in zip(np.where(d==1)[0],np.where(d==-1)[0]) if b-a>.09*SR]
import difflib
nz=lambda s:re.sub(r"[^a-z0-9]","",s.lower()); toks=[(v,i) for i,l in enumerate(T12["lines"]) if not l["whisper"] for v in l["text"].split()]; est=[[] for _ in toks]
for WW in W:
    for a,b,n in difflib.SequenceMatcher(None,[nz(v) for v,_ in toks],[q[1] for q in WW],autojunk=False).get_matching_blocks():
        for j in range(n): est[a+j].append(WW[b+j][0])
S=[]; 
for (v,li),q in zip(toks,est):
    a,b=N[li][:2]; q=[z for z in q if a-.4<z<b+.1]; S.append(np.mean(q) if q else None)
for i in range(len(S)):
    li=toks[i][1]
    if i==0 or toks[i-1][1]!=li: S[i]=N[li][0]; continue
    if S[i] is None:
        j=next((k for k in range(i,len(S)) if S[k] is not None and toks[k][1]==li),None); en=S[j] if j else N[li][1]; S[i]=S[i-1]+(en-S[i-1])/((j or i+1)-i+1); print("guessed",toks[i][0],round(S[i],2))
    for a,b in sil: # words begin where the sound begins
        if a-.02<S[i]<b or (a<S[i]<b+.0) or (b-.16<S[i]<b): S[i]=b
    # a phrase that starts right after a pause belongs to the end of that pause
    for a,b in sil:
        if b-a>.2 and S[i-1]<a and b-.02<S[i]<b+.12 and re.search(r"[.,:?]$",toks[i-1][0]): S[i]=b
    S[i]=max(S[i],S[i-1]+.04)
# after a comma or full stop the next word starts where the longest pause ends
for i in range(1,len(S)):
    li=toks[i][1]
    if toks[i-1][1]==li and re.search(r"[.,:?]$",toks[i-1][0]):
        nx=next((S[k] for k in range(i+1,len(S)) if toks[k][1]==li and S[k]>S[i]+.02),N[li][1]); c=[(b-a_,b) for a_,b in sil if a_>S[i-1]+.05 and b<max(nx,S[i]+.6)+.05 and b-a_>.12]
        if c:
            S[i]=max(c)[1]
            for k in range(i+1,len(S)):
                if toks[k][1]!=li: break
                S[k]=max(S[k],S[k-1]+.09)

# ---- 55 s cut: whole lines and half lines dropped. Dropped words keep a (virtual) time so every scene still finds its cue; x=1 hides them from the captions
e=np.sqrt(fftconvolve(y**2,w(.012),"same").clip(0)); rms=lambda z:np.sqrt((z[np.abs(z)>.01]**2).mean()); onar=rms(np.concatenate([old[int(l["a"]*SR):int(l["b"]*SR)] for l in OT["lines"] if not l["whisper"]])); k=rms(np.concatenate([y[int(n[0]/Q*SR):int(n[1]/Q*SR)] for n in N if n[0] is not None]))/onar
# line: (segments in recording seconds, cap inside, pause after). None = whisper, [] = dropped
P={25:([(39.65,42.28)],.2,.12),26:([(62.44,63.62)],.16,.16),0:([(0,2.16)],.1,.2),1:([],0,0),2:([(7.71,10.79)],.22,.26),3:([(11.16,13.44)],.14,1.15),4:([],0,0),5:([],0,0),6:([],0,0),7:(None,0,1.0),8:([(22.10,22.83)],.16,.4),9:([(23.36,26.43)],.18,.24),
10:([(26.86,28.15),(29.46,30.66)],.16,.1),11:(None,0,.22),12:([(32.53,33.84)],.18,.18),13:([(34.19,35.52)],.14,.2),14:([(36.02,39.16)],.18,.3),15:([],0,0),16:([(42.71,45.18)],.18,1.08),17:([],0,0),18:([(46.84,49.92)],.16,1.72),19:([],0,0),20:([],0,0),21:([],0,0),22:([(56.27,58.84)],.28,.2),23:([(59.31,62.01)],.2,.16),24:([(62.44,63.62)],.24,1.0)}
SRC={25:15,26:24}; ORDER=[25,26]+list(range(25))
GAP={10:.5}
def cut(a,b,cap,ws):
    i0=int(max(0,a-.02)/Q*SR); s=y[i0:int((b+.05)/Q*SR)].copy(); q=e[i0:i0+len(s)]<.0035; keep=np.ones(len(s),bool); j=0
    while j<len(s):
        if q[j]:
            h=j
            while h<len(s) and q[h]: h+=1
            ex=(h-j)/SR-cap
            if j==0 and h<len(s): keep[:max(0,h-480)]=False
            elif ex>0 and h<len(s): c=j+int((h-j)*.5-ex*SR*.5); keep[c:c+int(ex*SR)]=False
            j=h
        else: j+=1
    cum=np.cumsum(keep); z=s[keep]; z[:240]*=np.linspace(0,1,240); z[-960:]*=np.linspace(1,0,960); return z,[cum[min(len(s)-1,max(0,int(v/Q*SR)-i0))]/SR for v in ws]
t=.06; buf=[np.zeros(int(t*SR))]; lines=[]; words=[]
LN_={}
for i in ORDER:
    o_=SRC.get(i,i); txt=T12["lines"][o_]["text"]; tk=txt.split(); segs,cap,pause=P[i]; t0=t; st=[]; x_=[]
    if segs is None: o=OT["lines"][OLDI[i]]; z=old[int(o["a"]*SR):int(o["b"]*SR)]*k; st=[q["t"]-o["a"]+t for q in OT["words"] if q["l"]==OLDI[i]]; x_=[0]*len(tk); buf.append(z); t+=len(z)/SR
    elif segs:
        ws=[v for v,(q,li) in zip(S,toks) if li==o_]; end=None; parts=[]
        for si,(a,b) in enumerate(segs):
            idx=[j for j,v in enumerate(ws) if a-.03<=v<b]; z,rel=cut(a,b,cap,[ws[j] for j in idx]); parts.append((idx,rel,t)); buf.append(z); t+=len(z)/SR
            if si+1<len(segs): g_=int(GAP[i]*SR); buf.append(np.zeros(g_)); t+=g_/SR
        tm={j:tt+r for idx,rel,tt in parts for j,r in zip(idx,rel)}; first=min(tm); 
        for j in range(len(tk)):
            if j in tm: st.append(tm[j]); x_.append(0)
            else: nx=[tm[q] for q in sorted(tm) if q>j]; pv=[tm[q] for q in sorted(tm) if q<j]; st.append(None if (pv and nx) else (nx[0] if nx else t0+.05)); x_.append(1)
        if i==10: e1=parts[0][2]+(int((segs[0][1]-segs[0][0])/Q*SR))/SR; st=[(e1+.02 if v is None else v) for v in st]
        st[0]=t0 if not x_[0] else st[0]
    LN_[i]=(dict(text=txt,a=round(t0,3),b=round(t,3),whisper=int(segs is None),cut=int(segs==[]))); words+=[dict(w=v,t=round(float(u),3),l=i,x=q) for v,u,q in zip(tk,st,x_)] if segs!=[] else [dict(w=v,t=0,l=i,x=1) for v in tk]
    n=int(pause*SR); buf.append(np.zeros(n)); t+=n/SR
# virtual places for the dropped lines
def put(i,at,step=0):
    lines[i]["a"]=lines[i]["b"]=round(at,3)
    for j,q in enumerate([q for q in words if q["l"]==i]): q["t"]=round(at+j*step,3)
lines=[LN_[i] for i in range(27)]
for i_,j_ in ((1,2),(4,7),(5,7),(6,7),(15,16),(20,22),(21,22)): put(i_,lines[j_]["a"])
put(17,lines[16]["b"]+.2); put(19,lines[18]["b"]+.55)
z=np.concatenate(buf); F=round(len(z)/SR*30); z=np.pad(z,(0,max(0,int(F/30*SR)-len(z)))); sf.write("p16.wav",z/np.abs(z).max()*.9,SR)
json.dump(dict(dur=F/30,frames=F,lines=lines,words=words),open("../src/timing16.json","w"),indent=0); o=json.load(open("../src/env12.json")); json.dump(dict(a=lines[11]["a"],w=o["w"]),open("../src/env16.json","w"))
print("DUR",F/30,F)
for i,l in enumerate(lines): print(i,l["a"],l["b"],"CUT" if l["cut"] else ""," ".join(f"{q['t']:.2f}:{'~' if q['x'] else ''}{q['w']}" for q in words if q["l"]==i))
