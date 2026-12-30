from doll import *
clear(); D=hall(); s=setup(540,960,24); c=cam((0,1.12,1.02),(0,3,.95),25)
A=brother(); B=brother()
A.pose((-.40,2.92,0),.10,(.05,.02,.1),(0,0),0,face=face("scared",look=(.55,0))); B.pose((.40,2.92,0),-.10,(-.12,.03,0),(0,0),0,face=face("evil",grin=1.))
light("AREA",(0,1.7,2.45),30,to=(0,2.9,.9),size=.35,color=(1,.74,.48)); light("AREA",(0,1.0,.5),1.6,to=(0,3,1),size=1.2,color=(.45,.6,1))
t=time.time(); s.render.filepath=HERE+"o/t1.jpg"; bpy.ops.render.render(write_still=True); print("render",round(time.time()-t,1))
