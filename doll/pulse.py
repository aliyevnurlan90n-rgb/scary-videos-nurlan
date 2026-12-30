# shadow crawl: in the finished file, how much do dark still areas jump from frame to frame? (0-255 steps)
import subprocess,sys,numpy as np
def rd(p,t,n=16):
    r=subprocess.run(["ffmpeg","-v","error","-ss",str(t),"-i",p,"-frames:v",str(n),"-vf","scale=1080:1920,format=gray","-f","rawvideo","-"],capture_output=True).stdout; return np.frombuffer(r,np.uint8).reshape(-1,1920,1080).astype(np.float32)
from concurrent.futures import ThreadPoolExecutor as T
S=[float(x) for x in sys.argv[2].split(",")]
def one(a):
    p,t=a; A=rd(p,t); m=A.mean(0); B=A[:,:1920//8*8,:1080//8*8].reshape(len(A),240,8,135,8).mean((2,4)); M=B.mean(0); lo=(M<75)&(M>18); j=np.abs(B[2:]-2*B[1:-1]+B[:-2])/2; px=np.abs(A[2:]-2*A[1:-1]+A[:-2])/2; q=(m<75)&(m>18); return p.split('/')[-1],t,round(float(px[:,q].mean()),2),round(float(j[:,lo].mean()),2),round(float(np.percentile(j.max(0)[lo],95)),2)
with T(4) as ex:
    for r in ex.map(one,[(p,t) for t in S for p in sys.argv[1].split(",")]): print(*r)
