# tests: motion blur through a frame handler, fixed noise pattern, soft light
import sys,time; sys.path.insert(0,'/home/user/scary-videos-nurlan/doll/v3'); from full import *
which,mb,seed,spp,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; fs=[int(x) for x in sys.argv[6].split(",")]
S=JOB[which][0](720,spp,.10); r=S.s.render; os.makedirs(out,exist_ok=True)
def on(sc_,dg=None): S.at((sc_.frame_current+sc_.frame_subframe+.5)/FPS)
bpy.app.handlers.frame_change_pre.append(on); r.use_motion_blur=bool(mb); r.motion_blur_shutter=.45
for f in fs: t=time.time(); S.s.frame_set(f); S.s.cycles.seed=seed or f; r.filepath=f"{out}/{f:04d}.jpg"; bpy.ops.render.render(write_still=True); print("F",f,round(time.time()-t,1),flush=True)
