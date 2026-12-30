# our stickmen as real 3D dolls: round heads with drawn faces, pyjamas, soft limbs. Every pose is computed per frame
import sys,os,math,time; sys.path.insert(0,'/home/user/scary-videos-nurlan/real'); import scene as _sc
_p0=_sc.pbr
def pbr(name,scale=1.0,tint=(1,1,1),bump=1.0,sat=1.0,val=1.0,dirt=.25): return _p0(name,scale,tint,bump*.6,sat,val,.80) # no dark damp stains: they looked like dirty shadows
_sc.pbr=pbr
from scene import *
import numpy as np; from PIL import Image,ImageDraw,ImageFilter
HERE="/home/user/scary-videos-nurlan/doll/"; lin=lambda h:tuple((lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4))(int(h[i:i+2],16)/255) for i in (1,3,5))+(1,)
INK=(26,17,28,255)
def facepic(kind,look=(0,0),lid=0.,grin=0.,mono=False,S=1024):
    # drawn on a square that covers the front of the head: x right, y up, 1 = head radius
    k=2; W=S*k; im=Image.new("RGBA",(W,W),(255,255,255,0) if mono else (26,17,28,0)); d=ImageDraw.Draw(im); P=lambda x,y:((x+1)/2*W,(1-y)/2*W); L=W/2
    def line(pts,w,col=INK):
        q=[P(*p) for p in pts]; d.line(q,fill=col,width=int(w*L),joint="curve"); [d.ellipse((x-w*L/2,y-w*L/2,x+w*L/2,y+w*L/2),fill=col) for x,y in q]
    def ell(x,y,rx,ry,col): a,b=P(x,y); d.ellipse((a-rx*L,b-ry*L,a+rx*L,b+ry*L),fill=col)
    if mono: # the monster: eyes and teeth of light
        for s in (-1,1): ell(s*.33,.12,.105,.105*(1-lid),(255,255,255,255))
        if grin>0:
            n=11; w=.30+.34*min(1,grin); top=lambda u:-.27+.17*u*u*min(1,grin); dep=lambda u:(.30*min(1,grin)+.03)*(1-u*u)**.7
            for i in range(n):
                a,b=-1+2*i/n,-1+2*(i+1)/n; m=(a+b)/2; g=.012; d.polygon([P(a*w+g,top(a)),P(b*w-g,top(b)),P(m*w,top(m)-dep(m)*.72)],fill=(255,255,255,255))
                if i<n-1: a2=m; b2=m+2/n; m2=(a2+b2)/2; d.polygon([P(a2*w+g,top(a2)-dep(a2)),P(b2*w-g,top(b2)-dep(b2)),P(m2*w,top(m2)-dep(m2)*.34)],fill=(255,255,255,255))
        return im.resize((S,S),Image.LANCZOS)
    r=.235; evil=kind in ("evil","yell")
    for s in (-1,1):
        cx=s*.262; cy=.05
        ell(cx,cy,r+.05,r+.05,INK); ell(cx,cy,r,r,(250,246,240,255))
        pr=.055 if evil else .07 if kind=="blank" else .088; lx=cx+look[0]*(r-pr-.02); ly=cy+look[1]*(r-pr-.02); ell(lx,ly,pr,pr,INK)
        if not evil: ell(lx-.028,ly+.03,.026,.026,(255,255,255,255))
        if lid>0: # eyelid comes down
            x0,y0=P(cx-r,cy+r); x1,y1=P(cx+r,cy+r-2*r*lid); m=Image.new("L",(W,W),0); e=ImageDraw.Draw(m); a,b=P(cx,cy); e.ellipse((a-r*L,b-r*L,a+r*L,b+r*L),fill=255); e.rectangle((0,y1,W,W),fill=0); im.paste((214,170,140,255),(0,0),m); d=ImageDraw.Draw(im); line([(cx-math.sqrt(max(0,1-(1-2*lid)**2))*r,cy+r-2*r*lid),(cx+math.sqrt(max(0,1-(1-2*lid)**2))*r,cy+r-2*r*lid)],.035)
        # brows: scared ones go up in the middle, evil ones go down
        q=(.05 if evil else 0 if kind=="blank" else -.07); line([(cx-s*.17,.42-q),(cx,.455+(0 if evil else .02)),(cx+s*.17,.42+q)],.058)
    if kind=="yell":
        ell(0,-.43,.30,.235,INK); d.rounded_rectangle((*P(-.215,-.27),*P(.215,-.345)),20,fill=(246,240,222,255)); d.rounded_rectangle((*P(-.17,-.53),*P(.17,-.585)),20,fill=(246,240,222,255)); [line([(x,-.262),(x,-.35)],.014) for x in (-.14,-.07,0,.07,.14)]
    elif evil and grin>0:
        w=.20+.36*grin; h=.05+.15*grin; T=[(-w+2*w*i/24,-.36+.20*grin*((-1+2*i/24)**2)) for i in range(25)]; B=[(x,y-h*max(0,1-(x/w)**2)**.75) for x,y in T]
        d.polygon([P(*p) for p in T+B[::-1]],fill=(246,240,222,255)); [line([(x,-.36+.2*grin*(x/w)**2),(x*.985,-.36+.2*grin*(x/w)**2-h*max(0,1-(x/w)**2)**.75)],.016) for x in [w*q/6 for q in range(-5,6)]]; mid=[(x,y-h*.5*max(0,1-(x/w)**2)**.75) for x,y in T]; line(mid,.018); line(T,.045); line(B,.045); line([(-w-.03,-.36+.2*grin+.05),(-w,-.36+.2*grin)],.045); line([(w+.03,-.36+.2*grin+.05),(w,-.36+.2*grin)],.045)
    elif kind=="blank": line([(-.15,-.40),(.15,-.40)],.05)
    elif kind=="open": ell(0,-.42,.15,.19,INK); ell(0,-.49,.09,.07,(176,62,70,255))
    else: line([(-.22+.44*i/24,-.40+.033*math.sin(i/24*math.pi*6)) for i in range(25)],.048)
    return im.resize((S,S),Image.LANCZOS)
_IM={}
def face(*a,**k):
    key=repr((a,sorted(k.items())))
    if key not in _IM: p=f"{HERE}o/f{len(_IM):03d}_{os.getpid()}.png"; facepic(*a,**k).save(p); _IM[key]=bpy.data.images.load(p)
    return _IM[key]
def bump(m,sc,st,det=4):
    n,l=nodes(m); b=n["Principled BSDF"]; t=n.new("ShaderNodeTexCoord"); no=n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=sc; no.inputs["Detail"].default_value=det; l.new(t.outputs["Object"],no.inputs[0]); q=n.new("ShaderNodeBump"); q.inputs["Strength"].default_value=st; q.inputs["Distance"].default_value=.004; l.new(no.outputs[0],q.inputs["Height"]); l.new(q.outputs[0],b.inputs["Normal"]); return no
def skinmat(col,R,emit=0,rough=.5):
    m=bpy.data.materials.new("skin"); n,l=nodes(m); b=n["Principled BSDF"]; b.inputs["Roughness"].default_value=rough; b.inputs["Specular IOR Level"].default_value=.5 if emit else .16; bump(m,38,.10) if not emit else bump(m,14,.9,8)
    t=n.new("ShaderNodeTexCoord"); s=n.new("ShaderNodeSeparateXYZ"); l.new(t.outputs["Object"],s.inputs[0]); c=n.new("ShaderNodeCombineXYZ")
    for ax,i in (("X",0),("Z",1)): q=n.new("ShaderNodeMath"); q.operation="MULTIPLY_ADD"; q.inputs[1].default_value=1/(2*R); q.inputs[2].default_value=.5; l.new(s.outputs[ax],q.inputs[0]); l.new(q.outputs[0],c.inputs[i])
    im=n.new("ShaderNodeTexImage"); im.extension="CLIP"; l.new(c.outputs[0],im.inputs[0]); f=n.new("ShaderNodeMath"); f.operation="LESS_THAN"; f.inputs[1].default_value=0; l.new(s.outputs["Y"],f.inputs[0]); a=n.new("ShaderNodeMath"); a.operation="MULTIPLY"; l.new(f.outputs[0],a.inputs[0]); l.new(im.outputs["Alpha"],a.inputs[1])
    mx=n.new("ShaderNodeMix"); mx.data_type="RGBA"; mx.inputs[6].default_value=col; l.new(a.outputs[0],mx.inputs[0]); l.new(im.outputs["Color"],mx.inputs[7]); l.new(mx.outputs[2],b.inputs["Base Color"])
    if emit: b.inputs["Emission Color"].default_value=(.8,.93,1,1); e=n.new("ShaderNodeMath"); e.operation="MULTIPLY"; e.inputs[1].default_value=emit; l.new(a.outputs[0],e.inputs[0]); l.new(e.outputs[0],b.inputs["Emission Strength"]); m["em"]=e.name
    return m,im
def cloth(col,col2,N,rough=.9):
    m=bpy.data.materials.new("cloth"); n,l=nodes(m); b=n["Principled BSDF"]; b.inputs["Roughness"].default_value=rough; no=bump(m,210,.5,2)
    if "Sheen Weight" in b.inputs: b.inputs["Sheen Weight"].default_value=.25
    if not N: b.inputs["Base Color"].default_value=col; return m
    u=n.new("ShaderNodeUVMap"); s=n.new("ShaderNodeSeparateXYZ"); l.new(u.outputs[0],s.inputs[0]); q=n.new("ShaderNodeMath"); q.operation="MULTIPLY"; q.inputs[1].default_value=N; l.new(s.outputs[0],q.inputs[0]); f=n.new("ShaderNodeMath"); f.operation="FRACT"; l.new(q.outputs[0],f.inputs[0]); g=n.new("ShaderNodeMath"); g.operation="GREATER_THAN"; g.inputs[1].default_value=.76; l.new(f.outputs[0],g.inputs[0])
    mx=n.new("ShaderNodeMix"); mx.data_type="RGBA"; mx.inputs[6].default_value=col; mx.inputs[7].default_value=col2; l.new(g.outputs[0],mx.inputs[0]); l.new(mx.outputs[2],b.inputs["Base Color"]); return m
def link(o,par=None):
    bpy.context.scene.collection.objects.link(o)
    if par: o.parent=par
    return o
class Tube: # a soft limb: rings along a bent path, updated in place
    K,S=18,18
    def __init__(s,mat,par):
        K,S=s.K,s.S; f=[(k*(S+1)+j,k*(S+1)+j+1,(k+1)*(S+1)+j+1,(k+1)*(S+1)+j) for k in range(K-1) for j in range(S)]; me=bpy.data.meshes.new("t"); me.from_pydata([(0,0,0)]*(K*(S+1)),[],f); u=me.uv_layers.new(name="UVMap"); vi=np.zeros(len(me.loops),int); me.loops.foreach_get("vertex_index",vi); u.data.foreach_set("uv",np.c_[(vi%(S+1))/S,(vi//(S+1))/(K-1)].astype(np.float32).ravel()); me.polygons.foreach_set("use_smooth",[True]*len(f)); me.materials.append(mat); s.o=link(bpy.data.objects.new("t",me),par); s.o.modifiers.new("s","SUBSURF").render_levels=1; s.o.modifiers["s"].levels=0
    def set(s,A,B,C,r0,r1,cap=.55):
        A,B,C=map(np.array,(A,B,C)); K,S=s.K,s.S; t=np.linspace(0,1,K)[:,None]; t=.25*t+.75*(.5-.5*np.cos(math.pi*t)); c=(1-t)**2*A+2*t*(1-t)*B+t*t*C; T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; up=np.array((0,1,0)); X=np.cross(T,up); X/=np.linalg.norm(X,axis=1)[:,None]; Y=np.cross(T,X); q=t[:,0]; L=np.linalg.norm(np.diff(c,axis=0),axis=1).sum(); e=np.minimum(1,np.minimum(q*L/(r0*.9),(1-q)*L/(r1*cap)+.0)); r=(r0+(r1-r0)*q)*np.sqrt(np.clip(1-(1-np.clip(e,0,1))**2,.0004,1)); a=np.linspace(0,2*math.pi,S+1)
        v=c[:,None]+(X[:,None]*np.cos(a)[None,:,None]+Y[:,None]*np.sin(a)[None,:,None])*r[:,None,None]; me=s.o.data; me.vertices.foreach_set("co",v.astype(np.float32).ravel()); me.update()
def ball(r,loc,mat,par,sc=(1,1,1),seg=48): bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r); o=bpy.context.object; o.scale=sc; o.location=loc; o.data.materials.append(mat); bpy.ops.object.shade_smooth(); o.parent=par; return o
def empty(par=None): return link(bpy.data.objects.new("e",None),par)
from mathutils import Matrix
lerp_=lambda a,b,k:a+(b-a)*k
class Doll:
    R=.29
    def __init__(s,skin,hair,top,top2,monster=False,scale=.86,six=False):
        R=s.R; s.palm=(0,0); s.noh=(0,0); s.sq=0.; s.open=[]; s.col=[]; s.mon=monster; s.sc=scale; s.root=empty(); sk,s.face=skinmat(lin(skin),R,emit=7 if monster else 0,rough=.62 if monster else .5); s.sk=sk; hm=flat("hand",lin(skin)[:3],.7)
        N=0 if monster else 1; cb=cloth(lin(top),lin(top2),15*N); ca=cloth(lin(top),lin(top2),7*N)
        # body: a bean of cloth
        K,S=26,48; me=bpy.data.meshes.new("b"); t=np.linspace(0,1,K); s.bz=.34+.60*t; prof=np.sin(np.pi*np.clip(t,.0,1)**.86)**.52*(.192-.045*t); prof=prof*(np.interp(t,[0,.35,.8,1],[.62,.62,.98,1.0]) if monster else 1); prof[0]=prof[-1]=.004; a=np.linspace(0,2*math.pi,S+1); s.b0=np.stack([np.stack([prof[k]*np.sin(a),prof[k]*.88*np.cos(a),np.full(S+1,s.bz[k])],1) for k in range(K)]); f=[(k*(S+1)+j,k*(S+1)+j+1,(k+1)*(S+1)+j+1,(k+1)*(S+1)+j) for k in range(K-1) for j in range(S)]; me.from_pydata(s.b0.reshape(-1,3).tolist(),[],f); u=me.uv_layers.new(name="UVMap"); vi=np.zeros(len(me.loops),int); me.loops.foreach_get("vertex_index",vi); u.data.foreach_set("uv",np.c_[(vi%(S+1))/S,(vi//(S+1))/(K-1)].astype(np.float32).ravel()); me.polygons.foreach_set("use_smooth",[True]*len(f)); me.materials.append(cb); s.body=link(bpy.data.objects.new("b",me),s.root); s.body.modifiers.new("s","SUBSURF").render_levels=1; s.body.modifiers["s"].levels=0
        s.up=empty(s.root); s.neck=ball(.075,(0,0,.93),hm,s.up,(1,1,1.1))
        if not monster:
            bt=flat("button",lin("#cfc4b0")[:3],.3); s.btn=[ball(.0135,(0,0,0),bt,s.root,(1,.55,1),16) for _ in range(4)]
            for q in (-1,1): # collar
                me=bpy.data.meshes.new("c"); pts=[(0,-.095,.925),(q*.115,-.055,.95),(q*.15,-.10,.875),(q*.062,-.155,.845)]; me.from_pydata(pts,[],[(0,1,2,3)]); me.materials.append(cloth(lin("#aab096"),None,0)); c=link(bpy.data.objects.new("c",me),s.up); s.col.append(c); m=c.modifiers.new("d","SOLIDIFY"); m.thickness=.012; m=c.modifiers.new("b","SUBSURF"); m.subdivision_type="SIMPLE"; m.render_levels=2; m=c.modifiers.new("bv","BEVEL"); m.width=.005
        s.head=empty(s.up); s.head.location=(0,-.01,.945); s.hd=ball(R,(0,0,R*.93),sk,s.head,(1,1,.97),96)
        # hair: a cap with a jagged fringe
        hc=lin(hair); hr=bpy.data.materials.new("hair"); n,l=nodes(hr); b=n["Principled BSDF"]; b.inputs["Base Color"].default_value=hc; b.inputs["Roughness"].default_value=.7; b.inputs["Specular IOR Level"].default_value=.22; bump(hr,60,.35); fr=[(-180,112),(-118,108),(-84,98),(-66,76),(-46,58),(-30,67),(-8,54),(16,65),(34,55),(54,69),(74,80),(92,99),(120,108),(180,112)]; Kh,Sh=14,120; vs=[]
        for k in range(Kh):
            for j in range(Sh): ph=-180+360*j/Sh; th=math.radians(np.interp(ph,*zip(*fr))*k/(Kh-1)); r=R*1.012; p=math.radians(ph); vs.append((r*math.sin(th)*math.sin(p),-r*math.sin(th)*math.cos(p),r*math.cos(th)*.97))
        me=bpy.data.meshes.new("h"); me.from_pydata(vs,[],[(k*Sh+j,k*Sh+(j+1)%Sh,(k+1)*Sh+(j+1)%Sh,(k+1)*Sh+j) for k in range(Kh-1) for j in range(Sh)]); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.materials.append(hr); s.hair=link(bpy.data.objects.new("h",me),s.head); s.hair.location=(0,0,R*.93); m=s.hair.modifiers.new("d","SOLIDIFY"); m.thickness=.018; m.offset=1; m=s.hair.modifiers.new("bv","BEVEL"); m.width=.006; m.segments=2
        if monster: s.hair.hide_render=True
        s.legs=[Tube(ca,s.root) for _ in "lr"]; s.arms=[Tube(ca,s.root) for _ in "lr"]; s.feet=[ball(.062,(0,0,0),hm,s.root,(.82,1.45,.62),24) for _ in "lr"]; s.hands=[]
        s.toes=[[ball(.0170-.0016*i,(0,0,0),hm,s.root,(1,1.25,.9),12) for i in range(5)] for _ in "lr"] if not monster and hair!="#17100f" else None
        for q in (-1,1):
            h=empty(s.root); ball(.044,(0,0,-.03),hm,h,(.75,1,1.05),24)
            X6=six and q>0
            for i in range(5 if X6 else 4):
                if monster: # long blades
                    bpy.ops.mesh.primitive_cone_add(vertices=14,radius1=.0155,radius2=.0008,depth=.27*[.8,1,.95,.75][i]); o=bpy.context.object; bpy.ops.object.shade_smooth(); L=.27*[.8,1,.95,.75][i]; an=math.radians(-20+13*i); o.rotation_euler=(math.pi+an,0,0); o.location=(0,math.sin(-an)*(-L/2-.03)*-1,-.05-math.cos(an)*L/2); o.data.materials.append(hm); o.parent=h
                elif X6: ball(.0145,(0,-.034+.0175*i,-.082),hm,h,(1,1,2.15),20)
                else: ball(.0165,(0,-.030+.021*i,-.082),hm,h,(1,1,1.9),20)
            if not monster: ball(.016,(-q*.012,-.045,-.045),hm,h,(1,1,1.8),14)
            s.hands.append(h)
            if not monster: # the open hand: long fingers, spread
                o=empty(s.root); o.location=(0,-40,0); ball(.040,(0,0,-.018),hm,o,(.52,.98,1.0),32); nf=5 if X6 else 4; r0=.0128 if X6 else .0140
                for i in range(nf): a=math.radians(lerp_(-25,25,i/(nf-1))); L=.060 if 0<i<nf-1 else .051; f=ball(r0,(0,math.sin(a)*(.030+L*.62),-.022-math.cos(a)*(.024+L*.62)),hm,o,(.95,1,2.55*L/.06),24); f.rotation_euler=(a,0,0)
                a=math.radians(-68); f=ball(.0150,(0,math.sin(a)*.052,-.012-math.cos(a)*.052),hm,o,(.95,1,2.0),24); f.rotation_euler=(a,0,0); s.open.append(o)
    def pose(s,loc=(0,0,0),yaw=0,head=(0,0,0),bend=(0,0),breath=0,arms=None,step=0.,squat=0,face=None,glow=None):
        s.root.location=loc; s.root.rotation_euler=(0,0,yaw); s.root.scale=(s.sc,)*3; h=np.clip((s.bz-.34)/.6,0,1); v=s.b0.copy(); v[:,:,:2]*=(1+.035*breath*np.sin(np.pi*h))[:,None,None]; v[:,:,0]+=(bend[0]*h**1.6)[:,None]; v[:,:,1]+=(bend[1]*h**1.6)[:,None]; v[:,:,2]+=.006*breath*h[:,None]; me=s.body.data; me.vertices.foreach_set("co",v.astype(np.float32).ravel()); me.update()
        s.up.location=(bend[0],bend[1],.006*breath); s.up.rotation_euler=(-bend[1]*.9,bend[0]*.9,0); s.head.rotation_euler=(head[1],head[0],head[2]); s.head.scale=(1-.5*s.sq,1-.5*s.sq,1+s.sq); sg=(-1,1)
        for i,q in enumerate(sg):
            ph=math.sin(step*2*math.pi+(0 if q<0 else math.pi)); lift=max(0,math.cos(step*2*math.pi+(0 if q<0 else math.pi)))*(1 if step else 0); A=(q*.085,0,.42); C=(q*.095,-.17*ph if step else 0,.045+.08*lift); s.legs[i].set(A,(q*.10,(A[1]+C[1])/2-.04*lift,.24),C,*((.044,.030) if s.mon else (.062,.056))); s.feet[i].location=(C[0],C[1]-.035,C[2]-.008)
            if s.toes: [setattr(o,'location',(C[0]-q*(.036-.018*k),C[1]-.122+.010*abs(k-1)+.004*k,C[2]-.026)) for k,o in enumerate(s.toes[i])]
            sh=np.array((q*(.075 if s.mon else .095)+bend[0]*.85,bend[1]*.85,.845 if s.mon else .84)); el,hn=(arms[i] if arms else ((q*.29,.015,.63),(q*.255,-.03,.40))); s.arms[i].set(sh,np.array(el)*1.0,hn,*((.046,.026) if s.mon else (.054,.043))); H=s.hands[i]; H.location=hn; d=Vector(hn)-Vector(el); H.rotation_euler=(-d).to_track_quat("Z","Y").to_euler(); H.scale=(1,1,1)
            if s.noh[i]: H.scale=(.001,)*3
            if s.open: s.open[i].location=(0,-40,0)
            if s.palm[i]: Zx=Vector((-q*.10,.12,-1)).normalized(); Yx=(Vector((q,0,0))-Zx*Zx[0]*q).normalized(); Xx=Yx.cross(Zx); O=s.open[i]; O.location=hn; O.rotation_euler=Matrix((Xx,Yx,Zx)).transposed().to_euler(); O.scale=(1.22,)*3; H.scale=(.001,)*3
            if not s.mon and i==0:
                for k,b in enumerate(s.btn): z=.80-.105*k; hh=(z-.34)/.6; b.location=(bend[0]*hh**1.6,bend[1]*hh**1.6-np.interp(z,s.bz,-s.b0[:,0,1]*-1)*(1+.035*breath*math.sin(math.pi*hh))-.004,z)
        if face is not None: s.face.image=face
        if glow is not None and s.mon: s.sk.node_tree.nodes[s.sk["em"]].inputs[1].default_value=glow
def brother(six=False): return Doll("#e9cdb0","#7d3412","#46603f","#93a284",six=six)
def monster(): return Doll("#0b090c","#000000","#2a0709","#2a0709",True,1.12)

class Hand: # one big hand, palm to the camera, every finger opens by itself. Order: index, middle, ring, little, thumb, and one too many
    DG=[(-.031,.040,-11,.072,.0128),(-.0105,.047,-3,.080,.0132),(.0115,.044,6,.074,.0128),(.0325,.034,16,.058,.0116),(-.040,-.018,-54,.060,.0140),(.0475,.012,38,.074,.0112)]
    def __init__(s,skin,top,top2,size=1.25,q=1):
        hm=flat("bigh",lin(skin)[:3],.7); bump(hm,60,.10); s.q=q; s.root=empty(); s.sz=size; s.m=hm; s.palm=ball(.05,(0,0,0),hm,s.root,(1.0,.42,1.12),48); s.pad=ball(.026,(-q*.026,-.010,-.022),hm,s.root,(1.05,.75,1.35),32); s.d=[Tube(hm,s.root) for _ in range(6)]; s.wr=Tube(hm,s.root); cl=cloth([min(1,c*1.35) for c in lin(top)[:3]]+[1],[min(1,c*1.15) for c in lin(top2)[:3]]+[1],9); cl.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=0; s.sl=Tube(cl,s.root)
    def pose(s,loc,rot,ext,elbow,grow=1.,wob=0.): # ext: six numbers, 0 closed, 1 open. elbow in the hand's own space
        s.root.location=loc; s.root.rotation_euler=rot; s.root.scale=(s.sz,)*3; q=s.q
        for i,(x,z,a,L,r) in enumerate(s.DG):
            e=ext[i]; a=math.radians(a); d=np.array((q*math.sin(a),0,math.cos(a))); b=np.array((q*x,0,z)); n=np.array((0,-1,0)); k=max(0,min(1.15,e)); w=wob*math.sin(i*1.7+wob*9)
            if i==5:
                if grow<=.01: s.d[i].o.hide_render=True; continue
                s.d[i].o.hide_render=False; L=L*grow; r=r*min(1,.45+.55*grow); kn=np.array((q*.010*k,0,-.004)); B=b+d*L*.5+kn; C=b+d*L*(.25+.75*k)+n*.030*(1-k); s.d[i].set(b-d*.012,B,C,r*1.08,r*.86,1.0); continue
            if i==4: C0=b+np.array((q*.050,-.030,.030)); B0=b+np.array((q*.006,-.034,.012))
            else: C0=b+d*L*.02+n*.036; B0=b+d*L*.78+n*.020
            B1=b+d*L*.5; C1=b+d*L*(1+.06*max(0,k-1)*10); u=min(1,k); arc=n*.42*L*math.sin(math.pi*u)*(0 if i==4 else 1); s.d[i].set(b-d*.012,B0+(B1-B0)*u+arc*.35,C0+(C1-C0)*u+arc+np.array((w*.004,0,0)),r*1.05,r*.90,1.0)
        E=np.array(elbow,float); w0=np.array((0,.002,-.035)); u=(E-w0)/np.linalg.norm(E-w0); s.wr.set(w0,w0+u*.05,w0+u*.10,.026,.024); s.sl.set(w0+u*.055,w0+(E-w0)*.5,E,.034,.044)
