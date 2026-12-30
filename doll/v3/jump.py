# brightness jumps: how much the whole picture changes in brightness from one frame to the next, away from scene cuts
import subprocess,sys,json,numpy as np; V=sys.argv[1]; T=sys.argv[2] if len(sys.argv)>2 else None; W,H=54,96; b=subprocess.run(["ffmpeg","-v","error","-i",V,"-vf",f"scale={W}:{H}:flags=area,format=gray","-f","rawvideo","-"],capture_output=True).stdout; a=np.frombuffer(b,np.uint8).reshape(-1,H,W).astype(float); m=np.median(a.reshape(len(a),-1),1); bg=np.r_[0,np.abs(np.diff(a[:,:18].mean((1,2))))]; d=np.r_[0,np.abs(np.diff(a,axis=0)).mean((1,2))]
cut=set(); 
if T: C=json.load(open(T)); cut={round(v*24)+k for x,v in C.items() if isinstance(v,float) and x in("cl1","cl2","lun","dead","rw","en","out","gr","run","b1","b2","b3","b4","b5","b6","b7") for k in(-1,0,1)}
j=[(round(i/24,2),round(bg[i],1)) for i in range(1,len(a)) if bg[i]>2.5 and i not in cut]; print(V.split("/")[-1],"frames",len(a),"jumps",len(j),j[:30])
