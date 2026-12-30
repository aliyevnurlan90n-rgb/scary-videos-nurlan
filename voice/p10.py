# Part 2 final voice: the user's ElevenLabs narrator (narr2.wav) + the whispers already used in p6.wav. Writes voice/p10.wav, src/timing10.json, src/env10.json
import json,os,subprocess,sys,numpy as np,soundfile as sf; from scipy.signal import resample_poly
os.chdir(os.path.dirname(os.path.abspath(__file__))); SR=48000; Q=float(sys.argv[1]) if len(sys.argv)>1 else 1.09
OT=json.load(open("../src/timing6.json")); old,osr=sf.read("p6.wav"); old=resample_poly(old,SR//osr,1)
x,_=sf.read("narr2.wav"); w=lambda s:np.ones(int(s*SR))/int(s*SR)
# 1) even out the level: slow rider that lifts quiet phrases most of the way, never touches silence
from scipy.signal import fftconvolve
p=x**2; act=(fftconvolve(p,w(.02),"same")>1e-5).astype(float); m=fftconvolve(p*act,w(.45),"same").clip(1e-12)/fftconvolve(act,w(.45),"same").clip(1e-3); lev=10*np.log10(m); tgt=-21.
g=np.clip((tgt-lev)*.72,-4,10); g=np.where(lev<-50,0,g); g=fftconvolve(g,w(.12),"same"); y=x*10**(g/20)
pk=np.abs(y); y=np.where(pk>.5,np.sign(y)*(.5+.4*np.tanh((pk-.5)/.4)),y); sf.write("narr2_lev.wav",y,SR)
# 2) a touch faster, same pitch
subprocess.run(["ffmpeg","-v","error","-y","-i","narr2_lev.wav","-af",f"rubberband=tempo={Q}:formant=preserved:transients=smooth","-ar",str(SR),"narr2_fast.wav"],check=True); y,_=sf.read("narr2_fast.wav"); Q0=1.17; subprocess.run(["ffmpeg","-v","error","-y","-t","4.1","-i","narr2_lev.wav","-af",f"rubberband=tempo={Q0}:formant=preserved:transients=smooth","-ar",str(SR),"narr2_l0.wav"],check=True); y0,_=sf.read("narr2_l0.wav"); e0=np.sqrt(fftconvolve(y0**2,w(.012),"same").clip(0))
# 3) lines in the ORIGINAL recording's seconds: from, to, longest pause inside, pause after, word starts
N=[(.10,3.95,.07,.12,[.12,.24,.40,.80,1.41,1.68,1.80,2.03,2.78,2.92,3.10,3.31]),
(4.37,6.17,.1,.14,[4.38,4.56,4.92,5.23,5.55,5.88]),
(6.52,7.74,.1,.1,[6.55,6.72,6.86,7.25]),
(8.06,9.82,.1,.2,[8.08,8.18,8.33,8.60,8.82,9.12]),None,
(10.26,13.06,.12,.16,[10.28,10.38,10.50,10.67,10.98,11.65,11.80,12.04,12.24,12.38,12.78]),
(13.29,14.64,.1,.18,[13.32,13.42,13.65,13.84,14.12]),
(14.92,17.68,.14,.1,[14.94,15.07,15.23,15.55,16.40,16.54,16.70,17.0]),None,
(17.97,19.28,.1,.14,[17.99,18.13,18.27,18.70]),
(19.61,21.58,.16,.14,[19.63,19.76,19.96,20.67,20.78,20.90,21.19]),
(21.81,24.0,.16,.16,[21.83,22.70,22.98,23.24,23.36,23.52,23.66]),
(24.41,26.13,.12,.4,[24.43,24.60,24.76,24.94,25.54]),
(26.50,28.98,.16,.16,[26.52,26.66,26.80,27.02,27.29,27.98,28.24,28.38,28.70]),
(29.39,30.36,.1,.95,[29.41,29.59,29.80]),
(30.54,33.6,.16,.18,[30.56,30.86,31.52,31.80,32.55,32.88]),
(33.86,35.36,.1,1.12,[33.88,34.04,34.28,34.48]),
(35.67,38.5,.2,.3,[35.69,35.88,36.83,37.10,37.36,37.68,37.92,38.10,38.27]),
(39.0,41.03,.14,.1,[39.02,39.46,40.10,40.33,40.50,40.62]),
(41.48,43.56,.14,.12,[41.50,41.92,42.51,42.68,42.86,43.10]),
(43.92,47.28,.16,.62,[43.94,44.38,44.77,44.98,45.64,45.86,46.18,46.36,46.50,46.66,46.85])]
e=np.sqrt(fftconvolve(y**2,w(.012),"same").clip(0)); sp=np.concatenate([y[int(n[0]/Q*SR):int(n[1]/Q*SR)] for n in N if n]); rms=lambda z:np.sqrt((z[np.abs(z)>.01]**2).mean())
onar=rms(np.concatenate([old[int(l["a"]*SR):int(l["b"]*SR)] for l in OT["lines"] if not l["whisper"]])); k=rms(sp)/onar
t=.04; buf=[np.zeros(int(t*SR))]; lines=[]; words=[]
for i,n in enumerate(N):
    o=OT["lines"][i]; toks=o["text"].split()
    if n is None:
        z=old[int(o["a"]*SR):int(o["b"]*SR)]*k; st=[q["t"]-o["a"]+t for q in OT["words"] if q["l"]==i]; pause=1.02 if i==4 else .16
    else:
        a,b,cap,pause,ws=n; assert len(ws)==len(toks),(i,len(ws),toks); q_=Q0 if i==0 else Q; Y,E_=(y0,e0) if i==0 else (y,e); i0=int(a/q_*SR); s=Y[i0:int(b/q_*SR)].copy(); q=E_[i0:i0+len(s)]<.0035; keep=np.ones(len(s),bool); j=0
        while j<len(s):
            if q[j]:
                h=j
                while h<len(s) and q[h]: h+=1
                ex=(h-j)/SR-cap
                if ex>0 and j>0 and h<len(s): c=j+int((h-j)*.55-ex*SR*.55); keep[c:c+int(ex*SR)]=False
                j=h
            else: j+=1
        cum=np.cumsum(keep); z=s[keep]; z[:240]*=np.linspace(0,1,240); z[-960:]*=np.linspace(1,0,960); st=[t+cum[min(len(s)-1,max(0,int(v/q_*SR)-i0))]/SR for v in ws]
        # crossfade-free joins are inside silence, so nothing to smooth
    st[0]=t; end=t+len(z)/SR; lines.append(dict(text=o["text"],a=round(t,3),b=round(end,3),whisper=int(n is None))); words+=[dict(w=v,t=round(float(u),3),l=i) for v,u in zip(toks,st)]; buf+=[z,np.zeros(int(pause*SR))]; t=end+int(pause*SR)/SR
z=np.concatenate(buf); F=round(len(z)/SR*30); z=np.pad(z,(0,max(0,int(F/30*SR)-len(z)))); sf.write("p10.wav",z/np.abs(z).max()*.9,SR)
json.dump(dict(dur=F/30,frames=F,lines=lines,words=words),open("../src/timing10.json","w"),indent=0); print("DUR",F/30,F)
for i,l in enumerate(lines): print(i,l["a"],l["b"],"old",round(OT["lines"][i]["b"]-OT["lines"][i]["a"],2),"new",round(l["b"]-l["a"],2)," ".join(f"{v['t']:.2f}:{v['w']}" for v in words if v["l"]==i))
def env(x,sr):
    n=sr//30; q=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]); q=np.convolve(q,[.25,.5,.25],'same')/q.max(); l=np.where(q>.5,2,np.where(q>.17,1,0)); return [int(v) for v in np.repeat(l[::2],2)[:len(l)]]
l=lines[8]; json.dump(dict(a=l["a"],w=env(z[int(l["a"]*SR):int(l["b"]*SR)],SR)),open("../src/env10.json","w"))
for a,b in [(q["a"],q["b"]) for q in lines]: v=z[int(a*SR):int(b*SR)]; print(round(20*np.log10(rms(v)),1),end=" ")
