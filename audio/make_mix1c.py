# The Doorbell part 1: synthesized effects + drone score, ducked under the narration.
import os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,'.')
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from dsp import *
import sfx_gen as G, instruments as I
import json; TM=json.load(open("../src/timing1b.json")); _A=np.array(TM["anchors"]); X=lambda T: float(np.interp(T,_A[:,1],_A[:,0])) # story clock -> video time
r=rng(47); DUR=TM["frames"]/30; N=ns(DUR)
v,_=sf.read("../voice/p1b.wav"); v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=peq(hp(v,75),180,1.5); v=norm_to(v,-15.5,"i")
REAL=False; S=np.zeros((2,N)); M=np.zeros((2,N)); R=np.zeros((2,N)) # dry fx, music, reverb send
def ev(x,t,lufs,p=0.,wet=.2,buf=S):
    if not REAL:
        if any(_A[i+1,0]-_A[i,0]<.004 and _A[i,1]+.02<t<_A[i+1,1]-.02 for i in range(len(_A)-1)): return
        if t<4.2 and t>0: return
        t=X(t)
    x=norm_to(x if np.ndim(x)==2 else pan(x,p),lufs); place(buf,x,t); place(R,x,t,wet)
def boom(f=48,d=1.6): t=tt(d); return np.sin(phase(f*(1+1.2*np.exp(-t/.04))))*np.exp(-t/(d*.28))+.12*lp(r.standard_normal(len(t)),900)*np.exp(-t/.03)
def click(f=2600,d=.05): return modal(d,[(f,1,.006),(f*1.7,.5,.004),(f*.31,.8,.01)],r)
def step(soft_=1.): t=tt(.22); return np.sin(phase(75+60*np.exp(-t/.015)))*np.exp(-t/.05)+.35*bp(r.standard_normal(len(t)),300,2600)*np.exp(-t/.02)*soft_
def heart(): t=tt(.6); b=lambda d:np.where(t>d,np.sin(TAU*52*(t-d))*np.exp(-np.maximum(t-d,0)/.06),0); return b(0)+.75*b(.2)
def sting(d,notes,rise): # bowed cluster
    t=tt(d); y=np.zeros(len(t))
    for f in notes:
        ph=phase(f*(1+.006*np.sin(TAU*6*t+f))*(1+rise*(t/d)**2)); y+=sum(np.sin(k*ph)/k for k in range(1,9))
    return fades(y*(t/d)**1.6,.05,.04)
def ding(f,d=.5): return modal(d,[(f,1,.12),(f*2,.4,.07),(f*3.01,.2,.04)])
def snore(): 
    a=1.0;b=.75;t=tt(a);x=bp(colored(len(t),r,1),130,900)*np.sin(np.pi*t/a)**1.2*(.45+.55*signal_saw(t,29)); u=tt(b);y=bp(colored(len(u),r,.5),400,1700)*np.sin(np.pi*u/b)**2*.35
    return np.concatenate([x,y])
def signal_saw(t,f): return np.maximum(0,np.sin(TAU*f*t))**2
def creak(d,a,b): return G.creak(d,r,a,b)
# --- beds
room=lp(colored(N,r,2),260); ev(room,0,-42,wet=0)
# --- hook (real seconds)
REAL=True; F0=X(4.1); ck=G.crickets(3.0,r); ck=ck if np.ndim(ck)==1 else ck[0]; ev(fades(ck,.01,.4),0,-36,wet=0)
def shriek(d=.7): t=tt(d); return fades(sum(np.sin(phase(f*(1+.5*t/d+.02*np.sin(TAU*31*t)))) for f in (740,988,1109,1397))+.8*bp(r.standard_normal(len(t)),1500,7000),.004,.25)
ev(boom(38,1.4),0,-13.5); ev(shriek(.4),0,-20,wet=.4)
for i in range(4):
    t=i*F0/4; ev(ding(1046.5,.18),t+.02,-24-2*i,wet=.1); ev(ding(1046.5,.18),t+.14,-25-2*i,wet=.1)
    if i: ev(bp(r.standard_normal(ns(.16)),900,7000)*signal_saw(tt(.16),70),t-.02,(-23,-23,-26,-34)[i]); ev(boom(50+4*i,.7),t,(-18,-17,-17,-20)[i])
ev(sting(F0-.02,[110,117,220,233],.35),0,-25,wet=.3)
ev(click(1100,.07),F0,-16,0,.5); ev(boom(34,1.8),F0,-12.5); ev(sting(.9,[466,494,523,740],0)[::-1],F0,-18,wet=.6); ev(shriek(.35),F0+.3,-23)
REAL=False
for t in (5.4,6.4,7.0): ev(heart(),t,-25,wet=0)
ev(click(1800),7.52,-29); ev(G.whoosh(.35,r),8.62,-33); ev(G.whoosh(.35,r),9.5,-33); ev(boom(60,.8),9.62,-24)
for i,t in enumerate((10.72,10.8,10.9,11.0)): ev(G.clink(r),t,-29,.3)
ev(click(1500),11.2,-25,.2); ev(click(700,.08),11.72,-19,.2); ev(click(420,.1),11.8,-19,.2)
ev(creak(.6,60,110),12.3,-29,.2,.4)
ev(sting(1.15,[233,247,370,392,415],.12),14.3,-19,wet=.5); ev(boom(40,1.2),14.46,-18); ev(bp(r.standard_normal(ns(.25)),900,7000)*signal_saw(tt(.25),50),15.4,-23)
for i in range(4): ev(click(3200 if i%2 else 2500),15.75+i*.5,-31,-.3,.3)
# --- light, texting
ev(click(1300,.07),19.2,-19,0,.7); ev(boom(50,1.6),19.22,-20); ev(sting(.9,[196,208,415,440],.03)[::-1],19.24,-21,wet=.6); h=tt(1.0); ev(fades(sum(np.sin(TAU*60*k*h)/k for k in (2,4,6,8)),.02,.4),19.25,-39)
for i in range(16): ev(click(r.uniform(1700,2300),.03),20.5+i*.107,-35,.2,0)
ev(G.whoosh(.25,r,f_lo=700,f_hi=4000),22.3,-30); 
def msg(t,l=-22):
    b=tt(.32); ev(np.sin(TAU*155*b)*(.6+.4*np.sin(TAU*31*b))*np.where((b<.13)|(b>.18),1,0),t-.02,l-4,wet=0); ev(ding(880,.35),t,l); ev(ding(1174.7,.4),t+.07,l)
for t in (25.15,25.8,30.85,32.0): msg(t)
msg(33.0,-20); ev(boom(42,1.8),33.0,-16)
# --- stairs
for i,t in enumerate((28.75,29.17,29.59)):
    ev(creak(.4,70+i*14,120+i*20),t-.13,-19+i*1.5,wet=.6); ev(step(),t,-20+i*1.5,wet=.5); ev(boom(46,.7),t,-23+i*2)
for i,t in enumerate((30.0,30.22,30.44,30.66,30.95,31.25)): ev(step(),t,-25+i*.9,.35,.4); ev(creak(.2,90,130),t-.05,-31,.35,.3)
b=tt(.4); ev(lp(np.sin(TAU*140*b)*(.6+.4*np.sin(TAU*28*b)),700),22.98,-21,0,.2); ev(lp(ding(880,.35),1500),23.0,-27); ev(boom(44,1.0),23.02,-22) # muffled phone under the bed
ev(G.whoosh(.45,r,f_lo=250,f_hi=1800),40.95,-20); ev(sting(.45,[466,494,554],.15),40.95,-23,wet=.4); ev(boom(58,.8),41.28,-17); ev(step(),41.28,-17)
for t in (44.3,44.62,44.94): ev(boom(70,.5),t,-14.5,.3,.5); ev(step(),t,-17,.3,.5); ev(G.rattle(.2,r) if np.ndim(G.rattle(.2,r))==1 else G.rattle(.2,r)[0],t,-30,.3)
for t in (46.15,46.4,46.65,47.2,47.45,47.7,47.95): ev(step(),t,-27,(t-47)*.3,.3)
for t in (48.85,49.05,49.25): ev(step(),t,-22,0,.3)
ev(boom(36,1.6),48.7,-15.5)
for t in (31.5,32.45): ev(heart(),t,-24,wet=0)
# --- snore through the wall
for t in (34.05,35.75): ev(lp(snore(),1100),t,-24,-.6,.25)
z=lp(snore(),1100); z=z[:ns(.62)]; ev(fades(z,.01,.015),37.0,-22,-.6,0) # third snore stops dead
ev(sting(.9,[277,294,440,466],.06),37.75,-20,wet=.6); ev(boom(40,1.6),38.0,-15.5)
for t in (9.62,24.1,40.62): ev(fades(bp(r.standard_normal(ns(.28)),500,5000)*np.linspace(1,0,ns(.28))**.5,.03,.1),t,-31,-.1,.1) # blanket / hands
ev(sting(.8,[233,247,262],.1),42.1,-23,wet=.6); ev(boom(46,1.),42.38,-19)
ev(sting(2.2,[110,117,220,233,349],.25),27.5,-23,wet=.4)
# --- handle, cards
ev(creak(.95,95,170),39.68,-20,.3,.4); [ev(click(900,.05),39.72+i*.17,-27,.3) for i in range(5)]; ev(click(500,.09),40.62,-19,.3)
for t in (41.55,43.65,46.35,46.7): ev(boom(62,.9),t,-17); ev(G.whoosh(.3,r),t-.2,-28)
t=45.95; g=.86
while t<49.4: ev(heart(),t,-22,wet=0); t+=g; g=max(.42,g*.88)
for i in range(9): ev(click(3200 if i%2 else 2500),46+i*.5,-31,0,.2)
REAL=True; u_=[w["t"] for w in TM["words"] if w["l"]==len(TM["lines"])-1][4]-.05
ev(G.whoosh(.22,r),u_,-30,wet=.1)
for q_,f_ in ((.5,880),(1.02,1174.7)): ev(click(1500,.06),u_+q_,-24,.1,.1); ev(ding(f_,.4),u_+q_+.02,-25,.1,.2)
REAL=False
ev(bp(r.standard_normal(ns(.22)),900,7000)*signal_saw(tt(.22),60),50.15,-23)
ev(creak(1.35,45,120),48.7,-19,.4,.5); ev(sting(1.7,[220,233,349,370,494],.10),48.2,-19,wet=.4)
# --- score: low cluster drone + sparse music box
t=np.arange(N)/SR; dr=np.zeros((2,N))
for f,a in ((36.7,1),(55,.6),(73.4,.5),(77.8,.22),(110,.16),(116.5,.09)):
    for c in (0,1): dr[c]+=a*np.sin(phase(f*(1+.0025*smooth_noise(N,r,.3)))+c)*(1+.35*np.sin(TAU*(.07+f/2000)*t+c))
dr+=.05*lp(colored(N,r,1),500)
auto=curve(N,[(X(a),b) for a,b in [(0,.8),(3.7,.8),(5,.6),(13,.8),(15.6,1.1),(16,.55),(19,.5),(19.3,1),(24,.7),(28,.8),(29.9,1.35),(33,1.2),(34,.5),(36.9,.5),(37.3,.05),(37.9,.05),(38,1.3),(41,1.1),(46,1),(49.5,1.5),(50.48,1.2)]])
M+=norm_to(dr*auto,-25,"i")
for tm,n in ((5.3,81),(5.95,80),(6.6,77),(7.25,74),(16.0,81),(16.65,80),(17.3,77),(23.8,74),(24.4,75),(34.2,81),(34.85,80),(35.5,77),(36.15,75),(46.2,81),(46.85,80),(47.5,77),(48.15,74)):
    ev(I.musicbox(440*2**((n-69)/12),.5,r),tm,-31,.25,.5,M)
wet=convolve_st(R,make_ir(1.5,9)); wet=norm_to(wet,integrated(S)-9,"i")
env=np.sqrt(lp(v**2,6,1).clip(0)); duck=1-.42*np.clip(env/.07,0,1)
end=curve(N,[(0,1),(DUR-.03,1),(DUR,0)]) # hard loop
vw=sum(curve(N,[(l["a"]-.02,0),(l["a"],1),(l["b"],1),(l["b"]+.05,0)]) for l in TM["lines"] if l["whisper"])
vr=convolve_st(v*vw,make_ir(1.1,5)); vr*=.16*np.std(v*vw)/np.std(vr)*2
y=(st(v)+widen(v*vw*.35,r,17,1.)+vr+(S+wet)*(1-.25*np.clip(env/.07,0,1))+M*duck)*end
y*=dbg(-14-integrated(y)); pk=np.abs(y).max()
g=10**(-2.6/20); y=np.where(np.abs(y)>.6,np.sign(y)*(.6+(g-.6)*np.tanh((np.abs(y)-.6)/(g-.6))),y)
write_wav("mix1c.wav",y); print("LUFS",integrated(y),"TP",true_peak(y),"prelimit peak",pk,"voice",integrated(v),"fx",integrated(S+wet),"music",integrated(M),y.shape[1]/SR)
