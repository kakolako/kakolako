import sys
from PIL import Image
pre=sys.argv[1]; frames=sys.argv[2:]; out=f'out/stills/sheet_{pre}.jpg'
ims=[Image.open(f'out/stills/{pre}_{f}.jpg').resize((300,533)) for f in frames]
cols=6; rows=(len(ims)+cols-1)//cols
W=Image.new('RGB',(300*cols,533*rows))
for i,im in enumerate(ims): W.paste(im,((i%cols)*300,(i//cols)*533))
W.save(out); print(out)
