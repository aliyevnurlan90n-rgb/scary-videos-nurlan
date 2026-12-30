# The Doorbell part 1: synthesized effects + drone score, ducked under the narration.
import os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,'.')
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from dsp import *
import sfx_gen as G, instruments as I
import json; TM=json.load(open("../src/timing14.json")); X=lambda T: max(0.,float(T))
r=rng(47); DUR=TM["frames"]/30; N=ns(DUR)
v,vsr=sf.read("../voice/p14.wav"); v=resample_poly(v,SR//1000,vsr//1000); v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=peq(hp(v,75),180,1.5); v=norm_to(v,-15.5,"i")
S=np.zeros((2,N)); M=np.zeros((2,N)); R=np.zeros((2,N)) # dry fx, music, reverb send
def ev(x,t,lufs,p=0.,wet=.2,buf=S):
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
W=lambda l,k:[w["t"] for w in TM["words"] if w["l"]==l][k]
LS=TM["lines"]; A_=lambda i:LS[i]["a"]; B_=lambda i:LS[i]["b"]
room=lp(colored(N,r,2),260); ev(room,0,-42,wet=0)
def buzz(t,l): b=tt(.36); ev(np.sin(TAU*155*b)*(.6+.4*np.sin(TAU*31*b))*np.where((b<.15)|(b>.2),1,0),t,l,wet=0)
def msg(t,l=-22): buzz(t-.02,l-4); ev(ding(880,.35),t,l); ev(ding(1174.7,.4),t+.07,l)
def crk(): x=G.crickets(3.2,r); return x if np.ndim(x)==1 else x[0]
def glit(t,l=-25,d=.2): ev(bp(r.standard_normal(ns(d)),900,7000)*signal_saw(tt(d),70),t,l)
def bang(t,l): ev(boom(70,.5),t,l,0,.5); ev(step(),t,l-2,0,.5)
def shriek(d=.7): t=tt(d); return fades(sum(np.sin(phase(f*(1+.5*t/d+.02*np.sin(TAU*31*t))))for f in (740,988,1109,1397))+.8*bp(r.standard_normal(len(t)),1500,7000),.004,.25)
# --- horror cut: near silence, small real sounds, four loud moments
C=lambda l,k:W(l,k)
def breath(t,l,d=.7,p=0.,up=1): n=ns(d); q=np.arange(n)/n; ev(fades(bp(r.standard_normal(n),420 if up else 300,2300 if up else 1500)*np.sin(np.pi*q)**1.3,.05,.12),t,l,p,.12)
def scratch(t,l,p=0.):
    for i in range(4): n=ns(.16); ev(fades(bp(r.standard_normal(n),1800,6500)*signal_saw(tt(.16),46+9*i),.01,.05),t+i*.13,l-i*.8,p,.4)
def deep(t,l,d=2.4,f=31): ev(boom(f,d),t,l,0,.5)
def flick(t,l): ev(click(3100,.03),t,l,.1,.4); ev(bp(signal_saw(tt(.12),100)*r.standard_normal(ns(.12)),900,5000),t,l-6,.1,.2)
def swell(t,d,l,notes=(110,116.5,123.5,233,247)): ev(sting(d,list(notes),.03),t-d,l,0,.5)
S0=lambda i:A_(i)
LIE=B_(19)+.1; BIS=B_(17)+.12; EN=B_(24)+.5; LUN=B_(7)+.12
# 0 it is in the house: the light dies twice, and it is closer
f1=C(0,3)+.02; f2=C(0,5)+.1; deep(0,-16,2.2,36); ev(creak(1.0,34,70),.1,-24,-.2,.7)
for q in (f1-.16,f1,f1+.13,f2-.2,f2,f2+.13): flick(q,-20)
ev(step(1.2),f1+.1,-18,0,.6); ev(step(1.2),f2+.1,-15,0,.6); ev(boom(38,1.8),f2+.17,-11.5,0,.5); ev(sting(.8,[110,117,233,247,349,370],.06),f2+.13,-18,wet=.5); ev(shriek(.4),f2+.18,-21,wet=.6)
# 1 two choices
for q in (S0(1)+.1,S0(1)+1.05,S0(1)+2.0,S0(1)+3.0): ev(heart(),q,-23,wet=0)
ev(click(900,.08),C(1,3)+.05,-23,.4,.5); ev(creak(.5,60,90),C(1,3)+.1,-26,.4,.5); ev(creak(1.3,30,60),C(1,8)+.3,-25,0,.8)
# 2-3 under the bed: he slides in, holds his breath. Something else is breathing
n_=ns(.9); ev(bp(r.standard_normal(n_),250,2400)*np.abs(np.sin(np.arange(n_)/SR*9))**.7,S0(2)-.05,-27,-.3,.2)
for i,q in enumerate(np.arange(S0(2)+1.2,S0(3)-.2,.95)): breath(q,-31,.5,-.4,i%2==0)
deep(C(2,9)+.08,-14.5,2.0,33); swell(C(2,9)+.3,1.1,-22,(233,247,349,370)); breath(C(2,9)+.75,-27,.6,.4,0); swell(C(3,4)+.1,1.7,-24); deep(C(3,3)-.05,-16,2.6,30); breath(C(3,5)+.25,-22,1.0,.5,0); scratch(C(3,5)+.1,-24,.4); ev(heart(),B_(3)+.15,-22,wet=0)
# 4 phone. 5 the hand. 6 never your brother
on=C(4,3)-.04; buzz(on,-21); buzz(on+.45,-23); deep(on,-22,1.6)
ha=C(5,6)-.1; tq=ha+.4; 
while tq<A_(6)-.15: ev(click(r.uniform(1700,2200),.03),tq,-25,.2,.15); tq+=r.uniform(.1,.17)
ev(boom(46,1.4),ha+.1,-19); swell(A_(6)-.05,1.6,-25,(233,247,370))
deep(C(6,2),-15,3,29); breath(C(6,5)+.2,-24,1.1,.5,0); swell(LUN-.02,1.9,-18,(110,116.5,233,247,349,370,494))
ev(ding(660,.4),A_(7)-.02,-25)
# LOUD 2: the lunge, then nothing
ev(shriek(.55),LUN,-12.5,wet=.6); ev(boom(30,2.0),LUN+.05,-10.5,0,.6); ev(boom(58,.8),LUN+.2,-14)
# 8 rewind
rw=A_(8)-.0; n_=ns(1.35); q=np.arange(n_)/SR; ev(fades(bp(r.standard_normal(n_)*(.5+.5*np.sin(phase(18+30*q/1.35))),700,6000)+.25*np.sin(phase(900+1500*np.abs(np.sin(q*9)))),.03,.1),rw-.02,-25,0,.1); ev(click(700,.08),rw-.12,-18); ev(click(700,.08),rw+1.33,-18)
# 9 the hall
t=A_(9)-.12; k_=0; b=C(9,7)-.12; sk=b-.5; rs=C(9,4)+.1
while t<sk: ev(step(),t,-22,(-1)**k_*.15,.5); t+=.5/2.6; k_+=1
n_=ns(.6); ev(bp(r.standard_normal(n_),140,2000)*np.exp(-((np.arange(n_)/SR-.22)/.12)**2),rs-.05,-16,0,.5); ev(boom(38,1.4),rs+.05,-16); breath(rs+.05,-22,.4,.4,0)
ev(creak(.6,60,110),b-.3,-24,.2,.6); deep(C(9,8),-21)
# 10-11 the closet
o=C(10,3)-.05; ev(creak(1.5,28,80),o,-15.5,.1,.8); swell(C(10,6)+.05,1.6,-22); deep(C(10,6)-.02,-16,2,34); breath(C(10,7)-.35,-25,.7,.1,0)
for q in (A_(11)+.1,A_(11)+1.0): ev(heart(),q,-26,wet=0)
# 12 one step, buzz
bz=C(12,7)-.06; buzz(bz,-15.5); buzz(bz+.5,-18); ev(ding(659.3,1.0),bz+.05,-22,wet=.5)
# 13-14 the camera at the door
kf=A_(13)-.12; ev(fades(crk(),.05,.4),kf,-33,wet=0); ev(fades(lp(colored(ns(B_(14)-kf),r,1),900),.1,.2),kf,-34,wet=0)
for j in (kf,C(13,2)+.05,C(13,5)+.1): glit(j,-25,.13); ev(boom(40,1.2),j,-18)
glit(A_(14)-.08,-25,.1); ev(boom(36,1.6),A_(14)-.05,-16); glit(C(14,3)-.1,-28,.08); glit(C(14,4)-.08,-28,.08)
t=C(14,4)+.02
while t<A_(15)-.2: bang(t,-20); t+=.52
# 15 only one is human
d=C(15,6)-.1; h=C(15,8)-.04; flick(d,-24); swell(h,1.4,-22); deep(h,-13,2.6,29); breath(h+.15,-20,1.0,0,0)
# 16 the question: a clock, nothing else
for i in range(5): ev(click(2600 if i%2 else 2100,.03),A_(16)+.05+i*.5,-30,0,.5)
# 17-18 LOUD-ish: one voice from two mouths, then the smile
def pair(f,at,l,q):
    x,xs=sf.read(f); x=resample_poly(x,SR//1000,xs//1000); ev(x,at,l,-.55,.12); ev(np.tanh(3*bp(x,420,3300))*.5,at,q,.55,.1)
pair("../voice/biscuit.wav",BIS,-12.5,-15)
for i,j in enumerate((0,2,4)): ev(boom(44-6*i,1.6),C(18,j)-.05,-19+i*1.5,0,.5)
sm_=C(18,5)-.04; swell(B_(18)+.3,1.5,-21,(116.5,123.5,247,262,370)); breath(sm_+.1,-25,.7,0,0)
# 19 LOUD 3
swell(LIE-.03,1.3,-20); pair("../voice/lying.wav",LIE,-10.5,-12.5); ev(boom(40,1.4),LIE-.02,-17); deep(LIE+.95,-15,1.6,30)
# 20 the lights
T=[C(20,5)-.02,C(20,6)-.02,C(20,7)-.02,C(20,8)+.36]
for i,q in enumerate(T): flick(q-.1,-24); ev(click(380,.1),q,-14.5,0,.8); ev(boom(52-5*i,1.2),q,-15+.6*i,0,.6)
# 21-24 ten seconds
for i in range(5):
    q=EN-5+i; ev(click(2300,.05),q,-18+i*.6,0,.3); ev(click(1500,.05),q+.5,-23+i*.6,0,.3); ev(heart(),q+.02,-21+i*.6,wet=0)
    if i>=2: ev(heart(),q+.5,-20,wet=0)
ev(creak(1.2,34,70),A_(23)+.2,-25,-.2,.7); t=C(23,6)-.05
while t<A_(24)-.15: bang(t,-22); t+=.45
t=A_(24)-.02
while t<EN-.2: bang(t,-25); t+=.45
swell(C(22,4)+.1,1.5,-24); swell(EN-.02,3.2,-19,(110,116.5,220,233,349,370,494))
for q_,f_ in ((.5,880),(1.02,1174.7)): ev(click(1500,.06),C(24,4)-.05+q_,-25,.1,.1); ev(ding(f_,.4),C(24,4)-.05+q_+.02,-27,.1,.2)
# LOUD 4: zero
ev(click(420,.12),EN,-15,0,.5); ev(boom(32,.7),EN,-11.5); ev(shriek(.42),EN+.05,-17,wet=.4)
# --- score: one low drone that keeps dropping out
t=np.arange(N)/SR; dr=np.zeros((2,N))
for f,a in ((32.7,1),(49,.55),(65.4,.45),(69.3,.3),(98,.16),(103.8,.12)):
    for c in (0,1): dr[c]+=a*np.sin(phase(f*(1+.003*smooth_noise(N,r,.25)))+c)*(1+.4*np.sin(TAU*(.05+f/2500)*t+c))
dr+=.06*lp(colored(N,r,1),420)
pts_=[(0,1.1),(f2,1.2),(A_(1)-.2,.5),(A_(2)-.1,.6),(A_(3)-.1,.35),(C(3,3),.9),(B_(3)+.1,.12),(on,.1),(on+.2,.7),(A_(6)-.3,.6),(C(6,2),1.2),(LUN-.25,1.4),(LUN-.08,.1),(LUN+.1,1.2),(LUN+.7,.05),(A_(8),.05),(A_(9),.6),(rs,1.2),(C(9,7),.5),(o-.1,.15),(C(10,6),.9),(A_(11)-.1,.3),(A_(12),.35),(bz-.3,.08),(bz,.5),(A_(13),.6),(A_(14),1.0),(A_(15)-.1,.7),(d,.4),(h,1.3),(A_(16)-.1,.4),(B_(16),.25),(BIS-.1,.05),(BIS+.65,.1),(A_(18),.7),(sm_+.4,1.2),(A_(19)-.05,.4),(LIE-.08,.8),(LIE,.1),(LIE+.95,1.2),(A_(20)+.2,.5),(T[3],1.0),(A_(21),.3),(EN-5,.7),(EN-.05,1.5),(EN+.05,.6),(DUR,.5)]; assert all(x[0]<y[0] for x,y in zip(pts_,pts_[1:])),[(x,y) for x,y in zip(pts_,pts_[1:]) if x[0]>=y[0]]; auto=curve(N,pts_)
M+=norm_to(dr*auto,-25,"i")
for tm,n in ((A_(9)+1.9,77),(A_(9)+2.4,76),(A_(16)+.2,77),(A_(16)+1.2,76),(A_(22)+.2,77),(A_(22)+.9,76),(A_(22)+1.6,73)): ev(I.musicbox(440*2**((n-69)/12),.7,r),tm,-32,.25,.8,M)
wet=convolve_st(R,make_ir(2.3,9)); wet=norm_to(wet,integrated(S)-9,"i")
env=np.sqrt(lp(v**2,6,1).clip(0)); duck=1-.42*np.clip(env/.07,0,1)
end=curve(N,[(0,1),(DUR-.03,1),(DUR,0)]) # hard loop
vw=sum(curve(N,[(l["a"]-.02,0),(l["a"],1),(l["b"],1),(l["b"]+.05,0)]) for l in TM["lines"] if l["whisper"])
vr=convolve_st(v*vw,make_ir(1.1,5)); vr*=.16*np.std(v*vw)/np.std(vr)*2
y=(st(v)+widen(v*vw*.35,r,17,1.)+vr+(S+wet)*(1-.45*np.clip(env/.07,0,1))+M*duck)*end
y*=dbg(-14-integrated(y)); pk=np.abs(y).max()
g=10**(-3.7/20); y=np.where(np.abs(y)>.6,np.sign(y)*(.6+(g-.6)*np.tanh((np.abs(y)-.6)/(g-.6))),y)
write_wav("mix14.wav",y); print("LUFS",integrated(y),"TP",true_peak(y),"prelimit peak",pk,"voice",integrated(v),"fx",integrated(S+wet),"music",integrated(M),y.shape[1]/SR)
