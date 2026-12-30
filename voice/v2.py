# v2 narration: tighter; the text messages are spoken by a low whispered copy of the SAME voice (it is "you" texting)
import json,os,re,difflib; os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import resample_poly,stft,istft,butter,sosfilt
from kokoro_onnx import Kokoro; from faster_whisper import WhisperModel
# text, speed, pause after, texter?, old story-clock a, b  (the picture runs on the old clock, warped to the new timing)
L=[("Your doorbell camera just caught someone walking into your house.",1.1,.14,0,.12,3.636),
("It's you.",.86,.42,0,3.856,4.721),
("But you've been in bed for two hours.",1.07,.22,0,5.321,7.243),
("You replay the clip. Same jacket. Same face.",1.1,.12,0,7.593,10.555),
("It unlocks the door with your key.",1.07,.16,0,10.735,12.591),
("Then it looks up at the camera, and smiles.",.95,.42,0,12.811,15.31),
("That was eleven minutes ago.",.98,.32,0,15.81,17.549),
("Downstairs, a light clicks on.",1.0,.28,0,18.049,19.926),
("You text your brother in the next room: Is someone in the house?",1.2,.12,0,20.326,23.586),
("He answers instantly.",1.1,.12,0,23.836,24.98),
("Yes. Don't make a sound.",.92,.22,1,25.2,27.071),
("The stairs creak.",.95,1.2,0,27.421,28.581),
("Another text:",1.12,.08,0,29.931,30.33),
("It's outside your door. Hide under the bed. Now.",.98,.3,1,30.42,33.408),
("But through the wall, you can hear your brother snoring.",1.05,.55,0,33.808,36.637),
("So who is texting you?",.88,.45,0,37.137,38.663),
("The door handle starts to turn.",1.03,.5,0,39.213,41.088),
("Option A: hide under the bed.",1.08,.14,0,41.388,43.283),
("Option B: open the door, and run.",1.08,.18,0,43.483,45.755),
("Comment: A, or B. Only one of them keeps you alive.",1.06,.95,0,46.035,49.38)]
SR=24000; k=Kokoro("../models/kokoro-v1.0.onnx","../models/voices-v1.0.bin")
def one(l):
    x,_=k.create(l[0],voice="am_michael",speed=l[1],lang="en-us"); i=np.where(np.abs(x)>.012)[0]; x=x[max(0,i[0]-480):i[-1]+1400]
    return x*np.minimum(1,np.arange(len(x))[::-1]/700)
def texter(x):
    low=resample_poly(x,100,86)[:]                                  # ~2.6 semitones lower and slower
    f,t,Z=stft(low,SR,nperseg=512,noverlap=384); r=np.random.default_rng(3)
    W=np.abs(Z)*np.exp(2j*np.pi*r.random(Z.shape))*(f[:,None]/1500+.25).clip(.25,2.2); w=istft(W,SR,nperseg=512,noverlap=384)[1][:len(low)]; w=np.pad(w,(0,len(low)-len(w)))
    return .62*low+.75*w*np.std(low)/np.std(w)
with ThreadPoolExecutor(2) as ex: xs=list(ex.map(one,L))
t=.06; dry=[np.zeros(int(t*SR))]; wet=[np.zeros(int(t*SR))]; lines=[]; anc=[[0,0]]
for l,x in zip(L,xs):
    y=texter(x) if l[3] else x; d=resample_poly(x,100,86) if l[3] else x
    a=t; b=t+len(y)/SR; lines.append(dict(text=l[0],a=round(a,3),b=round(b,3),whisper=l[3])); anc+=[[round(a,3),l[4]],[round(b,3),l[5]]]
    p=np.zeros(int(l[2]*SR)); dry+=[d,p]; wet+=[y,p]; t=b+len(p)/SR
dry=np.concatenate(dry); wet=np.concatenate(wet); DUR=round(len(wet)/SR*30)/30; anc.append([DUR,50.48])
sf.write("v2.wav",wet/np.abs(wet).max()*.9,SR)
m=WhisperModel("base.en",compute_type="int8"); W=[(q.start,q.end,q.word) for s in m.transcribe(resample_poly(dry,2,3).astype("float32"),word_timestamps=True)[0] for q in s.words]
nz=lambda s: re.sub(r"[^a-z0-9]","",s.lower().replace("11","eleven").replace("two","2"))
toks=[(w,i) for i,l in enumerate(lines) for w in l["text"].split()]; sm=difflib.SequenceMatcher(None,[nz(w) for w,_ in toks],[nz(w[2]) for w in W],autojunk=False)
st=[None]*len(toks)
for a,b,n in sm.get_matching_blocks():
    for j in range(n):
        l=lines[toks[a+j][1]]; s=W[b+j][0]
        if l["a"]-.35<s<l["b"]: st[a+j]=max(s,l["a"])
print("unmatched",[toks[i][0] for i,s in enumerate(st) if s is None])
for i,(w,li) in enumerate(toks):                                    # line starts are exact; interpolate the rest
    if i==0 or toks[i-1][1]!=li: st[i]=lines[li]["a"]
for i in range(len(st)):
    if st[i] is None:
        j=next((q for q in range(i,len(st)) if st[q] is not None),None); e=st[j] if j and toks[j][1]==toks[i][1] else lines[toks[i][1]]["b"]; st[i]=st[i-1]+(e-st[i-1])/((j or i+1)-i+1)
words=[dict(w=w,t=round(st[i],3),l=li) for i,(w,li) in enumerate(toks)]
json.dump(dict(dur=DUR,frames=round(DUR*30),lines=lines,words=words,anchors=anc),open("../src/timing.json","w"),indent=0)
print("DUR",DUR); print(" ".join(f"{w['t']:.2f}:{w['w']}" for w in words))
