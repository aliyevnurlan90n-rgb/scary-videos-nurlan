import json,numpy as np,soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
v,sr=sf.read("voice/v2.wav"); L=json.load(open("src/timing.json"))["lines"]
seg=lambda i,j: v[int(L[i]["a"]*sr):int((L[j]["b"]+.05)*sr)]
n=lambda x:x/np.sqrt((x**2).mean())*.09
k=[i for i,l in enumerate(L) if l["text"].startswith("But through")][0]
A=[n(seg(0,1)),n(seg(k,k+1))]; B=[n(sf.read(f"ttslab/s{i}.wav")[0]) for i in (0,1)]
def f0(x):
    o=[]
    for i in range(0,len(x)-1200,480):
        w=x[i:i+1200]; w=w-w.mean()
        if w.std()<.03: continue
        c=np.correlate(w,w,"full")[1199:]; q=c[80:340]; p=q.argmax()+80
        if c[p]>.45*c[0]: o.append(sr/p)
    s=12*np.log2(np.array(o)/np.median(o)); return round(float(np.median(o))),round(float(np.percentile(s,90)-np.percentile(s,10)),1)
m=WhisperModel("base.en",compute_type="int8")
for nm,X in (("1 current",A),("2 expressive",B)):
    for x in X: print(nm,round(len(x)/sr,1),"s pitch Hz, range st",f0(x),"|"," ".join(q.text for q in m.transcribe(resample_poly(x,2,3).astype("float32"))[0]))
g=np.zeros(int(sr*.7)); G=np.zeros(int(sr*1.4)); y=np.concatenate([A[0],g,A[1],G,B[0],g,B[1]]); sf.write("voice_compare.wav",y/np.abs(y).max()*.9,sr); print("voice 2 starts at",round((len(A[0])+len(A[1])+len(g)+len(G))/sr,1))
