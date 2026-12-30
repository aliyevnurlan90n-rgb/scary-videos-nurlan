A=$(python3 -c "import json;T=json.load(open('src/timing2.json'));w=[x['t'] for x in T['words'] if x['l']==9];a=T['lines'][9]['a'];print(','.join(f'{a-.05+i/15:.3f}' for i in range(int((w[6]-.1-a)*15)+1)))")
rm -f out/s2/*; node render2.mjs still $A out/s2/r; .venv/bin/python - <<'P'
import glob
from PIL import Image
f=sorted(glob.glob('out/s2/r_*.jpg')); o=Image.new('RGB',(12*165,-(-len(f)//12)*293)); [o.paste(Image.open(q).resize((165,293)),(i%12*165,i//12*293)) for i,q in enumerate(f)]; o.save('out/s2/run.png'); print(len(f))
P
