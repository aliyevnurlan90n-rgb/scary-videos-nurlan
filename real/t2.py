from scene import *
clear(); hall(); s=setup(540,960,24); c=cam((0,0,1.5),(0.02,3,1.32),25); torch(c); light("AREA",(0,1.5,2.55),1.2,to=(0,1.5,0),size=1.5,color=(.35,.5,1)); t=time.time(); s.render.filepath="/home/user/scary-videos-nurlan/real/o/hall.jpg"; bpy.ops.render.render(write_still=True); print("hall",time.time()-t)
