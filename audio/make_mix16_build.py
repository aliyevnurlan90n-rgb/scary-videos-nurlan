s=open('make_mix14.py').read()
def cut(a,b,new):
    global s; assert s.count(a)==1,(s.count(a),a); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
for a,b in (('timing14','timing16'),('p14.wav','p16.wav'),('mix14.wav','mix16.wav')): assert s.count(a)==1,a; s=s.replace(a,b)
cut("# 0 it is in the house","# 2-3 under the bed",'''# cold open: two brothers. The smile jumps, dark, then both
bt=C(25,2)-.02; m1=C(25,5)-.1; hm=C(25,8)-.03; qa=C(26,0)-.04; qb=C(26,2)-.04
deep(0,-13.5,2.0,34); ev(sting(.5,[110,117,233,247],.05)[::-1],0,-20,wet=.5); ev(heart(),.42,-19,wet=0)
flick(bt-.03,-20); ev(boom(50,.9),bt,-15,-.4,.5); flick(m1-.03,-20); ev(boom(46,.9),m1,-14.5,.4,.5); swell(hm-.02,.85,-18,(110,116.5,233,247,349,370))
ev(shriek(.3),hm,-14.5,wet=.6); ev(boom(32,1.4),hm+.02,-11.5,0,.6); breath(hm+.3,-24,.6,0,0)
for q,p in ((qa,-.45),(qb,.45)): ev(boom(58,.7),q,-14,p,.4); ev(click(420,.09),q,-24,p,.4)
# 0 it is in the house, and it runs up the stairs
a0=S0(0)-.12; f1=C(0,3)+.02; f2=C(0,5)+.06; deep(a0,-17,1.6,36)
q=a0+.1; i=0
while q<f2-.04:
    p=np.clip((q-a0)/(f2-a0),0,1); ev(step(1.3),q,-24+8*p,(-1)**i*.2,.6); ev(boom(74-10*p,.35),q,-25+8.5*p,(-1)**i*.2,.5); q+=.5/2.1; i+=1
for q in (f1-.16,f1,f1+.12,f2-.2,f2,f2+.12): flick(q,-20)
ev(boom(38,1.8),f2+.14,-11.5,0,.5); ev(sting(.8,[110,117,233,247,349,370],.06),f2+.12,-18,wet=.5); ev(shriek(.4),f2+.16,-20,wet=.6); breath(f2+.45,-23,.7,0,0)
''')
cut("# 4 phone. 5 the hand.","# LOUD 2: the lunge",'''# it turns its head
a7=S0(7)-.95
for i in range(3): ev(creak(.22,50+20*i,120+20*i),a7+.12+i*.3,-26+i,.3,.5); ev(step(),a7+.2+i*.3,-29,.35,.3)
breath(a7+.1,-23,1.0,.5,0); deep(a7,-17,2.2,30); swell(LUN-.02,1.7,-17,(110,116.5,233,247,349,370,494))
''')
cut("# 15 only one is human","# 16 the question","")
cut("# 20 the lights","# 21-24 ten seconds","")
cut("pts_=[","; assert all(",'''pts_=[(0,1.3),(bt,.7),(hm-.05,1.3),(hm+.3,.6),(a0,.9),(f2,1.3),(A_(2)-.1,.6),(A_(3)-.1,.35),(C(3,3),.9),(a7,.5),(A_(7)+.2,1.2),(LUN-.25,1.4),(LUN-.08,.1),(LUN+.1,1.2),(LUN+.7,.05),(A_(8),.05),(A_(9),.6),(rs,1.2),(C(9,7),.5),(o-.1,.15),(C(10,6),.9),(A_(11)-.1,.3),(A_(12),.35),(bz-.3,.08),(bz,.5),(A_(13),.6),(A_(14),1.0),(A_(16)-.1,.4),(B_(16),.25),(BIS-.1,.05),(BIS+.65,.1),(A_(18),.7),(sm_+.4,1.2),(LIE-.4,.4),(LIE-.08,.8),(LIE,.1),(LIE+.95,1.2),(A_(22),.4),(EN-5,.7),(EN-.05,1.5),(EN+.05,.6),(DUR,.5)]''')
open('make_mix16.py','w').write(s)
