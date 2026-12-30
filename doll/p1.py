# The Doorbell, part 1, in the same 3D look. python p1.py <set> <width> <spp> <thr> <outdir> all|times
from full import *; import numpy as np
T1=json.load(open("/home/user/scary-videos-nurlan/src/timing1b.json")); A_=np.array(T1["anchors"]); X_=lambda T:float(np.interp(T,A_[:,1],A_[:,0]))
F0=X_(4.1); LON=X_(19.2); WARM=(1,.62,.30)
def grid(name,f,nu,nv,mat,th=.02): # a sheet of cloth
    vs=[f(i/(nu-1),j/(nv-1)) for j in range(nv) for i in range(nu)]; me=bpy.data.meshes.new(name); me.from_pydata(vs,[],[(j*nu+i,j*nu+i+1,(j+1)*nu+i+1,(j+1)*nu+i) for j in range(nv-1) for i in range(nu-1)]); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.materials.append(mat); o=link(bpy.data.objects.new(name,me)); m=o.modifiers.new("d","SOLIDIFY"); m.thickness=th; return o
def rig_phone(s): # the same phone and hand as in part 2
    s.ph=empty(); bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=(.078,.009,.160); o.data.materials.append(flat("pc",(.012,.012,.016),.25)); m=o.modifiers.new("b","BEVEL"); m.width=.006; m.segments=4; o.parent=s.ph; s.scr=quad("ps",[(-.0355,-.0052,-.076),(.0355,-.0052,-.076),(.0355,-.0052,.076),(-.0355,-.0052,.076)],emis("son",(.55,.75,1),2.2)); s.scr.parent=s.ph; s.soff=emis("sof",(0,0,0),0); s.son=s.scr.data.materials[0]; s.phl=light("AREA",(0,0,0),0,size=.09,color=(.60,.78,1)); s.phl.parent=s.ph; s.phl.location=(0,-.012,0); s.phl.rotation_euler=(-math.pi/2,0,0)
    hm=flat("hs",lin("#e6c8aa")[:3],.5); s.hh=empty(s.ph); ball(.030,(.034,.026,-.052),hm,s.hh,(1.15,.8,1.5),24); [ball(.0106,(-.040,-.002,-.082+.0205*i),hm,s.hh,(1.75,1.25,1.0),64) for i in range(4)]; tb=ball(.0125,(.040,-.003,-.012),hm,s.hh,(.95,.9,2.4),64); tb.rotation_euler=(0,.28,0); slv=Tube(cloth(lin("#3c5d8c"),lin("#8ea9cf"),7),s.hh); slv.set((.055,.034,-.085),(.10,.02,-.20),(.17,-.02,-.36),.036,.046)
def digits(txt):
    im=Image.new("RGB",(520,240),(6,2,3)); d=ImageDraw.Draw(im); SEG={"2":"abged","4":"fgbc","7":"abc"}; col=(255,34,22)
    def dig(c,x):
        w,h=100,180; y=30; P=dict(a=(x,y,x+w,y+20),d=(x,y+h-20,x+w,y+h),g=(x,y+h//2-10,x+w,y+h//2+10),f=(x,y,x+20,y+h//2),b=(x+w-20,y,x+w,y+h//2),e=(x,y+h//2,x+20,y+h),c=(x+w-20,y+h//2,x+w,y+h)); [d.rounded_rectangle(P[q],8,fill=col) for q in SEG[c]]
    dig("2",50); dig("4",230); dig("7",370); d.ellipse((182,78,206,102),fill=col); d.ellipse((182,140,206,164),fill=col); return im
BX,BY0,BY1,DX0,DX1=-.55,.95,2.95,.95,1.79
# ---------------------------------------------------------------- your bedroom
class Mine(Set):
    def build(s):
        fl=pbr("old_wood_floor",.6,(.62,.56,.53),1.2); wl=pbr("decrepit_wallpaper",.5,(.60,.60,.86),1.2,.6,1.05); wd=pbr("worn_planks",.8,(.50,.42,.36),1.4); wp=pbr("wood_peeling_paint_weathered",.8,(.7,.72,.78),1.2); ce=pbr("damaged_plaster",.45,(.5,.52,.56),1.3); dr=pbr("peeling_painted_wall",.6,(.80,.66,.50),1.4,.6,1.0); mt=cloth(lin("#8d8674"),None,0); bl=cloth(lin("#3a1622"),None,0); pl=cloth(lin("#a9b2c4"),None,0); dk=flat("dk",(.012,.01,.014),1); br=flat("br",(.25,.17,.07),.35)
        box("f",-2.2,2.2,-2.5,5.2,-.1,0,fl); box("c",-2.2,2.2,-2.5,3.1,2.6,2.7,ce); box("wl",-2.3,-2.2,-2.5,3.1,0,2.6,wl); box("wr",2.2,2.3,-2.5,3.1,0,2.6,wl)
        wx0,wx1,wz0,wz1=-1.98,-1.42,1.25,2.12 # window hole left of the bed
        box("b",-2.2,DX0-.05,3,3.12,0,wz0,wl); box("b",-2.2,wx0,3,3.12,wz0,2.6,wl); box("b",wx1,DX0-.05,3,3.12,wz0,2.6,wl); box("b",wx0,wx1,3,3.12,wz1,2.6,wl); box("b",DX1+.05,2.2,3,3.12,0,2.6,wl); box("b",DX0-.05,DX1+.05,3,3.12,2.09,2.6,wl); box("sk",-2.2,DX0-.10,2.97,3,0,.16,wp); box("sk",DX1+.10,2.2,2.97,3,0,.16,wp)
        for a,b in ((wx0-.07,wx0),(wx1,wx1+.07)): box("wf",a,b,2.94,3.10,wz0-.07,wz1+.07,wp)
        for a,b in ((wz0-.07,wz0),(wz1,wz1+.07)): box("wf",wx0-.07,wx1+.07,2.94,3.10,a,b,wp)
        box("wb",(wx0+wx1)/2-.016,(wx0+wx1)/2+.016,2.98,3.02,wz0,wz1,wp); box("wb",wx0,wx1,2.98,3.02,(wz0+wz1)/2-.016,(wz0+wz1)/2+.016,wp); quad("sky",[(-3.4,3.9,.6),(-.4,3.9,.6),(-.4,3.9,3),(-3.4,3.9,3)],emis("sky",(.07,.13,.30),1.0)); ball(.13,(-1.86,3.8,2.10),emis("mo",(.9,.95,1),4.5),None,(1,.2,1),30)
        g=gobo(3.5,1.15,-2.3,-1.3,9); [setattr(o,"visible_camera",True) for o in bpy.data.objects if o.parent==g]
        for a,b in ((DX0-.10,DX0),(DX1,DX1+.10)): box("fr",a,b,2.95,3.14,0,2.15,wp)
        box("fr",DX0,DX1,2.95,3.14,2.05,2.15,wp)
        # the door, hinged on the right, with a lever
        s.dr=empty(); s.dr.location=(DX1,3.03,0); P=[box("d",DX0+.004,DX1-.004,3.0,3.045,.045,2.045,dr)]
        for z0,z1 in ((.20,.92),(1.08,1.90)):
            for x0,x1 in ((DX0+.10,DX0+.39),(DX1-.39,DX1-.10)): P.append(box("dp",x0,x1,2.985,3.005,z0,z1,dr))
        P.append(box("pl",DX0+.035,DX0+.085,2.988,3.0,.93,1.13,br)); s.lev=empty(); s.lev.location=(DX0+.06,2.965,1.05); l1=box("lv",DX0+.045,DX0+.20,2.945,2.965,1.038,1.062,br); l2=ball(.017,(DX0+.06,2.975,1.05),br,None,(1,1.4,1),20); bpy.context.view_layer.update()
        for o in (l1,l2): par(o,s.lev)
        for o in P+[s.lev]: par(o,s.dr)
        box("hl",DX0-.5,DX0-.45,3.12,5.2,0,2.6,ce); box("hr",DX1+.35,DX1+.4,3.12,5.2,0,2.6,ce); box("he",DX0-.5,DX1+.4,5.1,5.2,0,2.6,ce); box("hc",DX0-.5,DX1+.4,3.12,5.2,2.5,2.6,dk)
        # the bed: tall, with a dark gap under it
        box("m",BX-.74,BX+.74,BY0+.03,BY1,.64,.86,mt); box("r",BX-.78,BX+.78,BY0-.02,BY0+.04,.52,.70,wd); box("r",BX-.79,BX-.74,BY0,BY1,.52,.70,wd); box("r",BX+.74,BX+.79,BY0,BY1,.52,.70,wd); [box("sl",BX-.74,BX+.74,BY0+.12+i*.24,BY0+.12+i*.24+.14,.60,.63,wd) for i in range(8)]
        for x in (BX-.80,BX+.73):
            box("lg",x,x+.07,BY0-.03,BY0+.04,0,.60,wd); box("ps",x,x+.07,BY1-.03,BY1+.04,0,1.62,wd); ball(.055,(x+.035,BY1,1.66),wd,None,(1,1,1.1),20)
        [box("hb",BX-.74+i*.247,BX-.74+i*.247+.24,BY1-.005,BY1+.025,.80,1.44+.03*math.sin(i*2.1),wd) for i in range(6)]; box("ht",BX-.74,BX+.74,BY1-.02,BY1+.035,1.36,1.42,wd)
        [ball(.30,(BX+q*.33,2.72,.99),pl,None,(1.05,.62,.42),32) for q in (-1,1)]
        def sheet(u,v):
            a=(u-.5)*2.32; b=v*1.62-.36; xd=max(0,abs(a)-.79); yd=max(0,-b); w=.016*math.sin(a*9+b*5)+.012*math.sin(b*13-a*4); leg=.13*math.exp(-((abs(a)-.13)/.10)**2)*sm(.10,.35,b)*(1-.25*b); dr_=xd+yd; edge=.03*math.sin(a*7+b*6)
            return (BX+math.copysign(min(abs(a),.79),a)*(1+.02*min(1,dr_*6))+(.02*math.sin(b*12) if xd>0 else 0),BY0-.045+max(b,0)-(.02*math.sin(a*11) if yd>0 else 0),max(.565+edge*.6,.885+(w+leg if dr_<=0 else w*.3)-dr_*1.0))
        s.bk=grid("bk",sheet,90,64,bl); s.ns=model("ClassicNightstand_01",(.47,2.70,0),0,.85); bpy.context.view_layer.update(); s.nz=max((o.matrix_world@V(c)).z for o in s.ns.children_recursive if o.type=="MESH" for c in o.bound_box); print("NIGHT",s.nz,flush=True)
        c0=set(bpy.data.objects); box("ck",.33,.61,2.60,2.70,s.nz,s.nz+.145,flat("cb",(.015,.013,.016),.35)); quad("cd",[(.345,2.597,s.nz+.012),(.595,2.597,s.nz+.012),(.595,2.597,s.nz+.130),(.345,2.597,s.nz+.130)],pic("dig",digits("247"),3.2)); s.ck=[o for o in bpy.data.objects if o not in c0]; s.ckl=light("AREA",(.47,2.56,s.nz+.07),.35,to=(.3,1.9,s.nz+.1),size=.14,color=(1,.12,.08))
        s.H=hero(); s.M=monster(); rig_phone(s); s.up=quad("up",[(BX+.18,1.30,.012),(BX+.26,1.33,.012),(BX+.21,1.47,.012),(BX+.13,1.44,.012)],emis("upg",(.40,.62,1),3.4)); s.upl=light("AREA",(BX+.2,1.38,.05),0,to=(BX+.2,1.38,1),size=.12,color=(.5,.72,1))
        s.moon=light("SPOT",(-2.0,-1.9,2.3),700,to=(-.3,3,1.0),spot_size=math.radians(62),spot_blend=.6,shadow_soft_size=.02,color=CL); s.g=gobo(-.9,.85,-1.5,-.2,5); s.key=light("AREA",far,0,size=.35); s.fill=light("AREA",(1.6,-.2,2.3),16,to=(-.2,3,.8),size=1.4,color=(.42,.54,1))
        s.hall=light("AREA",(1.37,4.6,.55),0,to=(1.37,3.0,.10),size=.5,color=WARM); s.gap=quad("gp",[(DX0,3.30,.002),(DX1,3.30,.002),(DX1,3.30,.30),(DX0,3.30,.30)],emis("gp",WARM,2.4)); s.spill=light("AREA",(1.37,2.93,.05),0,to=(1.37,1.4,.0),size=.7,color=WARM); s.spill.data.shape="RECTANGLE"; s.spill.data.size_y=.03
        s.legs=[box("fs",x-.085,x+.085,3.06,3.10,0,.32,dk) for x in (1.20,1.52)]; s.fs=[quad("fsh",[(x-.075,2.95,.004),(x+.075,2.95,.004),(x+.16,1.75,.004),(x-.10,1.75,.004)],dk) for x in (1.20,1.52)]; s.world((.002,.003,.006))
    def K(s,p,q,e,c=(.72,.82,1),z=.35): aim(s.key,p,q); s.key.data.energy=e; s.key.data.color=c; s.key.data.size=z
    def base(s):
        s.H.pose(far); s.M.pose(far); s.H.palm=(0,0); s.ph.location=far; s.ph.scale=(1,1,1); s.ph.rotation_euler=(0,0,0); s.hh.location=(0,40,0); s.phl.data.energy=0; s.scr.data.materials[0]=s.son; s.key.data.energy=0; s.up.location=far; s.upl.data.energy=0; s.dr.rotation_euler=(0,0,0); s.lev.rotation_euler=(0,0,0); s.hall.data.energy=0; s.spill.data.energy=0; s.gap.hide_render=True; s.moon.data.energy=700; s.fill.data.energy=16; s.ckl.data.energy=.35; [setattr(o,"location",far) for o in s.legs+s.fs]; s.c.data.lens=25; aim(s.moon,(-2.0,-1.9,2.3),(-.3,3,1.0))
    def feet(s,x,on=1): # someone stands behind the door
        for q,o in enumerate(s.legs): o.location=(x,0,0) if on else far
    def door(s,e): s.gap.hide_render=e<=0; s.spill.data.energy=3.0*e; s.hall.data.energy=30*e
    def sit(s,t,head,face,phone=True,e=.8,bend=(0,-.03),x=BX,y=2.42): # sitting up in bed
        px,py,pz=x+.0,y-.40,1.27
        if phone: s.ph.location=(px,py,pz+.003*nz(t*9,2)); s.ph.scale=(1.9,)*3; s.ph.rotation_euler=(-.25,0,math.pi); s.phl.data.energy=e
        ar=[((q*.29,-.12,.62),((px+q*.075-x)/.86,(py+.03-y)/.86,(pz-.07-.60)/.86)) for q in (-1,1)] if phone else [((q*.27,-.08,.62),(q*.12,-.235,.76)) for q in (-1,1)]
        s.H.pose((x,y,.60),0,head,bend,math.sin(t*5),ar,0,0,face)
    def at(s,t,half=False):
        s.base(); H,M=s.H,s.M; tr=nz(t*9,3); s.g.rotation_euler=(0,.05*math.sin(t*1.25),0); B1=X_(41.55); BZ=X_(22.98)
        if t<5.14: # but you have been in bed for two hours
            k=P_(3.183,5.14,t); u=t-3.183; s.sit(t,(.05*math.sin(t*2)+.02*tr,.10-.12*sm(4.0,4.3,t),0),face("open") if t>4.36 else sc(look=(0,0) if t>4.0 else (0,.6),lid=1 if 3.62<t<3.70 else 0),e=1.1); s.K((-1.3,.9,1.9),(BX,2.4,1.4),9); z=k*k*(3-2*k); aim(s.c,V((lerp(.18,BX+.05,z),lerp(-.35,.98,z),lerp(1.62,1.52,z)))+cs(t),(lerp(-.45,BX,z),2.6,lerp(1.18,1.50,z)),1.5-3*k); return
        if t<11.64: # eleven minutes ago
            k=P_(10.04,11.64,t); s.sit(t,(-.05+.02*tr,.12,.62*sm(10.2,10.5,t)),sc(look=(q1(.8*sm(10.1,10.35,t)),.3 if t>10.2 else .5)),e=.7); s.K((-1.2,1.2,1.9),(BX,2.4,1.4),7); aim(s.c,V((lerp(1.02,.96,k),lerp(1.00,1.12,k),1.0))+cs(t,.004),(-.20,2.69,.84),-1+2*k); return
        if t<15.35: # typing
            k=P_(13.6,15.35,t); s.sit(t,(.04*math.sin(t*2.3)+.02*tr,.16,-.12),sc(look=(0,.7),lid=1 if 14.3<t<14.37 else 0),e=1.4); s.ph.rotation_euler=(-.25,.01*math.sin(t*30),math.pi); s.K((.2,1.0,2.1),(BX,2.4,1.4),3.2); aim(s.c,V((lerp(-1.42,-1.18,k),lerp(1.22,1.36,k),1.62))+cs(t),(BX+.03,2.44,1.46),2-3*k); return
        if t<16.54 or 22.97<=t<23.97: # ...a phone buzzes under your own bed
            late=t>20; a=22.97 if late else 16.02; on=t>(a+.07) and (not late or t>23.02); bz=math.exp(-(t-a-.07)*5)*nz(t*60,1) if on else 0; k=P_(a,a+(1.0 if late else .53),t); s.sit(t,(.02*tr,.16,0),sc(look=(0,.7))); s.up.location=(.004*bz,0,0) if on else far; s.upl.data.energy=7 if on else 0; s.moon.data.energy=430; s.fill.data.energy=9; s.K((BX+.5,-.8,1.4),(BX,1,.5),3)
            if late and t>23.30: e=sm(23.30,23.55,t); M.sc=.95; Bed.lie(s,M,BX-.18,1.62,0,(.12,0,.05),face("m",lid=q1(1-e),mono=True),glow=7)
            aim(s.c,V((BX+.10,lerp(-.75,-.42,k) if late else lerp(-1.1,-.95,k),lerp(.40,.30,k) if late else .62))+cs(t),(BX+.05,1.4,lerp(.44,.36,k) if late else .60),1); return
        if t<18.5: # you look at the door
            k=P_(17.72,18.5,t); h=sm(17.80,18.05,t); s.sit(t,(.04*h+.03*tr,.08*(1-h),.75*h),sc(look=(q1(.9*sm(17.74,17.86,t)),0)),e=.9); s.K((-1.2,1.0,1.8),(BX,2.4,1.4),7); aim(s.c,V((lerp(-.50,-.46,k),lerp(1.10,1.22,k),1.58))+cs(t,.008),(BX+.02,2.44,1.50),1.5); return
        if t<22.09: # it is outside your door
            st=[X_(v) for v in (30.44,30.66,30.95,31.25)]; s.door(1.0*(1 if t>20.55 else .4)); w=sum(eo((t-x)*7) for x in st)/4; s.feet(-.62*(1-w)); jt=max([math.exp(-(t-x)*12) for x in st if t>=x]+[0]); s.moon.data.energy=420; s.fill.data.energy=13; k=P_(20.49,22.09,t); lv=.35*sm(21.75,22.05,t); s.lev.rotation_euler=(0,lv,0); aim(s.c,V((lerp(1.12,1.30,k),lerp(.55,1.45,k*k),lerp(.42,.34,k)+.006*jt))+cs(t,.005),(1.36,3,lerp(.62,.40,k)),-1+2*k); return
        if t<25.19: # through the wall
            k=P_(23.97,25.19,t); h=sm(23.97,24.35,t); s.H.pose((-1.90,1.55,0),.25,(-.20*h+.02*tr,.02,-.20),(-.05*h,-.02),math.sin(t*3),[((-.30,-.16,.80),(-.27,-.30,.98)),((.29,-.02,.62),(.24,-.10,.42))],0,0,sc(look=(-.9 if t<24.55 else 0,0),lid=0)); s.K((-.9,.2,1.7),(-1.9,1.55,1.0),13); s.moon.data.energy=380; aim(s.c,V((lerp(-1.18,-1.32,k),lerp(-.30,.10,k),1.15))+cs(t),(-1.80,1.6,1.02),-2+3*k); return
        if t<28.93: # so who is texting you
            sp=t-28.19; j=math.exp(-sp*5); s.sit(t,(.05*nz(t*20,4)*j+.03*tr,-.04,0),face("open") if t>28.24 else sc(look=(0,.6)),phone=False); s.K((BX-.5,1.4,1.15),(BX,2.4,1.5),6,(.55,.75,1)); aim(s.c,V((BX+.03*j*nz(t*30,1),1.42-.10*eo(sp*2),1.52+.03*j*nz(t*30,2))),(BX,2.44,1.52),3*j*nz(t*24,3)); return
        if t<29.284: # the handle moves
            k=P_(28.93,29.284,t); s.door(1); s.feet(0); s.lev.rotation_euler=(0,.62*sm(28.95,29.2,t),0); s.moon.data.energy=260; s.K((.7,1.6,1.4),(1.05,3,1.05),7); aim(s.c,V((.96,2.22-.06*k,1.12))+cs(t,.003),(1.08,3,1.04),2); return
        if t<31.22: # A: under the bed
            k=P_(29.284,31.22,t); e=sm(30.25,30.6,t); bl=1 if 30.86<t<30.95 else 0; g=q1(sm(30.72,31.15,t)); M.sc=.95; s.moon.data.energy=300; s.fill.data.energy=7; s.K((BX-.4,-.7,.6),(BX,1.2,.55),13,RD)
            if e>0: Bed.lie(s,M,BX+.02,lerp(1.75,1.45,sm(30.6,31.2,t)),0,(.14,0,.05),face("m",grin=g,lid=q1(max(1-e,bl)),mono=True),glow=9)
            aim(s.c,V((BX+.05,lerp(-.95,.02,k),lerp(.62,.25,k)))+cs(t),(BX,1.5,lerp(.58,.41,k)),1.5-3*k); return
        if t<33.51: # B: the door
            kn=[X_(v) for v in (44.3,44.62,44.94)]; jt=max([math.exp(-(t-x)*14) for x in kn if t>=x]+[0]); s.door(1.25); s.feet(0); k=P_(31.22,33.51,t); s.dr.rotation_euler=(0,0,.012*jt); s.lev.rotation_euler=(0,.5*jt,0); s.moon.data.energy=300; s.fill.data.energy=9; s.K((.5,1.2,.4),(1.37,3,1.0),15,RD); aim(s.c,V((lerp(1.10,1.30,k)+.012*jt*nz(t*40,1),lerp(-.10,1.05,k),1.08+.012*jt*nz(t*40,2)))+cs(t),(1.37,3,1.02),-1.5+3*k); return
        # the choice: between the bed and the door
        k=P_(33.51,37.33,t); op=X_(48.7); o=sm(op,op+.75,t); s.door(1.3); s.feet(0,t<op); s.dr.rotation_euler=(0,0,.75*o); sd=-1 if (33.75<t<34.25 or 35.1<t<35.6) else 1 if (34.25<t<35.1 or t>35.6) else 0; lk=eo(3*(t-max([c for c in (33.51,33.75,34.25,35.1,35.6) if c<=t])))
        if t<op+.12: H.pose((.42+.02*nz(t*2,1),1.55,0),0,(.07*sd*lk+.03*tr,.02,.55*sd*lk),(.02*sd*lk,-.03),math.sin(t*8),fear(tr),0,0,sc(look=(.8*sd,0),lid=1 if 34.9<t<34.97 else 0))
        else: H.pose((.34,1.45,0),0,(.05*tr,-.05,.35),(-.04,.02),math.sin(t*9),fear(tr),0,0,face("open",look=(.7,0)))
        if t>=op: M.sc=1.12; M.pose((1.20,3.55-.35*sm(op+.2,op+.9,t),0),0,(-.18*o,.05,0),(0,-.06),0,[((-.34,-.12,.74),(-.30,-.42,.80)),((.30,-.05,.62),(.28,-.10,.36))],0,0,face("m",grin=q1(sm(op+.15,op+.6,t)),mono=True),9)
        on=t>33.51 and int(t*2.2)%2==0; s.up.location=(0,0,0) if on else far; s.upl.data.energy=5 if on else .2; s.moon.data.energy=430; s.fill.data.energy=12; [setattr(o,'hide_render',True) for o in s.ck]; s.K((.2,-.3,1.7),(.42,1.55,1.0),15); aim(s.c,V((lerp(.46,.58,k),lerp(-.95,-.42,k),1.12))+cs(t,.006+.006*k),(lerp(.44,.62,k),2.2,lerp(.98,1.0,k)),-1.5+3*k)
    def phone(s,on): # one picture of the phone in your hand, screen black or white: the chat is put in later
        s.base(); s.hh.location=(0,0,0); s.ph.location=(BX,1.55,1.42); s.ph.rotation_euler=(-.10,.03,0); s.phl.data.energy=.16; s.sit(20,(0,0,0),sc(),phone=False); s.H.pose(far); s.K((BX-.3,.9,2.1),(BX,1.6,1.3),2.2); s.scr.data.materials[0]=s.son if on else s.soff; aim(s.c,(BX+.004,1.376,1.428),(BX+.006,1.55,1.420)); s.c.data.lens=26
# ---------------------------------------------------------------- the door camera, the lock
class Cam1(Porch):
    def build(s): super().build(); s.H=hero(); s.M=monster(); s.B.pose(far)
    def at(s,t,half=False):
        H,M=s.H,s.M; H.pose(far); M.pose(far); tr=nz(t*9,3); s.c.data.lens=22; s.por.data.energy=62; s.por.data.color=(.9,1,.92); s.fill.data.energy=5; s.rim.data.energy=60; s.rim.location=(1.5,3.2,2.3); aim(s.rim,(1.5,3.2,2.3),(0,1.4,1.0)); aim(s.fill,(0,-.4,1.0),(0,2,.9)); aim(s.por,(.25,-.1,2.35),(0,1.4,.6)); aim(s.c,(0,-.25,1.18),(.02,2,1.06),.5*nz(t*2,3))
        if t<F0: # what it caught
            q=F0/4; i=int(t/q); u=t-i*q; y=(1.20,1.02,.86,.70)[i]; x=(.02,-.04,-.02,0)[i]; ti=(.10,-.20,.14,-.10)[i]; g=(.7,.8,.9,1.)[i]; s.por.data.energy=11; s.fill.data.energy=1.6; M.sc=1.0; j=math.exp(-u*9); M.pose((x+.03*j*nz(t*40,1),y,0),0,(ti*(1+.25*eo(u*2))+.04*tr,.08,0),(ti*.12,-.08),0,[((q_*.34,-.12,.70),(q_*.29,-.36,.60+.14*(i>1))) for q_ in (-1,1)],0,0,face("m",grin=g,mono=True),9); return
        if t<3.19: # it is you
            u=t-F0; g=q1(sm(F0+.28,F0+.75,t)); H.pose((0,lerp(.88,.70,sm(F0+.25,F0+1.0,t)),0),0,(-.10+.24*sm(F0+.3,F0+.9,t),.02,0),(0,-.03),0,None,0,0,face("evil",grin=g) if g>.05 else face("blank")); return
        up=sm(X_(13.35),X_(13.75),t); g=q1(sm(X_(14.3),X_(14.95),t)); side=1-sm(7.55,7.8,t); H.pose((.02,1.00-.28*sm(8.9,9.7,t),0),0,(.16*side-.20*g+.02*tr,.22*(1-up)-.06*up,-.80*side),(.03*side,-.04),math.sin(t*1.5)*.4,None,0,0,face("evil",grin=g) if g>.05 else face("blank",look=(-.8,.3) if side>.5 else (0,0) if up>.5 else (0,.7)))
class Lock(Set): # it unlocks the door with your key
    def build(s):
        wl=pbr("damaged_plaster",.6,(.62,.68,.70),1.5); dr=pbr("peeling_painted_wall",.55,(.34,.52,.46),1.5,.9,.8); wp=pbr("wood_peeling_paint_weathered",.8,(.75,.75,.78),1.2); br=flat("br",(.30,.20,.08),.28); st=flat("st",(.75,.72,.62),.22); bk=flat("bk",(.004,.004,.006),1)
        box("w",-2.2,-.46,0,.14,0,2.6,wl); box("w",.46,2.2,0,.14,0,2.6,wl); box("fr",-.54,-.44,-.03,.15,0,2.2,wp); box("fr",.44,.54,-.03,.15,0,2.2,wp); quad("in",[(-3,.5,0),(3,.5,0),(3,.5,2.6),(-3,.5,2.6)],bk)
        s.dr=empty(); s.dr.location=(-.44,.07,0); P=[box("d",-.435,.435,.05,.10,.01,2.18,dr)]+[box("dp",a,b,.03,.055,z0,z1,dr) for a,b in ((-.34,-.05),(.05,.30)) for z0,z1 in ((.25,.85),(1.28,1.98))]+[box("pl",.335,.405,.036,.052,.86,1.16,br),ball(.036,(.37,-.02,1.09),br,None,(1,1,1),40),ball(.014,(.37,.02,1.09),br,None,(1,2,1),20),box("kh",.366,.374,.030,.037,.920,.948,bk)]
        s.k=empty(); s.k.location=(.37,.0,.945); K=[box("ks",.3655,.3745,-.110,.035,.9405,.9495,st)]; bpy.ops.mesh.primitive_torus_add(major_radius=.026,minor_radius=.0058,location=(.37,-.132,.945),rotation=(0,math.pi/2,0),major_segments=32,minor_segments=12); o=bpy.context.object; o.data.materials.append(st); bpy.ops.object.shade_smooth(); K.append(o); bpy.context.view_layer.update()
        for o in K: par(o,s.k)
        for o in P+[s.k]: par(o,s.dr)
        s.H=hero(); s.key=light("SPOT",(-.6,-1.5,2.0),190,to=(.3,0,1.0),spot_size=math.radians(50),spot_blend=.7,shadow_soft_size=.05,color=(1,.90,.72)); s.fill=light("AREA",(1.0,-1.2,.7),11,to=(.3,0,1.0),size=.7,color=(.45,.62,1)); s.world((.004,.006,.012))
    def at(s,t,half=False):
        a=5.144; in_=eo((t-a)*3.2); tu=sm(X_(11.45),X_(11.78),t); od=X_(12.3); o=sm(od-.06,od+.42,t); s.k.rotation_euler=(0,-1.45*tu,0); s.k.location=(.37,-.05*(1-in_),.945); s.dr.rotation_euler=(0,0,.62*o)
        c,q=math.cos(.62*o),math.sin(.62*o); hx,hy=.81,-.232-.05*(1-in_); wx,wy=-.44+hx*c-hy*q,.07+hx*q+hy*c; hx_,hy_=.92,-.72; s.H.pose((hx_,hy_,.05),0,(0,0,0),(0,0),0,[((-.36,.16,.72),((wx-hx_)/.86+.02,(wy-hy_)/.86,(.945-.05)/.86)),((.29,.015,.63),(.255,-.03,.40))],0,0,face("blank")); s.key.data.energy=190; k=P_(a,7.0,t); aim(s.c,V((lerp(-.10,.0,k),lerp(-.60,-.52,k),lerp(1.10,1.05,k)))+cs(t,.004),(.37,-.03,lerp(1.01,.99,k)),3-4*k); s.c.data.lens=27
# ---------------------------------------------------------------- the stairs, seen from the top
class Stairs(Set):
    N=11; DY,DZ=.26,.185
    def build(s):
        wl=pbr("decrepit_wallpaper",.5,(.80,.74,.62),1.3,.8,1.2); wd=pbr("worn_planks",.8,(.52,.43,.36),1.4); cp=pbr("dirty_carpet",.8,(.42,.13,.13),1.2); ce=pbr("damaged_plaster",.45,(.6,.58,.54),1.3); fl=pbr("old_wood_floor",.6,(.62,.55,.5),1.2); W_=.62; s.Z=-s.N*s.DZ; s.Y=s.N*s.DY
        box("l",-W_-.1,-W_,-2,s.Y+2.3,s.Z,2.4,wl); box("r",W_,W_+.1,-2,s.Y+2.3,s.Z,2.4,wl); box("e",-W_,W_,s.Y+2.2,s.Y+2.3,s.Z,2.4,wl); box("t",-W_,W_,-2,0,-.1,0,fl); box("tc",-.30,.30,-2,.012,-.005,.008,cp); box("b",-W_,W_,s.Y-.3,s.Y+2.3,s.Z-.1,s.Z,fl); box("c",-W_,W_,-2,s.Y+2.3,2.4,2.5,ce); box("c2",-W_,W_,s.Y+.6,s.Y+2.3,s.Z+2.5,2.4,ce)
        for i in range(s.N): z=-(i+1)*s.DZ; y=i*s.DY; box("s",-W_,W_,y,y+s.DY+.02,z-.2,z,wd); box("sc",-.30,.30,y,y+s.DY+.026,z-.18,z+.008,cp); box("sn",-W_,W_,y-.02,y+.012,z+s.DZ-.035,z+s.DZ-.0,wd)
        for q in (-1,1): o=box("hr",q*W_-(.05 if q>0 else 0),q*W_+(0 if q>0 else .05),0,math.hypot(s.Y,s.Z)+.2,-.025,.025,wd,(q*W_,0,0)); o.location=(q*W_,-.1,.82); o.rotation_euler=(-math.atan2(-s.Z,s.Y),0,0)
        [model("hanging_picture_frame_01",(-W_+.015,.75+i*1.0,.95-i*.70),math.pi/2,.7) for i in range(2)]
        s.lb=ball(.055,(0,s.Y+1.15,s.Z+2.18),emis("lb",(1,.72,.38),0),None,(1,1,1.2),24); s.lm=s.lb.data.materials[0]; s.L=light("SPOT",(0,s.Y+1.1,s.Z+2.1),0,to=(0,s.Y+.7,s.Z),spot_size=math.radians(150),spot_blend=.6,shadow_soft_size=.05,color=(1,.66,.34)); s.L2=light("AREA",(0,s.Y+2.0,s.Z+1.5),0,to=(0,.5,-.2),size=.6,color=(1,.60,.30)); s.fill=light("AREA",(0,-1.2,2.2),3,to=(0,1.5,-.6),size=.8,color=(.42,.56,1)); s.M=monster(); s.world((.003,.004,.008))
    def at(s,t,half=False):
        M=s.M; on=1 if t>LON and not (LON+.07<t<LON+.13) else 0; tr=nz(t*9,3); M.sc=1.12
        if t<13.7:
            k=P_(11.64,13.6,t); y=s.Y+.75; M.pose((0,y,s.Z),0,(.24*eo((t-LON-.35)*2)+.02*tr,-.16,0),(0,0),0,None,0,0,face("m",mono=True,lid=0 if t>LON+.22 else 1),8 if on else 0); z=k*k; aim(s.c,V((.05,-.75+.55*z,1.42-.10*z))+cs(t,.007),(0,s.Y+.4,s.Z+lerp(.95,.75,z)),-1.5+3*k)
        else: # the stairs creak
            on=0 if any(x<t<x+.05 for x in (19.20,19.31)) else 1; cr=[X_(v) for v in (28.75,29.17,29.59)]; base=.10*P_(18.5,19.7,t); ks=[7.6,5.4,3.3,1.55]; i=sum(t>=c-.04 for c in cr); p=ks[i-1]+(ks[i]-ks[i-1])*eo((t-cr[i-1]+.04)*5) if i else ks[0]+.25-base*2.5; st=max(0,p); y=st*s.DY+.10; z=-(math.ceil(st))*s.DZ if st>0 else 0; z=-(st+.35)*s.DZ; ph=p*.5; w=math.sin(ph*6.283); g=q1(sm(19.75,20.4,t)); M.pose((.03*w,y,z),0,(.18*w+(.14 if i%2 else -.14)*(i>0),-.10,0),(.03*w,-.14),0,[((q*.32,-.12,.70),(q*.28,-.32,.52+.10*q*w)) for q in (-1,1)],ph%1+1e-4,0,face("m",grin=g,mono=True),9); k=P_(18.5,20.49,t); jt=max([math.exp(-(t-c)*9) for c in cr if t>=c]+[0]); aim(s.c,V((-.03+.012*jt*nz(t*40,1),-.62-.12*k,1.36+.012*jt*nz(t*40,2)))+cs(t,.007),(0,1.6,lerp(-.42,.25,k*k)),1.5-3*k)
        s.lm.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=16*on; s.L.data.energy=330*on; s.L2.data.energy=26*on; s.fill.data.energy=5 if on else 30
# ---------------------------------------------------------------- your brother, fast asleep
class Sleep(Room):
    def build(s): super().build(); s.pil=ball(.30,(-1.22,2.42,.66),cloth(lin('#a9b2c4'),None,0),None,(1.25,.75,.40),32); s.cov=ball(.36,(-1.24,1.12,.76),cloth(lin('#26303c'),None,0),None,(1.12,2.05,.50),64); tx=bpy.data.textures.new('cl','CLOUDS'); tx.noise_scale=.22; m=s.cov.modifiers.new('w','DISPLACE'); m.texture=tx; m.strength=.075; m.mid_level=.5
    def at(s,t,half=False):
        s.hide(); s.doors(0,0); [setattr(o,"hide_render",True) for o in s.fp]; B=s.B; br=.5-.5*math.cos((t-25.0)*2*math.pi/1.7); x,y=-1.22,1.20; B.pose((x,y,.79),0,(.0,.0,1.08),(0,0),br*1.5,[((q*.30,-.10,.66),(q*.08,-.22,.62)) for q in (-1,1)],0,0,face("open" if br>.5 else "blank",lid=1)); B.root.rotation_euler=(math.radians(-90),0,0); s.moon.data.energy=620; aim(s.moon,(1.5,-1.9,2.3),(-1.15,1.9,.7)); s.fill.data.energy=20; aim(s.fill,(.9,.2,2.3),(-1.2,2,.7)); aim(s.key,(.3,1.6,1.7),(-1.2,2.4,.9)); s.key.data.energy=11; s.key.data.color=(.74,.83,1); k=P_(25.19,26.88,t); aim(s.c,V((lerp(.62,.28,k),lerp(1.60,1.84,k),lerp(1.60,1.50,k)))+cs(t),(-1.14,lerp(2.02,2.10,k),lerp(.92,.98,k)),-1+2*k)
JOB1={"cam":(Cam1,[(0,76),(168,241)]),"lock":(Lock,[(123,168)]),"stairs":(Stairs,[(279,326),(444,492)]),"sleep":(Sleep,[(605,645)]),"mine":(Mine,[(76,123),(241,279),(326,368),(384,397),(425,444),(492,530),(551,605),(676,896)])}
if __name__=="__main__":
    k,w,spp,thr,D=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),sys.argv[5]; cls,rg=JOB1[k]; want=None if sys.argv[6]=="all" else {int(float(x)*FPS) for x in sys.argv[6].split(",")}; S=cls(w,spp,thr); os.makedirs(D,exist_ok=True); r=S.s.render
    if k=="mine":
        for on in (0,1):
            p=f"{D}/phone{on}.png"
            if not os.path.exists(p): S.phone(on); r.image_settings.file_format="PNG"; r.filepath=p; bpy.ops.render.render(write_still=True); r.image_settings.file_format="JPEG"; print("phone",on,flush=True)
        from bpy_extras.object_utils import world_to_camera_view as wc
        S.phone(1); bpy.context.view_layer.update(); json.dump([[wc(bpy.context.scene,S.c,S.scr.matrix_world@v.co).x,1-wc(bpy.context.scene,S.c,S.scr.matrix_world@v.co).y] for v in S.scr.data.vertices],open(f"{D}/phone.json","w")) if want is None or True else 0
    for a,b in rg:
        for f in range(a,b):
            p=f"{D}/{f:04d}.jpg"
            if (want is not None and f not in want) or os.path.exists(p): continue
            t0=time.time(); S.at((f+.5)/FPS); S.s.cycles.seed=f; r.filepath=p; bpy.ops.render.render(write_still=True); print("F",f,round(time.time()-t0,1),flush=True)
