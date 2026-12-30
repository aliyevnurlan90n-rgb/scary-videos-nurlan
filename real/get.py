import json,os,sys,subprocess
from concurrent.futures import ThreadPoolExecutor as T
def j(u): return json.loads(subprocess.run(["curl","-s","-m","30","-A","Mozilla/5.0",u],capture_output=True).stdout)
def dl(a):
    u,p=a; os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p): subprocess.run(["curl","-s","-f","-m","100","--retry","2","-A","Mozilla/5.0","-o",p,u])
    return os.path.exists(p),p
jobs=[]
for m in "Rockingchair_01 GothicBed_01 old_bed_frame ornate_mirror_01 painted_wooden_chair_01 vintage_grandfather_clock_01 hanging_picture_frame_01 fancy_picture_frame_01 lightbulb_01 painted_wooden_cabinet ClassicNightstand_01 wheelchair_01".split():
    f=j(f"https://api.polyhaven.com/files/{m}")["gltf"]["1k"]["gltf"]; d=f"assets/{m}/"; jobs.append((f["url"],d+m+".gltf")); jobs+=[(v["url"],d+k) for k,v in f["include"].items()]
for t in "decrepit_wallpaper old_wood_floor dirty_carpet peeling_painted_wall damaged_plaster worn_planks wood_peeling_paint_weathered".split():
    f=j(f"https://api.polyhaven.com/files/{t}")
    for k in ("Diffuse","nor_gl","Rough","Displacement"):
        if k in f: jobs.append((f[k]["2k"]["jpg"]["url"],f"assets/tex/{t}_{k}.jpg"))
r=list(T(12).map(dl,jobs)); print(sum(a for a,_ in r),"/",len(r),[p for a,p in r if not a][:10])
