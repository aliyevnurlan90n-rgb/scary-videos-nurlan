# the other rooms, built once per process. Units: metres, camera looks along +y
from doll import *
import random
V=Vector; far=(0,-40,0)
sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(max(0.,min(1.,(x-a)/(b-a)))); eo=lambda x:1-math.exp(-3.2*max(0,x)); lerp=lambda a,b,k:a+(b-a)*k; mix=lambda a,b,k:tuple(p+(q-p)*k for p,q in zip(a,b))
import mathutils; nz=lambda t,s:mathutils.noise.noise(V((t,s*7.3,s*1.7)))
def aim(o,p,q,roll=0): o.location=p; e=(V(q)-V(p)).to_track_quat("-Z","Y").to_euler(); e.rotate_axis("Z",math.radians(roll)); o.rotation_euler=e
def par(o,p): o.parent=p; o.matrix_parent_inverse=p.matrix_basis.inverted(); return o
def emis(name,col,k): m=bpy.data.materials.new(name); n,l=nodes(m); b=n["Principled BSDF"]; b.inputs["Base Color"].default_value=(0,0,0,1); b.inputs["Emission Color"].default_value=(*col,1); b.inputs["Emission Strength"].default_value=k; return m
def pic(name,im,emit=1.,rough=.15):
    p=f"{HERE}o/{name}_{os.getpid()}.png"; im.save(p); m=bpy.data.materials.new(name); n,l=nodes(m); b=n["Principled BSDF"]; t=n.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(p); b.inputs["Roughness"].default_value=rough
    if emit: b.inputs["Base Color"].default_value=(.01,.01,.01,1); l.new(t.outputs[0],b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value=emit
    else: l.new(t.outputs[0],b.inputs["Base Color"])
    return m
def quad(name,pts,mat):
    me=bpy.data.meshes.new(name); me.from_pydata(pts,[],[(0,1,2,3)]); u=me.uv_layers.new(name="UVMap"); [setattr(u.data[i],"uv",c) for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)])]; me.materials.append(mat); return link(bpy.data.objects.new(name,me))
def hero(): return Doll("#e6c8aa","#17100f","#3c5d8c","#8ea9cf")
def bulb(z,x=0,y=0): b=model("lightbulb_01",(x,y,z)); b.rotation_euler=(math.pi,0,0); return b
def gobo(y,z,x0,x1,seed): # branches outside the window: only their shadow is seen
    R=random.Random(seed); m=flat("br",(.01,.01,.01),1); g=empty()
    def br(p,a,L,w,d):
        q=(p[0]+math.cos(a)*L,p[1]+math.sin(a)*L); n=(math.sin(a)*w,-math.cos(a)*w); o=quad("br",[(p[0]-n[0],y,p[1]-n[1]),(p[0]+n[0],y,p[1]+n[1]),(q[0]+n[0]*.6,y,q[1]+n[1]*.6),(q[0]-n[0]*.6,y,q[1]-n[1]*.6)],m); o.parent=g; o.visible_camera=False
        if d>0:
            for s in (-1,1):
                if R.random()<.85: br(q,a+s*R.uniform(.25,.8),L*R.uniform(.55,.85),w*.62,d-1)
    for i in range(3): br((x0+(x1-x0)*i/2,z),R.uniform(1.0,2.1),R.uniform(.35,.5),.022,4)
    return g
class Set:
    def __init__(s,w,spp,thr): clear(); s.s=setup(w,w*16//9,spp); s.s.cycles.adaptive_threshold=thr; s.s.cycles.max_bounces=3; s.s.cycles.denoising_prefilter="ACCURATE" if os.environ.get("ACC") else "FAST"; s.s.view_settings.view_transform="AgX"; s.c=cam((0,0,1),(0,1,1),25); s.build()
    def world(s,col): bpy.context.scene.world.node_tree.nodes["Background"].inputs[0].default_value=(*col,1)
# ------------------------------------------------------------ under your bed
class Bed(Set):
    def build(s):
        fl=pbr("old_wood_floor",.7,(.62,.56,.52),1.3); wl=pbr("decrepit_wallpaper",.5,(.50,.62,.85),1.2,.6,.9); wd=pbr("worn_planks",.8,(.5,.42,.36),1.4); bl=cloth(lin("#2a1019"),None,0); mt=cloth(lin("#8d8674"),None,0)
        box("f",-3,3,-3,3,-.1,0,fl); box("w",-3,3,2.2,2.3,0,2.6,wl); box("sk",-3,3,2.17,2.2,0,.17,wd)
        for i in range(9): box("sl",-1.35+i*.31,-1.35+i*.31+.17,-.62,.75,.60,.63,wd) # slats over your head
        box("m",-1.4,1.4,-.6,.75,.64,.86,mt); box("r1",-1.45,1.45,-.66,-.61,.55,.70,wd); box("r2",-1.45,1.45,.74,.79,.50,.72,wd)
        for x in (-1.42,1.36):
            for y in (-.66,.73): box("lg",x,x+.07,y,y+.07,0,.6,wd)
        # the blanket hangs down in front, uneven
        n=150; R=random.Random(4); vs=[]; ed=[.565+.022*math.sin(i*.16)+.012*math.sin(i*.43+1) for i in range(n)]
        for i in range(n): x=-1.5+3*i/(n-1); y=-.70-.022*math.sin(i*.35); vs+=[(x,y+.03,.90),(x,y,.72),(x,y-.02*math.sin(i*.35+.4),ed[i])]
        me=bpy.data.meshes.new("bk"); me.from_pydata(vs,[],[(i*3+k,(i+1)*3+k,(i+1)*3+k+1,i*3+k+1) for i in range(n-1) for k in range(2)]); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.materials.append(bl); o=link(bpy.data.objects.new("bk",me)); m=o.modifiers.new("d","SOLIDIFY"); m.thickness=.02
        s.H=hero(); s.M=monster(); s.key=light("AREA",(0,-1.2,.25),3,size=.5); s.fill=light("AREA",(0,1.9,.4),3,to=(0,0,.2),size=1.6,color=(.35,.52,1)); s.moon=light("SPOT",(-2.6,-1.6,.9),40,to=(0,.4,.1),spot_size=math.radians(60),spot_blend=1,shadow_soft_size=.4,color=(.5,.66,1)); s.world((.002,.003,.006))
    def lie(s,D,x,y,yaw,head,face,arms=None,glow=None,lift=0,up=.0,breath=0): # on the belly, head to the camera, body trailing away. head = (tilt, nod, turn) as you see it
        D.pose((x+1.215*D.sc*math.sin(-yaw)*0,y+1.20*D.sc,.17*D.sc+lift),yaw,(head[2],-1.40+head[1],-head[0]),(0,0),breath,arms or [((q*.30,-.05,.86),(q*.20,-.10,1.10)) for q in (-1,1)],0,0,face,glow); D.root.rotation_euler=(math.radians(82)-up,0,yaw)
# ------------------------------------------------------------ your brother's room, the closet, the phone
def footmat(q): # a damp bare footprint, see-through, a little patchy
    import numpy as np; from PIL import ImageFilter
    W_,H_=372,630; im=Image.new("L",(W_,H_),0); d=ImageDraw.Draw(im); X=lambda x:W_/2+q*x; E=lambda x,y,a,b:d.ellipse((X(x)-a,y-b,X(x)+a,y+b),fill=255)
    E(0,238,112,86); E(8,522,70,82); E(34,390,46,150); E(20,300,86,90)
    for x,y,r in ((-88,96,40),(-24,70,28),(28,78,25),(74,102,22),(110,138,19)): E(x,y,r*.92,r*1.12)
    R=np.random.default_rng(5+q); nz_=np.asarray(Image.fromarray((R.random((40,24))*255).astype("uint8")).resize((W_,H_),Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))).astype(float)/255; a=np.asarray(im.filter(ImageFilter.GaussianBlur(7))).astype(float)/255; a=np.clip(a*(.42+.62*nz_),0,1)
    p=HERE+f"o/foot{q}.png"; Image.merge("RGB",[Image.fromarray((a*255).astype("uint8"))]*3).save(p)
    m=bpy.data.materials.new("foot"); n,l=nodes(m); b=n["Principled BSDF"]; b.inputs["Base Color"].default_value=(.080,.096,.112,1); b.inputs["Roughness"].default_value=.32; t=n.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(p); t.image.colorspace_settings.name="Non-Color"; l.new(t.outputs["Color"],b.inputs["Alpha"]); return m
class Room(Set):
    def build(s):
        fl=pbr("old_wood_floor",.6,(.62,.57,.55),1.2); wl=pbr("decrepit_wallpaper",.5,(.55,.72,.86),1.2,.6,1.05); pw=pbr("peeling_painted_wall",.6,(.72,.82,.90),1.2); wd=pbr("wood_peeling_paint_weathered",.8,(.7,.72,.76),1.2); ce=pbr("damaged_plaster",.45,(.5,.52,.55),1.3); dk=flat("dk",(.012,.01,.014),1)
        box("f",-2.2,2.2,-2.5,3.7,-.1,0,fl); box("c",-2.2,2.2,-2.5,3.7,2.6,2.7,ce); box("wl",-2.3,-2.2,-2.5,3.7,0,2.6,wl); box("wr",2.2,2.3,-2.5,3.7,0,2.6,wl); a,b=.12,1.42 # closet hole in the back wall
        box("b1",-2.2,a-.06,3,3.12,0,2.6,wl); box("b2",b+.06,2.2,3,3.12,0,2.6,wl); box("b3",a-.06,b+.06,3,3.12,2.08,2.6,wl); box("sk",-2.2,a-.09,2.97,3,0,.16,wd); box("sk",b+.09,2.2,2.97,3,0,.16,wd)
        for x0,x1 in ((a-.10,a),(b,b+.10)): box("fr",x0,x1,2.95,3.13,0,2.15,wd)
        box("fr",a,b,2.95,3.13,2.04,2.15,wd); box("in",a-.1,b+.1,3.68,3.72,0,2.2,dk); box("in",a-.12,a-.1,3.1,3.7,0,2.2,dk); box("in",b+.1,b+.12,3.1,3.7,0,2.2,dk); box("rod",a,b,3.36,3.38,1.86,1.88,wd)
        for i,(x,c) in enumerate(((.20,"#3a2a44"),(.30,"#24394a"),(1.20,"#43302a"),(1.32,"#2d3b2c"))): t=ball(.10,(x,3.45,1.42),cloth(lin(c),None,0),None,(.42,1.6,4.0),20)
        s.D=[]
        for h,q in ((a,1),(b,-1)): # two slatted doors
            d=empty(); d.location=(h,2.985,0); wdt=.645; X=lambda u:tuple(sorted((h+q*u[0],h+q*u[1]))); P=[]
            for u,z in (((0,.075),(0.012,2.03)),((wdt-.075,wdt-.004),(.012,2.03)),((.07,wdt-.07),(.012,.17)),((.07,wdt-.07),(1.0,1.09)),((.07,wdt-.07),(1.95,2.03))): P.append(box("d",*X(u),2.965,3.0,*z,pw))
            for z0,z1 in ((.19,1.0),(1.10,1.95)):
                for i in range(int((z1-z0)/.062)): o=box("sl",*X((.068,wdt-.068)),2.976,2.986,z0+i*.062,z0+i*.062+.058,pw,(h+q*.32,2.982,z0+i*.062+.03)); o.rotation_euler=(math.radians(32),0,0); P.append(o)
            P.append(box("core",*X((.066,wdt-.066)),2.980,2.982,.16,1.96,getattr(s,"core",None) or dk)) # closed between the slats: nothing may show through a shut door
            if q>0: P.append(box("lip",*X((wdt-.03,wdt+.022)),3.001,3.008,.012,2.03,pw)) # covers the crack in the middle
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.026,location=(h+q*(wdt-.04),2.93,1.045)); k=bpy.context.object; k.data.materials.append(flat("br",(.25,.17,.07),.35)); P.append(k); bpy.context.view_layer.update()
            for o in P: par(o,d)
            s.D.append(d)
        # window with moon light on the left, the empty bed under it
        box("wf",-2.23,-2.17,.55,1.65,1.0,2.05,wd); s.win=quad("wg",[(-2.165,.62,1.07),(-2.165,1.58,1.07),(-2.165,1.58,1.98),(-2.165,.62,1.98)],emis("sky",(.10,.17,.36),1.1)); box("wb",-2.18,-2.14,1.08,1.12,1.07,1.98,wd); box("wb",-2.18,-2.14,.62,1.58,1.50,1.54,wd)
        e=model("GothicBed_01",(-1.30,1.75,0),math.pi,1.0); s.nb=model("ClassicNightstand_01",(-.30,2.70,0),0,.85)
        s.B=brother(True); s.fp=[]; fm=[footmat(q) for q in (1,-1)]
        for n,(x,y) in enumerate(((-.42,1.42),(-.20,1.24),(-.16,.98),(.06,.78),(.10,.52),(.32,.32))): # bare footprints: out of bed, out of the room
            a=math.radians(222 if n%2 else 214); u=(math.cos(a),math.sin(a)); W_,L_=.062,.105; P=lambda p,q:(x+p*u[0]-q*u[1],y+p*u[1]+q*u[0],.0025); s.fp.append(quad("foot",[P(-W_,-L_),P(W_,-L_),P(W_,L_),P(-W_,L_)],fm[n%2]))
        s.H=hero(); s.moon=light("SPOT",(-2.0,-1.6,2.2),620,to=(.8,3,1.0),spot_size=math.radians(70),spot_blend=.9,shadow_soft_size=.45,color=(.55,.70,1)); s.key=light("AREA",(0,0,2.4),0,size=.3); s.fill=light("AREA",(1.2,-.6,2.2),5,to=(.4,3,.9),size=2.4,color=(.52,.64,1)); s.fill.data.energy=17; s.inn=light("AREA",(.77,3.28,2.0),0,to=(.77,3.30,1.0),size=.25,color=(1,.72,.45)); s.world((.002,.003,.006))
        s.fing=ball(.0135,far,flat("fg",lin("#e9cdb0")[:3],.5),None,(1,1,3.0),20); s.eyes=[ball(.034,(0,0,0),emis("ey",(.85,.95,1),7),None,(1,.5,1),20) for _ in "ab"]
        # the phone
        s.ph=empty(); bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=(.078,.009,.160); o.data.materials.append(flat("pc",(.012,.012,.016),.25)); m=o.modifiers.new("b","BEVEL"); m.width=.006; m.segments=4; o.parent=s.ph; s.scr=quad("ps",[(-.0355,-.0052,-.076),(.0355,-.0052,-.076),(.0355,-.0052,.076),(-.0355,-.0052,.076)],pic("scr0",screen(0),1.5)); s.scr.parent=s.ph; s.sm=[pic(f"scr{i}",screen(i),2.6 if i else 1.2) for i in (0,1,2)]; s.phl=light("AREA",(0,0,0),0,size=.07,color=(.62,.78,1)); s.phl.parent=s.ph; s.phl.location=(0,-.012,0); s.phl.rotation_euler=(-math.pi/2,0,0); s.hand=[]
        hm=flat("hs",lin("#e6c8aa")[:3],.5); s.hh=empty(s.ph); ball(.030,(.034,.026,-.052),hm,s.hh,(1.15,.8,1.5),24); [ball(.0106,(-.040,-.002,-.082+.0205*i),hm,s.hh,(1.75,1.25,1.0),64) for i in range(4)]; tb=ball(.0125,(.040,-.003,-.012),hm,s.hh,(.95,.9,2.4),64); tb.rotation_euler=(0,.28,0); slv=Tube(cloth(lin("#3c5d8c"),lin("#8ea9cf"),7),s.hh); slv.set((.055,.034,-.085),(.10,.02,-.20),(.17,-.02,-.36),.036,.046)
    def doors(s,l,r): s.D[0].rotation_euler=(0,0,-l); s.D[1].rotation_euler=(0,0,r)
    def hide(s): s.B.pose(far); s.H.pose(far); s.ph.location=far; [setattr(e,"location",far) for e in s.eyes]; s.phl.data.energy=0; s.inn.data.energy=0; s.key.data.energy=0; s.hh.location=(0,0,0)
def fnt(z,b=True): return __import__("PIL.ImageFont",fromlist=["x"]).truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if b else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",z)
def screen(i): # 0 asleep, 1 someone is at the door, 2 the door camera (filled later)
    im=Image.new("RGB",(710,1520),(9,13,30)); d=ImageDraw.Draw(im)
    for y in range(1520): d.line((0,y,710,y),fill=(9+y*10//1520,14+y*16//1520,34+y*34//1520))
    d.text((355,250),"2:53",font=fnt(190),fill=(235,240,255),anchor="mm"); d.text((355,385),"Friday",font=fnt(44,False),fill=(190,200,225),anchor="mm")
    if i==1: d.rounded_rectangle((40,560,670,850),46,fill=(243,244,248)); d.rounded_rectangle((78,600,172,694),24,fill=(34,38,52)); d.ellipse((103,625,147,669),fill=(226,54,48)); d.text((200,622),"Front door",font=fnt(40),fill=(20,22,30),anchor="lm"); d.text((200,672),"now",font=fnt(30,False),fill=(120,124,136),anchor="lm"); d.text((78,740),"Someone is at",font=fnt(50),fill=(200,32,40),anchor="lm"); d.text((78,802),"your front door",font=fnt(50),fill=(200,32,40),anchor="lm")
    if i==2:
        p=HERE+"o/feed.jpg"
        if os.path.exists(p): im=Image.open(p).convert("RGB").resize((855,1520)).crop((72,0,782,1520))
        else: im=Image.new("RGB",(710,1520),(30,50,42))
    return im
# ------------------------------------------------------------ the front door at night, seen by the door camera
class Porch(Set):
    def build(s):
        st=pbr("damaged_plaster",.8,(.55,.60,.58),1.6); gr=pbr("dirty_carpet",.35,(.16,.24,.13),1.5,1,.8); wd=pbr("worn_planks",.7,(.6,.55,.5),1.4); hs=pbr("worn_planks",.4,(.18,.2,.24),1); dk=flat("dk",(.006,.008,.012),1)
        box("g",-14,14,.9,30,-.12,-.05,gr); box("p",-1.4,1.4,-1,1.9,-.1,0,wd)
        for i in range(9): box("st",-.62+.05*math.sin(i*2),.62+.05*math.cos(i*3),2.05+i*1.05,2.95+i*1.05,-.06,-.025,st)
        R=random.Random(2)
        for i in range(17): # trees and houses, black
            x=R.uniform(-9,9); y=R.uniform(10,17); x+=1.8*(1 if x>0 else -1); box("t",x-.09,x+.09,y,y+.2,0,2.6,dk); [ball(R.uniform(.6,1.2),(x+R.uniform(-.6,.6),y+R.uniform(-.4,.4),2.5+R.uniform(0,1.6)),dk,None,(1,1,1.1),14) for _ in range(3)]
        for x,w,hh in ((-6.5,4,3.1),(3.0,3.4,2.8),(8.2,3.6,3.4)): box("h",x,x+w,19,22,0,hh,hs); me=quad("rf",[(x-.3,18.9,hh),(x+w+.3,18.9,hh),(x+w*.62,18.9,hh+1.5),(x+w*.38,18.9,hh+1.5)],dk)
        quad("w",[(4.0,18.95,1.0),(4.6,18.95,1.0),(4.6,18.95,1.8),(4.0,18.95,1.8)],emis("wi",(1,.62,.22),2.2)); box("lp",-1.75,-1.68,6.2,6.27,0,3.3,dk); ball(.13,(-1.71,6.23,3.36),emis("lm",(1,.86,.6),14),None,(1,1,.7),20)
        s.lamp=light("SPOT",(-1.71,6.2,3.3),1500,to=(-.4,5.6,0),spot_size=math.radians(98),spot_blend=.7,shadow_soft_size=.08,color=(1,.86,.62)); s.por=light("AREA",(.25,-.1,2.35),62,to=(0,1.4,.6),size=.8,color=(.92,1,.92)); s.fill=light("AREA",(0,-.4,1.0),2.6,to=(0,2,.9),size=.8,color=(.6,.9,.8)); s.rim=light("AREA",(1.6,3.6,2.2),45,to=(0,1.3,.9),size=.6,color=(.5,.7,1)); sm_=emis('st',(.8,.9,1),2.5); [ball(R.uniform(.018,.05),(R.uniform(-11,11),29,R.uniform(5,24)),sm_,None,(1,1,1),8) for _ in range(70)]; s.world((.010,.017,.028)); s.B=brother()
