#!/bin/bash
# stills in 3 parallel browsers: tools/pstills.sh <prefix> frame...   then a contact sheet out/stills/<prefix>.jpg
cd "$(dirname "$0")/.."; P=$1; shift; F=("$@"); mkdir -p out/stills; rm -f out/stills/${P}_*.jpg
export BROWSER=${BROWSER:-$(find /opt/pw-browsers -type f -name chrome-headless-shell | head -1)}
node tools/bundle.mjs out/bundle > /dev/null 2>&1; export SERVE=$PWD/out/bundle
for k in 0 1 2; do L=(); for i in "${!F[@]}"; do [ $((i%3)) = $k ] && L+=(${F[$i]}); done; [ ${#L[@]} -gt 0 ] && node tools/stills.mjs $P ${L[@]} > out/st_$k.log 2>&1 & done; wait
grep -h -i "error" out/st_*.log | sort | uniq -c | head -5
python3 - $P ${F[@]} <<'Y'
import sys; from PIL import Image, ImageDraw
P,F=sys.argv[1],sys.argv[2:]; W=min(6,len(F)); H=-(-len(F)//W); w,h=330,587
im=Image.new('RGB',(W*w,H*h)); d=ImageDraw.Draw(im)
for i,f in enumerate(F):
    try: im.paste(Image.open(f'out/stills/{P}_{f}.jpg').resize((w,h)),((i%W)*w,(i//W)*h)); d.text(((i%W)*w+6,(i//W)*h+6),f,fill='yellow')
    except Exception as e: print(f,e)
im.save(f'out/stills/{P}.jpg',quality=88)
Y
