# finishing for part 1: chat on the phone, glow, camera look, captions, sound
import sys,os,json,subprocess,numpy as np; from PIL import Image,ImageDraw,ImageFont,ImageFilter
import finish as F2; from finish import up,lo,roll,light,vg,W,H,FPS
H0="/home/user/scary-videos-nurlan/doll/"; D=os.environ.get("SRC",H0+"o/p1").split(":"); OV=H0+"o/ov1"; N=896
T1=json.load(open("/home/user/scary-videos-nurlan/src/timing1b.json")); A_=np.array(T1["anchors"]); X=lambda T:float(np.interp(T,A_[:,1],A_[:,0])); F0=X(4.1)
CHAT=[(368,384),(397,425),(530,551),(645,684)]; CUT=[F0/4,F0/2,F0*3/4,F0,7.0,9.82]
fb=lambda z:ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",z); fr=lambda z:ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",z)
MSG=[(15.36,"me",["Is someone in","the house?"]),(X(25.15)-.02,"br",["Yes."]),(X(25.8),"br",["Don't make","a sound."]),(20.96,"br",["It's outside","your door."]),(X(32.0),"br",["Hide under","the bed."]),(23.0,"hot",["NOW."]),(X(37.75),"hot",["I can see you."])]
DOTS=[(16.72,X(25.8)),(22.55,22.98),(26.6,X(37.75))]
def chat(t):
    im=Image.new("RGB",(710,1520),(13,17,34)); d=ImageDraw.Draw(im); ms=[m for m in MSG if m[0]<=t]; dots=any(a<=t<b for a,b in DOTS); LH=62; y=250; L=[]
    for m in ms: h=len(m[2])*LH+44; L.append((m,y,h)); y+=h+26
    bottom=y+(110 if dots else 0); off=max(0,bottom-900)
    if ms and off>0: # new messages push the old ones up
        k=min(1,(t-ms[-1][0])/.14); h=len(ms[-1][2])*LH+70; off=max(0,off-(1-k)*h)
    def bub(x0,y0,x1,y1,c): d.rounded_rectangle((x0,y0,x1,y1),40,fill=c)
    for (a,who,tx),y0,h in L:
        y0-=off; w=max(d.textlength(q,font=fb(50)) for q in tx)+64; k=min(1,(t-a)/.10); k=.7+.3*k; col,tc=((38,112,245),(255,255,255)) if who=="me" else ((204,24,28),(255,255,255)) if who=="hot" else ((236,239,246),(16,18,28)); x0=670-w*k if who=="me" else 40; bub(x0,y0,x0+w*k,y0+h,col); [d.text((x0+32,y0+22+LH*(i+.5)),q,font=fb(50),fill=tc,anchor="lm") for i,q in enumerate(tx)]
    if dots: y0=y-off; bub(40,y0,210,y0+88,(236,239,246)); [d.ellipse((78+i*36,y0+34-6*np.sin(t*9-i),98+i*36,y0+54-6*np.sin(t*9-i)),fill=(120,126,142)) for i in range(3)]
    d.rectangle((0,0,710,215),fill=(24,30,52)); d.text((44,46),"2:47",font=fb(38),fill=(235,240,255),anchor="lm"); d.ellipse((44,92,140,188),fill=(196,92,34)); d.text((92,140),"B",font=fb(56),fill=(255,255,255),anchor="mm"); d.text((166,122),"Brother",font=fb(52),fill=(255,255,255),anchor="lm"); d.text((166,172),"online",font=fr(34),fill=(90,210,120),anchor="lm"); return im
_P=None
def phone(t,f):
    global _P
    if _P is None:
        dd=next(q for q in D if os.path.exists(q+"/phone1.png")); a,b=[np.asarray(Image.open(f"{dd}/phone{i}.png").convert("RGB").resize((W,H),Image.LANCZOS)).astype(np.float32)/255 for i in (0,1)]; q=[(x*W,y*H) for x,y in json.load(open(dd+"/phone.json"))]; df=(b-a).mean(-1,keepdims=True); M=Image.new("L",(W,H)); ImageDraw.Draw(M).polygon(q,fill=255); M=np.asarray(M.filter(ImageFilter.MaxFilter(3)))[...,None]/255.; ref=np.median(df[M[...,0]>.5]); m=np.clip((df/ref-.55)/.25,0,1)*M; print('screen',round(float(ref),2),flush=True) if os.environ.get('SRC') else 0; _P=(a,b,q,m.astype(np.float32))
    a,b,q,m=_P; sw,sh=710,1520; S=[(0,sh),(sw,sh),(sw,0),(0,0)]; R=[]; r=[]
    for (x,y),(u,v) in zip(q,S): R+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; r+=[u,v]
    co=np.linalg.solve(np.array(R,float),np.array(r,float)); c=np.asarray(chat(t).transform((W,H),Image.PERSPECTIVE,co,Image.BICUBIC)).astype(np.float32)/255; o=a*(1-m)+m*c*.97+(1-m)*np.clip(b-a,0,1)*.30
    s0=next(s for s,e in CHAT if s<=f<e); u=(f-s0)/24; bz=max([np.exp(-(t-x[0])*14) for x in MSG if x[1]!="me" and t>=x[0]]+[0]); z=1.13+.04*u; dx=5*np.sin(t*2.1)+4*np.sin(t*3.7+1)+7*bz*np.sin(t*190); dy=5*np.sin(t*1.7+2)+4*np.sin(t*4.3); cx,cy=W*.47,H*.40
    im=Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).transform((W,H),Image.AFFINE,(1/z,.004*np.sin(t*1.9),cx-cx/z+dx,-.004*np.sin(t*1.9),1/z,cy-cy/z+dy),Image.BICUBIC); return np.asarray(im)
def src(f):
    for d in D:
        p=f"{d}/{f:04d}.jpg"
        if os.path.exists(p): return Image.open(p).convert("RGB")
    raise FileNotFoundError(f)
def frame(f):
    t=(f+.5)/FPS; R=np.random.default_rng(f+5000); gr=1.; ph=any(a<=f<b for a,b in CHAT); cam=f<76 or 168<=f<241
    if f>=890: im=Image.new("RGB",(W,H)); k=1+.4*((f-890)/5)**2; s=int(1040*k); m=light().resize((s,s),Image.LANCZOS); im.paste((235,244,255),(540-s//2,880-s//2),m.split()[3]); a=np.asarray(im)
    else: a=phone(t,f) if ph else np.asarray(up(src(f),W))
    if 804<=f<890: # push in, so the face stays clear of the subscribe bar
        q=min(1,max(0,(t-33.6)/1.5)); q=q*q*(3-2*q); z=1+.15*q; sy=140*q; a=np.asarray(Image.fromarray(a).transform((W,H),Image.AFFINE,(1/z,0,540-540/z+18*q/z,0,1/z,960-960/z+sy/z),Image.BICUBIC))
    a=a.astype(np.float32)/255; a=1-(1-a)**(1.10 if ph else 1.42); a=a**(.95 if ph else .87)
    if ph: a=np.clip(a+.06*lo(np.clip(a-.6,0,1),9,4),0,1)
    else: hi=np.clip(a-.86,0,1)*7; a=np.clip(a+.55*lo(hi,5,4)*np.array((.80,.93,1.0))+.36*lo(hi,14,6)*np.array((.70,.88,1.0))+.14*lo(np.clip(a-.5,0,1),9,4),0,1.2)
    a=a.astype(np.float32)
    if cam:
        g=a.mean(-1,keepdims=True); a=np.clip(g+(a-g)*1.12,0,1.2)*np.array((1.02,.99,.96),np.float32); a[(f%3)::4]*=.88; gr=1.9; c=max(0,1-min([t-x for x in CUT if t>=x]+[9])/.13)
        if c>0: a=roll(a,90*c,R,10)
    if f>=888: a=roll(a,70,R,8)
    s=2; a=np.stack([np.roll(a[...,0],s,1),a[...,1],np.roll(a[...,2],-s,1)],-1)*vg; g=np.asarray(Image.fromarray(R.standard_normal((H//2,W//2)).astype(np.float32)).resize((W,H),Image.BICUBIC))[...,None]; a=a+gr*g*(.013+.020*np.clip(.5-a.mean(-1,keepdims=True),0,1))
    p=f"{OV}/{f:05d}.png"
    if os.path.exists(p): o=np.asarray(Image.open(p).convert("RGBA")).astype(np.float32)/255; m=o[...,3:]; a=a*(1-m)+o[...,:3]*m
    return (np.clip(a,0,1)*255).astype(np.uint8)
if __name__=="__main__":
    if sys.argv[1]=="still":
        for f in map(int,sys.argv[3].split(",")): Image.fromarray(frame(f)).save(f"{sys.argv[2]}_{f:04d}.jpg",quality=92)
    else:
        miss=[f for f in range(890) if not any(a<=f<b for a,b in CHAT) and not os.path.exists(f"{D[0]}/{f:04d}.jpg")]; assert not miss,("missing",len(miss),miss[:5]); assert len(os.listdir(OV))>=N
        p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-i","/home/user/scary-videos-nurlan/audio/mix1c.wav","-vf","scale=1440:2560:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p","-c:v","libx264","-crf","20","-maxrate","24M","-bufsize","48M","-preset","fast","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-c:a","aac","-b:a","256k","-t",f"{N/FPS:.3f}","-movflags","+faststart",sys.argv[1]],stdin=subprocess.PIPE)
        from multiprocessing import Pool
        with Pool(4) as ex:
            for i,b in enumerate(ex.imap(frame,range(N),chunksize=4)): p.stdin.write(b.tobytes()); i%200==0 and print(i,flush=True)
        p.stdin.close(); print("encoded",p.wait())
