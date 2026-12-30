from shot import *
w,spp,thr=int(sys.argv[1]),int(sys.argv[2]),float(sys.argv[3]); S=Shot(w,spp); S.s.cycles.adaptive_threshold=thr; S.go(20,HERE+"o/sp0.jpg"); t=time.time(); S.go(22,HERE+f"o/sp_{w}_{spp}.jpg"); S.go(23,HERE+"o/sp0.jpg"); print("SPEED",w,spp,thr,round((time.time()-t)/2,1),flush=True)
