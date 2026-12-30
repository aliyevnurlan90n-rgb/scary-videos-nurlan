import os,sys
D="/home/user/scary-videos-nurlan/audio/"; sys.path.insert(0,D); os.chdir(D)
src=open("make_mix14.py").read(); a=src.index("def boom"); b=src.index("# --- beds"); c=src.index("def crk"); d=src.index("S0=lambda")
import numpy as np
from dsp import *
import sfx_gen as G, instruments as I
r=rng(91); DUR=134/24; N=ns(DUR); S=np.zeros((2,N)); R=np.zeros((2,N)); X=lambda T:max(0.,float(T))
def ev(x,t,lufs,p=0.,wet=.2,buf=S):
    t=X(t); x=norm_to(x if np.ndim(x)==2 else pan(x,p),lufs); k=N-ns(t)
    if k<=0: return
    x=x[:,:k]; place(buf,x,t); place(R,x,t,wet)
exec(src[a:b]); exec("\n".join(l for l in src[c:d].split("\n") if not l.startswith("C=")))
F=lambda f:f/24
room=lp(colored(N,r,2),240); ev(room,0,-36,wet=0); hum=np.sin(TAU*50*tt(DUR))+.4*np.sin(TAU*100*tt(DUR)); ev(hum,0,-38,wet=0)
# it is already there: a hit, then breathing far too close
deep(0,-12,2.4,34); ev(sting(.5,[233,247,349,370],.02)[::-1],0,-20,wet=.6); breath(.25,-19,.75,.1,0); breath(1.35,-20,.7,.1,1)
def bone(t,l):
    for i in range(3): ev(click(r.uniform(700,1500),.04),t+i*r.uniform(.018,.05),l-i*2,.1,.25)
for f,l in ((14,-20),(19,-17),(24,-16),(29,-18),(34,-15),(39,-17)): bone(F(f),l)
swell(F(60),1.6,-15,(110,116.5,233,247,349,370,494)); ev(creak(1.1,20,55),F(30),-21,.1,.3)
for f in (60,61,63,65,100,102,104): flick(F(f),-18)
for i in range(5): ev(step(1.2),F(62)+i*.085,-17-i*2.6,.15*i,.5)
# empty. too quiet. then door B
ev(creak(1.45,16,42),F(68),-16,.45,.6); ev(heart(),F(70),-20,wet=0); ev(heart(),F(86),-18,wet=0); breath(F(92),-20,.45,-.2,0); bone(F(99),-17)
# LOUD
t0=F(104); sc=1.25; q=tt(sc); f0=560*(1+.25*np.exp(-q/.08))*(1+.05*np.sin(TAU*27*q)+.04*r.standard_normal(1)); voice=sum(np.sin(k*phase(f0))/k**.7 for k in range(1,14)); voice=voice*(.55+.45*np.sin(TAU*38*q))+1.6*bp(r.standard_normal(len(q)),900,6500); voice=np.tanh(1.5*voice/np.std(voice))
ev(fades(voice,.004,.05),t0,-9,wet=.35); ev(shriek(1.2),t0,-12,wet=.5); ev(boom(30,1.6),t0,-9,0,.4); ev(sting(1.2,[110,117,233,247,349,370],.06)[::-1],t0,-13,wet=.4)
wet=convolve_st(R,make_ir(2.0,9)); wet=norm_to(wet,integrated(S)-9,"i"); dk=np.ones(N); k=ns(t0); dk[k-ns(.13):k]=.12
y=(S+wet)*dk*curve(N,[(0,1),(DUR-.02,1),(DUR,0)]); y*=dbg(-14-integrated(y)); g=10**(-3/20); y=np.where(np.abs(y)>.6,np.sign(y)*(.6+(g-.6)*np.tanh((np.abs(y)-.6)/(g-.6))),y)
write_wav("/home/user/scary-videos-nurlan/real/o/clip.wav",y); print("LUFS",integrated(y),"TP",true_peak(y),y.shape[1]/SR,"per half second dB",[round(float(20*np.log10(y[:,i:i+SR//2].std()+1e-9))) for i in range(0,N-SR//4,SR//2)])
