from rig import *
k=sys.argv[1]; clear(); D=hall(); th=Thing(); s=setup(450,800,20); s.render.threads_mode="FIXED"; s.render.threads=2
light("AREA",(0,1.5,2.55),2.5,to=(0,1.5,0),size=1.5,color=(.35,.5,1)); P=dict(HANG)
if k=="a": c=cam((0,0,1.5),(0.02,3,1.32),25); torch(c); th.pose(loc=(0,2.3,0),grin=1,bones={**P,"head":[("Y",24)],"neck":[("X",12)]})
else: c=cam((0,0,1.62),(0,1,1.60),32); torch(c,60); th.pose(loc=(0,.72,-.06),grin=1.0,bones={**P,"head":[("Y",13)],"neck":[("X",10)]})
t=time.time(); s.render.filepath=f"/home/user/scary-videos-nurlan/real/o/t3{k}.jpg"; bpy.ops.render.render(write_still=True); print(k,time.time()-t)
