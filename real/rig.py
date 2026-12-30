from scene import *
def teethmesh(name,ys,z0,y0,L,mat,seed,W=.41,n=13):
    # long, uneven human teeth on an arc (MakeHuman units: x right, y up, z front)
    R=random.Random(seed); vs=[];fs=[]
    for i in range(n):
        u=(i+.5)/n*2-1; x=W*np.sin(u*1.35)/np.sin(1.35); q=(x/W)**2; z=z0-q*.42; y=y0+q*.10; l=L*R.uniform(.72,1.18)*(1-.25*q)*(1.25 if i in(3,9) else 1); w=.041*R.uniform(.82,1.08); ya=math.atan2(x*.9,.55); ti=R.uniform(-.13,.13); a=len(vs); S,K=12,9
        for k in range(K+1):
            t=k/K; r=(math.sin(math.pi*min(1,t*1.0+.0)*.5+.0) if t<.25 else 1)*(1-.33*max(0,t-.45)/.55); r=r if t<.97 else r*.55
            for s in range(S):
                a_=2*math.pi*s/S; cx=math.copysign(abs(math.cos(a_))**.7,math.cos(a_))*w*r; cz=math.sin(a_)*w*.62*r; px=cx+ti*t*l; vs.append((x+px*math.cos(ya)+cz*math.sin(ya),y+ys*t*l,z-px*math.sin(ya)+cz*math.cos(ya)))
        for k in range(K):
            for s in range(S): fs.append([a+k*S+s,a+k*S+(s+1)%S,a+(k+1)*S+(s+1)%S,a+(k+1)*S+s])
        fs.append([a+K*S+s for s in range(S)])
    return vs,fs
class Thing:
    def __init__(self,sub=2):
        ex={"expression_units_caucasian_mouth-open":.8,"expression_units_caucasian_mouth-corner-puller":1.8,"mouth_mouth-scale-horiz-incr":1.1}
        V,F,J,_,_=build(TG); t=dict(TG); t.update(ex); V2,_,_,_,_=build(t); g=J["ground"]*0+np.array([0,J["ground"][1],0]); self.B=B=lambda p:Vector(((p[0]-g[0])*.1,-(p[2])*.1,(p[1]-g[1])*.1)); self.J={k:B(v) for k,v in J.items()}
        fs=[f for gg,f in F if gg=="body"]; ix=sorted({i for f in fs for i in f}); mp={v:k for k,v in enumerate(ix)}; me=bpy.data.meshes.new("body"); me.from_pydata([B(V[i]) for i in ix],[],[[mp[i] for i in f] for f in fs]); me.materials.append(skin()); [setattr(p,"use_smooth",True) for p in me.polygons]; o=self.o=bpy.data.objects.new("body",me); bpy.context.scene.collection.objects.link(o); dark_colors(me,V,ix,J)
        o.shape_key_add(name="Basis"); k=o.shape_key_add(name="grin"); k.slider_max=1.6; k.data.foreach_set("co",np.array([B(V2[i]) for i in ix],dtype=np.float32).ravel()); self.k=k
        # bones
        ar=bpy.data.armatures.new("A"); a=self.a=bpy.data.objects.new("A",ar); bpy.context.scene.collection.objects.link(a); bpy.context.view_layer.objects.active=a; bpy.ops.object.mode_set(mode="EDIT")
        def bone(n,h,t,p=None): e=ar.edit_bones.new(n); e.head=self.J[h]; e.tail=self.J[t]; e.parent=ar.edit_bones[p] if p else None
        bone("hips","pelvis","spine-3"); bone("belly","spine-3","spine-1","hips"); bone("chest","spine-1","neck","belly"); bone("neck","neck","head","chest"); bone("head","head","head-2","neck")
        for s in "lr":
            bone(s+"cl",s+"-clavicle",s+"-shoulder","chest"); bone(s+"ua",s+"-shoulder",s+"-elbow",s+"cl"); bone(s+"fa",s+"-elbow",s+"-hand",s+"ua"); bone(s+"ha",s+"-hand",s+"-finger-3-1",s+"fa")
            for f in range(1,6):
                for q in range(1,4): bone(f"{s}f{f}{q}",f"{s}-finger-{f}-{q}",f"{s}-finger-{f}-{q+1}",f"{s}f{f}{q-1}" if q>1 else s+"ha")
            bone(s+"th",s+"-upper-leg",s+"-knee","hips"); bone(s+"sh",s+"-knee",s+"-ankle",s+"th"); bone(s+"fo",s+"-ankle",s+"-foot-1",s+"sh")
        bpy.ops.object.mode_set(mode="OBJECT"); bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); a.select_set(True); bpy.context.view_layer.objects.active=a; bpy.ops.object.parent_set(type="ARMATURE_AUTO"); un=sum(1 for v in me.vertices if not v.groups); print("verts without bones",un)
        m=o.modifiers.new("s","SUBSURF"); m.levels=0; m.render_levels=sub
        tm=flat("teeth",(.46,.36,.17),.15); gm=flat("tongue",(.07,.012,.012),.25); self.lo=None; H=[]
        def add(n,vs,fc,mat): q=bpy.data.meshes.new(n); q.from_pydata([B(p) for p in vs],[],fc); q.materials.append(mat); [setattr(p,"use_smooth",True) for p in q.polygons]; ob=bpy.data.objects.new(n,q); bpy.context.scene.collection.objects.link(ob); H.append(ob); return ob
        add("tu",*teethmesh("u",-1,1.385,8.0,.25,tm,4),tm); self.lo=add("tl",*teethmesh("l",1,1.20,7.45,.21,tm,9,.36,12),tm)
        ey=flat("eye",(.16,.14,.12),.06); pu=flat("pupil",(0,0,0),.04); gl=flat("shine",(1,1,1),.2,em=9); self.gl=gl
        for s in "lr":
            vs=V[sorted({i for gg,f in F if gg==f"helper-{s}-eye" for i in f})]; c=(vs.min(0)+vs.max(0))/2; r=(vs[:,1].max()-vs[:,1].min())/2*.1
            for nm,rad,off,mat in (("ball",r*.97,0,ey),("pup",r*.36,r*.76,pu),("shine",r*.15,r*.985,gl)):
                bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=24,radius=rad,location=B(c)-Vector((0,off,0))); q=bpy.context.object; q.data.materials.append(mat); bpy.ops.object.shade_smooth(); H.append(q)
        bpy.context.view_layer.update(); hb=a.pose.bones["head"]; self.H=[(q,hb.matrix.inverted()@q.matrix_world) for q in H]; self.rest={b.name:b.matrix.copy() for b in a.pose.bones}
    def pose(self,loc=(0,0,0),rz=0,grin=0,bones={},glow=9,root=None):
        """bones: name -> list of (axis,degrees) turned around the bone's start, in the monster's own space, parents first"""
        a=self.a; W={}
        for b in a.pose.bones:   # parents come first in the list
            M=(W[b.parent.name]@self.rest[b.parent.name].inverted()@self.rest[b.name]) if b.parent else self.rest[b.name].copy()
            for ax,dg in bones.get(b.name,()): h=M.to_translation(); M=Matrix.Translation(h)@Matrix.Rotation(math.radians(dg),4,ax)@Matrix.Translation(-h)@M
            W[b.name]=M
        for b in a.pose.bones:
            pm=(W[b.parent.name]@self.rest[b.parent.name].inverted()@self.rest[b.name]) if b.parent else self.rest[b.name]; b.matrix_basis=pm.inverted()@W[b.name]
        a.matrix_world=root if root is not None else Matrix.Translation(Vector(loc))@Matrix.Rotation(math.radians(rz),4,"Z")
        self.k.value=grin; up=(1-min(1,grin))
        for q,m in self.H: e=m.copy(); e=(Matrix.Translation((0,-.018*up,.030*up)) if q is self.lo else Matrix())@(self.rest["head"]@m); q.matrix_world=a.matrix_world@W["head"]@self.rest["head"].inverted()@e
        self.gl.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=glow; bpy.context.view_layer.update()
HANG={"lua":[("Y",36),("X",-4)],"rua":[("Y",-36),("X",-4)],"lfa":[("Y",14),("X",14)],"rfa":[("Y",-14),("X",14)]}
