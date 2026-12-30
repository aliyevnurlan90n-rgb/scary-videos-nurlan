# The Doorbell part 1: synthesized effects + drone score, ducked under the narration.
import os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,'.')
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from dsp import *
import sfx_gen as G, instruments as I
import json; TM=json.load(open("../src/timing5.json")); X=lambda T: max(0.,float(T))
r=rng(47); DUR=TM["frames"]/30; N=ns(DUR)
v,vsr=sf.read("../voice/p5.wav"); v=resample_poly(v,SR//1000,vsr//1000); v=np.pad(v,(0,max(0,N-len(v))))[:N]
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
# --- hook: dive, skid, breathe out, then the grin (matches the picture second by second)
g0=W(0,10)-.08; n_=ns(.46); ev(bp(r.standard_normal(n_),300,3800)*np.linspace(.35,1,n_)**1.5*np.minimum(1,np.arange(n_)[::-1]/900),0,-17,.1,.15); ev(boom(44,1.2),0,-15.5); ev(sting(.42,[466,494,523,740],.25),0,-22,wet=.3)
ev(boom(58,.6),.36,-17); ev(step(),.36,-22,-.35,.2); ev(step(.6),.72,-27,.3,.2)
br_=ns(.5); ev(fades(bp(r.standard_normal(br_),500,2400)*np.sin(np.pi*np.arange(br_)/br_)**.8,.05,.2),.78,-25,-.2,.1)
ev(creak(.5,45,110),1.2,-23,.1,.6); ev(boom(70,.5),g0-.05,-19); ev(heart(),1.42,-22,wet=0)
ev(shriek(.42),g0,-18.5,wet=.45); ev(boom(34,1.6),g0,-12); ev(sting(.75,[110,117,233,247,349,370],.1),g0,-19,wet=.4); ev(heart(),g0+.36,-21,wet=0); glit(A_(1)-.2,-24,.12)
# --- under the bed
on=W(1,2)-.03; buzz(on,-22); buzz(on+.45,-24); ev(boom(46,1.2),on,-20)
for q in (A_(1)+.05,A_(2)+.3,A_(3)+.2,A_(3)+1.2): ev(heart(),q,-24,wet=0)
tq=W(3,2); 
while tq<A_(4)-.1: ev(click(r.uniform(1700,2300),.03),tq,-28,.2,.1); tq+=.095
ev(ding(660,.4),A_(4)+.02,-23); ev(boom(42,1.4),A_(4)+.02,-18)
g_=B_(4)-.12; ev(sting(.75,[247,262,466,494,523],.25),g_-.25,-18,wet=.4); lu=B_(4)+.32; ev(shriek(.5),lu,-14,wet=.5); ev(boom(32,1.6),lu+.17,-12.5); ev(G.rattle(.3,r) if np.ndim(G.rattle(.2,r))==1 else G.rattle(.3,r)[0],lu+.17,-23); ev(boom(60,.9),lu+.27,-17)
# --- B
glit(A_(5)-.14,-21,.3); ev(G.whoosh(.5,r),A_(5)-.3,-26); ev(boom(62,.9),W(5,4)-.05,-18); ev(ding(784,.7),W(5,6)-.03,-23); ev(ding(1046.5,.9),W(5,6)+.07,-23); ev(boom(40,1.4),W(5,7)-.05,-16); ev(click(1300,.07),W(5,7)-.05,-22)
t=A_(6)-.08; k_=0; sk=A_(7)-.12-.62
while t<sk: ev(step(),t,-20,(-1)**k_*.15,.4); t+=.5/2.6; k_+=1
ev(fades(bp(r.standard_normal(ns(.34)),700,4200)*np.linspace(1,.2,ns(.34)),.01,.08),sk,-22,.1,.3); ev(boom(70,.4),sk+.3,-22)
b=A_(7)-.12; ev(click(700,.08),b-.2,-21,.1); ev(boom(60,.8),W(7,4)-.04,-18); ev(boom(38,1.4),W(7,4)+.1,-20)
# --- the closet
c0=W(8,2)-.05; ev(creak(1.2,40,105),c0,-17,.1,.6); ev(sting(1.5,[220,233,349,370],.1),c0,-23,wet=.5); ev(boom(40,1.4),W(8,5),-17); ev(ding(1318,.3),W(8,5),-33)
y_=W(8,7)-.1; ev(sting(.7,[233,247,370],.05)[::-1],y_,-21,wet=.5); ev(boom(46,1.),y_,-18)
bz=W(10,3)-.05; buzz(bz,-16); buzz(bz+.5,-19); ev(ding(659.3,1.1),bz+.05,-20,wet=.4); ev(ding(523.3,1.3),bz+.45,-20,wet=.4)
# --- outside
glit(A_(11)-.08); ev(fades(crk(),.02,.3),A_(11)-.08,-34,wet=0); t=A_(11)+.02; ev(sting(.8,[466,494,523,740],0)[::-1],t,-21,wet=.5)
while t<A_(12)-.15: bang(t,-16.5); t+=.36
glit(W(11,3)-.07,-27,.12); glit(W(11,4)-.07,-27,.12); glit(A_(12)-.2,-24)
# --- not human
d=W(12,3)-.04; h=W(12,4)-.02; ev(click(1300,.07),d,-19,0,.5); ev(boom(34,1.8),d,-15); ev(sting(.5,[233,247,370,392],.2),d,-22,wet=.4); ev(shriek(.55),h,-18.5,wet=.5); ev(boom(42,1.4),h,-14)
# --- the question
ask=W(13,5)-.05; c6=A_(13)-.12; t=c6
while t<ask-.1: ev(lp(boom(70,.5),1100),t,-23,-.4,.3); t+=.36
ev(G.whoosh(.25,r),W(13,3)-.1,-27); ev(ding(660,.25),ask,-26); ev(sting(1.2,[196,208,311],.02),ask+.2,-26,wet=.7)
# --- one answer from two mouths: closet on the left, doorbell speaker on the right
an=B_(14)+.12; bz_,bs=sf.read("../voice/biscuit.wav"); bz_=resample_poly(bz_,SR//1000,bs//1000); tele=np.tanh(3*bp(bz_,420,3300))*.5
ev(bz_,an,-12.5,-.55,.12); ev(tele,an,-15,.55,.1); ev(boom(36,1.4),an+.62,-18)
for i,j in enumerate((0,2,4)): ev(boom(46-5*i,1.1),W(15,j)-.05,-17+i*1.2); ev(sting(.45,[220*(1+.06*i),233*(1+.06*i),349*(1+.06*i)],.05)[::-1],W(15,j)-.05,-23+i,wet=.4)
# --- look closer
lk=W(16,2); ev(G.whoosh(.35,r),lk-.02,-26); ev(ding(1318,.4),lk+.3,-30)
for i in range(12):
    if A_(16)+i*.25<A_(17)-.15: ev(click(3200 if i%2 else 2500),A_(16)+i*.25,-28,0,.2)
ev(sting(1.6,[110,117,233,247],.1),A_(17)-1.7,-23,wet=.4)
# --- cards
for q in (W(17,1),W(18,1),W(19,1),W(19,3)): ev(boom(62,.9),q-.05,-17); ev(G.whoosh(.3,r),q-.25,-28)
ev(creak(.7,50,90),W(17,2),-24,.1,.5); t=A_(18)-.08
while t<A_(19)-.1: bang(t,-23); t+=.36
t=DUR-7.2+.36*np.ceil((A_(19)-.08-DUR+7.2)/.36)
while t<DUR-.05: bang(t,-23); t+=.36
t=A_(19); g=.8
while t<DUR-.25: ev(heart(),t,-21,wet=0); t+=g; g=max(.4,g*.84)
u_=W(19,4)-.05; ev(G.whoosh(.22,r),u_,-30,wet=.1)
for q_,f_ in ((.5,880),(1.02,1174.7)): ev(click(1500,.06),u_+q_,-24,.1,.1); ev(ding(f_,.4),u_+q_+.02,-25,.1,.2)
ev(sting(1.4,[220,233,349,370,494],.12),DUR-1.45,-20,wet=.3)
# --- score: low cluster drone + sparse music box
t=np.arange(N)/SR; dr=np.zeros((2,N))
for f,a in ((36.7,1),(55,.6),(73.4,.5),(77.8,.22),(110,.16),(116.5,.09)):
    for c in (0,1): dr[c]+=a*np.sin(phase(f*(1+.0025*smooth_noise(N,r,.3)))+c)*(1+.35*np.sin(TAU*(.07+f/2000)*t+c))
dr+=.05*lp(colored(N,r,1),500)
auto=curve(N,[(0,.9),(1.1,.5),(g0-.12,.15),(g0,1.4),(A_(1),.5),(A_(2),.7),(A_(4),1),(lu,1.4),(lu+.4,.2),(A_(5),.5),(A_(6),1.1),(A_(7),.5),(c0,.6),(A_(9)-.1,.5),(A_(10),.6),(A_(11),1.1),(A_(12)-.1,.7),(d-.02,.5),(d+.1,1.3),(A_(13)-.1,.7),(ask,.5),(an-.05,.1),(an+.6,.1),(an+.64,.9),(A_(15),.7),(A_(16)-.1,1.2),(A_(16),.6),(A_(17),1),(A_(19),1.1),(DUR-.2,1.4),(DUR,1.1)])
M+=norm_to(dr*auto,-25,"i")
for tm,n in ((A_(5)+1.4,81),(A_(5)+1.9,80),(A_(7)+.1,81),(A_(7)+.7,80),(A_(7)+1.3,77),(c6+.1,81),(c6+.7,80),(A_(16)+.2,81),(A_(16)+.8,80),(A_(16)+1.4,77),(A_(16)+2.0,74),(A_(19)+.2,81),(A_(19)+.85,80),(A_(19)+1.5,77),(A_(19)+2.15,74)):
    ev(I.musicbox(440*2**((n-69)/12),.5,r),tm,-31,.25,.5,M)
wet=convolve_st(R,make_ir(1.5,9)); wet=norm_to(wet,integrated(S)-9,"i")
env=np.sqrt(lp(v**2,6,1).clip(0)); duck=1-.42*np.clip(env/.07,0,1)
end=curve(N,[(0,1),(DUR-.03,1),(DUR,0)]) # hard loop
vw=sum(curve(N,[(l["a"]-.02,0),(l["a"],1),(l["b"],1),(l["b"]+.05,0)]) for l in TM["lines"] if l["whisper"])
vr=convolve_st(v*vw,make_ir(1.1,5)); vr*=.16*np.std(v*vw)/np.std(vr)*2
y=(st(v)+widen(v*vw*.35,r,17,1.)+vr+(S+wet)*(1-.45*np.clip(env/.07,0,1))+M*duck)*end
y*=dbg(-14-integrated(y)); pk=np.abs(y).max()
g=10**(-3.3/20); y=np.where(np.abs(y)>.6,np.sign(y)*(.6+(g-.6)*np.tanh((np.abs(y)-.6)/(g-.6))),y)
write_wav("mix5b.wav",y); print("LUFS",integrated(y),"TP",true_peak(y),"prelimit peak",pk,"voice",integrated(v),"fx",integrated(S+wet),"music",integrated(M),y.shape[1]/SR)
