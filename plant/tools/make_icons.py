# Draws the Cairo Digital Plant icons (navy tile, white plant roofline, coral star). Run: python3 make_icons.py
import math, os
from PIL import Image, ImageDraw
NAVY=(36,34,105); CORAL=(245,91,65); WHITE=(255,255,255); TINT=(211,222,242)
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","icons")
def star(d,cx,cy,r1,r2,fill,n=8):
    pts=[]
    for i in range(n*2):
        a=-math.pi/2+i*math.pi/n; r=r1 if i%2==0 else r2
        pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    d.polygon(pts,fill=fill)
def draw(size,pad=0.0,round_=True):
    S=size*4; im=Image.new("RGBA",(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
    if round_: d.rounded_rectangle([0,0,S-1,S-1],radius=int(S*0.18),fill=NAVY)
    else: d.rectangle([0,0,S,S],fill=NAVY)
    k=1-2*pad; o=S*pad
    P=lambda x,y:(o+x*S*k,o+y*S*k)
    # saw-tooth factory roof + body
    w=int(S*k*0.045)
    body=[P(.16,.80),P(.16,.50),P(.32,.38),P(.32,.50),P(.48,.38),P(.48,.50),P(.64,.38),P(.64,.80)]
    d.line(body+[body[0]],fill=WHITE,width=w,joint="curve")
    # chimney
    d.line([P(.74,.80),P(.74,.30)],fill=WHITE,width=w)
    d.line([P(.10,.80),P(.90,.80)],fill=WHITE,width=w)
    # windows as data dots (digital)
    for i,x in enumerate((.25,.40,.55)):
        cx,cy=P(x,.65); r=S*k*.035
        d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=TINT if i!=1 else CORAL)
    cx,cy=P(.78,.20); star(d,cx,cy,S*k*.11,S*k*.045,CORAL)
    return im.resize((size,size),Image.LANCZOS)
os.makedirs(OUT,exist_ok=True)
draw(192).save(os.path.join(OUT,"icon-192.png"))
draw(512).save(os.path.join(OUT,"icon-512.png"))
draw(512,pad=0.10,round_=False).save(os.path.join(OUT,"maskable-512.png"))
a=draw(180,round_=False).convert("RGB"); a.save(os.path.join(OUT,"apple-touch-icon.png"))
draw(64).save(os.path.join(OUT,"favicon-64.png"))
print("ok")
