import sys,time; sys.path.insert(0,'/home/user/scary-videos-nurlan/real'); from body import *
clear(); o,parts,J=make(); s=setup(540,720,24); h=(J["l-eye"]+J["r-eye"])/2; print("eye height",h.z)
light("AREA",(.5,-1.2,h.z+.3),14,to=h,size=.15); light("POINT",(-.8,.4,h.z+.3),5,color=(.4,.6,1))
cam(h+Vector((0,-.62,-.02)),h+Vector((0,0,-.03)),50); t=time.time(); s.render.filepath="/home/user/scary-videos-nurlan/real/o/face.jpg"; bpy.ops.render.render(write_still=True); print("face",time.time()-t)
cam((0,-4.2,1.0),(0,0,.93),50); light("AREA",(1.5,-3,2.4),90,to=(0,0,1),size=.4); t=time.time(); s.render.filepath="/home/user/scary-videos-nurlan/real/o/full.jpg"; bpy.ops.render.render(write_still=True); print("full",time.time()-t)
