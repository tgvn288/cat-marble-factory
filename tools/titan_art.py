"""The Toy Foundry | 12 original wind-up colossi.

Each transparent cell is 112 x 100. The four idle phases form a loop.
CHARGE and BROKEN can be held for any length of time. To track the lens,
add the horizontal and vertical OFFSETS for the frame to CORES for the row.
Run from the project with Python and Pillow. No external images are used.
"""
from math import cos, sin, tau, sqrt, pi
from functools import lru_cache
from PIL import Image, ImageDraw
import quest_art as q
from quest_art import canvas, B, D, P, L, O, Q, glint, five
from quest_sprites import (I, W, Y, R, H, S, M, PINK, FAMS, BRONZE,
    WHITE, LEMON, ROSE, COSMOS, EMBER, arc, halo, lined, leaf, paw,
    bead, flower, capbell, crescent, gear, snow, tear, flame,
    bolt, crown, shadow, tile, ngon)

OFFSETS = ((0,0),(-1,-1),(0,-2),(1,-1),(-2,-3),(3,1))
CORES = ((56,64),(70,48),(65,58),(58,57),(62,58),(54,62),
         (67,58),(70,50),(50,60),(53,63),(58,56),(54,61))
ROSEWOOD=('#532a3c','#8b4140','#b75938','#ed9244','#ffce78')
BISCUIT=('#873e42','#c46a47','#efa462','#ffd88e','#fff6cd')
JADE=('#15364b','#17666d','#159c8a','#4ad998','#a9ffbe')
SEA=('#163260','#184e8a','#307abe','#59c5df','#acf9ff')
LIME=('#23454c','#328060','#71bf4d','#bfea5c','#faffb4')
INK=('#19152f','#2d284c','#47456b','#686992','#a5b0ca')
RUBY=('#571e42','#97213f','#cc3145','#ff6544','#ffb969')
LILAC=('#4a3172','#7a51a8','#b97add','#e3b0ff','#fff2f7')
FROST=('#394080','#5379bb','#91bef2','#bfe9ff','#effffd')
MINT=('#0e5c6b','#13a89f','#3ee4b0','#84ffd0','#effffc')
NOVA=('#531c74','#962eac','#e75cef','#ffa8f6','#fff7f7')
COPPER=('#582945','#a55341','#df8644','#ffb64b','#ffe8a1')
GOLD=('#7a3440','#c46223','#ed9521','#ffd452','#fff59d')
AMBER=('#aa3635','#f56b27','#ffb133','#ffef70','#ffffdb')
AQUA=('#184682','#008eb8','#16deeb','#68fcff','#e9ffff')
CORE_COLORS=(AQUA,ROSE,AMBER,MINT,ROSE,AQUA,FAMS[3],MINT,AMBER,NOVA,AQUA,AMBER)
CHARGE,BROKEN=4,5

@lru_cache(maxsize=None)
def enamel(rx,ry,palette):
    """Quantized, top-left lit enamel with a weak bounce from the right."""
    image=Image.new('RGBA',(2*rx+1,2*ry+1))
    d=ImageDraw.Draw(image)
    for j in range(-ry,ry+1):
        for i in range(-rx,rx+1):
            x=i/(rx+.26);y=j/(ry+.26)
            rr=1-x*x-y*y
            if rr<0:continue
            light=-x*.39-y*.66+sqrt(rr)*.68
            level=int(light>-.35)+int(light>.07)+int(light>.45)+int(light>.83)
            if rr<.12 and x>.6 and y<.62:level=3
            if rr<.055 and y<-.5:level=min(level+1,4)
            d.point((i+rx,j+ry),palette[level])
    return image

def dome(x,y,rx,ry,pal,shine=True):
    O(x,y,rx+1,ry+1,I)
    q.img.alpha_composite(enamel(rx,ry,pal),(x-rx,y-ry))
    if shine and min(rx,ry)>=6:
        u=x-rx*3//5;v=y-ry*3//5
        L(W,u,v+max(1,ry//6),u+max(1,rx//8),v,u+max(2,rx//4),v,w=2 if ry>10 else 1)
        D(u+rx//3+1,v-1,W)

def panel(x,y,w,h,r,pal):
    """Rounded box with a folded lower lip and an upper specular edge."""
    a,b,c,e,z=pal
    Q(x,y,w,h,r,I);Q(x+1,y+1,w-2,h-2,max(1,r-1),a)
    Q(x+1,y+1,w-3,h-4,max(1,r-1),c)
    Q(x+2,y+1,w-5,max(2,h//3),min(2,h//5),e)
    B(x+r+1,y+1,max(1,w//3),1,z)
    B(x+r,y+h-3,w-r*2,1,b)
    B(x+w-3,y+r,1,h-2*r,e)

def stud(x,y,pal=BRONZE,r=2):
    O(x,y,r,r,I);O(x,y,r-1,r-1,pal[2]);B(x-1,y-1,r,1,pal[4])
    if r>2:L(pal[0],x-1,y+1,x+1,y-1)

def fasten(coords,pal=BRONZE):
    for x,y in coords:stud(x,y,pal)

def tube(pal,r,*points):
    for c,size in [(I,r),(pal[0],r-1),(pal[2],r-2),(pal[3],r-3)]:
        if size<1:break
        p=[v-int(size<=r-2) for v in points]
        L(c,*p,w=2*size+1)
        for u,v in zip(p[::2],p[1::2]):O(u,v,size,size,c)
    L(pal[4],*[v-max(1,r//2) for v in points])

def spring(x,y,r,pal=BRONZE):
    """Exposed, ticking wind-up axle."""
    gear(x,y,r,pal,9,F*2*pi/36)
    halo(x,y,r-3,r-3,I);stud(x,y,WHITE,3)

def leg(x,y,w,pal,trim=BRONZE,toes=True):
    """Short telescoping strut. Anchor is the midpoint of its sole."""
    panel(x-w//2,y-22,w,16,3,INK)
    for v in (y-19,y-16,y-13):B(x-w//2+1,v,w-2,1,trim[3])
    panel(x-w,y-13,2*w+1,14,4,pal)
    B(x-w+2,y-4,2*w-3,2,trim[0]);B(x-w+3,y-4,2*w-5,1,trim[3])
    if toes:
        for u in (x-w+5,x,x+w-5):
            Q(u-2,y-7,5,5,1,I);B(u-1,y-6,3,3,trim[2]);B(u-1,y-6,2,1,trim[4])
    else:fasten(((x-w+4,y-7),(x+w-4,y-7)),trim)

def eye(x,y,dx=5,dy=7,color=W,style='round',direction=1,visor=False):
    """Robot lamp with optional projecting glass lens."""
    if not visor:
        O(x,y,dx,dy,I)
        arc(x,y,dx,dy,INK[2],58,127,1)
    if F==3 and style=='sleep':
        if visor:B(x-dx+2,y,dx*2-3,2,color)
        else:B(x-dx,y,dx*2+1,2,color)
        return
    if F==BROKEN:
        if not visor:O(x,y,dx-1,dy-1,I)
        L(color,x-dx+2,y-2,x+dx-2,y+2,w=2)
        L(color,x-dx+2,y+2,x+dx-2,y-2,w=2)
        return
    if style=='sunny' and F!=CHARGE:
        L(color,x-dx+2,y+2,x,y-2,x+dx-2,y+2,w=2)
    elif style=='sharp' or F==CHARGE:
        pts=(x-direction*(dx-1),y-3,x+direction*(dx-1),y,x+direction*(dx-1),y+3,x-direction*2,y+3)
        P(color,*pts)
        B(x-direction*2-1,y-1,2,2,W)
    else:
        O(x-1,y,max(1,dx//2),dy-2,color)
        B(x-2,y-dy+2,2,2,'#ffffff')
        if not visor: D(x+2,y+dy-2,color)

def shield(x,y,rx,ry,dx,pal,style='round',tint=S):
    """A glossy LED face window shared by the toy line."""
    O(x,y,rx+2,ry+2,I);O(x,y-1,rx+1,ry+1,pal[3])
    O(x,y,rx,ry,I);arc(x,y,rx-1,ry-1,INK[2],182,328,2)
    for j in (-1,1):
        eye(x-1+j*dx,y+1,5,6,tint,style,-j,True)
    if F==CHARGE:
        L(W,x-rx+1,y-1,x+rx-1,y-1)
    else:
        B(x-rx//2-1,y-ry+2,4,1,INK[4])

def sparkle(x,y,r,c):
    glint(x,y,r+1,I);glint(x,y,r,c);D(x,y,W)

def power(x,y,r,pal,trim):
    """A large replaceable lens. The ring opens when the armor shatters."""
    a,b,c,e,z=pal
    O(x,y+1,r+3,r+3,I);O(x,y+1,r+2,r+2,trim[0])
    O(x,y,r+2,r+2,trim[2]);O(x,y,r,r,I)
    arc(x,y,r+2,r+2,trim[4],202,302,2)
    arc(x,y,r+2,r+2,trim[1],22,145,2)
    arc(x,y,r+1,r+1,trim[3],15,75)
    for i in range(4):
        a0=pi*.25+i*pi*.5
        u=x+round((r+1)*cos(a0));v=y+round((r+1)*sin(a0))
        stud(u,v,trim)
        t=90*i+10+F*5
        arc(x,y,r-1,r-1,e if F!=BROKEN else b,t,t+21,1)
    if F==BROKEN:
        P(I,x-r-4,y-2,x-r+1,y-1,x-r+3,y-6,x-6,y-3,x-5,y-r+2,x-2,y-r-4,x+1,y)
        L(trim[4],x-r-3,y-1,x-r+1,y,x-r+3,y-4)
        L(R,x-r,y-5,x-5,y,x-3,y-6,w=2)
        L(S,x-r+3,y-1,x-r+6,y-4,x-r+5,y-9)
    rad=r-3+int(F==CHARGE)
    O(x,y,rad+1,rad+1,a)
    O(x,y,rad,rad,b if F==BROKEN else c)
    if F!=BROKEN:
        O(x,y,rad-1,rad-1,e if hot else (c if F in (1,2) else b))
        O(x,y,rad-3,rad-3,c if F!=2 else e)
        arc(x,y,rad,rad,z,196,270,2)
        arc(x,y,rad,rad,z,16,79,1)
        if F==CHARGE:arc(x,y,rad-2,rad-2,W,0,359,2)
    # Each lens retains its crest even when discharged.
    light=pal[3] if F==BROKEN else W
    if K in (0,4):paw(x,y,2,light)
    elif K==1:
        for i in range(5):
            u=x+round(3*sin(i*tau/5));v=y+round(3*cos(i*tau/5))
            O(u,v,2,2,light)
        O(x,y,1,1,b)
    elif K==2:flame(x,y+1,4,(b,e,z,W,W))
    elif K==3:tear(x,y+1,3,pal,False)
    elif K==5:
        ngon(x,y,5,6,light,pi/2);ngon(x,y,3,6,c,pi/2);O(x,y,1,1,W)
    elif K==6:snow(x,y,5,light)
    elif K==7:
        O(x,y,4,4,light);O(x,y,2,2,b);B(x-1,y-4,3,6,light)
    elif K==8:bolt(x,y,5,(a,c,z,W,W))
    elif K==9:crescent(x,y,5,(a,b,e,light,W))
    elif K==10:five(x,y,6,light)
    else:
        O(x,y,5,5,light)
        theta=F*pi/2-pi/2
        L(a,x+round(cos(theta)*4),y+round(sin(theta)*4),x,y,x+3,y-1,w=2)
        D(x,y,b)
    u=x+(-4,-3,0,2,-5,-2)[F];v=y-rad+1
    if F!=BROKEN:glint(u,v,2 if F==CHARGE else 1,W)
    else:
        L(I,x+2,y-r+1,x-1,y-2,x+2,y,x-4,y+3,x-5,y+rad)
        L(pal[4],x+1,y-5,x,y-2,x+3,y,x,y+2)

def shock(x,y,pal):
    """The plasma-bead sparks stop short of the next sprite's bounds."""
    if F==CHARGE:
        for i in range(7):
            a=i*tau/7+.28
            u=x+round(19*cos(a));v=y+round(19*sin(a))
            L(pal[3],u,v,u+round(6*cos(a)),v+round(6*sin(a)),w=2)
            L(W,u,v,u+round(4*cos(a)),v+round(4*sin(a)))
            glint(u,v,1+i%2,W)
        for r in (18,20):
            arc(x,y,r,r,pal[4],65,117)
            arc(x,y,r,r,pal[4],238,300)
    if F==BROKEN:
        for u,v in ((x-19,y-9),(x-9,y-21),(x-16,y+16),(x+17,y+14)):
            L(I,u-4,v+1,u,v-3,u-1,v+2,u+4,v-1,w=3)
            L(Y,u-4,v+1,u,v-3,u-1,v+2,u+4,v-1)
            glint(u,v-2,2,W)
        for u,v in ((x+13,y-14),(x+19,y-21),(x-17,y-19),(x-23,y+6)):
            lined(BRONZE[2],u-3,v-2,u+2,v-3,u+1,v+3,u-2,v+1)
            L(Y,u-2,v-1,u+1,v-2)
        L(I,x+10,y+8,x+16,y+5,x+17,y+9,x+24,y+8,w=2)
        L(Y,x+11,y+8,x+15,y+6,x+16,y+10,x+21,y+9)

def titan(row,frame):
    global K,F,A,T,hot,broken
    K=row; F=frame
    hot=F==CHARGE;broken=F==BROKEN
    A=(0,1,0,-1,2,-2)[F]
    T=(1,0,-1,0,2,-2)[F]
    ARTISTS[K]()
    x,y=CORES[K];pal=CORE_COLORS[K]
    power(x,y,12 if K not in (1,7,11) else 14,pal,WHITE if K in (2,5,6,8) else GOLD)
    shadow()
    shock(x,y,pal)
    # Shift at the very end so an animated hit marker follows the jewel exactly.
    stamp=q.img.copy()
    canvas(112,100)
    q.img.alpha_composite(stamp,OFFSETS[F])

def beaver():
    # Crosshatched wooden paddle with a brass edge and four mounting bolts.
    v=46-3*A
    tube(ROSEWOOD,5,69,70,84,66,89,v+15)
    dome(90,v,14,23,COPPER)
    O(90,v,11,20,I);O(90,v-1,10,18,ROSEWOOD[1])
    for side,c in ((1,ROSEWOOD[0]),(-1,ROSEWOOD[3])):
        for i in range(-4,5):
            points=[]
            for dy in range(-17,17):
                dx=round(side*.64*dy)+7*i
                if dx*dx/100+dy*dy/324<1:
                    points.extend((90+dx,v-1+dy))
            if len(points)>2:L(c,*points)
    fasten(((90,v-21),(90,v+19),(78,v),(102,v)))
    # Back-mounted key winds on all four phases.
    u=70+A
    tube(BRONZE,4,69,42,u,22)
    for d in (1,-1):
        x=u+d*(7-abs(A));y=17+d*T
        dome(x,y,8,8,GOLD);O(x,y,4,4,BRONZE[0]);O(x,y,3,3,I)
    panel(63,26,16,6,2,BRONZE)
    # Counterstep and a visible ratchet.
    leg(35,90-T,11,ROSEWOOD,BISCUIT)
    leg(70,90+T,12,ROSEWOOD,BISCUIT)
    dome(53,57,29,26,ROSEWOOD)
    arc(56,56,26,25,BRONZE[3],322,71,2)
    spring(75,48,9)
    dome(49,62,22,21,BISCUIT,False)
    tube(COPPER,6,30,59,20,63,19,73-A)
    dome(20,72-A,9,8,ROSEWOOD)
    for x in range(15,27,4):B(x,75-A,2,4,BISCUIT[2])
    # Ears are a pair of recessed, slotted escutcheons.
    dome(22,24+A,8,9,COPPER);dome(22,25+A,5,6,ROSEWOOD)
    dome(36,41,24,21,ROSEWOOD)
    dome(53,24-A,10,10,COPPER);dome(53,24-A,7,7,ROSEWOOD)
    stud(53,24-A,WHITE,3)
    L(ROSEWOOD[0],45,26,47,33,56,37,w=2)
    L(BRONZE[3],44,27,46,34,54,38)
    fasten(((43,28),(54,41)))
    # Forehead fringe, mask and cream buck teeth.
    for dx in (0,5,10):
        P(BISCUIT[2],22+dx,23,28+dx,23,25+dx,28)
    shield(30,39,18,10,9,GOLD,style='sleep',tint=Y)
    O(28,53,16,8,I);O(28,52,15,8,BISCUIT[3])
    for i in (16,20,36,40):B(i,51,2,2,ROSEWOOD[2])
    for x in (21,27):
        panel(x,55+T,7,10,2,WHITE);B(x+1,56+T,4,5,W)
    O(27,47,6,4,I);B(24,45,5,1,W)
    L(I,27,50,27,54,23,56,20,54);L(I,27,54,31,56,34,54)
    B(44,48,6,2,ROSE[3])
    # Front paw folds toward the core when the beaver charges.
    tube(BRONZE,7,77,58,81,67,76-A,75-A)
    dome(76-A,73-A,10,10,ROSEWOOD)
    for j in range(3):
        u=70-A+4*j
        B(u,75-A,2,5,BISCUIT[3]);B(u,75-A,2,1,W)
    if not broken:sparkle(68+A,11+T,1,Y)

def snail():
    # Track belts and runner.
    panel(19,72,79,18,7,JADE)
    for x in range(28,94,16):
        dome(x,82,7,7,COPPER);stud(x,82,WHITE,3)
        t=F*pi/4
        D(x+round(4*cos(t)),82+round(4*sin(t)),I)
    panel(14,68,88,12,5,LIME)
    B(24,75,69,2,JADE[1]);B(22,75,64,1,M)
    # An enormous shell made of overlapping stained glass panels.
    dome(70,48,31,32,JADE)
    for i in range(12):
        a=i*tau/12+pi/12
        u=70+round(cos(a)*28);v=48+round(sin(a)*28)
        color=(LIME,JADE,LIME,JADE)[i%4]
        dome(u,v,6,6,color,False)
        stud(u,v,BRONZE)
    dome(70,48,26,26,BRONZE,False)
    O(70,48,24,24,JADE[0]);O(70,48,23,23,JADE[1])
    # Three copper spirals wind around the core.
    for j in range(3):
        path=[]
        for i in range(23):
            a=j*tau/3+.08*A+i*.104
            r=15+i*.41
            path.extend((70+round(r*cos(a)),48+round(r*sin(a))))
        for c,w in ((I,6),(LIME[2],4),(LIME[3],2)):
            L(c,*path,w=w)
    # Potted garden on top of the shell.
    tube(JADE,3,67,22,59+A,16,56+A*2,13)
    leaf(79,16-T,9,JADE);leaf(92,25,8,LIME)
    leaf(53,26,10,LIME,-1)
    flower(64+A,16-T,7,ROSE)
    flower(86-A,22+T,6,LEMON)
    # Head, telescoping eyestalks and windscreen washers.
    dome(30,61,20,17,LIME)
    dome(30,65,17,11,JADE,False)
    O(28,64,15,10,LIME[3])
    for j,x in enumerate((19,39)):
        u=x+(A*2 if j==0 else -A);v=30+(T if j else -T)
        tube(JADE,4,x+1,53,u,v+8)
        panel(x-5,40+2*j,12,7,2,GOLD)
        dome(u,v,10,12,JADE)
        O(u-1,v,8,10,I)
        eye(u-2,v,6,8,AQUA[3],'sunny' if j==0 and F==2 else 'round',1 if j==0 else -1,True)
        arc(u-1,v,8,10,JADE[3],177,276)
        B(u-5,v-7,3,1,W)
    for u in (15,36):B(u,60,6,2,PINK)
    if broken:L(I,23,65,27,62,31,65,w=2)
    else:
        O(27,63,5,4,I);O(27,65,3,2,ROSE[3])
        B(23,59,9,3,LIME[3])
    fasten(((20,72),(39,72)))
    leaf(97,65-T,7,LIME)
    flower(96,62-T,5,ROSE)
    if not broken:
        for x,y in ((44,14),(103,34),(57,78)):sparkle(x+A,y+T,1+int(hot),Y)

def chimney(x,y,pal,steam=True):
    if steam and not broken:
        for j in range(3):
            u=x+4*j+A;v=y-4-j*4-T
            if v>5:dome(u,v,5-j,4-j,WHITE,False)
    panel(x-6,y,13,23,3,pal)
    panel(x-8,y-1,17,7,2,COPPER)
    B(x-5,y+1,11,2,I)
    for i in range(3):B(x-3,y+8+i*3,6,2,AMBER[3 if hot else 1])

def bull():
    # Two iron bellows and a tuft of burning ribbon.
    tube(RUBY,3,83,62,98,59,101+A,46+2*T)
    flame(101+A,43+2*T,6,EMBER)
    for u,v in ((63,24),(80,25)):
        if not broken:flame(u,v-4,7 if hot else 5,EMBER)
        chimney(u,v,INK,False)
    leg(44,86-T,10,INK,GOLD)
    leg(73,85+T,11,INK,GOLD)
    dome(64,54,29,26,RUBY);dome(68,57,24,22,INK,False)
    for i in range(4):
        u=81+(2 if i in (1,2) else 0)
        B(u,47+5*i,6,3,INK[0]);B(u,48+5*i,5,1,AMBER[3] if hot else EMBER[3])
    fasten(((61,36),(79,38),(89,44)))
    leg(82,90-T,12,RUBY,INK,False);leg(30,90+T,12,RUBY,INK,False)
    # Angular two-tone horns rise toward the left.
    v=14-A
    lined(GOLD[2],23,40,13,34,8,24,8,v-1,12,v+1,19,23,32,26,32,36)
    P(GOLD[4],10,v+1,15,22,26,27,26,31,17,28)
    L(GOLD[0],14,34,20,26,w=2)
    dome(35,45,23,22,RUBY)
    dome(53,32,12,11,INK);halo(53,32,9,9,GOLD[3])
    lined(GOLD[2],48,35,52,23,59,20,62,v-4,66,v-4,68,21,65,30,58,36,51,37)
    P(GOLD[4],50,32,54,24,60,21,64,v-2,65,19,60,25)
    L(GOLD[0],55,23,65,29,w=2);L(W,53,31,57,25,w=2)
    dome(35,31,14,9,INK,False)
    for x in (31,35,39):B(x,25,2,8,AMBER[3]);B(x,28,2,5,EMBER[2])
    # The snorting face is a small furnace door.
    shield(30,44,19,10,10,RUBY,'sharp',AMBER[3])
    P(RUBY[2],14,30,29,37,45,31,42,38,29,43,15,37)
    L(RUBY[4],15,34,29,41,42,35,w=2);stud(29,35,COPPER)
    panel(10,52,38,20,8,COPPER)
    for x in (21,34):
        O(x,60,4,5,ROSEWOOD[2]);O(x-1,60,3,4,I)
        B(x-2,59,2,3,AMBER[3] if hot else EMBER[2])
    arc(27,67,7,6,I,330,211,5)
    arc(27,67,7,6,GOLD[3],330,211,3)
    B(22,69,3,1,W)
    for i in range(2):
        L(WHITE[3],9,61+5*i,5,60+7*i,w=2)
    if hot:
        for x in (21,34):glint(x-1,60,2,W)
        sparkle(68,17,2,AMBER[3])

ARTISTS=[beaver,snail,bull]

def angler():
    # Piston-driven caudal fin and articulated spine.
    t=55+2*A
    lined(SEA[1],73,51,99,30+2*A,105,29+2*A,101,t,105,t+23,96,t+21,75,60)
    P(AQUA[2],91,t-10,103,t-24,99,t-12,96,t-5,97,t+4,101,t+17,91,t+9)
    for d in (-1,1):
        L(SEA[0],86,t,101,t+18*d,w=2)
        L(AQUA[4],91,t+3*d,99,t+12*d)
    tube(SEA,9,72,55,87,t)
    dome(87,t,9,10,INK);spring(88,t,7,WHITE)
    # Back ridge has small seaglass portholes.
    lined(SEA[2],36,41,48,19-T,54,25,63,15-T,68,23,80,18,77,44)
    P(MINT[2],45,35,49,23-T,53,29,63,18-T,68,28,78,20,74,35)
    L(SEA[0],63,20,60,34,w=2)
    L(SEA[0],77,22,69,37,w=2)
    dome(46,55,36,30,SEA)
    O(45,64,31,20,SEA[0]);O(44,64,30,19,AQUA[1])
    arc(48,55,32,27,WHITE[3],52,157,2)
    for i in range(5):
        x=56+i*5;y=32+round(.53*i*i)
        stud(x,y,WHITE)
    for u,v in ((72,46),(76,51),(78,58),(76,64),(72,69)):
        bead(u,v,2,MINT)
    # Diver's headlamp.
    u=19-2*A;v=21+T
    tube(INK,3,49,30,46,16,39,11,26,10,u,15,u,v)
    panel(42,24,13,8,2,BRONZE)
    panel(u-6,v-6,13,8,3,GOLD)
    if not broken:
        dome(u,v+2,9 if hot else 8,9,AQUA)
        O(u,v+2,5,6,MINT[3]);glint(u-1,v,3,W)
    else:
        L(WHITE[3],u-3,v+3,u-1,v+6,u+2,v+3,w=2)
        sparkle(u+4,v+4,2,Y)
    # One oversize lens below the lure. A happy row of zig-zag teeth.
    dome(31,46,16,15,BRONZE)
    O(30,46,13,13,INK[0]);O(28,45,9,11,I)
    arc(30,46,12,12,AQUA[2],4,151,2)
    eye(28,45,10,11,AQUA[3],'round',1,True)
    B(21,38,4,2,W);B(34,40,2,2,S)
    panel(11,59,36,18,8,SEA)
    Q(13,60,31,13,5,I)
    for i in range(4):
        x=15+i*7
        P(W,x,61,x+6,61,x+3,66+int(hot))
        if i<3:
            P(WHITE[2],x+3,72,x+6,67-int(hot),x+9,72)
    # Rotating fin beneath the core.
    lined(SEA[1],47,70,62,72,76+T,86-A,61,87,48,82)
    P(AQUA[2],51,73,60,74,73+T,85-A,59,84)
    L(SEA[0],55,75,64,85)
    stud(51,75)
    for j in range(3):
        x=10+(j%2)*5;y=53-j*7-(F%3)*2
        halo(x,y,2,2,S);D(x-1,y-1,W)

def wing(x,y,dx,dy,w,pal,inner=None):
    """Tapered airfoil. Coordinates are kept integral even as it pivots."""
    ln=max(1,sqrt(dx*dx+dy*dy))
    def point(u,v):
        return x+round(dx*u-dy*v*w/ln),y+round(dy*u+dx*v*w/ln)
    verts=((0,-.5),(.4,-1),(.84,-.67),(1,-.14),(.96,.18),(.75,.65),(.43,.90),(.1,.6))
    def shape(c,m,n):
        pts=[v for i,j in verts for v in point(i*m,j*n)]
        P(c,*pts)
    shape(I,1,1);shape(pal[0],.96,.82)
    shape(pal[2],.93,.70);shape(pal[3],.88,.55)
    L(pal[4],*point(.25,-.44),*point(.61,-.47),*point(.82,-.29),w=2)
    L(pal[1],*point(0,0),*point(.5,.19),*point(.91,.08))
    if inner:
        u,v=point(.66,0)
        dome(u,v,max(2,w//3),max(2,w//3),inner,False)

def elephant():
    # Wing packs with fans of white and seafoam feathers.
    for x,y,sign in ((30,41,-1),(73,43,1)):
        for i in reversed(range(3)):
            dx=sign*((22 if sign==-1 else 30)-i*2)
            dy=-29-T*2+i*14
            wing(x,y+i*3,dx,dy,8,WHITE if i<2 else AQUA)
        dome(x,y+3,8,8,BRONZE);spring(x,y+3,7,GOLD)
    for x,y in ((42,86-T),(75,87+T)):
        leg(x,y,10,SEA,GOLD)
    dome(62,55,28,24,FROST)
    leg(33,91+T,10,FROST,WHITE);leg(78,91-T,11,FROST,WHITE)
    panel(69,64,20,12,4,SEA);B(72,70,13,2,S)
    for x in (73,77,81):B(x,67,2,5,INK[0])
    # Big near ear is on a toothed hinge, with a peach inner cushion.
    dome(22,41,13,18,FROST)
    dome(41,47,25,23,FROST)
    u=62+A;v=36-T
    dome(u,v,18,19,FROST)
    O(u,v,13,14,SEA[0]);O(u,v-1,12,13,ROSE[3])
    O(u+1,v-1,9,10,ROSE[2])
    arc(u,v,11,12,ROSE[4],201,262,2)
    spring(54,43,8)
    # Aviator goggles and scarf.
    panel(28,58,26,12,5,ROSE)
    B(32,60,19,2,H);stud(46,65,GOLD)
    shield(32,45,17,10,8,SEA,'sunny',AQUA[3])
    for xx in (24,40):arc(xx,44,9,9,BRONZE[3],95,257)
    # Flexible trunk curled upward.
    x=12+A; y=62+T*2
    tube(FROST,7,29,53,28,67,23,75,16,75,12,71,x,y)
    for u,v,s in ((24,60,1),(23,66,2),(20,70,4)):
        L(SEA[1],u,v,u+8,v+s,w=2)
        L(FROST[4],u,v+1,u+7,v+s+1)
    panel(x-6,y-3,13,8,3,BRONZE);O(x,y-1,4,1,I)
    if not broken:sparkle(x,y-9,2,ROSE[3])
    # Small flight cap.
    dome(32,28,14,9,SEA,False)
    panel(17,26,30,8,3,GOLD)
    wing(34,23,12,-13-T,5,WHITE)
    bead(33,27,5,ROSE)
    if not broken:
        tube(BRONZE,2,35,18,35,13)
        span=(13,7,3,9,14,0)[F]
        O(35,12,span+2,3,I);O(35,12,span+1,2,GOLD[3])
        bead(35,12,2,ROSE)
    if hot:
        for x,y in ((90,20),(99,47),(29,14)):sparkle(x,y,2,W)

def bee():
    # Clockwork honeybee with pivoting opalescent wings.
    wing(53,44,36+T,-32+2*A,12,AQUA,WHITE)
    wing(58,50,44,-9+3*A,10,FROST,AQUA)
    wing(30,42,-18,-23-A*3,8,FROST)
    # Segmented striped abdomen and a suspended drop of honey.
    dome(79,63,22,18,GOLD,False)
    for x,rx in ((91,6),(80,9)):
        O(x,63,rx,15,INK[0]);O(x-2,63,rx-1,15,INK[1])
        O(x-3,56,max(1,rx-4),5,INK[2])
    arc(80,62,20,17,GOLD[4],213,304,2)
    stud(91,63,GOLD,3)
    if not broken:tear(94,82+T,5,AMBER)
    # Hinged feet and bracers.
    tube(INK,4,58,69,66,81,65+A,87+T)
    dome(65+A,87+T,8,5,GOLD)
    tube(INK,4,41,71,37,80,37-A,86-T)
    dome(37-A,86-T,8,5,GOLD)
    dome(49,57,24,21,INK)
    dome(71,56,10,10,GOLD)
    tube(GOLD,5,70,56,73+A,66,71+A,73)
    dome(72+A,73,7,7,INK);stud(72+A,73,BRONZE,3)
    # One front arm offers a honey wand.
    tube(GOLD,5,32,56,25,64,17,61+A)
    tube(BRONZE,2,20,78+A,14,42+A)
    for k in range(3):
        u=14+k;v=40+4*k+A
        panel(u-7,v,15,6,2,AMBER)
    dome(19,62+A,7,6,INK);stud(18,62+A,GOLD,3)
    # Crown, elastic feelers, smiling windscreen and ruff.
    for s in (1,-1):
        u=40+24*s+A;v=20+T*s
        tube(INK,2,40+s*12,31,40+s*18,23,u,v)
        bead(u,v,4,AMBER)
    for k in range(7):
        u=26+5*k;v=50+round(6*sin(k*pi/6))
        dome(u,v,6,6,WHITE,False)
    dome(39,37,22,18,GOLD)
    shield(37,38,18,11,9,INK,'sunny',AMBER[3])
    B(22,42,5,2,PINK);B(45,42,5,2,PINK)
    if not broken:
        L(W,33,43,36,45,39,43)
        for x in (54,57):L(INK[0],x,36,x+3,34,w=2)
    crown(40,23,11,GOLD)
    if not broken:
        for u,v in ((9,30),(79,17),(101,59)):
            sparkle(u+A,v+T,1+int(hot),AMBER[3])

ARTISTS += [angler,elephant,bee]

def wool(x,y,rx,ry,pal):
    """Tufts overlap a common metal plate along its lower edge."""
    dome(x,y,rx,ry,pal,False)
    for i in range(7):
        a=pi*(i-3)/7
        u=x+round((rx-4)*sin(a))
        v=y+round((ry-3)*cos(a))
        r=max(4,rx//4)
        O(u,v,r+1,r+1,I)
        O(u,v,r,r,pal[0])
        O(u-1,v-2,r-1,r-1,pal[2])
        O(u-1,v-3,r-3 if r>=4 else 1,r-3 if r>=4 else 1,pal[3])
    for i in range(1,7):
        a=pi*(i-3.5)/7
        u=x+round((rx-5)*sin(a));v=y+round((ry-6)*cos(a))
        O(u,v,max(1,rx//5),max(1,rx//5),pal[2])
    arc(x,y,rx-3,ry-3,pal[4],203,252,2)

def mammoth():
    # Chain tail and detachable snowplow feet.
    tube(INK,3,84,50,97,57+A,99,68+2*A)
    bead(99,69+2*A,5,FROST)
    leg(48,86-A,13,INK,FROST)
    leg(82,85+A,11,INK,FROST)
    dome(64,53,32,28,INK)
    leg(38,90+T,14,SEA,FROST)
    leg(79,91-T,14,SEA,FROST)
    for u,v in ((38,90+T),(79,91-T)):
        panel(u-14,v-17,29,8,3,FROST)
        fasten(((u-9,v-13),(u+9,v-13)),WHITE)
    # A cluster of ice cells; the white pelt falls over a cobalt chassis.
    for i,(u,v,h) in enumerate(((52,34,19),(65,29,21),(76,32,17),(87,38,14))):
        q.crystal(u,v,h-T if i%2 else h,I,FROST[1],AQUA[3],W)
    wool(65,37,30,16,WHITE)
    dome(64,54,29,21,SEA)
    arc(62,52,29,22,FROST[3],294,41,2)
    for i in range(4):
        u=81+2*int(i in (1,2));v=46+5*i
        Q(u,v,7,3,1,INK[0]);B(u+1,v+1,4,1,S)
    # The far tusk curves back up. It keeps a distinct silhouette behind the trunk.
    lined(WHITE[1],35,55,27,68,18,67,11,60,10,51,7,58,7,68,14,76,27,79,38,70)
    L(W,10,59,15,69,24,72,32,68,w=3)
    dome(36,47,24,21,INK)
    dome(56,39,13,16,SEA)
    spring(56,39,10,WHITE);bead(56,39,4,AQUA)
    shield(31,47,18,11,10,FROST,'sharp',S)
    wool(34,31,22,14,FROST)
    snow(31,29,8,SEA[1]);snow(31,28,7,W)
    # Retracting steel trunk with copper collars.
    tube(SEA,7,28,56,28,73,21,84+A,15,84+A)
    for j in range(4):
        u=24-int(j==3)*3;v=59+j*5
        L(INK[0],u-3,v,u+10,v+1,w=2)
        L(FROST[2],u-3,v-1,u+7,v)
    panel(8,77+A,14,13,4,FROST)
    O(13,83+A,3,4,INK[0]);B(11,81+A,2,3,S)
    # Near tusk on its own articulated bearing.
    y=55+T
    lined(WHITE[1],42,y,46,69,42,76,34,80,24,79,16,74,12,62,17,67,24,70,31,69,34,y)
    P(WHITE[3],39,y+2,43,68,39,75,31,78,23,76,17,70,25,73,33,72)
    L(W,19,71,27,74,36,72,37,65,w=2)
    panel(35,y,14,10,4,BRONZE);stud(42,y+5,WHITE,3)
    for u,v in ((16,22),(93,34),(89,14)):
        if not broken:snow(u+A,v+T,4 if hot else 3,FROST[4])

def turtle():
    # Floating water-cooled boiler, stub tail and caterpillar wheels.
    dome(94,66+T,9,6,JADE)
    for u,v in ((45,81+T),(81,81-T)):
        panel(u-15,v-9,30,20,8,INK)
        dome(u,v,10,10,BRONZE);spring(u,v,8,WHITE)
    panel(32,61,65,21,10,GOLD)
    B(36,72,56,2,ROSEWOOD[0]);B(36,73,54,2,BRONZE[4])
    for u in (42,50,58,66,74,82,90):stud(u,69,WHITE)
    chimney(52,26+T,INK);chimney(78,21+A,JADE)
    # Six thick shell plates fitted around a central pressure valve.
    dome(67,47,33,25,JADE)
    for i in range(6):
        a=i*tau/6
        u=67+round(24*cos(a));v=47+round(15*sin(a))
        pal=JADE if i%2 else SEA
        ngon(u,v,13,6,I,pi/6)
        ngon(u,v,12,6,pal[0],pi/6)
        ngon(u,v-2,10,6,pal[2],pi/6)
        L(pal[4],u-9,v-3,u,v-11,u+8,v-5,w=2)
        stud(u,v,BRONZE,3)
    panel(33,63,69,11,4,BRONZE)
    for i in range(7):
        u=37+9*i
        panel(u,65,8,7,2,LIME if i in (0,3,6) else JADE)
    tube(COPPER,3,45,57,52,56,53,34,61,30,78,30,83,33)
    tube(COPPER,3,83,34,91,42,91,62,84,65)
    # Folded neck gussets with screws.
    panel(24,53,26,17,5,INK)
    for u in range(33,48,5):B(u,56,3,12,GOLD[2]);B(u,56,1,10,GOLD[4])
    # Friendly face peers out of a riveted helmet.
    dome(24,50,18,18,LIME)
    panel(9,41,28,18,7,JADE)
    for i,x in enumerate((15,29)):
        eye(x,49,5,6,Y,'sleep',1 if i==0 else -1)
    dome(22,62,15,8,LIME,False)
    O(22,62,13,6,LIME[3])
    for x in (18,23):B(x,58,2,2,JADE[0])
    if not broken:L(I,10,61,15,63,27,64,33,61,w=2)
    else:L(I,14,65,19,62,25,65,w=2)
    dome(25,34,16,10,JADE)
    panel(6,33,39,9,4,GOLD)
    fasten(((12,37),(34,37)))
    panel(20,21,12,11,4,INK);B(24,23,4,7,GOLD[3])
    # Moving dial needle and three emissions above the exhaust stacks.
    t=-.9+A*.56
    dome(43,43,8,8,BRONZE);O(43,43,6,6,W)
    L(R,43,44,43+round(cos(t)*5),44+round(sin(t)*5),w=2)
    D(43,44,I)
    if hot:
        glint(45,18,3,W);glint(96,20,2,M)

def wyvern():
    # Two horseshoe electromagnets form a propulsive tail.
    u=93+A;v=61+2*T
    tube(COSMOS,6,60,69,76,78,91,79,u,v+9)
    for j in (-1,1):
        tube(INK,4,u,v+10,u+j*7,v+7,u+j*7,v-5)
        panel(u+j*7-4,v-10,9,10,2,RUBY if j==-1 else AQUA)
    if not broken:
        L(Y,u-5,v-12,u,v-8,u-2,v-14,u+6,v-12,w=2)
    # Copper-tipped lightning wings with hinged ribs.
    x=95+T*3;y=15-A*2
    lined(COSMOS[1],52,51,68,28,x,y,x-7,y+18,x-3,41,84,41,78,54,71,49,65,63)
    P(NOVA[2],59,49,71,32,x-3,y+4,x-13,y+17,x-7,39,83,36,77,48,70,44)
    P(NOVA[3],65,42,74,32,x-4,y+6,79,34,81,37,71,37)
    tube(GOLD,2,58,47,69,30,x,y)
    L(COSMOS[0],69,30,78,47,w=2)
    L(COSMOS[0],69,30,87,39,w=2)
    stud(69,30,GOLD,3)
    # Swept dorsal fins and articulated scales.
    for i in range(3):
        u=60+8*i;v=42+9*i
        lined(GOLD[3],u-6,v+6,u+5,v-8,u+6,v+8)
    dome(55,60,22,19,COSMOS)
    tube(GOLD,5,59,73,64,83,58+A,87)
    dome(59+A,86,9,5,COSMOS);fasten(((55+A,86),(62+A,86)),WHITE)
    dome(32,72-A,9,8,COSMOS)
    for j in range(3):
        u=26+5*j
        P(WHITE[3],u-2,75-A,u+2,75-A,u-2,81-A)
    # Two long backward horns and crested mask.
    lined(GOLD[3],19,36,15,19,21,21,26,10,29,29,24,38)
    L(GOLD[1],18,22,24,28,25,17,w=2)
    dome(37,37,23,18,COSMOS)
    lined(GOLD[2],41,27,45,17,51,19,66,9,61,19,66,18,57,29,48,33)
    P(GOLD[4],45,24,48,19,52,21,62,13,57,22,62,21,52,27)
    spring(52,35,8);bead(52,35,3,NOVA)
    shield(28,37,18,9,10,COSMOS,'sharp',AMBER[3])
    P(COSMOS[3],11,24,27,30,41,25,36,31,28,35,15,31)
    L(NOVA[4],13,27,27,33,37,29);bead(27,27,4,GOLD)
    # Snout, tiny ceramic fangs and two-tipped charge.
    panel(7,43,33,15,6,COSMOS)
    for u in (15,23):B(u,46,3,2,I)
    L(INK[0],9,52,17,54,30,52,37,48,w=2)
    for u in (14,29):P(W,u,53,u+5,52,u+2,58)
    if not broken:
        for u,v in ((9,35),(71,15),(100,42)):
            bolt(u+A,v+T,6 if hot else 4,AMBER)
        if hot:
            L(AMBER[3],8,34,15,19,32,15,33,10,47,13,w=2)
            L(W,8,34,16,20,33,15,33,10,47,13)

ARTISTS += [mammoth,turtle,wyvern]

def peacock():
    # A fan of seven brass quills. Its sails open wide on the hold pose.
    assembly=[]
    for j in range(-3,4):
        a=j*(.47+A*.015)+.45
        length=46+(3-abs(j))*1+A-5*int(broken)
        x=max(17,49+round(length*sin(a)))
        y=max(19,61-round((length-3)*cos(a)))
        assembly.append((x,y,JADE if j%2 else COSMOS))
    for u,v,pal in assembly:
        wing(49,61,u-49,v-61,11,pal)
        L(BRONZE[3],49,61,u,v)
    for i,(u,v,pal) in enumerate(assembly):
        dome(u,v,10,11,pal)
        O(u,v,8,9,INK[0]);O(u,v-1,7,8,GOLD[3])
        O(u,v,6,7,JADE[1] if i%2 else COSMOS[1])
        O(u,v+1,5,5,I)
        if not broken:
            col=(NOVA if i%2 else AQUA)
            bead(u,v,(3,4,3,2)[(F+i)%4] if not hot else 5,col,False)
            D(u,v+1,W)
        else:B(u-3,v,7,2,pal[3])
    for a in [-.6,-.21,.18,.57,.96,1.35]:
        x=49+round(32*sin(a));y=61-round(28*cos(a))
        wing(49,61,x-49,y-61,7,LILAC if x>65 else JADE,ROSE)
    # Clockwork legs and an iridescent, folded side wing.
    for j in (-1,1):
        x=49+11*j;y=88+j*T
        tube(BRONZE,3,x,68,x+2,83,x-3,y)
        panel(x-10,y-2,15,7,2,GOLD)
    dome(53,64,24,17,COSMOS)
    for i in range(3):wing(60,57+i*3,26-i*2,7+i*8,7,JADE if i!=1 else COSMOS,GOLD)
    tube(JADE,10,42,65,32,57,30,45)
    tube(COSMOS,7,40,65,31,58,27,47)
    for j in range(3):L(GOLD[3],25+j*3,55+j*4,38+j*2,52+j*4,w=2)
    # Three delicate antennae with luminous feelers.
    for i in (-1,0,1):
        x=29+i*10+A;y=18+abs(i)*5+T
        tube(GOLD,2,28+i*2,34,x,y)
        bead(x,y,4,NOVA if not i else MINT)
    dome(27,41,15,15,JADE)
    dome(24,42,11,10,COSMOS,False)
    P(W,15,41,21,35,35,36,29,45,20,47)
    eye(23,41,6,6,NOVA[3],'round',1)
    L(I,27,38,31,35,33,35,w=2)
    lined(GOLD[2],13,43,21,47,18,52,9,51,6,48)
    L(GOLD[4],9,48,15,46,19,48,w=2)
    L(BRONZE[0],8,49,17,49)
    capbell(35,50+T,5,GOLD)
    if not broken:
        sparkle(42,12+T,2 if hot else 1,NOVA[3])
        sparkle(84+T,76,2,AQUA[3])

def whale():
    # Twin flukes encrusted with stars, clipped into the tail hinge.
    y=37+T*3
    tube(COSMOS,9,71,55,85,50,90,y)
    for j in (-1,1):
        u=90+j*14
        lined(COSMOS[2],89,y+3,u-j*3,y-1,u,y-16,u-j*10,y-13,89,y-6)
        P(AQUA[2],89,y,u-j*4,y-3,u-j*1,y-13,u-j*8,y-10)
        L(AQUA[4],91,y-2,u-j*4,y-9)
        glint(u-j*4,y-7,2,W)
    dome(88,y+4,8,7,GOLD);bead(88,y+4,4,AQUA)
    # Star mist is vented from a replaceable little chimney.
    if not broken:
        for j in (-1,1):
            u=46+j*(15+A);v=17+T
            L(SEA[0],46,29,46,21,46+j*10,v-4,u,v,w=5)
            L(AQUA[3],46,29,46,21,46+j*10,v-4,u,v,w=3)
            L(W,46,28,46,20,46+j*10,v-5,u,v)
            five(u,v,6,GOLD[1]);five(u,v,5,GOLD[3]);five(u,v,3,W)
        sparkle(46+A,11+T,3 if hot else 2,S)
    panel(36,22,21,13,3,COSMOS)
    panel(33,23,27,7,3,GOLD)
    dome(47,54,38,28,COSMOS)
    arc(46,52,35,24,SEA[3],212,291,2)
    # Brass banding divides the porcelain pleats on the belly.
    O(45,64,35,19,I);O(45,64,34,18,FROST[2]);O(42,62,31,17,WHITE[3])
    for i in range(7):
        u=15+i*7
        arc(u+9,63,8,12+(i//2),FROST[2],90,194,2)
    P(COSMOS[2],10,52,17,42,29,36,48,32,67,36,79,44,76,58,61,64,26,63,11,60)
    L(GOLD[0],11,58,24,62,40,63,69,61,76,56,w=4)
    L(GOLD[3],11,58,24,62,40,63,69,61,76,56,w=2)
    O(30,61,8,5,I)
    B(23,58,14,2,COSMOS[2]);B(26,63,8,2,ROSE[3])
    shield(27,49,17,10,9,INK,'sunny',AQUA[3])
    for u in (14,35):B(u,53,4,2,PINK)
    # Star maps and a revolving planetary rail.
    points=(41,37,49,33,57,39,69,37,74,41)
    L(COSMOS[4],*points)
    for x,y in zip(points[::2],points[1::2]):glint(x,y,1,W)
    for i in range(4):
        x=65+4*i;y=33+i*4
        stud(x,y,WHITE)
    wing(65,62,25+T,17+A*3,9,COSMOS,AQUA)
    panel(72,63,13,7,2,GOLD);B(76,65,5,2,W)
    if not broken:
        coords=[]
        for i in range(18):
            t=.9+i*.09
            coords.extend((52+round(53*cos(t)),53+round(34*sin(t)+9*cos(t))))
        L(I,*coords,w=4);L(GOLD[3],*coords,w=2);L(W,*coords)
        x,y=coords[12+A*2:14+A*2]
        dome(x,y,5,5,LILAC)
        glint(x-2,y-2,2,W)
        for x,y in ((12,32),(100,53)):
            sparkle(x+T,y+A,2,AQUA[3])

def turret(x,y,flip):
    """Two little clock houses flanking the final gate."""
    panel(x-9,y,19,40,5,WHITE)
    panel(x-12,y-4,25,9,3,GOLD)
    for u in (x-6,x+5):B(u,y+6,2,28,BRONZE[2])
    panel(x-4,y+7,9,16,4,INK)
    O(x,y+13,2,4,AMBER[3]);B(x-2,y+16,5,4,AMBER[2])
    B(x-3,y+15,7,1,BRONZE[0]);B(x,y+9,1,10,BRONZE[0])
    for i in range(2):panel(x-10,y+24+i*5,21,7,2,COSMOS)
    lined(COSMOS[2],x-11,y-4,x,y-22,x+11,y-4)
    P(COSMOS[3],x-8,y-5,x,y-20,x-2,y-5)
    L(GOLD[3],x-6,y-8,x+6,y-8,w=2)
    u=x+flip*(10+T);v=y-27+A
    lined(ROSE[2],x,y-27,u,v,u-3*flip,v+3,u,v+6,x,y-21)
    B(x-1,y-30,3,11,I);B(x,y-30,1,10,GOLD[3])
    bead(x,y-30,2,GOLD)
    dome(x,y+39,11,11,COSMOS)
    spring(x,y+39,8,BRONZE)

def clocktower():
    # The two flanking towers mechanically lower during a stagger.
    turret(19,40+A,-1);turret(90,42-A,1)
    # Pendulum and stepped foundations.
    panel(16,74,76,13,5,INK)
    panel(20,72,68,12,5,GOLD)
    for u in range(25,87,10):
        panel(u-3,75,7,13,3,COSMOS)
        B(u-1,78,3,6,AMBER[3])
    panel(18,85,73,8,3,WHITE)
    for u in (22,37,72,86):stud(u,89,GOLD)
    panel(29,37,50,46,7,COSMOS)
    for d in (1,-1):
        x=53+20*d
        panel(x-6,46,14,37,5,GOLD)
        B(x-3,51,5,24,BRONZE[0])
        B(x-2,52,3,21,AMBER[3])
        panel(x-6,71,14,10,3,WHITE)
        capbell(x+d*(5+A),61+T*d,6,GOLD)
    # A celestial orrery is built into the roof between two cat ears.
    u=54
    gear(u,33,23,BRONZE,14,A*pi/35)
    O(53,33,21,21,COSMOS[0])
    arc(53,33,20,20,GOLD[4],164,343,2)
    for s in (1,-1):
        x=53+s*19
        lined(WHITE[1],x+6*s,34,x+4*s,11,x,10,x-15*s,24,x-10*s,35)
        P(WHITE[3],x+4*s,27,x+2*s,12,x-s,12,x-10*s,23)
        P(COSMOS[2],x+2*s,24,x,15,x-8*s,23)
        L(ROSE[3],x,18,x-4*s,22,w=2)
        stud(x+2*s,26,GOLD)
    dome(52,34,25,17,WHITE,False)
    panel(30,25,42,21,9,COSMOS)
    Q(32,27,38,17,7,INK[0])
    for x in (40,60):
        eye(x,35,6,7,AMBER[3],'round',1 if x==40 else -1,True)
    for d in (1,-1):
        x=51+d*19
        for k in range(2):
            L(GOLD[3],x,37+k*3,x+9*d,35+k*7,w=2)
    L(ROSE[3],46,38,48,40,50,38,52,40,54,38,w=2)
    P(GOLD[3],48,35,52,35,50,38)
    # Crown, moving star, clock graduations under the outer bezel.
    lined(GOLD[2],42,21,41,12,48,15,53,9,59,15,65,11,63,21)
    L(GOLD[4],43,15,48,18,53,12,59,17,63,14,w=2)
    panel(42,19,22,6,2,GOLD);bead(53,19,5,ROSE)
    if not broken:glint(53+A,9+T,2,W)
    dome(54,61,20,20,INK,False)
    for i in range(12):
        a=i*tau/12
        u=54+round(18*sin(a));v=61+round(18*cos(a))
        if i%3==0:bead(u,v,2,GOLD)
        else:B(u-1,v-1,2,2,GOLD[3])
    tube(GOLD,2,54,80,54+2*T,86)
    bead(54+2*T,86,6,ROSE)
    if hot:
        for i in (9,99):
            sparkle(i,54+T,3,AMBER[3]);sparkle(i,68+T,2,W)

ARTISTS += [peacock,whale,clocktower]

if __name__=='__main__':
    tile('titans',6,len(ARTISTS),112,titan,100)

