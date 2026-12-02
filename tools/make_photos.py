from PIL import Image, ImageDraw, ImageFilter
import numpy as np, math

W, H = 1200, 1500
SS = 2  # supersample

def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))

def base(top, bottom, wash):
    y = np.linspace(0,1,H)[:,None]
    top = np.array(top); bottom = np.array(bottom)
    img = (top[None,None,:]*(1-y[:,:,None]) + bottom[None,None,:]*y[:,:,None])
    img = np.repeat(img, W, axis=1)
    # radial wash
    yy, xx = np.mgrid[0:H,0:W]
    cx, cy = W*0.5, H*0.42
    r = np.sqrt(((xx-cx)/ (W*0.75))**2 + ((yy-cy)/(H*0.7))**2)
    glow = np.clip(1-r, 0, 1)**2
    wash = np.array(wash)
    img = img*(1-0.35*glow[:,:,None]) + wash[None,None,:]*(0.35*glow[:,:,None])
    return img

def bezier(p0,p1,p2,p3,n=400):
    out=[]
    for i in range(n):
        t=i/(n-1)
        x=(1-t)**3*p0[0]+3*(1-t)**2*t*p1[0]+3*(1-t)*t**2*p2[0]+t**3*p3[0]
        y=(1-t)**3*p0[1]+3*(1-t)**2*t*p1[1]+3*(1-t)*t**2*p2[1]+t**3*p3[1]
        out.append((x,y))
    return out

def draw_stem(d, pts, width, color, leaf_len, leaf_w, leaf_gap=26, side=1, leaf_angle=52):
    d.line(pts, fill=color, width=width, joint="curve")
    # leaves
    acc=0
    for i in range(2, len(pts)-2):
        if i % leaf_gap == 0:
            x,y = pts[i]
            x2,y2 = pts[i+1]
            ang = math.atan2(y2-y, x2-x)
            s = side if (i//leaf_gap) % 2 == 0 else -side
            a = ang + math.radians(leaf_angle*s)
            tipx = x + math.cos(a)*leaf_len
            tipy = y + math.sin(a)*leaf_len
            cxp = x + math.cos(a)*leaf_len*0.5 + math.cos(ang+math.pi/2*s)*leaf_w*0.9
            cyp = y + math.sin(a)*leaf_len*0.5 + math.sin(ang+math.pi/2*s)*leaf_w*0.9
            # leaf as filled bezier outline
            p0=(x,y)
            left = bezier(p0,(x+ (cxp-x)*0.5 + math.cos(ang+math.pi/2*s)*leaf_w*0.4, y+(cyp-y)*0.5+math.sin(ang+math.pi/2*s)*leaf_w*0.4),(tipx,tipy),(tipx,tipy), 40)
            right = bezier(p0,(x+ (cxp-x)*0.5 - math.cos(ang+math.pi/2*s)*leaf_w*0.4, y+(cyp-y)*0.5-math.sin(ang+math.pi/2*s)*leaf_w*0.4),(tipx,tipy),(tipx,tipy), 40)
            poly = left + right[::-1]
            d.polygon(poly, outline=color, fill=color[:3]+(58,), width=4)

def frame(d, inset, color, width):
    d.rectangle([inset, inset, W*SS-inset, H*SS-inset], outline=color, width=width)

def make(path, top, bottom, wash, ink, variant=0):
    img = base(top, bottom, wash)
    im = Image.fromarray(img.astype(np.uint8)).resize((W*SS,H*SS), Image.LANCZOS)
    d = ImageDraw.Draw(im, "RGBA")
    ink_rgba = ink + (215,)
    ink_soft = ink + (150,)
    s = SS
    if variant == 0:
        stem = bezier((260*s, 1300*s), (420*s, 980*s), (700*s, 860*s), (980*s, 430*s), 500)
        draw_stem(d, stem, 6*s, ink_rgba, 155*s, 66*s, 30, 1)
        stem2 = bezier((330*s, 1330*s), (300*s, 1050*s), (250*s, 820*s), (330*s, 560*s), 400)
        draw_stem(d, stem2, 3*s, ink_soft, 110*s, 44*s, 26, -1)
    else:
        stem = bezier((940*s, 1320*s), (780*s, 1010*s), (520*s, 880*s), (230*s, 470*s), 500)
        draw_stem(d, stem, 6*s, ink_rgba, 155*s, 66*s, 30, -1)
        stem2 = bezier((880*s, 1350*s), (900*s, 1080*s), (960*s, 830*s), (880*s, 560*s), 400)
        draw_stem(d, stem2, 3*s, ink_soft, 110*s, 44*s, 26, 1)
    d.arc([120*s, 200*s, 1080*s, 1300*s], start=200, end=340, fill=ink+(45,), width=2*s)
    d.ellipse([600*s-6*s, 236*s-6*s, 600*s+6*s, 236*s+6*s], fill=ink+(90,))
    frame(d, 44*s, ink + (70,), 2*s)
    frame(d, 56*s, ink + (36,), 1*s)
    im = im.resize((W,H), Image.LANCZOS)
    # grain
    arr = np.array(im).astype(np.float32)
    noise = np.random.default_rng(3).normal(0, 2.2, (H,W,1))
    arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
    out = Image.fromarray(arr)
    out.save(path, quality=90, optimize=True, progressive=True)
    print("wrote", path, out.size)

make("/home/sandbox/projects/yasmin-youssef-invite/assets/img/photo-1.jpg",
     (236,243,229), (214,228,200), (203,220,188), (54,74,20), 0)
make("/home/sandbox/projects/yasmin-youssef-invite/assets/img/photo-2.jpg",
     (231,240,223), (206,222,190), (196,214,178), (42,55,15), 1)
