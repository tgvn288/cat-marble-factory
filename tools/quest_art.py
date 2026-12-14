"""The Expedition. Original small-scale pixel scenery and character sheets."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageColor, ImageChops
import random
from math import pi, cos, sin, sqrt
root=Path(__file__).resolve().parents[1]
dest=root/'art'
seed=random.Random(55419)
rnd=seed.randint
pick=seed.choice
I='#201931'
W='#fff8dd'
A='#ffd34b'
R='#f57557'
def canvas(w,h,c=None):
    global img,d
    img=Image.new('RGBA',(w,h),c)
    d=ImageDraw.Draw(img)
def save(name):
    img.save(dest/(name+'.png'),optimize=True)
def B(x,y,w,h,c):
    if w>0 and h>0:d.rectangle((int(x),int(y),int(x+w-1),int(y+h-1)),fill=c)
def D(x,y,c):
    d.point((x,y),c)
def P(c,*p):
    d.polygon(p,fill=c)
def L(c,*p,w=1):
    d.line(p,fill=c,width=w)
def O(x,y,w,h,c):
    d.ellipse((x-w,y-h,x+w,y+h),fill=c)
def Q(x,y,w,h,r,c):
    u=x+w-1;v=y+h-1
    P(c,x+r,y,u-r,y,u,y+r,u,v-r,u-r,v,x+r,v,x,v-r,x,y+r)
def mix(a,b,t):
    if type(a)==str:a=ImageColor.getrgb(a)
    if type(b)==str:b=ImageColor.getrgb(b)
    return tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def grad(x,y,w,h,cs,step=2):
    for i in range(0,h,step):
        v=i*(len(cs)-1)/h
        B(x,y+i,w,min(h-i,step),mix(cs[int(v)],cs[int(v)+1],v%1))
def glint(x,y,s,c):
    B(x-s,y,2*s+1,1,c);B(x,y-s,1,2*s+1,c)
    if s>=3:B(x-1,y-1,3,3,c)
def five(x,y,r,c):
    pts=[]
    for i in range(10):
        rad=r*(.52 if i%2 else 1);a=i*pi/5-pi/2
        pts.extend([round(x+cos(a)*rad),round(y+sin(a)*rad)])
    P(c,*pts)
def ring(x,y,r,c1,c2,c3):
    O(x,y,r,r,c1);O(x,y-1,r-2,r-2,c2);O(x,y-2,r-4,r-4,c3)
    B(x-int(r*.48),y-int(r*.53),max(2,r//2),2,W)
def cloud(x,y,s,a,b,c):
    vals=[(0,.15,.43),(.4,.1,.52),(.9,-.14,.6),(1.25,-.2,.8),(1.7,0,.6),(2.1,.04,.33),(2.4,.23,.26)]
    for j,(u,v,w) in enumerate(vals):
        xx=x+round(s*u);yy=y+round(s*v);r=round(s*w)
        O(xx,yy,r,round(.75*r),a)
        O(xx,yy-2,r-1,round(.7*r),b)
        O(xx,yy-round(.3*r)-1,max(1,r-2),round(.41*r),c)
    B(x-s//2,y+s//4,3*s,round(s*.3),b)
    B(x-s//2-3,y+s//2,3*s+5,s//6+1,a)
def stone(x,y,r,cs):
    a,b,c=cs
    P(a,x-r,y,x-r,y-r//2,x-r//2,y-r,x+r//2,y-r,x+r,y-r//2,x+r,y)
    P(b,x-r+1,y-1,x-r+1,y-r//2,x-r//2,y-r+1,x+1,y-r+1,x+r//3,y-2)
    L(c,x-r+2,y-r//2,x-r//2,y-r+1,x+r//2-1,y-r+1)
    B(x+r//2,y-r//2,1,2,b)
def crystal(x,y,h,c,a,b,f):
    w=max(3,h//6)
    P(c,x-w,y,x-w-2,y-h*2//3,x,y-h,x+w+1,y-h*2//3,x+w,y)
    P(a,x-w+1,y-1,x-w,y-h*2//3,x,y-h+2,x+w,y-h*2//3,x+w-1,y-1)
    P(b,x,y-2,x-w,y-h*2//3,x,y-h+2)
    P(f,x,y-h+2,x-1,y-h*2//3,x-w,y-h*2//3)
    B(x+2,y-h*2//3+2,1,h//4,b)
    if h>13:glint(x-w,y-h*2//3-1,2,f)
def bush(x,y,r,a,b,c):
    for dx,dy,k in [(-.6,.16,.56),(.5,.1,.61),(.1,-.1,.78)]:
        xx=x+round(r*dx);yy=y+round(r*dy);u=max(3,round(r*k))
        O(xx,yy,u,u,a);O(xx-1,yy-2,u-2,u-1,b)
        O(xx-1,yy-u//2-1,u-3,u//2,c)
        for j in range(int(u*1.7)):
            vx=xx+rnd(-u+2,u-2);vy=yy+rnd(-u+1,u//2)
            if (vx-xx)**2+(vy-yy)**2>u**2:continue
            B(vx,vy,rnd(1,4),rnd(1,2),pick([c,b,c,a]))
def tree(x,y,r,cs,kind=0):
    a,b,c,e,f=cs
    h=round(r*1.9)
    if kind==2:
        for p in range(h):
            xx=x+round(sin(p*2/h)*r/3)
            B(xx-r//9,y-p,max(3,r//5),2,a);B(xx-r//9+1,y-p,max(1,r//13),1,b)
        for j in range(6):
            ang=j*1.1-.4;dx=round(1.2*r*cos(ang));dy=round(r*.8*sin(ang))
            P(a,xx,y-h,xx+dx//2,y-h+dy//2-13,xx+dx,y-h+dy+7,xx+dx//2,y-h+dy//2+1)
            L(e if j%2 else c,xx,y-h-1,xx+dx//2,y-h+dy//2-10,xx+dx,y-h+dy+4,w=3)
        for i in range(3):O(xx-3+4*i,y-h+3+i,3,4,b)
        return
    u=max(2,r//5)
    B(x-u,y-h,u*2,h,a);B(x-u+1,y-h,u,h-1,b)
    for j in range(12):
        B(x+rnd(-u+1,u-1),y-rnd(0,h),1,rnd(3,8),a)
    if kind==1:
        for k in range(4):
            xx=x;yy=y-h+round((1.1-k*.52)*r);w=round(r*(1-k*.17))
            P(a,xx-w,yy,xx,yy-2*w,xx+w,yy,xx+3,yy-2,xx,yy+2,xx-4,yy-2)
            P(c,xx-w+1,yy-2,xx,yy-2*w,xx+w-2,yy-4,xx,yy-7)
            P(e,xx-w+2,yy-4,xx,yy-2*w,xx+2,yy-7,xx-4,yy-10)
            L(f,xx-w+2,yy-4,xx,yy-2*w,xx+4,yy-2*w+8,w=2)
        return
    L(a,x,y-h//3,x-r//2,y-h*3//4,x-r//2,y-h,w=max(3,u))
    L(a,x,y-h//3,x+r//2,y-h*4//5,w=max(3,u))
    bush(x,y-h,r,b,c,e)
    bush(x-r//2,y-h-r//2,r*2//3,c,e,f)
    bush(x+r//2,y-h-r//3,r//2,c,e,f)
    for j in range(10):
        dx=rnd(-r,r);dy=rnd(-r//3,r//3)
        B(x+dx,y-h+dy,3,1,f)
def mill(x,y,h,a,b,c,e,turn=0):
    w=h//5
    P(a,x-w,y,x-w+4,y-h,x+w-4,y-h,x+w,y)
    P(c,x-w+2,y-1,x-w+5,y-h,x+2,y-h,x+4,y-1)
    P(a,x-w-2,y-h+4,x,y-h-10,x+w+2,y-h+4)
    P(b,x-w+2,y-h+3,x,y-h-8,x+w,y-h+3)
    for i in range(2):
        B(x-w//2,y-h+8+i*13,5,7,a);B(x-w//2+1,y-h+9+i*13,3,4,e)
    yy=y-h+3
    for j in range(4):
        v=turn+j*pi/2
        z=round(.74*h*cos(v));w=round(.74*h*sin(v));p=round(-.13*h*sin(v));q=round(.13*h*cos(v))
        P(a,x,yy,x+z,yy+w,x+z+p,yy+w+q,x+z//4+p,yy+w//4+q)
        L(e,x+z//4+p//2,yy+w//4+q//2,x+z+p//2,yy+w+q//2,w=3)
        L(a,x,yy,x+z,yy+w)
    O(x,yy,4,4,a);O(x,yy,2,2,e)
def tower(x,y,h,r,a,b,c,e,flags=True):
    yy=y-h
    B(x-r,yy,r*2,h,a);B(x-r+2,yy,r+3,h,b)
    B(x-r+1,yy+1,2,h-1,c)
    B(x-r-2,yy-3,r*2+4,6,a);B(x-r,yy-2,r+3,3,b)
    if flags:
        P(a,x-r-4,yy-2,x-3,yy-2*r,x+2,yy-2*r,x+r+3,yy-2)
        P(c,x-r-1,yy-3,x-1,yy-2*r,x+2,yy-7)
        B(x,yy-2*r-9,1,11,a);P(e,x+1,yy-2*r-9,x+12,yy-2*r-7,x+8,yy-2*r-4,x+1,yy-2*r-3)
    else:
        for dx in range(-r, r,6):B(x+dx,yy-7,4,5,a)
    for u in range(yy+5,y-6,11):
        B(x-r//2-1,u,4,7,a);B(x-r//2,u+1,2,5,e)
        B(x+r//2,u,2,6,b)
        B(x-r+3,u+8,4,1,c)
def gate(x,y,h,a,b,c,e):
    q=h//2+3
    for j in [-1,1]:
        B(x+j*q-4,y-h,11,h,a)
        B(x+j*q-3,y-h,3,h,c);B(x+j*q,y-h,3,h,b)
        for k in range(4):
            B(x+j*q-6,y-k*15-5,15,4,a)
            B(x+j*q-5,y-k*15-5,8,1,c)
    for w in range(8):
        d.arc((x-q-w,y-h-q-w,x+q+w,y-h+q+w),180,360,[c,a,b,b,c,b,b,a][w])
    for j in range(11):
        v=pi*j/10;xx=round(x+(q+3)*cos(v));yy=round(y-h-(q+3)*sin(v));Q(xx-2,yy-3,5,6,1,a);B(xx-1,yy-2,2,3,e)
def flower(x,y,c):
    B(x,y,1,3,'#4c6349');B(x-2,y+1,3,1,'#56885c')
    O(x,y-2,2,2,c);D(x,y-2,A)
def torii(x,y,h,a,b,c):
    r=h//2
    for k in [-1,1]:
        xx=x+k*r
        B(xx-4,y-h,9,h,a);B(xx-2,y-h,5,h,b);B(xx-1,y-h,1,h,c)
        B(xx-6,y-9,13,9,a);B(xx-6,y-10,13,2,c)
    B(x-r-17,y-h+8,2*r+35,6,a);B(x-r-16,y-h+9,2*r+32,3,b)
    B(x-r-24,y-h-6,r*2+48,9,a);B(x-r-18,y-h-3,2*r+36,4,b)
    L(a,x-r-29,y-h-10,x-r-19,y-h-7,x+r+19,y-h-7,x+r+29,y-h-10,w=2)
    for k in range(2*r):
        p=y-h+15+round(6*sin(pi*k/(2*r)))
        B(x-r+k,p,1,2,c)
        if k%10==4:B(x-r+k,p,2,5,W)
worlds=[
 ['#589abf','#8fdce2','#fff2a4','#ffe980','#80ad8e','#7eb65c','#386e50','#223f46','#87cd54','#e8ef7f','#a87148','#f7ce78'],
 ['#645b9b','#e584a3','#ffd7ae','#fffbe0','#a76085','#be6191','#703f69','#392c52','#ff8e9f','#ffd6bc','#895356','#ffc48c'],
 ['#1c2857','#425596','#b39cc5','#fff3a0','#505493','#51618d','#3b3868','#26213e','#81a6c5','#ffd886','#73526a','#c7988e'],
 ['#2185b8','#60d9df','#fff6c8','#fff69a','#3c9baf','#36b49d','#277074','#1f415f','#6ed391','#f5f28c','#bd835a','#ffe196'],
 ['#8b4471','#f88e62','#ffe786','#fff3bf','#bb6257','#d57648','#ad5344','#71394c','#efa342','#ffe892','#d07950','#f4b961'],
 ['#3e2f72','#755ec6','#ea88bd','#ffd5ea','#643e91','#9a4db3','#4e2c7d','#281d4b','#d67eff','#ffd28c','#733e83','#be76ad'],
 ['#4383b9','#94dcf7','#fff4d8','#fffbe0','#7193c9','#6996c7','#425279','#31355b','#b9e8ff','#fbffff','#7393c0','#d6f0f7'],
 ['#452f43','#c64748','#ffab54','#ffeb89','#944350','#b34d47','#6c313d','#3d2036','#ee583a','#ffcc60','#6c383e','#bf6554'],
 ['#142646','#274c80','#359fa8','#a8faf3','#31558a','#2969a6','#264875','#161e43','#52dfce','#99ffe3','#284674','#437fa5'],
 ['#27305e','#6f56af','#eaa1d5','#ffeaa6','#775692','#aa68ac','#684684','#342553','#f9aece','#ffe4a9','#8d669b','#e9aed3'],
 ['#532d5d','#ac5576','#f1ae74','#ffefab','#915165','#b46c53','#683d53','#462844','#dd8f5c','#ffe8a2','#875054','#d49163'],
 ['#191636','#352d86','#9d58b3','#8efaff','#3b3979','#5751a4','#3d366c','#201d48','#628de9','#a9fff1','#3e376d','#8270bb']
]

def scene(k):
    sky,mid,bg,sun,haze,moss,b,a,leaf,lite,soil,sand=worlds[k]
    canvas(400,144)
    grad(0,0,400,99,[sky,mid,bg],3)
    nite=k in [2,5,8,9,11]
    sx=[279,267,122,260,164,229,100,291,238,128,290,215][k]
    if k!=8:
        for j in range(6,0,-1):
            O(sx,33,18+4*j,18+4*j,mix(mid,sun,.38-.054*j))
        O(sx,33,18,18,sun);O(sx-2,31,14,14,mix(sun,W,.6))
        if k in [2,9]:O(sx-6,29,16,16,mid)
        if k==11:
            O(sx,33,15,15,a);O(sx,32,13,13,sky)
            for j in range(48):
                angle=j*.4;rad=19+j/5
                D(round(sx+rad*cos(angle)),round(33+rad*sin(angle)),sun)
        if nite:
            for i in range(83):
                x=rnd(0,399);y=rnd(1,63)
                if i%15==0:glint(x,y,2,lite)
                else:D(x,y,lite)
        for j in range(8 if not nite else 4):
            y=rnd(14,55);x=rnd(-70,380);s=rnd(10,18)
            cloud(x,y,s,mix(haze,mid,.6),mix(bg,mid,.55),mix(bg,sun,.23))
    else:
        for j in range(7):
            x=rnd(10,409)
            P(mix(sky,mid,.63),x,0,x+24,0,x-42,76,x-79,76)
        for j in range(110):
            x=rnd(0,399);y=rnd(3,79)
            if j%5==2:
                O(x,y,2,2,leaf);O(x,y+1,2,1,mid);D(x-1,y-1,W)
            else:B(x,y,2,1,leaf)
    # Distant ridges
    for q in range(2):
        col=haze if not q else mix(b,moss,.48)
        for x in range(-32,470,43):
            y=rnd(37,62)+q*13
            P(col,x-64,92,x,y,x+51,92)
            P(mix(col,bg,.27),x-64,92,x,y,x-17,y+24,x-15,y+22,x-24,92)
            if k==6:
                P(lite,x-23,y+20,x,y,x+15,y+12,x+7,y+11,x+1,y+18,x-2,y+10,x-10,y+18,x-9,y+13)
    # The middle distance consists of a different landmark in every chapter.
    if k==0:
        for x in range(2,420,12):
            tree(x,83,rnd(6,10),[b,b,moss,leaf,lite],1)
        for x in [87,140,330]:
            tower(x,91,31 if x!=140 else 43,8,b,moss,lite,R)
        mill(211,86,38,b,'#d06741',sand,W,.61)
        mill(157,87,23,b,R,sand,W,.22)
    if k==1:
        for x in range(70,320,35):tree(x,86,rnd(8,14),[a,b,moss,leaf,lite])
        for x in [80,316]:
            for u in range(0,20,10):torii(x+u,89-u//3,33+u//2,a,'#d44b4e',lite)
        torii(201,90,47,a,'#cd514d',lite)
    if k==2:
        for j in range(40):
            x=j*11-3;h=rnd(11,31);B(x,88-h,13,h,b)
            for u in range(90-h,88,6):B(x+3,u,3,2,pick([moss,sun]))
        for x in [64,135,209,256,331]:
            tower(x,92,rnd(45,58),rnd(9,14),a,b,moss,sun)
        for x in [93,288]:
            for j in range(6):B(x+j*6,63,4,6,a)
            B(x,67,35,23,a);B(x+1,69,33,19,b)
        gate(202,90,22,a,b,moss,lite)
    if k==3:
        grad(0,62,400,34,[mid,b,leaf],2)
        for j in range(82):
            B(rnd(-4,399),rnd(62,92),rnd(2,17),1,pick([bg,leaf,moss,mid]))
        for j in range(4):
            x=j*83+60;y=rnd(62,81);w=[12,17,24,12][j]
            B(x-1,y-2*w,2,2*w,a);P(W,x-3,y-w*2+3,x-3,y-5,x-w,y-5);P(sand,x+1,y-2*w+12,x+w,y-8,x+2,y-7)
            P(a,x-w-3,y-4,x+w+3,y-4,x+w-3,y+4,x-w+3,y+4);B(x-w+2,y-2,2*w,2,soil)
            P(R,x,y-2*w,x+w//2,y-2*w+2,x,y-2*w+6)
        tower(328,79,43,9,b,W,R,A)
    if k==4:
        for x,y,w in [(55,45,23),(113,63,14),(181,33,29),(221,56,20),(336,24,19)]:
            P(b,x-w-10,90,x-w,y+6,x-w+3,y,x+w,y,x+w+6,y+33,x+w+20,94)
            B(x-w+3,y+1,w*2-3,7,soil);B(x-w+3,y,w*2-4,2,lite)
            for j in range(14):
                B(x+rnd(-w,w),rnd(y+8,85),rnd(3,7),2,moss)
        for x in [135,268]:gate(x,88,21,a,b,soil,lite)
    if k in [5,7]:
        if k==7:
            for x in [124,259]:
                P(a,x-75,86,x-13,22,x+16,22,x+86,86)
                P(b,x-75,86,x-13,22,x-42,81)
                for j in range(3):
                    dx=x-11+j*10
                    L(leaf,dx,24,dx+j*9-11,48,dx+j*7-15,53,dx+j*14-18,78,w=3)
                    L(lite,dx,24,dx+j*9-11,48,dx+j*7-15,53,w=1)
                B(x-13,22,29,3,lite)
                for j in range(7):O(x+rnd(-11,14),21-j*5,6+j*2,4+j,b)
            for i in range(48):B(rnd(0,399),rnd(81,100),rnd(3,27),2,lite)
        for x in range(0,420,18):
            crystal(x+rnd(-7,8),98,rnd(15,47 if k==5 else 19),a,b,moss,leaf)
        for x in range(-6,426,21):
            r=rnd(4,14);h=rnd(5,23)
            P(a,x-r,0,x+r,0,x,h)
            L(b,x-2,0,x,h-3,x+r-3,0,w=2)
        if k==5:gate(207,89,33,a,b,leaf,lite)
    if k==6:
        for i in range(23):tree(16*i+4,87,rnd(5,11),[b,b,moss,leaf,lite],1)
        for x in [61,104,218,314]:
            tower(x,92,rnd(18,34),11,a,b,lite,sun)
        for x in range(46,360,19):B(x,73,4,18,b);B(x+1,74,2,14,moss)
        B(36,75,348,3,b);B(37,74,348,2,lite)
    if k==8:
        for x in [52,82,176,232,279,329]:
            y=rnd(29,62)
            B(x,y,12,94-y,b);B(x+2,y,5,94-y,moss);B(x-3,y-2,18,4,a);B(x-2,y-2,15,2,leaf)
            B(x-2,y+7,17,4,b);B(x,y+7,13,1,leaf)
        gate(209,96,32,a,b,leaf,lite)
        for j in range(16):
            x=rnd(2,395);y=rnd(18,71)
            O(x,y,5,2,sky);P(sky,x+3,y,x+8,y-3,x+8,y+3);D(x-3,y,lite)
        for x in range(0,413,14):
            for j in range(3):
                u=x+rnd(-6,5);v=rnd(64,84)
                L(moss,x,91,u,v+7,u-3,v,w=4)
                B(u-4,v,3,3,leaf)
    if k==9:
        for x in [40,127,263,368]:
            y=rnd(44,61)
            P(a,x-23,y,x+24,y,x+5,y+22,x,y+27,x-12,y+21)
            B(x-24,y,48,4,moss);B(x-21,y-1,42,2,lite)
            tower(x,y,22,8,b,moss,lite,R)
            B(x-14,y+3,4,35,leaf);B(x-13,y+4,1,34,W)
        for j in range(9):cloud(j*49-23,74+rnd(-8,8),22,b,moss,leaf)
    if k==10:
        for x in range(0,401,21):
            y=rnd(27,57);B(x,y,20,76,b);B(x+3,y,14,65,soil);B(x+9,y,8,64,moss)
            for i in range(6):
                B(x+6,y+4+i*7,10,5,a);B(x+7,y+4+i*7,6,4,sun)
            B(x-1,y-3,22,4,a);B(x,y-3,21,2,sand);B(x+3,y-11,4,10,b)
        for x in [115,215,310]:
            y=[53,41,64][[115,215,310].index(x)]
            O(x,y,20,20,a);O(x,y,18,18,sand);O(x,y,16,16,b);O(x,y,15,15,bg)
            for j in range(12):O(x+round(13*cos(j*pi/6)),y+round(13*sin(j*pi/6)),1,1,a)
            L(a,x-2,y-10,x,y,x+7,y-3,w=2);O(x,y,2,2,b)
    if k==11:
        for x in [52,120,298,342]:
            tower(x,96,rnd(36,64),10,b,moss,leaf,sun)
        gate(212,91,36,a,b,leaf,lite)
        for j in range(3):
            o=8+j*3
            d.ellipse((sx-28-j,33-o,sx+28+j,33+o),outline=[leaf,bg,lite][j])
        for j in range(34):glint(rnd(2,397),rnd(17,75),1,sun)
    # Dark framing elements and brighter traversable ledge.
    for x in [8,33,367,399]:
        if k in [0,1,3,6,9]:tree(x,96,rnd(29,38),[a,b,moss,leaf,lite],1 if k==6 else 2 if k==3 else 0)
        elif k in [5,7,11]:crystal(x,91,rnd(40,71),a,b,leaf,lite)
        else:
            if k!=8:tower(x,100,rnd(55,72),14,a,b,moss,lite,False)
            else:
                for j in range(5):L(a,x-j,95,x-6+j,65,x+j*3,48,x-7,27,w=5)
        bush(x,85,16,a,b,moss)
    for x in range(0,400,8):
        if rnd(0,3)!=0:stone(x,96,rnd(4,10),(a,b,moss))
    B(0,94,400,50,a)
    if k in [2,5,8,9,10,11]:
        for j in range(4):
            v=95+9*j
            for x in range(-8-13*(j%2),412,27):
                Q(x,v,26,8,1,soil);B(x+2,v,21,1,sand);B(x+2,v+6,22,2,b)
                B(x+rnd(2,19),v+3,rnd(2,6),1,moss)
                if rnd(1,12)==1:B(x+5,v+5,14,1,sun)
        B(0,94,400,2,lite)
    else:
        grad(0,94,400,34,[leaf,sand,soil,sand,soil],2)
        for i in range(175):
            x=rnd(0,399);y=rnd(95,128);B(x,y,rnd(2,11),1,pick([soil,sand,leaf]))
        for x in range(-2,403,3):
            h=rnd(3,8);L(leaf,x,98,x+rnd(-3,4),98-h,w=2)
            L(lite,x,95,x+1,95-rnd(2,5))
            if k in [0,1,3,9] and rnd(1,6)==2:flower(x,94,pick([W,A,R]))
    B(0,128,400,16,a);B(0,128,400,3,leaf);B(0,127,400,1,lite)
    for i in range(47):
        x=rnd(0,397);r=rnd(3,12);stone(x,145,r+4,(a,b,moss))
        B(x,129,r,rnd(2,6),pick([moss,b,leaf]));B(x,129,r,1,lite)
        if i%5==1:glint(x,136,1,pick([leaf,lite]))
    for x in [0,14,384,398]:
        if k in [0,1,3,6,9]:
            bush(x,132,13,a,b,leaf);flower(x,124,W);flower(x+4,120,A)
        elif k in [7,8,5,11]:crystal(x,134,rnd(17,28),a,b,leaf,lite)
        else:stone(x,130,12,(a,b,soil))
    save('qland'+str(k))
if __name__=='__main__':
    for map_id in range(12):scene(map_id)
