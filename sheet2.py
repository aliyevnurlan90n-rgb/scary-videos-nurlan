import sys,glob
from PIL import Image,ImageDraw
fs=sorted(glob.glob(sys.argv[1]+'_*.jpg')); c=int(sys.argv[3]); w=int(sys.argv[4]) if len(sys.argv)>4 else 240; h=w*16//9; o=Image.new('RGB',(c*w,-(-len(fs)//c)*h))
for i,f in enumerate(fs):
    o.paste(Image.open(f).resize((w,h)),(i%c*w,i//c*h)); ImageDraw.Draw(o).text((i%c*w+5,i//c*h+4),f[-8:-4],fill='yellow',font_size=22)
o.save(sys.argv[2])
