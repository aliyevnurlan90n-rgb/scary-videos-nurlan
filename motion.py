# motion per half second (mean abs difference between neighbouring frames, captions area excluded) -> finds stiff stretches
import sys,numpy as np; from PIL import Image; from concurrent.futures import ProcessPoolExecutor
d=sys.argv[1]; n=int(sys.argv[2])
def L(i):
    im=Image.open(f'{d}/{i:05d}.jpg'); im.draft('L',(180,320)); a=np.array(im.convert('L').resize((90,160)),np.float32); a[104:122]=0; return a
if __name__=='__main__':
    with ProcessPoolExecutor(4) as p: F=np.stack(list(p.map(L,range(n),chunksize=40)))
    m=np.abs(np.diff(F,axis=0)).mean((1,2)); m=np.minimum(m,12)
    for k in range(0,n-1,15): v=m[k:k+15]; print(f'{k/30:5.1f}s {np.median(v):5.2f} '+'#'*int(np.median(v)*12))
