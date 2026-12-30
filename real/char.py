import bpy,numpy as np,math,os
from mathutils import Vector,Matrix,Euler
D="/home/user/scary-videos-nurlan/real/mh/"
def load(tg):
    V=[];F=[];g=None
    for l in open(D+"base.obj"):
        if l[:2]=="v ": V.append([float(x) for x in l.split()[1:4]])
        elif l[:2]=="g ": g=l[2:].strip()
        elif l[:2]=="f ": F.append((g,[int(x.split("/")[0])-1 for x in l.split()[1:]]))
    V=np.array(V)
    for n,w in tg.items():
        p=D+n+".target"
        if not os.path.exists(p) or open(p).read(3)=="404": print("no target",n); continue
        for l in open(p):
            if l[0]!="#" and l.strip(): a=l.split(); V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
    return V,F
TG={"macrodetails_caucasian-male-old":1,"macrodetails_universal-male-old-minmuscle-minweight":1.15,"cheek_l-cheek-bones-incr":1,"cheek_r-cheek-bones-incr":1,"cheek_l-cheek-volume-decr":1.3,"cheek_r-cheek-volume-decr":1.3,"head_head-fat-decr":1,"neck_neck-scale-vert-incr":1.2,"armslegs_l-hand-fingers-length-incr":2.2,"armslegs_r-hand-fingers-length-incr":2.2,"armslegs_l-lowerarm-scale-vert-incr":1.4,"armslegs_r-lowerarm-scale-vert-incr":1.4,"armslegs_l-hand-fingers-diameter-decr":1,"armslegs_r-hand-fingers-diameter-decr":1,"eyes_l-eye-scale-incr":1,"eyes_r-eye-scale-incr":1,"expression_units_caucasian_eye-left-opened-up":1.25,"expression_units_caucasian_eye-right-opened-up":1.25}
def nodes(m): m.use_nodes=True; return m.node_tree.nodes,m.node_tree.links
def skin():
    m=bpy.data.materials.new("skin"); n,l=nodes(m); b=n["Principled BSDF"]; tc=n.new("ShaderNodeTexCoord")
    def noise(s,d,r=.6): x=n.new("ShaderNodeTexNoise"); x.inputs["Scale"].default_value=s; x.inputs["Detail"].default_value=d; x.inputs["Roughness"].default_value=r; l.new(tc.outputs["Object"],x.inputs["Vector"]); return x
    a=noise(9,8,.7); r=n.new("ShaderNodeValToRGB"); e=r.color_ramp.elements; e[0].position=.32; e[0].color=(.09,.055,.05,1); e[1].position=.62; e[1].color=(.42,.37,.32,1); k=e.new(.47); k.color=(.27,.21,.185,1); l.new(a.outputs["Fac"],r.inputs["Fac"])
    v=n.new("ShaderNodeTexVoronoi"); v.feature="DISTANCE_TO_EDGE"; v.inputs["Scale"].default_value=16; w=noise(5,4); mx=n.new("ShaderNodeMix"); mx.data_type="RGBA"; mx.inputs[0].default_value=.35; l.new(tc.outputs["Object"],mx.inputs[6]); l.new(w.outputs["Color"],mx.inputs[7]); l.new(mx.outputs[2],v.inputs["Vector"])
    vr=n.new("ShaderNodeValToRGB"); vr.color_ramp.elements[0].color=(.35,.33,.42,1); vr.color_ramp.elements[1].position=.035; vr.color_ramp.elements[1].color=(1,1,1,1); l.new(v.outputs["Distance"],vr.inputs["Fac"])
    mu=n.new("ShaderNodeMix"); mu.data_type="RGBA"; mu.blend_type="MULTIPLY"; mu.inputs[0].default_value=.6; l.new(r.outputs["Color"],mu.inputs[6]); l.new(vr.outputs["Color"],mu.inputs[7]); 
    at=n.new("ShaderNodeVertexColor"); at.layer_name="dark"; m2=n.new("ShaderNodeMix"); m2.data_type="RGBA"; m2.blend_type="MULTIPLY"; m2.inputs[0].default_value=1; l.new(mu.outputs[2],m2.inputs[6]); l.new(at.outputs["Color"],m2.inputs[7]); l.new(m2.outputs[2],b.inputs["Base Color"]); sp=n.new("ShaderNodeMath"); sp.operation="MULTIPLY"; sp.inputs[1].default_value=.55; bw=n.new("ShaderNodeRGBToBW"); l.new(at.outputs["Color"],bw.inputs[0]); l.new(bw.outputs[0],sp.inputs[0]); l.new(sp.outputs[0],b.inputs["Specular IOR Level"])
    b.inputs["Roughness"].default_value=.36; b.inputs["Subsurface Weight"].default_value=0; b.inputs["Subsurface Radius"].default_value=(.02,.008,.005)
    f=noise(140,6,.7); f2=noise(28,8,.75); ad=n.new("ShaderNodeMath"); ad.operation="MULTIPLY_ADD"; l.new(f2.outputs["Fac"],ad.inputs[0]); ad.inputs[1].default_value=2.4; l.new(f.outputs["Fac"],ad.inputs[2]); bu=n.new("ShaderNodeBump"); bu.inputs["Strength"].default_value=.55; bu.inputs["Distance"].default_value=.004; l.new(ad.outputs[0],bu.inputs["Height"]); l.new(bu.outputs["Normal"],b.inputs["Normal"]); return m
def flat(name,col,rough=.3,em=0):
    m=bpy.data.materials.new(name); n,l=nodes(m); b=n["Principled BSDF"]; b.inputs["Base Color"].default_value=(*col,1); b.inputs["Roughness"].default_value=rough
    if em: b.inputs["Emission Color"].default_value=(1,.95,.85,1); b.inputs["Emission Strength"].default_value=em
    return m
def build(tg=TG,grin=1.0,open_=1.0):
    V,F=load(tg); J={}
    for g,f in F:
        if g.startswith("joint-"): J.setdefault(g[6:],set()).update(f)
    J={k:V[list(v)].mean(0) for k,v in J.items()}
    up=[i for g,f in F if g=="helper-upper-teeth" for i in f]; lo=[i for g,f in F if g=="helper-lower-teeth" for i in f]
    return V,F,J,sorted(set(up)),sorted(set(lo))
