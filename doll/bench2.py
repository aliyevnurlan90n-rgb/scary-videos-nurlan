# flicker: same moment, two different random seeds -> how much the picture "boils", old vs fast setting
import sys,time; sys.argv=["x"]; from full import *
import numpy as np; from PIL import Image,ImageFilter
S=RoomS(720,6,.13); c=S.s.cycles; r=S.s.render; f=510
for n,(sp,th,q,p) in {"old":(6,.13,"HIGH","ACCURATE"),"fast":(4,.13,"FAST","FAST"),"mid":(4,.13,"HIGH","FAST")}.items():
    c.samples=sp; c.adaptive_threshold=th; c.denoising_quality=q; c.denoising_prefilter=p; I=[]
    for sd in (1,2): S.at((f+.5)/24); c.seed=sd; r.filepath=f"o/bench/s_{n}_{sd}.jpg"; t=time.time(); bpy.ops.render.render(write_still=True); d=time.time()-t; I.append(np.asarray(Image.open(r.filepath).convert("L").filter(ImageFilter.GaussianBlur(1.5))).astype(float))
    e=np.abs(I[0]-I[1]); print("B",n,"sec",round(d,1),"boil mean",round(e.mean(),3),"p99",round(np.percentile(e,99),2),flush=True)
