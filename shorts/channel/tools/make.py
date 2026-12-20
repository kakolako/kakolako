# python3 tools/make.py -> out/logo.svg, out/banner.html, out/logo.html (then node tools/shot.mjs renders the PNGs)
import math, os, base64
os.makedirs('out', exist_ok=True)
NAME_A, NAME_B, TAG_A, TAG_B = 'TWIST ', 'TALES', 'True stories. ', 'Wild twists.'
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
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="{size}" height="{size}">
<defs>
 <radialGradient id="bg" cx="0.42" cy="0.38" r="0.75"><stop offset="0" stop-color="#4A2C8C"/><stop offset="0.55" stop-color="#25165A"/><stop offset="1" stop-color="#0E0824"/></radialGradient>
 <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFB24A" stop-opacity="0.75"/><stop offset="1" stop-color="#FFB24A" stop-opacity="0"/></radialGradient>
 <radialGradient id="glass" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#E8F6FF" stop-opacity="0.55"/><stop offset="1" stop-color="#7FB8E8" stop-opacity="0.35"/></radialGradient>
 <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="0.5" stop-color="#F2B230"/><stop offset="1" stop-color="#B87418"/></linearGradient>
 <clipPath id="hc"><path d="{HEAD}"/></clipPath>
 <clipPath id="lc"><circle cx="505" cy="400" r="98"/></clipPath>
</defs>
<rect width="800" height="800" fill="url(#bg)"/>
<circle cx="230" cy="250" r="330" fill="url(#glow)"/>
<g fill="#FFE7A0">{''.join(f'<circle cx="{x}" cy="{y}" r="{r}" opacity="{o}"/>' for x,y,r,o in [(120,560,4,.5),(660,170,5,.7),(700,560,3,.5),(150,180,3,.4),(610,660,4,.4),(90,380,3,.35)])}</g>
<!-- rim light on the lamp side, then the head -->
<path d="{HEAD}" fill="none" stroke="#FFB860" stroke-width="40" transform="translate(-9,-7)" opacity="0.95"/>
<path d="{HEAD}" fill="#FCF9F4"/>
<g clip-path="url(#hc)"><ellipse cx="660" cy="470" rx="190" ry="260" fill="#E2D3DB"/><ellipse cx="400" cy="680" rx="300" ry="90" fill="#E2D3DB"/></g>
<path d="{HEAD}" fill="none" stroke="{INK}" stroke-width="17"/>
<!-- left eye: the smug default -->
<path d="{brow(300, 352, 112, 10, 20, -4)}" fill="{INK}"/>
<path d="{halfeye(302, 372, 64, 30)}" fill="{INK}"/>
<!-- mouth: off-centre smirk -->
{leaf(392, 512, 74, 30, -12)}
<!-- the loupe: magnified eye with a raised, curious brow -->
<path d="M572,474 L690,640" stroke="{INK}" stroke-width="58" stroke-linecap="round"/>
<path d="M572,474 L690,640" stroke="#7A3A1C" stroke-width="38" stroke-linecap="round"/>
<path d="M600,512 L684,630" stroke="#A85A2C" stroke-width="10" stroke-linecap="round" opacity="0.7"/>
<circle cx="505" cy="400" r="98" fill="#FCF9F4"/>
<g clip-path="url(#lc)">
 <rect x="400" y="290" width="220" height="220" fill="#F4ECEE"/>
 <path d="{brow(505, 330, 150, 26, 26, 6)}" fill="{INK}"/>
 <path d="{halfeye(505, 368, 104, 52)}" fill="{INK}"/>
 <circle cx="485" cy="384" r="9" fill="#FFFFFF" opacity="0.85"/>
 <circle cx="505" cy="400" r="98" fill="url(#glass)"/>
 <path d="M440,350 A72,72 0 0 1 492,320" stroke="#FFFFFF" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.8"/>
</g>
<circle cx="505" cy="400" r="104" fill="none" stroke="{INK}" stroke-width="36"/>
<circle cx="505" cy="400" r="104" fill="none" stroke="url(#gold)" stroke-width="20"/>
<circle cx="505" cy="400" r="117" fill="none" stroke="{INK}" stroke-width="6"/>
<circle cx="505" cy="400" r="90" fill="none" stroke="{INK}" stroke-width="6"/>
<!-- a gold question mark: the twist -->
<g transform="translate(655,215) rotate(14)" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="M-34,-30 C-34,-62 -10,-78 12,-78 C40,-78 56,-58 56,-36 C56,-14 40,-4 24,6 C10,15 4,24 4,40" stroke="#160C0E" stroke-width="34"/>
 <path d="M-34,-30 C-34,-62 -10,-78 12,-78 C40,-78 56,-58 56,-36 C56,-14 40,-4 24,6 C10,15 4,24 4,40" stroke="#F2B230" stroke-width="18"/>
 <circle cx="4" cy="80" r="15" fill="#F2B230" stroke="#160C0E" stroke-width="8"/>
</g>
</svg>'''
open('out/logo.svg', 'w').write(logo_svg())
open('out/logo.html', 'w').write(f'<html><body style="margin:0">{logo_svg()}</body></html>')
font = base64.b64encode(open('../heist/film/public/fonts/inter-latin-900-normal.woff2', 'rb').read()).decode()
font7 = base64.b64encode(open('../heist/film/public/fonts/inter-latin-700-normal.woff2', 'rb').read()).decode()
tiles = ''.join(f'<img src="../tiles/t{i}.jpg" style="position:absolute;left:{i*320}px;top:0;width:320px;height:1440px"/>' for i in range(8))
open('out/banner.html', 'w').write(f'''<html><head><style>
@font-face{{font-family:I9;src:url(data:font/woff2;base64,{font})}} @font-face{{font-family:I7;src:url(data:font/woff2;base64,{font7})}}
body{{margin:0;width:2560px;height:1440px;position:relative;overflow:hidden;background:#0E0824}}
.shade{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,8,36,.55) 0%,rgba(14,8,36,.05) 22%,rgba(14,8,36,.05) 78%,rgba(14,8,36,.6) 100%)}}
.sep{{position:absolute;top:0;width:6px;height:1440px;background:#0E0824}}
.band{{position:absolute;left:430px;top:470px;width:1700px;height:500px;background:linear-gradient(90deg,rgba(20,11,48,0),rgba(20,11,48,.95) 9%,rgba(20,11,48,.95) 91%,rgba(20,11,48,0));
 border-top:6px solid #F2B230;border-bottom:6px solid #F2B230;border-image:linear-gradient(90deg,transparent,#F2B230 9%,#F2B230 91%,transparent) 1;box-shadow:0 0 80px rgba(0,0,0,.6)}}
.safe{{position:absolute;left:507px;top:508px;width:1546px;height:423px;display:flex;align-items:center;justify-content:center;gap:56px}}
.logo{{width:330px;height:330px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 10px #F2B230,0 0 0 18px #160C0E,0 0 60px rgba(255,178,74,.5);flex:none}}
.name{{font-family:I9;font-size:156px;letter-spacing:3px;white-space:pre;color:#FCF9F4;line-height:1;-webkit-text-stroke:14px #160C0E;paint-order:stroke fill;text-shadow:0 10px 0 #160C0E,0 0 40px rgba(255,178,74,.35)}}
.name b{{color:#F2B230}}
.tag{{font-family:I7;font-size:56px;color:#FFE7A0;margin-top:22px;letter-spacing:1px}}
.tag span{{color:#FCF9F4}}
</style></head><body>{tiles}{''.join(f'<div class="sep" style="left:{i*320-3}px"></div>' for i in range(1,8))}<div class="shade"></div>
<div class="band"></div><div class="safe"><div class="logo">{logo_svg(330)}</div><div><div class="name">{NAME_A}<b>{NAME_B}</b></div><div class="tag">{TAG_A}<span>{TAG_B}</span></div></div></div></body></html>''')
print('ok')
