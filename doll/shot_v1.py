from doll import *
FPS=24; DUR=5.47; N=int(DUR*FPS); V=Vector
sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(max(0.,min(1.,(x-a)/(b-a)))); eo=lambda x:1-math.exp(-3.2*max(0,x)); mix=lambda a,b,k:tuple(p+(q-p)*k for p,q in zip(a,b))
nz=lambda t,s:__import__("mathutils").noise.noise(V((t,s*7.3,s*1.7)))
BT,M1,HM,QA,QB,C0,F1,F2=.951,1.364,1.814,2.355,2.895,3.424,4.403,4.839
DOWN=((.27,.015,.63),(.235,-.03,.40)); FEAR=((.27,-.08,.62),(.10,-.235,.79))
arms=lambda k,j=0:[tuple((q*p[0]+(.006*j if i else 0),p[1],p[2]+(.006*j if i else 0)) for i,p in enumerate((mix(DOWN[0],FEAR[0],k),mix(DOWN[1],FEAR[1],k)))) for q in (-1,1)]
class Shot:
    def __init__(s,w,spp):
        clear(); s.D=hall(); s.s=setup(w,w*16//9,spp); s.s.cycles.adaptive_threshold=float(os.environ.get('THR','.08')); s.s.cycles.max_bounces=3; s.s.cycles.denoising_prefilter="FAST"; s.c=cam((0,1.12,1.02),(0,3,.95),25); s.A=brother(); s.A.arms[0].o.data.materials[0]=cloth(lin('#7a1016'),lin('#a8323a'),7); s.B=brother(); s.M=monster()
        s.key=light("SPOT",(0,1.75,2.35),150,spot_size=math.radians(76),spot_blend=.75,shadow_soft_size=.045,color=(1,.80,.56)); s.fill=light("AREA",(-.7,.9,.55),3.2,to=(0,3,.95),size=.8,color=(.5,.64,1)); s.rim=light("AREA",(0,3.42,2.3),7,to=(0,2.6,.9),size=.5,color=(.5,.68,1)); s.back=light("AREA",(0,3.3,2.45),0,to=(0,3.5,.6),size=.6,color=(1,.55,.3))
    def aim(s,o,p,q,roll=0): o.location=p; e=(V(q)-V(p)).to_track_quat("-Z","Y").to_euler(); e.rotate_axis("Z",math.radians(roll)); o.rotation_euler=e
    def bro(s,D,q,t): # q: -1 = A, 1 = B
        evil=t>HM or (BT<t<M1 and q<0) or (M1<t<HM and q>0); u=t-(HM if t>HM else M1 if t>M1 else BT); tr=nz(t*9,3+q)*1.6; x,y=q*.325,2.92; me=(QA<t<QB and q<0) or (t>QB and q>0); k=eo((t-(QA if q<0 else QB))*1.3) if me else 0
        if evil: hd=(-q*.30*eo(u*1.1),.10*eo(u)+.10*k,-q*.06); D.pose((x-q*.05*k,y-.26*k,0),-q*.10,hd,(0,-.05*eo(u)-.05*k),math.sin(t*2),arms(max(0,1-eo(u*2.4))),0,0,face("evil",grin=round(min(1,.25+eo(u*1.5)),1)))
        else:
            w=sm(.26,.46,t); near=max(0,1-abs(t-.2)/.04); look=(round(-q*.95*w,1),0) ; L=1 if .16<t<.24 else 0
            D.pose((x+q*.03*w,y,0),0,(q*.05*w+.025*tr,.03*nz(t*7,q),q*-.0-q*.55*w),(q*.035*w,.012*tr),math.sin(t*9+q),arms(1,tr),0,0,face("scared",look=look,lid=L))
    def at(s,f):
        t=(f+.5)/FPS; far=(0,-40,0); sh=.007; swing=.22*math.sin(t*2.6+.6)
        if t<C0:
            s.bro(s.A,-1,t); s.bro(s.B,1,t); dark=HM<t<HM+.17; fl=0 if dark else .15 if any(a-.05<t<a+.035 for a in (BT,M1)) else .55 if HM+.17<=t<HM+.24 else 1; a,b=(1 if QA<t<QB else 0),(1 if t>QB else 0); tx=-.325*a+.325*b
            s.aim(s.key,*(((tx*.75+.06*math.sin(t*5),1.78,.30),(tx,2.72,1.02)) if a+b else ((swing,1.75,2.35),(swing*.25,2.95,.98)))); s.key.data.energy=170*fl*(.42 if a+b else 1); s.key.data.spot_size=math.radians(44 if a+b else 78); s.key.data.color=(1,.80,.56) if t<HM else (1,.56,.38); s.fill.data.energy=0 if dark else 3.4*(.35 if a+b else 1)*max(.3,fl); s.rim.data.energy=0 if dark else 8; s.rim.location=(0,3.42,2.3); s.back.data.energy=0
            if dark: s.M.pose((-.075,2.50,-.30+.05*(t-HM)),0,(.18+.4*(t-HM),.10,0),(0,-.05),0,face=face("m",grin=1.,mono=True),glow=9)
            else: s.M.pose(far)
            z=eo(t*.55); p=V((tx*.18*eo((t-(QB if b else QA))*1.2) if a+b else 0,1.30+.13*z+.03*t+(.07 if t>HM else 0),1.05)); s.aim(s.c,p+V((sh*nz(t*2,1),0,sh*nz(t*2.3,2))),(p.x*1.2,3,.99),1.2*nz(t*1.3,5)); return
        s.A.pose(far); s.B.pose(far); u=t-C0; off=F1<t<F1+.12 or F2<t<F2+.10; fl=0 if off else .25 if (F1-.16<t<F1-.10 or F2-.2<t<F2-.14) else 1; up=t>F2+.05
        s.fill.data.energy=(1.2 if up else .8)*max(.25,fl); s.back.data.energy=16*fl; s.back.data.color=(1,.62,.36)
        if not up:
            k=sm(0,1,(t-C0)/(F2-C0)*.92); y=3.15-1.55*k-(.35 if t>F1+.06 else 0); ph=u*2.1; tw=(1 if nz(int(t*11)*3.7,2)>.28 else 0)*(.35 if int(t*11)%2 else -.35); s.M.pose((.05*math.sin(ph*2*math.pi),y,.02*abs(math.sin(ph*2*math.pi))),.10*math.sin(ph*2*math.pi),(.16*math.sin(ph*2*math.pi)+tw,.10,.1*math.sin(ph*6.28)),(.05*math.sin(ph*2*math.pi),-.13),0,step=ph%1+1e-4,arms=[tuple((q*a,b-.10*q*math.sin(ph*2*math.pi)*c,z) for a,b,z,c in ((.27,-.04,.58,.6),(.25,-.12,.33,1))) for q in (-1,1)],face=face("m",grin=round(sm(F1-.1,F2,t)*.6,1),mono=True),glow=8)
            s.aim(s.key,(swing*1.2,.9,2.4),(swing*.4,2.1,.5)); s.key.data.energy=62*fl; s.key.data.spot_size=math.radians(80); s.key.data.color=(1,.74,.46); s.rim.location=(0,3.42,2.3); s.rim.data.energy=16*max(.4,fl); s.aim(s.rim,(0,3.42,2.3),(0,1,.8)); s.aim(s.c,(sh*3*nz(t*3,1),-.55+.10*u,1.12+sh*3*nz(t*3,2)),(0,2.4,.98),3*nz(t*2,5))
        else:
            v=t-F2-.05; e=eo(v*1.5); ti=.42-.72*e; hx=.33*math.sin(ti); s.M.pose((0,1.0-.30*e-.08*v,0),0,(ti+.03*nz(t*12,4),.12+.10*e,0),(.0,-.10-.05*e),0,arms=[((q*.33,-.10,.74),(q*(.27-.03*e),-.34-.05*e,.62+.13*e+.012*nz(t*9,q))) for q in (-1,1)],face=face("m",grin=round(.6+.4*e,1),mono=True),glow=9)
            s.aim(s.key,(.35+swing*.4,-.1,2.35),(0,.65,1.2)); s.key.data.energy=36*fl; s.key.data.color=(1,.7,.45); s.aim(s.rim,(-.75,1.75,1.9),(0,.6,1.25)); s.rim.data.energy=20; j=.03*math.exp(-v*6); s.aim(s.c,(hx*.75+j*nz(t*22,1),-.42,1.20+j*nz(t*22,2)),(hx,.9,1.25),4*math.exp(-v*5)*nz(t*15,3)-2*e)
    def go(s,f,p): s.at(f); s.s.render.filepath=p; s.s.cycles.seed=f; bpy.ops.render.render(write_still=True)
if __name__=="__main__":
    S=Shot(int(sys.argv[2]),int(sys.argv[3])); os.makedirs(sys.argv[4],exist_ok=True)
    fs=[int(float(x)*FPS) for x in sys.argv[5].split(",")] if sys.argv[1]=="still" else range(N)
    for f in fs:
        p=f"{sys.argv[4]}/{f:04d}.jpg"
        if not os.path.exists(p): t=time.time(); S.go(f,p); print("F",f,round(time.time()-t,1),flush=True)
