# python3 tools/make.py -> out/logo.svg, out/banner.html, out/logo.html (then node tools/shot.mjs renders the PNGs)
import math, os, base64
os.makedirs('out', exist_ok=True)
NAME_A, NAME_B, TAG_A, TAG_B = 'LANTERN ', 'FOX', 'Strange true stories. ', 'Animated.'
INK = '#160C0E'
def brow(cx, cy, w, arch, maxw, ang=0):
    # tapered stroke: thick middle, pointed ends, slight arch; rotated by ang degrees
    top, bot = [], []
    for i in range(25):
        t = i / 24; x = (t - 0.5) * w; y = -arch * (1 - (2 * t - 1) ** 2); h = maxw * math.sin(math.pi * t) ** 0.8 / 2
        top.append((x, y - h)); bot.append((x, y + h))
    pts = top + bot[::-1]; a = math.radians(ang)
    pts = [(cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a)) for x, y in pts]
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + 'Z'
def halfeye(cx, cy, w, h):   # flat top, round bottom
    return f'M{cx-w/2:.1f},{cy:.1f} L{cx+w/2:.1f},{cy:.1f} A{w/2:.1f},{h:.1f} 0 0 1 {cx-w/2:.1f},{cy:.1f}Z'
def leaf(cx, cy, w, h, ang):
    return f'<path transform="rotate({ang} {cx} {cy})" d="M{cx-w/2},{cy} Q{cx},{cy-h*0.35} {cx+w/2},{cy} Q{cx},{cy+h} {cx-w/2},{cy}Z" fill="{INK}"/>'
HEAD = 'M400,215 C560,205 655,300 640,430 C628,545 540,610 400,612 C262,614 168,548 158,436 C146,300 240,222 400,215Z'
def logo_svg(size=800):
    head = 'M262,318 L222,150 L352,236 Q400,224 448,236 L578,150 L538,318 Q610,372 596,438 L626,470 L572,480 Q520,560 400,606 Q280,560 228,480 L174,470 L204,438 Q190,372 262,318Z'
    muzzle = 'M400,606 Q300,566 244,470 Q322,474 400,428 Q478,474 556,470 Q500,566 400,606Z'
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="{size}" height="{size}">
<defs>
 <radialGradient id="bg" cx="0.45" cy="0.4" r="0.8"><stop offset="0" stop-color="#1D5560"/><stop offset="0.55" stop-color="#0E2F37"/><stop offset="1" stop-color="#06161B"/></radialGradient>
 <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFC25A" stop-opacity="0.85"/><stop offset="1" stop-color="#FFB24A" stop-opacity="0"/></radialGradient>
 <linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F29447"/><stop offset="1" stop-color="#D9692A"/></linearGradient>
 <clipPath id="hc"><path d="{head}"/></clipPath>
</defs>
<rect width="800" height="800" fill="url(#bg)"/>
<circle cx="640" cy="600" r="330" fill="url(#glow)"/>
<g fill="#FFE7A0">{''.join(f'<circle cx="{x}" cy="{y}" r="{r}" opacity="{o}"/>' for x,y,r,o in [(110,560,4,.45),(120,190,3,.4),(690,160,5,.6),(80,380,3,.35),(250,690,4,.35)])}</g>
<!-- warm rim on the lantern side, then the head -->
<path d="{head}" fill="none" stroke="#FFB860" stroke-width="36" transform="translate(10,8)" opacity="0.9"/>
<path d="{head}" fill="url(#fur)"/>
<g clip-path="url(#hc)"><ellipse cx="170" cy="330" rx="140" ry="260" fill="#B9521F" opacity="0.55"/></g>
<path d="M258,292 L240,196 L318,250Z" fill="#5A2A16"/><path d="M542,292 L560,196 L482,250Z" fill="#5A2A16"/>
<path d="{muzzle}" fill="#FCF9F4"/>
<path d="{head}" fill="none" stroke="{INK}" stroke-width="17" stroke-linejoin="round"/>
<path d="{muzzle}" fill="none" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>
<!-- sly eyes: one calm, one with a raised brow -->
<path d="{brow(322, 352, 100, 6, 18, 8)}" fill="{INK}"/>
<path d="{halfeye(326, 384, 62, 30)}" fill="{INK}"/>
<path d="{brow(478, 336, 104, 22, 20, -10)}" fill="{INK}"/>
<path d="{halfeye(474, 382, 66, 34)}" fill="{INK}"/>
<circle cx="462" cy="392" r="7" fill="#FFFFFF" opacity="0.9"/><circle cx="314" cy="392" r="6" fill="#FFFFFF" opacity="0.9"/>
<ellipse cx="400" cy="540" rx="30" ry="20" fill="{INK}"/><ellipse cx="392" cy="533" rx="9" ry="5" fill="#FFFFFF" opacity="0.6"/>
{leaf(430, 572, 60, 22, -14)}
<!-- the lantern -->
<path d="M560,470 Q640,420 668,500" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>
<g transform="translate(668,520)">
 <circle r="120" fill="url(#glow)"/>
 <rect x="-34" y="-14" width="68" height="16" rx="5" fill="#B87418" stroke="{INK}" stroke-width="9"/>
 <path d="M-30,2 L30,2 L38,92 L-38,92Z" fill="#FFD36E" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>
 <path d="M-14,20 Q0,40 -4,62 Q14,50 10,30 Q4,40 -14,20Z" fill="#FFF4C8"/>
 <path d="M0,2 L0,92" stroke="{INK}" stroke-width="6"/>
 <rect x="-46" y="90" width="92" height="18" rx="6" fill="#B87418" stroke="{INK}" stroke-width="9"/>
</g>
</svg>"""
open('out/logo.svg', 'w').write(logo_svg())
open('out/logo.html', 'w').write(f'<html><body style="margin:0">{logo_svg()}</body></html>')
font = base64.b64encode(open('../heist/film/public/fonts/inter-latin-900-normal.woff2', 'rb').read()).decode()
font7 = base64.b64encode(open('../heist/film/public/fonts/inter-latin-700-normal.woff2', 'rb').read()).decode()
tiles = ''.join(f'<img src="../tiles/t{i}.jpg" style="position:absolute;left:{i*320}px;top:0;width:320px;height:1440px"/>' for i in range(8))
open('out/banner.html', 'w').write(f'''<html><head><style>
@font-face{{font-family:I9;src:url(data:font/woff2;base64,{font})}} @font-face{{font-family:I7;src:url(data:font/woff2;base64,{font7})}}
body{{margin:0;width:2560px;height:1440px;position:relative;overflow:hidden;background:#06161B}}
.shade{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,22,27,.55) 0%,rgba(6,22,27,.05) 22%,rgba(6,22,27,.05) 78%,rgba(6,22,27,.6) 100%)}}
.sep{{position:absolute;top:0;width:6px;height:1440px;background:#06161B}}
.band{{position:absolute;left:430px;top:470px;width:1700px;height:500px;background:linear-gradient(90deg,rgba(8,32,38,0),rgba(8,32,38,.95) 9%,rgba(8,32,38,.95) 91%,rgba(8,32,38,0));
 border-top:6px solid #F2B230;border-bottom:6px solid #F2B230;border-image:linear-gradient(90deg,transparent,#F2B230 9%,#F2B230 91%,transparent) 1;box-shadow:0 0 80px rgba(0,0,0,.6)}}
.safe{{position:absolute;left:507px;top:508px;width:1546px;height:423px;display:flex;align-items:center;justify-content:center;gap:56px}}
.logo{{width:330px;height:330px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 10px #F2B230,0 0 0 18px #160C0E,0 0 60px rgba(255,178,74,.5);flex:none}}
.name{{font-family:I9;font-size:156px;letter-spacing:3px;white-space:pre;color:#FCF9F4;line-height:1;-webkit-text-stroke:14px #160C0E;paint-order:stroke fill;text-shadow:0 10px 0 #160C0E,0 0 40px rgba(255,178,74,.35)}}
.name b{{color:#F08A3C}}
.tag{{font-family:I7;font-size:56px;color:#FFE7A0;margin-top:22px;letter-spacing:1px}}
.tag span{{color:#FCF9F4}}
</style></head><body>{tiles}{''.join(f'<div class="sep" style="left:{i*320-3}px"></div>' for i in range(1,8))}<div class="shade"></div>
<div class="band"></div><div class="safe"><div class="logo">{logo_svg(330)}</div><div><div class="name">{NAME_A}<b>{NAME_B}</b></div><div class="tag">{TAG_A}<span>{TAG_B}</span></div></div></div></body></html>''')
print('ok')
