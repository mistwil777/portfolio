import glob,sys
from PIL import Image
fs=sorted(glob.glob(sys.argv[1]+"/frame-*.png"))[:12]; W,H=640,360
im=Image.new("RGB",(W*3,H*((len(fs)+2)//3)))
for i,f in enumerate(fs): im.paste(Image.open(f).convert("RGB").resize((W,H)),((i%3)*W,(i//3)*H))
im.save(sys.argv[2])
