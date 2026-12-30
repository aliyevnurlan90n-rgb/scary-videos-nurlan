from sets import *
k=sys.argv[1]; sc=lambda *a,**q:face("scared",*a,**q)
def go(S,n): t=time.time(); S.s.render.filepath=HERE+f"o/{n}.jpg"; bpy.ops.render.render(write_still=True); print("PIC",n,round(time.time()-t,1),flush=True)
if k=="bed":
    S=Bed(360,8,.12); S.M.sc=.95; S.M.pose(far); S.lie(S.H,-.10,-.15,0,(.05,0,0),sc()); aim(S.c,(0,-1.45,.27),(0,0,.29)); go(S,"b1")
    S.lie(S.H,-.26,-.15,0,(.05,0,.3),sc(look=(.8,0))); S.lie(S.M,.36,-.02,0,(-.3,0,-.3),face("m",grin=.8,mono=True),glow=8); aim(S.c,(.05,-1.22,.28),(.08,0,.31)); go(S,"b2")
if k=="room":
    S=Room(360,8,.12); S.hide(); aim(S.c,(1.0,-.7,1.5),(-1.0,2.0,.75)); go(S,"r1")
    S.doors(.5,.5); S.B.pose((.77,3.27,0),0,(.1,0,0),face=sc()); S.inn.data.energy=2; aim(S.c,(.85,.9,1.15),(.77,3,1.05)); go(S,"r2")
    S.hide(); S.ph.location=(.2,.9,1.2); S.ph.rotation_euler=(0,.06,0); S.scr.data.materials[0]=S.sm[1]; S.phl.data.energy=.25; aim(S.c,(.2,.70,1.2),(.2,.9,1.195)); go(S,"r3")
if k=="porch":
    S=Porch(360,8,.12); S.B.pose((.1,4.6,0),0,(.12,0,0),face=face("blank")); S.c.data.lens=20; aim(S.c,(0,-.45,1.25),(0,3,1.05)); go(S,"p1")
    S.B.pose((0,1.25,0),0,(.05,.0,0),arms=[((q*.26,-.10,.60),(q*.022,-.30,.86)) for q in (-1,1)],face=sc()); aim(S.c,(0,-.05,1.12),(0,1.3,.98)); go(S,"p2")
