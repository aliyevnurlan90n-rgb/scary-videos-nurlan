from sets import *; import json
FPS=24; ENV=json.load(open("/home/user/scary-videos-nurlan/src/env16.json")); sc=lambda *a,**q:face("scared",*a,**q); q1=lambda x:round(x,1)
P_=lambda a,b,t:max(0.,min(1.,(t-a)/(b-a))); BIS,LIE,EN,LUN=30.911,34.868,42.454,13.196
CL,WM,RD=(.55,.70,1),(1,.74,.48),(1,.30,.24)
def hands(l=None,r=None): return [l or ((-.29,.015,.63),(-.255,-.03,.40)),r or ((.29,.015,.63),(.255,-.03,.40))]
def fear(j=0,z=0): return [((q*.27,-.08,.62),(q*.10+.006*j,-.235,.79+z+.006*j)) for q in (-1,1)]
def talk(t): return (int((t)*8.5)%2)==0
def cs(t,k=.006,s=0): return V((k*nz(t*1.9,1+s),0,k*nz(t*2.2,2+s)))
# ---------------------------------------------------------------- 5.47-13.4 under the bed
class BedS(Bed):
    def at(s,t):
        H,M=s.H,s.M; M.sc=.95; M.pose(far); tr=nz(t*9,3); aim(s.key,(-.35,-1.35,.62),(-.05,-.2,.28)); s.key.data.energy=9; s.key.data.size=.3; s.key.data.color=(.66,.78,1); s.fill.data.energy=9; s.moon.data.energy=60; a=5.469; s.c.data.lens=25
        if t<6.95:
            q=1-(1-P_(a-.14,a+.75,t))**2.2; x=lerp(-1.15,-.03,q); w=math.sin(t*13)*(1-q); br=math.sin(t*6)*(.4+.6*q); s.lie(H,x,-.15+.02*br*q,0,(.10*w+.03*tr,.02*br,-.05*w),sc(look=(0,0) if t<6.3 else (q1(.8*math.sin((t-6.3)*7)),0)),[((q_*.30,-.05,.86+.05*q_*w),(q_*.17,-.12,1.08+.13*q_*w)) for q_ in (-1,1)],breath=br); s.key.data.energy=12
            aim(s.c,V((lerp(-.10,0,q),lerp(-1.62,-1.24,P_(a,6.95,t)),.27))+cs(t),(lerp(-.25,0,q),0,.30),2*(1-q)); return
        if t<8.35: # dark. two eyes open beside you
            e=sm(7.22,7.52,t); bl=.95 if 8.0<t<8.09 else 0; s.key.data.energy=2.6; s.fill.data.energy=5; s.moon.data.energy=18; s.lie(H,-.25,-.15,0,(.03*tr,.01*tr,0),sc(look=(0,0) if t<7.8 else (.5,0),lid=1 if 7.0<t<7.08 else 0),fear(tr),breath=math.sin(t*6)); s.lie(M,.33,lerp(.24,.10,sm(7.5,8.35,t)),0,(.10,0,lerp(.35,.12,sm(7.4,8.3,t))),face("m",lid=q1(max(1-e,bl)),mono=True),glow=9*(e>.02)); aim(s.c,V((.02,lerp(-1.28,-1.12,P_(6.95,8.35,t)),.28))+cs(t,.004),(.04,0,.31)); return
        if t<10.70:
            tn=sm(8.95,9.35,t); g=q1(sm(9.55,10.05,t)); k=eo((t-9.92)*1.5); off=t>10.62; s.lie(H,-.25-.03*tn,-.15,0,(.035*tr*(1+tn),.02*tr,.55*tn),sc(look=(q1(.95*sm(8.5,8.8,t)),0)),fear(tr),breath=math.sin(t*8))
            s.lie(M,lerp(.35,.29,k),lerp(.10,-.10,sm(8.6,10.2,t)),0,(.12-.28*sm(9.5,10.3,t),.0,-.35*sm(9.0,9.6,t)*(1-g*.6)),face("m",grin=g,mono=True),[((-.44,-.02,lerp(.86,1.0,k)),(lerp(-.30,-.56,k),-.12-.05*k,lerp(1.02,1.17,k))),((.34,-.05,.86),(.26,-.12,1.10))],glow=0 if off else 9)
            s.key.data.energy=0 if off else 7+3*g; s.fill.data.energy=0 if off else 10; s.moon.data.energy=0 if off else 50; aim(s.c,V((.05,lerp(-1.22,-1.06,P_(8.35,10.7,t)),.29))+cs(t),(.05,0,.32),-2*k); return
        if t<LUN: # it turns its head to you
            w=sm(11.6,LUN,t); h=sm(10.85,11.55,t); tw=(1 if nz(int(t*12)*3.7,2)>.25 else 0)*(.14 if int(t*12)%2 else -.14)*w; s.lie(H,-.30,-.15,0,(.04*tr*(1+w),.02*tr,.5),sc(look=(.95,0)),fear(tr),breath=math.sin(t*9)); s.lie(M,lerp(.30,.20,w),lerp(-.10,-.34,w),0,(lerp(-.16,-.55,w)+tw,-.02,lerp(-.75,0,h)),face("m",grin=q1(lerp(.5,1,h)),mono=True),[((-.42,-.02,.90),(-.30,-.10,1.12)),((.36,-.04,.88),(.30,-.12,1.14))],glow=9)
            s.key.data.energy=9; s.key.data.color=mix((.66,.78,1),(1,.55,.45),w); aim(s.c,V((.06,lerp(-1.24,-1.14,w),.30))+cs(t,.006+.008*w),(lerp(.04,.10,w),0,.33),-5*w); return
        q=min(1,(t-LUN)/.17); H.pose(far); s.lie(M,.06*nz(t*40,1),lerp(-.34,-.78,q*q),0,(-.25+.1*nz(t*40,2),0,0),face("m",grin=1.,mono=True),[((-.42,-.02,.95),(-.42,-.10,1.25)),((.42,-.02,.95),(.42,-.10,1.25))],glow=10); s.key.data.energy=14; aim(s.c,(.03*nz(t*50,3),-1.22,.31+.03*nz(t*50,4)),(.04,0,.33),5*nz(t*30,5))
# ---------------------------------------------------------------- 15.04-16.63 the run
class RunS(Set):
    def build(s):
        s.D=hall(); s.H=hero(); s.M=monster(); s.key=light("SPOT",(0,1.75,2.35),150,spot_size=math.radians(76),spot_blend=.75,shadow_soft_size=.045,color=(1,.80,.56)); s.fill=light("AREA",(-.7,.9,.55),3.2,to=(0,3,.95),size=.8,color=CL); s.back=light("AREA",(0,3.3,2.45),0,to=(0,3.5,.6),size=.6,color=(1,.55,.3)); s.rim=light("AREA",(0,3.42,2.3),16,to=(0,1,.8),size=.5,color=(.5,.68,1))
        for o in bpy.data.objects:
            if o.type=="MESH" and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith("blood"): o.hide_render=True
    def at(s,t):
        a=15.043; u=t-a; ph=u*2.7; y=2.25-1.62*u; w=math.sin(ph*2*math.pi); rs=15.92; off=any(x<t<x+.07 for x in (rs-.22,rs-.08)); fl=.12 if off else 1; lk=sm(15.62,15.80,t)*(1-sm(16.05,16.2,t)); s.H.pose((-.15+.04*w,y,.035*abs(w)),0,(.07*w,.10,.75*lk),(.025*w,-.10),0,[((q*.30,.05-.14*q*w,.60),(q*.20,-.12-.20*q*w,.64+.06*q*w)) for q in (-1,1)],ph%1+1e-4,0,face("open" if t>16.1 or t<15.4 else "scared",look=(.9 if lk>.4 else 0,0)))
        if t>rs: v=t-rs; ph2=v*2.6; w2=math.sin(ph2*6.283); s.M.pose((.40+.06*w2,2.9-2.1*v,.03*abs(w2)),0,(.20*w2,.14,0),(.05*w2,-.16),0,[((q*.34,-.10,.66),(q*.30,-.40-.08*q*w2,.62)) for q in (-1,1)],ph2%1+1e-4,0,face("m",grin=q1(sm(rs,rs+.35,t)),mono=True),9)
        else: s.M.pose(far)
        aim(s.key,(.15,y-.55,2.4),(0,y+.05,.8)); s.key.data.energy=95*fl; s.back.data.energy=15*fl; s.fill.location=(-.6,y-1.0,.9); s.fill.data.energy=5*fl; aim(s.fill,(-.6,y-1.0,.9),(0,y,.95)); s.rim.data.energy=18*fl; aim(s.c,V((-.02+.02*math.sin(ph*6.283+1),y-1.32,1.10+.018*math.cos(ph*12.566)))+cs(t,.01),(.07,y+.6,1.02),2.2*math.sin(ph*6.283))
# ---------------------------------------------------------------- the brother's room
def duo_state(t,q): # q -1: closet, 1: door. both always do the same thing at the same time -> face, head, lean, arms
    tr=nz(t*9,3)
    if t<34.783:
        sp=t-BIS; re=t-32.50; op=0<sp<.24 or .33<sp<.60 or 0<re<.17 or .26<re<.5 or 0<t-33.36<.15 or .24<t-33.36<.42; g=sm(33.9,34.7,t); ti=.16*sm(31.62,32.1,t)-.32*sm(32.42,33.0,t)+.10*sm(33.5,34.2,t); lid=1 if q>0 and (30.74<t<30.82 or 32.1<t<32.17) else 0
        return (face("evil",grin=q1(g)) if g>.05 else face("open") if op else face("blank",lid=lid)),(ti,.03+.05*g,0),(0,-.03*g),hands()
    if t<35.82:
        sp=t-LIE; pt=eo((sp+.09)*1.5); y=0<sp<.92; j=nz(t*22,q+4)*math.exp(-max(0,sp)*1.5); m=1 if q<0 else -1; arm=((m*.30,-.16,.80),(m*lerp(.27,.50,pt),lerp(-.05,-.30,pt),lerp(.5,.93,pt))); return face("yell" if y and int(sp*11)%3 else "evil",look=(.8*m,0)),(-m*.10+.06*j,.05+.04*j,m*.35*pt),(m*.03*pt,-.05*pt),hands(*( (None,arm) if m>0 else (arm,None)))
    if t<38.28: return sc(look=(q1(.5*math.sin(t*3)),0),lid=1 if q>0 and (36.18<t<36.26 or 37.75<t<37.83) else 0),(.05*math.sin(t*2)+.02*tr,-.04,0),(0,0),[((q_*.30,-.13,.62),(q_*(.172+.004*tr),-.36,.800+.006*tr)) for q_ in (-1,1)]
    return None
class RoomS(Room):
    def at(s,t,half=False):
        s.hide(); B,H=s.B,s.H; tr=nz(t*9,3); s.g.rotation_euler=(0,.05*math.sin(t*1.25),0); s.g.location=(.05*math.sin(t*.9),0,0); s.c.data.lens=25; s.moon.data.color=CL; s.moon.data.energy=620; s.fill.data.energy=17; s.fill.data.color=(.42,.56,1); aim(s.moon,(-2.0,-1.6,2.2),(.8,3,1.0)); aim(s.fill,(1.6,.4,2.3),(.4,3,.8)); s.key.data.shape="SQUARE"; s.key.data.size=.35; K=lambda p,q,e,c=(.72,.82,1):(aim(s.key,p,q),setattr(s.key.data,"energy",e),setattr(s.key.data,"color",c))
        if half:
            fc,hd,bd,ar=duo_state(t,-1) or (None,)*4; s.doors(1.45,1.45); x=.77
            if t>40: k=.5+.5*math.sin(t*7); hrt=.05*math.exp(-((t*1.0)%1)*6); fl=.35 if t>EN-.9 and int(t*14)%5==0 else 1; B.pose((x,3.08,0),0,(.04*math.sin(t*3),.05,0),(0,-.04),0,hands(None,((.30,-.12,.70),(.20,-.34,.86+.07*k))),0,0,sc()); K((x-.25,1.3,.35),(x,3,1.0),16*fl,RD); s.moon.data.energy=160*fl; s.inn.data.energy=1; aim(s.c,(x,1.62-hrt,.88),(x,3,.86)); return
            B.palm=(1,1) if t>=35.82 else (0,0); B.pose((x,3.08,0),0,hd,bd,math.sin(t*2),ar,0,0,fc); B.palm=(0,0)
            if t<34.783: K((x-.35,1.2,2.0),(x,3,.95),20,(.8,.88,1)); s.moon.data.energy=260; z=.10*P_(30.67,34.78,t)+.16*sm(BIS-.03,BIS+.08,t)*(1-sm(BIS+.5,BIS+.9,t)); aim(s.c,V((x,1.60+z,.89))+cs(t,.004),(x,3,.86+.10*z))
            elif t<35.82: j=math.exp(-max(0,t-LIE)*2)*.03; K((x-.3,1.4,.5),(x,3,1.0),20,(1,.42,.32)); s.moon.data.energy=140; aim(s.c,(x+.06+j*nz(t*30,1),1.50,.88+j*nz(t*30,2)),(x+.08,3,.85))
            else: # the torch goes down and up over him
                k=sm(36.25,36.65,t)-sm(37.65,38.05,t); z=lerp(1.06,.74,k); xx=.07*math.sin((t-36.25)*3.4)*k; K((x,1.3,z+.25),(x,3,z),0); s.moon.data.energy=70; s.fill.data.energy=6; s.torch.data.energy=62; aim(s.torch,(x+.10,1.45,z+.22),(x+xx+.02*nz(t*2,4),2.85,z)); pu=P_(35.82,38.28,t); aim(s.c,V((x,lerp(1.72,1.84,pu),.93))+cs(t,.005),(x,3,.86))
            return
        if t<17.77: k=P_(16.633,17.77,t); s.doors(0,0); aim(s.moon,(1.5,-1.9,2.3),(-1.15,1.8,.55)); s.moon.data.energy=900; s.fill.data.energy=22; aim(s.fill,(.8,-.3,2.3),(-1.3,2,.6)); aim(s.c,V((lerp(.95,.72,k),lerp(-1.05,-.60,k),1.50))+cs(t,.012),(lerp(-.62,-.72,k),1.8,lerp(.62,.40,k)),1.5-3*k); return
        if t<19.49:
            o=18.43; an=.60*sm(o,o+.85,t)+.012*math.sin(t*34)*(o<t<o+.9); s.doors(an,an*.8); k=P_(17.77,19.49,t); e=sm(18.95,19.1,t)*(0.08 if 19.26<t<19.33 else 1); K((.3,.8,1.9),(.77,3,1.0),7)
            for i,o_ in enumerate(s.eyes): o_.location=(.80+(.062 if i else -.062),3.30,1.12) if e>.02 else far; o_.scale=(1,.5,max(.06,e))
            aim(s.c,V((lerp(.50,.70,k),lerp(.25,1.45,k*k*(3-2*k)),lerp(1.30,1.18,k)))+cs(t,.008),(.77,3,lerp(1.05,1.10,k))); return
        if t<22.778: # he whispers
            a=19.49; w=20.767; gl=21.29; gb=21.90; i=round((t-ENV["a"])*30); lv=ENV["w"][i] if 0<=i<len(ENV["w"]) else 0; an=lerp(.52,.88,eo((t-a)*.9)); s.doors(an,an); sh=eo((t-gl+.1)*1.3); x=lerp(.86,.77,eo((t-a)*.8)); lk=(-.85 if gl<t<gb else 0,0); fc=face("blank") if t>22.66 else face("open" if lv else "scared",look=lk,lid=0)
            B.pose((x,3.20-.06*sm(w,w+.4,t),0),0,(lerp(.22,.02,eo((t-a)*.9))+.02*tr,.04*sm(w,w+.3,t),-.30 if gl<t<gb else 0),(0,-.03*sm(w,w+.4,t)),math.sin(t*5),hands(((-.33,-.12,.66),(-.30,-.30,.66)),((lerp(.29,.30,sh),lerp(.0,-.20,sh),lerp(.63,.80,sh)),(lerp(.255,.015,sh),lerp(-.03,-.385,sh),lerp(.40,1.012,sh)))),0,0,fc)
            K((.35,1.5,1.75),(.77,3.1,.98),15); s.inn.data.energy=1.5; k=P_(a,22.778,t); fh=s.B.hands[1].location; fk=sm(.35,.80,sh); s.fing.scale=(max(.001,fk),max(.001,fk),3.0*max(.001,fk)); s.fing.location=(x+fh[0]*.86-.001,3.20-.06*sm(w,w+.4,t)+fh[1]*.86-.018,fh[2]*.86+.068-.03*(1-fk)) if fk>.02 else far; aim(s.c,V((lerp(1.00,.84,k),lerp(1.78,2.14,k),1.10))+cs(t,.006),(.77,3.15,lerp(1.00,1.03,k)),2-4*k); return
        if t<24.156: # the phone
            a=22.778; bz=23.47; on=t>bz; b=nz(t*60,1)*math.exp(-((t-bz)%.5)*5) if on else 0; up=1-eo((t-a)*1.4); s.doors(.6,.6); s.hh.location=(0,0,0); s.ph.location=(.30+.0016*b,1.10,1.185-.16*up); s.ph.rotation_euler=(-.10-.5*up,.05+.02*b+.25*up,0); s.scr.data.materials[0]=s.sm[1 if on else 0]; s.phl.data.energy=.35 if on else .03; K((.1,.4,1.8),(.3,1.1,1.1),2.0); aim(s.c,V((.30,.905,1.195))+cs(t,.0015),(.302,1.10,1.186)); s.c.data.lens=26; return
        if t<30.671: # you ask them both
            k=P_(28.383,30.671,t); ask=29.65; s.doors(1.30,1.30); B.pose((.80,3.12,0),-.1,(0,.02,0),(0,0),0,hands(((-.33,-.12,.66),(-.30,-.28,.66))),0,0,face("blank")); side=1 if int((t-28.383)/.55)%2 else -1; ta=ask<t<30.55; fc=face("open") if ta and talk(t) else sc(look=(0 if ta else .75*side,0),lid=1 if 28.6<t<28.67 else 0)
            hx,hy=-.05,1.50; px,py,pz=.17,.96,.76; s.ph.scale=(1.9,1.9,1.9); s.hh.location=(0,40,0); H.pose((hx,hy,0),.12,(.06*side*(not ta)+.02*tr,.02,.18*side*(not ta)),(0,-.02),math.sin(t*6),hands(None,((.40,-.16,.66),((px+.05-hx)/.86,(py+.05-hy)/.86,(pz-.13)/.86))),0,0,fc); s.ph.location=(px,py,pz+.003*tr); s.ph.rotation_euler=(-.05,.04,.10); s.scr.data.materials[0]=s.sm[2]; s.phl.data.energy=.12; K((-.6,-.3,1.9),(0,1.45,.95),13); s.inn.data.energy=2.5; aim(s.c,V((lerp(.44,.38,k),lerp(-.42,-.18,k),1.08))+cs(t),(.30,2,.93)); return
        if t<39.6: # A: the closet
            k=P_(38.28,39.55,t); an=lerp(.45,1.35,sm(0,1,k)); s.doors(an,an); b=.5+.5*math.sin((t-38.28)*8); B.palm=(0,1); B.pose((.77,3.16,0),0,(-.10+.04*math.sin(t*4),.05,0),(0,-.05),0,hands(None,((.30,-.14,.72),(.17,-.36,.84+.09*b))),0,0,sc()); B.palm=(0,0); K((.3,1.3,.4),(.77,3.1,.95),17,RD); s.moon.data.energy=230; s.fill.data.energy=7; s.inn.data.energy=3; s.inn.data.color=RD; aim(s.c,V((.62,lerp(.70,1.62,k),1.10))+cs(t,.008),(.77,3,1.0),1.5-3*k); return
    def build(s): super().build(); s.torch=light("SPOT",far,0,spot_size=math.radians(21),spot_blend=.35,shadow_soft_size=.01,color=(1,.93,.80))
    def hide(s): super().hide(); s.torch.data.energy=0; s.fing.location=far; s.ph.scale=(1,1,1); s.inn.data.color=(1,.72,.45)
# ---------------------------------------------------------------- the front door
class PorchS(Porch):
    def build(s): super().build(); s.torch=light("SPOT",far,0,spot_size=math.radians(21),spot_blend=.35,shadow_soft_size=.01,color=(1,.93,.80))
    def at(s,t,half=False):
        B=s.B; tr=nz(t*9,3); s.torch.data.energy=0; s.c.data.lens=25; s.por.data.energy=62; s.por.data.color=(.86,1,.88); s.fill.data.energy=5; s.fill.data.color=(.6,.9,.8); aim(s.fill,(0,-.4,1.0),(0,2,.9)); s.rim.data.energy=45; s.lamp.data.energy=1500; s.por.location=(.25,-.1,2.35); aim(s.por,(.25,-.1,2.35),(0,1.4,.6))
        if half:
            fc,hd,bd,ar=duo_state(t,1) or (None,)*4; y=1.42; c0=-.04
            if t>40: k1=.5+.5*math.sin(t*14); hrt=.05*math.exp(-((t*1.0)%1)*6); fl=.35 if t>EN-.9 and int(t*14)%5==0 else 1; B.pose((0,y-.03,0),0,(.05*math.sin(t*9),.04,0),(.02*math.sin(t*14),-.04),0,[((q*.32,-.12,.84),(q*.20,-.34-.08*(k1 if q<0 else 1-k1),1.02)) for q in (-1,1)],0,0,face("open") if int(t*7)%3 else sc()); s.por.data.energy=14*fl; aim(s.fill,(.2,-.3,.35),(0,1.4,1.0)); s.fill.data.energy=13*fl; s.fill.data.color=RD; aim(s.c,(0,c0+.0-hrt,.88),(0,1.4,.86)); return
            B.palm=(1,1) if t>=35.82 else (0,0); B.pose((0,y,0),0,hd,bd,math.sin(t*2),ar,0,0,fc); B.palm=(0,0)
            if t<34.783: s.fill.data.energy=9; z=.10*P_(30.67,34.78,t)+.16*sm(BIS-.03,BIS+.08,t)*(1-sm(BIS+.5,BIS+.9,t)); aim(s.c,V((0,c0-.02+z,.89))+cs(t,.004),(0,1.4,.86+.10*z))
            elif t<35.82: j=math.exp(-max(0,t-LIE)*2)*.03; s.por.data.energy=18; aim(s.fill,(.2,-.2,.5),(0,1.4,1.0)); s.fill.data.energy=15; s.fill.data.color=(1,.42,.32); aim(s.c,(-.06+j*nz(t*30,1),c0-.12,.88+j*nz(t*30,2)),(-.08,1.4,.85))
            else: k=sm(36.25,36.65,t)-sm(37.65,38.05,t); z=lerp(1.06,.74,k); xx=.07*math.sin((t-36.25)*3.4)*k; s.por.data.energy=9; s.fill.data.energy=1.8; s.torch.data.energy=70; aim(s.torch,(.10,-.21,z+.22),(xx+.02*nz(t*2,4),1.19,z)); pu=P_(35.82,38.28,t); aim(s.c,V((0,lerp(.06,.18,pu),.93))+cs(t,.005),(0,1.4,.86))
            return
        if t<25.591:
            j1,j2=24.77,25.17; i=0 if t<j1 else 1 if t<j2 else 2; x,y=((.40,6.0),(.20,3.5),(.02,2.05))[i]; s.c.data.lens=20; s.rim.location=(x+1.4,y+2,2.2); B.pose((x,y,0 if y<1.9 else -.03),0,((0,.14,-.20)[i],0,0),(0,0),0,None,0,0,face("blank")); aim(s.c,(0,-.42,1.30),(.05,3,1.10),.6*nz(t,3)); return
        if t<26.42: u=t-25.591; B.pose((.01*tr,1.12,0),0,(.05*math.sin(t*3)+.02*tr,.02,.28*math.sin(u*7.5)),(.006*tr,0),math.sin(t*8),fear(tr),0,0,sc(look=(q1(.9*math.sin(u*7.5)),0),lid=1 if .42<u<.49 else 0)); aim(s.c,(0,-.10,1.10),(0,1.3,1.0)); return
        if t<27.08: u=t-26.42; w=math.sin(u*11); B.pose((.018*w,1.12,.004*abs(w)),0,(0,0,0),(0,0),0,None,.02*w+1e-4,0,sc()); s.fill.data.energy=12; aim(s.fill,(.2,-.1,.7),(0,1.1,.1)); aim(s.c,V((.03,lerp(.26,.44,u/.66),.38))+cs(t,.008),(0,1.08,.12),3); return
        if t<28.4: # begging
            u=t-27.08; b=max(0,1-((u)%.52)/.14) if u>.06 else 0; B.pose((.008*tr,1.02-.05*b,0),0,(.07*math.sin(t*5),.10+.05*b,0),(0,-.07-.03*b),0,[((q*.27,-.12,.62),(q*.020,-.335,.90+.028*math.sin(t*30))) for q in (-1,1)],0,0,face("open") if int(u/.26)%2==0 else sc()); j=.022*b; aim(s.c,(j*nz(t*30,1),-.08,1.10+j*nz(t*30,2)),(0,1.2,.98),2.5*b*nz(t*30,3)); return
        u=t-39.55; k1=.5+.5*math.sin(u*14); B.pose((0,1.06,0),0,(.06*math.sin(t*8),.08,0),(.02*math.sin(u*14),-.05),0,[((q*.33,-.14,.86),(q*.21,-.34-.12*(k1 if q<0 else 1-k1),1.05)) for q in (-1,1)],0,0,face("open") if int(u*7)%3 else sc()); s.por.data.energy=20; aim(s.fill,(.25,-.3,.45),(0,1.2,1.0)); s.fill.data.energy=13; s.fill.data.color=RD; j=.012*(k1>.85); aim(s.c,V((j*nz(t*30,1),lerp(-.40,-.15,u/1.2),1.10+j*nz(t*30,2)))+cs(t),(0,1.2,.98))
JOB={"bed":(BedS,[(131,322,"")]),"run":(RunS,[(361,399,"")]),"room":(RoomS,[(399,580,""),(681,736,""),(919,949,""),(736,919,"L"),(978,1019,"L")]),"porch":(PorchS,[(580,681,""),(949,978,""),(736,919,"R"),(978,1019,"R")])}
if __name__=="__main__": # full.py <set> <width> <spp> <thr> <outdir> [times or 'all']
    k,w,spp,thr,D=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),sys.argv[5]; cls,rg=JOB[k]; want=None if sys.argv[6]=="all" else {int(float(x)*FPS) for x in sys.argv[6].split(",")}; S=cls(w,spp,thr); os.makedirs(D,exist_ok=True)
    for a,b,h in rg:
        for f in range(a,b):
            p=f"{D}/{f:04d}{h}.jpg"
            if (want is not None and f not in want) or os.path.exists(p): continue
            t0=time.time(); S.s.render.resolution_x=w//2 if h else w; S.at((f+.5)/FPS,True) if h else S.at((f+.5)/FPS); S.s.cycles.seed=f; S.s.render.filepath=p; bpy.ops.render.render(write_still=True); print("F",f,h,round(time.time()-t0,1),flush=True)
