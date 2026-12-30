from rig import *
FPS=24; N=134; nz=lambda t,s:__import__("mathutils").noise.noise(Vector((t,s*7.3,s*1.7)))
sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(max(0,min(1,(x-a)/(b-a))))
def flick(f):   # torch power, never fully black
    for a,v in ((60,(.45,.12,.7,.10,.10,.8)),(100,(.35,.85,.12,.08,.10,.10))):
        if a<=f<a+len(v): return v[f-a]
    return 1+.05*nz(f*.9,4)
class Shot:
    def __init__(self,w,h,spp,sub=2,threads=0):
        clear(); self.D=hall(); self.th=Thing(sub); self.s=setup(w,h,spp); self.c=cam((0,0,1.6),(0,3,1.5),25); self.t=torch(self.c); self.t.location=(.30,-.16,.02); self.t.rotation_euler=(math.radians(2),math.radians(3.5),0); self.fill=light("AREA",(0,1.5,2.55),2.2,to=(0,1.5,0),size=1.5,color=(.35,.5,1))
        self.lamp=light("AREA",(0,2.75,2.5),16,to=(0,3.5,1.45),size=.25,color=(1,.42,.25))
        if threads: self.s.render.threads_mode="FIXED"; self.s.render.threads=threads
    def at(self,f):
        t=f/FPS; th=self.th; self.t.location=(.30,-.16,.02); P=dict(HANG); sh=.010; look=Vector((0,3,1.50)); pos=Vector((0,-.05,1.60)); pw=430
        jerk=lambda q,s: 0 if nz(int(f/q)*3.7,s)<.18 else nz(int(f)*2.3,s+1)
        if f<63:      # it is already standing in front of you
            ti=20*sm(14,40,f)+3*jerk(4,2); g=1.35*sm(24,56,f); pw=66
            th.pose(loc=(-.01,.74-.13*sm(40,60,f),-.12),grin=g,glow=5+7*g,bones={**P,"neck":[("X",5+4*g)],"head":[("Y",ti),("X",-3+1.5*jerk(3,9))],"chest":[("X",4)]})
        elif f<104:   # gone. the doors. B opens by itself
            th.pose(loc=(0,-9,0)); u=(f-63)/41; self.D["B"].rotation_euler=(0,0,-math.radians(3+44*sm(.12,1,u)+1.2*nz(f*.7,3))); pos.y=-.05+.22*u; look.x=.22*sm(.1,.8,u); sh=.014
        else:         # it drops from the ceiling, upside down, right in your face
            u=(f-104)/(N-104); dr=sm(104,109,f); y=.60-.17*sm(109,126,f); pw=30-8*sm(109,126,f); g=1.0+.55*sm(107,112,f); sh=.03*(1-.5*u); h=self.th.J["head-2"].z; zc=1.60
            R=Matrix.Translation((0.02*nz(f*1.7,5),y,zc+1.53+.09*sm(107,126,f)+.55*(1-dr)+.015*nz(f*2.1,6)))@Matrix.Rotation(math.pi,4,"Y")
            th.pose(root=R,grin=g,glow=14,bones={**P,"lua":[("Y",-60),("X",-30)],"rua":[("Y",60),("X",-30)],"head":[("Y",9*nz(f*1.3,8)),("X",10*nz(f*1.1,3))]}); self.D["B"].rotation_euler=(0,0,-math.radians(47)); pos.y=0; look=Vector((0,3,1.58)); self.t.location=(.13,-.10,.02)
        pos+=Vector((sh*nz(t*2.1,11)+sh*.35*nz(t*9,12),0,sh*nz(t*1.8,13)+sh*.35*nz(t*8,14))); look+=Vector((sh*7*nz(t*1.6,15)+sh*2*nz(t*7,16),0,sh*7*nz(t*1.4,17)))
        self.c.location=pos; q=(look-pos).to_track_quat("-Z","Y").to_euler(); q.rotate_axis("Z",math.radians(1.6*nz(t*1.2,18))); self.c.rotation_euler=q; self.t.data.energy=pw*flick(f); self.fill.data.energy=2.2; self.lamp.data.energy=(13 if f<63 or f>=104 else 7)*(.55+.45*flick(f))*(1+.18*nz(f*.6,21)); self.s.frame_set(f)
    def go(self,f,p): self.at(f); self.s.render.filepath=p; self.s.cycles.seed=f; bpy.ops.render.render(write_still=True)
if __name__=="__main__":
    m=sys.argv[1]
    if m=="still":
        S=Shot(360,640,12,1,int(sys.argv[4]) if len(sys.argv)>4 else 0)
        for f in map(int,sys.argv[2].split(",")): t=time.time(); S.go(f,f"{sys.argv[3]}_{f:03d}.jpg"); print(f,round(time.time()-t,1))
    else:
        S=Shot(int(sys.argv[2]),int(sys.argv[2])*16//9,int(sys.argv[3]),2,int(sys.argv[6])); i,n=int(sys.argv[4]),int(sys.argv[5]); d=sys.argv[7]
        for f in range(i,N,n):
            p=f"{d}/{f:04d}.jpg"
            if not os.path.exists(p): t=time.time(); S.go(f,p); print(f,round(time.time()-t,1),flush=True)
