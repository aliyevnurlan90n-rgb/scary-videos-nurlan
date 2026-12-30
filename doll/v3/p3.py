# part 3, every scene. Light rules: soft, steady, no flicker. Units metres, camera looks along +y
from sets import *; import json
FPS=24; TM=json.load(open(os.environ.get("TM","/home/user/scary-videos-nurlan/src/timing20.json"))); L_=TM["lines"]; A_=lambda i:L_[i]["a"]; B_=lambda i:L_[i]["b"]; W_=lambda l,k:[w["t"] for w in TM["words"] if w["l"]==l][k]
q1=lambda x:round(x*20)/20; P_=lambda a,b,t:max(0.,min(1.,(t-a)/(b-a))); CL,WM,RD=(.55,.70,1),(1,.80,.58),(1,.36,.30)
sp=lambda u:0. if u<=0 else 1-math.exp(-13*u)*math.cos(20*u) # springs past and settles
eio=lambda a,b,t:sm(a,b,t); sc=lambda *a,**q:face("scared",*a,**q); ev=lambda g,**q:face("evil",grin=q1(max(.05,g)),**q); talk=lambda t,r=8.:int(t*r)%2==0
def hands(l=None,r=None): return [l or ((-.29,.015,.63),(-.255,-.03,.40)),r or ((.29,.015,.63),(.255,-.03,.40))]
def fear(j=0,z=0): return [((q*.27,-.08,.62),(q*.10+.004*j,-.235,.79+z+.004*j)) for q in (-1,1)]
def cs(t,k=.005,s=0): return V((k*nz(t*.9,1+s),0,k*nz(t*1.1,2+s)))
tr=lambda t,s=3:nz(t*6,s)*.7; blink=lambda t,*T:1 if any(a<t<a+.09 for a in T) else 0
CUT=dict(cl1=A_(4)-.10,cl2=A_(5)-.10,lun=B_(19)+.18,dead=B_(19)+.36,rw=A_(6)-.22,en=A_(7)-.14,out=A_(8)-.10,gr=A_(9)-.12,run=W_(9,7)-.08,b1=A_(10)-.12,b2=W_(10,5)-.06,b3=A_(12)-.12,b4=A_(13)-.12,b5=A_(16)-.14,b6=A_(17)-.10,b7=A_(18)-.10,end=B_(18)+.55); C_=CUT
CNT=[W_(1,k) for k in range(5)]; SIX=A_(2); CNT2=[W_(14,k) for k in range(5)]; SIX2=A_(15); MORPH=W_(3,2)-.05
def soft(o,p,q,e,c=None,size=None): aim(o,p,q); o.data.energy=e; c and setattr(o.data,"color",c); size and setattr(o.data,"size",size)
# ---------------------------------------------------------------- your brother's room
class RoomS(Room):
    def build(s):
        super().build(); s.M=monster(); s.R=brother(); s.G=Hand("#e9cdb0","#46603f","#93a284"); s.GM=Hand("#0b090c","#1a0709","#1a0709"); s.key.data.shape="SQUARE"; s.spare=light("AREA",far,0,size=.8)
    def base(s,m=1.):
        s.hide(); s.M.pose(far); s.R.pose(far); s.G.root.location=far; s.GM.root.location=far; [setattr(o,"hide_render",True) for o in s.fp]; s.B.noh=s.M.noh=(0,0); s.B.palm=(0,0); s.c.data.lens=25; s.M.sc=1.0; s.spare.data.energy=0
        soft(s.moon,(-1.7,-1.4,2.3),(.8,3,1.0),430*m,CL); soft(s.fill,(1.0,-.9,1.9),(.6,3,.9),46*m,(.55,.68,1),2.6)
    def at(s,t,v=0): # v=1: the same picture, but he is the monster
        s.base(); B,H,M=s.B,s.H,s.M
        if t<C_["cl1"]: # HOOK. a hand hits the glass, then opens finger by finger
            s.doors(1.75,1.75); k=P_(0,B_(2),t); mo=eio(MORPH-.1,MORPH+.9,t); n=sum(t>=c-.04 for c in CNT); hit=.10; u=t-hit; slam=max(0,1-t/hit) if t<hit else 0; jolt=math.exp(-max(0,u)*9)*(t>=hit)
            fist=eio(.62,1.05,t); ext=[max(1-fist,0)+(sp(t-c+.05) if t>c-.05 else 0) for c in CNT]; wv=eio(.16,.26,t)*(1-eio(.55,.75,t)); ext=[min(1.12,e)-.30*wv*max(0,math.sin(t*17-i*1.0)) for i,e in enumerate(ext)]; at_=lambda c,r:(1-math.exp(-max(0,t-c+.04)*28))*math.exp(-max(0,t-c+.04)*r); hitc=1.5*sum(at_(c,10) for c in CNT)+2.0*at_(SIX,6); g=1.25*(sp((t-SIX+.06)*.75)) if t>SIX-.06 else 0; cl=eio(C_["cl1"]-.55,C_["cl1"]-.1,t); ext=[e*(1-.45*cl) for e in ext]+[1.0]
            six=eio(SIX-.05,SIX+.35,t); hx=.855+.010*math.sin(t*1.7); hy=lerp(2.27,2.10,slam)-.05*cl; hz=.945+.10*slam*0+.010*math.sin(t*2.3)+.014*sum(max(0,1-abs(t-c-.02)/.07) for c in CNT)
            face_=(face("m",grin=1.,mono=True) if v else ev(.10+.10*n+.35*six,look=((.55 if n<5 or t<SIX else 0) if 1.2<t<SIX+.2 else 0,0),lid=0)); ti=-.10+.16*math.sin(t*2.6)*(1-eio(1.0,1.4,t))-.05*(n%2)*(t<SIX)-.42*mo; D=M if v else B; X,Y=.595+.04*mo,3.0-.12*mo
            elb=(( .10,.30,-.36)); hp=((hx-X)/D.sc,(hy-Y+.10)/D.sc,(hz-.14)/D.sc); D.noh=(0,1); D.sq=.10*jolt-.02*six-.035*hitc; D.pose((X,Y,0),.03,(ti,.04+.05*mo+.05*hitc,.10),(-.02,-.06-.05*mo),math.sin(t*2.2),hands(None,((.30,-.10,.70),(.36,-.22,.62))),0,0,face_,glow=8 if v else None); D.sq=0
            (s.GM if v else s.G).pose((hx,hy,hz),(.10-.25*slam+.16*cl,.05*math.sin(t*1.3)-.06*jolt,-.05),ext,((X+.30-hx)/1.25,(Y-.32-hy)/1.25,(.60-hz)/1.25),g,.25*six*math.exp(-(t-SIX)*3) if t>SIX else 0)
            soft(s.key,(.15,1.15,1.75),(.77,2.9,1.0),19 if not v else 9,(1,.90,.80) if not v else (.6,.72,1),1.0); s.inn.data.energy=0; s.moon.data.energy=330 if not v else 190; s.fill.data.energy=40 if not v else 24
            aim(s.c,V((.825-.285*mo,1.68+.09*k+.10*mo-.03*jolt+.022*hitc,1.02+.03*mo))+V((.012*jolt*nz(t*30,1),0,.012*jolt*nz(t*30,2)))+cs(t,.003),(.825-.300*mo,3,1.03+.03*mo),2.0*jolt*nz(t*25,3)-3*mo); return
        if t<C_["cl2"]: # A: into the closet with him, the doors close
            a,b=C_["cl1"],C_["cl2"]; k=P_(a,b,t); dc=W_(4,7)-.05; dm=lerp(dc,b,.62); an=lerp(2.05,.36,eio(dc,dm,t)) if t<dm+.18 else lerp(.36,0,min(1,(t-dm-.18)/max(.10,b-.27-dm-.18))**2); s.doors(an,an); w=eio(a+.1,a+1.0,t); st=(t-a)*2.1; x=lerp(.50,.44,w)-.085*eio(dc,dm,t); step=(st%1+1e-4) if w<.98 else 0
            H.pose((x,lerp(2.62,3.36,w),.02*abs(math.sin(st*6.283))*(w<.98)),lerp(-2.6,0,eio(a+.75,a+1.35,t)),(.04*tr(t),.03,.30*eio(dc-.1,dc+.4,t)),(0,-.02),math.sin(t*5),fear(tr(t)) if w>.9 else None,step,0,sc(look=(q1(.8*eio(dc,dc+.35,t)),0),lid=blink(t,a+1.7)))
            B.pose((lerp(1.02,.875,eio(dc,dm,t)),3.36,0),-.05,(.02,.02+.05*math.sin(t*3),-.45*eio(dc+.1,dc+.5,t)*(1-eio(dc+.6,b-.15,t))),(0,0),math.sin(t*2),None,0,0,face("blank") if t<dc+.35 else ev(.95*eio(dc+.25,dm+.10,t),look=(q1(-.6*(1-eio(dc+.6,b-.15,t))),0)))
            soft(s.key,(.2,.9,1.9),(.77,3.1,.95),30,(.86,.92,1),1.1); aim(s.c,V((lerp(.60,.74,k),lerp(.62,1.35,sm(0,1,k)),lerp(1.18,1.08,k)))+cs(t),(.77,3.1,lerp(.92,1.0,k)),1.5-2*k); return
        if t<C_["out"]: # in the dark, it is at your ear
            a=C_["cl2"]; s.doors(2.3,2.3); lu=C_["lun"]; wa,wb=A_(19),B_(19); ap=eio(a+.2,wa+.2,t); lk=eio(a+.35,a+.75,t); D=M if v else B
            if t<lu:
                br=math.sin(t*7); H.pose((.57,3.02,0),0,(.05*tr(t)+.05*ap,-.02,.10*lk),(-.03*ap,0),br,fear(tr(t)*1.3),0,0,sc(look=(q1(.95*lk),0),lid=blink(t,a+.25,wa+.55)))
                fc=face("m",grin=q1(lerp(.45,1,eio(wa+.3,wb,t))+(.12 if wa<t<wb and talk(t,9) else 0)),mono=True) if v else ev((.75 if wa<t<wb and talk(t,9) else .15+.3*ap),look=(-.7,0))
                M.sc=.98; D.pose((lerp(1.42,1.19+.035*v,ap),lerp(3.36,3.04,ap),-.10 if v else .05),0,(-.10-.12*ap,.05-.10*ap,-.42*ap),(-.05*ap,-.02),math.sin(t*2),hands(((-.30,-.12,.72),(-.46,-.26,.80+.02*math.sin(t*3))) if ap>.5 else None),0,0,fc,glow=8 if v else None)
                k=P_(a,lu,t); aim(s.c,V((lerp(.84,.80,k),lerp(1.92,2.10,k),1.06))+cs(t,.004),(lerp(.82,.84,k),3.1,1.03),-2*k)
            else:
                q=min(1,(t-lu)/.15); H.pose((.57-.10*q,3.02+.12*q,0),0,(-.2,0,.2),(0,0),0,fear(0),0,0,face("open")); M.sc=.98; M.pose((lerp(1.08,.80,q),lerp(3.06,2.80,q*q),0),0,(-.3+.2*q,.12,0),(0,-.10),0,[((q_*.34,-.12,.80),(q_*.34,-.42,.98)) for q_ in (-1,1)],0,0,face("m",grin=1.,mono=True),9); aim(s.c,(.80,2.10,1.06),(.84,3.1,1.03),-2)
            soft(s.key,(.30,1.7,1.85),(.75,3.0,1.0),15 if not v else 9,(.62,.76,1),.9); s.moon.data.energy=250; s.fill.data.energy=26; return
        a,g=C_["out"],C_["gr"]
        if t<g: # both of you see him come out
            op=W_(8,3)-.10; wk=W_(8,7)-.12; an=1.75*eio(op,op+.7,t)+.02*math.sin(t*30)*(op<t<op+.5); s.doors(an,an*.93); k=P_(a,g,t); st=(t-wk)*1.35; go=max(0,t-wk); fl=eio(op+.1,op+.35,t); y=lerp(3.40,2.30,min(1,go/1.55)); mv=0<go<1.55; tilt=.75*eio(g-.75,g-.35,t)
            B.pose((.62,y,.018*abs(math.sin(st*6.283))*mv),0,(.10*math.sin(st*6.283)*mv-tilt,.06,0),(.03*math.sin(st*6.283)*mv,-.03),math.sin(t*2),None,(st%1+1e-4) if mv else 0,0,face("blank") if t<g-.62 else ev(eio(g-.62,g-.25,t)))
            for D,x,yy,q,sd in ((H,.16,1.02,1,1),(s.R,1.10,1.08,-1,5)): tn=.50*eio(op+.55+.1*(q<0),op+.8,t)*(1-eio(wk+.3,wk+.6,t)); D.pose((x-.05*q*fl,yy-.10*fl-.10*eio(wk,wk+.8,t),0),math.pi,(.04*tr(t,sd),.02,q*tn),(0,.05*fl),math.sin(t*5+sd),fear(tr(t,sd)),0,0,sc())
            s.R.sc=.86; soft(s.key,(.0,.3,2.1),(.70,2.8,.95),46,(.88,.93,1),1.3); s.inn.data.energy=9*min(1,an); s.inn.data.color=(1,.62,.42); s.inn.data.size=.5; aim(s.c,V((lerp(.56,.60,k),lerp(-.78,-.56,sm(0,1,k)),lerp(1.44,1.40,k)))+cs(t),(.62,3,lerp(.92,.98,k)),1-2*k); return
        # it grabs your hand, you pull free
        s.doors(1.75,1.68); gb=W_(9,1)-.04; fr=W_(9,5)-.02; ex=eio(gb-.10,gb+.08,t); hold=gb<=t<fr; u=t-gb; tug=(.05*math.sin(u*17)*math.exp(-max(0,(u%.55))*3) if hold else 0); pull=eio(gb+.25,fr,t); rel=sp((t-fr)*.8) if t>fr else 0; re=eio(fr,fr+.25,t)
        hx=.02-.06*pull-.13*rel+tug; hy=1.85; wr=(lerp(.27,.40,ex)+.02*tug,-.20,lerp(.62,.72,ex)); H.pose((hx,hy,0),.42,(.06*tr(t)-.12*pull+.15*rel,-.05*pull,.35),(-.10*pull*hold-.05*rel,.02),math.sin(t*7),hands(((-.31,-.08,.62),(-.24,-.22,.76)),((.30,-.06,.72),wr)),0,0,face("open") if (gb+.05<t<gb+.5 or t>fr) else sc(look=(.9,0)))
        ca,sa=math.cos(.42),math.sin(.42); hw=(hx+.86*(wr[0]*ca-wr[1]*sa),hy+.86*(wr[0]*sa+wr[1]*ca),.86*wr[2]); bx,by=1.02,2.42; ry=-.55; cb,sb=math.cos(ry),math.sin(ry); far_=(hw[0]-bx)/.86,(hw[1]-by)/.86; loc=(far_[0]*cb+far_[1]*sb,-far_[0]*sb+far_[1]*cb,hw[2]/.86+.02); rest=(-.26,-.10,.55); hd_=mix(rest,loc,ex*(1-re)); mid=(hd_[0]*.5-.10,hd_[1]*.5-.02,max(.60,hd_[2]*.5+.36))
        B.pose((bx+.03*tug,by,0),ry,(.20-.35*ex,.08,-.10),(-.04*ex+.05*pull,-.05),math.sin(t*2),hands((mid,hd_)),0,0,ev(lerp(.5,1,ex),look=(-.4,0)))
        soft(s.key,(-.3,.4,2.0),(.4,2.1,.9),46,(.92,.94,1),1.3); k=P_(g,C_["run"],t); aim(s.c,V((lerp(.38,.33,k)+.02*tug,lerp(-.06,.04,k),1.10))+cs(t,.006),(lerp(.42,.36,k),2.2,.90),-1.5+3*pull*hold+2*tug*20*0); return
# ---------------------------------------------------------------- the front door, from inside
def tile(c1,c2,gr,sz=.15):
    m=bpy.data.materials.new("tile"); n,l=nodes(m); b=n["Principled BSDF"]; u=n.new("ShaderNodeUVMap"); t=n.new("ShaderNodeTexBrick"); t.offset=0; t.inputs["Scale"].default_value=1/sz; t.inputs["Brick Width"].default_value=1; t.inputs["Row Height"].default_value=1; t.inputs["Mortar Size"].default_value=.028; t.inputs["Mortar Smooth"].default_value=.3; t.inputs["Color1"].default_value=lin(c1); t.inputs["Color2"].default_value=lin(c2); t.inputs["Mortar"].default_value=lin(gr); l.new(u.outputs[0],t.inputs["Vector"]); l.new(t.outputs["Color"],b.inputs["Base Color"]); b.inputs["Roughness"].default_value=.38; b.inputs["Specular IOR Level"].default_value=.35
    q=n.new("ShaderNodeBump"); q.inputs["Strength"].default_value=.5; q.inputs["Distance"].default_value=.004; q.invert=True; l.new(t.outputs["Fac"],q.inputs["Height"]); l.new(q.outputs[0],b.inputs["Normal"]); return m
def leaf(x0,x1,z1,y,mat,hinge,kx): # a panelled door on a hinge
    d=empty(); d.location=(hinge,y,0); P=[box("d",x0,x1,y-.02,y+.02,.012,z1,mat)]; w=x1-x0
    for a,b in ((.20,.95),(1.12,z1-.14)):
        for q in (0,1): o=box("pn",x0+.09+q*(w/2-.02),x0+.09+q*(w/2-.02)+w/2-.16,y-.036,y-.018,a,b,mat); bv=o.modifiers.new("b","BEVEL"); bv.width=.012; P.append(o)
    br=flat("brass",(.40,.28,.12),.35); P.append(ball(.034,(kx,y-.06,1.02),br,None,(1,1,1),24)); bpy.context.view_layer.update(); [par(o,d) for o in P]; return d
class Entry(Set):
    def build(s):
        wl=pbr("decrepit_wallpaper",.5,(1.0,.86,.70),1,.7,1.25); wd=pbr("worn_planks",.8,(.62,.50,.40),1.1); fl=pbr("old_wood_floor",.6,(.80,.66,.54),1); ce=pbr("damaged_plaster",.45,(.62,.58,.54),1); dr=pbr("peeling_painted_wall",.62,(.62,.80,.86),1.2,.6,1.2); dk=flat("dk",(.006,.008,.014),1); a,b=-.47,.47
        box("f",-1.4,1.4,-2.2,3.1,-.1,0,fl); box("l",-1.5,-1.4,-2.2,3.1,0,2.6,wl); box("r",1.4,1.5,-2.2,3.1,0,2.6,wl); box("c",-1.4,1.4,-2.2,3.1,2.6,2.7,ce); box("b1",-1.4,a,3,3.12,0,2.6,wl); box("b2",b,1.4,3,3.12,0,2.6,wl); box("b3",a,b,3,3.12,2.08,2.6,wl)
        for x0,x1 in ((a-.10,a),(b,b+.10)): box("fr",x0,x1,2.95,3.13,0,2.18,wd)
        box("fr",a,b,2.95,3.13,2.06,2.18,wd); box("sk",-1.4,a-.1,2.97,3,0,.16,wd); box("sk",b+.1,1.4,2.97,3,0,.16,wd); box("sk",-1.4,-1.37,-2,3,0,.16,wd); box("sk",1.37,1.4,-2,3,0,.16,wd); box("rug",-.55,.55,.7,2.5,0,.012,pbr("dirty_carpet",.7,(.62,.26,.22),1))
        s.d=leaf(a+.004,b-.004,2.05,3.03,dr,a,b-.08); model("hanging_picture_frame_01",(-1.38,2.1,1.55),math.pi/2); model("fancy_picture_frame_01",(1.38,2.0,1.5),-math.pi/2)
        box("g",-8,8,3.13,20,-.12,-.02,pbr("dirty_carpet",.35,(.20,.28,.22),1)); R=random.Random(3)
        for i in range(9): x=-4+i*1.0+R.uniform(-.3,.3); y=R.uniform(9,12); box("t",x-.08,x+.08,y,y+.2,0,2.6,dk); [ball(R.uniform(.6,1.0),(x+R.uniform(-.5,.5),y,2.6+R.uniform(0,1.2)),dk,None,(1,1,1.1),12) for _ in range(2)]
        s.world((.020,.034,.070)); s.H=hero(); s.R=brother(); s.key=light("AREA",(0,-.6,2.2),34,to=(0,2.2,.7),size=1.6,color=(1,.86,.68)); s.fill=light("AREA",(-1.0,-.8,1.3),14,to=(0,2.4,.8),size=1.8,color=(.62,.72,1)); s.nite=light("AREA",(.5,6.2,2.6),420,to=(0,2.8,.9),size=1.6,color=(.50,.68,1)); s.wl=light("AREA",(0,2.7,2.4),16,to=(0,2.2,0),size=.7,color=(1,.78,.52))
    def at(s,t,v=0): # your real brother falls inside
        a,b=C_["en"],C_["out"]; u=t-a; op=W_(7,3)-.05; fa=W_(7,8)-.18; ang=1.75*sp((t-op)*.62) if t>op else .030*abs(math.sin(u*19))*(.35+.65*(int(u*4)%2==0)); s.d.rotation_euler=(0,0,-min(1.95,ang)); R=s.R; k=P_(op,fa,t); f=eio(fa,fa+.34,t); ld=fa+.34; imp=math.exp(-max(0,t-ld)*8)*(t>=ld); up=eio(ld+.18,ld+.55,t); sl=1-math.exp(-max(0,t-fa)*4.5)
        y=lerp(3.75,2.45,k)-.42*sl; st=(t-op)*2.9; w=math.sin(st*6.283)*(k<1); wob=.10*math.sin(t*6)*(1-f)
        if f<=0: R.pose((.05+.06*w,y,.03*abs(w)),.10*w,(.12*w+wob,.05,0),(.05*w,-.10-.05*k),math.sin(t*9),[((q*.31,-.10,.70+.05*w*q),(q*(.26+.03*w*q),-.32,.78+.06*w*q)) for q in (-1,1)],(st%1+1e-4) if k<1 else 0,0,face("open")); 
        else: # on his hands and knees, then he looks up at you
            R.sq=-.12*imp; R.pose((.04,y,.06*math.sin(math.pi*min(1,f))+.17*f*.86),0,(.10*math.sin(t*4)*up,lerp(0,-1.30-.12*imp,f)+(-.02*tr(t)),0),(0,-.05*f),math.sin(t*8),[((q*.33,-.04-.06*f,lerp(.72,.86,f)),(q*(.28+.03*f),lerp(-.34,-.40,f)+.05*imp,lerp(.80,1.0,f))) for q in (-1,1)],0,0,face("open") if talk(t,7) and t>ld+.3 or t<ld+.12 else sc(lid=blink(t,ld+.62))); R.root.rotation_euler=(math.radians(74)*f-.10*up,0,.03*math.sin(t*3)); R.sq=0
        for c_ in R.col: c_.scale=(1,1-.50*max(0,f),1)
        jp=eio(op-.34,op+.02,t); hx,hy=lerp(.20,.90,jp),lerp(2.42,2.36,jp); kn=((.39-hx)/-.86,(2.84-hy)/-.86,1.02/.86); s.H.pose((hx,hy,.10*math.sin(math.pi*jp)),lerp(math.pi,.55,jp),(.05*tr(t),.03*jp,-.20*jp),(0,.03*(1-jp)),math.sin(t*7),(hands(None,None) if jp>.9 else hands((mix((-.29,.015,.63),(-.26,-.24,.90),1-jp),mix((-.25,-.03,.40),(kn[0],kn[1],kn[2]),1-jp)))) if jp<.9 else fear(tr(t)),0,0,sc(look=(q1(-.7*jp),0))); j=imp*.02; aim(s.c,V((lerp(.10,.02,P_(a,b,t))+j*nz(t*30,1),lerp(-.05,.42,eio(a,ld,t)),lerp(1.05,.58,eio(fa-.15,ld+.1,t))+j*nz(t*30,2)))+cs(t),(0,2.6,lerp(1.0,.42,eio(fa-.1,ld+.1,t))),2*j*60*nz(t*20,3)); s.c.data.lens=25; soft(s.key,(0,-.6,2.2),(0,2.2,.7),34); soft(s.fill,(-1.0,-.8,1.3),(0,2.2,.6),18)
# ---------------------------------------------------------------- the run
class RunS(Set):
    def build(s):
        s.D=hall(); s.H=hero(); s.R=brother(); s.B=brother(True); s.key=light("AREA",(0,1.75,2.35),60,size=1.0,color=(1,.84,.62)); s.fill=light("AREA",(-.7,.9,.55),12,size=1.4,color=(.62,.74,1)); s.back=light("AREA",(0,3.0,2.5),34,to=(0,2.6,.6),size=1.2,color=(1,.72,.46)); s.rim=light("AREA",(0,3.42,2.3),18,to=(0,1,.8),size=.9,color=(.6,.75,1))
        for o in bpy.data.objects:
            if o.type=="MESH" and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith("blood"): o.hide_render=True
    def at(s,t,v=0):
        a=C_["run"]; u=t-a; T=C_["b1"]-a; y=2.35-1.75*u; c0=y-1.78
        for D,x,ph0,q in ((s.H,-.44,0,-1),(s.R,.44,.45,1)):
            ph=u*2.9+ph0; w=math.sin(ph*6.283); lk=eio(.28,.42,u-.05*(q>0))*(1-eio(.62,.76,u-.05*(q>0))); D.sq=.05*math.cos(ph*12.566); D.pose((x+.03*w,y+.05*q*0,.055*abs(w)),0,(.08*w,.10,-q*.75*lk),(.03*w,-.13),0,[((q_*.30,.05-.16*q_*w,.62),(q_*.20,-.13-.24*q_*w,.66+.09*q_*w)) for q_ in (-1,1)],ph%1+1e-4,0,face("open") if u<.25 or u>.55 else sc(look=(q1(-q*.8*lk),0))); D.sq=0
        v_=max(0,u-.10); yb=2.95-1.95*v_; ph=v_*2.2; w=math.sin(ph*6.283); s.B.sc=1.24; s.B.pose((.02+.05*w,yb+.16,.05*abs(w)),0,(.22*w,.16,0),(.06*w,-.20),0,[((q*.36,-.16,.74),(q*(.32+.03*w),-.56-.10*q*w,.86+.05*q*w)) for q in (-1,1)],ph%1+1e-4,0,ev(1.))
        soft(s.key,(.1,y-.75,2.3),(0,y+.3,.8),44); soft(s.fill,(-.5,c0-.3,1.0),(0,y,.95),13); aim(s.c,V((.015*math.sin(u*18),c0,1.10+.02*math.cos(u*36)))+cs(t,.012),(0,y+.6,1.02),1.3*math.sin(u*18)); s.c.data.lens=23
# ---------------------------------------------------------------- the bathroom
class Bath(Set):
    def build(s):
        tl=tile("#a9c4bd","#9fbab4","#5d7672"); ft=tile("#50605f","#7f918e","#3a4645",.20); wp=flat("wp",(.33,.42,.40),.9); wd=pbr("worn_planks",.8,(.75,.72,.68),1); dr=pbr("peeling_painted_wall",.62,(.86,.88,.84),1.1,.5,1.25); cer=flat("cer",(.62,.64,.62),.22); ch=flat("chr",(.55,.57,.60),.22); ch.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value=1
        box("f",-1.3,1.3,-1.6,2.6,-.1,0,ft); box("l",-1.4,-1.3,-1.6,2.6,0,2.5,tl); box("r",1.3,1.4,-1.6,2.6,0,2.5,tl); box("c",-1.3,1.3,-1.6,2.6,2.5,2.6,wp); a,b=-1.0,-.16; x0,x1,z0,z1=.22,.96,.99,1.86; s.dx=(a+b)/2
        box("w",-1.3,a,2.6,2.7,0,2.5,tl); box("w",a,b,2.6,2.7,2.06,2.5,tl); box("w",b,x0,2.6,2.7,0,2.5,tl); box("w",x1,1.3,2.6,2.7,0,2.5,tl); box("w",x0,x1,2.6,2.7,0,z0,tl); box("w",x0,x1,2.6,2.7,z1,2.5,tl)
        for u,v in ((a-.08,a),(b,b+.08)): box("fr",u,v,2.56,2.72,0,2.14,wd)
        box("fr",a,b,2.56,2.72,2.05,2.14,wd); s.d=leaf(a+.004,b-.004,2.05,2.64,dr,a,b-.08); s.bolt=box("bolt",b-.30,b-.06,2.585,2.60,1.30,1.325,ch); bp=box("bp",b-.27,b-.02,2.598,2.606,1.275,1.35,ch); bpy.context.view_layer.update(); [par(o_,s.d) for o_ in (s.bolt,bp)] # the bolt moves with the door
        for u0,u1,w0,w1 in ((x0-.05,x0,z0-.05,z1+.05),(x1,x1+.05,z0-.05,z1+.05),(x0,x1,z0-.05,z0),(x0,x1,z1,z1+.05)): box("mf",u0,u1,2.55,2.62,w0,w1,wd) # the mirror is a window into a second, mirrored room
        box("m1",-1.3,1.6,4.6,4.7,0,2.5,tl); box("m2",-1.3,-1.2,2.75,4.6,0,2.5,tl); box("m3",1.5,1.6,2.75,4.6,0,2.5,tl); box("m4",-1.3,1.6,2.75,4.6,2.5,2.6,wp); s.ml=light("AREA",(.6,3.6,2.4),12,to=(.6,3.7,1.0),size=1.0,color=(.90,1,.96))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.24,location=(.58,2.38,.83),segments=48,ring_count=24); o=bpy.context.object; o.scale=(1.25,.95,.55); o.data.materials.append(cer); bpy.ops.object.shade_smooth(); box("st",.52,.64,2.4,2.55,0,.75,cer); box("tp",.565,.595,2.40,2.58,.99,1.015,ch); box("tp",.565,.595,2.55,2.58,.90,1.015,ch)
        s.H=hero(); s.R=brother(); s.E=hero(); s.GH0=1; s.G=Hand("#e9cdb0","#46603f","#93a284"); s.GH=Hand("#e6c8aa","#3c5d8c","#8ea9cf"); s.key=light("AREA",(.4,.2,2.4),40,to=(0,2.2,.8),size=1.3,color=(1,.97,.90)); s.fill=light("AREA",(-.4,-1.0,1.4),16,to=(0,2.2,.9),size=2.2,color=(.70,.86,.95)); s.vl=light("AREA",(.58,2.45,2.12),10,to=(.5,1.6,.8),size=.6,color=(1,.93,.80)); s.sh=light("AREA",(s.dx,3.2,.35),0,to=(s.dx,2.5,.0),size=.6); s.world((.010,.016,.018))
    def at(s,t,v=0):
        H,R,E=s.H,s.R,s.E; [D.pose(far) for D in (H,R,E)]; s.G.root.location=far; s.GH.root.location=far; s.GH.sz=1.25 if t<C_['b6'] else 1.02; s.c.data.lens=25; H.noh=R.noh=(0,0); bang=0
        for q in s.bangs(): bang=max(bang,math.exp(-(t-q)*9)*(t>=q))
        s.d.rotation_euler=(0,0,-.035*bang); s.bolt.location.x=0; soft(s.key,(.4,.2,2.4),(0,2.2,.8),40); soft(s.fill,(-.4,-1.0,1.4),(0,2.2,.9),17); j=.010*bang; sh=V((j*nz(t*30,1),0,j*nz(t*30,2))); dx=s.dx
        if t<C_["b2"]: # slam, bolt, back against the door
            a=C_["b1"]; u=t-a; ln=W_(10,1); cl=1-min(1,u/.20)**1.6; s.d.rotation_euler=(0,0,-.62*cl-.035*bang); bo=eio(ln+.05,ln+.16,t); rb=eio(ln-.22,ln+.02,t); s.bolt.location.x=.0+.055*(1-bo)*-1; tu=eio(ln+.35,ln+.72,t); w=1-min(1,u/.22); H.sq=.08*math.exp(-max(0,t-ln-.72)*7)*(t>ln+.72); arm=lerp(1,0,tu)
            H.pose((dx+.06,2.23-.46*cl+.05*tu-.05*bang,0),lerp(math.pi,0,tu),(.05*tr(t)*tu,.03-.05*tu,0),(0,.05*(1-tu)-.02*tu),math.sin(t*9),hands(((lerp(-.40,-.30,tu),lerp(-.12,.04,tu),lerp(lerp(.80,1.02,rb),.76,tu)),(lerp(lerp(-.40,-.33-.06*bo,rb),-.34,tu),lerp(-.29,.04,tu),lerp(lerp(.98,1.46,rb),.66,tu))),((lerp(.40,.30,tu),lerp(-.12,.04,tu),.80),(lerp(.40,.34,tu),lerp(-.29,.04,tu),lerp(.98,.66,tu)))),0,0,face("open") if tu>.5 and talk(t,4) else sc()); H.sq=0
            aim(s.c,V((dx+.12,lerp(.72,.98,P_(a,C_["b2"],t)),1.15))+cs(t)+sh,(dx+.06,2.6,1.05),2*j*100*nz(t*20,3)*.5); return
        if t<C_["b3"]: # he shakes, then he wants to see your hands
            a=C_["b2"]; w1,w2=A_(20),B_(20); x,y=.34,1.72; T=tr(t*1.5); st=sp((t-w1+.10)*.7) if t>w1-.10 else 0; lw=eio(w2+.1,w2+.45,t)
            if t<w1-.02: R.pose((x+.008*T,y,0),0,(.06*math.sin(t*3)+.05*T,.10,-.25*math.sin(t*2.1)),(.008*T,-.05),math.sin(t*10),[((q*.27,-.13,.66+.01*T),(-q*.09,-.245,.70+.05*(q>0)+.008*T)) for q in (-1,1)],0,0,sc(look=(q1(-.7*math.sin(t*2.1)),0),lid=blink(t,a+.5)))
            else:
                y2=y-.22*st*(1-.4*lw); yl=w1<t<w2; tk=t>A_(11)-.05 and t<B_(11); pt=(lerp(.24,.05,lw),lerp(-.44,-.30,lw),lerp(.80,.86,lw)); R.sq=.06*math.exp(-max(0,t-w1)*6); R.pose((x,y2,0),0,(.05*math.sin(t*4.3)-.04,.03+.03*yl,0),(0,-.10*st+.04*lw),math.sin(t*6),hands(((-.31,-.12,.70),(-.18+.03*lw,-.38+.1*lw,.72+.02*math.sin(t*5))),((.31,-.16,.74),(pt[0],pt[1],pt[2]+.02*math.sin(t*6)))),0,0,face("open") if (yl and talk(t,10)) or (tk and talk(t,7)) else sc(lid=blink(t,A_(11)+.9))); R.sq=0
            k=P_(a,C_["b3"],t); aim(s.c,V((lerp(.44,.36,k),lerp(.30,.52,sm(0,1,k)),1.08))+cs(t)+sh,(.34,2.0,1.02),1-2*k); return
        if t<C_["b4"]: # his hand: five
            a=C_["b3"]; x,y=.20,1.75; f5=W_(12,5)-.10; ext=[sp((t-f5-.03*i)*.9) if t>f5+.03*i else 0 for i in range(5)]+[0]; up=eio(a,a+.45,t); hx,hy,hz=.42,1.02,lerp(.72,.97,up); R.noh=(0,1); R.pose((x,y,0),0,(-.06,.02,.12),(0,-.03),math.sin(t*5),hands(None,((.30,-.12,.66),(.27/.86,-.30/.86,.585/.86))),0,0,sc(look=(.45,0) if t<f5 else (0,0),lid=blink(t,a+.6))); s.G.pose((hx,hy,hz),(.06,.04*math.sin(t*2),0),[min(1.1,e) for e in ext],((x+.27-hx)/1.25,(y-.30-hy)/1.25,(.58-hz)/1.25),0.); k=P_(a,C_["b4"],t); aim(s.c,V((.32,lerp(.40,.48,k),1.04))+cs(t,.004),(.30,2,1.03),-1); return
        if t<C_["b5"]: # you look at yours
            a=C_["b4"]; ln=eio(SIX2+.35,SIX2+.75,t); up=eio(a+.05,a+.55,t); ext=[(sp(t-c+.05) if t>c-.05 else 0) for c in CNT2]; g=1.35*sp((t-SIX2+.05)*.55) if t>SIX2-.05 else 0; T=tr(t)*(1+1.6*(t>SIX2)); hx,hy,hz=.035+.003*T,.50-.05*eio(SIX2,SIX2+.8,t),lerp(.66,.985,up)+.010*sum(max(0,1-abs(t-c-.02)/.07) for c in CNT2)+.003*T
            s.GH.pose((hx,hy,hz),(.06,.03*math.sin(t*1.7)+.02*T,0),[min(1.1,e) for e in ext]+[1.],(.06,-.12,-.42),g,.3*math.exp(-(t-SIX2)*2.5) if t>SIX2 else 0); tu=eio(C_["b5"]-.45,C_["b5"]-.12,t); R.pose((dx+.30,2.16,0),lerp(math.pi-.35,-.12,tu),(.05*math.sin(t*2),.02,0),(0,.05*(1-tu)),math.sin(t*5),hands(((-.29,-.12,.80),(-.20,-.30,1.0)) if tu<.6 else None),0,0,face("blank"))
            k=P_(a,C_["b5"],t); aim(s.c,V((.02,lerp(-.10,-.04,k),1.06))+cs(t,.005),(lerp(-.02,.02,k),2,1.04),1.2*T*(t>SIX2)); s.key.data.energy=24; s.fill.data.energy=13; return
        if t<C_["b6"]: # he waits
            a=C_["b5"]; k=P_(a,C_["b6"],t); R.palm=(0,1) if False else (0,0); R.pose((.0,1.55-.05*k,0),0,(-.24*eio(a+.25,a+.8,t),.03,0),(0,-.04*k),math.sin(t*3),hands(None,((.30,-.18,.66),(.16,-.40,.72))),0,0,face("blank",lid=blink(t,a+.45))); aim(s.c,V((.02,lerp(.42,.62,k),1.06))+cs(t,.004),(0,2,1.04),-1.5*k); return
        # you, the hand behind your back, and the mirror
        a,b=C_["b6"],C_["b7"]; hd=W_(17,5)-.05; en=C_["end"]; wa,wb=W_(18,0),W_(18,2); s2_=eio(wa-.08,wa+.16,t)*(1-eio(wb-.10,wb+.10,t)); show=max(lerp(.8,1,eio(a,a+.35,t))*(1-eio(hd,hd+.25,t)),s2_); hide=eio(hd,hd+.25,t)*(1-s2_); arc_=4*show*hide; T=tr(t); x,y=.06,1.66
        ask=t>=b; al=eio(b,b+.3,t); fcx=sc(look=(q1((.8*show-.5*hide)*(1-al)-.85*al*(math.sin((t-b)*2.6)>.35)),0),lid=blink(t,hd+.5,b+1.0,b+2.1)); hp=(lerp(lerp(.255,.30,show),.09,hide)+.17*arc_,lerp(lerp(-.05,-.62,show),.21,hide),lerp(lerp(.42,.98,show),.50,hide)+.01*T); el=(lerp(.33,.31,hide)+.10*arc_,lerp(-.24,.10,hide)+.05*arc_,lerp(.65,.62,hide)); H.noh=(0,1); hw=V((x+.006*T+hp[0]*.86,y+hp[1]*.86,hp[2]*.86+.05)); rt=(.05,.12-.5*hide-.35*arc_,.05); from_=__import__("mathutils").Euler(rt).to_matrix().inverted()@(V((x+.006*T+el[0]*.86,y+el[1]*.86,el[2]*.86))-hw)/1.02
        s.GH.pose(tuple(hw),rt,[1,1,1,1,1,1],tuple(from_),1.25); H.pose((x+.006*T,y,0),0,(.05*T+.07*math.sin(t*3)+.05*bang,.03+.05*bang,0),(.028*math.sin(t*2.3),-.02-.02*bang),math.sin(t*8),hands(((-.29,-.06,.62),(-.13,-.24,.74+.01*T)),((lerp(.25,.27,hide)+.06*arc_,lerp(-.06,.05,hide),.76),el)),0,0,fcx); H.palm=(0,0)
        R.pose((-.36+.01*math.sin(t*2),1.12,0),math.pi-.25,(.04*math.sin(t*1.7),.02,0),(0,0),math.sin(t*4),None,0,0,sc())
        tu=eio(en-1.25,en-.75,t); E.pose((.60,3.16,.20),lerp(math.pi,0,tu),(-.30*eio(en-.8,en-.4,t),.04,0),(0,0),math.sin(t*2),None,0,0,ev(eio(en-.85,en-.45,t))) # the reflection turns round
        k=P_(a,en,t); aim(s.c,V((lerp(.16,.24,k),lerp(.12,.40,sm(0,1,k)),1.13))+cs(t)+sh,(lerp(.16,.26,k),2.6,lerp(1.08,1.13,k)-.30*sm(b-.1,b+1.0,t)),1-2*k)
    def bangs(s): return [C_["b1"]+.20,W_(10,1)+.95,W_(10,5)+.62,A_(11)+1.1,A_(13)+.2,A_(16)+.35,A_(17)+1.0,A_(18)+.2]
def fr(a,b): return (round(a*FPS),round(b*FPS))
c=C_; JOB={"room":(RoomS,[(*fr(0,c["dead"]),""),(*fr(c["out"],c["run"]),""),(*fr(MORPH-.12,c["cl1"]),"M"),(*fr(A_(19)-.10,c["lun"]),"M")]),"entry":(Entry,[(*fr(c["en"],c["out"]),"")]),"run":(RunS,[(*fr(c["run"],c["b1"]),"")]),"bath":(Bath,[(*fr(c["b1"],c["end"]),"")])}
if __name__=="__main__": # p3.py <set> <width> <spp> <thr> <outdir> all|times [part/of]
    k,w,spp,thr,D=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),sys.argv[5]; cls,rg=JOB[k]; want=None if sys.argv[6]=="all" else set(range(*map(int,sys.argv[6][1:].split("-")))) if sys.argv[6][0]=="f" else {int(float(x)*FPS) for x in sys.argv[6].split(",")}; pt=[int(x) for x in sys.argv[7].split("/")] if len(sys.argv)>7 else (0,1); S=cls(w,spp,thr); os.makedirs(D,exist_ok=True); r=S.s.render; r.use_motion_blur=not os.environ.get("NOMB"); r.motion_blur_shutter=.16 if k=='run' else .28; V_=[0]; r.image_settings.quality=95; S.s.cycles.use_light_tree=False; S.s.cycles.use_adaptive_sampling=False
    def on(sc_,dg=None): S.at((sc_.frame_current+sc_.frame_subframe+.5)/FPS,V_[0])
    bpy.app.handlers.frame_change_pre.append(on); al=[(f,h) for a,b,h in rg for f in range(a,b)]
    for f,h in al:
        p=f"{D}/{f:04d}{h}.jpg"
        if (want is not None and f not in want) or f%pt[1]!=pt[0] or os.path.exists(p): continue
        t0=time.time(); V_[0]=1 if h else 0; S.s.frame_set(f); S.s.cycles.seed=11; r.filepath=p; bpy.ops.render.render(write_still=True); print("F",f,h,round(time.time()-t0,1),flush=True)
