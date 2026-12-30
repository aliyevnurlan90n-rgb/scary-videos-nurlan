# The Doorbell part 1: synthesized effects + drone score, ducked under the narration.
import os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,'.')
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from dsp import *
import sfx_gen as G, instruments as I
import json; TM=json.load(open("../src/timing2.json")); X=lambda T: max(0.,float(T))
r=rng(47); DUR=TM["frames"]/30; N=ns(DUR)
v,vsr=sf.read("../voice/p2.wav"); v=resample_poly(v,SR//1000,vsr//1000); v=np.pad(v,(0,max(0,N-len(v))))[:N]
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
# --- hook
ev(fades(crk(),.02,.3),0,-35,wet=0); F_=W(0,2)-.03; ev(boom(46,1.1),0,-17); ev(sting(.8,[233,247,466,494],.08),0,-22,wet=.4); glit(F_*.5,-22,.16); ev(boom(50,.8),F_*.5,-18)
ev(click(1100,.07),F_,-17,0,.5); ev(boom(38,1.6),F_,-14.5); ev(sting(1.5,[233,247,370,392,415],.12),F_+.45,-20,wet=.5)
glit(A_(1)-.12); msg(W(1,4)-.05); msg(W(1,7)+.2,-20); ev(boom(42,1.2),W(1,7)+.2,-18)
ev(boom(62,.9),W(2,3)-.08,-17); ev(fades(bp(r.standard_normal(ns(.9)),300,2500),.2,.3),A_(2)+.3,-28); ev(boom(60,.6),A_(2)+.85,-20)
# --- under the bed
on=W(3,2)-.03; buzz(on,-22); buzz(on+.45,-24); ev(boom(46,1.2),on,-20)
for q in (A_(3)+.05,A_(4)+.3,A_(5)+.2,A_(5)+1.2): ev(heart(),q,-24,wet=0)
tq=W(5,2); 
while tq<A_(6)-.1: ev(click(r.uniform(1700,2300),.03),tq,-28,.2,.1); tq+=.095
ev(ding(660,.4),A_(6)+.02,-23); ev(boom(42,1.4),A_(6)+.02,-18)
g_=B_(6)-.12; ev(sting(.75,[247,262,466,494,523],.25),g_-.25,-18,wet=.4); lu=B_(6)+.32; ev(shriek(.5),lu,-14,wet=.5); ev(boom(32,1.6),lu+.17,-12.5); ev(G.rattle(.3,r) if np.ndim(G.rattle(.2,r))==1 else G.rattle(.3,r)[0],lu+.17,-23); ev(boom(60,.9),lu+.27,-17)
# --- B
glit(A_(7)-.14,-21,.3); ev(G.whoosh(.5,r),A_(7)-.3,-26); ev(boom(62,.9),W(7,4)-.05,-18); ev(ding(784,.7),W(7,6)-.03,-23); ev(ding(1046.5,.9),W(7,6)+.07,-23); ev(boom(40,1.4),W(7,7)-.05,-16); ev(click(1300,.07),W(7,7)-.05,-22)
o=W(8,2)-.02; ev(click(700,.08),o-.1,-20); ev(G.whoosh(.35,r),o-.05,-22); bang(o+.2,-15); ev(creak(.5,60,120),o+.25,-26,.2,.5)
ev(sting(1.3,[196,208,311],.03),W(8,5)-.05,-25,wet=.7)
t=A_(9)-.08; k_=0; sk=W(9,6)-.6
while t<sk: ev(step(),t,-20,(-1)**k_*.15,.4); t+=.5/2.6; k_+=1
ev(fades(bp(r.standard_normal(ns(.34)),700,4200)*np.linspace(1,.2,ns(.34)),.01,.08),sk,-22,.1,.3); ev(boom(70,.4),sk+.3,-22)
b=A_(10)-.12; ev(click(700,.08),b-.5,-21,.1); ev(creak(.42,70,140),b-.42,-24,.1,.5)
# --- snoring: behind the door, then in the room, then out of the closet, then it stops
sn=lambda t,l,c,p,w: ev(lp(snore(),c),t,l,p,w)
sn(W(9,6)+.05,-24,900,0,.4); sn(W(10,2)+.35,-23,1600,.5,.3); sn(A_(11)+.75,-21,1900,.45,.3)
z=lp(snore(),2100); st_=W(12,2); ev(fades(z[:ns(.62)],.01,.012),st_-.62,-19,.1,0)
ev(boom(60,.8),W(10,4)-.04,-19); ev(boom(36,1.6),st_+.55,-20)
ev(fades(bp(r.standard_normal(ns(.28)),500,5000),.03,.1),A_(12)+1.25,-31); ev(heart(),A_(12)+1.3,-22,wet=0)
# --- the closet
c0=W(13,2)-.05; ev(creak(1.2,40,105),c0,-17,.1,.6); ev(sting(1.5,[220,233,349,370],.1),c0,-23,wet=.5); ev(boom(40,1.4),W(13,5),-17); ev(ding(1318,.3),W(13,5),-33)
y_=W(13,7)-.1; ev(sting(.7,[233,247,370],.05)[::-1],y_,-21,wet=.5); ev(boom(46,1.),y_,-18)
bz=W(15,3)-.05; buzz(bz,-16); buzz(bz+.5,-19); ev(ding(659.3,1.1),bz+.05,-20,wet=.4); ev(ding(523.3,1.3),bz+.45,-20,wet=.4)
# --- outside
glit(A_(16)-.08); ev(fades(crk(),.02,.3),A_(16)-.08,-34,wet=0); t=A_(16)+.02; ev(sting(.8,[466,494,523,740],0)[::-1],t,-21,wet=.5)
while t<A_(17)-.15: bang(t,-16.5); t+=.36
glit(W(16,3)-.07,-27,.12); glit(W(16,4)-.07,-27,.12); glit(A_(17)-.2,-24)
# --- who is it
w_=W(17,5)-.15; ev(sting(1.2,[110,117,233,247,349,370],.12),w_-.1,-18,wet=.5); ev(boom(38,1.6),w_,-16)
a_=A_(18)-.1; ev(click(1300,.06),a_+.35,-22); c_=W(18,4)-.02; ev(creak(.45,60,120),c_-.15,-16.5,0,.7); ev(step(),c_,-17,0,.6); ev(boom(44,1.),c_,-18); ev(creak(.3,75,130),c_+.38,-19,0,.7); ev(step(),c_+.5,-15,0,.6); ev(boom(42,1.),c_+.5,-15); [ev(click(1300,.06),q_,-23) for q_ in (c_-.1,c_+.4)]
# --- cards
for q in (W(19,1),W(20,1),W(21,1),W(21,3)): ev(boom(62,.9),q-.05,-17); ev(G.whoosh(.3,r),q-.25,-28)
ev(creak(.8,50,90),W(19,2),-24,.1,.5)
t=A_(20)+.1
while t<A_(21)-.2: ev(step(),t,-24,0,.4); t+=.225
t=W(20,5)
while t<A_(21): bang(t,-21); t+=.4
t=A_(21)-.08
while t<DUR-.6: ev(lp(boom(70,.5),900),t,-22,.4,.4); t+=.4
t=A_(21); g=.86
while t<DUR-.3: ev(heart(),t,-21,wet=0); t+=g; g=max(.4,g*.86)
for i in range(7): ev(click(3200 if i%2 else 2500),A_(21)+i*.5,-31,0,.2)
ev(sting(1.6,[220,233,349,370,494],.12),DUR-1.75,-18,wet=.3); glit(DUR-.2,-23,.18)
# --- score: low cluster drone + sparse music box
t=np.arange(N)/SR; dr=np.zeros((2,N))
for f,a in ((36.7,1),(55,.6),(73.4,.5),(77.8,.22),(110,.16),(116.5,.09)):
    for c in (0,1): dr[c]+=a*np.sin(phase(f*(1+.0025*smooth_noise(N,r,.3)))+c)*(1+.35*np.sin(TAU*(.07+f/2000)*t+c))
dr+=.05*lp(colored(N,r,1),500)
auto=curve(N,[(0,1.2),(A_(1),.8),(A_(2),.8),(A_(3),.5),(A_(4),.7),(A_(6),1),(lu,1.4),(lu+.4,.2),(A_(7),.5),(A_(8),.7),(A_(9),1.1),(A_(10)-.1,.5),(A_(12),.45),(st_-.02,.4),(st_+.02,.02),(st_+.5,.02),(st_+.6,.9),(c0,.6),(A_(14)-.1,.5),(A_(15),.6),(A_(16),1.1),(A_(17),1.2),(a_+.4,.7),(c_,1.2),(A_(19),1),(A_(21),1.1),(DUR-.3,1.6),(DUR,1.2)])
M+=norm_to(dr*auto,-25,"i")
for tm,n in ((A_(7)+1.6,81),(A_(7)+2.2,80),(A_(10)+.1,81),(A_(10)+.75,80),(A_(10)+1.4,77),(A_(11)+.1,74),(A_(17)+.1,81),(A_(17)+.7,80),(A_(21)+.2,81),(A_(21)+.85,80),(A_(21)+1.5,77),(A_(21)+2.15,74)):
    ev(I.musicbox(440*2**((n-69)/12),.5,r),tm,-31,.25,.5,M)
wet=convolve_st(R,make_ir(1.5,9)); wet=norm_to(wet,integrated(S)-9,"i")
env=np.sqrt(lp(v**2,6,1).clip(0)); duck=1-.42*np.clip(env/.07,0,1)
end=curve(N,[(0,1),(DUR-.03,1),(DUR,0)]) # hard loop
vw=sum(curve(N,[(l["a"]-.02,0),(l["a"],1),(l["b"],1),(l["b"]+.05,0)]) for l in TM["lines"] if l["whisper"])
vr=convolve_st(v*vw,make_ir(1.1,5)); vr*=.16*np.std(v*vw)/np.std(vr)*2
y=(st(v)+widen(v*vw*.35,r,17,1.)+vr+(S+wet)*(1-.45*np.clip(env/.07,0,1))+M*duck)*end
y*=dbg(-14-integrated(y)); pk=np.abs(y).max()
g=10**(-3.3/20); y=np.where(np.abs(y)>.6,np.sign(y)*(.6+(g-.6)*np.tanh((np.abs(y)-.6)/(g-.6))),y)
write_wav("mix2.wav",y); print("LUFS",integrated(y),"TP",true_peak(y),"prelimit peak",pk,"voice",integrated(v),"fx",integrated(S+wet),"music",integrated(M),y.shape[1]/SR)
