import subprocess,numpy as np
W,H=90,160; raw=subprocess.run(["ffmpeg","-v","error","-i","the_doorbell_part2_v10.mp4","-vf",f"scale={W}:{H}:flags=area","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
x=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3).astype(float); d=np.abs(np.diff(x,axis=0)).mean((1,2,3)); m=x.mean((1,2,3))
print("frames",len(x),"dark",[i/60 for i in np.where(m<12)[0]]); print("cuts/pops s:",[f"{(i+1)/60:.2f}:{d[i]:.0f}" for i in np.where(d>9)[0]])
run=0
for i,q in enumerate(d):
    run=run+1 if q<.03 else 0
    if run==24: print("still hold from",(i-23)/60)
