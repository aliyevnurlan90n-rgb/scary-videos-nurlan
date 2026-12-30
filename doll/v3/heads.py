# do two heads ever melt into each other? heads.py room|entry|run|bath
import sys; from p3 import *; import bpy,itertools
k=sys.argv[1]; cls,rg=JOB[k]; S=cls(64,1,.5); D={n:getattr(S,n) for n in "HBRME" if hasattr(S,n) and hasattr(getattr(S,n),"hd")}; bad={}
for a,b,h in rg:
    for f in range(a,b):
        S.at((f+.5)/FPS,1 if h else 0); bpy.context.view_layer.update(); c={n:(d.hd.matrix_world.translation.copy(),d.R*d.hd.matrix_world.to_scale().x) for n,d in D.items()}
        for x,y in itertools.combinations(c,2):
            g=(c[x][0]-c[y][0]).length-(c[x][1]+c[y][1])*.98
            if g<0 and c[x][0].length<20 and c[y][0].length<20: bad.setdefault(x+y+h,[]).append((f,round(g,3)))
print("HEADS",k,{p:(len(v),v[0],min(v,key=lambda q:q[1]),v[-1]) for p,v in bad.items()} or "never touch")
