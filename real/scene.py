import sys,time,random; sys.path.insert(0,'/home/user/scary-videos-nurlan/real'); from body import *
A="/home/user/scary-videos-nurlan/real/assets/"
def pbr(name,scale=1.0,tint=(1,1,1),bump=1.0,sat=1.0,val=1.0,dirt=.25):
    m=bpy.data.materials.new(name); n,l=nodes(m); b=n["Principled BSDF"]; uv=n.new("ShaderNodeUVMap"); mp=n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=(scale,scale,1); l.new(uv.outputs[0],mp.inputs[0])
    def img(k,nc=True):
        p=f"{A}tex/{name}_{k}.jpg"
        if not os.path.exists(p): return None
        t=n.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(p,check_existing=True); l.new(mp.outputs[0],t.inputs[0])
        if nc: t.image.colorspace_settings.name="Non-Color"
        return t
    d=img("Diffuse",False); mu=n.new("ShaderNodeMix"); mu.data_type="RGBA"; mu.blend_type="MULTIPLY"; mu.inputs[0].default_value=1; hs=n.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value=sat; hs.inputs["Value"].default_value=val; l.new(d.outputs[0],hs.inputs["Color"]); l.new(hs.outputs[0],mu.inputs[6])
    # damp, dirty patches so nothing looks clean or repeated
    tc=n.new("ShaderNodeTexCoord"); no=n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=1.3; no.inputs["Detail"].default_value=9; no.inputs["Roughness"].default_value=.68; l.new(tc.outputs["Object"],no.inputs[0]); r=n.new("ShaderNodeValToRGB"); e=r.color_ramp.elements; e[0].position=.36; e[0].color=(dirt*tint[0],dirt*.8*tint[1],dirt*.62*tint[2],1); e[1].position=.6; e[1].color=(*tint,1); l.new(no.outputs["Fac"],r.inputs[0]); l.new(r.outputs[0],mu.inputs[7]); l.new(mu.outputs[2],b.inputs["Base Color"])
    ro=img("Rough")
    if ro: l.new(ro.outputs[0],b.inputs["Roughness"])
    nr=img("nor_gl")
    if nr: nm=n.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value=bump; l.new(nr.outputs[0],nm.inputs["Color"]); l.new(nm.outputs[0],b.inputs["Normal"])
    return m
def box(name,x0,x1,y0,y1,z0,z1,mat,origin=None):
    o0=Vector(origin or (0,0,0)); v=[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    me=bpy.data.meshes.new(name); me.from_pydata([Vector(p)-o0 for p in v],[],f); u=me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        ax=max(range(3),key=lambda i:abs(p.normal[i])); a,b=[(1,2),(0,2),(0,1)][ax]
        for li in p.loop_indices: c=v[me.loops[li].vertex_index]; u.data[li].uv=(c[a],c[b])
    me.materials.append(mat); o=bpy.data.objects.new(name,me); o.location=o0; bpy.context.scene.collection.objects.link(o); return o
def model(name,loc,rot=0,scale=1):
    b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{A}{name}/{name}.gltf"); new=[o for o in bpy.data.objects if o not in b]; e=bpy.data.objects.new(name,None); bpy.context.scene.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent=e
    e.location=loc; e.rotation_euler=(0,0,rot); e.scale=(scale,)*3; return e
def letter(ch,seed):
    # a letter smeared by fingers in something dark red, with drips
    from PIL import Image,ImageDraw,ImageFilter
    p=f"/home/user/scary-videos-nurlan/real/o/{ch}.png"; R=random.Random(seed); W,H=700,1100; im=Image.new("L",(W,H),0); d=ImageDraw.Draw(im)
    st={"A":[((350,130),(140,640)),((345,140),(575,650)),((215,455),(520,440))],"B":[((190,140),(185,650)),((190,150),(470,215)),((470,215),(455,340)),((455,340),(200,385)),((200,385),(520,455)),((520,455),(500,600)),((500,600),(185,650))]}[ch]
    for (x0,y0),(x1,y1) in st:
        for f in range(4):
            ox=(f-1.5)*17; k=R.uniform(.9,1.06); q=70
            for i in range(q): t=i/q*k; w=R.uniform(6,12)*(1.15-.45*t); x=x0+(x1-x0)*t+ox+R.uniform(-2,2); y=y0+(y1-y0)*t+ox*.35+R.uniform(-2,2); d.ellipse((x-w,y-w,x+w,y+w),fill=int(R.uniform(150,255)))
        for _ in range(3):
            t=R.random(); x=x0+(x1-x0)*t+R.uniform(-22,22); y=y0+(y1-y0)*t; L=R.uniform(60,380); w=R.uniform(3,6.5)
            for i in range(60): yy=y+L*i/60; ww=w*(1-.5*i/60); d.ellipse((x-ww,yy-ww,x+ww,yy+ww),fill=235)
            d.ellipse((x-w*1.1,y+L-w,x+w*1.1,y+L+w*1.8),fill=240)
    im=im.filter(ImageFilter.GaussianBlur(1.6)); o=Image.new("RGBA",(W,H),(70,4,3,0)); o.putalpha(im); o.save(p); return p
def decal(ch,cx,y,cz,w,seed,par=None):
    m=bpy.data.materials.new("blood"+ch); n,l=nodes(m); b=n["Principled BSDF"]; t=n.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(letter(ch,seed)); b.inputs["Base Color"].default_value=(.23,.006,.004,1); b.inputs["Roughness"].default_value=.16; l.new(t.outputs["Alpha"],b.inputs["Alpha"])
    h=w*1100/700; me=bpy.data.meshes.new("d"); me.from_pydata([(cx-w/2,y,cz-h/2),(cx+w/2,y,cz-h/2),(cx+w/2,y,cz+h/2),(cx-w/2,y,cz+h/2)],[],[(0,1,2,3)]); u=me.uv_layers.new(); [setattr(u.data[i],"uv",c) for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)])]; me.materials.append(m); o=bpy.data.objects.new("d"+ch,me); bpy.context.scene.collection.objects.link(o)
    if par: o.parent=par; o.matrix_parent_inverse=par.matrix_basis.inverted()
    return o
END=3.5; HW=1.15
def hall():
    wall=pbr("damaged_plaster",.42,(.95,1,.86),1.5,.7,1.15); ew=pbr("decrepit_wallpaper",.55,(.95,.93,.78),1.3,1.1,1.7); fl=pbr("old_wood_floor",.6,(.62,.55,.5),1.2); ce=pbr("damaged_plaster",.45,(.6,.58,.52),1.3); dr=pbr("peeling_painted_wall",.62,(1,.97,.84),1.6,.22,1.55,.3); tr=pbr("worn_planks",.7,(.6,.5,.42),1.2); cp=pbr("dirty_carpet",.7,(.5,.2,.17),1)
    box("L",-HW-.1,-HW,-2,END+.1,0,2.6,wall); box("R",HW,HW+.1,-2,END+.1,0,2.6,wall); box("F",-HW,HW,-2,END+3,-.1,0,fl); box("C",-HW,HW,-2,END+.1,2.6,2.7,ce); box("Bk",-HW,HW,-2.1,-2,0,2.6,wall)
    w=.84; dx=.56; top=2.08; e=[(-HW,-dx-w/2),(-dx+w/2,dx-w/2),(dx+w/2,HW)]
    for i,(a,b) in enumerate(e): box(f"E{i}",a,b,END,END+.12,0,2.6,ew)
    for s in (-1,1):
        c=s*dx; box("Et",c-w/2,c+w/2,END,END+.12,top,2.6,ew)
        for a,b in ((c-w/2-.07,c-w/2+.015),(c+w/2-.015,c+w/2+.07)): box("fr",a,b,END-.03,END+.13,0,top+.07,tr)
        box("frt",c-w/2+.015,c+w/2-.015,END-.03,END+.13,top-.01,top+.07,tr)
    for s in (-1,1): box("sk",*( (-HW,-HW+.022) if s<0 else (HW-.022,HW)),-2,END,0,.16,tr)
    box("cp",-.42,.42,-2,END-.35,0,.012,cp)
    D={}
    for ch,s in (("A",-1),("B",1)):
        c=s*dx; hinge=(c-w/2+.015,END+.05,0) if ch=="A" else (c+w/2-.015,END+.05,0); d=box("door"+ch,c-w/2+.018,c+w/2-.018,END+.03,END+.07,.012,top-.015,dr,hinge); D[ch]=d
        for zz0,zz1 in ((.22,.92),(1.12,1.9)):   # raised panels
            for q in (-1,1): p=box("pn",c+q*.19-.135,c+q*.19+.135,END+.016,END+.032,zz0,zz1,dr); p.parent=d; p.matrix_parent_inverse=d.matrix_basis.inverted(); bv=p.modifiers.new("b","BEVEL"); bv.width=.012
        br=flat("brass",(.22,.15,.07),.35); br.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value=1; bpy.ops.mesh.primitive_uv_sphere_add(radius=.032,location=(c-s*.33,END-.035,1.02)); k=bpy.context.object; k.data.materials.append(br); bpy.ops.object.shade_smooth(); k.parent=d; k.matrix_parent_inverse=d.matrix_basis.inverted()
        decal(ch,c+s*.10,END+.012,1.56,.46,3 if ch=="A" else 8,d)
    model("hanging_picture_frame_01",(-HW+.02,1.9,1.55),math.pi/2); model("fancy_picture_frame_01",(HW-.03,2.2,1.5),-math.pi/2); return D
def torch(c,energy=420):
    d=bpy.data.lights.new("T","SPOT"); d.energy=energy; d.spot_size=math.radians(74); d.spot_blend=.85; d.shadow_soft_size=.012; d.color=(1,.93,.8); o=bpy.data.objects.new("T",d); o.parent=c; o.location=(.10,-.13,.03); o.rotation_euler=(math.radians(1.5),math.radians(1),0); bpy.context.scene.collection.objects.link(o); return o
