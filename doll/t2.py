from doll import *
W=int(sys.argv[1]); SPP=int(sys.argv[2])
clear(); D=hall(); s=setup(W,W*16//9,SPP); s.cycles.adaptive_threshold=.08; s.cycles.max_bounces=3; c=cam((0,1.12,1.02),(0,3,.95),25)
A=brother(); B=brother(); M=monster(); far=(0,-30,0)
key=light("SPOT",(0,1.95,2.5),95,to=(0,2.95,.75),spot_size=math.radians(74),spot_blend=.7,shadow_soft_size=.05,color=(1,.78,.52)); fill=light("AREA",(-.9,1.2,.35),1.5,to=(0,3,.9),size=.9,color=(.4,.58,1)); rim=light("AREA",(0,3.4,2.3),5,to=(0,2.7,1),size=.5,color=(.5,.68,1))
def go(n): t=time.time(); s.render.filepath=HERE+f"o/{n}.jpg"; bpy.ops.render.render(write_still=True); print(n,round(time.time()-t,1),flush=True)
A.pose((-.40,2.92,0),.10,(.05,.02,.1),(0,0),0,face=face("scared",look=(.6,.05))); B.pose((.40,2.92,0),-.10,(-.16,.05,0),(0,0),0,face=face("evil",grin=1.)); M.pose(far); go("t2a")
A.pose(far); B.pose(far); f2=lambda a,b:c.matrix_world
def aim(p,q): c.location=p; c.rotation_euler=(Vector(q)-Vector(p)).to_track_quat("-Z","Y").to_euler()
aim((0,-.9,1.15),(0,3,1.05)); M.pose((0,2.2,0),.05,(.3,.05,0),(.05,-.06),0,step=.18,face=face("m",grin=.0,mono=True),glow=9); go("t2b")
aim((0,-.2,1.25),(0,1.2,1.32)); M.pose((0,.95,0),0,(-.26,.16,0),(0,-.10),0,arms=(((-.36,-.05,.72),(-.30,-.30,.60)),((.36,-.05,.72),(.30,-.32,.66))),face=face("m",grin=1.,mono=True),glow=11)
key.location=(0,.1,2.5); key.rotation_euler=(Vector((0,.95,.9))-key.location).to_track_quat("-Z","Y").to_euler(); rim.location=(0,1.9,2.2); rim.data.energy=14; go("t2c")
