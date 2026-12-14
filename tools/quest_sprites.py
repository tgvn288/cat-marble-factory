"""Pixel art for Cat Paw Expedition. Run with Python + Pillow.

The six families share a palette across clothing, badges, magic and cards.
No UI lettering, background cutouts or scaling filters are baked in.
"""
from math import cos, sin, pi, tau
from random import Random
from PIL import Image, ImageFilter
import quest_art as q
from quest_art import canvas, B, D, P, L, O, Q, mix, grad, glint, five, dest
I='#211931'
W='#fff9e3'
Y='#ffda58'
G='#e5902f'
R='#f46162'
H='#ff9a93'
S='#6ae2ff'
M='#85f6b9'
PINK='#ff98cf'
V='#cf94ff'
FAMS=(
    ('#762e44','#bb3946','#ef4e42','#ff9842','#ffe27c'),
    ('#1b3978','#1b669a','#199ec9','#44dded','#b9fffa'),
    ('#19554e','#248956','#54bf52','#b6e94e','#f4ff9a'),
    ('#423278','#605ac3','#6b9cf0','#95dbfa','#e0ffff'),
    ('#7b3830','#bd631e','#ee9c20','#ffe342','#fffcb5'),
    ('#442269','#7432a1','#ae5ce0','#ed98ff','#fff1bd'))
GEMS=(FAMS[0],FAMS[1],FAMS[2],FAMS[4],FAMS[5],FAMS[3])
CATS=(
    ('#934244','#e4783e','#ffac50','#ffe29c','#fff7d4'),
    ('#4a538a','#7ba7c7','#aeddf2','#e0f1ff','#fff8ec'),
    ('#2c1f3e','#44345f','#715d86','#a083a4','#ffeed1'),
    ('#bb6b83','#efb8b3','#ffecdf','#fff4ea','#fffcf7'),
    ('#783437','#b56b46','#e6a76e','#fed68f','#ffe7c2'),
    ('#ae5338','#eb9247','#ffd064','#fff39a','#fff9df'))
COATS=[0,1,2,3,4,5,4,3,1,0,2,5,1,4,0,2,5,3]
WHITE=('#536287','#8495b6','#cbdcf3','#f3f7fd','#ffffff')
BRONZE=('#5d3441','#9e5641','#d88842','#ffc65c','#ffefac')
ROSE=('#752648','#b23567','#ef5f8f','#ffa3bd','#ffebd2')
LEMON=('#886332','#d9a43b','#ffdc5a','#ffed98','#fff8c6')

def tile(name,cols,rows,side,make,tall=None):
    height=tall or side
    sheet=Image.new('RGBA',(cols*side,rows*height))
    for k in range(rows):
        for f in range(cols):
            canvas(side,height)
            make(k,f)
            sheet.alpha_composite(q.img,(f*side,k*height))
    sheet.save(dest/(name+'.png'),optimize=True)

def shadow(w=1,c=I):
    pic=q.img.copy()
    mask=pic.getchannel('A').filter(ImageFilter.MaxFilter(2*w+1))
    q.img.paste(c,(0,0,*pic.size),mask)
    q.img.alpha_composite(pic)

def polygon(c,pts):
    P(c,*[v for p0 in pts for v in p0])
def ngon(x,y,r,n,c,turn=0):
    polygon(c,[(round(x+r*cos(turn+j*tau/n)),round(y+r*sin(turn+j*tau/n))) for j in range(n)])
def lined(c,*p,width=1,line=I):
    P(c,*p)
    L(line,*p,p[0],p[1],w=width)
def bead(x,y,r,pal,edge=True):
    a,b,c,e,f=pal
    if edge:O(x,y,r+1,r+1,I)
    O(x,y,r,r,a)
    if r<3:
        B(x-1,y-1,2,2,e);D(x-1,y-1,W)
        return
    O(x,y-1,r-1,r-1,c)
    O(x-r//4,y-r//3,max(1,r*2//3),max(1,r//2),e)
    B(x-r//2,y-r//2,max(1,r//2),max(1,r//3),W)
    B(x+r//3,y+r//2,max(1,r//2),1,f)
def disc(x,y,r,pal):
    a,b,c,e,f=pal
    O(x,y,r,r,I);O(x,y-1,r-1,r-1,a)
    O(x,y-2,r-2,r-2,e);O(x,y-2,r-3,r-3,b)
    O(x-1,y-3,r-4,r-4,c)
    B(x-r//2,y-r*2//3-1,r//2,2,f)
    B(x+2,y+r//2,3,1,e)
def paw(x,y,z,c):
    O(x,y+z,z+max(1,z//3),z,c)
    for j in range(-1,2):
        O(x+j*(z+1),y-z+(1 if j else 0)-1,max(1,z//2),max(1,round(z*.61)),c)
def snow(x,y,r,c):
    for i in range(6):
        a=i*pi/3
        xx=x+round(r*sin(a));yy=y+round(r*cos(a))
        L(c,x,y,xx,yy,w=1+int(r>=10))
        for sign in (-1,1):
            u=x+round(r*.54*sin(a));v=y+round(r*.54*cos(a))
            L(c,u,v,u+round(r*.33*sin(a+sign*.81)),v+round(r*.33*cos(a+sign*.81)))
    O(x,y,r//4,r//4,c)
def tear(x,y,r,pal,edge=True):
    a,b,c,e,f=pal
    if edge:
        O(x,y,r+1,r+1,I);P(I,x-r-1,y-2,x,y-r*2-1,x+r+1,y-2)
    O(x,y,r,r,a);P(a,x-r,y-1,x,y-r*2,x+r,y-1)
    O(x,y-1,r-1,r-1,c);P(c,x-r+1,y-1,x,y-r*2+2,x+r-1,y-1)
    O(x-1,y-2,r//2,max(1,r//2),e)
    B(x-r//2,y-r//2-1,2,2,W);B(x,y+r//2,3,1,e)
def leaf(x,y,r,pal,side=1):
    a,b,c,e,f=pal
    def pt(u,v):return (x+round(side*u*r),y+round(v*r))
    p=[pt(-.9,.9),pt(-.7,-.12),pt(-.5,-.52),pt(.06,-.79),pt(.8,-.84),pt(.68,-.07),pt(.48,.39),pt(.16,.65)]
    polygon(a,p);L(I,*[i for pair in (p+[p[0]]) for i in pair])
    polygon(c,[pt(-.68,.68),pt(-.55,-.13),pt(-.44,-.41),pt(.52,-.69),pt(.32,.3)])
    L(f,*pt(-.9,.9),*pt(.49,-.5))
    L(e,*pt(-.42,.39),*pt(-.5,.02))
    L(e,*pt(-.16,.11),*pt(.34,.09))
def flame(x,y,r,pal=FAMS[0]):
    a,b,c,e,f=pal
    def pts(s):return [round((y if i%2 else x)+n*r*s) for i,n in enumerate([-1,.3,-.85,-.67,-.48,-.26,-.42,-1.2,-.19,-1.86,.38,-.86,.57,-.25,.94,-.73,1,.32,.64,.86,.1,1,-.66,.87])]
    P(a,*pts(1));P(c,*pts(.85));P(e,*pts(.65))
    O(x,y+r//2,r//3,r//3,f);P(f,x-r//4,y+r//2,x,y-r//2,x+r//3,y+r//2)
    D(x-1,y+r//3,W)
def bolt(x,y,r,pal=FAMS[4]):
    a,b,c,e,f=pal
    def xy(z):return [round((y if i%2 else x)+f0*z*r) for i,f0 in enumerate([-.03,-.96,.75,-1.03,.15,-.18,.88,-.27,-.52,1.13,-.18,.18,-.78,.24])]
    P(a,*xy(1));P(e,*xy(.81));P(f,*xy(.54))
def mark(x,y,z,k):
    a,b,c,e,f=FAMS[k]
    if k==0:flame(x,y+z//3,max(3,z*2//3))
    elif k==1:tear(x,y+z//4,max(3,z*2//3),FAMS[1])
    elif k==2:leaf(x,y,z,FAMS[2])
    elif k==3:snow(x,y,z,a);snow(x,y,z-1,f);D(x,y,e)
    elif k==4:bolt(x,y,z)
    else:five(x,y,z+1,I);five(x,y,z,e);five(x,y,z-2,f);D(x,y,W)

def ruby(x,y,r,k):
    a,b,c,e,f=GEMS[k]
    shapes=[6,8,5,4,7,8]
    n=shapes[k]
    v=-pi*.5+(pi/6 if k==0 else 0)
    xy=[(round(x+r*cos(v+tau*j/n)),round(y+r*sin(v+tau*j/n))) for j in range(n)]
    inner=[(round(x+r*.58*cos(v+tau*j/n)-1),round(y+r*.58*sin(v+tau*j/n)-1)) for j in range(n)]
    for j in range(n):
        pal=GEMS[[5,1,4,0,3,2,2,4][j]] if k==5 else GEMS[k]
        u,vv,cc,t,z=pal
        polygon([cc,vv,u,cc,t,cc,t,z][j],[xy[j-1],xy[j],inner[j-1]])
        polygon([t,cc,cc,vv,cc,t,z,t][j],[inner[j-1],xy[j],inner[j]])
    polygon(c if k!=5 else '#eaddff',inner)
    polygon(e if k!=5 else '#fff7c7',inner[:(n+1)//2]+[inner[-1]])
    B(x-r//2+1,y-r//2,r//3,2,W)
    B(x-r//2+1,y-r//2+1,2,r//4,W)
    if r>6:glint(x-r//2-1,y-r//2-1,2,W)
    D(x+r//3,y+r//4,f)

def gear(x,y,r,pal,teeth=8,offset=0):
    a,b,c,e,f=pal
    for j in range(teeth):
        angle=offset+j*tau/teeth
        u=x+round((r-1)*cos(angle));v=y+round((r-1)*sin(angle))
        w=max(2,r//4)
        B(u-w,v-w,2*w+1,2*w+1,I);B(u-w+1,v-w+1,w*2-1,w*2-1,c)
        B(u-w+1,v-w+1,w*2-1,1,e)
    O(x,y,r-1,r-1,a);O(x,y-1,r-2,r-2,e);O(x,y-1,r-4,r-4,b)
    O(x,y,r-5,r-5,I);O(x,y,r-7,r-7,c)

def emblem(slot,k,x,y):
    a,b,c,e,f=FAMS[k]
    if slot==0:
        if k==0:
            P(a,2,23,6,8,12,6,10,2,21,4,25,10,28,23)
            P(c,5,22,8,9,15,7,14,4,20,5,24,11,23,21)
            L(e,7,16,9,10,15,9,w=2)
            flame(21,11,6)
        elif k==1:
            Q(5,8,22,17,5,a);Q(6,6,20,14,6,c);Q(8,4,16,13,5,W)
            B(7,10,18,4,e);B(8,12,16,2,a)
            for u in [5,26]:
                Q(u-3,14,7,10,2,b);B(u-2,15,4,5,e)
        elif k==2:
            Q(4,9,24,17,6,a);Q(5,7,21,16,7,c)
            leaf(10,10,9,FAMS[k]);leaf(21,9,8,FAMS[k],-1)
            P(b,3,23,8,12,15,11,24,13,29,25,22,22,18,16,12,14,7,22)
        elif k==3:
            P(a,5,21,12,7,29,2,23,10,24,22)
            P(c,7,20,13,8,24,5,20,12,22,18)
            L(e,10,16,14,9,21,6,w=2)
            O(25,6,3,3,f);snow(16,12,5,f)
        elif k==4:
            P(a,5,21,2,6,11,12,16,4,22,12,29,6,26,21)
            P(e,6,17,4,10,11,15,16,8,22,15,27,9,25,17)
            for u,v0 in [(3,5),(16,4),(28,5)]:bead(u,v0,2,BRONZE)
        elif k==5:
            P(b,5,22,11,15,12,7,20,3,26,5,19,10,23,22)
            P(c,7,20,13,14,14,8,20,4,23,5,17,10,21,20)
            glint(12,13,2,W);five(25,7,4,Y)
        Q(2,19,28,7,3,a);Q(3,19,26,5,2,e)
        B(6,22,19,2,b);B(4,20,12,1,W)
        bead(17,21,3,FAMS[k])
    if slot==1:
        P(a,18,9,27,10,30,21,27,19,25,25,18,14)
        P(c,19,11,25,11,28,18,26,17,25,22,20,15)
        P(a,9,13,19,11,14,28,10,25,4,28,5,18)
        P(c,10,15,17,13,13,25,10,23,6,25,7,18)
        L(e,7,22,11,20,14,22,w=2)
        Q(3,4,24,14,5,a);Q(4,5,22,10,3,c)
        Q(7,5,17,5,2,b);B(6,6,17,2,e)
        B(5,12,14,2,e);O(21,14,6,6,a);O(21,13,5,5,e)
        mark(21,13,4,k)
    if slot==2:
        P(a,2,10,10,5,20,5,29,10,29,20,25,21,23,16,25,27,6,27,8,17,6,21,2,19)
        P(c,3,10,10,6,20,6,28,10,28,16,25,18,22,13,21,18,24,25,8,25,10,14,6,17,3,16)
        Q(7,4,17,7,3,b);B(9,5,12,3,e)
        P(a,10,6,16,13,21,6,20,19,17,24,14,23)
        P(e,9,7,14,11,16,16,14,18,12,12)
        P(e,21,6,20,12,17,18,16,15)
        L(e,4,12,7,9,8,10,w=2);L(e,23,9,26,11,26,12,w=2)
        B(8,21,15,4,a);B(8,22,16,2,BRONZE[2])
        bead(16,22,2,BRONZE);mark(17,13,5,k)
        for u in (4,25):B(u,16,4,2,f)
    if slot==3:
        for j in (0,1):
            u=5+9*j;v=3+3*j
            Q(u,v,12,17,3,a);Q(u+1,v+2,10,14,3,c)
            Q(u,v+10,17,12,4,a);Q(u+1,v+10,15,8,3,c);Q(u+1,v+14,14,4,2,e)
            B(u,v+17,16,3,a);B(u,v+18,15,1,f)
            Q(u-1,v,14,6,2,a);Q(u,v,12,4,1,e)
            B(u+1,v+1,9,2,W);B(u+1,v+6,2,5,b)
            for j0 in range(3):B(u+6,v+6+2*j0,5,1,f)
        mark(16,15,5,k)
    if slot==4:
        for j in range(11):
            angle=pi*j/10;x0=16+round(12*cos(angle));y0=4+round(12*sin(angle))
            O(x0,y0,2,2,BRONZE[0]);O(x0,y0-1,1,1,Y)
        O(16,18,10,10,a);O(16,18,9,9,e);O(16,18,7,7,b)
        mark(16,18,7,k)
        for xx in [8,24]:glint(xx,14,2,W)
    if slot==5:
        O(16,6,4,4,a);O(16,6,3,3,e);O(16,6,1,1,b)
        O(16,25,4,4,BRONZE[0]);O(15,24,3,3,Y)
        Q(6,7,20,16,7,a);Q(7,8,18,13,5,c);Q(9,8,12,11,5,e)
        Q(3,18,26,7,3,a);Q(4,19,23,4,2,e);B(5,20,20,1,W)
        B(9,12,2,4,W);B(11,11,2,2,W)
        mark(18,14,5,k)
    if slot in (1,2,3):
        # The same silhouette at inventory scale, with a different fabric
        # pattern for each of the six workshops.
        if slot==1:
            if k==0:flame(9,17,4)
            if k==1:
                for x in [7,11,15]:arc(x,9,2,2,W,0,180)
                B(25,16,2,4,f)
            if k==2:leaf(8,19,5,FAMS[2],-1);leaf(25,16,4,FAMS[2])
            if k==3:
                for x in (5,8,11):B(x,25-(x-5)//3,2,4,W)
                snow(10,10,4,f)
            if k==4:bolt(9,19,5)
            if k==5:five(10,10,4,Y);glint(7,11,1,W)
        if slot==2:
            if k==0:
                for x in [4,26]:flame(x,13,3)
            if k==1:
                for x in [5,26]:bead(x,12,3,WHITE)
            if k==2:
                leaf(6,10,5,FAMS[2],-1);leaf(25,10,5,FAMS[2])
            if k==3:
                for x in [7,12,17,22]:O(x,25,2,2,W)
                for x in [5,26]:snow(x,12,3,f)
            if k==4:
                for x in [5,26]:bolt(x,11,4)
            if k==5:
                for x in [5,26]:five(x,11,4,Y)
        if slot==3:
            if k==0:flame(9,15,4)
            if k==1:tear(9,14,3,FAMS[1])
            if k==2:
                leaf(5,13,4,FAMS[2],-1);leaf(22,11,4,FAMS[2])
            if k==3:
                for x in (6,10,14):O(x,6,2,2,W)
            if k==4:
                L(W,5,8,3,14,8,13,4,17,w=2)
            if k==5:five(8,13,4,Y)
    if slot==4:
        if k==0:flame(15,6,4)
        if k==1:
            for x in (6,25):bead(x,9,3,WHITE)
        if k==2:leaf(7,12,5,FAMS[2],-1);leaf(25,12,5,FAMS[2])
        if k==3:snow(16,6,5,f)
        if k==4:bolt(16,6,4)
        if k==5:five(16,6,5,Y)
    if slot==5:
        if k==0:
            for x in (7,24):flame(x,14,3)
        if k==1:bead(16,6,3,WHITE)
        if k==2:leaf(10,7,5,FAMS[2],-1);leaf(22,7,5,FAMS[2])
        if k==3:
            for x in (6,12,19,25):O(x,22,2,2,W)
        if k==4:
            for x in (7,24):bolt(x,12,4)
        if k==5:
            for x in (5,25):five(x,14,4,Y)
    shadow()
def item(k,slot):emblem(slot,k,16,16)

def coat(k,f):
    bare=k>=18
    k%=18
    a,b,c,e,t=CATS[COATS[k]]
    charm=FAMS[k%6]
    # Ringed tail and feet. Head anchors remain fixed for detachable hats.
    u=[3,0,-2,0,-1,3][f]
    L(I,18,36,10,35,6,29+u,5,24+u,w=8)
    L(b,17,36,10,34,6,29+u,5,24+u,w=5)
    L(c,14,35,11,33,6,28+u,5,24+u,w=2)
    L(a,5,29+u,9,28+u,w=2)
    O(5,24+u,4,4,I);O(5,24+u,2,3,c);B(4,22+u,3,1,e)
    if k>=6:
        B(3,22+u,5,3,t);B(4,24+u,3,2,t)
    if k>=12:B(3,22+u,4,1,charm[2]);B(4,23+u,3,1,charm[3])
    Q(12,25,24,18,5,I);Q(14,26,20,16,5,b)
    Q(18,27,15,15,4,t)
    for x in (14,27):
        Q(x-1,38,11,8,2,I);Q(x+1,39,8,5,1,t)
        B(x+3,43,1,2,b);B(x+6,43,1,2,b)
    Q(17,27,19,6,3,I);B(18,28,17,4,charm[2]);B(19,28,14,1,charm[3])
    bead(27,31,2,BRONZE)
    # Cat silhouette incl. distinct near and far ears
    ear=1 if f==3 else 2 if f==5 else 0
    P(I,9,24,8-ear,8+ear,11-ear,5+ear,14,5+ear,21,11,31,10,37,5,40,6,41,21)
    P(c,10,21,10-ear,8+ear,12-ear,7+ear,16,9+ear,22,15,32,12,38,7,39,18)
    P(H,12-ear,9+ear,18,15,13,17);P(H,37,10,34,14,38,16)
    Q(8,11,34,19,6,I);Q(10,12,30,16,5,c)
    Q(10,18,30,10,4,b);B(11,15,28,7,c)
    for x,h in [(19,4),(24,5),(29,3)]:
        B(x,12,3,h,a if COATS[k]==2 else b)
    if COATS[k]==4:
        Q(13,13,12,11,4,a);Q(15,14,8,9,2,b)
    if k in [6,11,14]:
        B(13,14,3,3,t);B(12,17,7,3,t)
        B(31,13,3,3,t);B(35,15,3,4,t)
    if k in [7,9,15]:
        Q(13,12,11,10,4,a if k!=7 else CATS[2][0])
        B(23,12,5,3,b);B(33,14,3,2,t)
    if k in [12,16]:
        L(t,14,20,17,15,21,15,w=2)
        L(t,31,16,35,15,39,17,w=2)
    if k in [5,8,13,17]:
        B(14,17,4,3,t);B(17,15,5,2,t)
        B(28,14,5,3,t);B(33,16,5,3,t)
    Q(16,22,22,6,3,t);B(26,20,3,3,t);B(27,19,2,1,t)
    for x in (19,33):
        B(x-4 if x<22 else x+3,22,4,2,H)
        if f==5:
            L(I,x,18,x+4,20,x,22) if x<22 else L(I,x+4,18,x,20,x+4,22)
            B(x+1,20,3,1,I)
        elif f==4:
            L(I,x-1,18 if x<22 else 20,x+4,20 if x<22 else 18,w=2)
            B(x+1,19,3,3,I);D(x+1,21,W)
        elif k in [7,14] and f==2:
            B(x-1,19,6,2,I);B(x,18,4,1,I)
        else:
            blink=int(f==2 and k in [1,3,4,5,6,8,10,11,13,15,17])
            Q(x,17+blink,4,6-blink,1,I);B(x+1,17+blink,2,2,W);D(x+2,21,charm[3])
    B(27,22,3,1,a);B(28,23,1,2,I)
    B(25,24,2,1,I);B(27,25,3,1,I);B(30,24,2,1,I)
    if f==4:
        Q(26,24,5,4,1,I);B(27,26,3,1,H)
    for i in (0,2):
        L(I,12,21+i,8,20+i*2)
        L(I,38,21+i,43,20+i*2)
    # Character motifs: bakery cap, headband, sailors, jewels...
    if bare:pass
    elif k==6:
        for xx,yy,r in [(19,8,4),(25,6,5),(31,8,4)]:O(xx,yy,r,r,I)
        for xx,yy,r in [(19,8,3),(25,6,4),(31,8,3)]:O(xx,yy,r,r,W)
        B(18,9,14,5,I);B(19,9,12,3,W);B(19,12,12,1,Y)
    elif k==7:
        Q(9,4,9,8,3,I);Q(32,4,9,8,3,I)
        leaf(27,8,7,FAMS[2])
    elif k==8:
        for x in [8,39]:
            Q(x-3,14,7,9,2,I);Q(x-2,15,5,7,2,FAMS[1][3]);B(x-1,16,2,3,W)
    elif k==9:
        for x in [12,37]:bead(x,9,4,ROSE);five(x,9,3,Y)
    elif k==10:
        for xx in [11,38]:
            Q(xx-3,3,8,8,2,I);B(xx-2,4,6,5,S);B(xx-1,5,3,2,W)
        Q(12,14,28,8,2,I);B(13,15,26,6,'#355c97')
        B(15,16,23,2,S)
        for xx in [19,33]:B(xx,16,3,4,W)
    elif k==11:
        lined(I,14,13,13,4,21,9,25,2,29,9,37,4,35,13)
        P(Y,15,12,15,7,21,11,25,5,29,11,35,7,34,12);B(16,12,18,1,G)
    elif k==12:
        Q(12,4,26,10,3,I);Q(14,5,22,8,3,W);B(13,11,24,3,'#3865a7');bead(26,9,3,BRONZE)
    elif k==13:
        Q(10,6,23,7,3,ROSE[1]);B(11,7,21,3,PINK);bead(20,11,5,WHITE);glint(18,8,2,W)
    elif k==14:
        Q(11,5,26,8,3,I);Q(13,6,22,6,2,Y);B(13,11,22,2,R)
        Q(8,12,32,4,1,I);B(9,13,30,2,Y)
        leaf(34,6,6,FAMS[2]);bead(30,10,5,FAMS[0])
    elif k==15:
        Q(12,4,26,9,3,I);Q(14,5,22,7,3,V);B(12,11,25,3,'#663db0');glint(27,10,3,W)
        for xx in (11,40):
            B(xx-2,9,4,12,FAMS[5][2]);bead(xx,20,4,FAMS[1])
    elif k==16:
        for u in [18,32]:
            O(u,16,7,7,I);O(u,16,6,6,Y);O(u,16,5,5,'#275a88')
            B(u-2,13,2,3,S);D(u-3,15,W)
        B(24,15,3,2,Y)
    elif k==17:
        Q(13,3,25,10,3,I);Q(15,4,21,8,3,'#78d8ec')
        B(13,10,23,3,'#3e97ce');B(27,6,4,3,'#28638e')
        for x in (11,40):
            Q(x-3,9,7,13,2,I);O(x,15,4,5,I);O(x,14,3,4,S)
    dx=[0,1,1,0,5,-2][f];dy=[0,-1,-2,-1,-5,2][f]
    for side in [False,True]:
        x=36+dx if side else 15+dx//2
        y=34+dy if side else 34-dy//2
        Q(x-4,y-4,9,9,3,I);Q(x-3,y-3,7,6,2,c);Q(x-2,y-3,6,5,2,t)
        B(x-2,y+1,2,1,b);B(x+1,y+1,1,1,b)
        if f==4 and side:paw(x,y,1,H)
    if f==4:glint(43,21,3,charm[4]);glint(46,25,1,W)
    if f==5:
        glint(6,12,2,Y);glint(42,5,2,W)

def wear(k,part):
    a,b,c,e,t=FAMS[k]
    if part==0:
        if k==0:
            P(I,11,13,16,5,23,3,32,5,39,14)
            P(c,14,12,17,6,24,4,32,6,37,14)
            flame(27,7,4)
        elif k==1:
            Q(13,3,24,11,4,I);Q(14,4,22,9,3,W)
            B(15,8,21,4,c);B(17,6,14,2,t)
            for x in [10,38]:
                Q(x-2,10,6,8,2,I);B(x-1,11,4,6,e);B(x,11,2,2,W)
        elif k==2:
            leaf(17,8,8,FAMS[k]);leaf(31,9,7,FAMS[k],-1)
        elif k==3:
            P(I,12,13,22,4,36,1,32,9,38,15)
            P(c,14,12,23,5,34,2,30,8,34,14)
            snow(24,9,4,W);glint(35,4,2,W)
        elif k==4:
            P(I,13,14,11,3,20,8,25,1,31,8,39,3,36,14)
            P(e,15,12,14,7,20,11,25,4,31,11,36,7,34,12)
            glint(25,3,2,W)
        else:
            P(I,13,13,21,4,29,1,39,4,33,8,37,13)
            P(c,17,12,21,6,30,3,37,4,30,8,34,12)
            five(36,5,4,Y);glint(22,8,2,W)
        Q(10,11,30,5,2,I);B(11,12,28,3,a);B(12,12,25,1,e)
        bead(27,13,3,FAMS[k])
    if part==1:
        P(I,12,29,4,27,7,33,3,37,17,36,23,31)
        P(c,13,31,7,29,9,33,6,36,16,35,23,30)
        L(e,8,30,13,32,17,31)
        Q(12,27,25,7,3,I);Q(13,28,23,5,2,c);B(14,29,18,1,e)
        B(15,32,15,1,b);bead(18,30,2,FAMS[k])
    if part==2:
        Q(13,28,24,14,3,I);Q(15,29,20,11,2,b)
        B(16,32,17,7,c);B(18,38,15,1,e)
        P(a,19,29,26,38,32,29)
        L(e,19,30,26,36,32,30)
        for x in (14,34):
            Q(x-3,29,8,6,2,I);B(x-2,30,6,3,e);D(x-1,31,W)
            if k==0:flame(x,31,3)
            if k==1:bead(x,32,3,WHITE)
            if k==2:leaf(x,32,4,FAMS[2],-1 if x==14 else 1)
            if k==3:snow(x,32,3,W)
            if k==4:bolt(x,32,3)
            if k==5:five(x,31,3,Y)
    if part==3:
        for x in [13,26]:
            Q(x,38,12,8,2,I);Q(x+1,39,10,5,1,b)
            B(x+1,39,9,2,e);B(x+5,42,5,2,c);B(x+7,42,3,1,W)
            if k==0:B(x+2,40,4,2,G)
            if k==1:B(x+1,40,9,1,t)
            if k==2:L(a,x+2,42,x+6,39)
            if k==3:
                for x0 in (3,7):O(x+x0,40,1,1,W)
            if k==4:B(x+2,40,2,2,Y)
            if k==5:glint(x+3,41,2,Y)
    if part==4:
        L(G,18,30,24,35,30,30);bead(23,35,3,FAMS[k])
    if part==5:
        O(30,35,4,4,I);O(30,35,3,3,e);B(28,34,4,2,c);B(28,36,5,1,a);B(30,36,1,2,I);D(29,33,W)

def currency(k):
    if k==0:
        disc(16,17,13,BRONZE)
        O(16,15,9,9,'#f4a227')
        paw(16,17,4,'#ad502d');paw(16,15,4,'#fff483')
        glint(23,7,3,W);glint(9,25,2,Y)
    elif k==1:
        for x,y,r in [(10,21,8),(10,11,6),(19,16,10)]:
            p=WHITE
            P(I,x-r,y-1,x-r//2,y-r+1,x+4,y-r,x+r,y-3,x+r-1,y+5,x+1,y+r,x-r,y+4)
            P(p[1],x-r+1,y,x-r//2,y-r+2,x+3,y-r+1,x+r-1,y-2,x+r-2,y+4,x,y+r-2,x-r+1,y+3)
            P(p[3],x-r+1,y-1,x-r//2,y-r+2,x+4,y-r+1,x+3,y-2,x-4,y+2)
            P(p[2],x-r+1,y-1,x-4,y+2,x+1,y+r-2,x-r+1,y+4)
            P(p[0],x+4,y-2,x+r-1,y-3,x+r-2,y+4,x+1,y+r-1)
        glint(14,8,3,W);five(21,16,4,Y)
    elif k==2:
        q.crystal(9,28,18,I,'#a6344d','#fb7344','#ffe878')
        q.crystal(24,28,19,I,'#ca4151','#fc6d44','#ffffa3')
        q.crystal(16,29,28,I,'#a12a41','#f85a35','#fffa8b')
        flame(16,22,5);glint(19,8,3,W)
    elif k==3:
        for i in [0,1]:
            x=12+i*2;y=11+9*i
            P(I,x+5,y,x+15,y-8,x+13,y,x+15,y+8,x+5,y)
            P(G,x+6,y,x+13,y-6,x+11,y,x+13,y+6,x+6,y)
            L(Y,x+8,y,x+13,y-5)
            O(x,y,11,8,I);O(x,y,10,7,BRONZE[1])
            O(x-1,y-1,9,6,'#ffb048');O(x-2,y-2,6,4,'#ffcf60')
            L(BRONZE[1],x+1,y-6,x+3,y-3,x+2,y+2,x,y+4,w=2)
            O(x-5,y-1,2,2,I);D(x-6,y-2,W)
            for z in [-2,1]:P(G,x+5,y+z,x+7,y-1+z,x+5,y-2+z)
            B(x-3,y-5,4,1,'#fffa8d')
    elif k==4:
        P(I,9,12,22,12,26,29,19,27,16,31,11,27,5,29)
        P(ROSE[2],10,14,21,14,24,27,19,25,16,29,10,24,7,27)
        disc(16,14,12,BRONZE);O(16,12,8,8,'#572687');five(16,12,7,Y);five(16,12,5,W)
        glint(23,8,2,W)
    elif k==5:
        Q(3,6,26,21,4,'#9b333a');Q(5,8,22,18,2,'#d84f46')
        Q(4,5,24,9,3,G);B(6,7,20,5,'#e97145')
        B(4,14,24,3,I);B(3,14,26,1,Y);B(4,18,24,1,Y)
        for x in [7,22]:
            B(x-1,7,4,19,'#884239');B(x,7,2,18,Y);B(x,7,2,5,W)
        B(6,24,21,2,G);B(6,24,21,1,Y)
        bead(16,16,5,BRONZE);B(15,15,2,4,I)
        glint(23,6,3,W)
    shadow()
def keymark(j):
    if j==0:
        # A wind-blown red pennant with a paw.
        L(BRONZE[2],7,27,11,5,w=3);L(LEMON[3],6,27,10,5,w=1)
        P(ROSE[1],11,4,25,4,29,5,23,12,27,20,10,19)
        P(R,11,5,28,5,21,11,22,17,10,16)
        B(11,5,9,1,H);paw(16,11,2,W);bead(10,5,3,BRONZE)
        Q(3,24,12,4,1,BRONZE[0]);B(4,24,8,2,G)
    if j==1:
        Q(10,2,12,10,4,BRONZE[0]);Q(12,4,8,6,3,G);B(13,5,6,4,I)
        Q(4,7,24,22,5,'#7f3746');Q(5,7,21,20,4,BRONZE[1])
        for u in (4,24):
            Q(u-2,13,7,12,2,BRONZE[0]);B(u-1,14,5,4,G);B(u,14,4,1,Y)
        Q(7,18,17,10,2,BRONZE[0]);Q(8,19,15,7,2,BRONZE[2])
        Q(6,6,20,11,3,BRONZE[0]);Q(7,7,17,8,2,G);B(9,8,14,2,Y)
        bead(16,16,3,BRONZE);B(14,17,3,6,BRONZE[0]);B(15,18,1,4,Y)
    if j==2:
        for j0 in range(2):
            x=6+6*j0;y=9-6*j0
            Q(x,y,15,19,2,WHITE[4]);Q(x+1,y+1,13,17,1,FAMS[j0*4+1][2]);Q(x+2,y+2,11,15,1,FAMS[j0*4+1][0])
            B(x+3,y+3,9,12,FAMS[j0*4+1][1]);mark(x+7,y+9,4,j0*4+1)
    if j==3:
        P('#6e3941',2,27,16,5,29,27)
        P(BRONZE[3],3,26,16,6,22,26)
        P('#df6541',22,25,17,9,28,25)
        P(BRONZE[0],8,27,14,14,19,27)
        P(I,10,26,14,18,16,26)
        B(16,2,2,5,BRONZE[1]);P(R,18,2,26,4,18,7);glint(8,11,2,W)
    if j==4:
        paw(16,17,7,BRONZE[0]);paw(16,15,7,Y)
        for x,y in [(8,8),(16,7),(23,8)]:O(x,y,2,2,W)
        O(16,20,7,4,'#ffae33');five(16,19,5,W)
    if j==5:
        for x,y in [(4,9),(16,5),(28,9)]:bead(x,y,2,ROSE)
        P(BRONZE[0],3,11,11,15,16,6,21,15,29,11,26,26,6,26)
        P(G,4,11,12,16,16,7,20,16,28,11,25,24,7,24)
        P(Y,5,11,12,16,16,8,20,16,27,11,24,20,8,20)
        B(6,21,20,4,G);B(6,21,20,2,Y);B(8,21,7,1,W)
        bead(16,17,4,ROSE);glint(12,18,2,W)
    shadow()
def badge(row,k):
    if row==0:
        ruby(16,16,13,k);shadow();return
    if row==4:currency(k);return
    if row==5:keymark(k);return
    a,b,c,e,f=FAMS[k]
    if row==1:
        ngon(16,16,14,8,a,pi/8)
        ngon(16,16,13,8,e,pi/8)
        ngon(16,16,11,8,b,pi/8)
        ngon(16,16,10,8,a,pi/8)
        for dx,dy in [(-8,-8),(8,8),(8,-8),(-8,8)]:glint(16+dx,16+dy,1,f)
        mark(16,16,9,k)
    elif row==2:
        P(b,2,6,16,2,30,6,28,20,16,29,4,20)
        P(e,3,7,16,3,29,7,27,19,16,28,5,19)
        P(a,5,8,16,5,27,8,25,17,16,25,7,17)
        P(b,6,8,16,6,16,24,8,17);L(f,4,8,15,4)
        mark(16,15,8,k)
        glint(6,7,2,W)
    if row==3:
        for sign in [-1,1]:
            for i in range(3):
                xx=16+sign*(15-3*i);yy=5+i*7
                P(a,16,13,xx,yy,xx-sign,yy+6,16,27)
                L(e,16,20,xx-sign,yy+2,w=2)
                L(f,16,21,xx-sign*2,yy+2)
        O(16,15,10,11,e);O(16,15,9,10,a)
        mark(16,16,8,k)
        five(16,5,4,Y)
    shadow()

def card(k,i):
    a,b,c,e,f=FAMS[k]
    random=Random(50000+k*13+i*677)
    seed=random.randint
    # Vary scenery and silhouette by suit and card function.
    grad(0,0,112,64,[a,b,c,a],3)
    for j in range(14):
        angle=.2*i+tau*j/14
        P(mix(a,c,.51),56,35,56+round(cos(angle)*73),35+round(sin(angle)*73),56+round(cos(angle+.19)*73),35+round(sin(angle+.19)*73))
    if k==0:
        for x in range(-1,120,9):
            v=seed(33,56)
            P(a,x-7,64,x,v,x+10,64)
            P(b,x-6,64,x+1,v+6,x+9,64)
            L(c,x,v+4,x-4,v+13,x-2,v+16,x-3,v+25)
        for j in range(25):
            x=seed(3,102);y=seed(2,63)
            B(x,y,1,seed(2,4),e);B(x+1,y-2,1,3,c)
        for x in [8,24,89,105]:flame(x,58,seed(7,14))
    elif k==1:
        for j in range(3):
            for xx in range(-13,126,19):
                x=xx+j*7;y=42+11*j+round(sin(xx/12+i)*8)
                O(x,y,14,10,f);O(x+1,y+2,14,10,e)
                O(x+1,y+3,15,10,[b,c,a][j])
        for j in range(16):
            x=seed(3,110);y=seed(3,50);r=seed(1,4)
            O(x,y,r,r,e);O(x+1,y+1,r-1,r-1,b);D(x-1,y-1,W)
    elif k==2:
        for xx in range(-3,122,17):
            O(xx,55,17,15,a);O(xx-1,54,15,12,b)
            for m in range(18):
                u=seed(-12,12);v=seed(-9,12)
                B(xx+u,55+v,seed(2,4),2,random.choice([a,b,c,e]))
        for xx in range(14):
            x=seed(3,108);y=seed(9,62)
            if xx%2:leaf(x,y,seed(4,11),FAMS[2],random.choice([-1,1]))
            else:flower(x,y,seed(3,6),ROSE)
    elif k==3:
        for x in range(2,118,16):
            q.crystal(x,65,seed(12,41),a,b,c,f)
            h=seed(5,23);P(e,x-6,0,x+7,0,x,h)
            P(c,x+1,0,x+8,0,x+1,h-1)
        for j in range(12):
            x=seed(3,108);y=seed(3,60)
            snow(x,y,seed(2,6),e)
    elif k==4:
        for j in range(18):
            x=seed(-6,105);y=seed(-6,64);r=seed(3,9)
            O(x,y,r,r,a);O(x+1,y+2,r-1,r-1,b)
        for sign in (-1,1):
            x=56+sign*34
            coords=(x+sign*9,0,x-8,21,x+4,16,x-5,33,x+4,32,x-11*sign,61)
            L(c,*coords,w=7);L(e,*coords,w=4);L(f,*coords,w=2)
            B(x,27,1,9,W)
    elif k==5:
        x=21 if i%2 else 97;y=seed(7,18)
        O(x,y,13,13,e);O(x-4,y-3,11,11,b)
        for r in [40,49,58]:
            q.d.ellipse((56-r,10,56+r,49),outline=e)
        for j in range(41):
            x=seed(3,110);y=seed(3,60)
            if j%7==0:five(x,y,seed(2,5),Y)
            else:glint(x,y,seed(0,2),f)
        for x in range(-4,128,19):
            O(x,63,15,seed(5,12),a)
    # The subject of each card is cut out against the suit's scenery.
    background=q.img.copy()
    canvas(112,64)
    [firecard,watercard,woodcard,icecard,stormcard,starcard][k](i)
    shadow()
    background.alpha_composite(q.img)
    q.img.paste(background)
    for j in range(6):
        x=random.choice([seed(4,33),seed(81,107)]);y=seed(4,58)
        glint(x,y,seed(1,3),W)
def flower(x,y,r,pal):
    a,b,c,e,f=pal
    for j in range(5):
        u=x+round(r*sin(tau*j/5)*.68);v=y+round(r*cos(tau*j/5)*.68)
        O(u,v,r//2+1,r//2+1,a);O(u,v-1,r//2,r//2,e)
    O(x,y,r//3+1,r//3+1,Y);D(x,y,W)

def arc(x,y,r,h,c,start=0,end=360,w=1):
    q.d.arc((x-r,y-h,x+r,y+h),start,end,fill=c,width=w)
def halo(x,y,r,h,c):
    q.d.ellipse((x-r,y-h,x+r,y+h),outline=c,width=1)
def fleck(x,y,r,pal,j=0):
    a,b,c,e,f=pal
    if j%2:
        five(x,y,r,c);five(x,y,max(1,r-1),f)
    else:glint(x,y,r,e);D(x,y,W)
def effect(k,f):
    if k>=10:
        signature(k,f)
        return
    cpal=[*FAMS,WHITE,ROSE,BRONZE,LEMON][k]
    a,b,c,e,t=cpal
    r=[6,12,18,23,27,30][f]
    u=f/5;spin=u*.85
    if k<6:
        for j in range(6):
            rad=j*pi/3+spin
            x=32+round(cos(rad)*r*.92);y=32+round(sin(rad)*r*.73)
            if f<5:arc(32,32,r,round(.84*r),e,round(rad*180/pi)-5,round(rad*180/pi)+20,2)
            if f<4:arc(32,32,r-1,round(.84*r)-2,t,round(rad*180/pi)-12,round(rad*180/pi)+21)
            fleck(x,y,3 if f<4 else 1,cpal,j)
    if k==0:
        for j in range(5):
            x=32+round((j-2)*(2+f*2));y=43-round(u*(15+10*((j+1)%2)))
            if f<5:flame(x,y,max(1,[4,8,12,9,6,3][f]-(2 if j%2 else 0)))
            else:glint(x,y-8,2,t);B(x-2,y,2,3,e)
    if k==1:
        for j in range(f+3):
            a0=2.8*j+spin
            x=32+round(r*.75*cos(a0));y=36+round(r*.65*sin(a0)-8*u)
            rad=[2,4,7,6,4,2][f]
            halo(x,y,rad,rad,t);arc(x,y,rad+1,rad+1,e,40,158,w=2);B(x-rad//2,y-rad//2,2,1,W)
        s=[2,5,8,7,4,1][f]
        for x,y in [(33,36-f*2),(15,47-f*3),(48,39-f*3)]:
            b0=s if x==33 else s//2
            B(x-b0,y-1,b0*2+1,3,M);B(x-1,y-b0,3,b0*2+1,M)
            L(W,x-b0,y,x+b0,y);L(W,x,y-b0,x,y+b0)
    if k==2:
        if f<5:
            U=9+f*3
            pts=(32,32-U,32+U,31-U//2,32+U-3,32+U//2,32,33+U,32-U+3,32+U//2,32-U,31-U//2)
            P((91,224,111,96),*pts);L(e,*pts,32,32-U,w=3);L(t,*pts,32,32-U)
        for j in range(5):
            a0=j*tau/5+spin
            x=32+round(.78*r*cos(a0));y=32+round(r*.77*sin(a0))
            if f<5:leaf(x,y,[3,5,7,6,4,1][f],cpal,-1 if j%2 else 1)
            else:glint(x,y,2,t)
    if k==3:
        if f<5:
            z=4+f*4
            snow(32,32,z+2,c);snow(32,32,z+1,e);snow(32,32,z,t)
        for j in range(6):
            a0=pi/3*j+spin
            x=32+round(r*.92*cos(a0));y=32+round(r*.92*sin(a0))
            if f==5:glint(x,y,2,t);continue
            h=[4,9,17,15,10][f]
            P(t,x-3,y-h//3,x,y-h//2,x+3,y-h//3,x,y+h//2)
            P(e,x,y-h//2,x+3,y-h//3,x,y+h//2)
    if k==4:
        for j in [-1,0,1]:
            x=32+j*(r//2+5);y=f*3
            if f<5:
                pts=(x+4,y-2,x-7,y+20,x+5,y+18,x-4,y+30,x+4,y+30,x-5,51)
                L(c,*pts,w=6 if j==0 else 3);L(e,*pts,w=4 if j==0 else 2);L(W,*pts,w=2 if j==0 else 1)
                glint(x-5,51,3,t)
            else:glint(x-5,42,2,t)
    if k==5:
        for j in range(4):
            x=17+round(j*12-u*12);y=2+j*4+round(u*40)
            if f<5:
                L(c,x+11,y-16,x,y,w=4);L(t,x+10,y-14,x,y,w=2)
                five(x,y,[3,6,9,7,5][f],e);five(x,y,[2,5,7,6,3][f],t)
            glint(x,y,2,W)
    if k in [6,7]:
        w=[2,5,8,8,5,2][f]
        if f<5:
            for j in range(3):
                x=20+j*10;y=11+j*3
                angle0=195+12*f;angle1=angle0+96
                arc(x+8,37,24,22,c,angle0,angle1,w=w)
                arc(x+8,37,24,22,t,angle0+5,angle1,w=max(1,w//2))
            paw(31,31,w+1,t)
            if k==7:
                for j in range(8):
                    a0=tau*j/8;rr=r+3
                    xx=32+round(cos(a0)*rr);yy=32+round(sin(a0)*rr)
                    L(e,32+round(cos(a0)*r*.55),32+round(sin(a0)*r*.55),xx,yy,w=3)
                    L(Y,32+round(cos(a0)*r*.65),32+round(sin(a0)*r*.65),xx,yy)
                    glint(xx,yy,3,W)
        for j in range(6):
            rad=j*pi/3+.3
            fleck(32+round(r*cos(rad)),32+round(r*sin(rad)),max(1,4-f//2),cpal,j)
    if k in [8,9]:
        if k==8:
            for j in range(10):
                x=8+(j*13)%46;y=59-(f*8+j*10)%49
                B(x,y,2,7,c);B(x,y+1,1,4,W);glint(x,y,2,t)
            for yy in [43,53]:
                arc(32,yy-f*5,r,max(2,r//4),e,w=2)
                arc(32,yy-f*5-1,r,max(2,r//4),W,185,350)
            glint(32,34-f*3,max(1,8-f),W)
        else:
            for j in range(12):
                a0=tau*j/12+.5
                x=32+round(r*cos(a0));y=32+round(r*sin(a0))
                fleck(x,y,max(1,6-f),cpal,j)
            for j in [-1,0,1]:
                x=32+j*(4+f*4);y=40-4*f-j*3
                if f<5:disc(x,y,[5,7,9,8,5][f],BRONZE)
                glint(x-2,y-4,3,W)
    if f==5:
        channel=q.img.getchannel('A').point(lambda x:x*.73)
        q.img.putalpha(channel)

# Fauna. Each animal shares only the wayward expressions and shading.
# F is the sheet frame, WAVE the idle phase. Pose 4 is the action and
# pose 5 closes the eyes. The pose offsets are applied after painting.
def bean(x,y,w,h,pal,outline=True):
    a,b,c,e,f=pal
    if outline:O(x,y,w+1,h+1,I)
    O(x,y,w,h,a)
    O(x-1,y-1,w-1,h-1,b)
    O(x-1,y-2,w-2,h-2,c)
    O(x-w//4,y-h//2,max(2,w//2),max(2,h//3),e)
    B(x-w//2,y-h*2//3,max(2,w//4),2,f)
def eyes(x,y,dx=9,r=4,col=I,sparks=W,angry=False,blush=True):
    for j in [-1,1]:
        xx=x+dx*j
        if blush:
            B(xx+(r if j>0 else -r*2),y+r+1,r+2,2,H)
            D(xx+(r if j>0 else -r*2),y+r+2,'#ffcfb2')
        if F==5:
            L(col,xx-j*r//2,y,xx+j*r,y-r+1,w=2)
            L(col,xx-j*r//2,y,xx+j*r,y+r-1,w=2)
            continue
        if F==4 or angry:
            L(col,xx-r*j,y-1,xx+j*(r+2),y-r-2,w=2+int(F==4))
            Q(xx-r+1,y-2,r*2-1,r+4,1,col)
            B(xx-r+2,y-1,r-1,max(1,r-2),sparks)
        else:
            Q(xx-r+1,y-r,r*2-1,2*r+2,max(1,r//2),col)
            B(xx-r+2,y-r+1,r-1,r-1,sparks)
            B(xx+1,y+r-1,max(1,r//2),1,'#bc6578')
def smile(x,y,r=4,happy=False):
    if F==4 or happy:
        Q(x-r,y,r*2+1,r+3,2,I)
        B(x-r+2,y+r,r*2-3,2,'#ff6a77')
        B(x-r+1,y+1,2,2,W);B(x+r-2,y+1,2,2,W)
    elif F==5:
        L(I,x-r,y+2,x-1,y,x+r,y+2,w=2)
    else:
        B(x-r,y,r//2,2,I);B(x+2,y,r//2,2,I);B(x-2,y+2,5,1,I)
def face(x,y,dx=9,r=4,happy=False):
    eyes(x,y,dx,r);smile(x,y+r-1,max(3,r),happy)
def ears(x,y,w,h,shade,fill,tip=H,down=False):
    for j in (-1,1):
        x0=x+w*j
        if down:
            P(I,x0-j*6,y,x0+j*h,y+2,x0+j*(h-3),y+12,x0+j*4,y+9,x0,y+16)
            P(shade,x0-j*4,y+2,x0+j*(h-2),y+4,x0+j*(h-5),y+10,x0,y+7)
            P(tip,x0-j*2,y+3,x0+j*(h-6),y+5,x0,y+7)
        else:
            P(I,x0-j*10,y,x0+j*7,y-h,x0+j*11,y+8)
            P(fill,x0-j*7,y,x0+j*6,y-h+3,x0+j*9,y+4)
            P(tip,x0-j*2,y,x0+j*5,y-h+7,x0+j*7,y+2)
            L(shade,x0+j*7,y-h+3,x0+j*9,y+6)
def foot(x,y,r,pal):
    a,b,c,e,f=pal
    Q(x-r,y-r,r*2+1,r+3,3,I);Q(x-r+2,y-r+1,r*2-3,r,2,b)
    B(x-r+3,y-r+1,r*2-5,max(1,r//2),e)
    for z in (-2,1):B(x+z,y-2,1,2,a)
def horn(x,y,w,h,pal,sign=1):
    a,b,c,e,f=pal
    lined(a,x-w,y,x-w-1,y-h//3,x+sign*w,y-h,x+w,y-h//4,x+w+1,y)
    P(e,x-w+2,y-2,x-w+1,y-h//3,x+sign*w,y-h+4,x+w-3,y-2)
    L(f,x-w+3,y-h//3,x+sign*(w-2),y-h+4)
    B(x-w+3,y-4,w,2,c)
def highwing(x,y,w,h,side,pal,dark=False):
    a,b,c,e,f=pal
    U=x+side*w;v=y-h+2*WAVE
    if dark:
        L(a,x,y,U,v,w=3)
        P(a,x,y,x+side*w//2,v+1,U,v,U-side*5,v+10,U-side*2,v+24,x+side*(w-12),v+20,x+10*side,y+6,x+5*side,y+4)
        P(c,x,y-3,x+side*w//2,v+3,U-side*3,v+2,U-side*9,v+11,U-side*6,v+20,x+side*(w-12),v+16,x+side*9,y+1)
        L(b,x+side*w//2,v+4,x+side*(w-12),v+19,w=3)
        L(e,x+side*3,y-9,x+side*w//2,v+2,U-side*5,v+2)
    else:
        for j in range(3,-1,-1):
            u=U-side*j*5;h0=v+j*10
            P(a,x,y-6,u,h0,u-side*2,h0+8,u-side*9,h0+14,x+3*side,y+12)
            P(e,x+side*2,y-3,u-side*2,h0+2,u-side*4,h0+8,u-side*9,h0+12,x+side*3,y+10)
            L(f,x,y-2,u-side*5,h0+6,w=2)
            L(c,x+2*side,y+8,u-side*7,h0+10,w=2)
def capbell(x,y,r,pal=BRONZE):
    a,b,c,e,f=pal
    bead(x,y,r,pal);B(x-r,y+1,r*2,2,a);B(x-1,y+2,2,r-2,a);O(x,y+1,1,1,I);D(x-1,y-r+2,W)
def coral(x,y,h,pal):
    a,b,c,e,f=pal
    for col,w in [(I,9),(b,7),(c,5),(e,3)]:
        L(col,x,y,x-3,y-h//2,x+3,y-h,w=w)
        L(col,x-2,y-h//2,x-10,y-h//2-3,x-10,y-h+6,w=w)
        L(col,x,y-h//3,x+11,y-h//3-3,x+14,y-h+5,w=w)
    for xx,yy in [(x+3,y-h),(x-10,y-h+6),(x+14,y-h+5)]:
        O(xx,yy,4,4,a);O(xx,yy-1,3,3,c);B(xx-2,yy-2,3,1,f)
def crown(x,y,r,pal=BRONZE):
    a,b,c,e,f=pal
    pts=(x-r,y-r,x-r//2,y-r//3,x,y-r-4,x+r//2,y-r//3,x+r,y-r,x+r-2,y,x-r+2,y)
    P(a,*pts);L(I,*pts,x-r,y-r)
    L(e,x-r+2,y-r+4,x-r//2,y-r//3+2,x,y-r+2,x+r//2,y-r//3+2,x+r-2,y-r+4,w=2)
    B(x-r+2,y-3,2*r-4,4,I);B(x-r+3,y-2,2*r-6,2,e)
    bead(x,y-3,3,ROSE)
    for xx,yy in [(x-r,y-r),(x,y-r-4),(x+r,y-r)]:glint(xx,yy,2,W)
def spiral(x,y,r,pal):
    bean(x,y,r,r,pal)
    a,b,c,e,f=pal
    pts=[]
    for j in range(50):
        theta=j*.21;rad=(r-1)*(1-j/50)
        pts.extend((x+round(rad*cos(theta)),y+round(rad*sin(theta))))
    L(a,*pts,w=max(2,r//4));L(e,*pts,w=max(1,r//8))
def flame_tail(x,y,r,col):
    for j in range(4):
        xx=x+j*5;yy=y-j*j
        O(xx,yy,r-j,r-j,I)
        O(xx,yy,r-j-1,r-j-1,col[2]);B(xx-3,yy-4,6,1,col[4])
    flame(x+15,y-14,r+WAVE,col)
def nature(i):
    if i==0:
        # A sleepy sprout in a bright dew droplet.
        u=2*WAVE+SWING
        leaf(60+u,29,14,FAMS[2]);leaf(39+u,33,11,FAMS[2],-1)
        L('#26603d',51+u,30,47,41,w=5);L(M,50+u,31,46,43,w=2)
        Q(17,60,64,29,11,I);Q(18,61,62,26,10,'#1a6c61')
        bean(48,61,26,23+WAVE,FAMS[2])
        O(45,73,22,12,FAMS[2][3]);O(45,72,20,11,'#e4ff83')
        for x,y,z in [(24,66,3),(32,52,3),(64,57,4),(58,46,2)]:
            y+=SWING
            O(x,y,z,z,W);O(x+1,y+1,z-1,z-1,M)
        face(45,65,11,4,True)
        for x in [30,64]:
            Q(x-8,79,16,8,3,FAMS[2][0]);Q(x-7,79,14,6,3,FAMS[2][2]);B(x-3,80,5,1,M)
        flower(60+u,27,6,ROSE)
    if i==1:bee(False)
    if i==2:
        # Spotted mushroom with a bell-shaped brim and ringing necklace.
        pal=ROSE
        for x in [34,60]:foot(x,86,7,BRONZE)
        bean(48,65,21,18,LEMON)
        O(43,64,17,15,W)
        Q(21,55,55,9,4,'#9d3e4b');Q(25,55,47,6,2,'#efa378')
        O(48,44,28,23,I);O(48,44,26,22,ROSE[0]);O(48,43,26,21,'#f0664d')
        O(42,36,16,10,'#ff994d')
        for x,y,z in [(34,34,6),(55,28,3),(60,41,7),(28,48,4),(47,47,3)]:
            O(x,y,z,z,'#b44440');O(x,y-1,z,z,'#fff7b0')
        Q(13,46+WAVE,69,12,5,I);Q(15,47+WAVE,65,8,3,R);B(19,48+WAVE,54,2,H)
        capbell(17-SWING,59+WAVE,4);capbell(77+SWING,58+WAVE,5)
        eyes(44,66,9,3);smile(44,69,3)
        capbell(47+SWING,80,6)
        glint(39,25,max(2,3+SWING),W)
    if i==3:
        # Ancient deer. Velvet antlers grow branches, leaves, and berries.
        pal=('#603242','#b55a36','#eb9a54','#ffcf70','#fff296')
        for x,j in [(31,-1),(55,1)]:
            u=x+j*22
            for col,w in [(I,8),(pal[1],6),(pal[3],3)]:
                L(col,x,46,x+10*j,30,u,22+WAVE,u,11,w=w)
                L(col,x+13*j,29,x+12*j,15,x+8*j,9,w=w)
                L(col,x+j*5,36,x+j*3,23,w=w)
            leaf(u-j,16,7,FAMS[2],j);leaf(x+8*j,13,6,FAMS[2],-j)
            flower(x+17*j,24,6,ROSE)
            bead(x+6*j,32,3,FAMS[0])
        for j in [0,1,2]:
            leaf(78+WAVE*2-j*4,51+j*5+SWING,12-j,FAMS[2])
        for x in (35,53,71):
            Q(x-5,64,12,26,3,I);B(x-3,66,8,19,pal[2])
            Q(x-6,83,12,9,2,I);B(x-4,84,9,4,pal[0]);B(x-4,83,9,3,pal[3])
        bean(56,65,24,15,pal)
        for x,y in [(63,62),(68,65),(73,61),(61,67)]:O(x,y,2,2,W)
        for x in [24,34,44,54]:
            leaf(x,70,9,FAMS[2],-1 if x<40 else 1)
        ears(41,37,20,17,pal[0],pal[2],down=True)
        bean(40,49,24,20,pal)
        P('#ffffce',18,49,25,51,35,58,38,43,45,38,53,40,52,54,59,52,57,60,42,66,25,63)
        O(37,59,13,8,W);O(36,56,5,3,pal[0]);L(I,36,58,36,61,31,61)
        eyes(37,49,13,4)
        Q(27,30,25,8,3,FAMS[2][0]);B(30,31,21,5,FAMS[2][2])
        for x in [(31,35),(48,33)]:flower(*x,5,LEMON)
        crown(40,34,10)
        capbell(37+SWING,73,7);glint(41+SWING,68,3,W)

def bee(mech):
    pal=BRONZE if mech else LEMON
    a,b,c,e,f=pal
    if mech:
        gear(72,58,15,BRONZE,9,F*.19)
        gear(54,34,9,WHITE,7,WAVE)
    for j in [1,-1]:
        x=51+(14+SWING)*j;y=41-4*WAVE+SWING*j
        O(x,y,11,18,I);O(x,y,9,16,'#57a9cc')
        O(x-2,y-4,7,11,'#baffff');O(x-4,y-9,3,4,W)
        L(b if mech else '#56b5ce',51,55,x-4,y-6,w=2)
        if mech:bead(x,y,5,BRONZE)
    bean(60,60,20,16,pal)
    for x0 in [60,68]:
        L(I,x0,45,x0+4,51,x0+5,64,x0+2,71,w=5)
        L(a,x0-1,47,x0+3,52,x0+4,63,x0,72,w=2)
    for x in (31,48):
        L(I,x,50,x-4,32+WAVE,w=3);bead(x-4,30+WAVE,4,BRONZE if mech else ROSE)
    bean(37,58,20,18,pal)
    if mech:
        Q(16,48,39,18,6,I);Q(18,50,35,14,4,'#233452')
        for x in (26,41):
            Q(x-4,52,7,9,1,S);B(x-2,52,3,3,W)
            if F==5:B(x-3,52,6,9,I);B(x-3,57,6,2,S)
        B(22,48,25,1,Y);bead(36,43,5,BRONZE)
    else:face(34,57,10,4)
    for x in [23,43]:
        O(x,73,5,5,I);O(x-1,71,3,3,pal[3])
    if not mech:
        flower(48,44,6,ROSE);tear(66,77-SWING,4,BRONZE)
    else:bolt(62,58,7,FAMS[4])
def clothBird():
    # Paper crane with raised trailing wings.
    a,b,c,e,f=ROSE;u=WAVE*4+SWING*2
    P(a,34,62,26,32-u,63,64,83,32-u,68,69,40,78)
    P(b,34,61,29,39-u,64,64,73,51-u,66,69)
    P(W,15,35,28,35,36,42,40,57,59,52,80,50,62,68,37,76,26,64,26,44)
    P(H,26,41,33,42,36,57,27,62)
    P(c,58,52,78,50,59,64,35,75)
    P(I,14,35,24,30,30,35,24,39)
    Q(21,28,12,9,3,e);Q(23,29,8,6,2,W);B(22,27,8,3,R)
    if F==5:B(23,33,5,1,I)
    else:O(25,32,2,2,I);D(24,31,W)
    lined(a,36,65,63,16-u,62,55,37,75)
    P(W,39,61,60,24-u,60,54,39,71)
    P(H,41,61,59,31-u,58,54,43,66)
    L(R,45,57,56,41-u,w=2)
    flower(48,57,5,ROSE);glint(68,21-u,2,ROSE[3])
def shrine(i):
    if i==0:clothBird()
    if i==1:
        p=('#4d2f46','#955242','#c67740','#ecac61','#ffe4ba')
        for j in range(4):
            x=63+j*5;y=72-j*8
            bean(x+SWING,y+WAVE,10,8,p if j%2 else CATS[2])
        for x in (32,56):foot(x,87,8,p)
        bean(45,66,23,18,p);O(44,68,15,12,p[-1])
        for x in (26,61):
            O(x,35,10,10,I);O(x,34,8,8,p[3]);O(x,35,5,5,p[0])
        bean(43,49,24,19,p)
        for x in [30,54]:
            O(x,50,10,9,p[0]);O(x-1,48,6,5,p[1])
        O(41,58,11,7,p[4]);O(41,55,4,3,I)
        eyes(41,50,12,3,blush=False);smile(41,58,3)
        leaf(40+2*WAVE,29,10,FAMS[2]);Q(27,65,36,6,2,ROSE[0]);B(28,65,33,3,ROSE[2])
        L(BRONZE[0],19,43,25,81,w=3)
        for j,p0 in enumerate([FAMS[2],WHITE,ROSE]):bead(17-j,57-11*j,6,p0)
        foot(24,73,7,p);foot(58,76,6,p)
    if i==2:
        pal=ROSE
        for j in range(-2,3):
            x=47+j*5
            L(BRONZE[0],x,73,x+j+WAVE,87-abs(j)*3,w=4)
            L(Y,x,73,x+j+WAVE,85-abs(j)*3,w=2)
        Q(34,71,26,8,2,I);B(36,73,22,4,G)
        bean(47,50,25,24,pal)
        for h in range(-2,3):
            w=int((24**2-(h*7)**2)**.5)
            B(47-w,50+h*7,2*w,1,pal[1])
            B(48-w,51+h*7,2*w-4,1,pal[3])
        for h in [-17,0,17]:flower(47+h,34+abs(h)//2,5,LEMON)
        Q(33,22,28,8,3,I);Q(35,22,24,6,2,G);B(36,22,22,1,Y)
        arc(47,21,10,10,Y,180,360,3)
        Q(29,45,36,16,5,pal[3]);face(44,52,9,3)
        for x0 in (14,78):flame(x0+SWING,54+WAVE*3,6)
    if i==3:
        pal=('#914367','#e398a1','#ffebe2','#fff8eb','#ffffff')
        for j in range(5):
            x=54+7*j;y=65-j%2*7
            u=[45,58,73,86,91][j]+WAVE;v=[10,19,10,25,46][j]+WAVE
            P(I,48,74,x-12,y-6,x-14,v+11,u,v,x+6,v+12,x+8,y)
            P(ROSE[2],49,72,x-10,y-6,x-12,v+12,u,v+2,x+4,v+13,x+6,y)
            Q(x-10,y-25,16,30,6,pal[1]);P(W,x-7,y-21,x-10,v+19,u,v+4,x+3,v+14,x+3,y)
            P(ROSE[3],x-6,v+18,u,v+4,x+2,v+14,x+2,v+23)
            L(ROSE[0],u,v+2,x+2,v+14,x+4,v+28)
            L(ROSE[2],u,v+5,x-3,v+13,x-7,v+18,w=2)
        for x in [27,45,64]:foot(x,87,8,pal)
        bean(48,70,24,15,pal)
        ears(36,42,14,25,pal[0],pal[2],ROSE[2])
        P(I,10,43,39,57,66,42,62,63,41,72,15,62)
        P(W,12,46,39,58,64,46,60,62,41,70,16,60)
        bean(37,48,22,19,pal)
        for x,j in [(23,-1),(47,1)]:
            L(R,x-j*2,43,x+5*j,40,x+7*j,36,w=3)
            L(R,x+3*j,56,x+11*j,53,w=2)
            L(ROSE[2],x+6*j,59,x+12*j,57,w=2)
        eyes(34,49,11,3,angry=True,blush=False)
        O(33,55,4,2,I);L(I,33,55,33,59,29,59)
        Q(22,66,32,7,2,ROSE[0]);Q(23,66,30,4,1,R)
        capbell(33,74,7);flower(52,32,8,ROSE);bead(34,38,4,ROSE)
        for x,y in [(14,26),(71,49),(76,17),(12,68)]:
            glint(x,y+WAVE*2,2,ROSE[3])
        flame(11,58+WAVE,7,ROSE);flame(78+SWING,70-WAVE,6,ROSE)

def monster(k,f):
    global WAVE,F,SWING
    WAVE=[0,1,0,-1,2,-1][f];F=f
    SWING=[1,0,-1,0,2,-2][f]
    region=k//4
    art=[nature,shrine,castle,coast,sand,cave,snowland,volcano,sea,skyport,city,ringworld][region]
    art(k%4);shadow()
    ox=[0,-1,0,1,-3,3][f]
    oy=[0,-1,0,1,-2,1][f]
    frame=q.img.copy();canvas(96,96)
    x0,y0,x1,y1=frame.getbbox()
    ox=max(1-x0,min(95-x1,ox));oy=max(1-y0,min(95-y1,oy))
    if f==5:
        lighter=Image.blend(frame,Image.new('RGBA',frame.size,'#ffe3e8'),.39)
        lighter.putalpha(frame.getchannel('A'));frame=lighter
    q.img.alpha_composite(frame,(ox,oy))
    if f==4:
        pal=FAMS[[2,0,5,1,4,5,3,0,1,2,4,5][region]]
        for j in range(3):
            u=6+j*3;v=56+(j-1)*9;glint(u,v,3-j,pal[3])
    if f==5:
        glint(22,35,3,W);glint(74,14,3,Y)

def crescent(x,y,r,pal):
    for j in range(-r,r+1):
        left=round((r*r-j*j)**.5)
        right=round((r*r-(j+3)*(j+3))**.5) if abs(j+3)<r else 0
        x0=x-left;w=min(2*left+1,r//2+left-right+int(j>0 and right==0)*r)
        if w>0:B(x0,y+j,w,1,pal[2] if j>r*.4 else pal[3])
    glint(x-r//2,y+r//2,2,W)
def castle(i):
    pal=('#281d4d','#493774','#6653ab','#9583cb','#ecdbf9')
    if i==0:
        # Animated top hat, ribbon and pair of startled golden eyes.
        for j in (-1,1):
            highwing(48+j*16,58+WAVE,23,19,j,ROSE,True)
        bean(48,65,22,15,pal)
        O(47,63,17,13,pal[0]);eyes(45,66,9,4,Y,I,blush=False)
        B(29,75,3,4,W);B(58,75,3,4,W)
        Q(14,45,64,14,6,I);Q(16,46,60,10,4,pal[1]);B(22,48,49,3,pal[3])
        P(I,21,17,67,14,72,49,28,53)
        P(pal[2],23,18,66,16,70,48,29,51)
        P(pal[0],29,20,64,18,67,47,38,51)
        Q(21,14,47,8,2,I);Q(23,16,43,4,2,pal[2]);B(24,16,23,1,pal[4])
        B(27,38,44,12,I);B(28,39,42,8,ROSE[2]);B(28,39,39,2,ROSE[3])
        Q(38,37,13,13,2,Y);B(41,39,8,8,ROSE[0]);five(45,43,5,ROSE[3])
        glint(60,23,max(1,3+SWING),W);glint(58,30,1,Y)
        for x in (25,53):foot(x,83+WAVE,7,pal)
    if i==1:
        # Cackling pumpkin with a curled stem and small cape.
        P(pal[1],27,66,12,84,31,80,43,89,57,79,81,86,67,62)
        P(pal[0],27,67,17,81,35,76,42,84,56,76,76,82,68,61)
        p=('#7d3438','#bd512a','#ec7a28','#ffab2b','#fff078')
        for j in [-2,2,-1,1,0]:
            x=46+j*10
            bean(x,53,max(9,13-abs(j)),23-abs(j)*2,p)
        for c,w in [(I,9),('#2c6c50',6),('#8ec655',2)]:
            L(c,46,34,43,24,51+WAVE,17,57+WAVE,17,w=w)
        leaf(59+WAVE,24,9,FAMS[2])
        for j in (-1,1):
            x=45+j*14
            P(I,x-8,53,x+6*j,39,x+9,55)
            P(Y,x-4,51,x+5*j,45,x+6,53)
            glint(x,50,2,W)
        Q(31,58,28,11,5,I);B(34,60,21,5,Y);B(39,59,5,4,I);B(48,62,4,5,I)
        capbell(46,76,4)
        for x in [12,78]:flame(x,33-WAVE*2,6+SWING,FAMS[5])
    if i==2:
        for j in (-1,1):
            highwing(47+j*15,55,28,25+SWING,j,pal,True)
        bean(46,64,15,16,pal)
        ears(46,44,8,23,pal[0],pal[3],PINK)
        bean(46,50,21,16,pal);eyes(44,50,11,4,Y,I,blush=False)
        Q(36,54,16,8,3,I)
        P(W,37,55,41,55,40,60);P(W,47,55,51,55,49,60)
        crescent(47,38,6,LEMON)
        foot(39,81,5,pal);foot(54,81,5,pal)
        bead(46,68,5,ROSE);glint(48,65,2,W)
    if i==3:
        # Count Owl, a velvet coat, collar, ruby and crescent monocle.
        for j in (-1,1):
            P(pal[0],48,58,46+j*37,32-WAVE,46+j*29,49,46+j*43,48,46+j*28,62,46+j*41,63,46+j*19,86)
            P(ROSE[1],48,58,46+j*34,39-WAVE,46+j*23,54,46+j*37,52,46+j*23,65,46+j*39,65,46+j*19,79)
            highwing(47+j*21,62,23,23,j,pal)
        for x in (32,56):foot(x,89,8,BRONZE)
        bean(47,62,27,23,pal)
        O(44,65,16,18,'#f4d6bf')
        for sj in (0,1,2):
            L('#94627c',37+sj*6,71,40+sj*6,73,43+sj*6,71,w=2)
        ears(47,27,17,17,pal[0],pal[2],ROSE[2])
        bean(46,38,30,24,pal)
        for x,j in [(30,-1),(56,1)]:
            O(x,39,15,15,pal[0]);O(x,39,13,13,BRONZE[2]);O(x,39,11,11,'#ffefbf')
            O(x-2,39,8,9,pal[0]);O(x-3,40,5,6,'#c93569');O(x-3,39,3,5,I)
            B(x-6,34,4,3,W);D(x,43,W)
            if F==5:B(x-10,37,20,6,pal[0]);B(x-10,40,20,1,Y)
            P(I,x-12*j,36,x-4*j,24,x+19*j,16,x+10*j,27)
            P(pal[3],x-11*j,33,x-4*j,26,x+15*j,19,x+6*j,27)
        arc(55,40,15,15,Y,11,181,2);glint(68,43,3+SWING,W)
        lined('#ffb32a',38,42,43,38,49,43,43,51)
        P(ROSE[2],44,65,30,55,29,70);P(ROSE[2],44,65,60,55,60,70)
        bead(44,62,6,ROSE)
        crescent(45,24,8,LEMON)
        crown(46,16,8)
def pincer(x,y,pal,side,scale=1):
    a,b,c,e,f=pal
    r=10 if scale==1 else 14
    bean(x,y,r,r,pal)
    for j in (-1,1):
        w=4 if scale==1 else 6
        v=y-r-5+(3 if j==side else -1)
        xx=x+w*j
        end=xx-j*(3+WAVE+int(F==4)*2)+SWING
        lined(b,xx-j*6,y-3,xx+j*w,y-5,xx+j*w,v+4,end,v-4,xx-j*1,v+7)
        L(e,xx+j*w-1,y-6,xx+j*w-1,v+5,end,v-2,w=2)
        if scale==2:B(xx-2,y-12,4,3,e)
    B(x-r+4,y+1,5,2,f)
def crab(mech=False,big=False):
    p=BRONZE if mech else ('#922c44','#c03939','#eb5045','#ff8f54','#ffec94')
    a,b,c,e,f=p
    for j in [-1,1]:
        for m in range(3):
            x=47+j*(19+7*m);y=83-3*m+WAVE*(-1 if j>0 else 1)
            if big:y+=3
            coords=(47+17*j,68,x,y-9,x+2*j,y)
            L(I,*coords,w=7);L(b,*coords,w=5);L(e,*coords,w=2)
            if mech:bead(x,y-9,3,WHITE)
        L(I,47+15*j,63,47+28*j,61,47+34*j,41-WAVE,w=9)
        L(c,47+15*j,63,47+28*j,61,47+34*j,41-WAVE,w=6)
        if big:
            coral(46+j*17,39,26,ROSE)
    if big:
        bean(47,63,24,23,p)
        for yy in [67,74,81]:
            Q(31,yy-4,33,8,4,I);Q(32,yy-4,31,6,3,c);B(34,yy-4,21,2,e)
        for x,j in [(37,-1),(57,1)]:
            for col,w in [(I,4),(Y,2)]:
                L(col,x,45,x-4*j,26,x+j*10,7+WAVE,w=w)
            bead(x+j*10,7+WAVE,3,ROSE)
        for x in [34,59]:bead(x,72,4,LEMON)
    if mech:gear(47,48,25,BRONZE,12,WAVE*.12)
    bean(47,56 if big else 64,24,16 if big else 14,p)
    Q(33,55 if big else 64,27,12,6,LEMON[-1])
    for x in [34,56]:
        h=(40 if big else 50)-WAVE
        if mech:
            gear(x,51,11,WHITE,8,.1*WAVE)
            bead(x,50,6,FAMS[1])
        else:
            Q(x-4,h,8,16,2,b);B(x-2,h,4,12,e)
            O(x,h,8,10,I);O(x,h-1,6,8,W);O(x-2,h,4,6,I);B(x-4,h-3,3,3,W)
            if F==5:B(x-5,h-2,11,4,I);B(x-4,h,9,1,W)
    smile(44,56 if big else 65,5,big)
    for j in [-1,1]:
        xx=47+(29 if big else 31)*j
        yy=(44 if big else 58)+WAVE*j*2
        pincer(xx,yy,p,j,2 if big else 1)
        if mech:gear(xx,yy,7,WHITE,8,WAVE*.23)
    if big:crown(46,33,11)
    elif not mech:
        for u,v in [(19,24),(26,35),(69,28)]:
            O(u,v-WAVE,5,5,FAMS[1][2]);O(u,v-1-WAVE,4,4,FAMS[1][3]);glint(u-2,v-3-WAVE,2,W)
def bird(pal,hat=0):
    a,b,c,e,f=pal;u=WAVE*3+SWING
    for j in (-1,1):highwing(48+j*11,55,29,25-u,j,pal)
    for x in (36,58):foot(x,84,6,BRONZE)
    bean(46,62,20,19,pal);O(42,66,13,13,f)
    bean(43,46,22,18,pal)
    if hat==0:O(40,48,19,15,W)
    eyes(40,46,11,3)
    lined(G,26,52,39,48,47,52,38,59);L(Y,29,52,38,49,46,52,w=2)
    if hat==0:
        Q(23,20,40,14,6,I);Q(25,20,36,12,6,W)
        Q(27,27,32,9,3,I);Q(27,28,32,6,2,FAMS[1][2]);B(28,30,30,2,FAMS[1][0])
        bead(42,30,5,BRONZE)
        Q(29,61,29,6,3,ROSE[1]);B(30,62,25,2,R);P(ROSE[2],45,62,65,62,60,69,66,72,50,73)
    if hat==1:
        P(FAMS[3][0],21,36,28,23,57,11,64,24,52,35)
        P(FAMS[3][2],23,34,31,24,57,13,60,19,50,34)
        L(FAMS[3][3],27,33,33,24,55,14,w=3)
        Q(21,29,41,9,3,FAMS[3][0]);Q(22,30,39,6,3,W);snow(40,27,7,FAMS[1][2])
        O(60,16,6,6,W);glint(61,15,3,S)
    if hat==2:
        for x,y,h in [(32,14,12),(43,11,16),(52,17,9)]:
            P(a,x-5,y+h,x,y,x+8,y+1,x+2,y+9,x+9,y+h+9)
            P(e,x-3,y+h,x+1,y+2,x+5,y+2,x,y+9,x+4,y+h)
        five(56,36,7,Y);glint(58,32,2,W)
def snail(pal,gem=False):
    O(51,76,33,11,I);Q(24,69,64,17,8,pal[1]);B(31,74,49,9,pal[3])
    if gem:
        for x,h in [(44,28),(58,42),(71,24)]:
            q.crystal(x,54,h,I,FAMS[5][1],FAMS[5][3],W)
    spiral(61,51,22,pal if gem else BRONZE)
    p0=FAMS[1] if not gem else FAMS[5]
    Q(13,52,32,33,10,I);Q(15,54,28,28,9,p0[2]);Q(15,55,25,23,9,p0[3])
    for x in (17,35):
        xx=x+(WAVE+1)*(-1 if x==17 else 1)+SWING
        L(I,x,57,xx,36,w=7);L(p0[2],x,57,xx,37,w=4)
        bead(xx,35,7,WHITE);O(xx-2,35,3,5,I);D(xx-2,32,W)
    smile(26,62,4,True)
    if gem:
        ruby(61,52,8,5);glint(72,35,3,W)
    else:
        flower(74,37,5,ROSE);B(38,82,27,2,FAMS[1][1])
def coast(i):
    if i==0:crab()
    if i==1:bird(WHITE)
    if i==2:snail(FAMS[1])
    if i==3:crab(big=True)

def vessel(x,y,w,h,pal):
    # Fired clay. Inlaid cream and lapis zig-zag band.
    a,b,c,e,f=pal
    lined(a,x-w,y,x+w,y,x+w-5,y+h-1,x-w+5,y+h-1)
    P(c,x-w+2,y+1,x+w-4,y+1,x+w-6,y+h-4,x-w+6,y+h-3)
    Q(x-w-2,y-3,2*w+5,8,2,I)
    Q(x-w-1,y-2,2*w+3,5,2,b)
    B(x-w+1,y-2,2*w-2,2,e)
    B(x-w+5,y+5,w*2-10,7,FAMS[1][0])
    for xx in range(x-w+6,x+w-11,7):
        P(f,xx,y+6,xx+6,y+6,xx+3,y+10)
        D(xx+3,y+7,c)
    B(x-w+6,y+12,w*2-12,1,e)
def sand(i):
    clay=('#702d38','#a84c38','#d87740','#ffb75b','#ffec9b')
    jade=('#12405d','#126276','#219389','#51d199','#bbffc8')
    if i==0:
        a,b,c,e,f=jade
        for j in [-1,1]:
            x=47+j*31;y=46+j*4+j*WAVE*2
            coords=(47+j*15,60,x,57,x,y)
            for col,t in [(I,15),(a,13),(c,11),(e,6)]:
                L(col,*coords,w=t);O(x,y,t//2,t//2,col)
            L(f,x-3,y-2,x-3,y+7,w=2)
            L(f,x,y,x+j*5,y-6);B(x+j*4,y+6,6,1,f)
        bean(47,49,21,26,jade)
        for n in [-1,0,1]:
            x=47+n*11
            L(b,x,29,x+n*3,43,x+n*3,65,w=2)
            L(e,x+1,30,x+n*3+1,43,x+n*3+1,65)
        for x,y in [(32,32),(46,39),(57,34),(65,46),(28,47),(39,62),(55,62)]:
            L(f,x-2,y-3,x,y,x+2,y-3);B(x-1,y,3,2,a)
        face(44,51,10,4,True)
        vessel(47,72,20,18,clay)
        flower(39+WAVE*2,22+SWING,10,ROSE)
        flower(53+WAVE,24,5,LEMON)
        glint(31,20,2,W)
    if i==1:
        a,b,c,e,f=clay
        for j in (-1,1):
            x=48+j*23
            for w,col in [(7,I),(5,c),(2,e)]:
                arc(x,53,11,14+WAVE,col,w=w)
            foot(x-j*12,87,7,clay)
        bean(48,59,24,25,clay)
        Q(35,32,27,13,3,a);B(38,32,19,11,c)
        vessel(48,25,18,16,clay)
        O(48,23,19,5,I);O(48,23,17,4,e);O(48,23,14,3,I)
        for m in range(3):
            x=44+m*8+SWING
            glint(x,18-WAVE*2+3*m,2 if m!=1 else 3,Y)
        L(a,60,40,57,45,62,49,59,53,w=2)
        Q(26,48,40,18,7,a);Q(27,49,38,15,6,I)
        eyes(44,56,9,4,Y,W,blush=False)
        B(28,68,39,5,b);B(29,68,37,2,e)
        for x in range(33,65,8):
            P(f,x,70,x+4,73,x,76,x-4,73);D(x,73,b)
        L(FAMS[1][0],29,65,45,69,64,65,w=3)
        ruby(46,68,6,1)
        for x in (22,72):
            bead(x,67+WAVE*(2 if x<40 else -2),6,clay)
    if i==2:
        # A tiny jerboa carries its hoard in a sling.
        p=CATS[5];a,b,c,e,f=p
        for col,w in [(I,5),(H,3)]:
            L(col,54,78,74,76,83+SWING,61,79+SWING,54,73,55,w=w)
        bean(44,68,21,16,p);O(41,71,14,11,f)
        for x in (29,57):foot(x,86,9,p)
        for j in [-1,1]:
            x=43+j*18;y=31+WAVE*j
            bean(x,y,14,15,p);O(x,y,10,11,H);O(x,y-1,8,9,ROSE[3])
            B(x-3,y-7,4,2,ROSE[4])
        bean(43,49,26,21,p)
        O(31,57,12,9,W);O(50,57,12,9,W)
        for j in [-1,1]:
            for v in (-1,1):L(a,43+19*j,56,43+32*j,57+v*5)
        eyes(41,48,12,4)
        O(40,53,4,2,ROSE[1]);L(I,40,54,40,57,36,58)
        B(39,58,4,4,W);B(41,58,1,3,a)
        L(BRONZE[0],30,65,55,83,w=5);L(BRONZE[2],30,65,54,82,w=3)
        bean(58,74,11,10,BRONZE);Q(51,62,16,7,2,BRONZE[0]);B(52,63,13,2,Y)
        five(58,74,6,Y);B(55,71,2,1,W)
        for x in (28,54):foot(x,72,6,p)
        capbell(24,39,4)
    if i==3:
        # Sun bearer. Cloisonné feathers pivot around the wing cases.
        pal=('#2d2256','#224683','#1888a5','#5ee2c7','#fffaaf')
        a,b,c,e,f=pal
        disc(47,23+SWING,16,BRONZE)
        for j in range(12):
            ang=tau*j/12+WAVE*.07
            x=47+round(18*cos(ang));y=21+SWING+round(18*sin(ang))
            glint(x,y,2 if j%3==0 else 1,Y)
        O(47,21+SWING,9,9,G);O(47,20+SWING,7,7,Y)
        glint(45,18+SWING,4,W)
        for j in [-1,1]:
            for n in range(5,-1,-1):
                x=47+(41-max(0,n-1)*3)*j
                y=19+n*11+WAVE*2
                lined(BRONZE[2],47+j*10,52,x,y,x-j*2,y+9,x-j*9,y+14,47+j*9,67)
                P(b if n%2 else c,47+j*10,54,x-2*j,y+3,x-j*4,y+8,x-j*10,y+12,47+j*10,64)
                L(e,47+j*11,57,x-5*j,y+6,w=2)
                L(f,x-2*j,y+1,x-7*j,y+5)
            for col,w in [(I,6),(BRONZE[2],4),(Y,2)]:L(col,47+j*9,39,47+j*21,30,47+j*17,15,w=w)
            bead(47+j*17,15,4,BRONZE)
            for n in [0,1]:
                x=47+j*(17-n*6)
                L(I,x,65,x+6*j,78+n*6,x+3*j,83+n*6,w=5)
                L(G,x,66,x+6*j,78+n*6,x+3*j,83+n*6,w=2)
        bean(47,64,20,23,pal)
        for j in [-1,1]:
            lined(a,47,57,47+14*j,48,47+19*j,61,47+13*j,80,47,87)
            L(G,47,58,47+15*j,68,47+10*j,76,47,83,w=3)
            L(e,47,62,47+13*j,72,47,78,w=2)
        bean(46,41,20,15,pal);Q(27,37,37,15,5,a)
        eyes(44,43,10,4,Y,W,True,False)
        crown(47,33,9)
        disc(47,62,11,BRONZE);ruby(47,59,7,1);glint(43,56,3,W)
        for j in [-1,1]:bead(47+j*23,49,6,BRONZE)

def facets(xs,ys,w,h,pal,sign=1):
    # Floating chunks of polished ore on the giant's shoulders.
    a,b,c,e,f=pal
    pts=[(-1,-.65),(-.15,-1),(.83,-.69),(1,.36),(.32,.89),(-.45,1),(-.94,.45)]
    points=[(xs+round(sign*u*w),ys+round(v*h)) for u,v in pts]
    side=[(xs+round((u*.64-.2)*sign*w),ys+round((v*.66-.1)*h)) for u,v in pts]
    for n in range(7):
        polygon([b,e,c,a,c,a,b][n],[points[n-1],side[n-1],side[n],points[n]])
    polygon(c,side);polygon(e,side[0:3]+[side[4]])
    L(I,*[t for pair in points+[points[0]] for t in pair])
    L(f,*side[0],*side[1],*side[2])
def cave(i):
    pal=FAMS[5];a,b,c,e,f=pal
    ink=('#2a1748','#3c2c67','#644697','#9069c9','#e5b5ff')
    if i==0:
        for j in [-1,1]:
            for m in [1,0]:
                v=47+(20 if m else -12)+WAVE*(1 if m else 4)+SWING*j
                x=47+j*(21 if m else 25)
                pts=(46,v+8,x-j*6,v-11,x+j*14,v-18,x+j*15,v,x+j*10,v+14,x+j,v+21,47,v+12)
                lined(a,*pts)
                P(b,47,v+8,x-j*6,v-9,x+j*12,v-15,x+j*11,v,x+j*7,v+11,x,v+18)
                P(c,47,v+7,x+j*9,v-9,x+j*10,v+2,x,v+14)
                L(e,47,v+7,x+j*9,v-9,x+j*8,v+1,w=2)
                O(x+j,v+3,7,8,a);O(x+j,v+3,5,6,S);O(x+j,v+3,4,4,b)
                glint(x+j,v+3,3,W)
                for n in range(3):O(x+j*(4*n-4),v+13-2*n,1,1,f)
            L(a,47+j*5,37,47+j*9,17+WAVE,47+j*15,13+WAVE,w=3)
            bead(47+j*15,14+WAVE,3,ROSE)
        bean(47,59,11,20,pal)
        for y in range(56,78,6):B(40,y,14,2,a)
        for j in [-1,0,1]:bean(47+7*j,52+abs(j)*2,8,7,WHITE)
        bean(47,40,14,13,ink);eyes(46,40,7,3,S,W,blush=False)
        ruby(47,58,6,5)
    if i==1:
        # Light through a prism; the three bands oscillate in counterphase.
        for j,col in enumerate([PINK,Y,M,S,V]):
            pts=(46,53,73,37+j*5,81+SWING,33+j*6)
            L(a,*pts,w=5);L(col,*pts,w=3)
        for j in [1,-1]:
            x=47+j*29
            q.crystal(x,76+j*6+WAVE,16,I,b,e,W)
            glint(x-1,48-WAVE*j,2,S)
        P(a,44,15,73,62,47,83,14,62)
        P(b,44,18,70,62,47,79,17,62)
        P(c,44,18,69,61,45,61)
        P(e,44,18,45,61,17,61)
        P(f,44,18,36,56,20,59)
        P(e,44,64,64,64,47,77)
        P(S,19,64,42,64,44,77)
        L(W,24,55,42,25,w=2)
        O(42,51,13,13,a);O(42,51,11,11,W);O(40,51,8,9,b);O(40,51,5,7,I)
        B(37,45,4,4,W);B(42,54,3,2,S)
        if F==5:O(42,51,11,11,a);L(S,32,50,42,54,52,50,w=2)
        if F==4:O(40,51,7,7,S);glint(40,51,6,W)
        glint(47,19,3,W)
    if i==2:snail(FAMS[3],True)
    if i==3:
        for x,y,h in [(20,47,21),(29,43,32),(48,34,30),(64,42,31),(76,48,21)]:
            q.crystal(x,y,h,I,b,e,W)
        for j in (-1,1):
            x=47+j*15
            facets(x,81,10,9,ink,j)
            Q(x-8,75,17,7,2,a);B(x-6,76,11,2,e)
            x=47+j*28
            facets(x,44,12,14,ink,j)
            ruby(x,45,6,4)
            y=65+j*SWING*2
            for n in [-1,1]:
                facets(x+j*3,y-7+n*2,10,6,ink,j)
            facets(x+j*4,y+3,11,10,pal,j)
            for n in range(3):
                Q(x-7+n*6+j*4,y,6,13,2,I)
                Q(x-6+n*6+j*4,y+1,4,10,1,ink[2]);B(x-6+n*6+j*4,y+2,4,2,e)
        facets(47,54,20,22,ink)
        for j in [-1,1]:
            L(b,47,62,47+j*15,51,47+j*13,68,w=4)
            L(e,47,62,47+j*15,51,47+j*13,68,w=2)
        ngon(47,61,12,6,I,pi/6)
        ruby(47,61,10,5);glint(47,61,4,W)
        facets(46,32,19,15,ink)
        Q(28,30,34,14,4,I);B(32,30,27,2,a)
        eyes(44,36,9,3,S,W,True,False)
        ruby(46,22,7,4);glint(44,18,3,W)
        for x,y in [(12,38),(76,27),(26,16),(80,58)]:glint(x,y+2*WAVE,2,W)

def hare(lunar=False):
    p=('#61539b','#9c9cde','#e2d6ff','#f9f1ff','#fffde0') if lunar else WHITE
    scarf=FAMS[5] if lunar else ROSE
    if lunar:
        x=47;y=49
        for j in range(5):
            arc(x,y,36-j,36-j,[BRONZE[0],BRONZE[3],Y,BRONZE[3],BRONZE[1]][j],20,275)
            arc(x,y+4,36-j,32-j,Y,0,70)
        five(82,57,5,Y);glint(82,55,2,W)
    bean(70,68,11,11,p)
    for j in (-1,1):
        x=44+j*11
        y=20+WAVE*j
        xx=x+j*(4+SWING*j)
        for col,w in [(I,16),(p[1],14),(p[3],12),(V if lunar else H,7),(PINK if lunar else ROSE[3],4)]:
            L(col,x,46,xx,y,w=w)
            O(xx,y,w//2,w//2,col)
        O(xx,y-4,3,2,W)
        foot(x,86,8,p)
    bean(46,70,18,15,p)
    O(43,71,12,10,p[3])
    for x in (30,59):bean(x,72,6,8,p)
    lined(scarf[1],51,64,75,61+SWING,70,69,78,74+SWING,55,75)
    B(60,66,11,3,scarf[3])
    Q(25,58,38,11,4,I);Q(26,59,36,8,3,scarf[2]);B(28,62,31,2,scarf[3])
    bean(44,47,22,17,p)
    O(42,50,18,12,p[3]);O(30,55,10,7,p[3]);O(54,55,10,7,p[3])
    eyes(42,48,11,4)
    O(41,53,3,2,ROSE[1]);L(I,41,54,41,56,38,58);L(I,41,56,44,58)
    capbell(47,65,5)
    if lunar:
        crescent(43,39,6,LEMON)
        for x,y in [(18,26),(80,44),(72,23),(64,78)]:
            five(x,y+SWING,4,Y);glint(x-1,y-2+SWING,2,W)
    else:
        snow(61,32,8,FAMS[3][1]);snow(61,32,7,S);glint(61,31,3,W)
        for x,y in [(13,38),(66,14),(78,52)]:snow(x,y+2*WAVE,4,W)
def ribbon_arc(x,y,h,sign,pal):
    # A folding curtain behind the bear's ears.
    a,b,c,e,f=pal
    pts=[x,y,x+sign*12,y-h+10,x+sign*18,y-h+19,x+sign*26,y-h+6,x+sign*36,y-h+15,x+sign*40,y-h+5]
    P(a,*pts,x+sign*34,y+20,x+sign*20,y+25)
    for t,col in enumerate([e,c,b]):
        adjusted=[v+4*t if i%2 else v for i,v in enumerate(pts)]
        L(col,*adjusted,w=3)
    L(f,*pts)
    for dx,dy in [(12,11),(25,9),(36,17)]:
        B(x+sign*dx,y-h+dy,1,18,f)
        glint(x+sign*dx,y-h+dy,2,W)
def snowland(i):
    if i==0:hare()
    if i==1:bird(WHITE,1)
    if i==2:
        for j in (-1,1):
            x=47+j*31;y=62+j*SWING*3
            for col,w in [(I,6),(BRONZE[1],4),(BRONZE[3],1)]:
                L(col,47+j*13,70,x,y,x+3*j,y-10,w=w)
                L(col,x,y,x+8*j,y-3,w=w)
            snow(x+3*j,y-10,5,S)
        bean(48,69,24,19,WHITE)
        for y in [71,80]:bead(44,y,3,CATS[2])
        Q(25,60,44,9,4,I);Q(26,60,42,6,3,FAMS[2][2]);B(28,62,38,2,M)
        Q(54,63,8,18,2,FAMS[2][0]);B(55,64,6,13,FAMS[2][2])
        for y in [69,75]:B(55,y,6,2,M)
        bean(46,46,21,18,WHITE);O(43,49,17,13,WHITE[3])
        eyes(43,45,10,3)
        lined(G,27,53,43,48,46,52,43,55)
        for x,y in [(37,56),(40,58),(44,58),(48,56)]:O(x,y,1,1,I)
        Q(36,16,24,15,3,I);Q(37,16,22,14,3,FAMS[1][1]);B(38,17,20,3,FAMS[1][3])
        Q(32,27,31,7,3,FAMS[1][0]);B(33,28,28,2,S);snow(52,22,5,W)
        for x,y in [(19,22),(72,30),(67,46)]:snow(x,y+WAVE*2,4,S)
    if i==3:
        p=('#344984','#6ba2d2','#bdeaf9','#edffff','#ffffff')
        magic=('#282660','#2555b7','#39c0e7','#63f6cc','#efffd1')
        for j in (-1,1):
            ribbon_arc(47,40,37+2*j*SWING,j,magic)
            x=48+17*j
            foot(x,89,12,p)
            bean(x,32,12,12,p);O(x,32,8,8,magic[1]);O(x,31,6,6,S)
        bean(48,66,27,22,p);O(46,68,19,16,p[3])
        for j in [-1,1]:
            x=47+j*28;y=67+j*SWING*2
            bean(x,y,11,15,p)
            for dx in [-5,0,5]:
                O(x+dx,y+9,3,4,p[1]);O(x+dx,y+8,2,3,p[3])
            for n in (0,1):
                q.crystal(x+8*j-7*n*j,58-6*n,16+4*n,I,magic[1],magic[3],W)
            facets(x,54,12,9,magic,j);snow(x,53,6,p[3])
        for j in [-1,1]:
            P(magic[1],46,62,46+j*24,48,46+j*19,63,46,74)
            L(magic[3],46,66,46+j*21,54,w=3)
        bean(46,42,24,20,p);O(43,44,20,15,p[3])
        eyes(43,40,12,4,angry=True)
        O(42,51,12,9,p[2]);O(42,50,11,8,W)
        O(41,47,6,3,I);B(37,45,4,1,WHITE[1])
        L(I,41,48,41,53,36,55,w=2);L(I,41,53,46,55,w=2)
        if F==4:smile(41,51,5)
        crown(45,24,11,magic);glint(43,21,3,W)
        bead(46,69,11,magic);snow(46,68,8,W)
        for x,y in [(14,32),(36,14),(81,51)]:glint(x,y+WAVE*2,3,W)

EMBER=('#721d47','#ab333d','#ea4d34','#ff9b38','#ffdf72')
SOOT=('#281635','#453051','#644660','#926472','#d9aa97')
def volcano(i):
    a,b,c,e,f=EMBER
    if i==0:
        # Soot firefly with a little lantern of live coals.
        for j in (-1,1):
            x=53+j*14;y=40-j*WAVE*4
            pts=(51,57,x-j*9,y-11,x+j*1,y-18,x+j*14,y-14,x+j*12,y+5,x+j*4,y+9)
            lined(BRONZE[1],*pts)
            P(e,52,54,x-j*6,y-10,x+j,y-16,x+j*11,y-12,x+j*10,y+3)
            L(f,54,54,x-j*2,y-9,x+j*6,y-13,w=3)
        bean(58,63,19,16,SOOT)
        O(69,59,15,15,I);O(69,59,13,13,c);O(69,60,11,10,e);O(69,60,8,8,f)
        flame(70,56,9+WAVE)
        for x in (25,43):
            L(I,x,41,x-3,30+SWING,w=4)
            bead(x-3,29+SWING,4,EMBER)
            foot(x+1,82,6,SOOT)
        bean(35,58,20,19,SOOT)
        eyes(32,56,10,4,f,W,blush=False);smile(32,62,4,True)
        for x,y in [(17,34),(81,34),(74,26),(73,76)]:glint(x,y+2*WAVE,2,Y)
    if i==1:
        flame_tail(62+SWING,69,9,EMBER)
        for x in (27,43,62):foot(x,86,8,EMBER)
        for n in range(4):
            x=45+n*7
            P(I,x-4,55,x+2,38+n*4,x+9,61)
            P(f,x-2,54,x+2,42+n*4,x+7,59)
        bean(50,65,23,17,EMBER)
        O(46,70,17,10,f)
        bean(37,51,23,18,EMBER)
        for x in (23,47):
            bean(x,38,10,11,EMBER);O(x,39,7,8,Y)
            if F!=5:O(x-2,39,4,7,I);B(x-4,34,3,4,W)
            else:L(I,x-5,37,x,40,x+5,37,w=2)
        Q(16,55,39,10,5,a);Q(17,55,36,7,3,f)
        B(14,52,36,5,c);B(18,57,29,1,I)
        for x in (24,42):B(x,58,3,3,W)
        for x in (22,34):O(x,50,2,1,a)
        for x,y in [(53,49),(57,54),(65,60),(62,63)]:O(x,y,2,2,e)
        if F==4:flame(11,59,7)
    if i==2:
        # The shell splits along the lava seams.
        for x in (31,63):foot(x,86,10,SOOT)
        flame(45,39+SWING,16,EMBER)
        O(47,55,25,28,I);O(47,56,24,28,c);O(45,57,23,26,e)
        O(46,54,21,24,f)
        pts=(22,53,26,38,36,23+WAVE,54,23+WAVE,67,38,72,54,60,43,52,49,43,39,33,46)
        lined(SOOT[1],*pts)
        P(SOOT[2],25,45,37,25+WAVE,51,25+WAVE,63,39,55,37,42,32,39,40)
        L(c,43,24+WAVE,49,31,44,35,51,45,w=3)
        L(Y,43,24+WAVE,49,31,44,35,51,45)
        lined(SOOT[1],22,58,30,65,38,60,46,68,55,62,61,66,72,55,70,72,60,83,35,84,25,75)
        P(SOOT[2],26,64,31,68,38,64,44,70,40,74,44,81,33,79)
        L(c,62,65,51,74,55,81,w=4);L(Y,62,65,51,74,55,81,w=2)
        eyes(44,54,11,4,angry=True,blush=False)
        for x,y in [(12,57),(80,47),(26,27),(65,19)]:
            flame(x,y+SWING*2,5)
    if i==3:
        flame_tail(64+SWING,72,10,EMBER)
        for j in [-1,1]:
            highwing(46+12*j,51,29,35+SWING,j,EMBER,True)
            x=46+31*j
            P(a,x-7*j,27,x+8*j,21,x+6*j,31,x+8*j,44,x,38,x-5*j,43)
            P(e,x-5*j,28,x+6*j,23,x+4*j,32,x+6*j,40,x,35,x-5*j,40)
            L(c,x-3*j,27,x,35,w=2)
            foot(47+j*17,89,11,EMBER)
        bean(51,66,24,21,EMBER)
        O(48,69,15,16,f)
        for yy in [67,73,79]:arc(48,yy-1,14,4,G,10,166,w=2)
        for j in [-1,1]:
            x=45+20*j;y=66+WAVE*j
            bean(x,y,8,12,EMBER)
            for dx in [-5,0,5]:
                P(a,x+dx-3,y+5,x+dx+3,y+5,x+dx-1,y+13)
                P(W,x+dx-2,y+5,x+dx+2,y+5,x+dx-1,y+10)
            x=43+16*j
            horn(x,32,7,24+WAVE,BRONZE,j)
            flame(x+10*j,39+WAVE*j,9,EMBER)
        bean(43,40,25,21,EMBER)
        for j in [-1,1]:
            x=42+13*j
            P(a,x-7*j,40,x+12*j,27,x+9*j,38,x+14*j,41,x-5*j,46)
            P(f,x-5*j,39,x+9*j,31,x+7*j,38,x+11*j,40,x-5*j,44)
            if F!=5:O(x,39,3,6,I);B(x-2,36,2,3,W)
            else:L(I,x-4,38,x+4,41,w=2)
        Q(23,42,35,18,7,I);Q(24,44,33,12,6,f)
        O(36,47,17,7,c)
        O(29,46,2,2,a);O(41,46,2,2,a)
        Q(26,52,28,7,3,a);B(32,55,13,2,H);B(30,52,3,4,W);B(48,52,3,4,W)
        flame(43,23+WAVE,10,EMBER)
        ruby(42,30,5,3)
        if F==4:flame(14,53,9,EMBER)

def fishfin(x,y,w,h,dir,pal):
    a,b,c,e,f=pal
    xx=x+w;top=y-h+SWING*3;low=y+h-WAVE*3
    lined(a,x-1,y,xx,top,xx-4,y-3,xx+2,low,x,y+2)
    P(c,x+2,y,xx-3,top+6,xx-7,y-3,xx-1,low-7,x+3,y+1)
    L(e,x+6,y,xx-6,top+11,w=2)
    L(f,x+7,y+2,xx-4,low-9)
    if dir:
        L(f,xx-5,top+10,xx-9,y,xx-4,low-7,w=2)
def bubble(x,y,r,pal):
    halo(x,y,r,r,pal[2]);arc(x,y,r,r,pal[3],178,312,w=2)
    B(x-r//2,y-r//2,2,2,W);B(x,y+r-2,2,1,pal[3])
def water(i):
    if i==0:
        # Moon jellyfish. Four tendrils drift at different phases.
        p=('#3e3273','#6957c3','#8f8af1','#a2efff','#e0fff8')
        for j in [-2,-1,0,1,2]:
            x=45+j*9
            y=85-abs(j)*4
            n=(WAVE if j%2 else SWING)*4
            ends=(x,55,x-n,65,x+n,72,x+n+3,y)
            for col,w in [(I,7),(p[1],5),(p[3],3)]:
                L(col,*ends,w=w)
            bead(x+n+3,y,3,ROSE if j%2 else FAMS[1])
        bean(46,43,28,24,p);O(43,42,21,18,p[3])
        for j in range(-3,4):
            x=46+8*j
            O(x,55+abs(j),6,6,I);O(x,54+abs(j),6,6,p[1]);O(x,53+abs(j),5,5,p[3])
        O(45,48,20,10,p[3])
        face(43,43,12,4)
        crescent(45,27,8,LEMON)
        for x,y in [(26,36),(65,33),(66,46)]:
            glint(x,y+SWING,3,p[4])
    if i==1:
        p=('#8f3040','#cc4035','#f47521','#ffb845','#ffe892')
        a,b,c,e,f=p
        fishfin(59,54,22,20,True,p)
        lined(a,31,37,35,27,48,21,56,23,62,28+WAVE,60,38)
        P(e,33,36,38,28,49,23,56,25,58,34)
        lined(b,38,68,47,84,58,78-WAVE,60,69)
        bean(42,54,29,20,p)
        for x,y,w in [(34,36,10),(55,38,8),(68,46,4)]:
            for width,col in [(w+4,I),(w,WHITE[1]),(w-1,W)]:
                L(col,x,y+1,x-3,49,x-2,62,x+3,71-(y-36),w=width)
        O(26,55,11,13,c)
        O(23,53,6,8,I);O(23,53,5,7,W)
        if F!=5:
            O(21,53,4,6,I);B(19,48,3,3,W)
        else:L(I,18,52,24,55,29,52,w=2)
        B(25,61,7,2,H)
        L(I,13,60,19,62,21,60,w=2)
        lined(a,40,53,51,51+WAVE,60,59+SWING,57,66+SWING,46,64,41,60)
        L(e,43,54,50,54+WAVE,57,59+SWING,w=2)
        L(f,42,57,52,60+SWING)
        glint(45,39,3,W)
    if i==2:
        p=('#212246','#313470','#4d5bad','#9591ed','#bee7fb')
        a,b,c,e,f=p
        u=2*SWING
        fishfin(61,60,21,16,False,p)
        for col,w in [(I,6),(c,4),(S,1)]:
            L(col,53,44,46,23,39,17,27+u,17,20+u,25,w=w)
        for j in range(3):
            x=48+j*6;y=26+j*3
            P(a,x-5,42,x+3,y,x+11,44)
            P(S,x-1,39,x+3,y+4,x+5,43)
        bean(44,57,27,23,p)
        bean(20+u,29,8,9,LEMON)
        glint(19+u,28,5,W)
        for x,y in [(9,23),(30,14),(11,38)]:glint(x+u,y,2,Y)
        for x in (30,52):
            O(x,51,8,9,I);O(x,51,6,7,M)
            if F!=5:
                O(x-2,51,4,5,a);B(x-4,47,3,3,W)
            else:B(x-6,50,12,3,I)
        Q(20,61,40,14,6,a);Q(21,61,36,12,5,I)
        for j in range(5):
            x=25+j*6;h=4+int(j%2==0)*2
            P(W,x-2,61,x+2,61,x,61+h)
            P(W,x,71,x+4,71,x+2,68)
        L(S,26,75,49,75,57,71,w=2)
        lined(b,63,53,77,60+WAVE,73,68+WAVE,60,63)
        L(e,64,55,74,61+WAVE,w=2)
    if i==3:
        p=('#54245e','#a53785','#e152a1','#ff93bc','#fff0c8')
        a,b,c,e,f=p
        # Eight delicately coiled arms with pearl suckers.
        for j in [-1,1]:
            for m in range(4):
                dx=[34,32,20,8][m]
                x=47+j*dx;y=[36,57,74,81][m]+(WAVE if m%2 else SWING)*j
                for col,w in [(I,13),(a,11),(c,9),(e,5)]:
                    L(col,45+j*10,51,47+j*dx,72,x+j*3,y+4,x,y,x-j*5,y+2,w=w)
                spiral(x,y,7,p)
                for n in range(3):
                    O(x+5*j-n*j,y+n*3-3,1,1,f)
        bean(46,41,26,25,p)
        for x,y in [(24,38),(29,32),(56,27),(60,32),(66,38)]:
            O(x,y,3,3,b);O(x,y-1,2,2,e)
        O(43,47,20,15,e)
        eyes(43,44,12,5,angry=True,blush=False)
        O(42,56,9,8,a);O(42,55,8,7,f);O(42,55,5,5,b);O(42,55,3,3,I)
        Q(26,62,39,9,3,a);B(28,62,35,4,FAMS[1][3])
        for x in range(29,63,6):bead(x,65,3,WHITE)
        ruby(45,67,8,1)
        crown(46,25,13)
        for x,y in [(20,23),(68,20)]:five(x,y+WAVE,5,Y);glint(x-1,y+WAVE-1,2,W)
def sea(i):
    water(i)
    for x,y,r in [(15,34,4),(81,27,6),(76,16,3)]:
        if i==2 and x<20:continue
        bubble(x+SWING,y-WAVE*2,r,FAMS[1])
def wingplume(x,y,w,side):
    for n,pal in enumerate([FAMS[5],FAMS[3],FAMS[1],FAMS[2],LEMON,ROSE]):
        a,b,c,e,f=pal
        u=x+side*(w+n*2);v=y-2-n*6+SWING
        lined(a,x,y-n,u-side*7,v,u,v-3,u-side*1,v+4,u-side*5,v+8,x+side*1,y+6-n)
        P(e,x+side*3,y+3-n,u-side*2,v+1,u-side*5,v+6,x+side*2,y+5-n)
        L(f,x+side*2,y+3-n,u-side*3,v+2)
def skyport(i):
    if i==0:
        p=('#204289','#3570b9','#65b3f2','#9ceaff','#e0faff')
        a,b,c,e,f=p
        for j in (-1,1):
            leaf(47+j*16,72+j*SWING,15,FAMS[2],j)
            x=47+26*j
            L(FAMS[2][0],46,34,x,22+j*SWING,x,38,w=5)
            L(FAMS[2][3],46,34,x,22+j*SWING,x,38,w=2)
            bean(x,41,9,11,p);Q(x-11,45,23,6,3,a);B(x-10,46,20,3,e)
            capbell(x,53,4)
        for x in (36,55):foot(x,87,7,FAMS[2])
        bean(47,56,19,23,p)
        for j in [-2,-1,0,1,2]:
            x=47+10*j
            O(x,67+abs(j),7,7,a);O(x,65+abs(j),6,6,c);O(x-1,64+abs(j),4,5,e)
        face(45,54,10,4)
        leaf(43,30,10,FAMS[2],-1);leaf(55,29,12,FAMS[2])
        flower(45,33,7,LEMON)
        capbell(45,75,8)
        for x,y in [(15,17),(78,16),(71,60)]:
            glint(x,y+2*WAVE,3,Y)
    if i==1:bird(('#275080','#238a9e','#3cc4c5','#84f4da','#e9fff6'),2)
    if i==2:
        p=('#674871','#b592b8','#f5d7d0','#fff5d8','#fffff5')
        a,b,c,e,f=p
        for j in (-1,1):foot(45+j*13,85+SWING*j,9,p)
        for x,y,r in [(28,57,16),(64,53,18),(38,46,18),(56,44,14),(45,32,11)]:
            bean(x,y,r,r,p)
        Q(21,50,49,27,10,b);Q(22,49,47,25,10,c);Q(22,44,45,27,10,e)
        for x,y,r in [(21,63,10),(67,61,12),(33,69,10),(55,70,9)]:
            O(x,y,r,r,c);O(x,y-2,r-1,r-2,e)
        Q(31,31,26,21,8,e)
        for x,y in [(24,50),(66,47),(42,26),(50,34)]:B(x,y,6,3,f)
        face(44,57,12,4,True)
        L(FAMS[2][0],43,21,48,13,54,11,w=3)
        leaf(54+SWING,16,6,FAMS[2]);bead(40,22,8,ROSE)
        for x,y in [(18,31),(75,29),(80,70)]:five(x,y+WAVE,4,Y);glint(x-1,y-2+WAVE,2,W)
    if i==3:
        # A winged piebald pony with a pastel mane and gold-tipped socks.
        p=('#6c5896','#9394d8','#dedbfe','#fff6ef','#ffffff')
        a,b,c,e,f=p
        for n,col in enumerate([ROSE[3],Y,M,S,V]):
            y=55+n*4
            L(a,66,y-2,80,y+2,85+WAVE,y+13,79+SWING,y+17,w=6)
            L(col,66,y-2,80,y+2,85+WAVE,y+13,79+SWING,y+17,w=4)
        wingplume(47,44,30,1)
        for x,dy in [(29,1),(42,-3),(57,-2),(69,1)]:
            Q(x-5,68,11,21,3,I);B(x-3,69,7,16,c);B(x-3,69,4,14,e)
            Q(x-6,83+dy,12,7,2,I);B(x-4,83+dy,9,4,BRONZE[2]);B(x-4,83+dy,8,2,Y)
        bean(52,63,24,15,p)
        Q(30,43,20,26,8,c);B(33,46,7,22,e)
        for x,y in [(38,22),(46,28),(53,35),(52,44),(54,50),(54,56)]:
            bean(x+SWING,y,8,9,[ROSE,FAMS[5],FAMS[3]][(y//6)%3])
        ears(30,29,11,17,a,e,ROSE[3])
        bean(32,39,18,20,p)
        O(29,44,15,12,e)
        eyes(29,38,9,4)
        bean(26,51,15,9,('#ab5989','#de8d9d','#ffc9b6','#ffe5cd',W))
        for x in (19,31):O(x,49,2,2,BRONZE[0])
        smile(24,52,4)
        for x,y in [(31,24),(26,23),(20,28)]:
            bean(x+SWING,y,7,6,ROSE)
        horn(25,28,5,22,BRONZE,-1)
        for j in range(3):B(21+j,16+4*j,4,1,W)
        Q(29,58,21,6,3,FAMS[5][0]);B(31,59,18,2,FAMS[5][3])
        capbell(37,64,6)
        highwing(51,56,33,31,1,p)
        five(63,60,7,Y);glint(62,57,3,W)
        for x,y in [(10,25),(68,10),(84,33),(18,68)]:glint(x,y+SWING,3,Y)

def windingkey(x,y,v):
    a,b,c,e,f=BRONZE
    L(I,x-8,y+21,x+2,y-4,w=8);L(c,x-8,y+21,x+2,y-4,w=6);L(e,x-9,y+20,x+1,y-4,w=2)
    for j in [-1,1]:
        xx=x+6*j;yy=y+j*(3+v)
        O(xx,yy,8,8,I);O(xx,yy,7,7,c);O(xx,yy-1,6,5,e)
        O(xx,yy,4,4,I);O(xx,yy,3,3,'#4d3044');B(xx-4,yy-6,5,1,W)
    bead(x,y,4,BRONZE)
def city(i):
    p=BRONZE
    a,b,c,e,f=p
    oxide=('#2c2241','#333959','#507182','#7fb8c4','#b6f5df')
    if i==0:
        windingkey(67,35,SWING*2)
        for x in [32,59]:
            disc(x,81,9,p)
            O(x,79,4,4,I);B(x-2,77,4,4,WHITE[1])
        lined(a,56,56,81,45+WAVE,77,61,66,69)
        P(e,58,56,78,49+WAVE,75,59,66,67)
        bean(48,62,26,16,p);O(45,66,20,9,e)
        Q(20,70,55,7,2,a);B(21,71,53,3,c)
        for x in [24,35,57,69]:bead(x,73,2,WHITE)
        bean(34,44,20,19,LEMON)
        O(32,48,16,13,LEMON[3])
        for x in (25,41):
            O(x,43,6,7,a);O(x,43,5,6,W)
            if F!=5:O(x-2,43,3,4,I);B(x-3,40,2,2,W)
            else:B(x-4,43,8,2,I)
        Q(12,48,29,11,4,I);Q(13,49,27,9,3,EMBER[2]);B(15,50,22,3,e);B(15,54,24,1,a)
        Q(18,25,31,9,4,a);Q(19,26,29,6,3,oxide[2]);B(21,27,25,2,oxide[4])
        gear(35,24,8,p,8,SWING*.25)
        O(59,60,13,12,a);gear(59,60,11,p,8,SWING*.15);bead(59,60,5,FAMS[1])
    if i==1:bee(True)
    if i==2:crab(True)
    if i==3:
        # A mobile grandfather clock with a matching pair of copper feet.
        for j in [-1,1]:
            x=47+16*j
            Q(x-8,69,18,18,3,I);B(x-6,72,14,12,oxide[2])
            for y in [75,79]:B(x-6,y,14,2,oxide[0])
            Q(x-10,82,22,10,3,I);Q(x-9,83,20,7,2,c);B(x-7,84,16,2,e)
            gear(47+24*j,30+WAVE*j,11,p,8,-SWING*.22)
            Q(22,43,51,34,6,I);Q(24,45,47,30,4,oxide[2])
            B(27,52,40,21,oxide[0]);B(31,53,32,19,oxide[1])
            gear(47+j*32,48,10,p,7,SWING*.14)
            xx=47+j*33;y=64+j*WAVE*2
            Q(xx-8,y-10,16,23,4,I);Q(xx-7,y-10,14,22,3,oxide[2])
            for yy in [y-8,y-4,y]:
                B(xx-7,yy,14,2,oxide[0]);B(xx-5,yy,10,1,oxide[3])
            gear(xx,y+5,9,p,8,.12*WAVE);bead(xx,y+5,4,FAMS[1])
        x=47+SWING*5
        L(I,47,53,x,70,w=6);L(e,47,54,x,70,w=4)
        disc(x,70,7,p);bead(x,68,3,FAMS[1])
        arc(47,20,12,11,c,180,360,w=4);arc(47,20,12,11,Y,186,320)
        gear(46,35,22,p,12,.06*WAVE)
        disc(46,37,21,p)
        O(46,35,16,16,oxide[0]);O(46,35,15,15,oxide[1])
        for n in range(12):
            t=n*pi/6
            x=46+round(13*sin(t));y=35-round(13*cos(t))
            B(x-1,y-1,2 if n%3 else 3,2 if n%3 else 3,e)
        L(Y,46,35,40,28,w=2);L(W,46,35,53+SWING,26,w=2)
        bead(46,35,3,p)
        eyes(45,41,7,3,S,W,blush=False)
        for xx in (21,70):bead(xx,24,4,FAMS[1])
        crown(46,17,8)
        glint(30,30,3,W);glint(77,56,2,W)

COSMOS=('#252454','#393982','#6254d3','#9898ff','#f0eeff')
def orbit(x,y,rx,ry,slope,front):
    def point(t):
        xx=round(rx*cos(t));yy=round(ry*sin(t)+xx*slope)
        return x+xx,y+yy
    seq=[point((j+(0 if front else 36))*pi/36) for j in range(37)]
    coords=[k for p in seq for k in p]
    for col,w in [(I,7),(BRONZE[2],5),(Y,3),(W,1)]:L(col,*coords,w=w)
    if front:
        u,v=seq[26+SWING];glint(u,v,3,W)
    else:
        u,v=seq[27+SWING];bead(u,v,4,ROSE)
def constellation(points):
    L('#b5bbff',*[v for point in points for v in point])
    for n,(x,y) in enumerate(points):
        if n%2==0:glint(x,y,2 if n!=2 else 3,W)
        else:O(x,y,1,1,Y)
def ringworld(i):
    p=COSMOS;a,b,c,e,f=p
    if i==0:
        orbit(47,58,37,12,-.25,False)
        bean(47,51,24,24,p)
        O(42,46,18,16,e)
        for j in [-2,-1,0,1]:
            arc(47,48+4*j,23-abs(j)*3,18,'#b7baff',35,143,2)
        face(43,49,11,4,True)
        orbit(47,58,37,12,-.25,True)
        five(43,33,7,Y);glint(42,30,3,W)
        for x,y,k in [(69,20,5),(16,32,4),(71,75,6)]:
            five(x,y+WAVE,k,Y);glint(x-1,y-2+WAVE,2,W)
    if i==1:
        # A little calico koi, its fins scatter stardust.
        for n,col in enumerate([V,S,Y,ROSE[3]]):
            u=81+n*2;v=22+6*n+SWING
            L(a,41,57,67,51+3*n,u,v,w=5)
            L(col,41,57,67,51+3*n,u,v,w=3)
            glint(u,v,3,W)
        fishfin(51,55,26,20,True,p)
        lined(a,24,48,30,32,53,21-WAVE,50,37,62,46)
        P(e,26,46,33,34,49,25-WAVE,46,37,54,43)
        lined(a,37,68,46,84+SWING,61,76,55,64)
        P(e,39,68,47,80+SWING,57,76,53,67)
        bean(39,55,26,18,WHITE)
        for x,y,r in [(30,42,7),(49,47,7),(55,57,6),(36,63,8),(47,65,4)]:
            O(x,y,r,r,ROSE[2]);O(x-2,y-2,r-3,r-3,ROSE[3])
        O(25,54,8,8,a);O(25,54,6,6,e)
        if F!=5:O(24,53,4,5,I);B(21,50,3,3,W)
        else:L(I,19,54,25,57,30,54,w=2)
        L(a,13,59,16,61,20,58,w=2)
        for j in [-1,1]:
            L(a,16,60,12,64,10+WAVE,68+j*5,16,72+j*6,w=3)
            L(Y,16,60,12,64,10+WAVE,68+j*5,16,72+j*6)
        lined(a,39,56,57,56+WAVE,53,66+WAVE,44,64)
        L(S,42,57,54,58+WAVE,51,63+WAVE,w=2)
        five(47,46,7,Y);glint(45,43,2,W)
    if i==2:hare(True)
    if i==3:
        # The last boss carries a pocket sky and a small golden observatory.
        orbit(47,58,39,21,-.33,False)
        for col,w in [(I,14),(b,12),(c,10),(e,6)]:
            L(col,54,57,71,48,78,29+WAVE,w=w)
        for j in [-1,1]:
            x=75+j*14;y=12+j*SWING
            lined(a,76,37,x-j*11,25,x,y,x-j*1,28,77,38)
            P(e,76,34,x-j*10,25,x-j*2,y+4,x-j*3,27)
            L(S,76,34,x-j*4,26,x-j*2,y+5)
        bean(42,53,32,26,p)
        O(39,62,27,16,'#9adcf8');O(36,63,23,14,'#c2eeff')
        O(43,49,30,16,c);O(34,43,20,10,e)
        for yy in (64,68,72):
            arc(38,yy-9,23,12,'#7dadd9',20,148,2)
        O(27,53,8,8,b);O(27,52,7,7,W)
        if F!=5:
            O(25,52,5,6,I);B(22,48,3,3,W);B(26,55,2,1,S)
        else:L(I,21,50,27,54,32,50,w=2)
        B(30,59,8,2,H)
        L(a,11,59,15,61,21,61,24,59,w=2)
        constellation([(40,38),(51,35),(59,40),(65,38),(68,44)])
        orbit(47,58,39,21,-.33,True)
        lined(a,47,56,58,55,74,63+WAVE,79,77+WAVE,62,72,50,66)
        P(c,49,58,59,57,72,64+WAVE,76,74+WAVE,62,70)
        L(e,49,58,59,58,72,64+WAVE,w=2)
        five(62,64,6,Y);glint(61,61,2,W)
        crown(39,31,12)
        ruby(39,28,5,5)
        for x,y in [(15,32),(60,16),(26,13),(13,73),(83,62)]:
            five(x,y+2*SWING,4,Y);glint(x-1,y-1+2*SWING,2,W)

def render_all():
    dest.mkdir(exist_ok=True)
    tile('qhero',6,36,48,coat)
    tile('qwear',6,6,48,wear)
    tile('qitem',6,6,32,item)
    tile('qbadge',6,6,32,badge)
    tile('qbadgecards',6,6,112,card,64)
    tile('qfx',6,34,64,effect)
    tile('qmob',6,48,96,monster)

def heart(x,y,r,pal):
    a,b,c,e,f=pal
    for n,col in enumerate([I,b,c,e]):
        s=r-n;h=s//2
        O(x-h,y-h//2,h+1,h+1,col);O(x+h,y-h//2,h+1,h+1,col)
        P(col,x-s,y,x+s,y,x,y+s)
    B(x-r//2-2,y-r//3,3,2,W)
def fort(x,y,r,pal,roof):
    # Small foundation, doorway, towers and flag.
    a,b,c,e,f=pal
    Q(x-r,y-r,r*2,r,1,a);B(x-r+2,y-r+2,r*2-4,r-3,c)
    for j in (-1,1,0):
        u=x+j*r;v=y-r*2+abs(j)*r//2
        s=r//2+int(j==0)
        Q(u-s,v,2*s+1,y-v+1,1,I)
        B(u-s+1,v+1,2*s-1,y-v-1,c);B(u-s+1,v+1,s,y-v-1,e)
        P(a,u-s-3,v+2,u,v-r,u+s+3,v+2)
        P(roof[2],u-s-1,v,u,v-r+2,u+s+1,v)
        L(roof[4],u-s+1,v-2,u,v-r+4,w=2)
        Q(u-2,v+5,5,6,2,a);B(u-1,v+6,2,4,Y)
    B(x,y-r*3-6,2,10,I)
    P(roof[2],x+2,y-r*3-7,x+13,y-r*3-4,x+2,y-r*3)
    Q(x-4,y-9,9,10,3,a);B(x-2,y-5,5,5,b)
    B(x-r-r//2,y,3*r+1,2,a)
def ribbonwing(x,y,w,side,pal):
    a,b,c,e,f=pal
    for n in range(4,-1,-1):
        u=x+side*(w-n*4);v=y-26+n*9
        lined(b,x,y,u,v,u-side*3,v+10,u-side*7,v+13,x+side*2,y+10)
        P(e,x+side*2,y+1,u-side*3,v+4,u-side*5,v+9,u-side*9,v+10,x+side*2,y+7)
        L(f,x+side*2,y+4,u-side*5,v+6)
def firecard(i):
    pal=FAMS[0];a,b,c,e,f=pal
    if i==0:
        # Sunset claw. Diagonal slashes rip through a disk of sunlight.
        for j in range(14):
            t=j*tau/14
            x=56+round(29*cos(t));y=31+round(27*sin(t))
            P(Y,x-3,y+2,56,32,x+3,y-2)
        O(56,32,25,25,e);O(56,32,23,23,Y);O(55,31,19,19,f)
        for y,w in [(34,44),(39,42),(44,36),(49,29)]:B(56-w//2,y,w,3,c)
        for j in range(3):
            x=40+j*13
            lined(b,x-15,51,x+3,22,x+22,12,x+8,28)
            L(W,x-13,48,x+5,24,x+19,14,w=2)
        paw(71,44,7,I);paw(71,43,6,f);glint(71,48,3,W)
    if i==1:
        # A tiny living flame emerging from a magic circle.
        for r in (20,26,31):
            arc(56,48,r,max(4,r//4),Y,w=2)
        flame(56,32,16);O(56,36,11,10,e)
        for x in (51,61):
            O(x,35,2,4,I);B(x-1,32,2,2,W)
        O(56,40,2,2,b)
        for x,y in [(33,28),(80,27)]:
            flame(x,y,7);glint(x,y+1,3,W)
        glint(49,19,3,W);glint(72,44,4,W)
    if i==2:
        for x in range(29,87,11):
            flame(x,31,10 if x%2 else 14)
        lined(a,31,17,55,12,80,17,76,40,56,58,36,41)
        P(e,33,18,55,14,78,18,74,39,56,56,38,40)
        P(b,36,20,55,17,75,20,72,37,56,52,40,38)
        P(a,39,21,55,18,56,51,41,37)
        L(f,34,18,55,14,77,18,w=2)
        flame(56,36,11)
        for x in (39,72):
            glint(x,19,3,W);bead(x+(2 if x<50 else -2),36,3,BRONZE)
    if i==3:
        # Heat-powered little boiler.
        for x in (41,70):
            Q(x-4,12,10,14,2,I);B(x-3,13,8,12,SOOT[1]);B(x-2,14,2,10,SOOT[3])
            Q(x-6,8,14,6,2,a);B(x-5,9,12,2,e)
            O(x+3,6,3,3,W)
            Q(x-6,45,13,12,2,I);B(x-4,48,9,7,BRONZE[2])
        gear(76,38,12,BRONZE,9,.25)
        Q(30,21,48,33,8,SOOT[0]);Q(32,21,44,30,6,SOOT[2]);B(34,24,40,4,G)
        Q(36,30,33,21,4,I);Q(37,31,31,18,3,BRONZE[2]);Q(39,32,27,15,3,a)
        for x in (45,60,53):flame(x,41,6 if x!=53 else 8)
        B(39,47,26,2,Y);disc(54,22,10,BRONZE)
        O(54,20,6,6,W);L(a,54,20,58,16,w=2);O(54,20,2,2,I)
        for x,y in [(35,29),(72,29),(35,48),(71,48)]:bead(x,y,2,BRONZE)
    if i==4:
        for j in range(14):
            t=tau*j/14
            x=56+round(42*cos(t));y=32+round(26*sin(t))
            v=56+round(18*cos(t));u=32+round(13*sin(t))
            L(b,v,u,x,y,w=4);L(f,v,u,x,y,w=2)
            if j%2:five(x,y,5,Y);glint(x-1,y-2,2,W)
        ngon(56,32,20,8,e,pi/8);ngon(56,32,17,8,a,pi/8)
        P(c,40,20,54,26,64,14,63,25,77,28,64,34,67,49,55,41,39,47,45,35)
        five(56,32,15,Y);five(56,32,10,W);glint(54,29,3,W)
    if i==5:
        # A single phoenix feather against several glowing plumes.
        ribbonwing(52,34,39,-1,pal);ribbonwing(60,34,39,1,pal)
        lined(a,35,52,39,33,47,22,62,11,84,6,76,24,69,28,73,30,57,41,47,42)
        P(c,37,49,42,32,49,23,64,12,81,8,74,23,65,28,69,30,56,39)
        P(e,40,45,52,23,67,13,80,8,61,25,58,30,47,36)
        P(f,46,41,82,7,66,27,59,27,62,30)
        L(Y,28,59,46,43,77,13,w=3);L(W,28,58,45,42,76,13)
        ruby(61,23,8,0);glint(59,20,3,W)

def watercard(i):
    pal=FAMS[1];a,b,c,e,f=pal
    if i==0:
        # Sweeping wave, foam and a cat-paw splash.
        lined(a,17,54,34,46,39,30,48,18,62,10,81,13,93,24,81,22,87,32,73,27,74,38,60,29,51,32,46,41,59,54)
        P(c,21,53,36,46,41,30,50,19,63,12,81,15,88,22,75,19,82,29,68,25,70,33,61,26,50,29,43,41,54,53)
        L(e,26,51,42,38,46,25,59,17,75,17,w=3)
        for x,y,r in [(48,20,5),(55,15,6),(65,12,7),(76,15,6),(82,20,5)]:
            O(x,y,r,r,f);O(x,y+2,r-2,r-2,e)
        paw(74,39,8,I);paw(74,37,7,f)
        for x,y in [(32,23),(82,7),(38,12)]:tear(x,y,3,pal)
    if i==1:
        for x,y,r in [(31,23,8),(79,36,8),(52,31,16)]:
            tear(x,y,r,pal);glint(x-r//2,y-r//2,3,W)
        for x,y in [(72,15),(91,23)]:
            B(x,y,3,9,W);B(x+1,y,6,3,W);O(x-2,y+9,3,2,f)
        for r in [22,33]:arc(52,49,r,r//5,e,0,180,w=2)
        B(49,25,6,15,f);B(44,30,16,5,f)
    if i==2:
        O(56,31,28,28,a);O(56,31,26,26,b)
        arc(56,31,26,26,e,145,282,w=3)
        arc(56,31,23,23,W,163,244,w=2)
        fort(56,51,12,WHITE,FAMS[1])
        for x,y,r in [(32,25,5),(71,45,6),(81,29,8),(36,52,6)]:
            bubble(x,y,r,pal)
    if i==3:
        # A jewel of dew on a broad leaf.
        for side in [-1,1]:
            leaf(55+21*side,39,20,FAMS[2],side)
            leaf(55+11*side,44,14,FAMS[2],side)
        tear(55,29,13,pal);glint(49,22,4,W)
        heart(56,30,7,ROSE)
        for x,y in [(27,27),(79,30),(66,50)]:bead(x,y,4,pal)
    if i==4:
        for x,y,r in [(34,28,11),(62,22,15),(78,41,13),(48,46,16)]:
            facets(x,y,r,r//2,WHITE)
            leaf(x+2,y-5,r-3,FAMS[2])
        curve=(57,8,40,17,45,25,62,32,68,43,55,50,33,57)
        for col,w in [(a,12),(f,10),(c,7),(S,3)]:L(col,*curve,w=w)
        for x,y in [(46,23),(62,35),(55,50)]:glint(x,y,4,W)
        for x,y in [(32,35),(73,15)]:flower(x,y,6,ROSE)
    if i==5:
        for j in [-1,1]:
            for n in [0,1,2]:
                x=56+j*(32-n*6);y=41+n*6
                arc(x,y,13,14,a,150,380,w=9)
                arc(x,y,13,14,e,150,380,w=6)
                arc(x,y-2,13,13,W,150,366,w=2)
                bead(x,y,4,pal)
        disc(56,26,21,pal);O(56,24,15,15,a)
        crescent(55,23,13,LEMON)
        five(58,22,7,Y);glint(56,21,3,W)
        tear(55,46,8,pal)

def woodcard(i):
    pal=FAMS[2];a,b,c,e,f=pal
    bark=('#4a2534','#743b2d','#ae5b34','#e68c42','#ffdc8c')
    if i==0:
        paths=[(16,54,22,30,46,23,73,37,89,27,84,17,68,13),
               (32,56,50,43,43,23,57,12,81,16,96,31)]
        for line in paths:
            for col,w in [(I,9),(a,7),(c,5),(e,2)]:L(col,*line,w=w)
        for x,y,j in [(25,22,-1),(45,16,1),(67,12,-1),(83,35,1),(40,47,1)]:
            leaf(x,y,9,pal,j)
        for x,y in [(55,33),(76,37),(25,43)]:tear(x,y,6,FAMS[5]);glint(x-2,y-4,2,W)
        paw(54,34,10,I);paw(54,33,8,M)
    if i==1:
        lined(bark[0],37,53,48,45,50,27,32,19,48,21,55,27,66,21,80,20,62,32,63,46,75,53)
        P(bark[2],42,51,50,45,52,26,55,30,64,25,59,33,61,47,68,51)
        L(bark[4],51,47,56,40,56,32,w=2)
        for x,y,r in [(38,25,13),(76,25,12),(49,21,16),(65,20,15),(55,15,13)]:bean(x,y,r,r*3//4,pal)
        for x,y in [(26,34),(45,20),(71,21),(62,10),(82,28)]:flower(x,y,7,ROSE)
        for n in range(12):
            x=56+round(35*cos(n*.53));y=36+round(20*sin(n*.53))
            glint(x,y,n%3+2,Y);D(x,y,W)
        five(55,31,6,Y);glint(54,30,3,W)
    if i==2:
        for j in [-1,1]:
            leaf(56+j*24,20,16,pal,j)
            leaf(56+j*26,39,12,pal,j)
        bean(56,34,25,24,bark)
        O(56,31,22,21,bark[4])
        for r in (20,16,11,7):
            O(56,31,r,r-1,bark[1]);O(56,31,r-2,r-3,bark[3 if r==16 else 4])
        L(bark[1],71,18,66,27,61,29,w=2);L(bark[1],36,38,45,37,48,33,w=2)
        paw(56,32,6,bark[0]);paw(56,31,5,bark[1])
        flower(76,46,6,ROSE)
    if i==3:
        for x,y,r,side in [(34,23,11,-1),(75,25,14,1),(48,39,17,-1)]:
            bean(x,y,r,r-2,bark)
            coords=(x+side*r//2,y-r+2,x-side*3,y-3,x+side*4,y+5,x-side*r//2,y+r-2)
            L(bark[0],*coords,w=3);L(bark[3],*coords)
            B(x-r//2,y-r//2,4,2,bark[4]);glint(x-r//2-1,y-r//2,2,W)
        leaf(49,15,9,pal);leaf(67,47,13,pal)
        heart(58,26,9,ROSE)
    if i==4:
        for n in range(6):
            t=n*tau/6
            x=56+round(25*cos(t));y=33+round(21*sin(t))
            L(a,56,35,x,y,w=3);L(e,56,34,x,y)
            bead(x,y,6,pal if n%2 else FAMS[5])
        bean(56,39,14,15,bark);O(56,38,11,10,bark[1])
        L(e,56,38,56,25,51,20,w=3)
        leaf(66,17,13,pal);leaf(47,20,10,pal,-1)
        tear(56,42,7,FAMS[5]);glint(55,39,3,W)
    if i==5:
        for r in [13,24,36,47]:
            arc(56,42,r,r//3,Y,w=2);arc(56,40,r,r//3,W,35,155)
        facets(55,43,28,11,bark)
        Q(28,32,55,13,5,a);Q(28,31,54,10,5,c)
        B(33,32,42,3,e)
        for x,y,r in [(42,36,15),(68,35,18),(54,34,29)]:
            q.crystal(x,y,r,I,a,e,W)
        for x,y in [(34,29),(70,27),(61,36)]:flower(x,y,5,ROSE)
        for x,y in [(27,13),(86,15)]:leaf(x,y,9,pal,1 if x>50 else -1)

def icecard(i):
    p=FAMS[3];a,b,c,e,f=p
    if i==0:
        for x,y,r in [(30,22,23),(70,7,32),(48,13,29)]:
            P(a,x-r,54,x,y,x+r,54)
            P(b,x-r+4,52,x,y+2,x+r-4,52)
            P(c,x-r+5,52,x,y+3,x-3,38,x+3,52)
            P(f,x-r//2,y+(54-y)//2,x,y+2,x+r//2,y+(54-y)//2,x+r//6,y+16,x,y+23,x-4,y+15)
        for x,y,r in [(40,48,10),(50,44,12),(65,46,13),(66,31,8),(79,43,9),(88,53,6)]:
            bean(x,y,r,r-1,WHITE)
        snow(56,37,12,a);snow(56,36,10,c);glint(54,34,4,W)
    if i==1:
        for n in range(13):
            t=n*.71;r=7+n*1.65
            x=56+round(r*cos(t));y=32+round(r*.76*sin(t))
            if n:
                L(a,x0,y0,x,y,w=5);L(S,x0,y0,x,y,w=3)
            ruby(x,y,3+n//4,1);x0,y0=x,y
        O(56,31,15,15,a);snow(56,31,14,e);snow(56,31,12,W)
        for x,y in [(33,13),(80,43),(41,47)]:glint(x,y,4,W)
    if i==2:
        # A cool pillow and a sleepy cat curled up behind it.
        for j in [-1,1]:
            P(I,56+13*j,16,56+j*24,6,56+j*23,25)
            P(W,56+15*j,16,56+j*22,10,56+j*21,25)
            P(H,56+18*j,16,56+j*21,13,56+j*20,22)
        bean(55,24,22,15,WHITE)
        for x in (45,64):L(I,x-4,21,x,23,x+4,21,w=2)
        O(55,25,3,2,ROSE[1])
        lined(a,23,29,35,32,77,32,88,29,85,43,89,55,72,52,40,52,24,55,27,44)
        P(c,26,32,37,34,77,34,86,32,82,42,86,53,72,50,40,50,27,53,30,43)
        Q(32,34,48,15,6,e);B(35,35,32,2,f)
        for x in (35,74):bean(x,31,6,5,WHITE)
        snow(55,42,9,b);snow(55,41,8,f)
        for x,y in [(20,16),(83,11)]:snow(x,y,6,W)
    if i==3:
        red=ROSE
        for j in [-1,1]:
            x=56+j*16
            pts=(56,29,x+2*j,33,x+12*j,53,x+j,56,56,36)
            lined(red[0],*pts)
            L(red[2],56,32,x,38,x+j*7,52,w=8)
            for n in range(4):
                L(red[3],x+2*(n+1)*j,54,x+(n*2+4)*j,59,w=2)
            L(Y,x+1*j,47,x+9*j,43,w=2)
        Q(29,12,53,22,10,red[0]);Q(31,14,49,19,8,red[2]);Q(38,14,36,12,6,red[1])
        B(44,15,25,3,red[3])
        Q(30,23,52,14,6,red[0]);Q(31,24,50,10,5,red[2]);B(36,27,39,3,H)
        heart(56,30,10,LEMON)
        for x,y in [(23,37),(91,24)]:snow(x,y,7,W)
    if i==4:
        for j in [-1,1]:
            for n in range(2):
                x=56+j*(28+12*n)
                for t in range(3):
                    y=25+t*10+n*9
                    P(a,x-12,y+9,x,y-14,x+12,y+9)
                    P(c,x-10,y+7,x,y-11,x+10,y+7)
                    P(f,x-8,y+4,x,y-11,x+7,y+4,x,y)
        fort(56,53,14,WHITE,FAMS[3])
        for x in [31,55,82]:snow(x,23 if x!=55 else 15,6,W)
    if i==5:
        for n,col in enumerate([V,S,M,W]):
            y=11+n*4
            L(a,16,y+9,39,y-1,65,y+3,94,y-7,w=5)
            L(col,16,y+9,39,y-1,65,y+3,94,y-7,w=3)
        for x,y in [(35,32),(87,27),(56,15)]:glint(x,y,4,W)
        P(f,11,53,29,36,53,32,83,34,100,55)
        P(c,39,59,53,48,44,40,52,33,59,33,52,40,72,49,77,59)
        L(e,44,59,58,47,47,40,54,35,w=2)
        for x,y in [(26,48),(77,44),(84,48)]:q.crystal(x,y,16,I,b,e,W)
        for x,y in [(66,43),(41,49)]:snow(x,y,6,b)

def stormcard(i):
    p=FAMS[4];a,b,c,e,f=p
    if i==0:
        blue=('#1c2051','#1546a8','#2a8df5','#70eaff','#ffffff')
        for j in [-1,1]:
            x=56+j*27
            wing=(x,13,x-j*8,18,x,27,x-10*j,31,x+2*j,47)
            L(I,*wing,w=6);L(S,*wing,w=4);L(W,*wing,w=2)
        bolt(56,31,25,blue)
        for x,y in [(46,20),(65,30),(46,47)]:glint(x,y,4,W)
    if i==1:
        for r in (14,24,34):
            arc(56,32,r,int(r*.72),a,w=5);arc(56,32,r,int(r*.72),Y,w=3)
        for j in range(6):
            t=j*pi/3
            x=56+round(34*cos(t));y=32+round(24*sin(t))
            bead(x,y,5,FAMS[1]);glint(x-2,y-2,2,W)
            L(a,x,y,56+round(21*cos(t)),32+round(15*sin(t)),w=2)
        disc(56,33,18,BRONZE);O(56,31,13,13,a)
        bolt(56,31,12)
    if i==2:
        pts=(30,14,56,7,82,14,75,43,56,58,37,43)
        lined(a,*pts)
        P(Y,33,16,56,10,79,16,73,42,56,55,39,42)
        P(b,36,17,56,12,76,17,70,41,56,51,42,41)
        P(a,56,12,76,17,70,41,56,51)
        bolt(56,30,15)
        for j in [-1,1]:
            L(W,56+23*j,20,56+26*j,27,56+20*j,33,56+22*j,38,56+16*j,44,w=2)
            glint(56+21*j,16,3,W)
    if i==3:
        # Twin drums and thick thunderclouds.
        for x,y,r in [(27,30,10),(36,22,12),(72,19,13),(84,27,8)]:
            bean(x,y,r,r-2,SOOT)
        for x,y in [(68,35),(42,33)]:
            disc(x,y,19,EMBER);O(x,y-2,15,15,LEMON[3])
            for j in range(12):
                t=j*pi/6
                O(x+round(15*cos(t)),y-2+round(15*sin(t)),1,1,a)
            O(x,y-2,12,12,b);bolt(x,y-2,10)
        for x in (18,93):glint(x,32,4,W)
        for r in (14,22):arc(55,47,r,r//2,Y,20,149,w=2)
    if i==4:
        for n in range(9):
            x=35+6*n;y=39+n%3*6
            L(a,x,y-14,x-6,y+5,w=4);L(S,x,y-14,x-6,y+5,w=2)
        for n in range(3):
            y=18+9*n
            L(a,17,y,58+n*5,y,w=6)
            L(W,17,y,58+n*5,y,w=3)
            arc(59+n*5,y-6,6,6,a,185,450,w=6)
            arc(59+n*5,y-6,6,6,W,185,450,w=3)
        for x,y in [(22,32),(44,47),(75,39)]:
            tear(x,y,6,FAMS[1]);glint(x-3,y-3,2,W)
        bolt(60,34,15)
    if i==5:
        for j in [-1,1]:
            ribbonwing(56+j*7,33,33,j,p)
            x=56+j*23
            bolt(x,24,10)
        gear(56,31,24,BRONZE,10,pi/5)
        O(56,31,19,19,I);O(56,31,16,16,a)
        bolt(56,30,16)
        for x,y in [(36,13),(74,46),(67,11),(28,44)]:glint(x,y,3,W)

def starcard(i):
    p=FAMS[5];a,b,c,e,f=p
    if i==0:
        for j in range(6):
            t=j*pi/3
            x=56+round(38*cos(t));y=31+round(18*sin(t))
            L(a,56,31,x,y,w=4);L(V,56,31,x,y,w=2);five(x,y,5,Y)
        bean(56,34,18,23,COSMOS)
        constellation([(42,23),(50,30),(61,24),(68,30),(66,46)])
        paw(56,34,9,a);paw(56,32,8,Y)
        glint(49,25,3,W);glint(59,40,3,W)
        arc(55,47,33,6,e,0,180,w=2)
    if i==1:
        for x,y,r in [(29,43,10),(61,44,13),(85,31,8)]:
            for j,col in enumerate([V,Y,f]):
                u=x-17+j*4;v=y-32
                L(a,u,v,x+j,y,w=6);L(col,u,v,x+j,y,w=3)
            five(x,y,r+2,a);five(x,y,r,Y);five(x,y,r-4,f)
            glint(x-3,y-3,3,W)
    if i==2:
        for j in [-1,1]:ribbonwing(56+4*j,34,40,j,FAMS[3])
        five(56,32,29,a);five(56,32,26,Y);five(56,32,22,e)
        O(56,32,13,13,a)
        lined(BRONZE[2],46,25,56,21,66,25,64,37,56,44,48,37)
        L(Y,47,25,56,22,65,25,w=2)
        five(56,32,7,f);glint(53,30,3,W)
    if i==3:
        points=[(19,45),(26,26),(45,19),(60,35),(81,26),(92,46)]
        for j,(x,y) in enumerate(points):
            if j:
                L(a,u,v,x,y,w=4);L(W,u,v,x,y,w=2)
            u=x;v=y
        for j,(x,y) in enumerate(points):
            r=[6,10,9,18,11,6][j]
            five(x,y,r+1,a);five(x,y,r,Y);five(x,y,r-3,f);glint(x-2,y-3,2,W)
        arc(60,33,29,19,e,12,177,w=2)
    if i==4:
        for r in [12,17,22,27,32]:
            yy=round(r*.8)
            arc(56,32,r,yy,a,120,280,w=6);arc(56,32,r,yy,a,-60,100,w=6)
            arc(56,32,r,yy,e,120,280,w=3);arc(56,32,r,yy,S,-60,100,w=3)
        P(Y,53,2,68,7,55,15);P(Y,60,62,44,55,58,48)
        O(56,32,14,14,I)
        crescent(54,30,11,LEMON);five(58,31,6,W)
        glint(46,21,3,W);glint(67,39,3,W)
    if i==5:
        # Star whale, the guardian of the last district.
        arc(56,35,34,22,e,179,350,w=3)
        lined(COSMOS[1],55,41,76,29,71,11,82,22,98,11,92,29,78,35,69,48)
        L(S,57,39,76,32,86,28,95,15,w=2)
        bean(49,36,26,17,COSMOS)
        O(47,43,20,9,S);O(48,40,20,7,COSMOS[2])
        O(37,36,5,5,I);B(34,32,3,3,W)
        lined(COSMOS[1],52,39,65,43,73,53,59,48)
        five(56,29,8,Y);glint(55,27,3,W)
        crown(41,23,10)
        for x,y in [(17,27),(76,46),(61,13)]:five(x,y,5,Y);glint(x-1,y-2,2,W)

def sigil(x,y,r,pal):
    for j in range(6):
        ang=j*pi/3
        xx=x+round(r*cos(ang));yy=y+round(r*.6*sin(ang))
        glint(xx,yy,2,pal[4])
    arc(x,y,r,max(3,round(.6*r)),pal[3],w=2)
    arc(x,y,r-1,max(2,round(.6*r)-1),W,35,141)

def discharge(x,y,r,pal,arc0=0):
    for j in range(6):
        ang=j*pi/3+arc0
        x0=x+round(r*.65*cos(ang));y0=y+round(r*.65*sin(ang))
        x1=x+round(r*cos(ang));y1=y+round(r*sin(ang))
        L(pal[3],x0,y0,x1,y1,w=3)
        L(W,x0,y0,x1,y1)
        glint(x1,y1,2,pal[4])

def firepot(x,y,r):
    # A simmering bowl painted in the fire crew's enamel.
    a,b,c,e,t=EMBER
    lined(a,x-r,y,x+r,y,x+r-4,y+7,x-r+4,y+7)
    L(c,x-r+2,y+2,x+r-2,y+2,w=3)
    B(x-3,y+6,7,2,Y)
    O(x,y,r,3,a);O(x,y-1,r-1,2,Y);B(x-4,y-2,6,1,W)
    for j in [-1,1]:L(t,x+j*r,y+3,x+j*(r+3),y,w=2)

def electric(x,y,u,v,pal):
    dx=u-x;dy=v-y
    points=(x,y,x+dx//4+3,y+dy//3-2,x+dx//2-3,y+dy//2+4,x+dx*3//4+3,y+dy*3//4-3,u,v)
    L(pal[2],*points,w=4);L(pal[4],*points,w=2);glint(u,v,2,W)

def signature(k,f):
    r=[6,12,19,24,27,29][f]
    z=[4,8,10,12,8,4][f]
    travel=[0,3,8,15,23,29][f]
    u=f/5
    fam=(k-4)%6 if k<22 else [2,0,5,1,4,5,3,0,1,2,4,5][k-22]
    pal=FAMS[fam]
    a,b,c,e,t=pal
    if k<22:companion_cast(k-4,f,r,z,travel,pal)
    else:boss_cast(k-22,f,r,z,travel,pal)
    for j in range(5):
        ang=tau*j/5+u*.91+k*.8
        xx=32+round(r*cos(ang));yy=32+round(r*sin(ang))
        if (j+k)%3==0:
            five(xx,yy,max(1,3-f//2),e)
            D(xx,yy,W)
        else:glint(xx,yy,max(1,3-f//2),t)
    if f==5:
        q.img.putalpha(q.img.getchannel('A').point(lambda a:round(a*.43)))

def companion_cast(i,f,r,z,m,pal):
    a,b,c,e,t=pal
    if i==6:
        # 奶油 ｜ 焦糖喷发
        caramel=('#913240','#c55936','#fa8122','#ffc252','#fff6ac')
        sigil(32,43,r,caramel)
        for j in [-2,-1,0,1,2]:
            x=32+round(j*r*.43);y=43-m+abs(j)*4+int(j>0)*3
            if f<4:
                L(caramel[2],x,y,32+j*4,44,w=6-abs(j))
                L(caramel[3],x-1,y,31+j*4,44,w=3)
            bead(x,y,max(2,z//2-abs(j)//2),caramel,False)
            if f<5:flame(x,y-3,max(2,z//2-abs(j)),caramel)
        if f>=3:discharge(32,34,r,pal,.22)
    elif i==7:
        # 团子 ｜ 泉水翻涌
        y=47-m
        for j in (-1,0,1):
            xx=32+j*round(r*.68);yy=y+abs(j)*8
            if f<5:
                L(c,32+j*5,51,32+j*9,37,xx,yy,w=8-abs(j)*2)
                L(e,32+j*5,50,32+j*9,37,xx,yy,w=5-abs(j)*2)
                L(t,31+j*5,49,31+j*9,37,xx-1,yy,w=2)
            O(xx,yy,z//2,z//3,t if f else S)
            bubble(xx,yy-3,z//2+2,pal)
        for dy in (0,5):arc(32,47+dy,r,max(2,r//4),S,350,190,w=2)
        if f in [2,3,4]:paw(31,32,z//2,W)
    elif i==8:
        # 小雪 ｜ 雪松祝福
        sigil(32,45,r,pal)
        for j in (-1,1):
            leaf(32+j*r*2//3,44-m//2,z,pal,j)
            if f>0:snow(32+j*r//2,28-m//2,z//2,W)
        if f<5:
            y=42-m//2
            B(30,y-z,5,2*z+2,M);B(32-z,y-2,z*2+1,5,M)
            B(31,y-z,3,2*z,W);B(32-z,y-1,z*2,3,W)
            flower(32,38-m,z//2,LEMON)
    elif i==9:
        # 灯芯 ｜ 极光风暴
        for j,col in enumerate([V,S,M,W]):
            pts=[]
            for dx in range(-r,r+1,2):
                pts.extend((32+dx,29+4*j+round(sin(dx*.16+f*.94)*7)-m//4))
            L(col,*pts,w=3 if j!=3 else 1)
        for n in range(4):
            angle=n*pi/2+f*.7
            x=32+round(.82*r*cos(angle));y=32+round(.8*r*sin(angle))
            snow(x,y,z//2+1,t)
    elif i==10:
        # 波子 ｜ 感应回路
        pts=[]
        for j in range(5):
            ang=-pi/2+tau*j/5+f*.24
            x=32+round(.9*r*cos(ang));y=32+round(.9*r*sin(ang))
            pts.append((x,y))
        for n,pt in enumerate(pts):
            electric(*pt,*pts[n-1],pal)
            bead(*pt,max(2,z//3),FAMS[1],False)
        bolt(32,32,z)
    elif i==11:
        # 金穗 ｜ 王冠落星
        sigil(32,44,r,pal)
        if f<5:
            y=16+m
            crown(32,y,z+3)
            five(32,y+6,z//2,Y);glint(31,y+4,2,W)
        for j in [-1,1]:
            x=32+j*(6+r//2);y=7+m+(5 if j>0 else 0)
            L(V,x+j*6,y-10,x,y,w=3);L(t,x+j*6,y-10,x,y)
            five(x,y,z//2,Y)
        if f>=3:discharge(32,33,r,pal,.17)
    elif i==12:
        # 海盐 ｜ 热汤开席
        if f<5:
            y=47-m//3
            firepot(32,y,z+3)
            for j in (-1,0,1):
                x=32+j*8
                L(t,x,y-6,x+2,y-10,x-2,y-15,x+2,y-19,w=2)
            heart(32,y-14,z//2,ROSE)
        for j in (-1,1):
            x=32+j*round(r*.78);y=46-m
            B(x-1,y-4,3,9,W);B(x-4,y-1,9,3,W)
        sigil(32,45,r,pal)
    elif i==13:
        # 珍珍 ｜ 明珠连跳
        for n in range(4):
            x=32+round(r*.68*cos(f*.84+n*tau/4));y=32+round(r*sin(n*pi/2+f*.8)*.61)
            arc(x,y+6,z,max(1,z//3),S,15,165,w=2)
            bead(x,y,z//2+1,WHITE,False);glint(x-2,y-3,2,W)
            bubble(x,y,z//2+3,pal)
        if f==3:discharge(32,32,24,pal,.28)
    elif i==14:
        # 柚子 ｜ 藤蔓摇篮
        for j in [-1,1]:
            x=32+j*round(.66*r);y=44-m
            pts=(32,49,x,44,x+j*3,32,x,24,x-j*7,y)
            L(b,*pts,w=5);L(e,*pts,w=3);L(t,*pts)
            leaf(x-j*4,y,z//2+2,pal,j)
            leaf(x,34,z//2+1,pal,j)
            if f>0:flower(x,38,z//3+1,ROSE)
        if f<5:
            heart(32,40-m//2,z//2+1,LEMON)
            arc(32,34,r,max(2,r//2),M,25,155,w=2)
    elif i==15:
        # 啵啵 ｜ 泡沫月光
        for n in range(7):
            angle=n*tau/7+f*.56
            x=32+round(.8*r*cos(angle));y=32+round(.72*r*sin(angle))-m//6
            bubble(x,y,z//2+1,pal)
            if n%3==0:snow(x,y,z//3+1,W)
        crescent(32,35-m//3,z+1,LEMON);glint(35,32-m//3,2,W)
    elif i==16:
        # 金钩 ｜ 霹雳夺宝
        for j in (-1,0,1):
            x=32+j*round(.68*r);y=43-m//2+j*3
            if f in [0,1,2,3]:electric(x-4,4+abs(j)*8,x,y,pal)
            if f>0:disc(x,y,max(5,z-3),BRONZE)
            glint(x-2,y-4,3,W)
        if f>=3:discharge(32,30,r,pal,0)
    elif i==17:
        # 鲸宝 ｜ 星海鲸歌
        if f<5:
            x=44-m;y=39-round(sin(f*pi/5)*15)
            L(COSMOS[3],x+6,y,x+13,y-4,x+16,y-11,w=4)
            P(COSMOS[2],x+17,y-6,x+11,y-14,x+17,y-11,x+21,y-16)
            bean(x,y,z+2,z-2,COSMOS)
            O(x-1,y+2,z,z//2,S);O(x-2,y,z,z//2,COSMOS[2])
            O(x-5,y-1,2,2,I);D(x-6,y-2,W)
            five(x+3,y-3,4,Y)
        for j in [-1,0,1]:
            x=32+j*r*2//3
            y=13+m+j*4
            L(V,x+6,y-8,x,y,w=2);five(x,y,z//2+1,Y);glint(x-1,y-2,2,W)

def boss_cast(i,f,r,z,m,pal):
    a,b,c,e,t=pal
    if i==0:
        # 苔角鹿王 ｜ 践踏后草木丛生
        for xx,dy in [(25,0),(39,4)]:
            v=8+2*m//3+dy
            if f<4:
                L(BRONZE[1],xx,3,xx,v,w=8)
                L(BRONZE[3],xx-1,3,xx-1,v,w=4)
                Q(xx-6,v,12,6,1,BRONZE[0]);B(xx-5,v,10,2,Y)
        for j in [-1,1]:
            x=32+j*r*3//4;y=45-m//2
            leaf(x,y,z//2+1,pal,j)
            if f>1:
                L(Y,31,38,x-j*8,43,x+j*3,48,w=2)
                flower(x,51,z//3+1,LEMON)
        arc(32,42,r,max(2,r//3),M,w=2)
        arc(32,39,r,max(2,r//3),W,12,166,w=2)
    elif i==1:
        # 花信灵狐 ｜ 狐火
        for j in range(5):
            angle=tau*j/5+f*.51
            x=32+round(r*.83*cos(angle));y=32+round(.64*r*sin(angle))
            arc(32,32,r,r,ROSE[3],int(180*angle/pi)-25,int(180*angle/pi),w=2)
            flame(x,y,max(2,z*2//3),ROSE)
        flower(32,31,z,ROSE)
    elif i==2:
        # 伯爵夜枭 ｜ 吸血月
        for j in [-1,1]:
            x=32+j*max(4,28-4*f);y=28+round(9*sin(f*.81))
            tear(x,y,max(2,z//2),ROSE)
            arc(32,31,r,max(2,r-2),V,80+j*90,159+j*90,w=2)
        if f<5:
            O(32,30,z,z,COSMOS[0]);crescent(32,30,z+1,LEMON)
            glint(36,31,3,W)
        if f>2:
            for j in range(4):
                x=32+round(r*.75*cos(j*pi/2+.6));y=32+round(r*.75*sin(j*pi/2+.6))
                crescent(x,y,max(2,z//2),FAMS[5])
    elif i==3:
        # 珊瑚龙虾 ｜ 双钳压合
        for j in [-1,1]:
            x=32+j*(20-3*f);y=27+j*4
            d=[8,6,3,1,5,8][f]
            if f<5:
                bean(x,y+6,z-1,z-2,EMBER,False)
                for sign in (-1,1):
                    v=y+sign*(d+1)
                    P(EMBER[1],x+j*z,y+5,x+j*(z-3),v,x-j*12,v,x-j*5,v+sign*4,x,y+8)
                    L(EMBER[3],x+j*(z-3),v,x-j*10,v,w=2)
            bubble(x,y+16,z//2,pal)
        if f>=2:discharge(32,31,r,EMBER,.4)
    elif i==4:
        # 太阳圣甲虫 ｜ 沙暴
        for n in range(4):
            y=48-10*n
            rr=max(3,r-(3-n)*4)
            arc(32,y,rr,max(2,rr//4),e,20*f,20*f+290,w=2)
            arc(32,y-2,rr+1,max(2,rr//4),t,20*f+120,20*f+260)
            for j in [-1,1]:B(32+j*rr,y+2*(n%2),3,2,Y)
        O(32,32,z,z,G);O(32,31,z-1,z-1,Y)
        glint(31,29,z//2+1,W)
        if f in [2,3]:discharge(32,32,r,pal,.2*f)
    elif i==5:
        # 紫晶巨像 ｜ 晶簇爆发
        for j in [-2,-1,0,1,2]:
            x=32+round(.38*r*j);y=51-abs(j)*3
            h=max(5,round(z*(3.4-abs(j)*.64)))
            q.crystal(x,y,h,I,b,e,W)
        if f>=2:
            for j in [-1,1]:
                ruby(32+j*r//2,40-m,z//2,4)
        arc(32,47,r,max(2,r//4),V,0,179,w=2)
    elif i==6:
        # 极光白熊 ｜ 斜落冰雹
        for n in range(5):
            x=17+9*n-f*2;y=(f*11+9*n)%48+6
            h=z+n%3
            P(e,x,y-h,x+4,y-1,x-2,y+h,x-5,y+2)
            P(t,x,y-h,x+1,y,x-2,y+h,x-4,y+2)
            glint(x-3,y-3,2,W)
        if f in [2,3,4]:
            snow(32,33,r,e);snow(32,33,r-2,W)
        arc(32,47,r,max(2,r//3),S,0,180,w=2)
    elif i==7:
        # 红莲巨龙 ｜ 火莲绽放
        for j in range(8):
            ang=tau*j/8+.4
            x=32+round(r*cos(ang));y=32+round(r*.8*sin(ang))
            u=round(z*.6*sin(ang));v=round(z*.6*cos(ang))
            P(c,32,32,(x+32)//2-u,(y+32)//2+v,x,y,(x+32)//2+u,(y+32)//2-v)
            L(e,32,32,x,y,w=2)
            if j%2==0:flame(x,y+3,max(2,z//2))
        flame(32,31,z)
        glint(31,33,z//2,t)
    elif i==8:
        # 潮音章王 ｜ 流动触须
        for j in [-1,1]:
            y=45-m
            x=32+j*round(.67*r)
            points=(32,47,x,42,x+j*4,31,x,26,x-j*7,y)
            L(ROSE[1],*points,w=7);L(ROSE[2],*points,w=5);L(ROSE[3],*points,w=2)
            for n in (0,1,2):O(x+j*(n+1),41-3*n,1,1,W)
            bubble(x-j*5,y-1,z//2+1,pal)
        for n in [0,1,2]:
            x=32+round((n-1)*r*.8);y=37-m//2+5*n
            if n!=1 or f<3:
                O(x,y,3,2,S);L(S,x+3,y,x+3,y-9,x+7,y-7,w=2)
            else:tear(x,y,z//2,pal)
    elif i==9:
        # 虹翼飞马 ｜ 飞虹
        for n,col in enumerate([ROSE[3],Y,M,S,V]):
            x=32+round((f-2)*3)
            arc(x,45,r+3-n*2,max(2,r+2-2*n),col,168,358,w=3)
        for j in [-1,1]:
            x=32+j*round(.83*r);y=24+3*j
            for n in range(3):L(W,x-6*j,y+n*4,x+j*(8-n*3),y-7+n*5,w=3)
        if f<5:
            five(32,35-m//3,z+1,Y);five(32,35-m//3,z-2,W)
    elif i==10:
        # 时钟巨人 ｜ 摆钟
        ang=[.87,.64,.23,-.51,-.83,-.94][f]
        x=32+round(22*sin(ang));y=23+round(24*cos(ang))
        arc(32,23,24,24,Y,34,145,w=2)
        L(BRONZE[1],32,20,x,y,w=6);L(Y,32,20,x,y,w=3)
        gear(32,20,max(7,z),BRONZE,8,.19*f)
        bead(32,20,max(3,z//2),FAMS[1])
        if f!=5:
            disc(x,y,z//2+3,BRONZE);glint(x-3,y-3,2,W)
        if f in [2,3,4]:discharge(32,32,r,pal,.2)
    else:
        # 银河星鲸 ｜ 群星陨落
        for j in range(6):
            x=16+j*8-2*f;y=(7*j+9*f)%49+6
            L(V,x+6,y-13,x,y,w=5);L(W,x+6,y-13,x,y,w=2)
            five(x,y,z//2+2,Y);five(x,y,z//2,W)
        for j in [0,1]:
            arc(32,32,r,max(2,r//2),V,f*23+j*180,f*23+j*180+120,w=2)
        if f<5:five(32,26+m//2,z+3,e);five(32,26+m//2,z,t)

if __name__=='__main__':
    render_all()
