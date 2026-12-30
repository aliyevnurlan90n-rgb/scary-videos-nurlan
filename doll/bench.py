# same frames, different settings: time and how close the picture stays
import sys,time; sys.argv=["x"]; from full import *
import numpy as np; from PIL import Image
os.makedirs("o/bench",exist_ok=True); S=RoomS(720,6,.13); c=S.s.cycles; r=S.s.render
print("now: denoiser",c.denoiser,"pref",getattr(c,"denoising_prefilter",None),"qual",getattr(c,"denoising_quality",None),"persist",r.use_persistent_data,"lighttree",c.use_light_tree,"tile",c.use_auto_tile,"minspp",c.adaptive_min_samples,"bounces",c.max_bounces,flush=True)
def base(): c.samples=6; c.adaptive_threshold=.13; c.denoising_prefilter=P0; c.denoising_quality=Q0; r.use_persistent_data=D0; c.max_bounces=3
P0,Q0,D0=c.denoising_prefilter,c.denoising_quality,r.use_persistent_data
def V1(): c.denoising_quality="FAST"
def V2(): c.denoising_quality="FAST"; c.denoising_prefilter="FAST"
def V3(): V2(); r.use_persistent_data=True
def V4(): V3(); c.samples=4
def V5(): V3(); c.max_bounces=2
for f in (480,):
    for n,v in (("warm",None),("base",None),("dfast",V1),("dfast2",V2),("persist",V3),("spp4",V4),("bounce2",V5)):
        base(); v and v(); 
        if n in("persist",): S.at((f-1+.5)/24); r.filepath="o/bench/tmp.jpg"; bpy.ops.render.render(write_still=True)
        S.at((f+.5)/24); c.seed=f; r.filepath=f"o/bench/{f}_{n}.jpg"; t=time.time(); bpy.ops.render.render(write_still=True); d=time.time()-t
        a=np.asarray(Image.open(r.filepath)).astype(float); b=np.asarray(Image.open(f"o/bench/{f}_{'base' if n!='warm' else 'warm'}.jpg")).astype(float); print("B",f,n,round(d,1),"diff",round(float(np.abs(a-b).mean()),2),flush=True)
