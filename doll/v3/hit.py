# does any part of a doll pass through a door? checks every frame, no pictures. hit.py room|entry|bath
import sys,math; sys.argv=[sys.argv[0]]+sys.argv[1:]; from p3 import *; import numpy as np,bpy
k=sys.argv[1]; cls,rg=JOB[k]; S=cls(64,1,.5); doors=[]
if k=="room": doors=[(S.D[0],(0,.645)),(S.D[1],(-.645,0))]; Y=(-.022,.016)
elif k in("bath","entry"): d=S.d; doors=[(d,None)]; Y=(-.022,.022)
isd=lambda o:any(p in [x[0] for x in doors] for p in (o.parent,)); C={}
def verts(o):
    if o.name not in C: C[o.name]=None if len(o.data.vertices)==0 else np.empty(len(o.data.vertices)*3,np.float32)
    v=C[o.name]; o.data.vertices.foreach_get("co",v); return v.reshape(-1,3)
def dollmesh():
    L=[]
    for D in (getattr(S,n,None) for n in ("H","B","R","M","E","G","GH","GM")):
        if D is None: continue
        st=[D.root]
        while st:
            o=st.pop(); st+=list(o.children); o.type=="MESH" and L.append((n_(D),o))
    return L
n_=lambda D:[n for n in ("H","B","R","M","E","G","GH","GM") if getattr(S,n,None) is D][0]; L=dollmesh(); bad={}
for a,b,h in rg:
    if h: continue
    for f in range(a,b):
        S.at((f+.5)/FPS,0); bpy.context.view_layer.update()
        for d,U in doors:
            wv=[np.array(c.matrix_world@V(q)) for c in d.children for q in c.bound_box][:8] if U is None else None; M=np.array(d.matrix_world.inverted())
            if U is None: u=np.array([(M@np.r_[w,1])[:3] for w in wv]); U=(u[:,0].min(),u[:,0].max())
            for n,o in L:
                if o.hide_render: continue
                W=np.array(o.matrix_world); p=verts(o)@W[:3,:3].T+W[:3,3]
                if p[0,1]>50 or abs(p[0,0])>50: continue
                q=p@M[:3,:3].T+M[:3,3]; m=(q[:,0]>U[0])&(q[:,0]<U[1])&(q[:,2]>0)&(q[:,2]<2.03)&(q[:,1]>Y[0])&(q[:,1]<Y[1]); c=int(m.sum())
                if c: bad.setdefault(f,{}).setdefault(n,0); bad[f][n]+=c
print("HIT",k,"frames with a body in a door:",len(bad),dict(list(sorted(bad.items()))[:60]))
