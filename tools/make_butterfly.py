"""Generates the jeweled butterfly wing symbol + body (SVG) and prints it.
Run: python3 tools/make_butterfly.py > /tmp/bfly.svg
Left wing drawn in a 500x1000 box, root at the right edge."""
import math

UP = "M492,560 C470,470 400,350 300,250 C220,170 130,110 70,85 C30,70 14,100 18,150 C26,260 50,360 100,440 C150,515 230,570 330,590 C400,602 460,596 492,580 Z"
LO = "M492,600 C430,585 340,590 270,615 C200,640 150,700 150,770 C150,830 200,900 260,935 C300,955 325,935 335,905 C355,850 440,760 492,690 Z"

def cell(cx,cy,rx,ry,rot):
    return (f'<g transform="translate({cx} {cy}) rotate({rot})">'
            f'<path d="M{-rx},0 C{-rx},{-ry*1.15} {rx*.55},{-ry*1.2} {rx},0 C{rx*.55},{ry*1.2} {-rx},{ry*1.15} {-rx},0Z" fill="url(#cellG)" stroke="url(#goldG)" stroke-width="5"/>'
            f'<path d="M{-rx*.78},{-ry*.1} C{-rx*.6},{-ry*.7} {rx*.2},{-ry*.82} {rx*.55},{-ry*.2}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round"/>'
            f'</g>')

def gem(cx,cy,w,h,rot,tw=0):
    cls = ' class="tw tw%d"'%tw if tw else ''
    return (f'<g transform="translate({cx} {cy}) rotate({rot})"{cls}>'
            f'<path d="M{-w-4},0 Q0,{-h-4} {w+4},0 Q0,{h+4} {-w-4},0Z" fill="url(#goldG)"/>'
            f'<path d="M{-w},0 Q0,{-h} {w},0 Q0,{h} {-w},0Z" fill="url(#gemG)"/>'
            f'<path d="M{-w},0 L{w},0 M0,{-h*.72} L{-w*.38},0 L0,{h*.72} L{w*.38},0 Z" fill="none" stroke="#9C7424" stroke-opacity=".38" stroke-width="1.1"/>'
            f'<path d="M{-w*.5},{-h*.18} Q0,{-h*.62} {w*.35},{-h*.1}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-opacity=".9"/>'
            f'</g>')

def round_gem(cx,cy,r,tw=0):
    cls = ' class="tw tw%d"'%tw if tw else ''
    pts=" ".join(f"{cx+math.cos(math.radians(a))*r:.1f},{cy+math.sin(math.radians(a))*r:.1f}" for a in range(0,360,45))
    return (f'<g{cls}><circle cx="{cx}" cy="{cy}" r="{r+3.5}" fill="url(#goldG)"/>'
            f'<polygon points="{pts}" fill="url(#gemG)"/>'
            f'<path d="M{cx-r},{cy} L{cx+r},{cy} M{cx},{cy-r} L{cx},{cy+r} M{cx-r*.7},{cy-r*.7} L{cx+r*.7},{cy+r*.7} M{cx+r*.7},{cy-r*.7} L{cx-r*.7},{cy+r*.7}" stroke="#9C7424" stroke-opacity=".3" stroke-width="1"/>'
            f'<circle cx="{cx-r*.3}" cy="{cy-r*.35}" r="{r*.22}" fill="#fff"/></g>')

def pearl(cx,cy,r):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r+3}" fill="url(#goldG)"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#pearlG)"/>')

up_cells=[(112,190,60,29,40),(190,262,72,33,38),(256,338,78,33,36),(322,418,80,30,30),
          (92,300,50,25,62),(150,380,62,27,52),(214,456,72,27,42),(292,516,74,25,24)]
lo_cells=[(262,652,78,27,8),(208,722,66,27,52),(246,802,60,25,72),(296,870,36,19,82),(390,642,58,22,2)]
big_gems=[(190,262,50,20,38,1),(256,338,54,21,36,2),(322,418,56,20,30,3),(150,380,44,18,52,2),(214,456,50,18,42,1),
          (262,652,52,18,8,3),(208,722,46,18,52,1),(246,802,40,16,72,2),(112,190,40,15,40,3),(92,300,34,13,62,1)]
rim_gems=[(78,118,9,1),(140,160,7,0),(40,230,8,2),(60,330,8,0),(122,438,8,3),(220,530,7,0),(160,610,7,0),(158,760,8,2),(218,880,8,3)]
pearls=[(46,176,15),(128,318,13),(300,252,11),(70,92,0)]

def wing():
    o=[]
    for P in (UP,LO):
        o.append(f'<path d="{P}" fill="url(#wingFill)"/>')
    for c in up_cells: o.append(cell(*c))
    for c in lo_cells: o.append(cell(*c))
    for g in big_gems: o.append(gem(*g))
    for P in (UP,LO):
        o.append(f'<path d="{P}" fill="none" stroke="url(#goldG)" stroke-width="16" stroke-linejoin="round"/>')
        o.append(f'<path d="{P}" fill="none" stroke="#FFFDF6" stroke-width="6.4" stroke-linecap="round" stroke-dasharray="0 11"/>')
        o.append(f'<path d="{P}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" transform="translate(0 -4.5)"/>')
    for g in rim_gems: o.append(round_gem(*g))
    for p in pearls:
        if p[2]: o.append(pearl(*p))
    return "".join(o)

def body_tall():
    o=[]
    # stage is 1000x1400; the story window covers x330-670, y380-1020
    o.append('<path d="M497,326 C486,240 450,150 398,92" fill="none" stroke="url(#goldG)" stroke-width="7" stroke-linecap="round"/>')
    o.append('<path d="M503,326 C514,240 550,150 602,92" fill="none" stroke="url(#goldG)" stroke-width="7" stroke-linecap="round"/>')
    o.append(round_gem(398,84,20,1)); o.append(round_gem(602,84,20,2))
    o.append('<circle cx="482" cy="336" r="11" fill="url(#goldG)"/><circle cx="518" cy="336" r="11" fill="url(#goldG)"/>')
    o.append('<circle cx="500" cy="346" r="17" fill="url(#goldG)"/>')
    o.append('<path d="M500,358 C528,372 530,392 500,404 C470,392 472,372 500,358Z" fill="url(#goldG)" stroke="#9C7424" stroke-opacity=".5"/>')
    o.append(round_gem(500,380,11,3))
    # abdomen below the window
    o.append('<path d="M500,1016 C524,1050 526,1180 500,1330 C474,1180 476,1050 500,1016Z" fill="url(#goldG)" stroke="#9C7424" stroke-opacity=".5" stroke-width="1.5"/>')
    for y in range(1060,1300,30):
        o.append(f'<path d="M{490-(y-1060)*0.02:.1f},{y} Q500,{y+8} {510+(y-1060)*0.02:.1f},{y}" fill="none" stroke="#9C7424" stroke-opacity=".35" stroke-width="2"/>')
    o.append(round_gem(500,1056,10,2))
    return "".join(o)

def body():
    o=[]
    # antennae
    o.append('<path d="M498,522 C492,400 450,230 392,122" fill="none" stroke="url(#goldG)" stroke-width="7" stroke-linecap="round"/>')
    o.append('<path d="M502,522 C508,400 550,230 608,122" fill="none" stroke="url(#goldG)" stroke-width="7" stroke-linecap="round"/>')
    o.append(round_gem(392,112,19,1)); o.append(round_gem(608,112,19,2))
    # head + body
    o.append('<circle cx="480" cy="540" r="11" fill="url(#goldG)"/><circle cx="520" cy="540" r="11" fill="url(#goldG)"/>')
    o.append('<circle cx="500" cy="548" r="16" fill="url(#goldG)"/>')
    o.append('<path d="M500,560 C522,578 526,610 500,660 C474,610 478,578 500,560 Z" fill="url(#goldG)" stroke="#9C7424" stroke-opacity=".5" stroke-width="1.5"/>')
    o.append('<path d="M500,572 L512,588 L500,612 L488,588 Z" fill="url(#gemG)" stroke="#9C7424" stroke-opacity=".5"/>')
    o.append('<path d="M500,660 C506,720 504,800 500,860" fill="none" stroke="url(#goldG)" stroke-width="5" stroke-linecap="round" opacity=".0"/>')
    return "".join(o)

defs='''<linearGradient id="goldG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C9"/><stop offset=".32" stop-color="#E2BB62"/><stop offset=".62" stop-color="#B98B2E"/><stop offset="1" stop-color="#F0D68E"/></linearGradient>
<linearGradient id="wingFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8DE9C"/><stop offset=".5" stop-color="#E3B957"/><stop offset="1" stop-color="#C8973A"/></linearGradient>
<linearGradient id="cellG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFBF0"/><stop offset=".6" stop-color="#F8E8C9"/><stop offset="1" stop-color="#F0D3A6"/></linearGradient>
<linearGradient id="gemG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#EEF1F7"/><stop offset="1" stop-color="#C9D0E2"/></linearGradient>
<radialGradient id="pearlG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FBEEDD"/><stop offset="1" stop-color="#E4C9A8"/></radialGradient>'''

if __name__=="__main__":
    print("<defs>"+defs+'<g id="wingG">'+wing()+'</g></defs>')
    print(body_tall())
