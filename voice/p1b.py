# v4: ElevenLabs narrator (user's file) + the original whispered texter lines from v3, retimed to the picture
import json,re,os,numpy as np,soundfile as sf
from scipy.signal import resample_poly; from faster_whisper import WhisperModel
os.chdir(os.path.dirname(os.path.abspath(__file__))); SR=48000
x,_=sf.read("eleven2_fast.wav"); old,_=sf.read("../v3/v2.wav"); old=resample_poly(old,2,1); OT=json.load(open("../v3/src/timing.json"))
Q=1.07 # raw times below are for the original recording
# None = whispered texter; "x" = line dropped (its words are skipped); last field = story time shown at the end of the pause (then a hard jump)
N=[(0,2.2,.2,.05,.05,3.8,{},None),(3.66,4.95,.2,.26,3.86,4.95,{1:4.12},None),(5.37,7.34,.2,.12,5.321,7.243,{},7.46),"x",
(11.70,13.62,.2,.12,10.735,12.591,{6:12.05},None),(13.97,17.03,.26,.26,12.811,15.31,{2:13.0,8:14.42},None),(17.45,18.95,.2,.2,15.81,17.549,{},None),(19.43,21.30,.2,.22,18.049,19.926,{3:19.12},None),
(21.67,24.88,.2,.1,20.326,23.586,{8:22.25},23.69),"x",None,(28.99,30.2,.2,.85,27.421,28.581,{},29.87),"x",None,
(34.94,37.75,.2,.34,33.808,36.637,{},None),(38.18,40.07,.24,.62,37.137,38.663,{4:38.0},40.54),"x",(42.82,44.86,.2,.1,41.388,43.283,{1:41.53},None),(45.26,47.74,.2,.12,43.483,45.755,{1:43.63},None),
(48.05,51.84,.2,.5,46.035,49.38,{1:46.28,3:46.74,10:48.68},None)]
N=[n if n is None or n=="x" else (n[0]/Q,n[1]/Q)+n[2:] for n in N]
m=WhisperModel("base.en",compute_type="int8"); W=[(q.start,q.end) for s in m.transcribe(resample_poly(x,1,3).astype("float32"),word_timestamps=True)[0] for q in s.words]
e=np.sqrt(np.convolve(x**2,np.ones(960)/960,"same")); rms=lambda y:np.sqrt((y[np.abs(y)>.01]**2).mean())
nar=rms(np.concatenate([x[int(n[0]*SR):int(n[1]*SR)] for n in N if n and n!="x"])); onar=rms(old[:int(3.5*SR)])
t=.06; buf=[np.zeros(int(t*SR))]; lines=[]; words=[]; anc=[[0,0]]; wi=0
for i,n in enumerate(N):
    o=OT["lines"][i]; toks=o["text"].split(); nw=len(toks)
    if n=="x": wi+=nw; continue
    if i==0: toks=["Your","doorbell","camera","just","caught","someone."]; n=n[:1]+(1.80,)+n[2:]; o=dict(o,text=" ".join(toks))
    li=len(lines)
    if n is None: # texter: untouched audio from v3
        y=old[int(o["a"]*SR):int(o["b"]*SR)]*nar/onar; st=[q["t"]-o["a"]+t for q in OT["words"] if q["l"]==i]; wi+=len(toks); pause=.16; aft=None; a,b=(25.2,27.071) if i==10 else (30.42,33.408); key={}
    else:
        s,q,cap,pause,a,b,key,aft=n; i0=int(s*SR); seg=x[i0:int(q*SR)].copy(); quiet=e[i0:int(q*SR)]<.006; keep=np.ones(len(seg),bool); j=0
        while j<len(seg):
            if quiet[j]:
                k=j
                while k<len(seg) and quiet[k]: k+=1
                ex=(k-j)/SR-cap
                if ex>0 and j>0 and k<len(seg): c=j+int((k-j)/2-ex*SR/2); keep[c:c+int(ex*SR)]=False
                j=k
            else: j+=1
        cum=np.cumsum(keep); y=seg[keep]; f=240; y[:f]*=np.linspace(0,1,f); y[-(2400 if i==0 else 960):]*=np.linspace(1,0,2400 if i==0 else 960)
        st=[]
        for w in W[wi:wi+len(toks)]:
            p=int(np.clip((w[0]-s)*SR,0,len(seg)-1)); p2=p # whisper often starts a word inside the pause before it
            while p2<len(seg)-1 and quiet[p2]: p2+=1
            st.append(cum[p2]/SR+t)
        wi+=nw
    st[0]=t; end=t+len(y)/SR; lines.append(dict(text=o["text"],a=round(t,3),b=round(end,3),whisper=int(n is None))); words+=[dict(w=w,t=round(s_,3),l=li) for w,s_ in zip(toks,st)]
    anc+=[[round(t,3),a]]+[[round(st[k]-.03,3),v] for k,v in key.items()]+[[round(end,3),b]]; buf+=[y,np.zeros(int(pause*SR))]; t=end+int(pause*SR)/SR
    if aft: anc.append([round(t-.002,4),aft])
assert wi==len(W),(wi,len(W)); y=np.concatenate(buf); D=round(len(y)/SR*30)/30; anc=[q for q in anc if q[0]<D-.01]; anc.append([D,50.48]); A=np.array(anc); assert (np.diff(A,axis=0)>0).all(),A
sf.write("p1b.wav",y/np.abs(y).max()*.9,SR); json.dump(dict(dur=D,frames=round(D*30),lines=lines,words=words,anchors=anc),open("../src/timing1b.json","w"),indent=0)
sl=np.diff(A[:,1])/np.diff(A[:,0]); print("DUR",D,"picture speed min/max",sl.min().round(2),sl.max().round(2),[(A[i].tolist(),round(sl[i],2)) for i in range(len(sl)) if not .55<sl[i]<1.6])
print(" ".join(f"{w['t']:.2f}:{w['w']}" for w in words))
