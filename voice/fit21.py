# lay a new recording exactly onto the finished pictures: every sentence starts where it did, gently stretched to the same length
import json,os,subprocess,sys; os.chdir("/home/user/scary-videos-nurlan/voice"); import numpy as np,soundfile as sf; from concurrent.futures import ThreadPoolExecutor
F=json.load(open("../src/timing20_fixed.json")); N=json.load(open("tmp21.json")); y,SR=sf.read("tmp21.wav"); FL,NL=F["lines"],N["lines"]; order=sorted(range(21),key=lambda i:FL[i]["a"]); nxt={a:FL[b]["a"] for a,b in zip(order,order[1:])}; nxt[order[-1]]=F["dur"]
def one(i):
    a,b=NL[i]["a"],NL[i]["b"]; d=b-a; want=FL[i]["b"]-FL[i]["a"]; room=nxt[i]-FL[i]["a"]-.06; q=1. if i>18 or i in(1,14) else min(max(d/want,.90),1.12); q=max(q,d/room) if i not in(1,14) else q
    z=y[int(max(0,a-.018)*SR):int((b+.04)*SR)].copy(); m=int(.02*SR); z[-m:]*=np.linspace(1,0,m)
    if abs(q-1)>.01: p,o=f"/tmp/f21_{i}.wav",f"/tmp/f21_{i}o.wav"; sf.write(p,z,SR); subprocess.run(["ffmpeg","-v","error","-y","-i",p,"-af",f"rubberband=tempo={q}:formant=preserved:transients=smooth","-ar",str(SR),o],check=True); z,_=sf.read(o)
    return i,q,d/q,z
out=np.zeros(int(F["dur"]*SR)+SR); L=[None]*21; T={}
with ThreadPoolExecutor(2) as ex:
    for i,q,d,z in ex.map(one,range(21)): s=max(0,int((FL[i]["a"]-.018/q)*SR)); out[s:s+len(z)]+=z; T[i]=q; L[i]=dict(FL[i],b=round(FL[i]["a"]+d,3))
W=[dict(w,t=round(FL[w["l"]]["a"]+(w["t"]-NL[w["l"]]["a"])/T[w["l"]],3)) for w in N["words"]]
json.dump(dict(dur=F["dur"],frames=F["frames"],lines=L,words=W),open("../src/timing21.json","w")); sf.write("p21.wav",out[:int(F["dur"]*SR)],SR)
print("speed change per sentence:",{i:round(q,2) for i,q in T.items() if abs(q-1)>.01}); FW={}; [FW.setdefault(w["l"],[]).append(w["t"]) for w in F["words"]]; NW={}; [NW.setdefault(w["l"],[]).append(w["t"]) for w in W]
print("biggest word shift against the pictures:",sorted(((round(max(abs(p-r) for p,r in zip(FW[l],NW[l])),2),l) for l in FW),reverse=True)[:6])
