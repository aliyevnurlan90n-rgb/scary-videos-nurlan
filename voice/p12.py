# Horror version: new hook + calmer story. TEMPORARY narrator, same whispers. Writes voice/p12.wav, src/timing12.json, src/env12.json
import json,os,re,difflib; os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro; from faster_whisper import WhisperModel
# text, speed, pause after, whisper (index of the old line), longest pause inside
L=[("Something broke into your house last night.",.98,.34,None,.2),
("You had two choices. Hide under your bed... or run to your brother's room.",1.04,.34,None,.26),
("If you chose the bed... you made a terrible mistake.",.98,.42,None,.36),
("Because something was already hiding there.",.92,.75,None,.2),
("Then a phone lights up beside you.",1.02,.3,None,.2),
("It's your brother's phone. And a hand is still typing.",1.0,.42,None,.36),
("It was never your brother texting you.",.92,.5,None,.2),
("Now, you can't run.",1,1.15,4,.2),
("Let's go back.",.98,.5,None,.2),
("If you ran to your brother's room... his bed is empty.",1.04,.42,None,.3),
("Then the closet opens, just a crack. And your brother whispers:",1.02,.2,None,.42),
("Get in. Don't make a sound.",1,.36,8,.2),
("You take one step. Then your phone buzzes.",1.02,.3,None,.4),
("Someone is at the front door.",.98,.34,None,.2),
("It's your brother. Barefoot. Begging you to let him in.",1.02,.34,None,.3),
("Two brothers. But only one of them is human.",.98,.55,None,.34),
("So you ask them both: what's our dog's name?",1.06,.24,None,.24),
("They both answer.",1.0,.95,None,.2),
("Same word. Same voice. Same second.",.96,.34,None,.3),
("Then they both scream:",1.04,1.12,None,.2),
("And the lights start going out, one by one.",.98,.4,None,.34),
("You have ten seconds.",.96,.36,None,.2),
("Look closer. Something is wrong with one of them.",1.02,.3,None,.3),
("Do you hide in the closet? Or open the front door?",1.06,.24,None,.28),
("A, or B? Only one of them is your brother.",1.04,.75,None,.26)]
SR=24000; k=Kokoro("../models/kokoro-v1.0.onnx","../models/voices-v1.0.bin"); OT=json.load(open("../src/timing6.json")); old,osr=sf.read("p6.wav"); assert osr==SR
def tight(x,keep):
    e=np.sqrt(np.convolve(x**2,np.ones(480)/480,"same")); q=e<.008; out=[]; i=0
    while i<len(x):
        j=i
        while j<len(x) and q[j]==q[i]: j+=1
        n=int(keep*SR); seg=x[i:j]
        if q[i] and j-i>n and i>0 and j<len(x): h=n//2; seg=np.concatenate([seg[:h],seg[-h:]])
        out.append(seg); i=j
    return np.concatenate(out)
def one(l):
    if l[3] is not None: o=OT["lines"][l[3]]; return old[int(o["a"]*SR):int(o["b"]*SR)]
    x,_=k.create(l[0],voice="am_michael",speed=l[1],lang="en-us"); i=np.where(np.abs(x)>.012)[0]; x=tight(x[max(0,i[0]-480):i[-1]+1400],l[4]); return x*np.minimum(1,np.arange(len(x))[::-1]/700)
with ThreadPoolExecutor(3) as ex: xs=list(ex.map(one,L))
rm=lambda z:np.sqrt((z[np.abs(z)>.01]**2).mean()); ref=rm(np.concatenate([old[int(q["a"]*SR):int(q["b"]*SR)] for q in OT["lines"] if not q["whisper"]])); new=rm(np.concatenate([x for x,l in zip(xs,L) if l[3] is None]))
t=.1; buf=[np.zeros(int(t*SR))]; lines=[]
for l,x in zip(L,xs):
    if l[3] is not None: x=x*new/ref
    p=np.zeros(int(l[2]*SR)); lines.append(dict(text=l[0],a=round(t,3),b=round(t+len(x)/SR,3),whisper=int(l[3] is not None))); buf+=[x,p]; t+=(len(x)+len(p))/SR
z=np.concatenate(buf); F=round(len(z)/SR*30); z=np.pad(z,(0,max(0,int(F/30*SR)-len(z)))); sf.write("p12.wav",z/np.abs(z).max()*.9,SR)
m=WhisperModel("base.en",compute_type="int8"); W=[(q.start,q.end,q.word) for s in m.transcribe(resample_poly(z,2,3).astype("float32"),word_timestamps=True,condition_on_previous_text=False)[0] for q in s.words]
nz=lambda s: re.sub(r"[^a-z0-9]","",s.lower()); toks=[(w,i) for i,l in enumerate(lines) for w in l["text"].split()]; st=[None]*len(toks); e=np.sqrt(np.convolve(z**2,np.ones(360)/360,"same"))
for a,b,n in difflib.SequenceMatcher(None,[nz(w) for w,_ in toks],[nz(w[2]) for w in W],autojunk=False).get_matching_blocks():
    for j in range(n):
        l=lines[toks[a+j][1]]; s=W[b+j][0]
        if l["a"]-.35<s<l["b"]:
            s=max(s,l["a"]); i=int(s*SR); lim=int(min(l["b"],s+.5)*SR) # skip silence before the word
            while i<lim and e[i]<.006: i+=60
            st[a+j]=i/SR if i<lim else s
print("unmatched",[toks[i][0] for i,s in enumerate(st) if s is None])
wt={}; 
for oi,ni in ((4,7),(8,11)): wt[ni]=[q["t"]-OT["lines"][oi]["a"]+lines[ni]["a"] for q in OT["words"] if q["l"]==oi]
k0=0
for i in range(len(toks)):
    li=toks[i][1]; first=i==0 or toks[i-1][1]!=li; k0=0 if first else k0+1
    if li in wt: st[i]=wt[li][k0]
    elif first: st[i]=lines[li]["a"]
for i in range(len(st)):
    if st[i] is None:
        j=next((q for q in range(i,len(st)) if st[q] is not None),None); en=st[j] if j and toks[j][1]==toks[i][1] else lines[toks[i][1]]["b"]; st[i]=st[i-1]+(en-st[i-1])/((j or i+1)-i+1)
json.dump(dict(dur=F/30,frames=F,lines=lines,words=[dict(w=w,t=round(float(s),3),l=i) for (w,i),s in zip(toks,st)]),open("../src/timing12.json","w"),indent=0)
o=json.load(open("../src/env10.json")); json.dump(dict(a=lines[11]["a"],w=o["w"]),open("../src/env12.json","w"))
print("DUR",F/30,F)
for i,l in enumerate(lines): print(i,l["a"],l["b"]," ".join(f"{s:.2f}:{w}" for (w,q),s in zip(toks,st) if q==i))
