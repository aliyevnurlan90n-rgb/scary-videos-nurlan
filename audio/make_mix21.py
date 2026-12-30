# part 3 sound: same tools as before, new events. No electric flicker sounds any more
import os,json; os.chdir("/home/user/scary-videos-nurlan/audio"); _s=open("make_mix16.py").read(); _h=_s[:_s.index("S0=lambda i:A_(i)")].replace("timing16.json","timing21.json").replace("../voice/p16.wav","../voice/p21.wav").replace("os.path.dirname(os.path.abspath(__file__))",'"/home/user/scary-videos-nurlan/audio"'); exec(_h)
K=json.load(open("../src/cut20.json"))
def crack(t,l,p=0.,n=4,hi=1.): [ev(modal(.06,[(900*hi*(1+.35*i),1,.005),(2300*hi,.6,.003),(260,.9,.012)],r),t+i*.028+.01*(i%2),l-i*1.2,p,.35) for i in range(n)]
def whoosh(t,l,d=.45,p=0.): n=ns(d); q=np.arange(n)/n; ev(fades(bp(r.standard_normal(n),180,2600)*np.exp(-((q-.62)/.2)**2),.02,.05),t-d*.62,l,p,.35)
def slam(t,l,p=0.): ev(boom(62,.7),t,l,p,.55); ev(boom(120,.25),t,l-3,p,.4); ev(bp(r.standard_normal(ns(.12)),200,3800)*np.exp(-tt(.12)/.02),t,l-3,p,.5)
def drip(t,l): x=tt(.25); ev(np.sin(phase(1500+900*np.exp(-x/.02)))*np.exp(-x/.035),t,l,.5,.8)
def steps(a,b,l,rate,p=0.,heavy=0):
    t=a; k=0
    while t<b: ev(step(1.2),t,l,p+(-1)**k*.12,.4); heavy and ev(boom(60,.35),t,l+1,p,.5); t+=1/rate; k+=1
# hook: a hand hits the glass, five ticks, and one too many
slam(.085,-11.5); ev(boom(34,2.0),.10,-13,0,.5); ev(ding(2100,.25),.09,-24,.2,.5); ev(creak(.5,300,520),.55,-31,.3,.4); swell(C(1,0)-.05,1.2,-24)
for k in range(5): q=C(1,k)-.03; ev(click(1500+140*k,.05),q,-17.5+k*.7,.15,.35); ev(boom(70-3*k,.5),q,-21+k*.9,0,.4); crack(q,-30,.2,2)
six=A_(2)-.04; ev(heart(),C(1,4)+.22,-19,wet=0); crack(six-.25,-14.5,.15,7,.8); ev(boom(31,2.2),six-.03,-13,0,.4); ev(sting(.7,[110,117,233,247],.05)[::-1],B_(2)-.05,-18,wet=.6)
mo=K["morph"]; swell(K["cl1"]-.06,K["cl1"]-mo+.35,-16.5,(110,116.5,233,247,349,370,494)); ev(fades(bp(colored(ns(.8),r,.6),200,2400)*signal_saw(tt(.8),38),.05,.2),mo,-23,0,.4); ev(boom(29,1.8),mo+.55,-13,0,.6); breath(mo+.3,-24,.8,-.2,0); whoosh(K["cl1"],-19)
# A: the closet
ev(creak(K["cl2"]-K["shut"]-.1,34,90),K["shut"],-18,.1,.7); slam(K["cl2"]-.27,-17); ev(click(900,.08),K["cl2"]-.02,-19,.1,.4); deep(K["cl2"],-20,2.4,30)
for i,q in enumerate(np.arange(K["cl2"]+.2,A_(19)-.2,.52)): breath(q,-30,.4,-.4,i%2==0)
for q in np.arange(K["cl2"]+.3,K["lun"]-.2,.8): ev(heart(),q,-23,wet=0)
swell(K["lun"]-.01,1.5,-18,(110,116.5,233,247,349,370,494)); ev(shriek(.5),K["lun"],-12.5,wet=.6); ev(boom(30,1.8),K["lun"]+.04,-10.5,0,.6)
# back
n_=ns(K["en"]-K["rw"]); q=np.arange(n_)/SR; ev(fades(bp(r.standard_normal(n_)*(.5+.5*np.sin(phase(18+30*q))),700,6000)+.25*np.sin(phase(900+1500*np.abs(np.sin(q*9)))),.03,.1),K["rw"],-25,0,.1); ev(click(700,.08),K["rw"]-.08,-18)
# B: the front door
for q in np.arange(K["en"]+.06,K["doorop"]-.05,.17): ev(click(520,.06),q,-24,.1,.3); ev(step(),q,-25,.1,.4)
slam(K["doorop"]+.02,-15); ev(creak(.5,60,140),K["doorop"],-24,-.2,.5); n_=ns(2.2); ev(fades(lp(colored(n_,r,1),900),.1,.8),K["doorop"],-29,wet=0); steps(K["doorop"]+.12,K["fall"]-.15,-21,5.6); slam(K["fall"],-13.5); ev(fades(bp(colored(ns(.5),r,.6),200,1600),.01,.35),K["fall"]+.05,-26,0,.3)
for i,q in enumerate(np.arange(K["fall"]+.35,K["out"],.34)): breath(q,-27,.3,0,i%2==0)
# it comes out too
ev(creak(1.0,28,84),K["closet"],-15.5,.1,.8); deep(K["closet"]+.1,-15.5,2.2,33); steps(K["walk"]+.05,K["gr"]-.75,-20,2.7,0,1); swell(K["gr"],1.6,-20); crack(K["gr"]-.72,-15.5,.1,5,.7)
whoosh(K["grab"],-15,.35,.3); slam(K["grab"]+.02,-14,-.1); ev(shriek(.25),K["grab"]+.03,-20,wet=.5)
for q in np.arange(K["grab"]+.35,K["free"]-.1,.3): ev(creak(.2,90,170),q,-27,0,.3)
crack(K["free"],-17,-.1,3,1.2); whoosh(K["free"]+.12,-18,.35,-.3)
steps(K["run"]-.1,K["b1"]+.1,-17.5,5.8); steps(K["run"]+.05,K["b1"]+.15,-18,4.4,.1,1); swell(K["b1"]+.15,1.0,-18,(110,116.5,233,247,349,370))
# the bathroom
slam(K["b1"]+.17,-11.5); q=C(10,1)+.08; ev(click(1300,.07),q,-13.5,-.2,.4); ev(click(620,.09),q+.06,-15,-.2,.4)
for i,q in enumerate(K["bangs"][1:]): slam(q,-17.5-.8*i,-.45); ev(creak(.12,200,300),q+.05,-31,-.4,.3)
for i,q in enumerate(np.arange(K["b1"]+.5,K["b3"]-.2,.42)): breath(q,-29,.36,.1,i%2==0)
q=K["b2"]+.4
while q<K["end"]-.4: drip(q,-29); q+=1.37
f5=C(12,5)-.08
for i in range(5): ev(click(1500+140*i,.05),f5+.03*i,-23,.1,.35)
ev(boom(60,.6),f5,-20); ev(I.musicbox(440*2**((77-69)/12),.7,r),K["b4"]+.1,-27,.25,.8,M)
for k in range(5): q=C(14,k)-.03; ev(click(1500+140*k,.05),q,-18.5+k*.6,.15,.35); ev(heart(),q,-20+k*.8,wet=0)
s2=A_(15)-.04; crack(s2-.27,-13.5,.1,8,.75); ev(boom(30,2.4),s2-.03,-12.5,0,.4); ev(sting(.9,[110,117,233,247],.05)[::-1],B_(15)-.05,-17.5,wet=.6); x=tt(1.6); ev(fades(np.sin(TAU*3900*x),.02,1.2),s2+.1,-33,wet=0)
for q in np.arange(s2+.55,K["b6"]-.1,.6): ev(heart(),q,-19.5,wet=0)
for q in np.arange(K["b7"],K["end"]-.3,.5): ev(heart(),q,-20,wet=0)
for q_,f_ in ((.5,880),(1.02,1174.7)): ev(click(1500,.06),C(18,3)-.05+q_,-25,.1,.1); ev(ding(f_,.4),C(18,3)-.05+q_+.02,-27,.1,.2)
EN=K["end"]
for i in range(3): ev(click(2300,.05),EN-3+i,-19+i,0,.3)
swell(EN-.04,2.6,-17,(110,116.5,220,233,349,370,494)); ev(creak(.5,46,80),EN-1.2,-25,.35,.6); breath(EN-.8,-23,.7,.35,0)
# one low drone that comes and goes
t=np.arange(N)/SR; dr=np.zeros((2,N))
for f,a in ((32.7,1),(49,.55),(65.4,.45),(69.3,.3),(98,.16),(103.8,.12)):
    for c in (0,1): dr[c]+=a*np.sin(phase(f*(1+.003*smooth_noise(N,r,.25)))+c)*(1+.4*np.sin(TAU*(.05+f/2500)*t+c))
dr+=.06*lp(colored(N,r,1),420)
pts_=[(0,1.2),(.6,.6),(six-.12,.5),(six,1.3),(mo,.9),(K["cl1"]-.05,1.4),(K["cl1"]+.05,.6),(K["cl2"],.8),(A_(19)-.1,.35),(K["lun"]-.08,1.2),(K["lun"]+.1,1.0),(K["dead"]+.3,.05),(K["rw"],.05),(K["en"]+.1,.7),(K["fall"],1.),(K["out"]+.1,.4),(K["closet"]+.2,1.0),(K["gr"]-.1,1.2),(K["free"],1.),(K["run"]+.2,1.4),(K["b1"]+.1,1.0),(K["b1"]+.5,.4),(K["b3"],.35),(K["b4"],.5),(s2-.1,.7),(s2,1.4),(s2+.9,.4),(K["b5"]+.1,.15),(K["b6"],.5),(K["b7"],.8),(EN-.05,1.5),(max(DUR,EN+.01),1.2)]
pts_=[p for i,p in enumerate(pts_) if i==0 or p[0]>pts_[i-1][0]+.001]; M+=norm_to(dr*curve(N,pts_),-25,"i")
wet=convolve_st(R,make_ir(2.0,9)); wet=norm_to(wet,integrated(S)-9,"i"); env=np.sqrt(lp(v**2,6,1).clip(0)); duck=1-.42*np.clip(env/.07,0,1); end=curve(N,[(0,1),(DUR-.03,1),(DUR,0)])
vw=sum(curve(N,[(l["a"]-.02,0),(l["a"],1),(l["b"],1),(l["b"]+.05,0)]) for l in TM["lines"] if l["whisper"]); vr=convolve_st(v*vw,make_ir(1.1,5)); vr*=.16*np.std(v*vw)/np.std(vr)*2
y=(st(v)+widen(v*vw*.35,r,17,1.)+vr+(S+wet)*(1-.45*np.clip(env/.07,0,1))+M*duck)*end; y*=dbg(-14-integrated(y)); pk=np.abs(y).max(); g=10**(-3.7/20); y=np.where(np.abs(y)>.6,np.sign(y)*(.6+(g-.6)*np.tanh((np.abs(y)-.6)/(g-.6))),y)
write_wav("mix21.wav",y); print("LUFS",integrated(y),"TP",true_peak(y),"voice",integrated(v),"fx",integrated(S+wet),"music",integrated(M),y.shape[1]/SR)
