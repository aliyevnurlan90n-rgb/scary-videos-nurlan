from char import *
def dark_colors(me,V,idx,J):
    # sockets, mouth and finger tips go dark and dirty
    P=V[idx]; d=np.ones((len(idx),3))
    def spot(c,r,s,col):
        q=np.exp(-(((P-np.array(c))/np.array(r))**2).sum(1))*s; d[:]=d*(1-q[:,None])+q[:,None]*np.array(col)
    for k in ("l-eye","r-eye"): e=J[k]; spot((e[0],e[1]-.02,e[2]+.1),(.33,.27,.5),1.0,(.012,.006,.008))
    m=[0,7.82,1.42]; spot(m,(.42,.17,.4),.75,(.18,.03,.03)); spot((0,7.4,1.4),(.3,.4,.4),.45,(.3,.08,.07))
    for s in (1,-1):
        h=J[("l" if s>0 else "r")+"-hand"]; r=np.linalg.norm(P-h,axis=1); on=(np.sign(P[:,0])==s)&(np.abs(P[:,0])>3.4); q=np.where(on,np.clip((r-.6)/1.6,0,1),0)*.85; d[:]=d*(1-q[:,None])+q[:,None]*np.array((.1,.06,.06))
    # burnt black from the collar bones down, ragged edge creeping up the neck
    import mathutils
    nz=np.array([mathutils.noise.fractal(Vector(p*1.1),1,2,5) for p in P]); nz=np.nan_to_num(np.clip(nz,-.6,.6)); q=np.where(P[:,1]<5.9,1,np.clip((6.85+nz*1.3-P[:,1])/.8,0,1))*.985; d[:]=d*(1-q[:,None])+q[:,None]*np.array((.02,.015,.014))
    q=np.exp(-(((P-np.array((0,9.7,.5)))/np.array((1.2,.9,1.6)))**2).sum(1))*.7*np.clip(.6+nz,0,1); d[:]=d*(1-q[:,None])+q[:,None]*np.array((.10,.07,.07))
    d=np.nan_to_num(d,nan=.02); c=me.color_attributes.new("dark","FLOAT_COLOR","POINT"); c.data.foreach_set("color",np.c_[d,np.ones(len(d))].ravel())
def make(tg=None,sub=2):
    t=dict(TG); t.update({"expression_units_caucasian_mouth-open":.75,"expression_units_caucasian_mouth-corner-puller":1.7,"mouth_mouth-scale-horiz-incr":1.0}); t.update(tg or {})
    V,F,J,up,lo=build(t); B=lambda p:Vector((p[0]*.1,-p[2]*.1,(p[1])*.1)); g0=J["ground"][1]*.1
    def ob(name,groups,mat,smooth=True,sub=sub):
        fs=[f for g,f in F if g in groups]; ix=sorted({i for f in fs for i in f}); mp={v:k for k,v in enumerate(ix)}
        me=bpy.data.meshes.new(name); me.from_pydata([B(V[i])-Vector((0,0,g0)) for i in ix],[],[[mp[i] for i in f] for f in fs]); me.materials.append(mat); [setattr(p,"use_smooth",smooth) for p in me.polygons]
        o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
        if sub: m=o.modifiers.new("s","SUBSURF"); m.levels=0; m.render_levels=sub
        return o,ix
    o,ix=ob("body",{"body"},skin()); dark_colors(o.data,V,ix,J)
    te=flat("teeth",(.42,.33,.17),.25); t1,_=ob("teethU",{"helper-upper-teeth"},te); t2,_=ob("teethL",{"helper-lower-teeth"},te); to,_=ob("tongue",{"helper-tongue"},flat("tongue",(.10,.02,.02),.3))
    ey=flat("eye",(.5,.48,.42),.08); pu=flat("pupil",(.0,.0,.0),.05); gl=flat("shine",(1,1,1),.2,em=6); eyes=[]
    for s in ("l","r"):
        c=J[s+"-eye"]; vs=V[sorted({i for g,f in F if g==f"helper-{s}-eye" for i in f})]; c=(vs.min(0)+vs.max(0))/2; r=(vs[:,1].max()-vs[:,1].min())/2*.1
        for nm,rad,off,mat in (("ball",r*.97,0,ey),("pup",r*.3,r*.80,pu),("shine",r*.17,r*.945,gl)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=24,radius=rad,location=B(c)-Vector((0,off,g0))); q=bpy.context.object; q.name=f"{nm}_{s}"; q.data.materials.append(mat); bpy.ops.object.shade_smooth(); eyes.append(q)
    return o,[t1,t2,to]+eyes,{k:B(v)-Vector((0,0,g0)) for k,v in J.items()}
def setup(w,h,spp,scale=100):
    s=bpy.context.scene; s.render.engine="CYCLES"; s.cycles.device="CPU"; s.cycles.samples=spp; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.04; s.cycles.use_denoising=True
    try: s.cycles.denoiser="OPENIMAGEDENOISE"
    except Exception as e: print("denoiser",e)
    s.cycles.max_bounces=4; s.cycles.diffuse_bounces=2; s.cycles.glossy_bounces=2; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False; s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=scale; s.render.use_persistent_data=True; s.view_settings.view_transform="AgX"; s.render.image_settings.file_format="JPEG"; s.render.image_settings.quality=94
    return s
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True); w=bpy.data.worlds.new("w"); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(0,0,0,1)
def light(kind,loc,energy,to=None,**k):
    d=bpy.data.lights.new("L",kind); d.energy=energy; [setattr(d,a,b) for a,b in k.items()]; o=bpy.data.objects.new("L",d); o.location=loc; bpy.context.scene.collection.objects.link(o)
    if to is not None: o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat("-Z","Y").to_euler()
    return o
def cam(loc,to,lens=35):
    d=bpy.data.cameras.new("C"); d.lens=lens; d.sensor_fit="VERTICAL"; d.sensor_height=36; o=bpy.data.objects.new("C",d); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o; return o
