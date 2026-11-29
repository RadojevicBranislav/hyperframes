import glob,os
from PIL import Image,ImageDraw
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'stills')
f=sorted(glob.glob(os.path.join(d,'f*.jpg')))
for p in range(0,len(f),20):
    o=Image.new('RGB',(484*4,276*5),(255,0,0))
    for i,x in enumerate(f[p:p+20]):
        im=Image.open(x).convert('RGB').resize((480,270));D=ImageDraw.Draw(im);D.rectangle([0,0,62,13],fill=(0,0,0));D.text((3,1),os.path.basename(x)[1:-4],fill=(0,255,255));o.paste(im,((i%4)*484,(i//4)*276))
    o.save(os.path.join(d,f'sheet{p//20}.jpg'),quality=88)
