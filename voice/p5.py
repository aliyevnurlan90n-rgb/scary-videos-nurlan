# Part 2 voice: temporary narrator + the same whispered texter as part 1. Writes voice/p2.wav and src/timing5.json
import json,os,re,difflib; os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import resample_poly,stft,istft
from kokoro_onnx import Kokoro; from faster_whisper import WhisperModel
L=[("If you picked A, you're under the bed. And you're not alone.",1.16,.18,0),
("Then something lights up, right beside you.",1.1,.2,0),
("It's your brother's phone.",1.06,.16,0),
("And a hand is still typing on it.",1.04,.26,0),
("Now, you can't run.",.9,.95,1),
("But if you picked B, you live. For now.",1.12,.2,0),
("You run to your brother's room.",1.12,.24,0),
("But his bed is empty.",1.0,.34,0),
("The closet opens, just a crack. And your brother whispers:",1.18,.14,0),
("Get in. Don't make a sound.",.94,.24,1),
("Then your phone buzzes. Someone is at the front door.",1.18,.14,0),
("It's your brother. Barefoot. Begging you to let him in.",1.12,.24,0),
("One of them isn't human.",.98,.46,0),
("So you ask them both: what's our dog's name?",1.12,.2,0),
("They both answer.",1.08,.95,0),
("Same word. Same voice. Same second.",1.0,.26,0),
("But look closer. Something is wrong with one of them.",1.06,.46,0),
("Option A: hide in the closet.",1.16,.12,0),
("Option B: open the front door.",1.16,.14,0),
("Comment: A, or B. Only one of them is your brother.",1.1,.5,0)]
SR=24000; k=Kokoro("../models/kokoro-v1.0.onnx","../models/voices-v1.0.bin")
def tight(x,keep=.17): # shorten dead air inside a line
    e=np.sqrt(np.convolve(x**2,np.ones(480)/480,"same")); q=e<.008; out=[]; i=0
    while i<len(x):
        j=i
        while j<len(x) and q[j]==q[i]: j+=1
        n=int(keep*SR); seg=x[i:j]
        if q[i] and j-i>n and i>0 and j<len(x): h=n//2; seg=np.concatenate([seg[:h],seg[-h:]])
        out.append(seg); i=j
    return np.concatenate(out)
def one(l):
    if not l[0]: return np.zeros(0)
    x,_=k.create(l[0],voice="am_michael",speed=l[1],lang="en-us"); i=np.where(np.abs(x)>.012)[0]; x=x[max(0,i[0]-480):i[-1]+1400]
    if not l[3]: x=tight(x)
    return x*np.minimum(1,np.arange(len(x))[::-1]/700)
def texter(x):
    low=resample_poly(x,100,86); f,t,Z=stft(low,SR,nperseg=512,noverlap=384); r=np.random.default_rng(3)
    W=np.abs(Z)*np.exp(2j*np.pi*r.random(Z.shape))*(f[:,None]/1500+.25).clip(.25,2.2); w=istft(W,SR,nperseg=512,noverlap=384)[1][:len(low)]; w=np.pad(w,(0,len(low)-len(w)))
    return .62*low+.75*w*np.std(low)/np.std(w)
with ThreadPoolExecutor(2) as ex: xs=list(ex.map(one,L))
t=.06; dry=[np.zeros(int(t*SR))]; wet=[np.zeros(int(t*SR))]; lines=[]
for l,x in zip(L,xs):
    if not l[0]: lines.append(dict(text="",a=round(t,3),b=round(t,3),whisper=0)); continue
    y=texter(x) if l[3] else x; d=resample_poly(x,100,86) if l[3] else x; p=np.zeros(int(l[2]*SR))
    lines.append(dict(text=l[0],a=round(t,3),b=round(t+len(y)/SR,3),whisper=l[3])); dry+=[d,p]; wet+=[y,p]; t+=(len(y)+len(p))/SR
dry=np.concatenate(dry); wet=np.concatenate(wet); DUR=round(len(wet)/SR*30)/30
sf.write("p5.wav",wet/np.abs(wet).max()*.9,SR)
m=WhisperModel("base.en",compute_type="int8"); W=[(q.start,q.end,q.word) for s in m.transcribe(resample_poly(dry,2,3).astype("float32"),word_timestamps=True)[0] for q in s.words]
nz=lambda s: re.sub(r"[^a-z0-9]","",s.lower()); toks=[(w,i) for i,l in enumerate(lines) for w in l["text"].split()]
st=[None]*len(toks)
for a,b,n in difflib.SequenceMatcher(None,[nz(w) for w,_ in toks],[nz(w[2]) for w in W],autojunk=False).get_matching_blocks():
    for j in range(n):
        l=lines[toks[a+j][1]]; s=W[b+j][0]
        if l["a"]-.35<s<l["b"]: st[a+j]=max(s,l["a"])
print("unmatched",[toks[i][0] for i,s in enumerate(st) if s is None])
for i,(w,li) in enumerate(toks):
    if i==0 or toks[i-1][1]!=li: st[i]=lines[li]["a"]
for i in range(len(st)):
    if st[i] is None:
        j=next((q for q in range(i,len(st)) if st[q] is not None),None); e=st[j] if j and toks[j][1]==toks[i][1] else lines[toks[i][1]]["b"]; st[i]=st[i-1]+(e-st[i-1])/((j or i+1)-i+1)
json.dump(dict(dur=DUR,frames=round(DUR*30),lines=lines,words=[dict(w=w,t=round(s,3),l=i) for (w,i),s in zip(toks,st)]),open("../src/timing5.json","w"),indent=0)
print("DUR",DUR)
for i,l in enumerate(lines): print(i,l["a"],l["b"]," ".join(f"{s:.2f}:{w}" for (w,q),s in zip(toks,st) if q==i))

# the two brothers: one take, so both really are the same voice in the same second
if not os.path.exists("biscuit.wav"):
    x,_=k.create("Biscuit!",voice="am_puck",speed=1.0,lang="en-us"); i=np.where(np.abs(x)>.012)[0]; x=x[max(0,i[0]-240):i[-1]+1200]; x=resample_poly(x,100,128); sf.write("biscuit.wav",x/np.abs(x).max()*.9,SR)
print("biscuit",len(sf.read("biscuit.wav")[0])/SR)
