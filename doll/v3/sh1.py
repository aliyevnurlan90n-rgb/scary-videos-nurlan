import sys,glob,os; from PIL import Image,ImageDraw
D,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]); fs=sorted(glob.glob(D+'/[0-9]*.jpg')); w,h=2000//c,2000//c*16//9; S=Image.new('RGB',(c*w,-(-len(fs)//c)*h))
for i,f in enumerate(fs): im=Image.open(f).resize((w,h)).point(lambda v:min(255,int(v*1.4))); ImageDraw.Draw(im).text((3,3),os.path.basename(f)[:-4],fill='yellow'); S.paste(im,((i%c)*w,(i//c)*h))
S.save(o); print(len(fs))
