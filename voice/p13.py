# Horror final voice: the user's ElevenLabs narrator (narr3.wav) + the same whispers. Writes voice/p13.wav, src/timing13.json, src/env13.json
import json,os,re,subprocess,sys,numpy as np,soundfile as sf; from scipy.signal import resample_poly,fftconvolve
os.chdir(os.path.dirname(os.path.abspath(__file__))); SR=48000; Q=float(sys.argv[1]) if len(sys.argv)>1 else 1.07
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
e=np.sqrt(fftconvolve(y**2,w(.012),"same").clip(0)); rms=lambda z:np.sqrt((z[np.abs(z)>.01]**2).mean()); onar=rms(np.concatenate([old[int(l["a"]*SR):int(l["b"]*SR)] for l in OT["lines"] if not l["whisper"]])); k=rms(np.concatenate([y[int(n[0]/Q*SR):int(n[1]/Q*SR)] for n in N if n[0] is not None]))/onar
t=.06; buf=[np.zeros(int(t*SR))]; lines=[]; words=[]
for i,n in enumerate(N):
    txt=T12["lines"][i]["text"]; tk=txt.split(); pause=n[-1]
    if n[0] is None: o=OT["lines"][OLDI[i]]; z=old[int(o["a"]*SR):int(o["b"]*SR)]*k; st=[q["t"]-o["a"]+t for q in OT["words"] if q["l"]==OLDI[i]]
    else:
        a,b,cap,_=n; ws=[v for v,(q,li) in zip(S,toks) if li==i]; i0=int(max(0,a-.02)/Q*SR); s=y[i0:int((b+.05)/Q*SR)].copy(); q=e[i0:i0+len(s)]<.0035; keep=np.ones(len(s),bool); j=0
        while j<len(s):
            if q[j]:
                h=j
                while h<len(s) and q[h]: h+=1
                ex=(h-j)/SR-cap
                if j==0 and h<len(s): keep[:max(0,h-480)]=False
                elif ex>0 and h<len(s): c=j+int((h-j)*.5-ex*SR*.5); keep[c:c+int(ex*SR)]=False
                j=h
            else: j+=1
        cum=np.cumsum(keep); z=s[keep]; z[:240]*=np.linspace(0,1,240); z[-960:]*=np.linspace(1,0,960); st=[t+cum[min(len(s)-1,max(0,int(v/Q*SR)-i0))]/SR for v in ws]
    st[0]=t; end=t+len(z)/SR; lines.append(dict(text=txt,a=round(t,3),b=round(end,3),whisper=int(n[0] is None))); words+=[dict(w=v,t=round(float(u),3),l=i) for v,u in zip(tk,st)]; buf+=[z,np.zeros(int(pause*SR))]; t=end+int(pause*SR)/SR
z=np.concatenate(buf); F=round(len(z)/SR*30); z=np.pad(z,(0,max(0,int(F/30*SR)-len(z)))); sf.write("p13.wav",z/np.abs(z).max()*.9,SR)
json.dump(dict(dur=F/30,frames=F,lines=lines,words=words),open("../src/timing13.json","w"),indent=0); o=json.load(open("../src/env12.json")); json.dump(dict(a=lines[11]["a"],w=o["w"]),open("../src/env13.json","w"))
print("DUR",F/30,F)
for i,l in enumerate(lines): v=z[int(l["a"]*SR):int(l["b"]*SR)]; print(i,l["a"],l["b"],round(20*np.log10(rms(v)),1),"dB"," ".join(f"{q['t']:.2f}:{q['w']}" for q in words if q["l"]==i))
q=[q["t"] for q in words if q["l"]==21][2]; print("countdown seconds from 'ten' to zero",round(lines[24]["b"]+.28-q,2))
