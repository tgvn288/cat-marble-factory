"""Draw the scenery and all sprites on a one-pixel grid. Run with Python and Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageColor, ImageFilter, ImageChops
from math import sin, cos, pi
import random, json
root = Path(__file__).resolve().parents[1]
art = root / 'art'
art.mkdir(exist_ok=True)
rng = random.Random(88001)
rand = rng.randint
pick = rng.choice
ink='#211933'
dark='#352444'
rust='#803a3b'
shine='#fff4ba'

def canvas(w,h,kind=None):
    global img,d
    img=Image.new('RGBA',(w,h),kind)
    d=ImageDraw.Draw(img)
def save(name):
    img.save(art/(name+'.png'),optimize=True)
def box(x,y,w,h,c):
    if w>0 and h>0:
        d.rectangle((x,y,x+w-1,y+h-1),c)
def dot(x,y,c):
    d.point((x,y),c)
def line(c,*pts,w=1):
    d.line(pts,c,w)
def poly(c,*pts):
    d.polygon(pts,c)
def oval(x,y,rx,ry,c):
    d.ellipse((x-rx,y-ry,x+rx,y+ry),c)
def octo(x,y,w,h,q,c):
    a=x+w-1;b=y+h-1
    poly(c,x+q,y,a-q,y,a,y+q,a,b-q,a-q,b,x+q,b,x,b-q,x,y+q)
def interp(a,b,t):
    s=ImageColor.getrgb(a);e=ImageColor.getrgb(b)
    return tuple(round(x+(y-x)*t) for x,y in zip(s,e))
def gradient(x,y,w,h,colors,step=1):
    for off in range(0,h,step):
        v=(len(colors)-1)*off/h
        box(x,y+off,w,min(h-off,step), interp(colors[int(v)],colors[int(v)+1],v%1))

# A sunset over a little industrial harbour. Distant layers use softer hues.
def town():
    canvas(800,450)
    gradient(0,0,800,351,['#6860bd','#c581bf','#ff9e93','#ffce89','#ffefa1'],3)
    for i in range(70):
        x,y=rand(0,799),rand(0,115)
        w=rand(1,3)
        box(x,y,w,1,'#edb4d9')
        if i%9==0:
            box(x+1,y-1,1,3,'#ffefc4')
    for i in range(21):
        x=rand(-40,805);y=rand(6,170)
        col = pick(['#b882c6','#ae76bf','#bb7dc4']) if y<60 else '#e38bb0'
        box(x,y,rand(12,56),1,col)
        box(x+30,y-2,rand(12,44),1,col)
    def cloud(x,y,r,t):
        a,b,c,e=t
        im=Image.new('L',img.size);p=ImageDraw.Draw(im)
        for j in range(16):
            f=(j/15-.5)*2;xx=x+round(f*r*1.8)
            size=max(2,round((.8-.58*abs(f))*r*rand(4,11)*.11))
            yy=y-round(size*(1-abs(f)/2))//2
            p.ellipse((xx-size,yy-size,xx+size,yy+size),fill=255)
        p.rectangle((0,y+1,799,449),0)
        for dy,col in [(0,e),(-3,c),(-5,b),(-7,a)]:
            img.paste(col,(0,dy,800,450+dy),im)
        for k in range(12):
            xx=x+rand(-r*2,r*2)
            Y=y+rand(-1,6)
            box(xx,Y,rand(3,r),pick([1,1,2]),pick((c,e)))
    for x,y,r in [(22,84,70),(178,61,35),(306,87,54),(581,64,32),(766,69,64),(432,102,42)]:
        cloud(x,y,r,['#ffc9b1','#f5a6b3','#dd87b0','#bd79b7'])
    for x,y,r in [(16,139,51),(199,128,47),(395,144,45),(565,139,71),(752,147,64),(812,103,25)]:
        cloud(x,y,r,['#ffe3ae','#ffc2a0','#fea994','#f298a6'])
    for i in range(34):
        x=rand(-14,800);y=rand(119,280)
        box(x,y,rand(16,105),rand(1,3),pick(['#ffcd95','#fff0b7','#ffdf9d']))
    for r,c in [(39,'#ffc697'),(36,'#ffdd9b'),(30,'#fff3ad')]:
        oval(524,162,r,r,c)
    for i in range(17):
        cloud(rand(0,800),rand(192,257),rand(15,55),['#fff3bb','#ffdc99','#ffc58c','#ffb085'])
    for horizon,main,side,light in [(255,'#df8798','#eb9490','#ffb48d'),(293,'#ac678f','#c77991','#ffc79b'),(349,'#774b80','#9a577d','#ffba80'),(398,'#513769','#71426e','#ffa875')]:
        for x in range(-20,810,16):
            y=rand(horizon-56,horizon);w=rand(10,38);h=420-y
            box(x,y,w,h,main);box(x,y,w//3,h,side)
            box(x-1,y-2,w+2,3,main)
            if rand(0,3):
                xx=x+rand(4,9)
                box(xx,y-rand(6,26),4,29,main)
            for xx in range(x+2,x+w,6):
                for yy in range(y+4,y+54,8):
                    if rand(1,4)==1: box(xx,yy,2,4,light)
    # chimneys and stacked pipes at the edge of the play field
    def stack(x,y,w):
        box(x,y,w,422-y,'#492f58')
        for i,col in enumerate(['#965276','#c46a73','#ff9f6f']):
            box(x+2+i*3,y+1,3,410-y,col)
        for k in range(y,354,22):
            box(x-2,k,w+4,4,'#633558');box(x,k,w,1,'#ffad74')
            for j in [5,15]: box(x+2,k+j,4,1,'#914867')
        box(x-3,y-2,w+6,5,'#533453');box(x-1,y-2,w+2,2,'#f3826a')
        for i in range(12):
            xx=x+5+i*i//6;yy=y-8-i*5
            oval(xx,yy,4+i//2,4+i//2,'#ef9da9')
            oval(xx-1,yy-1,3+i//2,3+i//2,'#ffd896')
    stack(7,219,13);stack(781,185,13);stack(519,281,10)
    for x in (0,770,484,80,225,585):
        y=rand(334,379)
        box(x,y,59,140,'#392a58');box(x,y,59,2,'#bb686a')
        for j in range(6):
            for k in range(9):
                a=x+j*10;b=y+6+12*k
                box(a,b,6,8,'#241e3f');box(a+1,b+1,4,6,pick(['#864469','#f59c68','#5d3966','#e47f6b']))
        for xx in range(x,x+60,8): box(xx,y-10,1,10,'#422951')
        box(x,y-10,59,2,'#513053')
    for a,b,dy in [(-100,68,170),(728,865,118),(-41,85,283),(757,897,259),(457,560,240)]:
        for shift in (0,6):
            pts=[]
            for x in range(a,b,2):
                y=int(dy+shift+sin((x-a)/(b-a)*pi)*(17+shift))
                pts+=[x,y]
                if x%16==1 and not shift:
                    box(x-1,y,3,3,'#633657');box(x-1,y+3,3,3,'#ffe686')
            line('#462e53',*pts)
    # The factory floor is just visible below the machine.
    box(0,414,800,36,'#241b39')
    for x in range(-6,800,40):
        box(x,415,38,10,'#563856');box(x,415,38,2,'#a55a68');box(x+3,419,32,3,'#33243f')
    for x in range(-13,800,56):
        box(x,428,54,17,'#382846');box(x,428,54,2,'#60405a')
        box(x+4,434,45,6,'#251d37');box(x+4,440,45,1,'#553451')
        for off in [2,8,14]:box(x+off,435,3,4,'#64405b')
        for off in [4,42,45]:box(x+off,431,2,1,'#93606b')
    save('town')
town()

# Hand lettering for the enamel sign over the cabinet.
def logo():
    canvas(312,86)
    def write_head(ox,oy,ch):
        def rect(x,y,w,h):box(ox+x,oy+y,w,h,'white')
        def stroke(*pts):
            coords=[(ox+x,oy+y) for x,y in zip(pts[::2],pts[1::2])]
            for a,b in zip(coords,coords[1:]):
                n=max(abs(b[0]-a[0]),abs(b[1]-a[1]))
                for k in range(n+1):
                    x=round(a[0]+(b[0]-a[0])*k/n)
                    y=round(a[1]+(b[1]-a[1])*k/n)
                    box(x-2,y-2,5,5,'white')
        if ch=='猫':
            stroke(3,5,9,11,10,17,10,31,8,37,4,37)
            stroke(11,4,6,11,3,13)
            stroke(9,17,5,23,2,25)
            rect(14,7,27,5)
            rect(18,2,5,13);rect(32,2,5,13)
            rect(15,17,25,4);rect(15,17,5,23)
            rect(25,17,5,20);rect(35,17,5,23)
            rect(17,26,20,4);rect(17,35,21,4)
        if ch=='弹':
            rect(2,3,11,5);rect(9,4,5,12)
            rect(2,12,12,4);rect(2,14,5,11)
            rect(2,21,12,4);rect(9,23,5,14)
            rect(4,35,8,5)
            stroke(20,4,23,8);stroke(36,4,32,9)
            for y in [10,17,24,31]:rect(16 if y!=31 else 15,y,24 if y!=31 else 26,4)
            for x in [16,35]:rect(x,11,5,15)
            rect(26,10,4,31)
        if ch=='珠':
            rect(1,5,13,5);rect(5,7,5,24);rect(1,17,13,4)
            stroke(3,33,12,30)
            rect(25,2,5,38)
            stroke(19,6,18,11,16,14)
            rect(17,9,22,5);rect(15,18,26,4)
            stroke(26,22,22,29,16,35)
            stroke(29,22,34,30,39,35)
        if ch=='厂':
            rect(7,5,33,6)
            stroke(9,10,9,25,7,32,3,38)
            rect(7,9,6,17)
            # small bright paw print underneath the cantilever
            for x,y,r in [(20,26,2),(25,21,2),(31,21,2),(36,26,2),(28,31,5),(24,34,3),(32,34,3)]:
                oval(x+ox,y+oy,r,r,'white')
    for i,ch in enumerate('猫猫弹珠厂'):
        write_head(11+i*45,16 if i%2==0 else 13,ch)
    mask=img.split()[-1]
    canvas(248,76)
    mask=mask.crop((0,0,248,76))
    def layer(m,offset,color):
        img.paste(color,(0,offset,248,76+offset),m)
    outside=mask.filter(ImageFilter.MaxFilter(15))
    for y in (7,5,2,0):layer(outside,y,ink)
    layer(mask.filter(ImageFilter.MaxFilter(11)),4,'#6b3042')
    layer(mask.filter(ImageFilter.MaxFilter(9)),2,'#472237')
    layer(mask,4,'#ac4339');layer(mask,2,'#ec6b34')
    for x,y,w,h,clrs in [(0,6,100,60,['#fffce0','#fffbda','#ffe8ae','#ffd98b']), (100,6,148,60,['#fff6be','#ffe882','#ffc846','#f78b31'])]:
        tmp=Image.new('RGBA',img.size);p=ImageDraw.Draw(tmp)
        for v in range(h):
            f=v/h*(len(clrs)-1)
            p.line((x,v+y,x+w-1,v+y),interp(clrs[int(f)],clrs[int(f)+1],f%1))
        img.alpha_composite(Image.composite(tmp,Image.new('RGBA',img.size),mask))
    bright=ImageChops.subtract(mask,ImageChops.offset(mask,0,2))
    layer(bright,0,'#fff8cd')
    save('logo')
logo()

# Cat mechanics. Each pose is constructed from pixels, including the moving ears,
# stripy tail, paws, the little scarf, and a lamp on the hard hat.
def cat(xx,yy,coat=0,pose=0,hat=False,blink=False):
    base,mid,shade,patch,cheek=[
        ('#ffa348','#ed723a','#99413a','#fff2ca','#ff996c'),
        ('#b4dbea','#80adc6','#4b6790','#fff7dd','#ffac97'),
        ('#5e5279','#443654','#302746','#fff1d1','#f78483'),
        ('#ffefe1','#f0c7bd','#c27d82','#fffae7','#f58b86'),
        ('#e6aa75','#ba7050','#824044','#ffeabd','#fa957d'),
        ('#f6c968','#f3a349','#c15a3c','#fff7ca','#ff9879')
    ][coat]
    scarf=['#ea3d43','#2f9cc4','#b271ef','#f0659f','#309d85','#e44550'][coat]
    def b(x,y,w,h,c):box(x+xx,y+yy,w,h,c)
    def p(c,*pts):poly(c,*[n+(xx if i%2==0 else yy) for i,n in enumerate(pts)])
    def o(x,y,w,h,r,c):octo(xx+x,yy+y,w,h,r,c)
    # a raised tail
    off=pose%3
    o(0,23+off,9,13,3,ink);o(2,25+off,5,9,2,mid);b(3,25+off,3,3,base)
    b(2,29+off,5,2,shade);o(4,30,12,9,2,ink);b(5,32,8,5,mid)
    # body
    o(9,24,26,17,5,ink);o(11,25,22,14,4,mid);o(15,27,14,12,3,patch)
    # scarf
    p(ink,10,25,31,25,31,31,14,33,4,32,6,29,3,26)
    p(scarf,6,27,28,27,28,30,14,31,7,31,8,29)
    b(8,28,6,1,'#ff9870')
    # silhouette
    p(ink,5,18,6,3,8,1,11,1,17,7,25,7,32,1,35,1,37,3,38,18)
    o(5,8,34,22,7,ink)
    p(base,8,17,8,4,10,4,17,11,26,11,33,4,35,4,36,18)
    p('#e86c5b',10,7,14,11,10,15)
    p('#e86c5b',33,7,30,11,34,15)
    o(7,9,30,19,6,base)
    o(7,15,30,13,5,mid);b(8,14,28,7,base)
    for x,h in ((16,3),(20,5),(24,3)):
        b(x,9,3,h,shade if coat==2 else mid)
    b(13,10,2,2,patch)
    # muzzle
    o(11,21,21,7,3,patch);b(14,19,16,6,patch)
    b(20,17,4,3,patch);b(21,16,2,1,patch)
    if coat==4:
        o(11,11,8,9,2,shade);b(13,13,6,9,shade);b(30,10,2,2,patch)
    for x in [13,27]:
        b(x-2 if x==13 else x+1,20,4,2,cheek)
        if blink:
            b(x-1,18,6,2,ink);b(x,17,4,1,ink)
        else:
            b(x,15,4,5,ink);b(x+1,14,2,7,ink);b(x+1,15,2,2,'white')
            b(x+2,19,1,1,'#8c4c55')
    b(20,19,4,2,shade);b(21,21,2,2,ink);b(18,23,3,1,ink);b(23,23,3,1,ink)
    b(17,22,1,1,ink);b(26,22,1,1,ink)
    b(21,23,2,3,'#b44251');b(21,25,2,1,'#ff8792')
    for x in (4,35):
        b(x,21,5,1,ink);b(x+1,24,3,1,ink)
    if hat:
        o(8,1,27,11,5,ink);o(10,3,23,8,4,'#fba332')
        b(12,5,20,4,'#ffd253');b(14,4,15,1,'#fff3a1')
        o(6,7,32,6,2,ink);b(8,9,28,2,'#ffb02d');b(9,9,20,1,'#ffe969')
        o(17,0,10,11,2,ink);b(19,2,6,7,'#ffc233');b(20,2,2,6,'#fff4a1')
        b(21,5,2,1,'#b46136')
    for x in (9,25):
        y=32
        if x==25 and pose==2:y=28
        o(x,y,10,9,3,ink);o(x+2,y+2,6,5,1,patch)
        b(x+3,y+6,1,1,shade);b(x+6,y+6,1,1,shade)
        if x==25 and pose==2:b(x+4,y+4,3,2,cheek)
def sprite_cats():
    canvas(6*44,2*4*44)
    for i in range(6):
        for h in range(2):
            for p in range(4):cat(i*44,44*(h*4+p)+1,i,p,h,p==3)
    save('cats')
sprite_cats()

# Hand-finished castings, ribs, screws and fittings for the pinball cabinet.
def screw(x,y):
    box(x-2,y-2,5,5,'#49304b')
    box(x-1,y-2,3,5,'#694254')
    box(x-2,y-1,5,3,'#805661')
    box(x-1,y-1,3,3,'#d59572')
    box(x-1,y-1,2,1,'#ffd68e')
    line('#4d2c40',x-1,y+1,x+1,y-1)
def gear(x,y,r,c0,c1,c2,n=12,phase=0):
    for i in range(n):
        a=[phase+(i+f)*2*pi/n for f in [-.35,-.19,.19,.35]]
        ra=[.74,1,1,.74]
        poly(c1,*[u for j,k in enumerate(a) for u in [x+round(ra[j]*r*cos(k)),y+round(ra[j]*r*sin(k))]])
    oval(x,y,int(r*.8),int(r*.8),c1)
    oval(x,y,int(r*.6),int(r*.6),c2)
    oval(x,y,int(r*.54),int(r*.54),c0)
    for i in range(n//2):
        a=phase+2*pi*i/(n//2);xx=x+round(r*.64*cos(a));yy=y+round(r*.64*sin(a))
        line(c1,x,y,xx,yy,w=max(1,r//6))
    oval(x,y,r//4+1,r//4+1,c1);oval(x,y,r//5,r//5,c2);oval(x,y,r//9,r//9,c0)
def cabinet():
    canvas(502,367)
    # edge profile
    for i,col,q in [(0,ink,10),(2,'#633044',9),(3,'#f19550',8),(5,'#ffc55a',6),(7,'#8f403a',6),(9,'#442034',5),(10,'#ffae55',5),(11,'#d1693f',5),(13,'#743044',4),(14,ink,3)]:
        octo(i,i,502-2*i,367-2*i,q,col)
    # sunlight on the top and on the left
    box(11,2,480,2,'#fff1ac');box(13,4,476,1,'#ffdb7b')
    box(20,8,462,1,'#ac5040');box(18,10,466,1,'#ffcf79')
    box(2,11,2,339,'#ffe68e');box(2,110,2,44,'#ffb655')
    box(496,11,4,339,'#883340');box(494,11,2,339,'#e56639')
    box(12,360,478,4,'#a4463c');box(12,363,478,1,'#773346')
    box(22,357,458,2,'#ffd46f')
    box(16,352,470,3,'#b55738');box(19,354,464,1,'#e98c47')
    # brass corner brackets with enamel inset
    for side in [0,1]:
        x=side*485
        for yy in [41,274]:
            h=56 if yy==274 else 45
            octo(x,yy,17,h,3,ink)
            octo(x+2,yy+1,13,h-3,2,'#994347')
            box(x+2,yy+3,13,h-7,'#ffa148')
            box(x+3,yy+3,3,h-7,'#ffdc76');box(x+12,yy+3,3,h-7,'#c65439')
            for y in range(yy+7,yy+h-6,7):
                poly('#713442',x+4,y+3,x+12,y-1,x+12,y+2,x+4,y+6)
            box(x+1,yy+3,14,2,'#ffe285');box(x+2,yy+h-5,13,2,'#c9563e')
        for yy in [102,190]:
            octo(x+2,yy,13,76,3,'#74374a');octo(x+3,yy+2,11,72,2,'#fdb455')
            octo(x+4,yy+3,9,69,2,'#392338');box(x+7,yy+7,3,61,'#63314a')
            for j in range(9):
                y=yy+j*7+7
                box(x+6,y,5,4,'#914350');box(x+7,y,3,3,'#b65144')
        for yy in [91,184,335]:screw(x+8,yy)
        for isbottom in [0,1]:
            ox=0 if not side else 474;oy=0 if not isbottom else 345
            octo(ox,oy,28,22,6,ink);octo(ox+2,oy+2,24,18,5,'#844044')
            octo(ox+2,oy+2,23,15,4,'#eb7844');octo(ox+3,oy+2,20,12,3,'#ffb74e')
            box(ox+6,oy+2,16,2,'#fff0a3')
            for dx in [10,18]:screw(ox+dx,oy+10)
    for x in [29,385]:
        # hazard stripe plates
        for y in [2,353]:
            octo(x,y,88,11,3,ink)
            for i in range(6):
                xx=x+4+i*14
                poly('#ef9741',xx,y+8,xx+5,y+2,xx+12,y+2,xx+7,y+8)
                line('#ffd46f',xx+3,y+4,xx+8,y+4)
                line('#ffb84f',xx+4,y+3,xx+10,y+3)
    for x in [123,379,190,312]:
        screw(x,7);screw(x,358)
    # shallow vents
    for x in [134,322]:
        for j in range(9):
            xx=x+5*j
            box(xx,5,3,5,'#ffcf69');box(xx,4,3,5,'#763747');box(xx+1,4,1,4,ink)
    # Open the playfield.
    box(17,14,468,337,(0,0,0,0))
    # conveyor
    box(17,340,468,11,ink);box(17,342,468,7,'#584057')
    for x in range(18,484,13):
        box(x,342,11,7,'#926057');box(x,342,11,2,'#de925f');box(x+2,345,7,2,'#64445a')
    save('frame')
cabinet()

def panels():
    # A compact, painted blue steel case around the control desk.
    canvas(250,282)
    for i,c in enumerate([ink,ink,'#786482','#ecc191','#a37472','#523852',ink]):
        octo(i,i,250-2*i,282-2*i,max(1,8-i),c)
    box(7,7,236,268,'#312542')
    for y in [3,277]:
        box(14,y,222,2,'#866073')
        box(14,y,222,1,'#ba8d83')
    box(1,14,2,254,'#593b54');box(3,14,1,252,'#ffd193')
    box(246,14,2,254,'#58364d');box(245,14,1,252,'#ad746e')
    for x in [6,243]:
        for y in [6,276,36,246]:
            screw(x,y)
    for x in [19,174]:
        for k in range(9):
            box(x+k*7,276,4,3,'#563751')
            box(x+k*7,276,4,1,ink)
    save('panel')
panels()

decks = [
    ['#151730','#1d203e','#242b4b','#2c3457','#323c5d','#535376','#de7743','#ffcb6a'],
    ['#101d2d','#162e3b','#1b3843','#1f434b','#245153','#346265','#3bc692','#d5f591'],
    ['#0e1b36','#162a4d','#18365d','#1d416a','#23547b','#2c6589','#35cdda','#9cfbed'],
    ['#1c1338','#251a49','#2d2059','#3b2565','#492973','#643781','#ea57a1','#ffadbc'],
    ['#111630','#1b2242','#232e54','#2a385e','#354670','#45577e','#92c0ea','#dee5ff'],
    ['#241533','#361838','#45203d','#59253f','#692a46','#8c3954','#ff854a','#ffef94']
]
def deck(stage):
    rng.seed(385+stage)
    c0,c1,c2,c3,c4,c5,bright,light=decks[stage]
    canvas(468,337,c1)
    gradient(0,0,468,334,[c0,c1,c2,c1,c0],4)
    for y in range(0,338,48):
        for x in range(-48 if y%96==0 else 0,468,96):
            box(x,y,94,1,interp(c1,c0,.37));box(x,y+1,94,1,interp(c1,c3,.23))
            box(x,y+2,1,47,interp(c1,c0,.23));box(x+1,y+2,1,47,interp(c1,c3,.17))
            for dx in (5,90):
                box(x+dx,y+5,2,2,c0);box(x+dx,y+7,2,1,c3)
    for v in range(22,320):
        inset=int(abs(v-160)*.55)
        if v%2==0:
            for u in range(28+inset,445-inset,4):
                if rng.random()<.13:dot(u,v,c3)
    # Pipes running down the cabinet
    for right in [0,1]:
        for row in range(3):
            x=4+row*8
            if right:x=467-x
            y=25+row*11
            dx=78+row*22
            xx=x-dx if right else x+dx
            path=(xx,0,xx,y-6,xx+(6 if right else -6),y,x+(11 if right else -11),y,x,y+11,x,245-row*14,x+(-10 if right else 10),255-row*14)
            for w,col in [(8,c0),(6,c3),(3,c4),(1,c5)]:
                line(col,*path,w=w)
        for y in range(50,260,60):
            bx=441 if right else 0
            box(bx,y,27,7,c0);box(bx,y+1,27,4,c4);box(bx+1,y+1,24,1,c5)
            box(bx+2,y+2,2,2,c1);box(bx+23,y+2,2,2,c1)
    # backlit dotted tracks
    for x in (36,430):
        for y in range(68,226,6):
            box(x,y,1,2,c4)
    # The workshop emblem is stamped into the backplate
    for r,t in [(71,c1),(70,c3),(69,c2),(64,c1),(62,c3),(61,c2)]:
        oval(234,161,r,r,t)
    for i in range(24):
        a=i*pi/12
        x=round(234+66*cos(a));y=round(161+66*sin(a))
        box(x-1,y-1,2,2,c4)
    for x,y,r in [(234,167,19),(218,176,12),(250,176,12),(222,136,8),(246,136,8),(205,151,7),(263,151,7)]:
        oval(x,y,r,r,c3)
    if stage==0:
        for x,y,r,n in [(28,269,57,15),(92,295,29,9),(451,285,68,20),(378,265,23,9),(-1,113,49,14),(443,112,36,12),(397,87,20,9),(48,89,15,8)]:
            gear(x,y,r,c0,c3,c4,n,rand(1,10)*.1)
    elif stage==1:
        for s in [0,1]:
            dx=1-2*s
            for i in range(8):
                x=rand(0,142-i*12);x=468-x if s else x
                y=rand(206,329) if i%2 else rand(29,141)
                for j in range(5):
                    a=x+dx*j*3;b=y-j*10
                    line(c4,a,b,a+dx*3,b-10,w=2)
                    for h in [1,-1]:
                        poly(pick([c3,c4,c5]),a,b,a+7*h,b-10,a+17*h,b-12,a+13*h,b-3,a,b)
                    if j==4:
                        for xo,yo in [(4,0),(-4,0),(0,-4),(0,4)]:oval(a+xo,b+yo,3,3,c5)
                        oval(a,b,2,2,bright)
    elif stage==2:
        for i in range(68):
            x=rand(2,466);y=rand(35,311)
            if 94<x<374 and 83<y<226:continue
            r=rand(1,5)
            oval(x,y,r,r,c4);oval(x,y,r-1,r-1,c2);dot(x-r//2,y-r//2,c5)
        for i in range(91):
            x=rand(0,468);y=rand(293,334)
            line(c4,x,y,x+7,y-10,x+3,y-20,x+rand(-9,9),y-rand(22,49),w=3)
        for x,y in [(40,100),(65,86),(392,239),(418,220)]:
            oval(x,y,10,5,c4);poly(c4,x+7,y,x+14,y-5,x+14,y+5);dot(x-7,y,c0)
    elif stage==3:
        for x in range(0,470,14):
            y=rand(183,300)
            if not (100<x<360):y-=rand(56,112)
            box(x,y,16,320-y,c0);box(x,y,14,2,c4)
            box(x+4,y-rand(2,17),2,28,c0)
            for yy in range(y+5,304,6):
                for xx in (x+2,x+6,x+10):
                    if rng.random()<.45:box(xx,yy,2,3,pick([c3,c3,c4,c5]))
        for i in range(9):
            y=248+round(1.55**(i+2))
            line(c4,0,y,468,y)
        for i in range(-15,16):line(c4,234+i*18,249,234+i*39,314)
    elif stage==4:
        for i in range(86):
            x=rand(2,462);y=rand(18,310)
            dot(x,y,c5)
            if i%13==0:box(x-1,y,3,1,c5);box(x,y-1,1,3,c5)
        for x,y,r in [(12,267,66),(448,111,44),(401,294,32),(65,65,21),(303,121,15)]:
            oval(x,y,r,r,c4);oval(x+3,y+3,r-3,r-3,c3)
            for j in range(10):
                xx=x+rand(-r*2//3,r*2//3);yy=y+rand(-r//2,r//2)
                oval(xx,yy,rand(1,r//6),r//8,c2)
        for x in range(-40,478,39):
            poly(c1,x,308,x+21,rand(240,293),x+63,305)
    else:
        for x in range(-60,489,15):
            yy=rand(182,303)
            if 69<x<378:yy+=60
            poly(c4,x,310,x-3,yy+31,x+7,yy,x+21,yy+29,x+30,315)
            poly(c3,x+7,yy,x+21,yy+29,x+30,315,x+8,315)
            line(c5,x-3,yy+31,x+7,yy,x+8,yy+60)
        for x in [41,425]:
            for y in [85,194]:
                for q,col in [(23,c4),(20,c2),(13,c4),(9,c3),(6,c5)]:
                    poly(col,x,y-q,x+q,y,x,y+q,x-q,y)
    for y in (77,174):
        box(0,y,468,3,c0);box(0,y,468,1,c3)
        for x in range(0,466,9):
            box(x,y+1,3,1,c4)
    # Ribbed steel frame along the sides
    for x in [0,460]:
        box(x,0,8,312,c0)
        box(x+1,0,5,312,c3);box(x+2,0,2,312,c5)
        for y in range(33,330,35):
            box(x,y,8,7,c0);box(x+1,y+1,6,4,c4);box(x+1,y+1,6,1,c5)
    # brass trolley track
    box(0,0,468,15,'#161328')
    for x in range(0,468,9):
        box(x,0,4,12,'#97634f');box(x,0,4,7,'#624357');box(x,3,3,5,'#47314c')
    for y,c in [(1,'#eeaf72'),(2,'#9b676b'),(9,'#dca974'),(10,'#966369'),(11,'#5b495f')]:box(0,y,468,1,c)
    for x in [6,451]:
        octo(x,4,11,16,2,ink);box(x+2,6,7,11,'#b77262');box(x+3,6,4,11,'#ffc761');box(x+4,7,2,4,shine)
    save('deck'+str(stage))
for i in range(6):deck(i)

# A panorama at each stop on the factory railway.
def panoramas():
    canvas(250,76*6)
    for i in range(6):
        y=i*76
        a,b,c,far,near,edge,lit=[
            ('#82406a','#f18462','#ffda75','#cc5a4a','#893948','#532647','#ffec94'),
            ('#1f7382','#6cc6a2','#ffe278','#4f9b6d','#217369','#203f50','#e6ff8c'),
            ('#2752a0','#28add0','#f9c686','#297ba1','#23547c','#152c5e','#fff58b'),
            ('#402374','#a13381','#f97283','#722675','#48216a','#281342','#ff9e70'),
            ('#27204b','#385b97','#91bbd6','#4e5895','#383e75','#282346','#ecf7ff'),
            ('#511648','#ad2550','#f59643','#992c46','#642344','#311735','#ffdc76')
        ][i]
        gradient(0,y,250,76,[a,b,c],2)
        for k in range(65):
            x=rand(10,249);yy=y+rand(1,58)
            if i<3:box(x,yy,rand(1,19),pick([1,1,2]),interp(b,c,.4))
            else:dot(x,yy,lit)
        oval(188,y+27,17,17,lit)
        if i==4:oval(198,y+23,15,15,a)
        for slope,col in [(34,far),(48,near),(60,edge)]:
            for x in range(0,250,8):
                yy=y+slope-rand(0,12)
                if i in [0,3]:
                    box(x,yy,12,y+76-yy,col)
                    box(x+6,yy-rand(2,9),3,10,col)
                    if rand(0,2)==1:box(x+2,yy+3,3,2,lit)
                elif i==1:
                    oval(x,yy,rand(5,10),7,col);box(x,yy,8,y+76-yy,col)
                elif i==2:
                    box(x,yy+10,10,y+66-yy,col)
                    box(x-2,yy+8,12,2,col)
                    if rand(0,2)==0:box(x,yy+11,5,1,lit)
                else:
                    poly(col,x-12,y+75,x+4,yy-6,x+19,y+75)
        if i==0:
            for x in [163,219,234]:
                yy=y+rand(13,27)
                box(x,yy,7,y+62-yy,near);box(x+2,yy,4,y+62-yy,edge)
                box(x-1,yy,9,3,edge);box(x+1,yy,5,1,lit)
                for j in range(4):oval(x+2-j*3,yy-3-j*3,2+j,2,interp(lit,b,.4))
        if i==1:
            for x in [160,212,241]:
                box(x,y+14,2,38,edge)
                for k in range(3):oval(x-1,y+36-10*k,7-k,6,near)
                for k in range(4):oval(x+round(4*cos(pi*k/2)),y+13+round(4*sin(pi*k/2)),3,3,'#ff976f')
                oval(x,y+13,2,2,lit)
        if i==2:
            for x in [160,217]:
                box(x,y+19,2,35,edge);line(lit,x-1,y+17,x-1,y+42)
                poly(lit,x+3,y+21,x+17,y+40,x+3,y+40)
                poly(edge,x-9,y+42,x+21,y+42,x+14,y+48,x-3,y+48)
        if i==3:
            for x in [160,204,223]:
                yy=y+rand(7,20)
                box(x,yy,9,34,edge);box(x-1,yy,1,32,'#59ebd1');box(x,yy,9,2,'#ec4dac')
                for j in range(5):box(x+4,yy+4+5*j,3,2,lit)
        if i==4:
            line(lit,164,y+15,179,y+9);line(lit,218,y+23,238,y+12)
        if i==5:
            for x in [167,215,236]:
                poly(b,x-7,y+52,x,y+14,x+12,y+56)
                line(c,x-7,y+52,x,y+14,x+2,y+27,w=2)
        # make a quiet place for the name and numbers
        for x in range(154):
            for v in range(y,y+76):
                k=.75 if x<80 else .75*(154-x)/74
                old=img.getpixel((x,v))
                rgb=ImageColor.getrgb(edge)
                dot(x,v,tuple(round(p*(1-k)+q*k) for p,q in zip(old[:3],rgb)))
    save('stops')
panoramas()

icons=[]
def icon(name):
    def decorator(fn):
        canvas(26,26);fn()
        icons.append((name,img.copy()))
        return fn
    return decorator
def seal(c1,c2,c3,c4):
    oval(12,13,11,11,ink);oval(12,13,9,10,c1)
    oval(12,11,9,9,c2);oval(12,11,7,7,c3);oval(12,11,5,5,c2)
    box(8,4,6,2,c4);box(6,6,2,2,c4);box(4,9,2,3,c4)
    box(18,14,2,2,c4);box(15,17,3,1,c4)
    for x in (7,11,15):box(x,21,1,2,c3)
def five(x,y,s,c):
    poly(c,x,y-2*s,x+s,y-s,x+2*s,y-s,x+s,y,x+s,y+2*s,x,y+s,x-s,y+2*s,x-s,y,x-2*s,y-s,x-s,y-s)
def sparkle(x,y,c):
    box(x-2,y,5,1,c);box(x,y-2,1,5,c);dot(x-1,y-1,c)
def ball(x,y,r,pal):
    a,b,c,e=pal
    oval(x,y,r,r,ink)
    oval(x,y,r-1,r-1,a)
    oval(x-1,y-1,r-2,r-2,b)
    oval(x-1,y-2,r-3,r-4,c)
    box(x-r//2,y-r//2,3,2,e);box(x-r//2-1,y-r//2+1,2,2,e)
    box(x+r//3,y+r//2,2,1,c)
blue=['#354399','#207dce','#5feaff','#f9ffea']
gold=['#a04931','#f58925','#ffe553','#fffdd7']
pink=['#812c65','#e54069','#ff8998','#fffaf3']
green=['#24666a','#20ad8d','#68ed98','#fdffc5']
purple=['#64358b','#964bd2','#d88aff','#fff4ff']
@icon('coin')
def _():
    seal('#b45722','#ffcb21','#e8821b','#fffaa8')
    box(10,7,6,2,'#fff780');box(10,8,5,7,'#c56318')
    box(11,8,3,6,'#ffac1a');box(10,8,1,6,'#ffec56');dot(13,8,shine)
@icon('fish')
def _():
    poly(ink,1,9,6,5,12,4,18,7,19,9,24,6,25,6,25,20,23,20,19,17,14,21,7,21,1,16)
    poly('#236aa8',3,10,7,7,12,6,18,10,19,11,23,9,23,17,19,15,13,19,8,19,3,15)
    poly('#3dd9eb',3,10,7,7,12,6,18,10,18,14,13,17,8,17,3,14)
    box(6,9,9,5,'#84fff0');box(5,9,5,2,'#e7fffe');box(6,11,3,3,ink)
    for x in [11,14]:box(x,11,1,4,'#268eba')
    box(20,12,3,2,'#79fff6');box(8,17,5,1,'#8ef7ed')
@icon('power')
def _():
    poly(ink,11,1,23,1,16,10,23,10,7,25,9,16,2,16)
    poly('#ed7432',12,3,19,3,13,12,19,12,10,21,12,14,5,14)
    poly('#ffda39',12,3,19,3,12,12,17,12,11,18,12,13,6,13)
    line('#fff8a5',13,4,8,11,w=2)
@icon('value')
def _():
    ball(10,15,10,blue)
    sparkle(7,10,'#f7ffff')
    box(14,6,9,2,ink);poly(ink,11,9,18,1,25,9,23,13,21,13,21,18,15,18,15,13,11,13)
    poly('#1ea268',13,9,18,3,23,9,23,11,20,11,20,16,16,16,16,11,13,11)
    poly('#9cf757',13,9,18,4,23,9,19,9,19,14,17,14,17,9)
    box(17,7,2,2,shine)
@icon('speed')
def _():
    for y,w in [(8,10),(12,7),(16,9),(19,14)]:box(1,y,w,2,'#ff8b43')
    ball(16,12,9,gold);sparkle(14,9,'#ffffff')
    line('#ffe674',2,9,10,9);line('#fff387',4,16,9,16)
@icon('burst')
def _():
    ball(12,8,7,purple);ball(6,17,6,green);ball(18,17,6,blue)
    sparkle(4,7,shine)
@icon('split')
def _():
    for x in (2,20):
        box(x,4,5,18,ink);box(x+1,5,3,16,'#f87d59');box(x+2,7,1,12,'#ffe271')
    box(5,6,17,14,ink);box(6,7,14,12,'#1f987f');box(7,8,12,10,'#41ce83')
    box(11,9,4,9,'#115458');box(8,12,10,4,'#115458');box(12,9,2,8,shine);box(9,12,8,2,shine)
    for x in (1,19):
        for y in (3,19):box(x,y,7,5,ink);box(x+1,y+1,5,3,'#ffa043');box(x+1,y+1,5,1,'#ffef88')
@icon('gold')
def _():
    ball(12,14,10,gold)
    five(12,13,3,'#df7025');five(12,13,2,shine)
    sparkle(5,6,'white');sparkle(21,9,shine);sparkle(17,2,'#ffdc69')
@icon('lab')
def _():
    octo(7,2,12,6,1,ink);box(9,6,8,9,ink)
    poly(ink,9,8,16,8,23,19,23,22,21,24,4,24,2,22,2,19)
    poly('#befaf3',11,7,14,7,21,19,21,21,20,22,5,22,4,21,4,19)
    box(11,6,4,6,'#cbf8ff');box(9,4,8,2,'#65b4ee')
    poly('#994dee',9,14,16,14,20,19,20,21,5,21,5,19)
    line('#ff8fff',9,15,17,15,w=2);box(10,18,2,2,'#fbc2ff');box(14,16,2,2,'#ffffff')
@icon('wrench')
def _():
    for v,col in [(8,ink),(5,'#6890b6'),(2,'#bddff0')]:line(col,5,20,17,8,w=v)
    oval(17,8,7,7,ink);oval(17,8,5,5,'#93b8df')
    poly(ink,18,1,19,0,25,4,19,10,15,7)
    poly((0,0,0,0),20,0,26,0,26,5,19,8,17,7)
    oval(5,20,4,4,ink);oval(5,20,3,3,'#ffab3e');box(4,19,2,2,ink)
    box(13,6,2,4,shine)
@icon('cup')
def _():
    octo(1,4,24,11,2,ink);octo(3,6,20,7,2,'#f39b36');box(5,7,16,4,ink)
    box(9,14,8,9,ink);box(11,14,4,8,'#e67e2f')
    octo(6,1,14,16,3,ink);octo(8,3,10,12,3,'#ffb122');box(8,3,10,4,'#ffdf42')
    box(6,2,14,4,ink);box(7,3,12,2,'#ffe64a');box(9,4,2,8,shine)
    box(15,6,2,6,'#ef8323');box(5,20,16,5,ink);box(7,21,12,2,'#f49a31')
    sparkle(16,7,'#fff9df')
@icon('gear')
def _():
    gear(12,12,12,ink,ink,ink,8)
    gear(12,12,10,'#412f4a','#9b90b4','#625e89',8)
    line('#ffddbe',5,11,8,8,11,7,w=2);oval(12,12,4,4,'#e6d7c4');oval(12,12,3,3,ink)
@icon('sound')
def _():
    poly(ink,1,8,6,8,14,2,14,23,6,17,1,17)
    poly('#dec8bd',3,10,7,10,12,6,12,19,7,15,3,15)
    box(3,10,3,3,shine);box(9,9,2,6,'#fff6cb')
    line(ink,17,8,20,11,20,14,17,17,w=3);line(shine,16,10,18,12,18,14,16,16,w=2)
    line('#ffd362',19,5,23,10,23,16,20,20,w=2)
@icon('expand')
def _():
    for i in (-1,1):
        for j in (-1,1):
            x=12+i*8;y=12+j*8
            line(ink,x,y-j*7,x,y,x-i*7,y,w=5)
            line('#ffeabb',x,y-j*7,x,y,x-i*7,y,w=3)
@icon('lock')
def _():
    octo(5,1,16,17,5,ink);octo(7,3,12,15,4,'#9396ac');octo(10,6,6,9,2,ink)
    octo(2,9,22,15,3,ink);octo(4,11,18,11,2,'#866781')
    box(5,11,15,2,'#bfb1b3');box(11,14,4,4,ink);box(12,18,2,2,ink)
@icon('heart')
def _():
    poly(ink,2,5,6,2,10,2,13,5,16,2,20,2,24,6,24,13,13,24,2,13)
    poly('#b82b5b',4,6,7,4,10,5,13,8,16,5,19,4,22,7,22,12,13,21,4,12)
    poly('#f44861',4,7,7,4,10,5,13,8,16,5,19,4,21,7,21,11,12,18,4,12)
    box(6,7,4,2,shine);box(6,9,2,2,shine)
@icon('star')
def _():
    five(13,13,6,ink);five(13,13,5,'#db702e');five(13,12,4,'#ffe465')
    box(10,10,2,4,ink);box(15,10,2,4,ink);sparkle(8,9,shine)
@icon('flag')
def _():
    box(3,2,5,23,ink);box(4,3,2,20,'#ffd583')
    poly(ink,6,3,14,1,19,4,24,3,24,16,18,17,12,14,6,16)
    poly('#f95e4c',7,5,13,3,19,6,22,5,22,14,18,15,12,12,7,13)
    box(9,6,5,2,'#ffbf70');box(14,7,2,2,'#ffbf70')
@icon('gift')
def _():
    for x in (8,17):
        oval(x,6,5,5,ink);oval(x,6,3,3,'#ffac32');oval(x,6,1,1,ink)
    octo(3,9,20,15,1,ink);box(5,10,16,12,'#f75244')
    octo(1,7,24,9,1,ink);box(3,9,20,5,'#ec5540');box(3,9,20,2,'#ffad57')
    box(10,9,6,13,'#aa5539');box(11,9,4,13,'#ffda52');box(11,9,2,3,shine)
@icon('clock')
def _():
    oval(12,12,11,11,ink);oval(12,12,9,9,'#7a6d93');oval(12,12,7,7,'#fff0c7')
    box(11,7,2,7,'#614354');box(13,12,4,2,'#c55241')
@icon('auto')
def _():
    box(12,2,2,8,ink);oval(13,3,3,3,ink);box(12,2,3,3,'#ff6655')
    octo(1,10,24,9,1,ink);box(2,12,22,5,'#f7994f')
    octo(3,6,20,17,3,ink);octo(5,8,16,13,2,'#a3b5dc');box(7,8,12,2,'#fff0bb')
    octo(6,11,14,7,1,ink)
    for x in [8,15]:box(x,12,3,4,'#71ffd8')
    box(10,19,6,1,ink)
@icon('map')
def _():
    poly(ink,1,6,9,2,17,5,25,2,25,20,17,24,9,20,1,24)
    poly('#dfad70',3,8,9,4,17,7,23,5,23,19,17,22,9,18,3,21)
    poly('#ffe997',3,8,9,5,9,17,3,20)
    line('#ba483b',12,10,18,16,w=2);line('#ba483b',18,10,12,16,w=2)
@icon('rebuild')
def _():
    for k in range(2):
        for col,w in [(ink,7),('#61e6c1',4)]:
            pts=[]
            for i in range(14):
                a=(2+i)*pi/18+k*pi
                pts.extend([round(13+9*cos(a)),round(13+9*sin(a))])
            line(col,*pts,w=w)
        def coords(pts):
            return [p if k==0 else 26-p for p in pts]
        poly(ink,*coords([1,10,12,17,1,22]));poly('#63f2ca',*coords([2,13,9,17,2,20]))
def atlas():
    canvas(26*len(icons),26)
    for k,(name,sprite) in enumerate(icons):img.alpha_composite(sprite,(26*k,0))
    save('icons')
    (art/'icons.json').write_text(json.dumps([x[0] for x in icons]))
atlas()


def mechanics():
    # sprites separated by 28 px. r=0 standard pin, r=1 marble,
    # r=2 spring. Tail colours match the glass around the ivory centre.
    canvas(8*28,4*28)
    for n,(a,b,c,e) in enumerate([blue,gold,pink,green,purple,
                                   ['#76709b','#c9d1ea','#fffae3','#ffffff'],
                                   ['#ba5463','#f17443','#ffbf52','#ffff9e'],
                                   ['#466890','#64c6ee','#c1fbff','#ffffff']]):
        x=n*28+14;y=14
        oval(x,y+2,5,5,'#10142a');oval(x,y,5,5,ink);oval(x,y,4,4,a)
        box(x-3,y-3,7,5,b);box(x-4,y-2,9,4,b)
        box(x-3,y-3,7,2,c);box(x-2,y-4,5,1,c)
        box(x-3,y-2,3,2,e);box(x+1,y+1,2,1,a)
        box(x-2,y+3,5,1,a);box(x-1,y+4,3,1,b)
        y+=28
        oval(x,y+1,5,5,'#151931')
        oval(x,y,5,5,a);oval(x,y-1,4,4,b);oval(x-1,y-1,3,3,c)
        box(x-2,y-3,3,6,c);box(x-3,y-2,3,2,e);box(x-1,y-3,2,2,e)
        box(x+2,y,2,2,c);box(x+1,y+3,2,1,e)
        if n==1:
            box(x,y-2,1,5,'#fffed9');box(x-2,y,5,1,'#fffed9')
        y+=28
        octo(x-12,y-10,25,25,7,ink);octo(x-12,y-12,25,25,7,ink)
        octo(x-10,y-10,21,21,6,b);octo(x-9,y-9,19,19,6,c)
        octo(x-8,y-7,17,17,5,a);octo(x-7,y-7,15,15,4,b)
        box(x-5,y-10,11,1,e);box(x-9,y-6,2,2,e)
        box(x-11,y-2,2,5,c);box(x+10,y-2,2,5,c)
        if n==3:
            poly(a,x-5,y+4,x-5,y,x-1,y-4,x+5,y-5,x+5,y,x+1,y+4)
            poly(e,x-5,y+2,x-4,y-2,x-1,y-4,x+5,y-6,x+4,y,x,y+3)
            line(a,x-5,y+6,x+2,y-2,w=2)
        elif n==4:
            oval(x,y,6,6,e);oval(x+3,y-2,5,5,b);box(x+1,y-2,4,1,e);box(x+2,y-3,1,4,e)
        else:
            five(x,y+1,3,a);five(x,y-1,3,e)
            box(x-2,y-1,1,3,ink);box(x+2,y-1,1,3,ink)
        y+=28
        # coin viewed at varying angles
        r=[8,7,5,2,1,3,6,8][n]
        oval(x,y+1,r+1,9,ink);oval(x,y,r,8,'#dc7133');oval(x,y-1,r,7,'#ffcf3b')
        oval(x,y-1,max(1,r-2),6,'#df7825');oval(x,y-2,max(1,r-3),5,'#ffca23')
        box(x-r//2,y-7,r,1,shine);box(x-1,y-5,2,8,shine)
    save('marbles')
mechanics()

def cart():
    canvas(68,44)
    for x in [6,48]:
        octo(x,2,14,13,4,ink);octo(x+2,4,10,9,3,'#714964');box(x+4,6,6,4,'#e88143')
    octo(1,5,66,12,3,ink);octo(3,7,62,8,2,'#843e48');box(4,7,60,5,'#ef813e')
    box(5,7,58,2,'#ffd066')
    # the little brass chute
    octo(20,25,28,17,2,ink);box(23,28,22,12,'#b7603c')
    box(26,27,16,13,'#ffb33b');box(28,33,3,6,'#fff1a1')
    octo(18,33,32,10,2,ink);box(20,35,28,6,'#9e4550');box(20,35,28,3,'#ff9860')
    box(22,35,24,1,'#ffdc88');box(26,39,16,4,ink);box(28,40,12,2,'#9e4c55')
    octo(7,8,54,26,7,ink);octo(9,10,50,22,5,'#a5443f');octo(10,10,48,19,5,'#f58e3e')
    box(14,10,40,3,'#ffd362');box(11,14,2,10,'#ffca54')
    octo(14,13,40,15,4,'#793a43');octo(15,14,38,13,3,'#392842')
    for x in [8,53]:
        octo(x,17,7,9,2,ink);box(x+1,19,5,5,'#f8734d');box(x+2,19,3,3,'#ffe28b')
    for x in [13,46]:
        octo(x,25,9,7,2,ink);box(x+1,26,7,3,'#ffb842')
        box(x+2,26,5,1,shine)
    save('cart')
cart()
# Small icon for the browser tab. No installed fonts are required.
canvas(44,44);cat(1,1,hat=True);save('favicon')

@icon('bell')
def _():
    oval(13,20,4,4,ink);oval(13,20,2,2,'#fe863f')
    octo(9,1,8,8,3,ink);box(11,3,4,3,'#ffc65b')
    octo(4,4,18,16,6,ink);octo(6,6,14,13,5,'#e47636')
    octo(6,6,11,13,5,'#ffc735');box(6,10,9,8,'#ffc735')
    box(10,6,6,2,shine);box(8,9,3,5,'#fff9ac')
    octo(1,15,24,7,3,ink);box(4,17,18,3,'#ff9640');box(5,17,16,2,'#ffdb36');box(5,17,4,2,'#fffeaa')
    box(17,10,2,4,'#cb6134')
@icon('pin')
def _():
    poly(ink,1,11,4,5,9,4,10,1,15,1,16,4,21,5,24,11,22,17,15,20,15,25,10,25,10,20,3,17)
    oval(12,12,9,9,'#b34e46');oval(12,12,7,7,'#fff4c7');oval(12,12,5,5,'#f06a40')
    oval(12,12,2,2,'#fff8ba')
    for i in (2,18):
        box(12,i,2,4,ink);box(i,12,4,2,ink)
@icon('sun')
def _():
    for i in range(8):
        a=pi*i/4
        line('#ffb939',12+round(8*cos(a)),12+round(8*sin(a)),12+round(11*cos(a)),12+round(11*sin(a)),w=3)
    oval(12,12,9,9,ink);oval(12,12,7,7,'#fb863e');oval(12,11,6,6,'#ffe15a')
    box(9,7,4,2,shine);box(8,10,2,2,shine)
@icon('book')
def _():
    octo(2,2,22,22,3,ink);octo(4,4,18,18,2,'#6c4770')
    box(5,17,16,4,'#f3be79');box(6,19,15,1,'#ffefd1')
    octo(3,2,20,16,2,ink);box(5,4,16,12,'#c15146');box(5,4,3,12,'#924055')
    box(9,5,10,1,'#e58e51');five(14,10,2,'#ffde70')
    box(16,17,3,7,'#ff737a')
@icon('diamond')
def _():
    poly(ink,1,10,7,3,19,3,25,10,13,24)
    poly('#5b4eab',3,10,8,5,18,5,23,10,13,21)
    poly('#ac83ee',3,10,8,5,18,5,23,10)
    poly('#e8adfc',7,10,12,5,17,10)
    poly('#ed9dd5',7,10,13,21,16,10)
    box(4,9,16,2,'#ffcee5');box(7,7,6,2,shine);box(10,11,2,3,'white')
atlas()

# Collectible glass marbles and objects for the six daily arcade cabinets.
# Each design has a second, heated state for spring hits.
def marble_skins():
    shapes=[['#3465a8','#4aafe3','#adfcff','#fffdf2'],['#ae3d54','#f76465','#ffa99a','#fffab2'],
       ['#6f3085','#b551cf','#ee9fff','#fff1ff'],['#2c7883','#33c598','#90ff90','#ffffd7'],
       ['#404989','#6899ef','#9ceaff','#fffffd'],['#b94c28','#e76338','#ffab42','#ffffca'],
       ['#503684','#6858cf','#baafff','#ffffff'],['#a95286','#e04d92','#ffa6c1','#fff2ff'],
       ['#35676e','#2bb7ca','#7ffde0','#e8fff8'],['#983342','#dc6647','#ffbd87','#fff9da'],
       ['#32264f','#53386c','#8b66b3','#ffe99d'],['#5b6080','#d1bbce','#fff6d6','#ffffff'],
       ['#49467e','#2869a6','#62c6e8','#f4fffb'],['#176d77','#60b9af','#b4f898','#fbffd9'],
       ['#562f64','#e66c4d','#f9da62','#fff5a9'],['#562c75','#7470ed','#f29aff','#fffff8']]
    canvas(16*20,40)
    for m,pal in enumerate(shapes):
        for row in [0,1]:
            x=10+m*20;y=10+row*20
            a,b,c,e=pal
            o='#ffe382' if row else ink
            oval(x,y+1,9,8,'#21172e');oval(x,y,9,9,o)
            oval(x,y,8,8,a);oval(x,y-1,7,7,b);oval(x,y-2,6,5,c)
            if m==1:
                box(x-5,y-4,11,2,'#ffd34c');box(x-4,y-2,9,2,'#ffcb38')
                box(x-6,y,13,2,b);box(x-4,y+2,9,2,c);box(x-5,y+4,11,2,b)
                box(x-4,y+4,2,2,'#ffe889');box(x+3,y+4,2,2,'#ffe889')
            if m==2:
                for k in range(5):
                    angle=k*1.256637
                    oval(x+round(cos(angle)*4),y+round(sin(angle)*4),2,2,'#fa8bb9')
                oval(x,y,2,2,'#fff0a9')
            if m==3:
                for xx in [-3,2]:
                    box(x+xx,y-2,2,4,'#12394c')
                line('#1c6b59',x-2,y+2,x,y+4,x+3,y+2)
                box(x-6,y+1,2,2,'#ff8a8d');box(x+5,y+1,2,2,'#ff8a8d')
            if m==4:
                oval(x-1,y-1,6,6,shine);oval(x+2,y-4,5,5,b)
                sparkle(x+3,y,c)
            if m==5:
                for xx,yy in [(-6,0),(-2,3),(3,1),(1,-3)]:oval(x+xx,y+yy,2,2,'#fff7c6')
                box(x-3,y,2,2,ink);box(x+4,y+2,2,2,ink)
            if m==6:
                five(x,y+1,3,a);five(x,y-1,3,'#fff28c')
            if m==7:
                poly('#fff0cf',x-5,y-2,x-3,y-4,x,y-2,x+3,y-4,x+5,y-2,x+5,y+1,x,y+5,x-5,y+1)
            if m==8:
                for k in range(6):
                    a0=k*1.047
                    line(e,x,y,x+round(6*cos(a0)),y+round(6*sin(a0)),w=2)
            if m==9:
                box(x-7,y-2,15,4,'#ffead1');box(x-4,y-5,2,5,a);box(x+2,y-5,2,5,a)
                box(x-4,y,2,2,ink);box(x+3,y,2,2,ink);box(x,y+2,2,1,'#ee786e')
            if m==10:
                oval(x,y,5,5,'#2c1a55');oval(x,y,3,3,'#f04c99');oval(x,y,2,2,'#ffe275')
            if m==11:
                oval(x-5,y-1,2,2,'#ff8b9a');oval(x+5,y-1,2,2,'#ff8b9a')
                for u in [-3,3]:box(x+u,y-2,1,3,ink)
                line(ink,x-1,y+1,x,y+2,x+1,y+1)
            if m==12:
                for u in range(-6,7):
                    xx=x+u;yy=y+round(sin(u*.54)*2)
                    box(xx,yy,1,4,'#567afe');box(xx,yy,1,2,'#e0fcff')
            if m==13:
                for xx in [-4,3]:
                    for yy in [-3,3]:oval(x+xx,y+yy,2,2,'#26a763')
                box(x-1,y-1,2,2,shine)
            if m==14:
                poly('#ff6c35',x-6,y+1,x-4,y-4,x-2,y,x+1,y-6,x+6,y,x+3,y+5,x-3,y+5)
                poly('#ffe979',x-4,y+2,x-1,y-1,x,y+1,x+2,y-2,x+3,y+2,x+1,y+5,x-2,y+5)
            if m==15:
                for i,color in enumerate(['#ff577e','#ffa65e','#ffe680','#58e6b8','#83befe']):
                    line(color,x-6,y+i-1,x+3,y+i-6,w=2)
            box(x-4,y-6,4,2,e);box(x-6,y-4,2,3,e);box(x+4,y+3,2,2,c)
            if row:
                box(x-2,y-9,4,1,'#fffda3');box(x-2,y+7,5,1,'#ff9857')
                box(x+6,y-4,2,6,'#fff4b1')
    save('collection')
marble_skins()

@icon('arcade')
def _():
    octo(1,5,24,15,4,ink)
    for x in [1,16]:octo(x,10,9,13,2,ink)
    octo(3,7,20,11,3,'#8978aa');box(4,8,18,6,'#fff3d2')
    box(3,14,5,6,'#df8b81');box(18,14,5,6,'#df8b81')
    box(7,9,3,8,ink);box(4,11,9,3,ink)
    box(14,12,3,3,'#3188a3');box(18,9,3,3,'#ee4747')
    box(9,6,9,2,'#ffddb8')
@icon('basket')
def _():
    octo(5,2,16,20,6,ink);octo(7,4,12,16,5,'#ed8831');octo(9,6,8,12,3,(0,0,0,0))
    poly(ink,1,9,25,9,22,23,4,23)
    poly('#ce5a34',3,11,23,11,20,21,6,21)
    box(4,11,18,4,'#ffcd4d');box(3,11,20,2,'#ffeda3')
    for i in [7,12,17]:box(i,16,2,4,'#ff9945')
@icon('balloon')
def _():
    line('white',13,15,13,20,11,23,15,25)
    oval(13,10,9,10,ink);oval(13,10,7,8,'#e94769');oval(12,9,6,7,'#ff737e')
    box(10,4,5,2,'#fff6c5');box(8,7,3,4,'white')
    poly('#ef5369',13,17,10,21,16,21)
@icon('ghost')
def _():
    octo(3,2,20,20,7,ink);box(3,11,20,11,ink)
    octo(5,4,16,16,5,'#a275dd');box(5,11,16,8,'#a275dd')
    for k in range(3):
        box(5+k*6,16,4,6,ink);box(5+k*6,17,4,3,'#a275dd')
    for x in [8,15]:box(x,9,3,5,ink);box(x,9,2,2,'#ffdfec')
    box(8,6,6,1,'#f4a7ee')
@icon('cookie')
def _():
    oval(13,13,11,11,ink);oval(13,13,9,9,'#db7339');oval(12,11,8,8,'#ffbf61')
    for x,y in [(11,6),(17,12),(9,16),(6,9),(12,11),(15,18)]:octo(x,y,4,4,1,'#723644')
    box(7,6,3,2,'#fff5ac')
@icon('snow')
def _():
    for a in range(6):
        xy=lambda r:(12+round(r*cos(a*pi/3)),12+round(r*sin(a*pi/3)))
        line(ink,*xy(0),*xy(11),w=5)
    for a in range(6):
        xy=lambda r:(12+round(r*cos(a*pi/3)),12+round(r*sin(a*pi/3)))
        line('#92edf7',*xy(0),*xy(10),w=2)
        x,y=xy(7);box(x-1,y-1,3,3,'white')
    box(11,10,4,5,'white')
@icon('leaf')
def _():
    poly(ink,2,13,8,5,23,1,24,11,19,21,9,23,3,24)
    poly('#3c965c',4,15,9,7,21,4,21,11,16,19,10,21,5,20)
    poly('#8ed953',4,15,9,7,21,4,12,13,7,19)
    line(shine,9,9,15,6,w=2);line('#225553',3,24,16,10,w=2)
@icon('crown')
def _():
    poly(ink,1,5,7,10,13,2,18,10,25,5,21,23,5,23)
    poly('#ef8431',3,9,7,13,13,5,18,13,22,9,20,21,6,21)
    poly('#ffe052',5,11,8,15,13,6,18,15,21,11,19,18,7,18)
    box(11,12,4,5,'#ef534d');box(12,12,2,2,'#ffdd99');box(6,19,14,2,'#fff489')
atlas()

def arcade_boards():
    rng.seed(36298)
    # The fish market
    canvas(468,337)
    gradient(0,0,468,337,['#633062','#bd5d75','#f19c65','#ffcf74','#854350'],4)
    oval(351,183,47,47,'#ffe7a1')
    for j in range(29):
        box(rand(-14,459),rand(60,207),rand(4,93),rand(1,3),'#ffa375')
    for x in range(0,472,6):
        y=rand(182,244);box(x,y,10,268-y,'#b25366')
        box(x+2,y-5,4,12,'#b25366')
        for yy in range(y+8,254,9):
            if rand(0,2):box(x+2,yy,3,4,'#ffd477')
    for x,y in [(0,181),(60,216),(125,230),(368,205),(415,193),(448,182)]:
        box(x,y,49,112,'#763953')
        for j in range(3):
            box(x+4+16*j,y+10,9,16,'#422341')
            box(x+5+16*j,y+10,6,13,'#f98555')
        poly('#512b53',x-12,y,x+16,y-10,x+22,y-17,x+41,y-6,x+56,y)
        for j in range(8):box(x-8+8*j,y,6,4,'#dc624e')
    gradient(0,259,468,78,['#dc7a55','#a55260','#43223d'],3)
    for j in range(70):
        x=rand(2,467);y=rand(263,330)
        box(x,y,rand(2,32),1,pick(['#f29a71','#bb5d6b','#d57571']))
    for x in range(0,470,44):
        box(x,294,8,37,'#37213c');box(x+1,294,2,37,'#ba6257')
    box(0,297,468,5,'#502743');box(0,297,468,1,'#dc7754')
    for y in [314,326]:
        box(0,y,468,11,'#673449');box(0,y,468,2,'#cc7255')
        for x in range(-9 if y==314 else 20,468,50):
            box(x,y,2,11,'#42253d');box(x+5,y+4,2,2,'#aa5c4d')
    for i in range(10):
        x=i*52;y=46
        for j in range(52):
            box(x+j,36+round(12*sin(j*pi/52)),1,2,ink)
        for xx,yy in [(x+15,46),(x+36,46)]:
            line(ink,xx,yy,xx,yy+8)
            oval(xx,yy+11,4,6,'#92394e');oval(xx,yy+10,4,5,'#f57748')
            box(xx-2,yy+7,5,6,'#ffb039');box(xx-2,yy+7,2,4,shine)
    img.alpha_composite(Image.new('RGBA',img.size,(28,10,36,72)));save('mini0')
    # Music lanes
    canvas(468,337)
    gradient(0,0,468,337,['#21103f','#472068','#91267c','#ee4a8b','#330e47'],3)
    for i in range(120):
        x=rand(0,465);y=rand(18,270);box(x,y,1,1,'#fde4c7')
    oval(234,168,92,92,'#fa6381')
    for y in range(90,262,7):box(116,y,236,max(1,(y-74)//30),'#883076')
    for x in range(-24,481,15):
        yy=rand(120,220)
        if 70<x<390:yy+=27
        box(x,yy,19,297-yy,'#39144b');box(x,yy,1,293-yy,'#bb4ca5')
        box(x+6,yy-5,2,11,'#301441')
        for y in range(yy+4,280,7):
            for dx in [3,8,13]:box(x+dx,y,2,3,pick(['#603170','#dd62b6','#94428c']))
    box(0,260,468,77,'#26163c')
    for i in range(-18,19):line('#a43692',234+i*9,260,234+i*45,337)
    for i in range(9):box(0,260+round(i**2.1),468,2,'#733385')
    for x in [1,411]:
        box(x,204,55,130,ink);box(x+3,207,49,123,'#372045')
        for y in [242,298]:
            for r,c in [(22,ink),(19,'#663575'),(17,'#12203e'),(12,'#33295e'),(7,'#854888'),(5,'#d971b6')]:oval(x+27,y,r,r,c)
    save('mini1')
    # The library
    canvas(468,337,'#815240')
    for x in range(0,468,22):
        box(x,0,20,337,pick(['#754644','#845147','#633744','#673842']))
        box(x+1,0,1,337,'#965551')
        for i in range(6):
            box(x+rand(3,18),rand(4,289),1,rand(8,38),'#5c3542')
    for side in [0,408]:
        box(side,0,60,337,'#381e36')
        for y in range(24,339,48):
            box(side+3,y,54,7,'#965342');box(side+4,y,52,1,'#df9560')
            for x in range(side+4,side+53,8):
                h=rand(24,39);box(x,y-h,7,h,pick(['#aa4849','#b96e4d','#457071','#bb8470','#734466']))
                box(x,y-6,7,1,'#ffc77d');box(x,y-h+2,7,2,'#de9a68')
    octo(58,39,352,281,7,'#3d223a');octo(61,41,346,275,5,'#db9c6d');octo(64,44,340,269,3,'#2f544f')
    for y in range(51,306,7):
        for x in range(66,402,8):box(x+((y%2)*4),y,1,1,'#477362')
    save('mini2')
    # Bubble aquarium
    canvas(468,337)
    gradient(0,0,468,337,['#137f9b','#2b98a5','#294d86','#322763'],4)
    for x in range(-102,500,94):
        poly('#3a95b3',x,40,x+35,40,x+133,275,x+41,191)
    for j in range(186):
        x=rand(0,468);y=rand(45,330);r=rand(1,5)
        oval(x,y,r,r,'#57abc7');oval(x,y,max(0,r-1),max(0,r-1),'#378bb2')
        dot(x-r//2,y-r//2,'#b0f8ef')
    for x in range(0,469,9):
        yy=rand(234,320)
        if 98<x<372:yy=rand(286,322)
        for k in range(337-yy):
            dx=round(7*sin(k*.11+x*.01))
            box(x+dx,336-k,4,1,'#325578');box(x+dx,336-k,1,1,'#68caab')
        oval(x,335,15,rand(3,25),pick(['#343359','#27224d','#522e6f']))
    for x in [16,56,401,436]:
        y=rand(260,310)
        line('#c05488',x,320,x,y,x+7,y-8,w=6)
        for dx in [-13,12]:
            line('#d17491',x,y+17,x+dx,y+5,x+dx,y-15,w=5);oval(x+dx,y-15,3,3,'#feb7a7')
    save('mini3')
arcade_boards()

# Second route: night shift
ncolors=[
    ['#33192e','#482238','#572a40','#713449','#8e4661','#d88368','#ffaf65','#ffe5aa'],
    ['#102532','#12383e','#15474a','#1f5551','#297160','#4b9565','#9fdf70','#f7ffb4'],
    ['#172340','#20345a','#26436e','#2b5489','#3671a4','#429cc4','#85e7f4','#effff6'],
    ['#240f2d','#381335','#4b163c','#652042','#8a2b4b','#b53859','#ff8460','#ffed83'],
    ['#171435','#1f1846','#28205a','#392775','#553789','#764291','#ca66d1','#f4c2ff'],
    ['#121b3c','#172950','#1f3861','#244975','#30648a','#548ba0','#fea351','#fff293']
]
def nightcity():
    city=Image.open(art/'town.png').convert('RGBA')
    canvas(800,450)
    for x in range(800):
        for y in range(450):
            r,g,b,a=city.getpixel((x,y))
            if y<414:
                v=(.48*r+.37*g+.15*b)/255
                c=interp('#15152e','#4c387c',v) if v<.55 else interp('#262358','#a46eb7',(v-.55)/.45)
                if g>160 and r>220 and y>245 and (x<24 or x>778):c='#fec26b'
                if (y<100 and b>135):c=interp('#231941','#6b4b9a',v**2)
                dot(x,y,c)
            else:dot(x,y,(r,g,b))
    for i in range(177):
        x=rand(0,799);y=rand(0,214)
        if i%13==0:sparkle(x,y,'#f4adce')
        else:dot(x,y,pick(['#dec1dc','#c8beff','#8c82cd','#ffe781']))
    oval(520,58,38,38,'#6e5ba9');oval(520,58,33,33,'#bc97d7')
    oval(520,58,31,31,'#ffe7b3');oval(509,50,26,26,'#5d4590')
    for i in range(51):
        x=rand(0,799);y=rand(10,414)
        box(x,y,rand(1,2),rand(1,2),'#ffe595')
    save('nightcity')
def nightdeck(i):
    rng.seed(135462+i)
    src=Image.open(art/('deck'+str(i)+'.png')).convert('RGBA')
    canvas(468,337)
    c0,c1,c2,c3,c4,c5,bright,light=ncolors[i]
    gradient(0,0,468,337,[c0,c1,c2,c1,c0],4)
    for j in range(560):
        x,y=rand(0,467),rand(11,335)
        dot(x,y,pick([c3,c1,c0,c2,c2]))
    for k in range(48):
        x,y=rand(0,466),rand(20,302)
        if k%7==0:sparkle(x,y,c5)
        else:box(x,y,2,2,c4)
    if i==0:
        # shelves and loaves. The mixing bowl in the middle catches the edge light.
        for x in (0,354):
            box(x,13,114,303,c0)
            for y in range(45,315,48):
                box(x,y,114,6,c3);box(x,y,114,1,c5)
                for xx in range(x+4,x+109,27):
                    if rand(0,1):
                        oval(xx+12,y-10,12,8,c3);box(xx+1,y-8,22,7,c4)
                        for dx in [5,11,17]:line(c1,xx+dx,y-15,xx+dx+4,y-10,w=2)
                    else:
                        octo(xx,y-31,20,30,4,c2);box(xx+3,y-21,14,17,c4)
                        box(xx+2,y-30,16,5,c4);box(xx+8,y-17,6,8,c2)
        for j in range(3):
            x=143+84*j
            line(c4,x,9,x,49)
            octo(x-22,40,44,16,7,c4);box(x-23,54,46,2,c5);box(x-9,56,18,3,bright)
        for x in range(114,354,12):
            box(x,15,1,287,c2)
        for x,y in [(181,169),(268,150),(210,231),(292,275),(162,285)]:
            oval(x,y,24,24,c0);oval(x,y,22,22,c3);oval(x-1,y-1,19,19,c4)
            for k in range(11):
                a=k*2.4;r=rand(4,17)
                oval(x+round(r*cos(a)),y+round(r*sin(a)),3,3,c2)
        for x in range(0,468,35):oval(x,318,30,27,c3);oval(x-4,317,23,23,c4)
    elif i==1:
        oval(365,82,68,68,c3);oval(365,82,63,63,c4);oval(348,72,59,59,c2)
        for a in range(0,500,12):
            y=rand(182,273)
            poly(c2,a-48,328,a+10,y,a+45,328)
        for j in range(18):
            x=rand(-30,115) if j%2 else rand(337,462);w=rand(5,16);offset=rand(-39,39)
            col=c3 if j<8 else c0
            for y in range(29,335,40):
                x1=x+round(y/332*offset)
                line(col,x1,y-15,x1+int(offset*.12),y+24,w=w)
                line(c4,x1+2,y-15,x1+2+int(offset*.12),y+24,w=2)
                box(x1-w//2-1,y+19,w+3,4,c1)
                for k in [-1,1]:
                    poly(c3,x1,y+18,x1+12*k,y+4,x1+30*k,y+2,x1+14*k,y+11)
        for x,y in [(91,46),(234,116),(375,31)]:
            for a in range(5):
                xx=x+round(21*sin(a*1.256));yy=y+round(21*cos(a*1.256));oval(xx,yy,13,14,c3)
            oval(x,y,8,8,c4)
    elif i==2:
        for j in range(50):
            x=rand(-30,460);w=rand(12,69);y=rand(156,268)
            poly(c2,x,277,x+w,y,x+2*w,277)
            poly(c3,x,277,x+w,y,x+w-6,y+39)
            poly(c4,x+w//2,(y+277)//2,x+w,y,x+w+9,y+21,x+w-3,y+11)
        for x in range(-4,470,14):
            poly(c3,x,15,x+9,rand(32,149),x+24,15)
            poly(c4,x,13,x+5,rand(21,111),x+11,13)
        for j in range(45):
            x=rand(8,460);y=rand(45,302)
            if j%4==1:
                for a in range(3):
                    ang=a*pi/3;dx=round(8*cos(ang));dy=round(8*sin(ang));line(c4,x+dx,y+dy,x-dx,y-dy,w=2)
            else:box(x,y,rand(1,3),2,c5)
        for y in range(258,317,4):
            for _ in range(8):box(rand(0,454),y,rand(4,47),1,pick([c1,c4,c3]))
        for x in range(0,450,50):octo(x,rand(271,305),rand(28,74),17,4,c3)
    elif i==3:
        for x,y,r in [(92,128,48),(360,67,39),(243,172,86),(74,251,61),(412,227,46)]:
            for j in range(18):
                a=j*pi/9
                rr=rand(5,13)/12*r
                for v in range(6):
                    xx=x+round((rr-v*4)*sin(a));yy=y+round((rr-v*4)*cos(a))+int(v**2*.18)
                    box(xx,yy,2,2,c4 if v==0 else c3)
                if (j%5==0):sparkle(xx,yy,c5)
        for off in [6,200]:
            for x in range(468):
                y=off+round(61*sin(pi*x/468))
                box(x,y,1,2,c0)
                if x%44==0:
                    line(c0,x,y,x,y+13);oval(x,y+20,8,11,c0);oval(x,y+20,7,9,c4)
                    box(x-3,y+13,5,14,c5);box(x-4,y+13,1,10,bright)
                    box(x-4,y+9,9,3,c0);box(x-4,y+30,9,2,c0);box(x,y+31,2,5,c4)
        for x in [32,343]:
            for j in range(4):
                y=286-j*26
                box(x+12+j*5,y,62-j*10,25,c0)
                poly(c0,x+j*5,y,x+42,y-15,x+88-j*5,y)
                line(c4,x+j*5,y,x+86-j*5,y)
    elif i==4:
        for j in range(5500):
            a=rng.random()*2*pi;r=rand(5,234);dx=r*cos(a);dy=r*sin(a)*.41
            x=round(234+dx*.92+dy*.45);y=round(178+dy*.86-dx*.42)
            v=sin(3*a+r*.046)
            if v>.25:box(x,y,2,2,pick([c2,c3,c3,c4,c4,c5]))
        for q,c in [(43,c3),(38,c4),(36,c5),(32,c4),(26,c0)]:oval(234,171,q,q,c)
        for x,y,r in [(17,91,42),(424,268,47),(19,302,25),(377,62,14),(143,106,15)]:
            oval(x,y,r,r,c4);oval(x+4,y+4,r-4,r-4,c3);oval(x+6,y+10,r-9,r-9,c2)
            for j in range(200):
                a=j*pi/100
                dx=r*cos(a)*1.48;dy=r*sin(a)*.35
                if sin(a)>0 or abs(dx)>r:
                    box(x+round(dx),y+round(dy-.45*dx),2,2,c5)
    else:
        for r,c in [(91,c3),(89,c4),(87,c3),(79,c1),(78,c4),(76,c3)]:
            oval(234,158,r,r,c)
        for j in range(24):
            a=j*pi/12
            sparkle(234+round(83*cos(a)),158+round(83*sin(a)),c5)
        for x,y in [(34,149),(381,144),(207,240),(81,265)]:
            for z in range(4):
                yy=y-22*z
                box(x+8+z*5,yy,49-z*10,19,c0)
                poly(c4,x+z*5,yy,x+32,yy-12,x+69-z*5,yy)
                line(c5,x+z*5,yy-2,x+32,yy-14,x+69-z*5,yy-2,w=2)
                for xx in range(x+13+z*5,x+52-z*5,7):box(xx,yy+5,3,7,c4)
            box(x+31,y-106,2,27,c4)
            poly(c5,x+33,y-106,x+55,y-102,x+33,y-98)
        for k in range(66):
            x=rand(-18,466);y=rand(266,304)
            if k%3==0:y=192-rand(0,28);x=rand(0,116) if k%2 else rand(343,456)
            oval(x,y,rand(15,39),19,c3);oval(x,y-4,18,15,c4);box(x-27,y,55,11,c3)
    img.alpha_composite(Image.new('RGBA',img.size,(16,8,42,49)))
    img.alpha_composite(src.crop((0,0,468,18)),(0,0))
    for x in [0,460]:img.alpha_composite(src.crop((x,18,x+8,337)),(x,18))
    for y in [71,168]:
        box(8,y,452,3,c0);box(8,y,452,1,c2)
        for x in range(9,457,12):box(x,y+1,4,1,c4)
    save('night'+str(i))
def nightpanels():
    canvas(250,76*6)
    for i in range(6):
        src=Image.open(art/('night'+str(i)+'.png')).crop((10,44,458,294)).resize((250,76),Image.Resampling.NEAREST)
        c0,c1,c2,c3,c4,c5,bright,light=ncolors[i]
        for x in range(250):
            for y in range(76):
                r,g,b,a=src.getpixel((x,y))
                old=ImageColor.getrgb(c1)
                f=max(0,(159-x)/159)
                gain=.87+(1-f)*.85
                col=[min(255,int(v*gain)) for v in [r,g,b]]
                dot(x,i*76+y,tuple(int(v*(1-f)+w*f) for v,w in zip(col,old)))
        for k in range(17):sparkle(rand(131,248),i*76+rand(6,70),pick([bright,light]))
    save('nightstops')
nightcity()
for i in range(6):nightdeck(i)
nightpanels()

def second_shift():
    canvas(264,352)
    for n in range(6):
        for h in range(2):
            for j in range(4):
                x=44*n;y=44*(h*4+j)+1
                cat(x,y,[4,3,1,0,2,5][n],j,False,j==3)
                if n==0:
                    # Baker's hat above biscuit cheeks
                    for xx,yy,r in [(14,7,6),(21,6,7),(29,7,6)]:oval(x+xx,y+yy,r,r,ink)
                    for xx,yy,r in [(14,7,4),(21,6,5),(29,7,4)]:oval(x+xx,y+yy,r,r,'#fff4d0')
                    box(x+11,y+8,22,6,ink);box(x+13,y+8,18,4,'#ffe9cb');box(x+13,y+11,18,1,'#e9955a')
                    for dx in [15,24]:box(x+dx,y+4,1,4,'#faac62')
                if n==1:
                    for dx in (5,29):octo(x+dx,y+2,10,10,3,ink)
                    for dx in (12,26):
                        if j!=3:
                            oval(x+dx+2,y+17,4,4,ink);box(x+dx+1,y+15,2,2,shine)
                        else:box(x+dx-1,y+14,7,2,ink)
                    line('#317e4b',x+18,y+9,x+31,y+3,w=2)
                    poly('#76d151',x+23,y+6,x+28,y+1,x+37,y+1,x+32,y+5)
                if n==2:
                    b='#dee3ff'
                    for dx in (2,31):
                        octo(x+dx,y+12,11,12,3,ink);octo(x+dx+2,y+14,7,8,2,'#4aa6d5')
                        box(x+dx+4,y+16,3,4,'#fff6ec')
                    line(ink,x+6,y+15,x+12,y+4,x+32,y+4,x+37,y+15,w=4)
                    line('#3499c2',x+6,y+15,x+12,y+4,x+32,y+4,x+37,y+15,w=2)
                    sparkle(x+23,y+6,'#fffbe7')
                if n==3:
                    for dx in (5,34):
                        oval(x+dx,y+10,5,5,ink);oval(x+dx,y+9,4,4,'#ea335c')
                        box(x+dx-1,y+7,3,3,'#ffbe60');box(x+dx,y+13,2,7,'#ffdc67')
                    box(x+15,y+9,12,2,'#ffdf51');box(x+19,y+7,4,5,'#e63447')
                if n==4:
                    for dx in (2,34):
                        line(ink,x+dx+5,y+17,x+dx+5,y+4,w=3)
                        oval(x+dx+5,y+4,4,4,ink);oval(x+dx+5,y+4,2,2,'#bafffe')
                    box(x+10,y+13,24,7,ink);box(x+11,y+14,22,4,'#4f75a6')
                    for dx in [12,26]:box(x+dx,y+14,5,3,'#a4f5fb')
                    for dx in [14,17,29]:box(x+dx,y+14,2,3,shine)
                if n==5:
                    poly(ink,x+8,y+1,x+15,y+6,x+22,y,x+29,y+6,x+36,y+1,x+33,y+13,x+11,y+13)
                    poly('#ffc22c',x+11,y+4,x+16,y+8,x+22,y+2,x+28,y+8,x+33,y+4,x+31,y+11,x+13,y+11)
                    box(x+20,y+6,4,4,'#fa4366');box(x+13,y+9,17,1,'#fff587')
                    for dx in (0,33):
                        oval(x+dx+5,y+28,5,4,ink);oval(x+dx+5,y+27,4,3,'#fffae3')
                if h==1:
                    box(x+15,y+30,13,3,'#ffe981')
                    box(x+20,y+30,4,4,'#a84547');box(x+21,y+31,2,2,'#fcaa45')
    save('nightcats')
second_shift()

# The settlement is a separate interactive view. Its houses have three
# distinct levels of architecture, an empty lot, and a shared animated yard.
@icon('town')
def _():
    octo(3,9,20,15,2,ink);box(5,10,16,11,'#ffe390')
    poly(ink,0,12,12,1,15,1,25,11,25,14,0,14)
    poly('#f45a38',2,11,13,3,23,11)
    line('#ffae54',4,10,13,4,21,10,w=2)
    box(9,14,7,8,ink);box(11,16,3,6,'#9c5551');box(13,18,1,1,'#fff48e')
    box(17,15,3,4,'#387498');box(18,15,2,2,'#7ee8e5')
@icon('lumber')
def _():
    for i in [0,1,2]:
        x,y=[(2,11),(8,17),(3,17)][i]
        poly(ink,x,y,x+10,y-10,x+16,y-10,x+19,y-5,x+9,y+5,x,y+5)
        poly('#b85c38',x+2,y,x+11,y-8,x+15,y-8,x+17,y-5,x+8,y+3,x+2,y+3)
        line('#f49849',x+4,y,x+13,y-7,w=2)
        oval(x+5,y+2,5,5,ink);oval(x+5,y+2,3,3,'#ffcd76');oval(x+5,y+2,1,1,'#bd6a46')
@icon('carticon')
def _():
    octo(1,7,24,14,3,ink);box(3,9,20,9,'#537aa3');box(4,10,17,7,'#5fcfca')
    for x in (5,15):
        oval(x+2,20,4,4,ink);oval(x+2,20,2,2,'#b9acf1')
    box(4,4,6,8,ink);box(5,5,4,6,orange if False else '#fcaa34')
    octo(12,1,10,12,2,ink);box(14,3,6,8,'#f35945');box(15,4,4,4,'#95eef3')
atlas()
def village():
    rng.seed(19249)
    canvas(468,337,'#52b488')
    # a tree-ringed hollow alongside a turquoise waterway
    gradient(0,0,468,54,['#8acbce','#d8f1bc','#f6e392'],3)
    for i in range(43):
        x=rand(0,468);r=rand(10,29)
        poly('#61b59d',x-r,56,x,rand(3,38),x+r,55)
    for x in range(-20,480,18):
        oval(x,46,17,rand(22,30),'#388673')
        oval(x-4,43,13,17,'#64b879')
    box(0,49,468,288,'#9ed460')
    for i in range(3500):
        x=rand(0,467);y=rand(50,336)
        w=rand(1,5)
        box(x,y,w,1,pick(['#85bf53','#c4e371','#7fb854','#b4db62']))
    for x in range(468):
        y=round(301+9*sin(x*.032))
        box(x,y,1,340-y,'#377861');box(x,y+4,1,340-y,'#57d6c6');box(x,y+13,1,340-y,'#37a9bd')
        box(x,y,1,3,'#d5c167');box(x,y+7,1,1,'#b6ffe2')
    for i in range(54):
        x=rand(0,467);y=rand(317,337)
        box(x,y,rand(2,26),1,pick(['#3998b4','#72d7c2','#a4f0d1']))
    def path(c,w):
        for yy in [139,272]:
            line(c,0,yy,468,yy,w=w)
        for xx in [162,306]:
            line(c,xx,49,xx,272,w=w)
        line(c,234,269,234,323,w=w)
    path('#709d44',23);path('#d1a465',20);path('#f6d28a',17)
    for j in range(300):
        x=rand(0,467);y=pick([139,272])+rand(-7,7)
        box(x,y,rand(1,6),1,pick(['#ffeba0','#d5b375']))
    for x in [155,299]:
        for j in range(68):box(x+rand(1,13),rand(55,268),rand(1,3),1,pick(['#ffec99','#dfb677']))
    for y in range(296,337,5):
        box(215,y,39,5,'#663b4b');box(217,y,35,4,'#b26a45');box(218,y,32,1,'#fca859')
        box(221,y+2,4,1,'#8e4c46')
    for x in [213,250]:
        box(x,294,6,43,'#5b3947');box(x+1,296,4,42,'#ca733f');box(x+1,296,2,41,'#ffbe62')
        for y in [292,318]:octo(x-2,y,10,11,2,ink);box(x,y+2,6,6,'#aa6040');box(x,y+2,6,2,'#ffce70')
    for xx in range(13,458,8):
        if abs(xx-163)<14 or abs(xx-305)<14:continue
        box(xx,41,4,8,'#875053');box(xx,41,3,6,'#ffe6a4')
        box(xx-3,44,10,2,'#ffdc93')
    def tree(x,y,r):
        oval(x+4,y+1,r,5,'#588e52')
        box(x-3,y-17,7,17,'#4a3241');box(x-1,y-14,3,13,'#bf6c3e')
        for dx,dy,rr in [(0,-16,r+1),(-4,-23,r-2),(4,-24,r-3),(0,-32,r-5)]:
            oval(x+dx,y+dy,rr,rr,'#255449')
            oval(x+dx,y+dy-1,rr-1,rr-2,'#318254')
            oval(x+dx-1,y+dy-4,max(2,rr-4),max(2,rr-5),'#60b940')
            box(x+dx-3,y+dy-rr,5,2,'#b6dd4d')
        for j in range(6):
            xx=x+rand(-9,9);yy=y-rand(13,30)
            box(xx,yy,2,2,pick(['#b2eb65','#74ce53','#f2724d']))
    for y in [73,109,134,188,220,251,289]:
        for x in [5,460]:tree(x+rand(-6,6),y,rand(13,17))
    for xx in [27,140,185,294,322,430]:
        for yy in (73,183,245,288):
            if rng.random()<.68:tree(xx+rand(-6,6),yy,10)
    for x in range(18,447,10):
        if abs(x-233)<31:continue
        y=293+round(9*sin(.032*x))
        for j in range(3):
            yy=y+rand(0,7);xx=x+rand(-3,3)
            box(xx,yy,2,3,'#357453');box(xx-1,yy-1,4,2,pick(['#f4a7c7','#fffeac','#ffe073']))
    for cx in [90,234,378]:
        for cy in [110,243]:
            oval(cx+4,cy,49,12,'#6eaf55')
            oval(cx,cy,47,10,'#c9bd65')
            oval(cx-2,cy-1,41,8,'#dfc36d')
            box(cx-8,cy-1,16,25,'#ffd991')
    save('village')
village()

def shops():
    canvas(6*104,4*87)
    for typ in range(6):
        for k in range(4):
            x=typ*104;y=k*87
            c1,c2,c3,sym=[
              ('#88324b','#d55833','#ffad4f','lumber'),
              ('#282d60','#376ab1','#64e4e0','fish'),
              ('#83314c','#e64e54','#ff9560','coin'),
              ('#344955','#438544','#aed855','leaf'),
              ('#472663','#7644aa','#ef8adc','lab'),
              ('#7c3153','#ac4566','#ffcd4c','bell')
            ][typ]
            def b(a,v,w,h,c):box(x+a,y+v,w,h,c)
            def o(a,v,w,h,q,c):octo(x+a,y+v,w,h,q,c)
            def qpoly(c,*points):poly(c,*[v+(x if i%2==0 else y) for i,v in enumerate(points)])
            def rod(a,v,u,z,c,w=1):line(c,x+a,y+v,x+u,y+z,w=w)
            if k==0:
                for dx in (21,72):
                    b(dx,54,7,26,ink);b(dx+2,56,3,22,'#af6841');b(dx+2,56,2,18,'#f8b95e')
                o(15,52,71,19,3,ink);o(17,54,67,15,1,'#d38543');b(19,55,62,2,'#ffdf79')
                for j in range(6):
                    a=j*10+20;qpoly('#75403a',a,66,a+6,58,a+11,58,a+6,66)
                o(37,31,28,30,3,ink);o(39,33,24,26,2,c2)
                img.alpha_composite(dict(icons)[sym].resize((20,20),Image.Resampling.NEAREST),(x+41,y+36))
                continue
            w=36+8*k;xx=52-w//2
            if k==3:
                for l in [5,79]:
                    o(l,26,20,53,3,ink);b(l+2,27,16,49,'#bd6644')
                    b(l+2,37,14,30,'#ffcb78')
                    for dy in [42,55]:
                        o(l+5,dy,9,10,2,ink);b(l+6,dy+2,6,6,'#64dcda');b(l+7,dy+2,4,2,'#fff8bd')
                    qpoly(ink,l-4,32,l+10,7,l+23,32);qpoly(c2,l-1,30,l+10,11,l+20,30)
                    rod(l+2,29,l+10,14,c3,2);b(l-2,29,23,2,c3);b(l+9,5,2,7,ink)
                    b(l+10,4,8,4,'#ffdf71')
            if k>=2:
                for l in [xx+3,xx+w-12]:
                    o(l,11,12,37,2,ink);b(l+2,13,8,30,c1);b(l+4,13,3,24,c2)
                    b(l-1,9,14,6,ink);b(l,10,12,3,c3)
            o(xx-2,35-k*3,w+4,47+k*3,3,ink);b(xx,37-k*3,w,42+k*3,'#ad583f')
            b(xx+2,39-k*3,w-4,33+k*3,'#ffdda0');b(xx+3,52,w-5,20,'#f1b566')
            for a in [xx,xx+w-4]:
                b(a,46,4,33,'#8e4136');b(a,46,1,32,'#f9783a')
            for a in [xx+6,xx+w-16]:
                o(a,55,11,14,2,ink);b(a+2,57,7,9,'#388abc')
                b(a+2,58,5,4,'#83fff2');b(a+2,62,7,1,ink);b(a+5,57,1,11,ink)
                b(a-1,67,13,3,'#803e34');b(a,67,11,1,shine)
            o(43,56,18,25,4,ink);o(45,58,14,22,2,c1);b(47,60,10,18,c2);b(48,60,8,5,c3);b(54,69,2,2,shine)
            b(40,79,24,4,ink);b(42,79,20,2,'#d9a078')
            a=xx-8;top=22-4*k
            qpoly(ink,a,44,xx+3,top,xx+w-4,top,xx+w+8,44,xx+w+8,50,a,50)
            qpoly(c1,a+2,43,xx+4,top+2,xx+w-5,top+2,xx+w+6,43,xx+w+6,48,a+2,48)
            for yy in range(22-k*4+3,44,5):
                delta=min(11,(yy-top)//2)
                b(xx+4-delta,yy,w-8+2*delta,4,c2)
                b(xx+4-delta,yy,w-8+2*delta,1,c3)
                for dx in range(xx+6-delta,xx+w-3+delta,7):b(dx,yy+3,2,1,c1)
            b(a+2,43,w+12,3,c3)
            if typ in [1,2,3]:
                for j in range(7):
                    u=xx+1+j*((w-1)//7)
                    b(u,48,(w//7),6,c3 if j%2==0 else '#fff2c2');b(u,53,(w//7),2,c1)
            o(37,21,30,30,4,ink);o(39,23,26,26,3,'#ffc969')
            o(40,24,24,24,2,c1)
            img.alpha_composite(dict(icons)[sym].resize((23,23),Image.Resampling.NEAREST),(x+40,y+24))
            if k==3:
                o(31,7,42,15,3,ink);o(33,9,38,10,2,c1)
                for j in range(3):five(x+40+12*j,y+14,2,'#ffe877')
                for side in (2,83):
                    o(side,64,17,16,2,ink);b(side+2,66,13,12,c1);b(side+2,67,13,4,c3)
                    b(side+6,71,5,5,c2)
    save('buildings')
shops()

def ferry():
    canvas(74,48)
    octo(11,12,18,23,3,ink);box(13,14,14,18,'#c65143');box(14,14,6,17,'#ff9253')
    box(14,17,12,5,'#fff1b6');box(12,10,16,4,ink)
    for x,y,r in [(19,8,4),(13,5,4),(7,3,3)]:
        oval(x,y,r,r,'#cbc4c1');oval(x-1,y-1,r-1,r-1,'#fff6d1')
    octo(25,14,33,24,4,ink);box(27,16,29,18,'#f6cc81')
    octo(23,11,37,7,3,ink);box(25,13,33,3,'#ff7750')
    for x in [30,38,46]:
        octo(x,19,7,10,1,ink);box(x+1,20,5,7,'#377ea4');box(x+1,20,4,4,'#81e6df')
    box(39,1,2,12,ink);poly('#fa4f50',41,1,57,4,41,9);box(43,4,5,2,shine)
    poly(ink,1,30,73,30,62,45,14,45,5,39)
    poly('#3a4269',5,32,68,32,60,42,15,42,9,38)
    box(7,32,61,3,'#ff8556');box(9,32,56,1,shine)
    for x in range(16,61,9):oval(x,38,2,2,ink);box(x-1,37,2,2,'#ffd468')
    for x in [4,10,14,45,52,58,63]:box(x,43+rand(0,3),rand(2,8),1,'#c2ffec')
    save('boat')
ferry()

# Six guests for the marble kitchen. The paws sit on a shared brass rail.
# Sprite columns are hungry, chewing and content. Cheeks and headwear vary
# per guest so they can be recognised at the tiny size on the menu.
@icon('bowl')
def _():
    for x in (6,12,17):
        line('#ffdfad',x,6,x+2,4,x+1,2)
    oval(12,13,11,6,ink);oval(12,12,9,4,'#ffe4a7')
    for x,y,c in [(6,11,'#f9902c'),(12,9,'#f24465'),(17,11,'#6bd965'),(12,12,'#fff975')]:
        oval(x,y,3,3,ink);oval(x,y-1,2,2,c);dot(x-1,y-2,shine)
    poly(ink,0,12,25,12,21,20,17,22,17,24,8,24,8,22,4,20)
    poly('#ae3656',2,14,22,14,20,19,16,21,9,21,5,19)
    box(3,14,19,2,'#ffce75');box(5,16,14,2,'#ff775f');box(10,22,6,1,'#f7b468')
    box(6,16,3,2,'#ffe8ac');box(11,17,4,3,'#ffef9e')
atlas()

def hungry():
    global img,d
    sheet=Image.new('RGBA',(3*110,6*66))
    for typ,(low,body,hi,trim,spot,accent) in enumerate([
      ('#c45d3e','#ff9e3b','#ffdc69','#fa723c','#ffcf8f','#ff5636'),
      ('#267665','#4fb78d','#9ae7ac','#187256','#ecffcd','#aed747'),
      ('#734a6c','#ac7686','#efaba6','#5c3e64','#ffe6b7','#6df0ec'),
      ('#c05c87','#ff9eb0','#ffe1bd','#ea639d','#fff0d6','#ffef64'),
      ('#3d518f','#72a4dd','#c5fff7','#4952ab','#e4f4ff','#70ebff'),
      ('#80622e','#f4b339','#fff982','#9b5045','#fff5c5','#ee4866')]):
        for frame in range(3):
            canvas(110,66)
            # Outer silhouette, triangular ears, shadow under chin
            for x,side in [(14,1),(95,-1)]:
                poly(ink,x,31,x+side,8,x+side*5,4,x+side*26,16,x+side*31,31)
                poly(low,x+side*3,28,x+side*3,10,x+side*6,7,x+side*24,19)
                poly(hi,x+side*3,23,x+side*3,10,x+side*6,7,x+side*22,19)
                poly('#be4967',x+side*5,25,x+side*6,12,x+side*19,21)
                poly('#ff9e98',x+side*6,23,x+side*7,15,x+side*15,21)
            for x,y,w,h,q,c in [(11,18,88,44,10,ink),(21,13,68,48,10,ink),(29,11,52,50,9,ink),
                                (13,20,84,40,10,low),(22,15,66,39,8,hi),(30,13,50,40,7,hi),
                                (14,21,81,35,8,body),(26,17,58,32,6,body)]:
                octo(x,y,w,h,q,c)
            box(14,29,3,15,hi);box(18,24,2,5,hi);box(20,22,4,2,hi)
            for u in [0,1]:
                x=14+u*72
                for yy in [31,38]:box(x,yy,10,3,trim)
                if typ==2:oval(28+u*53,34,11,12,trim)
            for x,ht in [(40,7),(51,11),(62,7)]:octo(x,15,7,ht,2,trim)
            octo(26,39,58,20,7,spot);octo(40,31,30,27,8,spot)
            # cheeks, highlights, whiskers and eye poses
            for u,x in enumerate([32,77]):
                octo(x-8,40,15,5,2,'#f5767b');box(x-5,40,3,2,'#ffc4a6');box(x+1,40,2,2,'#ffc4a6')
                if frame==0:
                    octo(x-5,26,10,12,2,ink);box(x-3,26,4,4,'#ffffec');box(x,34,3,2,accent)
                elif frame==1:
                    line(ink,x-5,35,x+1,30,x+6,35,w=3)
                else:
                    poly('#ab2947',x-7,27,x-4,25,x,28,x+4,25,x+7,27,x+7,32,x,39,x-7,32)
                    poly('#ff4e60',x-6,28,x-3,26,x,29,x+4,26,x+6,28,x+6,31,x,37,x-6,31)
                    box(x-4,28,3,2,shine)
                xw=20+69*u;sign=1-2*u
                for yy in range(2):
                    line(ink,xw,38+yy*5,xw-sign*15,34+yy*8,w=3)
                    line(shine,xw,38+yy*5,xw-sign*14,34+yy*8)
            if frame==0:
                octo(37,39,36,20,7,ink);octo(40,42,30,14,5,'#792748')
                octo(44,49,22,7,3,'#fc7180');box(47,49,6,2,'#ffb49d')
                for a in (42,63):poly('#fffdf6',a,41,a+5,41,a+3,46)
            else:
                line(ink,42,43,46,47,51,47,55,43,59,47,64,47,68,43,w=3)
                if frame==1:octo(48,47,12,5,2,'#ff7798')
            octo(50,34,10,5,2,ink);box(53,38,4,3,ink);box(52,34,5,2,'#ee7561')
            if typ==0: # chef's toque
                for r,c in [(8,ink),(6,'#fff9da')]:
                    for x,y in [(45,10),(55,8),(64,10)]:oval(x,y,r,r,c)
                octo(42,11,26,10,2,ink);box(44,10,22,8,'#fff7dc')
                for x in (46,50,59,62):box(x,11,2,5,'#e2c0a3')
                box(44,16,22,3,accent);box(51,17,8,1,shine)
            if typ==1:
                line(ink,55,19,53,9,49,5,w=4)
                for x,y in [(43,6),(64,8)]:
                    oval(x,y,10,5,ink);oval(x,y,8,3,'#5bb739');box(x-4,y-2,8,2,'#c4ff75')
            if typ==2:
                octo(17,18,76,8,2,ink);box(19,20,72,4,accent);box(21,20,68,1,shine)
                oval(55,20,8,8,ink);oval(55,20,6,6,'#ffffe4')
                five(55,21,2,'#f07846')
            if typ==3:
                for m in [1,-1]:
                    poly(ink,68,15,68+10*m,6,68+16*m,7,68+14*m,21,68+8*m,23)
                    poly('#ea3a6a',68+2*m,15,68+11*m,8,68+13*m,9,68+12*m,20,68+8*m,20)
                    box(67+10*m,10,3,4,'#ffacc1')
                oval(68,15,6,6,ink);oval(68,15,4,4,accent);box(66,12,4,2,shine)
            if typ==4:
                for x,y in [(46,10),(59,12)]:
                    oval(x,y,10,10,ink);oval(x,y,8,8,accent);oval(x-2,y-2,6,5,'#e3fff4')
                poly(ink,59,8,76,1,82,5,72,16)
                poly('#8fe4ff',63,9,75,3,79,5,72,13);sparkle(75,6,'white')
            if typ==5:
                poly(ink,35,3,46,8,54,0,63,8,75,3,70,22,39,22)
                poly('#d57a30',38,7,47,11,54,3,62,11,72,7,68,19,41,19)
                box(41,12,28,5,'#ffe951');box(42,12,26,2,shine)
                oval(55,14,5,5,ink);oval(55,14,3,3,accent);box(53,12,3,2,shine)
            for x in [10,73]:
                octo(x,50,26,15,6,ink);octo(x+2,52,22,11,4,low)
                octo(x+3,51,20,10,4,'#fff2d5')
                for i in (9,15):box(x+i,58,2,4,low)
            sheet.alpha_composite(img,(110*frame,typ*66))
    sheet.save(art/'guests.png',optimize=True)
hungry()

# Stamped brass and painted tin toys. Each model has two animation frames.
@icon('key')
def _():
    for w,c in [(7,ink),(5,'#ba5234'),(3,'#ffbf3f'),(1,shine)]:
        line(c,6,20,16,10,w=w)
    for x,y in [(11,7),(19,14)]:
        oval(x,y,6,6,ink);oval(x,y,5,5,'#fba439');oval(x,y-1,4,4,'#ffe77d')
        oval(x,y,2,2,ink);box(x-2,y-4,3,1,'#fff9c9')
    line(ink,2,16,10,24,w=4);line('#ffb33d',2,16,10,24,w=2)
atlas()

def windups():
    bank=Image.new('RGBA',(48*6,48*4))
    brass=('#9f4333','#fc952f','#ffe274')
    rose=('#a83154','#ef5263','#ffb475')
    blue=('#3c4279','#328cbe','#77f4ff')
    leaf=('#12645c','#27bb79','#9bfeac')
    violet=('#502f77','#9956d1','#f5b8ff')
    cream=('#aa715d','#f4c18e','#fff7d5')
    def plate(x,y,w,h,pal,q=2):
        a,b,c=pal
        octo(x,y,w,h,q,ink);octo(x+1,y+1,w-2,h-2,max(0,q-1),a)
        octo(x+2,y+1,w-5,h-4,max(0,q-2),b)
        box(x+q,y+1,w-2*q,1,c);box(x+2,y+q,1,h-q-5,c)
    def roundel(x,y,r,pal):
        a,b,c=pal
        oval(x,y,r,r,ink);oval(x,y,r-1,r-1,a)
        oval(x-1,y-1,r-2,r-2,b);oval(x-1,y-2,r-3,max(1,r-4),c)
        box(x-2,y-3,2,1,'#fffcdc')
    def train(x,y,r,pal):
        roundel(x,y,r,pal)
        oval(x,y,2,2,ink);box(x,y-1,2,2,'#f7bc4e')
        if frame:line(ink,x-2,y+1,x+1,y-2)
        else:line(ink,x-2,y-1,x+2,y+1)
    def wind(x,y):
        box(x-1,y-1,4,9,ink);box(x,y-1,2,8,'#ffa934')
        for xx in (x-3+frame,x+4-frame):
            oval(xx,y,4,4,ink);oval(xx,y,3,3,'#ffc34e');oval(xx,y,1,1,ink)
            box(xx-1,y-3,2,1,shine)
    def eye(x,y):
        octo(x-2,y-2,5,6,1,ink);box(x-1,y-2,2,2,'white')
    for k in range(12):
      for frame in range(2):
        canvas(48,48)
        if k==0: # duck
            wind(29,17)
            poly(ink,28,24,43,19,40,29,32,32);poly('#fa9922',30,25,41,21,36,29)
            plate(9,22,30,16,brass,6)
            roundel(15,16,10,brass)
            plate(1,16,11,6,rose,2);eye(13,15);box(17,20,4,2,'#fa8353')
            roundel(25,28-frame,6,cream)
            for x in (14,31):train(x,38,5,rose)
        elif k==1: # locomotive
            wind(32,8)
            plate(6,14,10,14,rose);plate(4,11,14,6,brass)
            plate(20,12,21,23,blue,4);plate(17,10,27,6,rose)
            plate(25,17,11,10,blue);box(27,19,6,5,'#c4fffb')
            plate(6,22,22,13,rose,3);plate(3,30,40,7,brass,2)
            for x in (11,24,36):train(x,37,6,blue)
            line('#fff3c4',10,38+frame,34,36+frame,w=2)
            oval(12+frame*4,6-frame*2,3,3,'#e9ffe4');box(8,4,4,2,'white')
        elif k==2: # striped fish
            wind(22,9)
            poly(ink,29,25,43,12+frame*3,45,12+frame*3,45,38-frame*4,41,38-frame*4)
            poly('#ea6550',32,25,43,16+frame*3,43,35-frame*4)
            poly(ink,8,19,16,9,28,9,32,22);poly('#ffb847',10,19,16,11,27,11,29,19)
            plate(4,15,32,23,blue,9)
            for i in [19,25]:box(i,17,3,18,'#a2ffdf');box(i+2,17,1,18,'#3b64a7')
            roundel(13,24,6,cream);eye(13,23)
            poly(ink,18,27,32,24,27,34);poly('#fbd04a',22,28,29,26,26,32)
            plate(3,28,7,5,rose,1)
        elif k==3: # robot
            wind(23,5)
            for x in (8,39):roundel(x,19,5,brass)
            plate(9,10,30,18,leaf,4);plate(12,13,24,12,blue,3)
            box(14,15,20,8,'#212541')
            for x in (17,27):box(x,17+frame,4,4-frame,'#afffea')
            for i,x in enumerate([6,36]):
                plate(x,26+i*3-3*frame,7,10,brass);roundel(x+3,35+i*3-3*frame,4,rose)
                plate(13+i*13,36+(1-i)*frame*2,10,7,blue)
            plate(12,27,24,13,leaf);roundel(23,32,5,brass)
        elif k==4: # hot air balloon
            roundel(23,18,16,rose);oval(23,18,7,14,'#f4ad42')
            oval(23,16,4,12,'#ffe987')
            for x in (15,30):line(ink,x,29,x+(2 if x==15 else -2),38,w=2)
            plate(15,34,17,10,brass);wind(34,31+frame)
            plate(8,16,32,7,rose)
            five(23,19,2,'#fff8a4')
        elif k==5: # little ship
            wind(14,17)
            box(22,5,3,27,ink)
            poly(ink,25,5,43,24,25,24);poly('#fff4b4',26,9,39,22,26,22)
            poly(ink,22,12,10,25,22,25);poly('#ee5c57',21,15,14,23,21,23)
            poly('#ff5e4b',24,3,36,5,24,9)
            plate(10,24,28,11,cream)
            poly(ink,2,28,46,28,36,42,12,42);poly('#2f76ac',6,30,42,30,35,40,13,40)
            box(7,30,34,2,'#6ee4f9')
            for x in (15,24,33):roundel(x,34,3,brass)
            for x in range(7+frame*4,37,7):box(x,41,5,2,'#8ce7fe')
        elif k==6: # carousel
            wind(23,7)
            for x in (9,22,35):plate(x,16,4,24,brass,1)
            plate(4,37,40,6,violet)
            for x,hh in [(9,frame),(26,1-frame)]:
                plate(x,24+hh*3,13,9,cream)
                roundel(x,22+hh*3,4,cream);dot(x,22+hh*3,ink)
                box(x+5,23+hh*3,4,4,'#ff6776')
            poly(ink,2,19,22,8,26,8,45,19,45,22,2,22)
            poly('#9e3d9a',4,19,22,10,26,10,42,19)
            poly('#ff9bc1',14,18,23,10,31,18)
            plate(2,17,44,6,rose);five(23,17,2,shine)
        elif k==7: # rocket
            wind(34,20)
            for m in (-1,1):
                a=24+m*7
                poly(ink,a,19,a+m*10,32,a+m*10,40,a,36)
                poly('#e44762',a,22,a+m*8,32,a+m*8,37,a,34)
            poly(ink,16,31,24,47-frame*4,32,31);poly('#ffa53c',18,33,24,45-frame*4,30,33)
            poly(ink,14,15,21,3,27,3,34,15,33,34,15,34)
            poly('#ecd2b6',16,15,22,5,26,5,32,15,31,32,17,32)
            poly('#ff6551',16,15,22,5,26,5,32,15)
            box(18,15,4,14,'#fff5d4');roundel(24,21,7,blue);plate(14,29,20,6,violet)
        elif k==8: # glasshouse
            wind(24,6)
            plate(5,24,38,18,leaf,4)
            plate(10,9,28,28,blue,9)
            oval(23,22,10,11,'#c4faea')
            line('#40854d',24,30,23,17,w=3)
            for xx in (19,28):oval(xx,25,3,2,'#61c949')
            roundel(23,18,6,rose);five(23,18,2,shine)
            plate(3,31,42,8,brass);roundel(23,35,6,leaf)
            for x in (9,34):train(x,38,5,blue)
        elif k==9: # orrery
            wind(16,31)
            plate(7,35,34,8,violet);plate(20,24,8,16,brass)
            for r,c in [(17,ink),(16,'#ffc858'),(15,'#f87931')]:d.ellipse((23-r,19-r,23+r,19+r),outline=c)
            roundel(23,19,10,violet)
            line(ink,2,29,44,9,w=5);line('#fdb55d',3,29,43,9,w=2)
            roundel(35-2*frame,9+frame*3,6,blue);roundel(10+frame*3,30,5,rose)
            sparkle(19,15,'white');five(22,36,2,'#fff785')
        elif k==10: # levitating clock
            for dx in (-1,1):
                poly(ink,24,18,24+dx*23,10+5*frame,24+dx*22,25,24,37)
                poly('#a2edff',24,21,24+dx*21,13+5*frame,24+dx*20,24,24,34)
                for j in range(2):box(2 if dx<0 else 39,19+j*4,7,2,ink)
            wind(24,6);plate(12,9,24,30,brass,7)
            roundel(24,22,13,brass);oval(24,22,9,9,ink);oval(24,22,8,8,'#edffdb')
            line(ink,24,16,24,22,29+frame,22+4*frame,w=2);oval(24,22,2,2,'#cf4858')
            roundel(24,38,6,blue)
        elif k==11: # the wishing tower
            for x in (4,31):
                plate(x,15,12,26,violet)
                poly(ink,x-2,16,x+6,3,x+14,16);poly('#ff9250',x+1,14,x+6,6,x+11,14)
                box(x+4,20,4,9,'#ffe791')
            wind(24,6);plate(13,12,22,28,brass,5)
            plate(2,33,44,10,violet)
            roundel(24,23,13,violet);five(24,23,5,ink);five(24,23,4,'#ffd541');five(24,22,2,shine)
            roundel(24,37,5,blue)
            for x in (4+frame,43-frame):sparkle(x,6+frame*2,shine)
        bank.alpha_composite(img,((k%6)*48,((k//6)*2+frame)*48))
    bank.save(art/'toys.png',optimize=True)
windups()

# Seaside shift, six original backdrops and a travelling crew.
@icon('fan')
def _():
    for i in range(4):
        def rot(x,y):
            for k in range(i):x,y=-y,x
            return 13+x,13+y
        poly(ink,*[rot(*p) for p in [(0,0),(-4,-5),(-3,-11),(3,-12),(4,-7),(2,-1)]])
        poly(['#75fff1','#ffd86f','#83e8ff','#ff9984'][i],*[rot(*p) for p in [(0,0),(-3,-5),(-2,-10),(2,-10),(2,-6),(1,-2)]])
        line('white',*rot(-1,-9),*rot(-1,-5))
    oval(13,13,4,4,ink);oval(13,13,2,2,'#ffca46')

@icon('shell')
def _():
    for i in range(5):
        x=4+4*i;y=11-abs(2-min(2,abs(i-2)))*3
        oval(x,y+2,4,5,ink)
    for i in range(5):
        x=4+4*i;y=11-abs(2-min(2,abs(i-2)))*3
        oval(x,y+2,3,4,'#ffb0c3');line('#f97292',x,y+2,12,20,w=2)
        box(x-1,y,2,2,shine)
    octo(2,13,22,10,4,ink);octo(4,14,18,7,3,'#e46b88')
    oval(13,14,6,6,ink);oval(13,14,5,5,'#bbdafc');oval(12,13,4,4,'#fff7fd')
    box(11,10,3,2,'white');box(15,16,2,1,'#a486e3')
    box(7,20,12,2,'#ffbec0')

@icon('citrus')
def _():
    oval(12,15,10,10,ink);oval(12,15,9,9,'#e45b2d')
    oval(11,14,8,8,'#ffa421');oval(10,13,6,6,'#ffd63a');box(6,9,4,3,shine)
    poly(ink,11,6,16,1,24,1,20,7,15,9);poly('#70db62',13,6,17,2,22,2,19,6,15,7)
    box(11,1,2,6,'#78403a');dot(17,16,'#db532a');dot(15,19,'#db532a')

@icon('jelly')
def _():
    for i in [5,11,18]:
        line(ink,i,10,i+2,16,i,20,i+3,24,w=5)
        line('#cf85ff',i,12,i+2,16,i,20,i+3,24,w=2)
    octo(1,2,24,15,6,ink);octo(3,4,20,12,4,'#8c3ac0')
    octo(4,4,18,9,4,'#d57ef5');box(8,5,7,2,'#ffc4eb');box(6,7,3,2,'white')
    box(7,11,3,4,ink);box(16,11,3,4,ink)
    box(8,11,1,1,shine);box(17,11,1,1,shine)

@icon('treasure')
def _():
    octo(1,4,24,19,4,ink);octo(3,6,20,15,2,'#9b3939')
    box(3,6,19,5,'#ff8250')
    for x in [5,18]:box(x,5,3,16,'#ef952a');box(x+1,6,2,10,'#fff17b')
    box(2,12,22,2,ink);box(2,13,22,1,'#f5be38')
    octo(8,10,10,9,3,ink);octo(9,11,8,7,2,'#ffda52');box(12,13,2,3,ink);sparkle(18,5,shine)

@icon('beacon')
def _():
    poly(ink,8,9,17,9,21,23,4,23);poly('#fff9d4',9,10,16,10,19,21,6,21)
    box(7,15,11,4,'#f94444')
    octo(5,4,16,10,2,ink);box(8,6,10,5,'#ff9929');box(11,5,4,7,'#fffaa8')
    poly(ink,3,6,13,0,23,6);poly('#ff6049',7,5,13,2,19,5)
    for x in (1,20):box(x,9,5,2,'#ffe262')
    octo(3,21,20,4,1,'#244a79');box(5,21,14,2,'#89ebfe')
atlas()
seapal=[
 ('#0f263e','#173553','#23516a','#286578','#388189','#4fa6ad','#eeb86c','#a0fbec'),
 ('#201835','#36224e','#443062','#644570','#924e82','#b9698e','#ffab9d','#fcd6c2'),
 ('#12272d','#183e41','#274b45','#335e43','#5c724b','#749150','#f5b643','#b1ef71'),
 ('#131337','#151845','#202457','#333075','#604585','#9e61b1','#7987ff','#f7b6ff'),
 ('#23192e','#362338','#553141','#743b44','#894d43','#ad6948','#ffd37c','#ffa767'),
 ('#121738','#232751','#283760','#304a78','#486595','#5589bb','#67bbfc','#fffb94')]
def ocean_town():
    canvas(800,450)
    gradient(0,0,800,261,['#3688b3','#51c8e6','#9cebf4','#fffacb'],3)
    gradient(0,255,800,195,['#74e0d4','#2ca4c8','#26599e'],4)
    for j in range(25):
        xx=rand(-40,800);yy=rand(27,235)
        for k in range(8):
            R=rand(11,26);x=xx+rand(-45,40)
            oval(x,yy,R,R//2,'#a8d5e2');oval(x-2,yy-6,R,R//2,'#fff3d8')
        box(xx-35,yy+7,70,3,'#d7f3ec')
    for j in range(9):
        x=rand(-50,770)
        poly('#258394',x,258,x+36,218,x+79,202,x+96,220,x+178,259)
        poly('#51ae93',x+9,247,x+36,218,x+79,201,x+87,214,x+56,211,x+37,233)
    for x,y in [(17,171),(782,267),(520,211)]:
        box(x-10,y-77,20,80,ink);box(x-8,y-75,16,76,'#ffe2a2')
        for j in range(3):box(x-8,y-24*j-22,16,11,'#dc483d')
        box(x-15,y-87,30,23,ink);box(x-12,y-85,24,17,'#ffcc55')
        box(x-5,y-83,10,14,'#ffffd4')
        poly(ink,x-16,y-87,x,y-104,x+16,y-87);poly('#ff5e49',x-11,y-89,x,y-101,x+11,y-89)
        for yy in (y,y+18,y+31):
            oval(x,yy,40,24,'#2d778f');oval(x,yy-5,35,16,'#65ab69')
    for j in range(547):
        x=rand(0,799);y=rand(261,440)
        box(x,y,rand(2,19),rand(1,2),pick(['#4aabca','#a2f1df','#3e86b6','#74cdd3']))
    for k in range(30):
        x=rand(-27,835);y=rand(389,433);h=rand(27,165)
        box(x,y-h,7,h,'#522f43');box(x+1,y-h,2,h,'#a95644')
        line('#75404d',x+4,y-h+5,x+22,y-h+12,x+56,y-h-2,w=2)
        for j in range(3):
            xx=x+9+j*12;yy=y-h+9+j
            poly(pick(['#fa5a47','#fede72','#5ddcd7']),xx,yy,xx+5,yy+11,xx+10,yy+2)
    box(0,414,800,36,'#884948')
    for i in range(4):
        box(0,415+i*9,800,6,'#b56c4d');box(0,415+i*9,800,1,'#f8b86f')
        for j in range(8):box(rand(0,799),415+i*9,2,7,ink)
    save('seacity')
ocean_town()

def seascape(i):
    rng.seed(85241+i)
    canvas(468,337)
    a,b,c,e,f,m,g,h=seapal[i]
    gradient(0,0,468,337,[a,c,e if i in (0,5) else c,b,a],4)
    if i in (0,5):
        oval(317,75,42,42,m);oval(317,75,38,38,f)
        for j in range(20):
            x,y=rand(-19,480),rand(22,113)
            for k in range(4):oval(x+rand(-15,25),y,rand(12,27),rand(4,12),c)
            box(x-31,y+5,68,4,e)
        for j in range(5):
            x=-56+j*118
            poly(b,x,165,x+38,112,x+78,89,x+107,121,x+130,132,x+166,165)
            line(c,x+3,159,x+38,112,x+78,89,x+107,121,x+130,132,w=5)
        gradient(0,152,468,180,[e,c,b,a],3)
        for j in range(300):
            x=rand(0,468);y=rand(154,325)
            box(x,y,rand(3,23),1,pick([b,c,e,f] if y<205 else [b,c,a]))
        if not i:
            for x,y,r in [(21,140,49),(125,155,35),(357,150,38),(447,134,57)]:
                poly(b,x-25,y,x-15,y-r-25,x+15,y-r-25,x+25,y)
                poly(f,x-20,y,x-13,y-r-23,x+8,y-r-23,x+14,y)
                poly(c,x-22,y-r-17,x,y-r-35,x+22,y-r-17)
                box(x-6,y-17,12,17,b);box(x-3,y-48,7,11,b)
                for k in range(4):
                    angle=pi*.5*k+r;u=y-r-13
                    x1=x+round(r*cos(angle));y1=u+round(r*sin(angle))
                    line(b,x,u,x1,y1,w=4)
                    line(m,x+round(.42*r*cos(angle)),u+round(.42*r*sin(angle)),x1,y1,w=8)
                oval(x,y-r-13,6,6,b);oval(x,y-r-13,3,3,m)
            for x in range(-15,485,28):
                box(x,262,9,25,b);box(x-1,260,14,5,c)
                line(b,x+5,263,x+14,269,x+24,268,x+34,263,w=2)
        else:
            for x,y in [(406,161),(47,148)]:
                poly(a,x-34,y,x-19,y-116,x+18,y-116,x+35,y)
                poly(f,x-29,y,x-17,y-113,x+12,y-113,x+24,y)
                for k in range(3):
                    w=26-3*k
                    box(x-w,y-31*k-23,w*2,15,b)
                    box(x-5,y-31*k-20,9,11,a)
                octo(x-25,y-131,50,34,4,a)
                box(x-20,y-127,40,25,e);box(x-10,y-126,20,23,m)
                poly(a,x-29,y-130,x,y-162,x+29,y-130)
            # silhouette of a whale sounding in the turquoise surf
            oval(212,228,91,34,e);oval(203,234,79,26,c)
            poly(e,260,238,319,197,339,178,344,183,318,231,249,256)
            poly(e,340,191,324,167,302,160,320,160,344,171,359,151,383,150,361,168,343,196)
            oval(150,224,6,5,a);box(148,221,3,2,m)
            for k in range(15):line(b,148+6*k,239,150+6*k,251)
            for j in range(19):box(rand(127,276),rand(255,266),rand(3,17),1,f)
    if i==1:
        for xx in range(0,480,83):
            poly(e,xx,17,xx+33,17,xx-44,250,xx-123,283)
        for j in range(16):
            x=rand(-10,478);y=rand(189,285);r=rand(17,42)
            oval(x,y,r,r//2,b);oval(x,y-4,r,r//2,e)
            for k in range(5):
                cx=x+rand(-11,11)
                cy=y-rand(13,95)
                line(b,x,y-13,cx,cy,w=4);line(f,x-1,y-13,cx-1,cy,w=2)
                oval(cx,cy,4,5,m)
        for x,y,r in [(48,113,33),(407,81,45),(289,244,25),(96,258,32)]:
            for k in range(7):
                u=(k-3)*.35;x1=x+round(r*sin(u));y1=y-round(r*cos(u))
                oval(x1,y1,11,14,b);oval(x1-1,y1-1,8,10,f)
                poly(f,x1-9,y1,x1+9,y1,x,y);line(c,x,y,x1,y1,w=2)
            oval(x,y,14,9,b);oval(x,y-5,11,11,m);oval(x-3,y-9,4,3,g)
    if i==2:
        for x in range(5,468,36):
            for z in range(10):
                y=rand(4,89);xx=x+rand(-25,25)
                oval(xx,y,rand(15,28),13,b);oval(xx,y-7,20,13,e)
            for yy in range(14,168,10):
                dx=x+round(8*sin(yy*.08))
                line(f,dx,yy,dx+3,yy+11,w=2)
                if rand(0,2)==0:
                    oval(dx+6,yy,6,4,m)
                    if rand(0,1):oval(dx,yy+7,5,5,f);box(dx-3,yy+3,3,2,g)
        for x in [-13,388]:
            for y in range(175,315,49):
                octo(x,y,89,47,3,a);box(x+2,y+2,85,43,f)
                for yy in range(y+4,y+44,10):box(x+5,yy,79,7,c);box(x+5,yy+1,77,2,e)
                for dx in [x+1,x+79]:box(dx,y+2,8,41,b)
        for x,y,r in [(52,234,31),(413,221,42),(145,264,17)]:
            oval(x,y,r,r,a);oval(x,y,r-2,r-2,f);oval(x,y,r-6,r-6,e)
            for k in range(8):
                u=k*pi/4;line(f,x,y,x+round((r-6)*sin(u)),y+round((r-6)*cos(u)),w=3)
            oval(x,y,5,5,m)
    if i==3:
        for j in range(600):
            x=rand(22,447);y=rand(17,310)
            dot(x,y,pick((c,e,f,b,b)))
        for x in (0,432):
            for j in range(14):
                xx=x+rand(-29,32);yy=rand(28,311)
                oval(xx,yy,rand(18,58),rand(22,47),a)
                oval(xx,yy-7,rand(12,24),24,b)
        for x,y,r in [(43,122,41),(152,57,20),(408,214,35),(295,134,17),(154,283,43)]:
            for offset in range(-r+5,r-4,9):
                pts=[]
                for j in range(28):pts.extend([x+offset+round(5*sin(j*.26+offset)),y+3*j])
                line(e,*pts,w=3)
            oval(x,y,r,r,e);oval(x,y-4,r-3,r-4,f);oval(x-r//4,y-10,r//2,r//2,e)
            box(x-r,y,2*r,r+4,b)
            for xx in range(x-r+5,x+r,10):oval(xx,y,5,5,e)
    if i==4:
        for x in range(-10,472,23):
            box(x,0,22,310,b);box(x+1,0,3,310,c)
            for y in range(49,301,62):
                box(x+9,y+2,4,4,a);dot(x+10,y+2,e)
                box(x+6,y+9,1,35,c)
        for x in [32,436]:
            oval(x,103,61,61,a);oval(x,103,58,58,e);oval(x,103,52,52,a);oval(x,103,48,48,'#184958')
            oval(x-12,90,24,20,'#236272')
            for k in range(12):oval(x+round(54*sin(k*pi/6)),103+round(54*cos(k*pi/6)),2,2,a)
        for x in (0,103,349,456):
            box(x,11,15,300,a);box(x+3,11,7,300,c)
            for k in range(5):box(x-3,60+50*k,23,5,e)
        for j in range(267):
            x=rand(0,467);y=rand(229+int(34*sin(x*.022)**2),300)
            oval(x,y,9,5,a);oval(x,y-1,8,3,e);box(x-5,y-4,7,2,f)
        for x in [18,384]:
            octo(x,195,70,57,5,a);octo(x+2,198,66,48,4,e)
            for xx in [x+5,x+57]:
                box(xx,198,7,47,m);box(xx+3,200,2,43,f)
            box(x,211,70,8,a);octo(x+24,204,20,22,3,a);octo(x+25,205,18,18,3,m)
            box(x+32,209,4,9,b)
    img.alpha_composite(Image.new('RGBA',img.size,(7,11,33,71)))
    src=Image.open(art/'deck2.png').convert('RGBA')
    img.alpha_composite(src.crop((0,0,468,18)),(0,0))
    for x in [0,460]:img.alpha_composite(src.crop((x,18,x+8,337)),(x,18))
    for y in (71,168):
        box(8,y,452,3,a);box(8,y,452,1,c)
        for x in range(9,457,12):box(x,y+1,4,1,m)
    save('sea'+str(i))
for i in range(6):seascape(i)

def sea_pics():
    canvas(250,456)
    for k in range(6):
        src=Image.open(art/('sea'+str(k)+'.png')).crop((8,23,460,282)).resize((250,76),Image.Resampling.NEAREST)
        for x in range(250):
            fade=min(1,(x/160)**1.5)
            for y in range(76):
                col=src.getpixel((x,y))
                nxt=tuple(min(255,int(.92*w*(1-fade)+v*fade*1.7)) for w,v in zip(ImageColor.getrgb(seapal[k][1]),col))
                dot(x,y+k*76,nxt)
        for i in range(14):sparkle(rand(128,244),rand(5,67)+k*76,seapal[k][6+i%2])
    save('seastops')
sea_pics()

def sea_crew():
    canvas(264,352)
    for n in range(6):
      for h in range(2):
        for j in range(4):
            x=44*n;y=44*(h*4+j)+1
            cat(x,y,[1,4,0,2,5,3][n],j,False,j==3)
            def B(a,b,w,l,c):box(x+a,y+b,w,l,c)
            def P(c,*pts):poly(c,*[(v+x if i%2==0 else v+y) for i,v in enumerate(pts)])
            def O(a,b,r,k,c):oval(x+a,y+b,r,k,c)
            def Q(a,b,w,l,r,c):octo(x+a,y+b,w,l,r,c)
            if n==0:
                Q(9,3,25,9,3,ink);Q(11,4,21,7,2,'#ffefc7')
                B(10,8,23,3,'#388cd4');B(10,12,23,2,ink)
                Q(17,0,10,11,4,ink);O(21,5,3,3,'#f48e36')
                B(21,2,2,6,shine);B(19,4,6,2,shine)
                P('#3782cf',27,29,39,26,35,31,42,34,25,33)
            if n==1:
                for k in range(5):
                    qx=10+4*k;qy=6+abs(k-2)*2
                    O(qx,qy,4,4,ink);O(qx,qy-1,3,3,'#ff9bbf')
                    B(qx-2,qy-3,3,1,shine)
                O(18,10,5,5,ink);O(18,10,4,4,'#addcff');O(17,9,2,2,'#fff8f1')
                for k in range(5):O(13+4*k,29+(2-abs(2-k)),2,2,'#fdedd8')
            if n==2:
                Q(10,2,24,10,4,ink);Q(11,3,22,9,3,'#ffbd48')
                B(11,8,22,3,'#fa5751')
                Q(3,10,38,5,2,ink);B(5,11,34,2,'#ffed86')
                O(29,7,6,6,ink);O(29,7,5,5,'#ff8435');B(27,4,3,2,'#ffed66')
                P('#62d06a',30,4,33,0,39,0,37,3)
            if n==3:
                Q(6,1,32,12,6,ink);Q(8,2,28,10,5,'#ac5adc')
                Q(12,3,15,5,2,'#fc9bf7');B(15,4,5,2,'#ffebe4')
                for qx in (6,33):
                    Q(qx,9,5,16,2,ink);B(qx+1,9,3,13,'#ee94fc');O(qx+2,22-j%2,3,3,'#98eeff')
                for qx in [11,16,21,26,31]:O(qx,11,3,2,'#994fba')
            if n==4:
                P(ink,6,4,13,6,20,0,26,0,32,5,39,3,34,13,10,13)
                P('#49344e',9,6,15,8,20,2,25,2,31,8,36,5,33,11,12,11)
                B(12,10,21,2,'#ffac45')
                five(x+22,y+6,2,'#ffdf69')
                B(4,13,36,2,'#66333a')
                for qx in [14,28]:
                    O(qx,17,6,6,ink);O(qx,17,5,5,'#db883e');O(qx,17,4,4,'#2e698a')
                    B(qx-3,15,4,2,'#72f8f6');B(qx-2,14,1,2,'#fffacd')
            if n==5:
                for qx in [4,32]:
                    O(qx+2,14,6,7,ink);O(qx+2,14,5,6,'#268ac0');O(qx+2,13,3,4,'#8cf7ea')
                Q(9,1,26,11,5,ink);Q(10,2,24,10,5,'#45a3ce')
                P(ink,13,5,1,1,3,6,9,9,13,9);P('#6fe4e2',11,6,2,2,6,6,11,8)
                O(30,7,2,2,ink);B(17,8,9,2,'#92f1e5')
                B(16,11,18,2,'#f9fcd8');B(17,3,6,2,'#9cffee')
            if h==1:
                B(13,31,18,3,'#4a7bd8');B(19,31,6,6,'#434164')
                B(20,31,4,4,'#ffc847');B(21,31,2,2,'#fffde6')
    save('seacats')
sea_crew()

# Crystal mines. Each layer has hand-picked rock and gem palettes. Pull
# three fractured copies from the same seed to keep the cracks registered.
@icon('gem')
def _():
    poly(ink,7,1,17,1,24,10,20,22,9,25,1,14)
    poly('#773fbb',8,3,16,3,22,10,18,21,10,23,3,14)
    poly('#d763fa',8,3,16,3,11,12,3,14)
    poly('#ff94f7',16,3,22,10,11,12)
    poly('#a743ea',11,12,22,10,18,21)
    line('#ffd5ff',4,13,9,4,16,4,11,12,9,21)
    box(8,6,3,4,'#fff9e9');sparkle(16,9,'#ffeedd')
@icon('mine')
def _():
    for x,y,w,h in [(1,17,12,7),(5,8,14,13),(12,12,13,12)]:
        octo(x,y,w,h,3,ink);octo(x+1,y+1,w-2,h-2,2,'#594571');box(x+2,y+1,w-4,2,'#8b79a6')
    for x,y in [(8,14),(17,18),(13,19)]:
        poly(ink,x-5,y,x,y-9,x+4,y+1,x,y+5)
        poly('#9338b8',x-3,y,x,y-6,x+3,y+1,x,y+3);line('#ff9bef',x-2,y,x,y-5)
    poly(ink,7,12,13,2,17,1,19,7,14,17)
    poly('#39aeed',9,12,14,3,16,3,17,7,14,15)
    line('#92fff7',10,11,14,5,16,4);sparkle(13,5,shine)
@icon('shard')
def _():
    for x,y in [(5,6),(16,4),(16,15),(4,16)]:
        poly(ink,x-3,y+5,x+2,y-3,x+7,y,x+5,y+8)
        poly('#299fc1',x-1,y+4,x+2,y-1,x+5,y+1,x+4,y+5)
        line('#d6ffff',x+1,y+3,x+3,y)
    sparkle(11,13,shine)
@icon('drill')
def _():
    poly(ink,2,8,23,8,18,21,13,25,8,21)
    poly('#b9c0d9',5,10,21,10,14,23,10,20)
    for j in range(3):
        y=9+j*5;line(ink,4+2*j,y,21-2*j,y+2,w=3);line('#645184',6+2*j,y,19-2*j,y+2)
    octo(1,1,24,11,3,ink);octo(3,3,20,7,1,'#ff9639')
    box(4,3,17,2,'#ffde57')
    for x in (5,12,19):line(ink,x,4,x-2,9,w=3)
@icon('geode')
def _():
    oval(13,13,12,12,ink);oval(12,13,10,10,'#69528b')
    oval(12,12,8,8,'#392950');oval(11,12,7,7,'#814fbc')
    five(12,13,4,'#542077');five(12,12,3,'#e67bff');five(12,12,2,'#ffec9d')
    for x,y in [(4,7),(20,13),(14,19)]:sparkle(x,y,'#fff5dc')
atlas()
oreColors=[
 ('#191629','#30203c','#51354a','#834751','#bf664d','#fe9e4b','#ffeb9b'),
 ('#0c1e34','#133750','#235468','#32717e','#37b6a2','#64ffb7','#dbffba'),
 ('#101335','#202449','#27406d','#3864a0','#559ee9','#8ef4f4','#ffffff'),
 ('#1d1236','#311e48','#492762','#663990','#bf57e0','#ff94fc','#fff8c9'),
 ('#281532','#471a37','#73243a','#963347','#e44b3a','#ff9032','#ffed79'),
 ('#161628','#24274d','#3c3978','#664992','#bd738a','#ffcd53','#ffffbe')]
def stone_crystal(x,y,w,h,tilt,pal):
    a,b,c,e,f,m,g=pal
    poly(a,x-w,y,x-w+tilt,y-h*2//3,x+tilt,y-h,x+w+tilt,y-h*2//3,x+w,y)
    poly(f,x-w+2,y-1,x-w+tilt+2,y-h*2//3,x+tilt,y-h+2,x+w+tilt-2,y-h*2//3,x+w-2,y-1)
    poly(m,x-w+2,y-3,x-w+tilt+2,y-h*2//3,x+tilt,y-h+2,x,y-3)
    poly(g,x+tilt,y-h+2,x+w+tilt-3,y-h*2//3,x-1+tilt,y-h//2,x-w+tilt+2,y-h*2//3)
    line(e,x+tilt,y-h//2,x+2,y-3)
    line(g,x-w+tilt+2,y-h*2//3,x-w+2,y-4)
def mining_tiles():
    global img,d
    tiles=Image.new('RGBA',(50*7,30*3*len(oreColors)))
    for k,pal in enumerate(oreColors):
      a,b,c,e,f,m,g=pal
      for n in range(7):
        canvas(50,30)
        if n==0: # rock
            octo(0,0,50,30,4,a);octo(1,1,48,27,3,c)
            octo(3,2,43,22,3,e);box(4,1,41,2,f)
            for j in range(12):
                x=rand(4,43);y=rand(3,22)
                box(x,y,rand(1,5),rand(1,3),pick((b,c,f)))
            box(3,5,2,13,f);box(5,25,37,1,b)
            for x,y in [(5,4),(42,18),(15,1)]:box(x,y,4,2,m)
        if n==1: # rich seam
            octo(0,0,50,30,5,a);octo(1,1,48,26,4,c)
            octo(2,2,45,24,3,e)
            for x,y,w,h,z in [(10,27,8,19,-2),(36,27,8,24,4),(26,27,9,26,-3),(19,27,7,19,1)]:
                stone_crystal(x,y,w,h,z,pal)
            box(6,24,37,2,b);sparkle(9,6,g)
        if n==2: # cache
            octo(0,0,50,30,4,a);octo(2,2,46,24,3,'#934539');box(4,2,41,7,'#e77842')
            box(5,3,39,2,'#ffdc75')
            for x in (4,39):
                box(x,2,6,25,'#f9a229');box(x+1,3,3,21,'#ffdb58')
                for y in (5,21):box(x+1,y,3,3,'#ad4d31')
            box(1,11,48,4,ink);box(1,13,48,1,'#ffd957')
            octo(17,9,16,13,3,ink);octo(19,11,12,9,2,'#ffd743')
            box(24,12,2,6,ink)
        if n==3: # burst cell
            octo(0,0,50,30,5,ink);octo(1,1,48,26,4,'#ab2847');octo(3,2,43,22,4,'#ec4750')
            for sign in [-1,1]:
                for off in (8,36):
                    line(ink,off,4,off+5*sign,13,off,23,w=4)
                    line('#ffc75b',off,4,off+5*sign,13,off,23,w=2)
            five(24,13,6,'#f57730');five(24,13,5,'#ffe92f');five(24,13,3,shine)
        if n==4: # armour
            octo(0,0,50,30,4,ink);octo(1,1,48,27,3,'#505074');octo(3,2,44,21,3,'#8487b0')
            box(4,2,40,2,'#e9dbf7');box(2,24,45,2,'#a1acd1')
            for x in (2,39):
                octo(x,2,9,24,2,'#363550');box(x+1,3,6,21,'#616790')
                for y in (4,19):box(x+2,y,4,4,ink);box(x+2,y,3,2,'#e7e3ff')
            for x in range(12,32,6):line('#aebded',x,6,x+6,20)
        if n==5: # relay
            octo(0,0,50,30,4,ink);octo(1,1,48,25,3,'#126d74');octo(2,2,46,21,3,'#15abaa')
            box(5,2,39,2,'#8afff6')
            for dx in [0,30]:
                for j in range(2):line(shine,dx+6,8+j*6,dx+10,12+j*6,dx+14,8+j*6,w=2)
        if n==6: # star fragment
            octo(0,0,50,30,5,ink);octo(1,1,48,26,4,'#4e3e73');octo(2,2,45,21,3,'#8e4aad')
            box(5,2,39,2,'#e3a9fc')
            for x in (8,39):
                five(x,14,3,'#592845');five(x,13,2,'#ffe55d')
            sparkle(35,6,'white')
        for l in range(3):
            if l>=1:
                z=0 if l==1 else 22
                line(a,11+z,1,15+z,4,12+z,8,19+z,14,14+z,21,14+z,26,w=2)
                line(a,16+z,18,8+z,19,6+z,23)
            if l==2:
                line(a,47,5,42,10,35,8,25,14,18,13,w=2)
                line(a,24,13,28,20,26,27,w=2)
            tiles.alpha_composite(img,(50*n,(k*3+l)*30))
    tiles.save(art/'stones.png',optimize=True)
mining_tiles()

def strata(k):
    rng.seed(93157+k)
    pal=oreColors[k];a,b,c,e,f,m,g=pal
    canvas(468,337)
    gradient(0,0,468,337,[a,b,c,b,a],4)
    for j in range(500):
        x=rand(0,467);y=rand(0,336)
        box(x,y,rand(1,13),1,pick([b,c,a]))
    for x in range(-22,470,16):
        h=rand(25,93)
        poly(a,x,5,x+9,h,x+19,0);poly(b,x+3,2,x+9,h-17,x+14,1)
        h=rand(212,322)
        poly(a,x,337,x+9,h,x+19,337);poly(c,x+6,337,x+9,h+8,x+14,337)
    for side in (0,1):
        for j in range(31):
            y=rand(-31,333);x=rand(0,32);r=rand(14,38)
            if side:x=468-x
            octo(x-r,y-r,2*r,2*r,rand(4,12),a)
            octo(x-r+3,y-r+3,2*r-9,2*r-8,6,b)
            box(x-r+9,y-r+6,2*r-17,3,c)
    for k0 in range(13):
        x=rand(8,457);y=rand(298,359)
        if k0<6:x=rand(0,60) if k0%2 else rand(403,467);y=rand(120,288)
        for z in range(3):stone_crystal(x+rand(-11,11),y,rand(7,13),rand(23,65),rand(-16,16),pal)
    for x in (9,438):
        for y in range(7,335,55):
            octo(x,y,22,62,3,a);box(x+2,y+2,17,55,c)
            box(x+5,y+3,3,53,e);box(x+1,y+6,19,8,a);box(x+1,y+6,19,2,f)
            box(x+9,y+9,4,4,e)
    for x in range(45,464,121):
        line(a,x,11,x,74,w=3);octo(x-9,67,19,24,4,a)
        octo(x-6,70,13,18,3,f);box(x-3,72,5,14,g)
        box(x-9,83,18,2,e);box(x-6,89,13,2,f)
        for j in range(7):dot(x+rand(-23,23),rand(62,109),m)
    img.alpha_composite(Image.new('RGBA',img.size,(8,6,30,87)))
    box(0,6,468,5,ink);box(0,9,468,1,m)
    for xx in range(0,468,12):box(xx,7,9,1,f)
    save('mine'+str(k))
for k in range(6):strata(k)

def guardians():
    global img,d
    bank=Image.new('RGBA',(150*3,61*6))
    for j in range(6):
      pal=oreColors[j];a,b,c,e,f,m,g=pal
      for z in range(3):
        canvas(150,61)
        octo(0,3,150,56,10,ink);octo(2,5,146,50,8,e);octo(5,9,140,43,7,c)
        box(13,6,124,3,f)
        for dx in (4,136):
            for dy in (11,42):
                oval(dx+4,dy+3,4,4,a);box(dx+2,dy,5,3,m)
        for x in [20,125]:
            box(x,9,4,42,b);box(x+1,10,2,40,e)
            stone_crystal(x+3,48,10,31,2,pal)
        for u in [-1,1]:
            x=75+u*28
            if j==0: # stone bun
                octo(x-13,16,27,32,6,ink);octo(x-11,18,23,26,6,e)
                box(x-7,19,14,4,f)
            if j==1: # sprout
                poly(a,x,33,x+u*24,4,x+u*8,2,x-u*9,18,x-u*10,28)
                poly(f,x,30,x+u*19,6,x+u*9,5,x-u*8,19,x-u*9,26)
                line(m,x-u*5,23,x+u*12,9,w=2)
            if j==2: # frost owl
                for dy in range(3):
                    xx=x+u*dy*4
                    octo(xx-11,12+dy*6,23,23,7,a);octo(xx-9,14+dy*6,19,19,5,f)
                    box(xx-6,15+dy*6,11,2,g)
            if j==3: # violet bat
                poly(ink,x,41,x+u*25,46,x+u*15,30,x+u*27,12,x+u*20,2,x-u*8,11)
                poly(f,x,38,x+u*19,42,x+u*10,29,x+u*22,13,x+u*18,6,x-u*5,15)
                line(c,x+u*17,10,x,25,x+u*12,38,w=2)
            if j==4: # sunshine horns
                poly(a,x-u*10,26,x+u*14,17,x+u*17,2,x+u*5,9,x-11*u,10)
                poly(f,x-u*8,23,x+u*12,16,x+u*14,7,x+u*7,11,x-9*u,13)
                line(m,x-u*7,18,x+u*10,14,w=2)
            if j==5:
                for i in range(3):
                    xx=x+u*(5+6*i);yy=20+abs(i-1)*8
                    line(f,x,33,xx,yy,w=4);five(xx,yy,4,ink);five(xx,yy,3,g)
        octo(43,8,64,44,12,a);octo(46,10,58,40,10,e)
        octo(50,12,50,34,8,f);box(58,12,34,2,m)
        octo(49,25,52,19,7,c);octo(54,30,42,15,5,b)
        for xx in (60,90):
            if z!=2:
                oval(xx,28,7,8,a);oval(xx,27,4,5,g);box(xx-1,26-z,3,5,a)
                box(xx-3,23,3,3,'white')
            else:
                line(a,xx-6,26,xx+6,30,w=4);line(a,xx-6,30,xx+6,26,w=4)
            box(xx-6,37,12,2,'#fe8478')
        poly(g,71,32,79,32,75,37)
        if z==1:octo(70,37,11,5,2,ink);box(73,39,5,2,'#ff5666')
        else:line(a,69,38,73,40,77,40,81,38,w=2)
        if j==0:stone_crystal(75,17,9,18,0,pal)
        if j==1:
            for dx in [66,84]:
                oval(dx,7,10,6,ink);oval(dx,7,8,4,m)
            box(74,5,3,12,g)
        if j==2:
            for dx in (57,92):
                poly(a,dx-6,15,dx-6,0,dx+7,14);poly(f,dx-4,14,dx-4,5,dx+4,14)
            sparkle(74,18,g)
        if j==3:
            for dx in (59,91):stone_crystal(dx,17,7,16,-3,pal)
        if j==4:five(75,10,5,ink);five(75,10,4,m);five(75,10,2,shine)
        if j==5:
            poly(ink,54,0,65,5,75,0,85,5,96,0,90,16,60,16)
            poly(m,58,4,66,8,75,2,84,8,93,4,89,13,62,13);oval(75,9,4,4,'#ff6270')
            box(62,12,26,2,g)
        for x in (39,100):
            octo(x,40+z,13,12,4,ink);octo(x+2,42+z,9,8,3,g);box(x+5,46+z,1,3,c)
        bank.alpha_composite(img,(150*z,61*j))
    bank.save(art/'guardians.png',optimize=True)
guardians()

# The station is rebuilt from four transparent layers. The engine and
# carriages are also used for mail runs along the assembly line.
@icon('ticket')
def _():
    for i,c in enumerate([ink,'#bc4732','#ffd95b']):
        octo(1+i*1,4+i,24-2*i,18-2*i,4-i,c)
    box(4,7,18,2,'#fff597');box(5,18,16,1,'#ef9544')
    for i in range(4):box(16,6+4*i,1,2,'#9b402f')
    for x in [1,23]:oval(x,13,2,2,ink)
    five(10,13,3,'#fa8655');five(10,13,2,'#a64853')
    box(18,11,2,5,'#d56139')
@icon('train')
def _():
    octo(3,1,20,21,5,ink);octo(5,3,16,17,4,'#dd4d41')
    octo(6,5,14,9,2,ink);box(7,6,12,6,'#77e3ff');box(9,6,3,4,'#fff9d4');box(12,6,2,6,ink)
    box(7,15,12,3,'#ffb541');box(7,15,3,3,shine);box(16,15,3,3,shine)
    for x in (6,16):octo(x,19,4,5,1,ink)
    box(1,23,24,2,ink);box(4,21,18,2,'#986454')
atlas()

def railway():
    canvas(616,134*4)
    # Scenery is drawn one stop at a time, then stitched with nearest pixels.
    bank=img
    tones=[
        ['#5970ad','#c681c0','#ffb383','#ffed94','#a86988','#7d4974','#493866','#28234b'],
        ['#5baec5','#7ddfe1','#ffe3a5','#fffad3','#75b6b0','#348c94','#327691','#2c426d'],
        ['#6d529c','#d2608c','#ff9465','#ffe57a','#ba6183','#934c7e','#663565','#39265a'],
        ['#101837','#292759','#654380','#ff9868','#494383','#3a3270','#291f52','#191732']]
    for j,cols in enumerate(tones):
        rng.seed(610)
        canvas(616,134)
        a,b,c,e,f,m,h,n=cols
        gradient(0,0,616,95,[a,b,c],2)
        oval(184,46,29,29,c);oval(184,46,23,23,e)
        if j==3:
            oval(184,46,21,21,'#ffebb6');oval(175,40,17,17,b)
        for i in range(33):
            x=rand(0,615);y=rand(14,72)
            for q in range(11):
                xx=x+rand(-39,39);r=rand(3,13)
                oval(xx,y,r,r//2,c if j!=3 else b)
                box(xx-r,y,r*2,4,b if j==3 else f)
            box(x-33,y+5,71,1,c if j!=3 else b)
        for i in range(7):
            x=-60+105*i;y=rand(18,54)
            poly(f,x-35,95,x+45,y+8,x+61,y+6,x+68,y,x+96,y+31,x+111,y+37,x+136,95)
            poly(m,x+22,95,x+68,y,x+69,y+17,x+67,y+27,x+84,95)
            poly(c,x+31,y+23,x+45,y+8,x+60,y+6,x+68,y,x+83,y+18,x+70,y+15,x+64,y+24,x+56,y+15,x+51,y+24,x+47,y+18)
        for i in range(43):
            x=rand(-25,611);y=rand(65,84);w=rand(13,39)
            box(x,y,w,30,m);poly(h,x-4,y+1,x+w//2,y-11,x+w+4,y+1)
            box(x+w-8,y-9,4,10,m)
            for xx in range(x+3,x+w-3,6):
                for yy in [y+4,y+10]:
                    box(xx,yy,3,4,pick([e,h,c,h,e]))
        for i in range(72):
            x=rand(-12,625);y=rand(80,108);r=rand(5,15)
            oval(x,y,r,r,h);oval(x-3,y-4,r-4,r-5,m)
        for x in [1,36,182,221,314,388,557,583,608]:
            y=rand(33,72)
            box(x-2,y,4,74,n)
            for k in range(4):
                w=8+k*4
                poly(n,x-w,y+18+9*k,x,y+9*k,x+w,y+18+9*k)
                line(h,x-w+2,y+16+9*k,x,y+9*k+2)
        if j==3:
            for q in range(86):
                x=rand(1,614);y=rand(1,54)
                if q%8==0:sparkle(x,y,'#ffcc8e')
                else:box(x,y,1,1,shine)
        box(0,96,616,38,n)
        for x in range(0,616,10):
            box(x,96,9,5,h);box(x,96,9,1,f)
            box(x+2,98,4,5,m)
        for yy in [102,115]:
            for xx in range(-16+yy%2*18,616,36):
                box(xx,yy,34,12,h);box(xx+1,yy,31,2,m);box(xx+4,yy+4,19,2,m)
        for i in range(63):
            x=rand(0,620);y=rand(124,139);r=rand(4,12)
            oval(x,y,r,r,n);box(x,y-r,4,3,m)
            if i%3==0:box(x,y-r,2,2,e)
        bank.alpha_composite(img,(0,134*j))
    bank.save(art/'railway.png',optimize=True)
    canvas(616,134*4)
    # laid track and signals
    box(0,99,616,5,ink);box(0,99,616,1,'#af7173')
    for j in range(0,614,11):
        box(j,97,8,6,ink);box(j+1,98,6,3,'#a1543f');box(j+1,98,6,1,'#ffc067')
    box(0,94,616,4,ink);box(0,94,616,1,'#fed198');box(0,95,616,2,'#8a6381')
    for x in [18,359,570]:
        box(x,54,5,40,ink);box(x+1,56,2,38,'#ce7a43')
        octo(x-4,50,13,22,3,ink)
        for y in [55,64]:oval(x+2,y,4,4,'#69334d')
        oval(x+2,55,3,3,'#5affad');dot(x+1,54,'white')
    # Ticket office
    def house(x,y):
        octo(x,y+24,104,50,3,ink);box(x+2,y+24,100,47,'#c4754a')
        box(x+4,y+25,96,37,'#ffdd93');box(x+7,y+28,90,4,'#c3714c')
        for i in [8,72]:
            octo(x+i,y+35,25,21,3,ink);box(x+i+2,y+36,21,18,'#ed8145')
            box(x+i+3,y+37,18,15,'#fff1a4');box(x+i+8,y+37,2,16,'#a34948')
            box(x+i+16,y+37,2,16,'#a34948');box(x+i+2,y+43,21,1,'#a34948')
            box(x+i-2,y+55,28,4,ink);box(x+i-1,y+56,26,2,'#ad5c45')
        octo(x+38,y+34,28,39,5,ink);octo(x+40,y+36,24,38,5,'#5d3a53')
        box(x+43,y+37,17,15,'#ffc064');box(x+46,y+37,12,14,'#fff7ce')
        box(x+51,y+36,2,17,'#a34a4f');box(x+41,y+44,23,2,'#ad5945')
        box(x+58,y+57,4,3,'#ffcd57')
        poly(ink,x-9,y+24,x+9,y+4,x+93,y+4,x+113,y+24,x+113,y+30,x-9,y+30)
        poly('#9a2841',x-7,y+24,x+11,y+6,x+92,y+6,x+109,y+24,x+109,y+28,x-7,y+28)
        for v in (8,14,20):
            box(x+14-v,y+v,74+2*v,5,'#d94e47')
            box(x+14-v,y+v,74+2*v,1,'#ff9262')
            for u in range(17-v,88+v,9):box(x+u,y+v+2,2,3,'#973345')
        box(x-8,y+26,119,2,'#fba456')
        for xx in [0,99]:
            box(x+xx,y+28,5,46,ink);box(x+xx+1,y+29,3,42,'#a45242')
        for i in range(3):box(x-6,y+68+i*2,116,2,[ink,'#fbbb63','#8c483d'][i])
    house(425,134+20)
    # Roof clock and water tower
    y=268
    octo(456,y+9,42,34,5,ink);octo(458,y+11,38,28,4,'#b54735')
    poly(ink,449,y+16,477,y+1,506,y+16);poly('#f35e45',455,y+14,477,y+4,500,y+14)
    oval(477,y+26,15,15,ink);oval(477,y+26,13,13,'#c56a38')
    oval(477,y+26,11,11,'#fff7d0')
    for i in range(12):box(476+round(9*cos(i*pi/6)),25+y+round(9*sin(i*pi/6)),2,2,ink)
    line(ink,477,y+18,477,y+26,483,y+30,w=2)
    for x in [380,409]:
        box(x,y+40,6,54,ink);box(x+2,y+40,2,53,'#a16146')
    for x1,x2 in [(380,414),(414,380)]:line(ink,x1,y+47,x2,y+93,w=4)
    octo(376,y+19,42,38,5,ink);box(378,y+21,38,32,'#b66846')
    for xx in range(379,416,6):box(xx,y+22,3,29,'#e69259')
    for yy in (26,43):box(378,y+yy,38,5,'#4c3952');box(378,y+yy,38,1,'#fdc964')
    poly(ink,371,y+24,396,y+7,422,y+24);poly('#419aae',377,y+22,396,y+10,416,y+22)
    # Star bunting laid across the sky
    y=402
    for x in [15,199,383,567]:
        box(x,y+12,5,82,ink);box(x+1,y+14,2,76,'#966477')
        five(x+2,y+10,4,ink);five(x+2,y+10,3,'#ffdb55');sparkle(x+2,y+9,shine)
        if x>510:continue
        for j in range(184):
            h=13+round(17*sin(j*pi/184))
            box(x+j,y+h,1,2,ink)
            if j%16==7:
                box(x+j,y+h+2,1,5,ink)
                oval(x+j,y+h+6,4,4,ink);oval(x+j,y+h+6,3,3,pick(['#ff895f','#ffe876','#6ffaa6','#8dd9ff']))
                box(x+j-1,y+h+4,2,2,shine)
    save('station')
railway()
def traincars():
    canvas(96*4,58)
    for j in range(4):
        x=j*96
        def b(dx,y,w,h,c):box(x+dx,y,w,h,c)
        def q(xx,y,w,h,k,c):octo(x+xx,y,w,h,k,c)
        def o(xx,y,r,c):oval(x+xx,y,r,r,c)
        b(2,41,94,4,ink);b(3,42,92,1,'#b36b47')
        q(7,36,83,13,3,ink);b(9,37,78,9,'#8d4040');b(10,38,77,3,'#fd9651')
        for w in (22,73):
            o(w,48,9,ink);o(w,48,7,'#b25744');o(w,48,5,'#fcc458');o(w,48,3,ink)
            b(w-1,45,2,4,shine)
        if j==0:
            q(9,10,35,30,3,ink);b(11,12,31,25,'#d65440');b(14,14,23,21,ink)
            q(5,5,43,10,4,ink);b(8,8,36,4,'#ffa949');b(12,6,32,2,'#ffdf68')
            q(43,16,39,23,6,ink);b(45,18,32,18,'#1c7082');b(45,19,31,4,'#56c2c7')
            q(60,5,15,19,2,ink);b(62,7,10,15,'#673552');b(63,7,3,15,'#df7760')
            q(55,3,24,8,3,ink);b(57,5,20,3,'#e5563f')
            for xx in (48,69):b(xx,19,4,17,'#ffab44');b(xx,20,2,14,'#ffdb74')
            for xx in (48,):o(xx,45,12,ink);o(xx,45,10,'#bf463a');o(xx,45,6,'#ffcf68');o(xx,45,3,ink)
            o(80,28,10,ink);o(80,28,8,'#df7b3d');o(80,28,6,'#ffdf75');o(81,26,4,'#fffcef')
            poly(ink,x+80,37,x+88,37,x+95,50,x+80,50)
            b(82,38,4,9,'#fa564a')
        else:
            a,c,e=[('#2d5486','#4289bd','#bde6ff'),('#965434','#e48038','#ffdb71'),('#4a3372','#b059bd','#ffa8d5')][j-1]
            q(7,13,82,29,4,ink);b(9,16,78,22,a);b(9,20,78,16,c)
            q(4,9,88,10,4,ink);q(7,10,82,6,2,a);b(11,10,73,2,e)
            for side in range(3):
                xx=13+24*side
                q(xx,20,21,15,2,ink);b(xx+1,21,18,12,'#ffb44e');b(xx+2,21,15,10,'#ffe89c')
                b(xx+4,21,4,9,'#fff7cf');b(xx+9,21,2,12,a)
            b(10,36,77,2,e)
            for xx in (7,81):b(xx,19,5,19,ink);b(xx+1,19,2,18,e)
    save('train')
traincars()

# Three zodiac charts for long-term expansion.
@icon('orbit')
def _():
    oval(13,13,10,10,ink);oval(13,13,8,8,'#5845b4')
    oval(12,12,7,7,'#9664df');oval(11,11,6,6,'#d281ed')
    line('#ffb9fa',6,10,9,6,14,6,w=2)
    line(ink,1,15,2,21,6,21,20,13,24,7,23,4,19,5,w=4)
    line('#ffc15a',1,16,2,21,6,21,20,13,24,7,23,4,20,5,w=2)
    line(shine,2,20,6,20,15,15)
    sparkle(18,14,'#ffffdf');box(9,8,3,3,'white')
@icon('starbit')
def _():
    five(13,12,6,ink);five(13,12,5,'#9462e6');five(13,12,4,'#b1f3f5')
    five(13,11,3,'#ffde59');five(13,10,2,'#fffbd2');sparkle(18,14,'white')
@icon('pulse')
def _():
    octo(1,4,24,19,5,ink);octo(3,6,20,15,3,'#276480')
    octo(4,7,18,12,3,'#17364d')
    line('#42ffc5',4,13,8,13,10,8,13,18,16,12,20,12,w=2)
    box(8,21,9,2,'#abb8ff')
atlas()

def sky_charts():
    canvas(365,275*3)
    for k in range(3):
        rng.seed(192+481*k)
        a,b,c,e,f,m,g=[
          ('#130f30','#28204a','#56305f','#a44377','#dc6355','#ffa358','#fff397'),
          ('#0d1631','#152c4a','#214968','#396b92','#1a98a1','#4ac8cc','#d3ffeb'),
          ('#130e31','#1c1b4b','#313479','#504195','#935dca','#e1aafa','#fffdda')
        ][k]
        y=275*k
        gradient(0,y,365,275,[a,b,c,b,a],2)
        for j in range(260):
            x=rand(-12,346);yy=y+round(168+71*sin(k+x*.01))+rand(-34,34)
            r=rand(4,27)
            if yy<y+8 or yy>y+261:continue
            oval(x,yy,r,r//3,pick([b,c,c]))
        for j in range(695):
            x=rand(0,364);yy=y+rand(0,274)
            col=pick([e,e,c,c,c,b])
            box(x,yy,rand(1,2),1,col)
        for i in range(92):
            x=rand(1,363);yy=y+rand(2,272)
            if i%9==0:sparkle(x,yy,pick([m,g]))
            else:box(x,yy,1,1,pick([f,g,m]))
        for i in range(4):
            x=rand(20,350);yy=y+rand(40,236)
            line(e,x-22,yy+11,x,yy);line(f,x-9,yy+4,x,yy);sparkle(x,yy,g)
        for i in range(5):
            pts=[]
            scale=.9+.05*i
            for j in range(341):
                a0=j*pi/170;xx=182+round(scale*141*cos(a0));yy=y+137+round(scale*102*sin(a0))
                pts.append((xx,yy))
            d.line(pts,fill=c if i!=1 else e)
        for q in range(3):
            x,yy,r=[(51,59,31),(330,182,17),(161,252,13)][q]
            oval(x,yy+y,r+3,r+3,b);oval(x,yy+y,r,r,e);oval(x-r//7,yy+y-1,r-1,r-1,f)
            oval(x-r//3,yy+y+3,r-5,r-4,c)
            if q!=1:
                line(a,x-r-6,y+yy+r//2,x+r+6,y+yy-r//2,w=4)
                line(m,x-r-6,y+yy+r//2,x+r+6,y+yy-r//2,w=2)
                line(g,x-3,y+yy+1,x+9,y+yy-3)
            else:
                oval(x-2,yy+y+1,4,3,b);oval(x-8,yy+y+5,2,2,b)
    save('charts')
sky_charts()

@icon('run')
def _():
    for x,y,c in [(4,12,'#ff7756'),(7,7,'#ffc445'),(2,17,'#ffc445')]:
        box(x,y,13,4,ink);box(x+1,y+1,11,2,c)
    ball(16,13,9,['#a53658','#f35a45','#ffbb32','#fff7d9'])
    poly(ink,15,4,10,13,15,13,13,21,22,11,17,11,20,4)
    poly('#fff577',16,5,12,12,17,12,15,18,20,12,16,12,19,5)
@icon('cards')
def _():
    poly(ink,1,5,14,2,18,20,5,23)
    poly('#ffab4c',3,6,13,4,16,18,6,20)
    octo(9,2,15,22,3,ink);octo(11,4,11,18,2,'#ffedb5')
    box(12,5,9,16,'#b7415b');five(16,13,2,'#ffdc59')
    for dx,dy in [(13,6),(18,18)]:box(dx,dy,2,2,shine)
atlas()

# Roads assembled from horizontal slices. The vanishing point is kept fixed
# in the renderer, so the lane paint, lights and gates have the same scale.
def runs():
    for k in range(3):
        canvas(468,337)
        rng.seed(7126+k)
        a,b,c,e,f,m,h,g=[
          ['#282245','#4f3971','#814a8a','#ce6291','#ff9272','#ffc04e','#fc7566','#fffab3'],
          ['#0a2339','#163b56','#246688','#38969c','#62edc6','#ddf595','#5fddd1','#eaffff'],
          ['#17153e','#292656','#3e4173','#5a56b1','#a169e5','#fc87da','#847eff','#fffddd']][k]
        gradient(0,0,468,337,[a,b,c,e],4)
        oval(235,45,73,73,c);oval(235,45,64,64,e);oval(235,45,57,57,f);oval(235,45,48,48,m)
        for j in range(19):
            x=rand(-27,475);y=rand(36,108)
            box(x,y,rand(22,72),2,c)
        for j in range(37):
            x=rand(-24,465);y=rand(48,121)
            box(x,y,rand(14,38),95,b);box(x+3,y+3,11,61,a)
        for j in range(200):box(rand(0,467),rand(0,336),rand(1,3),1,pick([b,c,g]))
        for s in [-1,1]:
            for j in range(12):
                x=rand(0,90) if s<0 else rand(370,418)
                y=rand(-15,302)
                w=rand(26,61)
                poly(ink,x,y,x+w,y+5,x+w+9,y+13,x+w+10,340,x,340)
                box(x+2,y+3,w-4,330,a)
                box(x+w-4,y+6,7,330,b)
                box(x+3,y+5,w-7,4,e);box(x+6,y+5,w-13,2,m)
                for xx in range(x+5,x+w-5,7):
                    for yy in range(y+10,340,10):
                        cc=pick([a,c,e,e,f,b,b])
                        box(xx,yy,4,7,c);box(xx,yy+2,4,4,cc)
            for jj in range(5):
                x=16+jj*3 if s<0 else 439-jj*3
                y=34+jj*59
                octo(x-10,y-9,31,42,5,ink);octo(x-8,y-7,27,37,4,b)
                octo(x-6,y-6,22,34,4,c)
                for z in range(2):
                    yy=y+15*z
                    line(a,x-3,yy+8,x+5,yy,x+13,yy+8,w=6)
                    line(f,x-3,yy+6,x+5,yy-2,x+13,yy+6,w=3)
        for yy in range(0,337):
            half=round(65+yy*.50)
            l=234-half;r=234+half
            box(l-11,yy,2*half+22,1,ink)
            box(l-8,yy,2*half+16,1,h)
            box(l-6,yy,2*half+12,1,b)
            box(l-3,yy,2*half+6,1,a)
            for dx in [l+1,r-1]:box(dx,yy,2,1,c)
            for i in [0,1,2]:
                x0=l+round(2*half*i/3)+4;x1=l+round(2*half*(i+1)/3)-4
                box(x0,yy,x1-x0,1,interp(a,b,.64 if i!=1 else .85))
                if yy%2==0:
                    box(x0+2,yy,x1-x0-4,1,interp(a,b,.5))
                box(x0,yy,2,1,b);box(x1-2,yy,2,1,b)
        save('highway'+str(k))
runs()

# additional collectible, non-premium skins
def rare_marbles():
    base=Image.open(art/'collection.png').convert('RGBA')
    canvas(640,40);img.alpha_composite(base,(0,0))
    symbols=['bowl','gem','fan','ticket','ghost','starbit','key','geode','citrus','beacon','crown','power','snow','jelly','heart','train']
    for k,sym in enumerate(symbols):
        rowpal=[pink,blue,green,purple,gold][k%5]
        for row in range(2):
            x=330+20*k;y=10+20*row
            oval(x,y,9,9,ink if not row else '#ffee7c')
            oval(x,y,8,8,rowpal[1]);oval(x,y,7,7,rowpal[0])
            iconpic=dict(icons)[sym].resize((14,14),Image.Resampling.NEAREST)
            img.alpha_composite(iconpic,(x-7,y-7))
            box(x-6,y-5,2,3,'#fff7ff');box(x-4,y-6,3,1,'#fffdf1')
            if row:sparkle(x+4,y+5,'white')
    save('collection')
rare_marbles()

@icon('egg')
def _():
    oval(13,13,10,11,ink);oval(13,12,8,9,'#386e9c');oval(13,12,7,8,'#53c7d4')
    arc='#acfff4'
    box(8,7,2,4,arc);box(10,5,4,2,'#ffffde')
    oval(13,15,10,9,ink);oval(13,15,9,8,'#cb4055')
    oval(13,14,8,7,'#ff7a63')
    box(5,10,17,6,ink);box(5,11,17,3,'#ffa943');box(6,11,15,1,'#ffe574')
    box(6,7,15,3,'#66cce6');box(8,6,4,3,shine)
    five(13,15,2,ink);five(13,14,1,shine)
    box(9,20,5,1,'#ffab7c')
atlas()

def companion(k,pose):
    canvas(44,44)
    colors=[
      ['#af4133','#ff8c32','#ffda49','#fff8bf'],
      ['#9a3854','#fd798b','#ffe6dc','#fffbe2'],
      ['#264988','#238ccc','#5de1f8','#fffbcb'],
      ['#702f71','#da55b1','#ff9edf','#fee6b0'],
      ['#7354ad','#bcb4ff','#eef2ff','#fffdee'],
      ['#982344','#ed3c3a','#ff7443','#ffcc55'],
      ['#975155','#c1826f','#f0c699','#fff7dc'],
      ['#223045','#3a5566','#ebfff0','#ffffff'],
      ['#355383','#86b6f9','#e2f9ff','#fffaf1'],
      ['#962d3b','#e05734','#ff9e43','#fff5cd'],
      ['#4f2f84','#8445d1','#b087fb','#fae1ff'],
      ['#9c342b','#df702e','#ffbf3a','#fff0a5'],
      ['#12526b','#259e9b','#64ecca','#fffdbc'],
      ['#894145','#a56046','#d99b72','#ffebca'],
      ['#56742f','#8bb73a','#cdeb57','#fffabc'],
      ['#6c4aa3','#d57ce2','#fcabdc','#ffe1fb'],
      ['#862e60','#d64564','#ff8465','#ffeab9'],
      ['#234477','#435cb6','#6ea6ff','#b8f2ff']
    ]
    a,b,c,e=colors[k]
    def oval3(x,y,w,h,col,hi=None):
        oval(x,y,w,h,ink);oval(x,y,w-2,h-2,col)
        if hi:oval(x,y-1,w-3,h-3,hi)
    bob=1 if pose==1 else 0
    x=22;y=24+bob
    # Ears, long tails and wings are drawn behind the face.
    if k in [3,10]:
        for side in [-1,1]:
            ox=x+side*13
            if k==3:
                for j,yy in enumerate([y-7-bob*3,y+5+bob]):
                    oval3(x+side*14,yy,7,9 if not j else 7,a,'#6addf3' if not j else b)
                    dot(x+side*16,yy,'#fff8aa');box(x+side*18,yy-4,1,3,e)
                    five(x+side*15,yy,1,e)
            else:
                tip=x+side*21;yy=y-10-bob*6
                poly(ink,x,yy+10,ox,yy,tip,yy+1,tip-side*2,yy+10,tip,yy+17,ox,yy+17,ox,yy+21,x,yy+15)
                poly(a,x,yy+10,ox,yy+2,tip-side*2,yy+2,tip-side*4,yy+10,tip-side*2,yy+15,ox-side*1,yy+14,ox-side*1,yy+17,x,yy+12)
                line(b,ox,yy+3,ox+side*3,yy+10,ox+side*4,yy+13)
    if k in [2,17]:
        tx=x+15
        yy=y-4-3*bob
        poly(ink,tx-6,y,tx+5,yy-8,tx+6,yy+9,tx+4,yy+13,tx-4,y+6)
        poly(b,tx-4,y,tx+3,yy-4,tx+4,yy+8,tx+3,yy+10,tx-3,y+5)
        box(tx+2,yy+1,1,5,e)
        if k==2:
            poly(ink,11,y-5,23,y-20,29,y-10,31,y)
            poly('#fc8b66',14,y-5,23,y-17,27,y-10,30,y)
            oval(4,9,3,3,'#3a7fab');oval(4,8,2,2,'#93eaff');dot(3,7,'white')
            oval(11,4,2,2,'#77e4ff');dot(10,3,'white')
        else:
            for xx in [17,23]:
                yy=7-bob*2
                box(xx,yy,2,11,'#5bdfff');box(xx+1,yy+1,1,9,'#bcfbff')
                oval(xx+(-3 if xx==17 else 3),yy,4,2,'#57d3ff')
                box(xx-2,yy-1,5,1,'#fff')
    if k==11:
        for i in range(10):
            ax=x+round(cos(i*.628)*13);ay=y+round(sin(i*.628)*11)
            oval3(ax,ay,7,7,a,b)
    if k in [6,7,11,13]:
        for side in [-1,1]:
            w=9 if k==6 else 7
            xx=x+side*11;yy=y-9
            oval3(xx,yy,w,w,a,b if k==7 else c)
            oval(xx,yy,w-4,w-4,'#fb8892' if k!=7 else ink)
    if k in [1,4]:
        for side in [-1,1]:
            xx=x+side*(8+2*bob);yy=y-10
            oval3(xx,yy,5,12,b,c)
            oval(xx,yy+1,2,8,'#fb96bc' if k==1 else '#ac9be7')
    if k in [5,9,10]:
        for side in [-1,1]:
            xx=x+side*11;yy=y-9
            poly(ink,xx-side*9,yy,xx+side*4,yy-11,xx+side*5,yy+8,xx,yy+12)
            poly(b,xx-side*7,yy+1,xx+side*3,yy-8,xx+side*3,yy+8,xx,yy+10)
            poly(e,xx-side*4,yy+3,xx+side,yy-3,xx+side*2,yy+5)
    if k in [0,8,12]:
        for side in [-1,1]:
            oval3(x+side*14,y+5-5*bob,6,7,b,c)
            oval3(x+side*7,y+13,5,4,'#ed7342','#ffac4c')
        if k==0:
            oval3(x-3,y-13,6,7,b,c);oval3(x+3,y-12,5,4,b,c)
    if k==16:
        for i in [-1,1]:
            for h in range(2):
                line(ink,x+i*6,y+5+h*4,x+i*17,y+10+h*3,x+i*19,y+13+h*3,w=4)
                line(b,x+i*6,y+5+h*4,x+i*17,y+10+h*3,x+i*19,y+13+h*3,w=2)
            oval3(x+14*i,y-6-3*bob,7,8,b,c)
            poly(ink,x+14*i,y-5-bob*3,x+10*i,y-15-3*bob,x+15*i,y-15-3*bob)
    if k==15:
        for i in range(5):
            xx=x-11+i*5;yy=y+8
            pts=[xx,yy-3,xx+(-2 if i%2 else 2),yy+3,xx+3-bob*4,yy+7]
            line(ink,*pts,w=5);line(c,*pts,w=3)
    if k in [1,4,5,6,7,9,10,13,14]:
        for side in [-1,1]:oval3(x+side*7,y+11,5,4,b,c)
    rx=11 if k in [3,10,11] else 16 if k in [2,14,15,16,17] else 14
    ry=11 if k in [2,14,16] else 12 if k in [3,10,11,15,17] else 13
    oval3(x,y,rx,ry,b,c)
    oval(x,y+3,rx-5,ry-6,e)
    if k==15:
        oval(x,y-3,rx-2,ry-3,c)
        octo(5,y+3,35,7,2,ink);octo(7,y+4,31,4,1,e)
        for i in range(3):oval(x-7+i*7,y-9+i%2,2,2,e)
    if k==4:
        oval(x-1,y-7,4,4,'#ae92df');oval(x+1,y-8,3,3,c)
    if k in [1,7,14]:
        xx=19;yy=y-10
        if k==1:
            oval3(xx,yy-3,7,6,'#ad3048','#ff5268')
            poly('#359647',xx-6,yy-8,xx-3,yy-6,xx+4,yy-7,xx,yy-3)
            for j in [-3,1,3]:dot(xx+j,yy-2,shine)
        elif k==7:
            line(ink,xx-2,yy,xx+10,yy-9,w=3);line('#8ddb56',xx-2,yy,xx+10,yy-9)
            oval(xx-1,yy-6,4,2,'#51b848');oval(xx+8,yy-4,4,2,'#77d845')
        else:
            oval3(xx+2,yy-3,7,6,'#d84628','#ffb329')
            oval(xx+6,yy-8,4,2,'#3ca045');box(xx,yy-6,3,1,e)
    if k==5:
        for i in [-1,1]:
            xx=x+6*i;yy=y-8
            poly(ink,xx-4,yy,xx+3*i,yy-12,xx+4,yy)
            poly('#ffdb4c',xx-2,yy-1,xx+2*i,yy-8,xx+2,yy-1)
        box(x-2,y-11,4,4,'#ffad34');box(x-2,y-13,2,3,'#ffdf51')
    if k==3:
        for i in [-1,1]:
            line(ink,x+i*3,y-9,x+i*5,y-16,x+i*10,y-17,w=2)
            ball(x+i*10,y-17,4,blue)
    if k==9:
        poly('#fff4dc',8,y-2,16,y+1,22,y+7,29,y,35,y-3,31,y+8,22,y+11,14,y+7)
        box(20,y-10,5,2,'#fe5c4a');box(21,y-9,3,4,'#d74340')
    if k==11:
        poly(ink,13,7,18,9,22,3,26,9,31,7,29,17,15,17)
        poly('#ffd647',15,10,19,12,22,6,25,12,29,10,28,15,16,15)
        oval(22,12,2,2,'#f03e66');dot(21,11,'white')
    if k==12:
        octo(12,y-14,21,7,3,ink);octo(14,y-13,17,5,2,'#ff9739')
        box(21,y-19,3,6,ink)
        for i in [-1,1]:
            oval(x+9*i,y-18-i*2*bob,9,3,ink)
            oval(x+9*i,y-18-i*2*bob,7,2,'#8dffec')
        oval(x,y-18,3,3,'#ffae54')
    if k==8:
        octo(9,y+7,27,6,2,ink);octo(11,y+8,23,4,1,'#ff4956')
        box(28,y+9,5,7,'#b52947');box(28,y+12,5,1,shine)
    if k==10:
        five(x,y-7,2,'#71429d');five(x,y-8,1,shine)
    if k==13:
        for side in [-1,1]:oval3(x+side*9,y+8,5,4,a,c)
        ball(x,y+10,6,['#b0598b','#ed97b4','#ffdccf','#fffbe9'])
    if k==16:
        poly(ink,16,y-8,22,y-19,28,y-8,22,y-5)
        poly('#8e64ef',18,y-9,22,y-16,26,y-9,22,y-7)
        box(22,y-14,2,5,'#d5ccff')
    for side in [-1,1]:
        xx=x+side*(5 if rx<14 else 6)
        yy=y-1-(1 if k==15 else 0)
        if k==7:oval(xx,yy,5,5,'#273045')
        if k==14:oval3(xx+side*2,yy-4,5,5,b,c);xx+=side*2;yy-=4
        if pose==2:
            line(ink,xx-2,yy+1,xx,yy-1,xx+2,yy+1,w=2)
        else:
            eye='#151634'
            box(xx-1,yy-2,3,5,eye)
            box(xx-2,yy-1,5,3,eye)
            box(xx-1,yy-2,2,2,'#fff8ee');dot(xx+1,yy+1,'#665391')
        box(xx+2*side-2,yy+4,4,2,'#ff8391' if k!=5 else '#a9274e')
    if k in [0,8,12]:
        poly(ink,x-4,y+2,x,y-1,x+4,y+2,x,y+6)
        poly('#ff9137',x-2,y+2,x,y+1,x+2,y+2,x,y+4)
    elif k in [6,7,9,11,13]:
        line(ink,x-3,y+3,x-1,y+4,x,y+2,x+2,y+4,x+3,y+3)
        box(x-1,y+1,3,2,ink)
    elif pose==2:
        octo(x-3,y+1,7,5,1,ink);box(x-2,y+3,5,2,'#ff647b')
    else:line(ink,x-2,y+1,x-1,y+3,x+1,y+3,x+2,y+1)
    if pose==2:sparkle(37,6,'#ffe176');sparkle(4,17,'#fff')
    return img.copy()

def companions():
    parts=[companion(i,f) for i in range(18) for f in range(3)]
    canvas(44*6,44*9)
    for k,v in enumerate(parts):
        i=k//3;frame=k%3
        img.alpha_composite(v,(44*(i%6),44*(i//6*3+frame)))
    save('friends')
    canvas(74*6,72*3)
    for i in range(18):
        x=37+i%6*74;y=36+i//6*72
        p=[gold,green,blue,pink,purple,['#982344','#ed3c3a','#ff7443','#ffcc55']][i%6]
        a,b,c,e=p
        for side in [-1,1]:
            sx=x+28*side
            octo(sx-6,y-4,13,18,4,ink);octo(sx-4,y-2,9,13,3,b)
            box(sx-3,y,6,4,c);box(sx-2,y+1,5,1,e)
        oval(x,y,31,32,ink);oval(x,y-1,29,29,a);oval(x,y-2,27,27,b)
        oval(x,y-5,27,25,'#a3c7db');oval(x,y-6,25,22,'#415071')
        oval(x,y-4,23,21,'#284060')
        img.alpha_composite(parts[3*i],(x-22,y-27))
        for u,v,w in [(-22,-15,3),(-20,-19,4),(-16,-22,6),(-11,-24,9),(8,-23,4)]:box(x+u,y+v,w,3,'#c7ffff')
        box(x-23,y-10,3,4,'#b2f8fc')
        oval(x,y+15,24,15,ink);oval(x,y+15,22,13,a);oval(x,y+12,21,11,b)
        box(x-17,y+18,34,2,c);box(x-12,y+22,24,2,a)
        octo(x-31,y+5,63,11,3,ink);octo(x-29,y+7,59,6,2,a);box(x-26,y+7,53,3,c)
        for u in [-24,-18,-12,10,16,22]:box(x+u,y+8,3,2,e)
        ball(x,y+12,9,p)
        five(x,y+12,3,a);five(x,y+11,2,e)
        box(x-2,y+24,5,1,e)
    save('capsules')
companions()

@icon('disc')
def _():
    oval(13,13,12,12,ink);oval(13,13,10,10,'#70477f');oval(13,13,8,8,'#302549')
    poly('#f58888',4,8,8,4,13,13);poly('#8acbfe',18,21,22,17,13,13)
    oval(13,13,5,5,'#ffca60');oval(13,13,2,2,ink)
    sparkle(5,4,'#fff')
atlas()
def cabinet_radio():
    canvas(171,129)
    for y in range(120):
        box(2,y+3,167,1,interp('#ffe8b0','#d0815a',y/124))
    octo(0,0,171,129,9,ink)
    octo(2,2,167,123,7,'#904756')
    octo(4,3,163,119,6,'#e47a49')
    octo(7,6,157,113,4,'#ffa756')
    for x in range(9,160,4):
        box(x,10,2,107,pick(['#f99c56','#ffa654','#ffb454']))
    octo(11,10,110,108,9,ink)
    octo(13,12,106,103,6,'#754858')
    oval(65,62,49,49,ink);oval(65,62,47,47,'#eadba9');oval(65,62,45,45,'#28213b')
    for j in range(18):
        r=44-2*j
        oval(65,62,r,r,'#51335a' if j%2 else '#342546')
        oval(65,62,r-1,r-1,'#302039')
    for angle in (2.76,5.9):
        for r in range(20,44,3):
            for t in range(41):
                phi=angle+t/99
                box(65+round(cos(phi)*r),62+round(sin(phi)*r),2,1,'#886174' if t>8 else '#d98f89')
    oval(65,62,17,17,ink);oval(65,62,16,16,'#e94859')
    oval(65,62,13,13,'#ffaf43');oval(65,62,12,12,'#fa8053')
    five(65,62,5,'#ffcc6c');oval(65,62,4,4,ink);oval(65,61,2,2,'#c5d5e4')
    for x,y in [(17,18),(114,18),(17,109),(114,109),(157,110)]:
        oval(x,y,3,3,ink);box(x-1,y-1,3,2,'#eac985')
    octo(125,9,34,110,4,ink);octo(127,11,30,106,3,'#92514b')
    for y in range(55,97,5):
        box(130,y,23,4,'#5d3a4e');box(130,y,23,2,ink)
    for x,r in [(136,4),(149,4)]:ball(x,105,r,blue if x==136 else gold)
    oval(141,27,13,13,ink);oval(141,27,11,11,'#7881a1');oval(141,27,8,8,ink)
    line(ink,141,27,121,60,101,72,w=9)
    line('#7791ab',141,27,121,60,101,72,w=5)
    line('#ceeaff',141,26,121,59,101,71,w=2)
    poly(ink,91,72,107,59,117,72,100,85)
    poly('#ef6371',94,72,106,63,114,72,101,81)
    line('#ffa692',97,72,106,65)
    save('jukebox')
cabinet_radio()

@icon('recipe')
def _():
    ball(8,15,7,blue);ball(18,15,7,pink);ball(13,8,7,green)
    sparkle(21,4,shine);sparkle(5,21,'#ffaf8c')
atlas()

def pigment_sprites():
    canvas(36*6,36*2)
    for k,pale in enumerate([blue,green,['#4046bb','#5989ec','#8ac8ff','#eeeaff'],purple,gold,pink]):
        a,b,c,e=pale
        for j in range(2):
            x=k*36+18;y=j*36+18
            ball(x,y,16,pale)
            if j:
                for r0 in [14,15]:
                    d.ellipse((x-r0,y-r0,x+r0,y+r0),outline='#fff884' if r0==14 else '#df7729')
            oval(x,y,10,10,a)
            oval(x,y,9,9,b)
            pic=dict(icons)[['power','leaf','snow','diamond','fan','starbit'][k]].resize((20,20),Image.Resampling.NEAREST)
            img.alpha_composite(pic,(x-10,y-10))
            box(x-9,y-10,4,2,e);box(x-11,y-8,3,2,shine)
            sparkle(x+9,y+9,e)
    save('pigments')
pigment_sprites()

@icon('island')
def _():
    poly(ink,1,11,24,11,22,19,20,19,19,23,16,21,12,25,8,22,6,18,4,18)
    poly('#6b4276',3,12,23,12,19,17,17,20,15,19,12,23,7,16,5,16)
    poly('#bd765c',3,12,20,12,16,16,12,15,11,21,8,16,6,16)
    oval(12,12,12,4,ink);oval(12,12,10,3,'#208855')
    oval(12,11,10,2,'#95e660')
    box(10,2,2,10,ink)
    poly(ink,10,1,23,4,11,9);poly('#ff7364',12,2,20,4,12,7)
    sparkle(4,5,'#ffec91')
atlas()

def skyport():
    palettes=[
      ('#3378ba','#5ed7fa','#fff6db','#76ddb4','#2aa268','#35506b','#233054'),
      ('#a45195','#ff997e','#ffe3a6','#ffd56b','#dc7739','#6c4256','#332344'),
      ('#7752a6','#df8ab9','#fff6d7','#ffafd2','#de709d','#644474','#392842'),
      ('#327bb7','#52d0df','#cdfff4','#64edcf','#357ba2','#375877','#213355'),
      ('#564593','#9393d2','#ffeebe','#deb9ff','#895aae','#674578','#342749'),
      ('#4757a4','#7adaea','#eeffff','#98f9fb','#508cc9','#425a89','#28265b'),
      ('#2d2764','#765bba','#71e6fa','#aae2ff','#6f8cd7','#45457b','#252142'),
      ('#211d4a','#455a9e','#84cde7','#60e4df','#367a94','#354066','#252140'),
      ('#4f2553','#bd365f','#ff9258','#ffc143','#c93d3b','#75314a','#3b2037'),
      ('#28224e','#674891','#ff88b5','#ffe07a','#a78265','#684473','#332246'),
      ('#372467','#9056a0','#bb79f6','#ffc7ef','#9669d7','#643f85','#30234d'),
      ('#20204d','#454da5','#bdaafa','#ffec7f','#c56b51','#573576','#291f44')
    ]
    def cloudbank(x,y,r,c,m):
        for j in range(6):
            dx=x-r+round(j*r*.4);q=rand(4,max(6,r//2))
            oval(dx,y,q,q//2,c)
            oval(dx,y-2,q-1,q//2,m)
    def floating(x,y,w,k):
        a,b,c,l,m,q,f=palettes[k]
        h=w*3//5
        poly(ink,x-w,y,x+w,y,x+w*3//4,y+h*2//3,x+w//2,y+h*2//3,x+w//3,y+h,x,y+h*6//5,x-w//2,y+h*3//4,x-w*3//4,y+h//2)
        poly(q,x-w+3,y+2,x+w-3,y+2,x+w*3//4-2,y+h*2//3-2,x+w//2-1,y+h*2//3-2,x+w//3-1,y+h-3,x,y+h,x-w*3//4+2,y+h//2-2)
        for j in range(-w+8,w-6,6):
            length=rand(3,max(4,h-abs(j)*h//w+2))
            box(x+j,y,3,length,pick([f,q,m,q]))
        oval(x,y,w,round(w*.24),ink)
        oval(x,y-1,w-2,round(w*.24)-1,m)
        oval(x,y-3,w-3,round(w*.24)-2,l)
        line(c,x-w//2,y-4,x+w//2,y-4)
        if k in [0,1,2]:
            for j in [-1,1]:
                u=x+j*w//2
                box(u-1,y-20,3,18,f);oval(u,y-16,6,8,ink);oval(u-1,y-17,5,7,m);oval(u-2,y-20,4,4,l)
            for xx in range(x-12,x+14,4):box(xx,y+rand(-5,1),2,2,pick([shine,'#fc799b',c]))
        elif k in [3,4,7,11]:
            octo(x-8,y-28,17,26,2,ink)
            box(x-6,y-25,13,21,m);box(x-4,y-21,3,7,f);box(x+2,y-21,3,7,f)
            if k==4:oval(x,y-16,6,6,f);oval(x,y-16,5,5,'#ffe09c');line(ink,x,y-20,x,y-16,x+3,y-16)
            poly(ink,x-12,y-22,x,y-38,x+13,y-22);poly(l,x-9,y-24,x,y-35,x+9,y-24)
            box(x-2,y-12,5,8,ink)
            if k==11:
                for j in [-1,1]:
                    u=x+j*13;box(u-4,y-18,9,16,ink);box(u-3,y-16,7,13,m)
                    box(u-1,y-15,2,6,l)
                    poly(ink,u-7,y-17,u,y-29,u+7,y-17)
                    poly(l,u-5,y-18,u,y-26,u+5,y-18)
        elif k in [5,6,8]:
            for j in [-1,1,0]:
                u=x+j*10;h0=32-abs(j)*9
                poly(ink,u-7,y-1,u-4,y-h0+8,u+1,y-h0,u+6,y-3)
                poly(m,u-5,y-3,u+1,y-h0+5,u+4,y-3)
                poly(c,u-4,y-5,u+1,y-h0+5,u+1,y-6)
        else:
            oval(x,y-16,12,12,ink);oval(x,y-16,10,10,l);oval(x,y-16,7,7,f);five(x,y-16,3,shine)
        if k==8:five(x-12,y-30,2,l);box(x+7,y-32,2,3,c)
    rng.seed(567811)
    canvas(451,252);gradient(0,0,451,252,['#1c2255','#383675','#7b569c','#ff958b','#ffdaa3'],3)
    for j in range(70):
        x=rand(2,449);y=rand(4,151)
        if j%6==0:sparkle(x,y,'#ecd8ff')
        else:box(x,y,1,1,'#b096c7')
    for j in range(22):
        x=rand(-10,460);y=rand(132,250)
        cloudbank(x,y,rand(12,52),'#9f6fae','#bd81b2')
    oval(22,27,20,20,'#fff1ae');oval(30,21,17,18,'#302d68')
    for j in range(4):
        t=201+j*14
        cloudbank(113*j,t,40,'#dc84a1','#ffa48e')
    for j in range(10):
        x=rand(0,449);y=rand(230,250)
        cloudbank(x,y,33,'#f69b8b','#ffd395')
    save('cloudmap')
    canvas(6*66,2*74)
    for i in range(12):floating(33+i%6*66,44+i//6*74,30,i)
    save('islands')
    for k,(a,b,c,l,m,q,f) in enumerate(palettes):
        canvas(468,337);gradient(0,0,468,337,[a,b,c],3)
        if k in [0,1,2,3]:
            oval(335,63,39,39,c)
            for j in range(16):cloudbank(rand(-14,490),rand(32,218),rand(12,61),m,c)
        else:
            for j in range(151):box(rand(0,468),rand(0,274),pick([1,2]),1,c)
            oval(391,79,34,34,c);oval(403,72,31,32,b)
            for i in range(7):
                t=rand(25,143);xx=rand(40,415)
                line(b,xx-35,t+14,xx,t,w=2);line(c,xx-17,t+7,xx,t)
                sparkle(xx,t,l)
        for j in range(18):
            x=rand(-30,470);y=rand(119,337);w=rand(33,141)
            poly(q,x-w,y+w*2,x,y,x+w,y+w*2)
            poly(m,x-w,y+w*2,x,y,x+w//8,y+w*2)
            poly(c,x-w//4,y+w//2,x,y,x+w//4,y+w//2,x,y+w//3)
        for j in range(10):
            x=rand(-31,473);y=rand(174,345)
            cloudbank(x,y,rand(17,67),b,c)
        floating(70,78,42,k)
        floating(395,204,48,(k+1)%12)
        floating(252,143,73,k)
        # Dark translucent glass above the scenery keeps the moving marbles legible.
        fog=Image.new('RGBA',(468,337),f+( 'ac' if k<5 else 'a1'))
        img.alpha_composite(fog)
        for sx in (0,462):
            box(sx,0,6,337,q);box(sx+1,0,2,337,m)
            for yy in range(34,328,45):
                octo(sx-3,yy-6,12,13,2,ink);box(sx,yy-3,6,6,m);box(sx,yy-3,5,2,c)
        save('isle'+str(k))
skyport()

@icon('stamp')
def _():
    for x in (2,13):
        poly(ink,x,23,x+5,21,x+10,25,x+11,13,x+4,10)
        poly('#a43754',x+2,21,x+5,19,x+9,23,x+9,14,x+5,12)
        box(x+5,15,3,4,'#f85952')
    oval(12,10,10,10,ink);oval(12,10,9,9,'#bb5836')
    oval(12,9,9,8,'#ffad39');oval(12,9,7,7,'#ffe981')
    oval(12,9,6,6,'#9a4537');five(12,9,2,'#ffcb42')
    box(11,7,2,3,shine);sparkle(5,4,'#fff9e0')
@icon('paint')
def _():
    poly(ink,1,15,10,6,21,7,25,14,19,20,15,18,10,25,2,23)
    poly('#aa5765',3,16,10,8,21,9,23,14,19,18,14,16,9,23,3,21)
    poly('#ffd185',3,13,10,7,20,8,22,13,19,16,14,14,9,21,3,19)
    for x,y,c in [(6,16,'#ff564c'),(9,12,'#21ba88'),(15,10,'#3c96fe')]:oval(x,y,2,2,c);dot(x-1,y-1,shine)
    line(ink,10,18,21,3,w=5);line('#ad7f51',10,18,21,3,w=3);line(shine,14,12,20,4)
    poly(ink,11,12,16,16,11,21,6,22);poly('#eb7ba7',11,14,14,16,10,20,8,20);box(10,17,2,1,'#ffcee6')
atlas()

def lacquer():
    # Separate contrast ramps keep the corners bright, glass dark, and
    # all sprites crisp at native scale, including the little chute.
    global img,d
    palettes=[
     ('leaf',['#211730','#203c4b','#155f59','#219872','#6bd581','#c4fa86','#fff7c2']),
     ('heart',['#261635','#44254b','#823955','#ce4e73','#ff86a0','#ffc8da','#fff3db']),
     ('shell',['#181430','#23315c','#1c538e','#227fbe','#38b9e4','#97f5fa','#fff7dd']),
     ('orbit',['#1a1231','#272148','#493785','#7844ac','#b477df','#ffa5f0','#fff4df']),
     ('snow',['#1a1c35','#2e3759','#546399','#668ac2','#89ccf6','#ceffff','#fffcff']),
     ('disc',['#160f2b','#291538','#452369','#843081','#ec408d','#ff91ab','#fff6d4']),
     ('crown',['#261526','#4e1a31','#95213d','#cd3643','#fe8746','#ffcf48','#fff89d']),
     ('diamond',['#221535','#353363','#505098','#5892b6','#74dae7','#b2fbff','#fff8dc'])]
    spectrum=['#ff739a','#ffa159','#ffee72','#91ff9e','#5aeef6','#8a9bff','#d181ff']
    for k,(sym,colors) in enumerate(palettes,1):
        a,b,c,m,n,l,h=colors
        def ramp(px):
            if px[3]==0:return px
            v=(max(px[:3])+min(px[:3])*.25)/317*6
            if v<1:return ImageColor.getrgb(a)+(px[3],)
            v=min(5.999,v)
            return interp(colors[int(v)],colors[int(v)+1],v%1)+(px[3],)
        for name in ('frame','cart','panel'):
            old=Image.open(art/(name+'.png')).convert('RGBA')
            lookup={p:ramp(p) for npx,p in old.getcolors(65536)}
            canvas(*old.size)
            img.putdata([lookup[p] for p in (old.get_flattened_data() if hasattr(old,'get_flattened_data') else old.getdata())])
            decor=dict(icons)[sym]
            def gemstone(x,y,size):
                img.alpha_composite(decor.resize((size,size),Image.Resampling.NEAREST),(x-size//2,y-size//2))
            if name=='frame':
                for x in (8,493):
                    for base in (47,285):
                        octo(x-6,base-4,13,41,2,a);octo(x-5,base-3,11,39,2,c);box(x-4,base-2,9,36,b)
                        for j in range(3):
                            y=base+4+j*11
                            if k==1:
                                side=1 if j%2 else -1
                                line(l,x,y+3,x,y-4)
                                poly(n,x,y+2,x-side*4,y-1,x-side*4,y-4,x-side,y-3,x,y)
                                box(x+side*2,y+2,2,2,'#f1ba52')
                            elif k==2:
                                for dx,dy in ((0,-3),(0,3),(3,0),(-3,0)):oval(x+dx,y+dy,1,1,l)
                                oval(x,y,1,1,'#ffdf76')
                            elif k==3:
                                line(n,x-4,y-1,x-2,y+1,x+2,y-2,x+4,y,w=2)
                                box(x-3,y-3,2,2,h);box(x+1,y+2,2,1,l)
                            elif k==4:five(x,y,2,l);box(x-1,y-2,2,2,h)
                            elif k==5:
                                line(h,x-3,y-3,x+3,y+3);line(h,x+3,y-3,x-3,y+3);sparkle(x,y,h)
                            elif k==6:
                                for dx,hh in enumerate([3,5,9,3,7]):
                                    box(x-4+2*dx,y-hh//2,1,hh,'#58ffe9' if dx%2==0 else n)
                            elif k==7:poly(l,x,y-4,x+3,y,x,y+4,x-3,y);box(x-1,y-2,2,2,h)
                            else:
                                poly(spectrum[(base//11+j)%7],x,y-4,x+3,y,x,y+4,x-3,y);sparkle(x,y,h)
                for y in (10,355):
                    for x in (14,487):
                        octo(x-11,y-8,23,17,3,a);octo(x-10,y-7,21,15,3,l);octo(x-9,y-6,19,13,2,c)
                        gemstone(x,y,18)
                    for x in (31,390):
                        box(x,y-7,82,9,a)
                        for j in range(7):
                            col=spectrum[j] if k==8 else '#61ffe5' if k==6 and j%2 else l if j%2==0 else n
                            u=x+j*11+2
                            poly(col,u,y,u+5,y-6,u+10,y-6,u+5,y)
                            box(u+5,y-6,4,1,h)
            elif name=='cart':
                accent='#60ffe6' if k==6 else l
                for x in (7,60):ball(x,13,5,[c,n,accent,h])
                for j in range(7):box(14+j*6,8,5,2,spectrum[j] if k==8 else accent if j%2 else m)
                box(26,36,16,2,accent)
            else:
                # Border accent along both sides of the upgrade rack.
                for x in (4,244):
                    for i in range(5):
                        yy=43+i*46
                        box(x,yy,2,31,c)
                        box(x,yy,1,24,spectrum[i] if k==8 else '#6cffdf' if k==6 else n)
                        box(x,yy+26,2,3,h)
                for i in range(7):box(44+i*23,3,18,2,spectrum[i] if k==8 else '#71fae3' if k==6 else n)
            save(name+str(k))
lacquer()

@icon('angler')
def _():
    line(ink,2,23,5,10,12,4,20,3,w=5)
    line('#ffab51',2,23,5,10,12,4,20,3,w=3);line(shine,4,16,6,10,14,4,19,4)
    line(ink,19,3,19,20,16,22,13,20,13,18,w=2)
    line('#b1eaff',19,4,19,20,16,21,14,20)
    oval(19,11,4,5,ink);oval(19,11,3,4,'#f65951');box(16,11,7,2,shine);box(18,8,2,2,'#ffd3ad')
    ball(6,17,4,['#80475c','#5675ae','#8de4ff','#ffffff'])
atlas()

def aquarium():
    colors=[
     ('#40c792','#d7ff92','#1f8071'),('#ff9e39','#ffe68a','#d25230'),('#59c0f0','#b3f7ff','#5549a4'),('#ff7849','#ffed95','#b33948'),('#ffd569','#fff4c9','#f45449'),
     ('#ff7444','#fff1cf','#b23942'),('#efaf5b','#fff4cd','#ae6954'),('#6b9afa','#ffe084','#344e9d'),('#de8ae5','#ffe3e9','#9c4fb0'),('#ef8052','#ffe092','#b34454'),
     ('#93d664','#e1ff99','#338659'),('#d5538d','#ff99ad','#732f8f'),('#894ea9','#ef94ff','#433581'),('#d89bff','#fff2f5','#844ede'),('#ff4e73','#ffc279','#a12766'),
     ('#a2dcff','#ffffff','#708bc7'),('#344984','#fff2bf','#222953'),('#5a9dd2','#d8ffff','#2b4974'),('#ffccdf','#fffdef','#a484eb'),('#57caee','#cdfaff','#514199')]
    canvas(800,64)
    for z in range(2):
      for i,(base,light,deep) in enumerate(colors):
        x,y=40*i+19,15+32*z
        dx=1 if z else -1
        def disc(a,b,h,w,c):oval(x+a,y+b,h,w,c)
        def triangle(c,*pts):poly(c,*[x+n if j%2==0 else y+n for j,n in enumerate(pts)])
        def eye(a,b):
            disc(a,b,2,2,ink);dot(x+a-1,y+b-1,'#ffffff')
        if i==13:
            for j in range(-8,10,4):
                line(deep,x+j,y+2,x+j+dx*2,y+7,x+j,y+11+int(cos(j)*2),w=3)
                line(light,x+j-1,y+2,x+j-1+dx*2,y+7,x+j,y+10+int(cos(j)*2))
            disc(0,-3,12,9,ink);disc(0,-3,11,8,deep);disc(-1,-4,10,7,base)
            disc(-3,-8,5,2,light);box(x-12,y,24,4,ink);box(x-11,y,22,2,light)
            eye(-6,-3);eye(3,-3);continue
        if i==8:
            triangle(ink,-16,1,1,-12,5,-6,14,-4,18,0,8,3,1,12,-7,7)
            triangle(deep,-14,1,1,-10,5,-4,14,-3,16,0,7,2,1,10,-7,6)
            triangle(base,-13,0,1,-9,3,-4,10,0,0,7,-7,4)
            for ax,ay in [(1,-6),(0,4),(4,1),(-2,-3)]:disc(ax,ay,1,1,light)
            eye(-8,-1);continue
        if i==12:
            yy=y+dx*4
            line(ink,x-7,y,x,y+3,x+8,yy,x+15,y-1,w=10)
            line(deep,x-7,y,x,y+3,x+8,yy,x+15,y-1,w=8)
            line(base,x-7,y-1,x,y+2,x+8,yy-1,x+15,y-2,w=5)
            line(light,x-7,y-2,x,y,x+8,yy-2,x+15,y-3)
            disc(-10,0,7,6,ink);disc(-10,0,6,5,base);disc(-10,3,4,1,light)
            eye(-11,-1);continue
        if i==11:
            triangle(ink,2,-2,10,-11,17,-9,15,-4,19,1,16,8,8,12,2,4)
            triangle(deep,3,-2,10,-10,16,-8,14,-3,18,1,15,7,8,10,2,4)
            for j in range(-2,3):line(base,x+4,y,x+13+(j%2)*2,y+j*4+dx,w=2)
        else:
            triangle(ink,4,0,17,-7+dx,16,1+dx,18,6+dx,13,8+dx)
            triangle(deep,6,0,16,-5+dx,15,dx,16,5+dx,13,6+dx)
            triangle(base,8,0,15,-4+dx,14,dx,15,3+dx)
        rx,ry=(10,9) if i in (1,3,6,10,18) else (13,8) if i in (4,9,14,19) else (12,5) if i in (7,15,17) else (10,6)
        top=12 if i in (7,9,11,19) else ry+3
        triangle(ink,-6,-3,0,-top,7,-top+2,4,-2);triangle(deep,-4,-4,1,-top+1,6,-top+3,3,-3)
        if i==18:
            for a in [-6,0]:
                disc(a,-8,3,7,ink);disc(a,-8,2,6,base);disc(a,-10,1,4,light)
        if i==6:
            for j in range(9):
                theta=2*pi*j/9;xx=round(10*cos(theta))-3;yy=round(10*sin(theta))
                disc(xx,yy,2,2,ink);disc(xx,yy,1,1,base)
        disc(-3,0,rx,ry+1,ink);disc(-3,0,rx-1,ry,deep);disc(-4,-1,rx-2,ry-2,base)
        disc(-5,3,rx-5,ry//2-1,light)
        if i==7:triangle(light,-18,1,-11,0,-9,2)
        if i==17:
            for k in range(4):triangle(light,-6+4*k,-4,-5+4*k,-7,-3+4*k,-4)
        if i==5:
            for k in (0,6):box(x+k-3,y-4,3,8,ink);box(x+k-3,y-4,2,8,light)
        if i in (2,6,14,19,4,10):
            for j in range(5):disc(j*2-4,(j%2)*3-4,1,1,deep if i!=4 else '#f45449')
        if i==16:triangle('#ffb048',-17,1,-12,-2,-12,3)
        disc(2,3+dx,4,2,deep);disc(1,2+dx,3,1,base)
        box(x-7,y-ry+2,5,1,light);eye(-9 if rx>=11 else -8,-1)
        box(x-9,y+2,2,1,'#ff9c92')
        if i%5==4:
            triangle(ink,-6,-6,-8,-13,-3,-11,0,-15,3,-11,7,-13,5,-6)
            triangle('#ffb02b',-5,-7,-6,-11,-3,-9,0,-13,3,-9,6,-11,4,-7)
            box(x-5,y-8,10,2,'#fff382');dot(x,y-10,'#fff7b6')
        elif i==0 or i==10:
            triangle('#6cbb4d',-4,-6,-11,-12,-5,-11,-3,-9,2,-13,3,-10)
        elif i==2:sparkle(x+2,y-5,'#ffffda')
        elif i==16:
            octo(x-8,y-9,11,4,1,'#41aff5');box(x-10,y-6,14,2,'#80e9ff')
    save('fishbook')
aquarium()

def lakepaint():
    global img,d
    palettes=[
     ['#5ba9f1','#8bdeed','#ffefbc','#69cddf','#408ebf','#21457e','#8ac5ad','#458e80','#2c695d','#68ae56','#b7db66','#fffce5'],
     ['#79579b','#f0878c','#ffdf85','#f69e6a','#a15175','#57396f','#cf7690','#915677','#472e54','#a14f45','#fc9849','#fff3ac'],
     ['#312859','#75539b','#ee8390','#8c598c','#464472','#242651','#704479','#4c3461','#352342','#9b3979','#fa739f','#ffdeb2'],
     ['#141f56','#2d548c','#7acfe4','#7eaeef','#305791','#172957','#4974a9','#30527e','#1b365d','#628ad0','#bbfaff','#e0fcff']]
    for k,pal in enumerate(palettes):
        a,b,c,w,e,f,r,m,dark,leaf,top,glint=pal
        canvas(468,337)
        gradient(0,0,468,148,[a,b,c],3)
        if k==3:
            for i in range(0,468,2):
                y=round(14+15*sin(i*.025)+sin(i*.039+2)*10)
                for j in range(9):
                    col=interp(['#2083a3','#49e5b1','#7cf4da'][i//157],b,j/10)
                    box(i,y+5*j,2,4+int(4*sin(i*.15)**2),col)
                box(i,y,2,3,'#b4ffcf')
        if k>=2:
            for i in range(129):
                x=rand(0,467);y=rand(0,93)
                if not i%11:sparkle(x,y,glint)
                else:box(x,y,1,1,glint)
        sun=(360,280,345,206)[k]
        oval(sun,77,28,28,interp(glint,b,.48));oval(sun,77,25,25,glint)
        if k==3:oval(sun+9,71,21,21,b)
        if k in (0,1):
            for i in range(14):
                xx,yy=rand(-50,415),rand(13,100)
                color=interp(c,b,.36 if k==0 else .69)
                for j in range(4):
                    hh=rand(5,14);u=xx+13*j
                    oval(u,yy-2,hh+4,hh,color)
                    oval(u,yy-5,hh+4,hh-2,interp(glint,b,.16))
                box(xx-26,yy,90,3,color)
                box(xx-41,yy+3,79,1,glint)
        for row in range(2):
            low,hi=(r,interp(r,c,.3)) if not row else (m,r)
            for i in range(16):
                x=rand(-42,510);y=rand(64,121)+17*row;size=rand(33,83)
                if k==3:
                    poly(low,x-size,154,x,y,x+size,154);poly(hi,x-size,154,x,y,x-4,97,x+16,122,x,121)
                    poly(top,x,y,x+16,y+17,x+2,y+10,x,y+16,x-5,y+10,x-16,y+21)
                else:
                    oval(x,y+41,size,42,low);oval(x+12,y+26,size//2,22,low)
            for i in range(230):
                x=rand(-2,467);y=rand(121,134)+14*row;h=rand(2,15)
                poly(low,x-4,y,x,y-h,x+3,y,x+1,y+4,x-3,y+4)
        def cabin(x,y,scale=1):
            u=scale
            def q(xx,yy,wid,hgt,col):box(x+xx*u,y+yy*u,wid*u,hgt*u,col)
            q(-11,-19,23,19,dark);q(-9,-15,18,14,leaf);q(-1,-9,4,8,dark)
            q(-8,-10,4,5,glint);q(5,-10,3,5,glint);q(8,-27,3,9,dark)
            for j in range(11):q(-15+j,-17-j,31-2*j,2,dark if j in (0,10) else m if j%3==0 else r)
            q(-4,-28,10,1,top);q(0,-24,2,3,glint)
        if k==0:
            for j in range(4):cabin(42+86*j,140,1)
            # Waterwheel under an ivy roof.
            cabin(365,144,2)
            for rad,col in [(20,dark),(17,'#b76442'),(15,dark),(13,m)]:
                oval(338,129,rad,rad,col)
            for i in range(8):
                t=i*pi/4
                line(dark,338,129,338+round(cos(t)*18),129+round(sin(t)*18),w=2)
                box(335+round(cos(t)*18),127+round(sin(t)*18),7,4,'#f0a259')
            oval(338,129,4,4,dark);oval(338,129,2,2,top)
        if k==1:
            for j in range(5):cabin(20+32*j,144,1)
            for x,y in [(364,132),(255,146),(408,143)]:
                box(x,y-37,2,36,dark)
                poly('#ffe2a2',x-2,y-35,x-17,y-6,x-2,y-8)
                poly('#fe9055',x+2,y-26,x+11,y-6,x+2,y-8)
                poly(dark,x-18,y-5,x+14,y-5,x+9,y,x-13,y)
            x=102
            poly(dark,x-14,145,x-8,79,x+8,79,x+13,145)
            for j in range(4):
                xx=x-7-j;box(xx,87+j*13,15+j*2,13,'#fff0be' if j%2 else '#e44b42')
                box(xx,87+j*13,4,13,'#e9a678' if j%2 else '#ae3942')
                box(x,89+j*13,3,5,dark)
            box(x-12,81,25,5,dark);box(x-8,69,17,12,dark);box(x-6,70,13,11,glint)
            box(x-1,69,2,12,top);poly(dark,x-14,69,x,57,x+13,69);box(x-1,52,2,10,dark)
        if k==2:
            for x,h in ((55,3),(124,5),(410,4),(314,2)):
                for n in range(h):
                    w=20-2*n;y=145-15*n
                    box(x-w//2,y-15,w,15,dark)
                    for u in range(3):box(x-w//2+2+u*4,y-10,2,5,glint)
                    poly(dark,x-w-5,y-19,x-w,y-14,x,y-24,x+w,y-14,x+w+5,y-19,x+w-2,y-12,x-w+1,y-12)
                    line(leaf,x-w,y-15,x,y-22,x+w,y-15,w=2)
                    if n==h-1:box(x-1,y-32,2,13,dark);oval(x,y-32,2,3,top)
            oval(227,151,92,45,dark);oval(227,151,84,35,r);box(135,132,185,12,dark)
            for x in range(134,324,11):
                y=112+int(((x-227)/15)**2*.8)
                box(x,y-7,2,10,dark);box(x-2,y-9,5,4,glint)
                line(dark,x,y-4,x+11,108+int(((x-216)/15)**2*.8),w=2)
        # Both banks, and a reflection in horizontal broken streaks.
        for side in range(2):
            for i in range(22):
                x=side*468+rand(-86,86);y=rand(137,153)
                oval(x,y,rand(5,49),9,dark)
                box(x-6,y-2,20,1,top)
        w=pal[3]
        bank=img.crop((0,70,468,151)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        gradient(0,149,468,188,[w,e,f],3)
        for y in range(149,221):
            row=bank.crop((0,y-149,468,y-148))
            row.putalpha(int(158*(221-y)/72))
            img.alpha_composite(row,(rand(-3,3)+(y%4)*3,y))
        for i in range(465):
            x=rand(-29,468);y=rand(151,336);n=rand(2,29)
            col=interp(glint,e,rand(4,9)/10) if y<212 else interp(w,f,rand(3,8)/10)
            box(x,y,n,pick([1,1,2]),col)
        for i in range(49):
            y=rand(150,283);size=1+int((y-150)/6)
            box(sun+rand(-size-10,size+10),y,rand(2,24),1,interp(glint,e,min(.87,(y-150)/167)))
        # Pier at left, two wooden posts and dangling red festival lamps.
        for x in (7,26,71):
            box(x-2,146,13,51,ink);box(x,146,9,49,'#56304d');box(x+5,153,3,33,'#b36256')
            box(x-2,150,13,3,'#e19d5e');box(x-3,153,14,2,'#ffc883')
            oval(x+3,197,20,3,f);box(x-15,197,11,1,w)
        box(0,145,90,12,ink);box(0,147,88,6,'#9d4f42');box(0,150,88,3,'#5c3246')
        for x in range(-10,85,13):
            poly(ink,x-2,135,x+9,135,x+14,146,x,146)
            poly('#b5694c',x-1,136,x+8,136,x+12,145,x+1,145)
            box(x+3,137,2,6,'#df8950');box(x+2,143,10,2,'#f5b661')
        for x in (7,82):
            box(x-5,126,11,23,ink);box(x-3,126,7,21,'#974a43');box(x+1,127,2,18,'#de8351')
            box(x-4,126,9,3,'#f5c67e');box(x-4,131,9,3,'#78444a')
        if k in (0,2):
            for j in range(16):
                x=rand(5,454);y=rand(276,335) if j<9 else rand(172,285)
                if 74<x<422 and y<270:continue
                u=rand(6,18)
                oval(x,y,u+2,u//3+2,f);oval(x,y-2,u,u//3,dark);oval(x,y-4,u-1,u//3,leaf)
                box(x-u//2,y-u//3-3,u,1,top)
                if j%3==0:
                    for xx in (x-5,x,x+5):oval(xx,y-8,3,3,'#ff86aa')
                    oval(x,y-11,3,4,'#ffe4ca')
        if k==3:
            for j in range(9):
                x=rand(24,449);y=rand(285,329)
                oval(x,y,26,6,m);oval(x,y-4,25,5,top);box(x-22,y-5,41,3,glint)
        for side in (0,1):
            xx=467*side;dx=1 if not side else -1
            line(dark,xx,89,xx+20*dx,42,xx+111*dx,4,w=7)
            for j in range(95):
                x=rand(0,142);y=rand(-29,52)-int(x*.32);u=rand(6,15);x=xx+x*dx
                oval(x,y,u,u-2,dark);oval(x,y-2,u-1,u-4,leaf);box(x-3,y-u+4,9,2,top)
            if k==2:
                for x in [xx+19*dx,xx+53*dx,xx+82*dx]:
                    y=rand(36,64)
                    line(dark,x,5,x,y+18,w=2)
                    oval(x,y,9,11,dark);oval(x,y,7,10,'#ff5857');oval(x,y,5,9,'#ff9746');box(x-2,y-6,4,13,glint)
                    box(x-5,y+8,10,3,ink);box(x-1,y+12,3,6,top)
        save('lake'+str(k))
lakepaint()

@icon('camera')
def _():
    octo(1,6,24,17,3,ink);octo(3,7,20,14,2,'#8a4b6a');box(3,8,20,5,'#f18b5c')
    box(6,4,6,4,ink);box(7,4,4,3,'#fd6058')
    box(16,6,5,4,ink);box(17,7,3,2,shine)
    ball(12,15,7,['#27254d','#324999','#62c9f5','#e4fff2'])
    sparkle(4,4,shine)
atlas()

def festival():
    # Six independent skies and looping foreground bridges for the last train.
    global img,d
    pals=[
      ['#6042a0','#d971a2','#ffca74','#e08987','#975182','#593965','#342442','#ffe9a3'],
      ['#191536','#372368','#a456ac','#653289','#492b78','#352653','#211d3a','#ffe29d'],
      ['#3583c0','#81e3e3','#ffe4a7','#70b4b7','#2687a4','#245579','#253658','#fffbd0'],
      ['#20215a','#4560a7','#98cef3','#708dc5','#4a67ab','#294681','#1d2d60','#c4ffff'],
      ['#cb7cac','#ffb2b7','#ffe4b2','#d37b9c','#b05583','#89456a','#412b56','#ffebd0'],
      ['#150e31','#483986','#e584b3','#714d96','#573b81','#402969','#291e50','#fff4bb']]
    for k,pal in enumerate(pals):
        a,b,c,r,m,q,z,h=pal
        canvas(800,362)
        gradient(0,0,800,266,[a,b,c],3);box(0,266,800,96,m)
        if k==5 or k==3:
            for j in range(500):
                x=rand(0,799);y=int(120+(.22 if k==3 else -.25)*(x-399)+rand(-53,53))
                oval(x,y,rand(2,14),rand(2,10),interp(b,r,rand(3,8)/10))
            for j in range(720):
                x=rand(0,798);y=int(120+(.22 if k==3 else -.25)*(x-399)+rand(-75,75))
                box(x,y,rand(1,2),1,pick([h,c,'#d1c1ff',r]))
        for j in range(220):
            x=rand(0,799);y=rand(0,189)
            if j%18==0:sparkle(x,y,h)
            elif k in (1,3,5):box(x,y,1,1,pick([h,c,r]))
        sun=[576,637,286,540,538,622][k];sy=[122,86,136,103,133,120][k]
        halo=interp(r,h,.32)
        oval(sun,sy,45,45,halo);oval(sun,sy,40,40,h)
        if k==1:oval(sun-15,sy-9,36,36,a)
        if k==5:
            oval(sun,sy,41,41,'#f89d88')
            for i in range(35):
                t=rand(-35,33);w=int((40**2-t**2)**.5)
                box(sun-w,sy+t,w*2,rand(1,4),pick(['#ffc977','#ffdd96','#ffcf9c','#eb8898']))
            for j in range(5):
                for i in range(244):
                    t=i*pi/243;dx=round(73*cos(t));dy=round(10*sin(t)-.29*dx)
                    if i<30 or i>210:box(sun+dx,sy-dy+j,2,2,'#ffd197')
                    box(sun+dx,sy+dy+j,2,2,h if j%2 else '#e69adb')
        if k in (0,2,4):
            for i in range(25):
                t=rand(32,172);u=rand(-35,780);s=rand(8,22)
                light=interp(h,b,.4 if k==0 else .29)
                for j in range(rand(3,6)):
                    w=rand(6,s+6);x=u+j*16
                    oval(x,t,w*2,w,light);oval(x-1,t-4,w*2,w-4,h)
                box(u-39,t+2,137,6,light);box(u-46,t+10,115,2,h)
        for i in range(21):
            x=rand(-90,822);y=rand(138,223);u=rand(56,127)
            if k in (1,3,5):
                poly(r,x-u,265,x,y,x+u,265);poly(m,x,y,x+u,265,x-13,265,x+14,236)
                if k==3:poly('#b9d7ff',x-u//4,y+24,x,y,x+u//4,y+24,x+12,y+19,x+5,y+28,x-10,y+14)
            else:
                oval(x,y+44,u,59,r);oval(x+43,y+55,u,59,r)
        if k==1:
            for row in (0,1,2):
                for i in range(39):
                    x=rand(-5,786);y=rand(92+row*39,186+row*20);w=rand(23,56);col=[m,q,z][row]
                    box(x,y,w,278-y,col);box(x+5,y-4,w-10,4,col)
                    if i%3==0:box(x+w//2,y-21,2,18,col);box(x+w//2,y-23,2,2,c)
                    for u in range(x+4,x+w-5,6):
                        for t in range(y+5,278,9):
                            if rand(0,3)==1:box(u,t,3,4,pick([h,b,r,'#ffa189','#80effa']))
        if k==2:
            gradient(0,214,800,144,['#b3e4d7','#3fb6c9','#25518d'],3)
            for j in range(460):box(rand(0,798),rand(216,351),rand(2,42),1,pick([m,'#bbe7dd','#6bd5db','#fff7c8']))
            for x,y in ((104,240),(656,230),(325,221),(431,248)):
                line(q,x,y,x,y-57,w=2);poly(h,x-3,y-54,x-3,y-9,x-33,y-7)
                poly('#ff9a61',x+3,y-39,x+20,y-10,x+3,y-9);poly(z,x-32,y-6,x+24,y-6,x+17,y,x-23,y)
            for x in (579,):
                oval(x,220,72,10,q);box(x-10,142,21,78,z)
                for j in range(6):box(x-8,148+j*11,17,11,h if j%2 else '#fd6752')
                box(x-15,141,31,6,z);box(x-11,122,22,19,z);box(x-8,124,16,15,h)
                poly(z,x-17,124,x,105,x+17,124);box(x,99,2,12,z)
        elif k!=1:
            for row in range(3):
                col=[m,q,z][row]
                for i in range(42):
                    x=rand(-30,807);y=rand(207,244)+row*18;w=rand(17,44);ht=rand(13,40)
                    if i%2==0 or k==3:
                        box(x,y-ht//2,6,104,col)
                        for j in range(4):
                            yy=y-ht+j*10
                            poly(col,x-j*5-9,yy+18,x+1,yy-4,x+j*5+11,yy+18)
                            if k==3:line('#def4ff',x-j*5-8,yy+14,x+1,yy-4,x+j*5+9,yy+14,w=3)
                    else:
                        box(x,y,w,335-y,col);poly(col,x-4,y,x+w//2,y-ht,x+w+4,y)
                        for u in range(x+5,x+w-3,9):
                            for t in range(y+2,300,13):
                                if rand(0,3)==0:box(u,t,4,6,pick([h,r,c]))
            box(0,310,800,52,z)
        if k==4:
            for x,dx in [(0,1),(799,-1)]:
                line(z,x,258,x+25*dx,133,x+142*dx,27,x+217*dx,13,w=14)
                for i in range(103):
                    n=rand(0,224);xx=x+dx*n;yy=rand(-31,133)-n//3
                    rad=rand(6,31)
                    oval(xx,yy,rad,rad,q);oval(xx,yy-5,rad,rad-2,'#ec83a5');oval(xx-2,yy-9,rad-3,rad-6,'#ffbbcb')
                    for j in range(9):box(xx+rand(-19,19),yy+rand(-17,9),3,2,pick(['#ffe6e0','#dc6097','#f3779f']))
        save('journey'+str(k))
        canvas(160,128)
        box(0,0,160,8,z);box(0,2,160,2,r);box(0,10,160,3,q)
        for j in range(8):
            x=j*20
            box(x,5,15,8,q);box(x,6,13,3,r)
        box(0,13,160,30,z);box(0,14,160,6,q);box(0,17,160,1,m)
        for j in range(5):
            box(j*32+1,23,31,10,q);box(j*32+2,24,29,2,m)
        oval(80,113,80,76,z);oval(80,113,63,65,m);oval(80,113,59,61,z)
        # An actual transparent arch shows the river below.
        oval(80,113,53,55,(0,0,0,0));box(0,42,27,86,z);box(133,42,27,86,z)
        for x in (2,139):
            box(x,41,18,72,q)
            for y in range(45,110,9):box(x+1,y,16,6,m)
        for j in range(14):
            theta=(j+.5)*pi/14;xx=round(80+70*cos(theta));yy=round(112-70*sin(theta))
            box(xx-3,yy,6,3,h if k!=1 else '#ff7fa7')
        save('trestle'+str(k))
    canvas(800,81)
    for j in range(38):
        x=j*22
        box(x,4,4,55,ink);box(x+1,5,2,53,'#915356')
    box(0,0,800,6,ink);box(0,1,800,2,'#e29368');box(0,54,800,27,ink)
    for x in range(-5,800,26):
        poly('#a05448',x+1,57,x+24,57,x+29,68,x+3,68);box(x+3,57,19,2,'#e6976c')
        box(x,70,24,7,'#69394d');box(x+1,71,22,2,'#ac6159')
    save('platform')
festival()

@icon('candy')
def _():
    for x,dx in ((2,1),(23,-1)):
        poly(ink,x,4,x+dx*9,9,x+dx*9,17,x,21,x+dx*2,13)
        poly('#fd5694',x+dx*2,8,x+dx*8,11,x+dx*8,15,x+dx*2,18,x+dx*4,13)
    ball(12,12,10,['#8a3c76','#fe5795','#ffabc1',shine])
    line(shine,7,17,14,17,17,14,17,11,14,9,11,9,9,12,12,14,14,13,w=2)
atlas()
def sugarTower():
    canvas(96*4,36*6)
    palettes=[
        ['#492447','#9b3755','#e94a5a','#ffa473','#ffe6a4'],
        ['#234254','#247979','#43c5a3','#97f199','#eaffb5'],
        ['#462558','#8c4796','#bf56cd','#ff9cef','#fff0fa'],
        ['#4b2956','#6443a2','#6c8ff1','#8cf2ff','#e6fcff'],
        ['#703143','#a6443e','#e78326','#ffc039','#fff084'],
        ['#442455','#823785','#ed6295','#f9a59e','#ffebb7']]
    for i,(q,m,n,l,h) in enumerate(palettes):
        for j in range(4):
            x=96*j;y=i*36
            octo(x,y,96,36,6,ink);octo(x+2,y+2,92,32,5,q);octo(x+3,y+3,90,27,4,m)
            octo(x+5,y+3,86,23,3,n);octo(x+8,y+4,80,14,3,l)
            box(x+12,y+4,72,2,h);box(x+7,y+7,6,3,h);box(x+5,y+11,2,7,l)
            for u in range(9):
                xx=x+8+9*u
                if i==0:box(xx,y+25,6,4,n);box(xx+1,y+28,3,1,q)
                if i==1:poly(n,xx,y+28,xx+4,y+23,xx+7,y+23,xx+3,y+28)
                if i in (2,3):oval(xx,y+26,3,3,n);box(xx-1,y+24,3,1,l)
                if i in (4,5):poly(l,xx,y+25,xx+2,y+22,xx+5,y+25,xx+2,y+28)
            if i==5:
                for u in range(6):
                    xx=x+9+13*u
                    box(xx,y+4,11,2,['#ff81a2','#ffe491','#85fc91','#6cf5fb','#9db6ff','#ff91f9'][u])
                sparkle(x+84,y+10,h)
            for u in range(j):
                X=x+[27,66,49][u]
                Y=y+1
                line(q,X,Y,X+4,Y+6,X-2,Y+12,X+5,Y+18,X-4,Y+24,X+3,Y+31,w=3)
                line(h,X+1,Y,X+5,Y+6,X-1,Y+12,X+6,Y+18,X-3,Y+24,X+4,Y+31)
                line(q,X,Y+11,X-7,Y+8,X-9,Y+6,w=2)
    save('bonbons')
    for k,(a,b,c) in enumerate((('#43265a','#ff8097','#ffc66c'),('#24435c','#44c5b2','#cedd72'),('#231c58','#7357bd','#f78ad3'))):
        canvas(468,337);gradient(0,0,468,337,[a,b,c],5)
        for j in range(68):
            t=2*pi*j/68
            if j%2:continue
            poly(interp(a,b,.37),234,191,234+round(391*cos(t)),191+round(391*sin(t)),234+round(391*cos(t+.053)),191+round(391*sin(t+.053)))
        for j in range(61):
            x,y=rand(6,464),rand(0,312)
            if j%4==0:sparkle(x,y,c)
            else:box(x,y,2,2,b)
        for j in range(18):
            x=rand(4,458);y=rand(101,290)
            box(x-2,y,4,320-y,'#ffcd95')
            oval(x,y,14,14,a);oval(x,y,12,12,b);oval(x,y,8,8,c);oval(x,y,5,5,b);box(x-3,y-6,6,4,shine)
        for j in range(24):
            x=rand(-12,478);y=rand(306,347)
            oval(x,y,31,42,a);oval(x,y+3,30,41,b);oval(x,y+16,28,34,c)
        box(0,314,468,23,a);box(0,314,468,3,c)
        for u in range(37):poly(b,13*u,319,13*u+5,319,13*u-2,333,13*u-7,333)
        save('tower'+str(k))
sugarTower()

# Three miniature parade streets and eighteen ornamental flower carts.
@icon('blossom')
def parade_mark():
    for a in [i*pi*.4-.5*pi for i in range(5)]:
        x=13+round(7*cos(a));y=13+round(7*sin(a))
        oval(x,y,5,5,ink)
        oval(x,y,4,4,'#c6426f');oval(x,y-1,4,3,'#ff8695')
        box(x-2,y-3,3,2,'#ffe0c2')
    ball(13,13,6,['#b04544','#ffa72f','#ffea69','#fffdda'])
atlas()

parade_pal=[
['#ab4236','#ff6c35','#ffc958'],['#327259','#5dd279','#f6ff88'],['#1c6488','#3bb9ca','#aafffa'],
['#952b65','#fe6297','#ffe695'],['#674495','#9e7bda','#ffeead'],['#b32b43','#ff663b','#ffcc43'],
['#8f4a54','#c48a58','#ffe2a1'],['#25756a','#5bbe8c','#d7fd78'],['#4946a1','#93b4f6','#fbfdff'],
['#94284b','#fa5f68','#ffbc46'],['#5e3996','#b576f8','#ffcfe7'],['#875587','#ffb43d','#ffef78'],
['#0d6275','#41d7d1','#fdfaab'],['#9e537e','#ec85be','#fee9e6'],['#a4453d','#ed7726','#ffe07c'],
['#593697','#b762ed','#fdade1'],['#782e40','#d04033','#ffde59'],['#235e9f','#39b4f4','#ffed76']]
def cart_deck():
    canvas(6*96,3*68)
    badges=['sun','leaf','shell','disc','star','power','cookie','leaf','snow','balloon','orbit','crown','fan','shell','citrus','jelly','treasure','beacon']
    for i,(dark0,base,bright) in enumerate(parade_pal):
        x=i%6*96;y=i//6*68
        for k in (16,79):
            xx=x+k
            oval(xx,y+54,11,11,ink);oval(xx,y+54,9,9,'#71536a')
            oval(xx,y+54,8,8,ink);oval(xx,y+54,6,6,dark0);oval(xx,y+53,5,5,base);oval(xx,y+54,2,2,bright)
            box(xx-1,y+51,2,2,'#fff7d4')
        for j,dir in [(9,1),(84,-1)]:
            xx=x+j
            octo(xx-2,y+8,5,26,1,ink);box(xx-1,y+9,3,25,dark0);box(xx-1,y+11,1,19,bright)
            poly(ink,xx,y+9,xx+dir*20,y+13,xx,y+25)
            poly(base,xx,y+10,xx+dir*17,y+13,xx,y+22)
            for n in [3,6,9]:
                box(xx+n*dir,y+13,1,3,bright)
            oval(xx,y+8,4,4,ink);oval(xx,y+8,3,3,bright);box(xx-2,y+6,3,2,'#fff')
            poly('#154d53',xx,y+27,xx+dir*12,y+19,xx+dir*19,y+38,xx,y+41)
            poly('#399e6a',xx+dir*3,y+29,xx+dir*12,y+22,xx+dir*16,y+37)
            line('#9deb68',xx+dir*10,y+25,xx+dir*12,y+35)
        octo(x+6,y+25,84,31,5,ink)
        octo(x+8,y+27,80,27,4,dark0)
        octo(x+8,y+27,80,22,4,base)
        box(x+10,y+27,75,2,bright)
        octo(x+13,y+32,68,19,3,ink);octo(x+15,y+34,64,14,2,dark0)
        for j in range(13):
            xx=x+18+5*j;box(xx,y+36,2,9,base);box(xx,y+35,2,1,bright)
        box(x+7,y+50,82,4,ink);box(x+9,y+50,78,2,bright)
        for j in range(7):
            xx=x+j*12+11;yy=y+32+round(2*sin(.6*j))
            for a in [0,1.57,3.14,4.71]:
                u=xx+round(4*cos(a));v=yy+round(4*sin(a))
                oval(u,v,4,4,ink);oval(u,v,3,3,bright if j%2 else base)
                box(u-1,v-2,2,1,'#fff7c8')
            oval(xx,yy,3,3,dark0);oval(xx-1,yy-1,2,2,'#ffef9f')
        for j in [9,86]:
            oval(x+j,y+42,6,6,ink);oval(x+j,y+42,4,4,bright)
            five(x+j,y+41,2,'#fffde7')
        oval(x+47,y+39,17,16,ink);oval(x+47,y+39,15,14,bright)
        oval(x+47,y+39,13,13,dark0)
        img.alpha_composite(dict(icons)[badges[i]],(x+34,y+26))
    save('flower-carts')
cart_deck()
def boulevard():
    colors=[
      ['#8051ae','#ff8082','#ffd98d','#995379','#673c62','#d35458','#ff9852','#fedc77'],
      ['#211941','#563888','#d57aaf','#604692','#43306a','#f25686','#e784a5','#acb6fd'],
      ['#184d8a','#53abc8','#ffcd89','#5765a0','#38406d','#00b6bc','#69e6e4','#ffe895']]
    for k,(sky1,sky2,sky3,far,near,cc,dd,ee) in enumerate(colors):
        canvas(454,140)
        gradient(0,0,454,95,[sky1,sky2,sky3],2)
        for i in range(60):
            x,y=rand(3,450),rand(0,64)
            if i%7:sparkle(x,y,ee) if i%6==2 else box(x,y,2,1,'#fff7ca')
        oval(323,34,26,26,interp(sky2,sky3,.32))
        oval(323,34,23,23,ee);oval(323,34,21,21,'#fffcd8')
        if k==1:oval(316,28,17,18,interp(sky1,sky2,.45))
        else:
            for j in range(3):box(278,42+j*5,94,1+j,interp(sky2,sky3,.14+.12*j))
        for i in range(15):
            x,y=rand(-10,455),rand(18,61);c=interp(sky2,sky3,.62)
            box(x,y,rand(17,48),3,c);box(x+12,y-4,12,4,c)
            box(x-4,y+2,rand(23,68),1,sky3)
        if k==0:
            for i in range(16):
                x=i*33+rand(-14,14);y=rand(38,73)
                octo(x,y,26,59,4,far);box(x+17,y-12,6,18,far);box(x+15,y-12,10,3,sky3)
                for q in range(6):box(x+4+q%3*6,y+7+q//3*8,3,5,sky2)
            for j in range(10):
                x=27+j*40;y=rand(39,67)
                box(x-4,y,7,27,near);box(x-5,y+3,2,20,near)
                for i in range(9):
                    u=x+rand(-21,18);v=y+rand(-10,6)
                    oval(u,v,10,9,near);oval(u,v-3,10,8,cc);oval(u,v-6,8,6,dd)
                    box(u-1,v-10,4,2,ee)
        elif k==1:
            for j in range(21):
                x=22*j+rand(-13,13);y=rand(23,75)
                box(x,y,18,70,far);box(x+2,y-3,14,10,far);box(x+7,y-14,2,15,far)
                dot(x+7,y-14,cc)
                for u in range(32):
                    if rand(0,2):box(x+2+(u%4)*4,y+4*(u//4)+3,2,2,pick([ee,dd,sky2]))
            for i in range(0,452,77):
                poly(near,i-21,64,i+11,46,i+38,66);box(i-13,64,47,26,near)
                for j in range(6):box(i-4+j*5,65,3,8,dd)
                box(i-20,63,59,2,cc);line(ee,i-16,60,i+11,45,i+38,63)
        else:
            for i in range(13):
                x=i*39
                poly(far,x-38,73,x,rand(40,70),x+39,73)
            gradient(0,68,454,25,['#715eb7','#27b1cf',near])
            for i in range(85):
                x,y=rand(0,453),rand(69,89);box(x,y,rand(3,22),1,pick([ee,dd,sky3]))
            for x,y in [(67,54),(140,72),(271,68),(394,41)]:
                poly(near,x-22,y+12,x+21,y+12,x+13,y+20,x-12,y+20)
                box(x,y-22,2,35,near);poly(shine,x-2,y-20,x-18,y+9,x-2,y+9)
                poly(dd,x+3,y-12,x+17,y+9,x+3,y+9)
                line(cc,x-20,y+13,x+18,y+13,w=2)
        for i in range(0,454,20):
            box(i,87,3,18,near);box(i,87,3,2,ee)
        box(0,90,454,3,near);box(0,91,454,1,cc)
        for x in (24,104,358,428):
            box(x-2,29,5,73,ink);box(x-1,30,1,68,ee)
            octo(x-11,22,23,26,6,ink);octo(x-9,25,19,20,4,cc);octo(x-7,28,15,14,4,dd)
            octo(x-4,28,9,14,3,ee);box(x-1,20,3,5,ee);box(x-6,46,13,2,ee);box(x-6,49,13,4,near)
        for i in range(130):
            x,y=rand(-3,456),rand(92,102)
            oval(x,y,6,6,near);poly(near,x-6,y-4,x-5,y-8,x-1,y-4,x+4,y-8,x+6,y-4)
            box(x-2,y-2,1,1,ee);box(x+2,y-2,1,1,ee)
        box(0,103,454,37,near);box(0,103,454,2,ee)
        for j in range(3):
            for i in range(18):
                x=31*i-j%2*14;y=106+j*10
                box(x,y,30,9,interp(far,near,.45));box(x,y,30,1,far)
        for i in range(4):
            x=i*119-10
            for j in range(119):
                y=round(17*sin(j*pi/119))
                box(x+j,y,1,2,ink)
                if j%9==3:
                    poly([cc,dd,ee][j%5%3],x+j-4,y+2,x+j+4,y+2,x+j,y+10)
                    box(x+j,y+2,2,2,shine)
        save('boulevard'+str(k))
boulevard()

# Conveyor sprites. Each row is the same set of workshop equipment,
# manufactured with a different enamel paint.
@icon('parcel')
def parcel_badge():
    octo(1,5,24,18,3,ink);octo(3,6,20,15,2,'#a44f31')
    octo(4,6,18,13,1,'#fb9949');octo(0,3,26,10,2,ink)
    box(2,5,22,6,'#ffcd66');box(3,6,20,2,shine);box(10,4,6,17,'#b8444a')
    box(11,4,3,16,'#ff7063');box(5,14,4,3,'#ffede1');box(17,13,3,4,'#ffd27e')
atlas()
beltPaint=[['#884136','#e18b39','#ffe16c','#fffcd8'],['#135477','#2baa9d','#72f3c1','#eefff8'],
           ['#84345a','#df4968','#ff93a5','#fff1d7'],['#49307c','#8d59bc','#cab1fb','#fff0ff']]
def factories():
    canvas(48*6,48*4)
    for n,(shadow,body,light,hot) in enumerate(beltPaint):
        pal=beltPaint[n];y=n*48
        def unit(k,x,y):
            octo(x+2,y+4,44,43,6,ink)
            octo(x+4,y+6,40,39,5,'#51344d');octo(x+4,y+4,40,36,5,shadow)
            octo(x+5,y+3,38,35,5,body);box(x+10,y+3,28,2,light)
            for j in range(3):
                box(x+11+j*5,y+40,3,2,ink);box(x+29+j*3,y+40,2,2,light)
            octo(x+8,y+7,32,28,4,ink);octo(x+10,y+9,28,24,3,shadow)
        for k in range(6):
            x=48*k
            if k<5:unit(k,x,y)
            if k==0:
                for xx,yy in [(15,18),(24,13),(32,19),(23,23)]:ball(x+xx,y+yy,7,pal)
                octo(x+6,y+22,36,12,2,ink)
                box(x+8,y+24,32,6,body);box(x+8,y+24,32,2,hot)
                box(x+16,y+26,16,11,ink);box(x+19,y+28,10,7,shadow);box(x+20,y+29,8,2,light)
                sparkle(x+33,y+10,hot)
            elif k==1:
                ball(x+24,y+20,12,pal)
                for i in range(4):
                    u=x+9+10*i
                    box(u,y+24-3*(i%2),3,8,ink);box(u+1,y+25-3*(i%2),1,6,hot)
                sparkle(x+31,y+14,hot)
            elif k==2:
                octo(x+10,y+17,28,16,3,ink);octo(x+12,y+19,24,11,2,'#b7363d')
                for j in range(5):
                    box(x+14+j*4,y+23-j%2*3,3,7+j%2*3,'#ff9147');box(x+14+j*4,y+26-j%2*3,2,3+j%2*3,shine)
                octo(x+12,y+6,24,12,2,ink);octo(x+14,y+8,20,7,1,body)
                box(x+14,y+8,20,2,light);box(x+19,y+15,10,6,light)
            elif k==3:
                octo(x+10,y+15,28,17,3,ink);box(x+12,y+17,24,13,light)
                for u in [-1,1]:
                    oval(x+24+u*6,y+14,8,7,ink);oval(x+24+u*6,y+14,6,5,body)
                    oval(x+24+u*7,y+14,3,2,light)
                box(x+20,y+15,8,16,shadow);box(x+21,y+15,5,15,body);box(x+21,y+15,2,15,hot)
            elif k==4:
                octo(x+10,y+14,28,20,2,ink);box(x+12,y+16,24,16,'#c36d39');box(x+12,y+16,24,13,'#ffae5a')
                poly(ink,x+8,y+23,x+2,y+17,x+10,y+10,x+23,y+13,x+36,y+10,x+46,y+17,x+38,y+23,x+23,y+18)
                poly('#ffeea0',x+9,y+20,x+5,y+17,x+11,y+12,x+21,y+14,x+21,y+16)
                poly('#ffcf61',x+38,y+21,x+43,y+17,x+36,y+12,x+26,y+14,x+26,y+16)
                box(x+18,y+23,12,7,shadow);box(x+20,y+24,8,5,light)
            elif k==5:
                for i in range(3):
                    u=x+[3,22,13][i];v=y+[21,20,4][i]
                    octo(u,v,22,23,3,ink);octo(u+2,v+2,18,19,2,'#8e463a')
                    box(u+3,v+3,16,15,'#bd754e');box(u+5,v+5,12,11,'#803e39')
                    for j in range(10):
                        box(u+5+j,v+6+j,3,2,'#f1ac66');box(u+14-j,v+6+j,3,2,'#dc9656')
                    box(u+3,v+3,16,2,'#ffcc7f')
    save('packing')
factories()
def depot():
    for r in range(4):
        canvas(267,84)
        a,b,c,e=beltPaint[r]
        gradient(0,0,267,61,[a,b,c],2)
        oval(173,35,25,25,c);oval(173,35,22,22,e)
        for j in range(22):
            u=rand(-6,253);v=rand(4,51)
            box(u,v,rand(10,27),2,c);box(u+9,v-3,rand(8,16),4,c)
        for j in range(18):
            u=16*j-7;v=rand(26,57)
            box(u,v,14,58,interp(a,ink,.29));box(u+2,v-4,11,8,a)
            box(u+3,v-13,4,20,a)
            for p in range(3):
                box(u+1+p*4,v+3,2,4,c);box(u+1+p*4,v+9,2,4,b)
        for u in [0,218]:
            box(u,0,42,84,ink)
            for j in (1,27):
                box(u+j,0,14,83,a);box(u+j+1,0,5,83,b);box(u+j+4,0,2,83,c)
                for v in (7,30,61):
                    box(u+j-1,v,16,7,ink);box(u+j,v+2,14,3,b);box(u+j,v+2,14,1,c)
        box(0,59,267,25,ink)
        for j in range(14):
            u=20*j;oval(u+11,71,9,9,a);oval(u+11,70,7,7,b);oval(u+11,70,4,4,a)
            box(u,60,18,2,c);box(u,81,18,1,b)
        save('depot'+str(r))
depot()

# Handmade picture cards, five sets of eight. Backgrounds, frames, emblems
# and postmarks are separate layers so illustrations work at either size.
@icon('post')
def mail_symbol():
    octo(0,5,26,19,3,ink);octo(2,7,22,15,2,'#ef9650')
    box(2,7,22,11,'#ffe1a0')
    poly('#ba5153',2,7,23,7,13,18);poly('#fff8db',2,7,23,7,13,15)
    line('#c47a60',3,19,9,14);line('#c47a60',22,19,16,14)
    oval(13,15,5,5,'#992e5c');oval(13,14,4,4,'#ed4753')
    five(13,14,2,'#ffdd6a')
    sparkle(21,6,shine)
@icon('foil')
def foil_symbol():
    octo(4,5,21,19,3,ink);octo(5,6,19,16,3,'#fb7a53')
    octo(1,1,20,21,4,ink);octo(3,3,16,17,3,'#c35938')
    octo(3,3,16,15,3,'#ffcc67')
    for i in (1,6,10,16):box(3,i,2,2,'#fff3ad')
    box(6,4,10,13,'#ee804f');five(11,10,3,'#fffad8');box(13,6,2,2,'#fff')
    sparkle(19,5,shine);sparkle(6,17,shine)
atlas()
mailPal=[
    ['#1e1c47','#374190','#467add','#6deafa','#cefff6'],
    ['#472139','#a04439','#e78336','#ffdf58','#fff9bf'],
    ['#2c1647','#67319d','#b55ae1','#fc9cf3','#f9ecff'],
    ['#133452','#126973','#23bba0','#8ef577','#fbffe2'],
    ['#4e1f3c','#992455','#ed4c63','#ff9d72','#fff6c4']]
def printing():
    tiles=[]
    badges=['burst','split','diamond','train','parcel','fan','star','gear','gold','coin','fish','treasure','value','crown','basket','beacon','pulse','starbit','orbit','ghost','jelly','snow','island','orbit','key','speed','power','bowl','clock','clock','lab','disc','paint','bell','gift','town','ticket','egg','sun','blossom']
    if len(mailPal)>5:badges+=['leaf','bowl','citrus','blossom','fan','pulse','basket','town','fan','shell','jelly','beacon','bond','speed','orbit','island']
    for id_,sym in enumerate(badges):
        row=id_//8;j=id_%8
        a,b,c,e,f=mailPal[row]
        canvas(128,78,a)
        gradient(0,0,128,78,[a,b,c,a],2)
        for i in range(10):
            angle=2*pi*i/10+.5*j
            poly(interp(c,b,.46),64,41,64+round(cos(angle)*91),41+round(sin(angle)*91),64+round(cos(angle+.16)*91),41+round(sin(angle+.16)*91))
        if j in (0,3,6):
            for i in range(6):
                u=rand(10,115);v=rand(6,62)
                box(u-7,v,10,2,e)
                box(u-3,v-3,12,4,interp(e,c,.7))
                box(u+3,v+1,14,2,e)
        if row==0:
            for k in range(3):
                for i in range(7):
                    xx=i*21-4;yy=45+12*k+rand(-15,4)
                    octo(xx,yy,22,42,2,[b,c,a][k])
                    for ii in range(2):box(xx+4+ii*6,yy+6,4,5,[c,e,b][k])
                    box(xx,yy,22,2,[c,e,b][k])
            for sign in [-1,1]:
                gear(64+52*sign,12+37*((j+sign)%3)/2,14,a,b,c,9,j)
        if row==1:
            for k in range(32):
                u=rand(-5,132);v=rand(59,86);rr=rand(6,11)
                oval(u,v,rr,rr-2,a);oval(u,v-1,rr-2,rr-3,c);oval(u,v-1,rr-4,rr-5,e)
                box(u-4,v-4,4,2,f)
            for k in range(4):
                x0=12+k*32;y0=(k*23+j*42)%41
                oval(x0,y0,7,7,a);oval(x0,y0-1,5,6,e);box(x0,y0-4,1,7,c)
        if row==2:
            for k in range(14):
                oval(64+round(sin(j)*12),42,71-k*5,24-k,interp(b,c,k/17))
            for k in range(90):
                u=rand(0,128);v=rand(0,77);box(u,v,1+rand(0,1),1,e)
            for k in range(3):
                xx=rand(15,118);yy=rand(7,60)
                line(f,xx,yy,xx-11,yy+13,xx-4,yy+13,xx-15,yy+30,w=2)
        if row==3:
            for k in range(7):
                x0=rand(-2,130);y0=rand(0,76);gear(x0,y0,rand(11,19),a,b,c,10,j+k*.45)
            for k in range(6):
                dot(rand(2,122),rand(2,70),f)
        if row==4:
            for k in range(6):
                xx=23*k+2;yy=rand(14,64)
                line(a,xx,yy,xx+2,78,w=2)
                oval(xx,yy,11,14,a);oval(xx,yy-1,9,12,c);oval(xx+1,yy-2,7,10,e)
                box(xx-4,yy-10,4,3,f)
            for k in range(12):
                oval(k*11,77+round(sin(k)*5),16,11,b);oval(k*11,82+round(sin(k)*5),15,12,a)
        if row==5:
            oval(96,18,10,10,e)
            for yy in [47,56,69]:
                for xx in range(5,142,26):
                    oval(xx,yy+rand(-3,4),19,13,b if yy==47 else c if yy==56 else a)
                    for off in range(5):
                        x0=xx+rand(-13,14);y0=yy+rand(-6,7)
                        oval(x0,y0,3,3,pick([e,'#fa9672','#ef4e83','#ffd562']))
                        dot(x0,y0,f)
                        box(x0,y0-4,2,2,b)
        if row==6:
            oval(24,18,15,15,e)
            for ii in range(19):
                x0=rand(0,128);y0=rand(4,46);r=rand(2,5)
                oval(x0,y0,r,r,c);oval(x0,y0,r-1,r-1,b);box(x0+1,y0-1,2,2,f)
            for ii in range(4):
                for xx in range(-4,143,22):
                    h=round(47+ii*11+5*sin((xx+j*5)/32))
                    oval(xx+ii*5,h,14,9,e);oval(xx+ii*5,h+3,14,9,[c,b,a,b][ii])
        if j in (0,1):
            for u in (-1,1):
                for p0 in range(4):
                    poly(a,64+u*14,38+p0*4,64+u*(55-4*p0),14+11*p0,64+u*(50-5*p0),36+7*p0,64+u*13,56)
                    poly(e,64+u*18,39+p0*4,64+u*(52-5*p0),20+10*p0,64+u*(44-5*p0),33+8*p0,64+u*18,53)
        else:
            oval(64,38,33,33,a);oval(64,37,32,32,e);oval(64,37,30,30,b)
            for k in range(14):
                xx=64+round(28*cos(2*pi*k/14));yy=37+round(28*sin(2*pi*k/14))
                box(xx-1,yy-1,3,3,e)
            oval(64,37,25,25,a);oval(64,37,23,23,interp(a,b,.5))
        sprite=dict(icons)[sym].resize((52,52),Image.Resampling.NEAREST)
        img.alpha_composite(sprite,(38,11))
        for x1,y1 in [(17,15+j*4),(92,10),(110,53),(25,60),(41,23)]:sparkle(x1,y1,f)
        box(0,0,128,2,a);box(0,77,128,1,e)
        for x1 in (1,126):
            box(x1,2,1,74,e)
            for yy in (3,72):box(x1-1,yy,3,3,f)
        tiles.append(img.copy())
    canvas(1024,78*((len(tiles)+7)//8))
    for i,tile in enumerate(tiles):img.alpha_composite(tile,(128*(i%8),78*(i//8)))
    save('postal')
printing()

def route_panels():
    for k in range(3):
        a,b,c,e,f=mailPal[[1,2,0][k]]
        canvas(660,119,a)
        gradient(0,0,660,85,[[a,'#1b1a48','#3a56aa'][k],b,c,e],2)
        oval(470,34,31,31,c);oval(470,34,27,27,e);oval(470,34,24,24,f)
        if k==1:oval(459,29,21,21,b)
        for i in range(86):
            xx=rand(-14,661);yy=rand(0,62)
            if k==1:
                if i%4==0:sparkle(xx,yy,e)
                else:box(xx,yy,2,1,f)
            elif i%2==0:
                box(xx-8,yy,rand(16,46),2,c)
                box(xx+5,yy-3,14,3,interp(c,e,.53))
        for j in range(2):
            shade=interp(b,a,.4+.5*j)
            for i in range(21):
                x0=i*36-9;v=rand(26,71)+19*j
                if k==2:poly(shade,x0-42,92,x0,v+14,x0+55,92)
                elif k==1:
                    box(x0,v,26,99,shade);box(x0+5,v-4,17,9,shade)
                    for l in range(12):box(x0+4+l%3*7,v+3+l//3*6,3,3,pick([b,c,e]))
                else:
                    box(x0,v+9,32,89,shade);poly(shade,x0-3,v+12,x0+16,v-2,x0+35,v+12)
                    for l in (3,16):box(x0+l,v+15,8,7,c);box(x0+l+3,v+15,1,7,b)
        if k==2:
            gradient(0,70,660,49,[c,b,a],3)
            for i in range(111):
                box(rand(0,654),rand(73,116),rand(4,21),1,pick([c,e,f]))
            for u in range(26,661,118):
                box(u,28,4,78,a)
                poly(f,u+5,30,u+35,72,u+5,72)
                poly(e,u-2,44,u-2,72,u-26,72)
                poly(a,u-28,77,u+43,77,u+32,87,u-21,87)
        for u in [31,181,335,486,640]:
            box(u,8,4,96,a);box(u-11,12,26,4,a);box(u,10,1,67,c)
            box(u-10,7,3,6,a);box(u+10,7,3,6,a)
            for i in range(150):
                y=round(12+9*sin(i*pi/150))
                box(u+i,y,2,1,a)
                if i%21==0:oval(u+i,y+3,2,3,e)
        for i in range(110):box(6*i,96,4,18,a)
        box(0,92,660,4,a);box(0,92,660,1,e);box(0,112,660,7,a)
        for u in range(0,660,20):box(u,113,16,1,c)
        save('mailroute'+str(k))
route_panels()

@icon('factory')
def plant_symbol():
    octo(3,4,6,17,1,ink)
    box(4,5,4,14,'#d96748');box(4,5,4,2,'#fff1a0');box(5,8,1,8,'#ffa052')
    octo(10,2,6,17,1,ink);box(11,3,4,14,'#be4560');box(11,4,4,2,'#fff1a0')
    poly(ink,1,13,9,9,9,13,16,9,16,13,24,8,24,23,1,23)
    poly('#ef943d',2,14,8,11,8,15,15,11,15,15,23,10,23,22,2,22)
    box(2,19,21,3,'#ad4851')
    for x in [4,10,16]:
        box(x,15,5,6,ink);box(x+1,16,3,3,'#53d6fc');box(x+1,16,3,1,'#fffcea')
    sparkle(20,5,'#ffef96')
@icon('bond')
def voucher():
    octo(2,4,22,18,3,ink);octo(3,5,20,16,3,'#335990');octo(3,5,20,14,2,'#48cdcc')
    box(4,7,17,10,'#d6ffdd');box(5,8,15,8,'#258fa7')
    for x in [6,9,15,18]:
        box(x,6,1,1,'#165675');box(x,17,1,1,'#165675')
    oval(13,13,5,5,ink);oval(13,12,4,4,'#ffab3f')
    oval(13,13,2,1,ink)
    for x in [11,13,15]:dot(x,11,ink)
    box(12,8,3,1,shine)
@icon('rainbow')
def prismatic():
    oval(12,13,11,11,ink)
    for j,c in enumerate(['#ea437d','#f67845','#ffc349','#cafa69','#53ebdd','#4d9eff','#9264ff','#e599ff']):
        for yy in range(3,24):
            for xx in range(2,23):
                if (xx-12)**2+(yy-13)**2<=100 and 3<=xx+yy-4*j<7:
                    dot(xx,yy,c)
    for x,y in [(11,6),(7,9),(7,12),(18,16)]:
        box(x,y,3,2,'#fffadf')
    sparkle(20,5,'#ffffff')
    sparkle(8,9,'#ffffff')
atlas()
def avenues():
    for k,(a,b,c,e,f,s) in enumerate([
       ('#43254e','#a54e6a','#ee825f','#ffd489','#fff9bd','#976596'),
       ('#1c2047','#423979','#8d5abd','#ff9abe','#ffef98','#67bddd'),
       ('#1e3961','#4076ac','#66c6ce','#fff2b0','#fff8e3','#e7768c')]):
        canvas(720,104)
        gradient(0,0,720,92,[b,c,e,f],3)
        oval(570,41,29,29,f)
        if k==1:oval(561,35,25,24,b)
        for j in range(36):
            x=rand(-28,730);y=rand(0,52)
            if k==1:
                if j%6==0:sparkle(x,y,f)
                else:box(x,y,2,1,f)
                continue
            for i in range(rand(2,5)):
                w=rand(6,34)
                octo(x+i*9,y+i%2*3,w,6+3*(k==2),2,interp(e,f,.4))
        for j in range(20):
            x=j*40-38
            poly(c,x-51,72,x,rand(21,51),x+69,72)
        if k==2:
            box(0,61,720,18,b);box(0,62,720,5,c)
            for j in range(65):box(rand(1,712),rand(63,77),rand(2,19),1,f)
            for x in range(18,720,103):
                poly(f,x,66,x,45,x+16,66);poly(e,x-2,66,x-2,55,x-13,66)
                box(x-1,44,1,25,a);poly(a,x-16,68,x+22,68,x+17,73,x-12,73)
        else:
            for j in range(55):
                x=j*14-3;y=rand(32,68);w=rand(10,26)
                box(x,y,w,79-y,b);box(x+2,y-3,w-5,4,b)
                if j%5==1:box(x+7,y-14,2,15,b);box(x+6,y-14,4,3,e)
                for u in range(y+4,75,5):
                    for v in range(x+2,x+w-2,5):
                        box(v,u,3,2,pick([c,e,a,b]))
        for x in range(0,732,120):
            box(x,6,3,72,a)
            for j in range(120):
                y=round(4+sin(pi*j/120)*10)
                box(x+j,y,1,1,a)
                if j%19==11:
                    box(x+j,y,1,3,a)
                    oval(x+j,y+5,3,3,a);oval(x+j,y+5,2,2,f)
        box(0,78,720,26,a);box(0,80,720,14,b);box(0,80,720,3,e)
        for x in range(0,720,24):
            box(x,81,1,4,a);box(x+5,89,15,2,c);box(x-3,95,19,1,e)
            box(x,98,11,2,b);box(x+12,101,11,1,b)
        save('avenue'+str(k))
    canvas(6*94,3*82)
    pallets=[
     ('#913945','#d85e41','#ffad46','#ffed8d'),('#186959','#259161','#70dc75','#d4f78b'),('#38488c','#327cbc','#55d7ed','#c0fcff'),
     ('#6c295e','#c42d68','#fc709f','#ffe0ac'),('#403676','#6556ae','#a981f1','#d9ecff'),('#8d3758','#ed4d49','#ff8845','#fff295'),
     ('#893442','#bd5742','#ed9657','#fff4bc'),('#286052','#30804d','#85c960','#ffdf76'),('#25458b','#4878b1','#73dcfd','#ffffff'),
     ('#822147','#ca3d55','#fc765d','#ffca5c'),('#543478','#9054a6','#dc85d7','#ffc4d8'),('#7c4e45','#d4973e','#ffd55d','#fff6c1'),
     ('#23576a','#359487','#7ed7b3','#deffd0'),('#89356f','#c9598a','#fb9fb4','#fff7c2'),('#aa4939','#e4782f','#ffbf43','#ffffb4'),
     ('#5b438b','#9a5eb7','#ea96e9','#ffe1fb'),('#614258','#b97937','#ecaa4c','#fff892'),('#195178','#2f82b6','#69c5e7','#fffdc9')]
    for k,(a,b,c,e) in enumerate(pallets):
        x=k%6*94;y=k//6*82
        octo(x+5,y+73,85,8,3,ink)
        octo(x+13,y+38,68,41,3,ink)
        box(x+15,y+40,64,36,b)
        box(x+18,y+46,59,27,c)
        box(x+15,y+70,64,5,a)
        box(x+16,y+74,62,2,c)
        for q in [20,56]:
            octo(x+q,y+49,17,20,2,ink)
            box(x+q+2,y+51,13,15,'#294368')
            box(x+q+3,y+52,11,9,e)
            box(x+q+3,y+53,11,7,'#f8a34a')
            box(x+q+7,y+51,2,15,a)
            box(x+q+2,y+56,12,2,a)
            box(x+q-1,y+68,19,2,ink)
        octo(x+38,y+50,17,27,2,ink)
        box(x+40,y+52,13,23,a);box(x+42,y+53,9,12,e)
        box(x+43,y+54,7,9,'#417996');box(x+50,y+66,2,2,e)
        box(x+34,y+75,25,4,ink);box(x+35,y+75,22,2,e)
        # Distinct silhouettes for each of the workshops.
        if k in [0,2,5,6,10,16]:
            for j in range(1+k%3):
                u=x+17+19*j;v=y+9+(j%2)*7
                octo(u,v,14,29,2,ink);box(u+2,v+2,10,25,b);box(u+3,v+3,4,25,c)
                box(u+1,v+9,11,5,e);box(u-2,v,18,6,ink);box(u,v+1,14,3,c)
            poly(ink,x+11,y+30,x+64,y+17,x+81,y+27,x+81,y+37,x+11,y+37)
            poly(c,x+13,y+31,x+64,y+20,x+79,y+28,x+79,y+36,x+13,y+36)
        if k in [1,4,8,13,15]:
            for j in [0,1]:
                u=x+28+36*j
                oval(u,y+34,20,19,ink);oval(u,y+34,18,17,a)
                oval(u,y+33,15,16,c);oval(u,y+32,12,15,b)
                line(e,u-12,y+25,u-8,y+21,u-5,y+20,w=2)
                box(u-2,y+17,3,15,c)
        if k in [3,9,11,17]:
            for j in [0,1]:
                u=x+18+j*40;v=y+8+(j%2)*6
                octo(u,v,18,32,3,ink);box(u+2,v+2,14,29,c)
                box(u+5,v+4,8,25,b)
                for h in range(4):box(u+6,v+5+5*h,6,3,e)
                poly(ink,u-4,v+3,u+9,v-7,u+22,v+3)
                poly(c,u,v+1,u+9,v-5,u+18,v+1)
        if k in [7,12,14]:
            poly(ink,x+4,y+39,x+46,y+8,x+90,y+39)
            poly(c,x+8,y+37,x+46,y+11,x+85,y+37)
            poly(b,x+13,y+37,x+46,y+17,x+79,y+37)
            if k==12:
                for j in range(4):
                    t=.3+j*pi*.5
                    line(ink,x+46,y+22,x+46+round(22*cos(t)),y+22+round(22*sin(t)),w=6)
                    line(e,x+46,y+22,x+46+round(21*cos(t)),y+22+round(21*sin(t)),w=3)
        octo(x+8,y+33,77,15,3,ink);box(x+10,y+35,73,10,a)
        for j in range(9):
            u=x+11+j*8
            octo(u,y+35,7,11,1,c if j%2 else e)
            box(u,y+42,7,3,b if j%2 else c)
        oval(x+47,y+30,15,15,ink);oval(x+47,y+29,13,13,a);oval(x+47,y+29,12,12,e)
        oval(x+47,y+29,10,10,b)
        for u in [x+8,x+75]:
            octo(u,y+66,11,12,2,ink);box(u+1,y+67,9,9,b)
            box(u+2,y+68,7,2,e);box(u+2,y+72,7,1,c)
    save('shops18')
avenues()

mailPal+=[['#143c42','#1c7b57','#90bc43','#ffda6b','#fffab9'],['#102652','#245fa4','#2591c1','#5af5f2','#eaffff']]
printing()
