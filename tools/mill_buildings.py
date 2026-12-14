"""Industrial Park | nine animated pixel workshops.

96 x 70 cells, one row for each industry. Columns 0..3 loop for
grade one, and 4..7 loop for grade two. The baseline is y=67.
Run with Python and Pillow. Only art/millworks.png is written.
"""
from math import sin, cos, pi, tau
import quest_art as q
from quest_art import canvas, B, D, L, Q, O, P, five, glint, mix
from quest_sprites import (I, W, S, M, Y, H, WHITE, BRONZE, ROSE, COSMOS,
    EMBER, arc, halo, gear, leaf, flower, paw, flame, tear, bead, lined,
    crescent, shadow, tile, ngon, bubble)
from titan_art import (ROSEWOOD, BISCUIT, JADE, SEA, LIME, INK, RUBY, LILAC,
    FROST, MINT, NOVA, COPPER, GOLD, AMBER, AQUA, dome, panel, stud, tube)
from quest_events_art import timber, window, roof
from mill_cards import (STEEL, RUST, BLUSH, PETROL, MOSS, AUBERGINE, PEARL,
    MINE, ore, ingot, wheel)

def building(k,j):
    global F,U,A,T
    U,F=divmod(j,4)
    A=(0,1,0,-1)[F]
    T=(1,0,-1,0)[F]
    WORKS[k]()
    shadow()

def wall(x,y,w,material,trim):
    a,b,c,e,z=material
    high=67-y
    Q(x,y,w,high,4,I);Q(x+1,y+1,w-2,high-2,3,b)
    B(x+2,y+3,w-5,high-7,c)
    B(x+3,y+3,2,high-8,e)
    for u in range(x+6,x+w-9,9):
        B(u,y+3,1,high-7,b);B(u+1,y+3,1,high-7,e)
    panel(x-1,60,w+2,7,2,trim)
    for u in (x+2,x+w-7):
        panel(u-1,y,7,62-y,2,trim)
        stud(u+2,55,BRONZE)

def door(x,y,w,pal,inside=INK[0]):
    panel(x-w//2,y,w,66-y,4,pal)
    Q(x-w//2+3,y+3,w-6,63-y,3,inside)
    B(x-w//2+3,y+7,1,58-y,pal[4])
    B(x-w//2+int(w*.65),y+15,2,2,GOLD[3])

def face(x,y,pal=BISCUIT,helmet=False,blink=True):
    for d in (-1,1):
        lined(pal[2],x+d*2,y-3,x+d*6,y-9,x+d*7,y)
        L(H,x+d*4,y-4,x+d*6,y-6)
    O(x,y,8,6,I);O(x,y,7,5,pal[2]);O(x,y+2,6,3,pal[4])
    for d in (-1,1):
        u=x+d*3
        if blink and F==3:B(u-1,y,3,1,I)
        else:
            B(u-1,y-2,2,4,I);D(u-1,y-2,W)
    B(x-1,y+2,2,1,ROSEWOOD[0])
    if helmet:
        O(x,y-6,7,4,I);O(x,y-6,6,3,GOLD[3])
        panel(x-8,y-7,17,5,2,COPPER);bead(x+2,y-6,2,AQUA)

def flag(x,y,cloth=ROSE):
    B(x-1,y,3,18,I);B(x,y,1,17,BRONZE[3]);bead(x,y,2,GOLD)
    u=x+13
    lined(cloth[1],x+1,y+1,x+8,y,u,y+2+A,u-4,y+5+A,u,y+9+A,x+7,y+8,x+1,y+9)
    P(cloth[3],x+2,y+2,x+8,y+1,u-1,y+2+A,u-5,y+5+A,x+7,y+4,x+2,y+6)
    B(x+5,y+2,2,4,cloth[4])

def light(u,v,pal,step=0):
    O(u,v,3,3,I);O(u,v,2,2,pal[2])
    if (step+F)%4 in (0,1):glint(u,v,3,pal[4])
    else:B(u-1,v-1,2,2,pal[3])

def smoke(x,y,pal=PEARL):
    for i in range(3):
        t=(i*4+F)%12;u=x+t//2+A;v=y-3-t
        r=4-t//5
        O(u,v,r,r,pal[0]);O(u,v-1,r-1,r-1,pal[2])
        B(u-1,v-2,2,1,pal[4])

def cog(x,y,r,pal=BRONZE,reverse=False):
    delta=F*pi/18*(-1 if reverse else 1)
    gear(x,y,r,pal,9,delta)
    O(x,y,r-5,r-5,INK[0])
    for i in range(3):
        a=i*tau/3+delta*3
        L(pal[2],x,y,x+round((r-4)*cos(a)),y+round((r-4)*sin(a)),w=2)
    stud(x,y,WHITE,3)

def mine():
    # Bowed pithead, working lift, and a little ore cart rolling on the rail.
    for x,y,r in ((20,51,15),(24,34,12),(45,48,19),(64,51,14),(75,56,11)):
        ore(x,y,r,MINE)
    for x,y,r in ((23,33,8),(16,51,7),(61,49,9),(74,56,6)):
        ore(x,y,r,RUST)
    top=13 if U else 20
    # A moving headframe extends above the mine at the second grade.
    if U:
        for u in (55,69):panel(u-3,12,7,44,2,STEEL)
        L(COPPER[3],56,16,69,27,56,39,69,51,w=2)
        panel(48,10,38,7,2,COPPER)
        flag(58,6,ROSE)
        y=35+5*A
        B(79,16,2,y-16,I);B(79,16,1,y-16,GOLD[3])
        wheel(79,16,6)
        ore(79,y,6)
        panel(71,y,17,11,3,STEEL);B(74,y+4,11,2,GOLD[3])
    panel(26,top+8,36,39-top//2,5,ROSEWOOD)
    Q(28,top+11,32,55-top,5,I)
    for u in (26,56):
        panel(u-2,top+6,9,60-top-4,3,COPPER)
        for v in (top+9,51):stud(u+2,v,STEEL)
    roof(19,top+12,48,12,RUST)
    panel(21,top+11,45,7,2,BRONZE)
    cog(43,top+6,9,STEEL if not U else GOLD)
    light(27,top+14,AMBER);light(58,top+14,AMBER,2)
    for u in (11,28,45,62,79):B(u,61,7,6,MINE[1])
    panel(7,59,81,6,2,STEEL)
    for u in (15,30,45,60,75):B(u,60,8,1,W)
    x=44+A*6
    for u in (x-9,x+9):wheel(u,58,5,STEEL)
    if U:ore(x+7,46,9)
    face(x-4,42+T,BISCUIT,True)
    panel(x-15,47,30,11,3,STEEL)
    panel(x-17,46,34,6,2,COPPER)
    paw(x,52,2,Y)
    ore(13,58,7);ore(76,59,8)
    if U:glint(75,56,2+A,W)

def cotton(x,y,s,p):
    leaf(x-4,y-3,5,LIME,-1);leaf(x+4,y-3,5,MOSS)
    L(MOSS[0],x,y,x+s,y-11,w=3)
    L(LIME[2],x,y-1,x+s,y-11)
    u=x+s;v=y-11
    for d in (-1,1):
        O(u+3*d,v,5,5,STEEL[0]);O(u+3*d,v,4,4,p[2])
    O(u,v-4,5,5,STEEL[0]);O(u,v-4,4,4,p[3]);O(u,v-1,6,4,p[3])
    L(p[2],u-5,v,u-3,v+2,u,v+2)
    D(u-2,v-5,W)

def farm():
    # The extra glasshouse and its second crop appear after expansion.
    if U:
        dome(67,34,18,20,SEAGLASS)
        for r in (8,15):
            arc(67,34,r,19,MINT[4],181,360,1)
        panel(48,32,39,27,4,JADE)
        for u in (52,61,70,79):B(u,36,5,17,SEAGLASS[4])
        flag(67,6,LIME)
    wall(17,30,43,CREAM,MOSS)
    P(MOSS[0],12,32,38,13,65,32)
    P(CREAM[2],17,31,38,16,60,31)
    L(MOSS[1],11,33,38,12,66,33,w=8)
    L(LIME[2],11,31,38,10,66,31,w=4)
    L(LIME[4],12,30,38,10,64,30)
    window(23,35,15,15,SEAGLASS)
    door(47,35,17,JADE)
    face(47,49+A,PEARL)
    panel(41,52,14,5,2,BRONZE)
    # Four-bladed irrigation fan.
    u=38;v=23
    for i in range(4):
        a=i*pi/2+F*pi/8
        def pt(rr,side):return u+round(rr*cos(a)-side*sin(a)),v+round(rr*sin(a)+side*cos(a))
        lined(LIME[1],*pt(3,-1),*pt(15,-4),*pt(15,3),*pt(5,2))
        L(LIME[4],*pt(4,0),*pt(14,-2),w=2)
    bead(38,23,4,GOLD)
    for u in (12,24,36,59,71,82):
        cotton(u,61,A+(1 if u%3 else -1),PEARL)
    if U:
        for u in (59,72):cotton(u,47,-A,PEARL)
        for i in range(2):flower(29+i*17,58,4,ROSE)
    panel(6,58,84,9,3,COPPER)
    for u in (12,28,63,80):B(u,59,4,7,BRONZE[3])
    paw(47,62,2,W)
    if U:glint(72+T,36,2,W)

def watermill():
    # A high sluice, animated stream and eight turning paddle buckets.
    if U:
        wall(12,21,34,CREAM,PETROL)
        roof(7,24,42,14,SEA)
        window(21,23,15,14,AMBER)
        flag(24,6,AQUA)
    wall(14,38 if not U else 33,48,SEAGLASS,SEA)
    roof(9,37,58,12,SEA)
    panel(12,37,48,6,2,STEEL)
    door(29,42,19,PETROL)
    face(29,53+T,BISCUIT)
    panel(20,55,18,7,2,COPPER)
    x=61;y=42
    if U:
        panel(71,15,12,43,4,PETROL)
        panel(55,14,31,9,3,COPPER)
        B(69,15,14,3,S)
    for u in range(10,88,10):
        O(u,62,6,4,SEA[0]);O(u,61,5,3,AQUA[1]);B(u-2+A,59,5,2,S)
    r=21 if U else 19
    for u in (56,69):L(BRONZE[0],u,43,u-4,64,w=6)
    O(x,y,r,r,COPPER[0]);O(x,y,r-2,r-2,GOLD[2]);O(x,y,r-4,r-4,PETROL[0])
    for i in range(8):
        a=i*pi/4+F*pi/16
        def pt(rr,s):return x+round(rr*cos(a)-s*sin(a)),y+round(rr*sin(a)+s*cos(a))
        L(COPPER[3],x,y,*pt(r,0),w=3)
        L(BRONZE[0],x,y,*pt(r-4,1))
        lined(SEA[2],*pt(r-4,-5),*pt(r+2,-4),*pt(r+2,4),*pt(r-4,5))
        L(AQUA[3],*pt(r,-3),*pt(r,3),w=2)
    dome(x,y,7,7,GOLD);bead(x,y,4,AQUA)
    for i in range(3):
        u=82+i*2;v=21 if U else 37
        L(SEA[1],u,v,87,60,w=4)
        L(AQUA[2],u,v,87,60,w=2)
        for j in range(3):
            t=(F*3+i*5+j*9)%26
            B(u+1,v+t,1,3,W)
    panel(8,61,81,6,2,SEA)
    for i in range(7):B(12+i*11+A,62,6,2,AQUA[3])
    for i in range(3):glint(70+6*i+A,58-(F+i*2)%7,1+i%2,W)

CREAM=('#91503f','#be7451','#f4c780','#ffe9a7','#fff5d3')
SEAGLASS=('#114763','#287e93','#4abbbb','#80e4db','#d9fef2')
WORKS=[mine,farm,watermill]

def chimney(x,y,pal,hot=False):
    panel(x-6,y,13,50-y,3,pal)
    for j in range(3):
        v=y+4+j*7
        panel(x-7,v,15,5,1,COPPER)
        B(x-3,v+4,7,2,EMBER[3] if hot else STEEL[3])
    panel(x-8,y-3,17,7,2,pal);B(x-6,y,13,2,I)
    if hot:
        flame(x,y-1,5+int(A>0),AMBER)
        glint(x+4,y-10+T,1,Y)
    else:smoke(x,y)

def steelworks():
    # Cats' ears form the fire door; the bellows add a second heat stage.
    if U:
        chimney(19,21,INK,False)
        chimney(75,20,RUBY,True)
        tube(COPPER,5,20,50,16,31,40,31)
        tube(COPPER,5,77,53,77,31,50,31)
    chimney(47,19 if not U else 14,INK,True)
    dome(47,43,28,22,RUBY)
    panel(17,39,60,23,7,INK)
    panel(16,31,62,11,3,COPPER)
    for u in range(23,76,9):
        Q(u,33,5,6,1,I);B(u+1,34,3,3,AMBER[2+(u+F)%3])
    panel(13,58,68,9,3,STEEL)
    for d in (-1,1):
        u=47+d*14
        lined(INK[0],u-d*10,45,u+d*4,32,u+d*7,56)
        P(GOLD[3],u-d*4,43,u+d*3,37,u+d*5,53)
    panel(29,40,37,22,7,RUBY)
    Q(32,43,31,16,5,I)
    for i in range(4):
        u=37+i*7
        flame(u,55,4+(i+F)%3,AMBER if i%2 else EMBER)
    for u in (39,47,55):B(u,43,2,16,INK[1])
    for u in (22,73):
        panel(u-4,44,9,12,3,COPPER)
        B(u-2,46,5,7,I)
        B(u-2,49-T,5,4+T,EMBER[3])
    if U:
        for u in (16,78):
            cog(u,47,8,STEEL)
            light(u,47,AMBER)
    ingot(27,59,9);ingot(64,60,8,AMBER)
    for j in range(4):
        u=28+13*j;v=26-(j*3+F*2)%11
        B(u+A,v,2,2,AMBER[3]);D(u+A,v,W)

def spool(x,y,pal):
    panel(x-6,y-10,13,21,3,COPPER)
    panel(x-7,y-7,15,15,4,pal)
    for i in range(4):
        v=y-5+i*3
        L(pal[1],x-5,v+2,x+5,v-1)
        B(x+A-3,v,3,1,pal[4])
    panel(x-8,y-11,17,5,2,BRONZE);panel(x-8,y+7,17,5,2,BRONZE)

def loom():
    # Stacked roof spindles feed a shuttle running across the loom.
    if U:
        wall(15,25,66,LILAC,COSMOS)
        for i,x in enumerate((24,48,72)):
            spool(x,17,(ROSE,LILAC,FROST)[i])
    else:
        wall(18,34,60,LILAC,COSMOS)
        for i,x in enumerate((30,65)):
            spool(x,25,(ROSE,LILAC)[i])
    roof(11,35,74,11,COSMOS)
    if U:roof(8,30,80,10,LILAC)
    panel(13,32,70,9,3,COPPER)
    panel(23,38,47,24,3,INK)
    for i in range(11):
        u=27+i*4
        B(u,39,3,21,(LILAC,ROSE,FROST)[i%3][3]);B(u,39,1,20,W)
    for y in range(50,61,3):
        B(28,y,38,3,LILAC[2]);B(31,y+1,31,1,LILAC[4])
    panel(22,48+T,49,5,2,GOLD)
    u=47+A*15
    lined(BRONZE[2],u-9,46,u-5,42,u+5,42,u+9,46,u+5,48,u-5,48)
    B(u-4,43,9,3,ROSE[3]);B(u-1,43,3,3,W)
    panel(32,56,29,11,3,LILAC)
    for j in range(4):
        u=35+j*7;L(PEARL[3],u,61,u+3,58,u+6,61,u+3,64,u,61)
    if U:
        cog(16,47,10,GOLD)
        spool(77,54,FROST)
        glint(16,43,2,W)
    else:cog(18,50,8,BRONZE)
    face(46,27+A,PEARL)
    B(36,31,21,3,BRONZE[3])

def jar(x,y,r,pal):
    panel(x-r//2-1,y-r-6,r+3,10,2,COPPER)
    dome(x,y,r,r,pal)
    O(x,y,max(2,r-2),max(2,r-2),pal[0])
    O(x,y+1,max(2,r-2),max(1,r-3),pal[2])
    arc(x,y,r-2,r-2,pal[4],184,288,2)
    B(x-r+3,y-2,2,4,W)
    glint(x+2,y+2+A,1,W)

def pigment():
    # A cat-eared retort and glass ink reservoirs. Condensate drips through
    # the brass swan-neck into small stoppered bottles at the sides.
    if U:
        for d in (-1,1):
            u=47+28*d
            tube(BRONZE,3,47,17,u,17,u,32)
            jar(u,36,9,NOVA if d==-1 else AQUA)
    else:tube(BRONZE,3,47,23,70,23,70,39)
    dome(47,44,24,21,JADE)
    for d in (-1,1):
        u=47+d*13
        lined(JADE[2],u-d*7,30,u+d*3,18,u+d*6,36)
        P(MINT[3],u-d*2,29,u+d*3,22,u+d*4,31)
    panel(36,11 if U else 17,23,21,4,JADE)
    y=8 if U else 14
    panel(34,y,27,9,3,COPPER)
    for u in range(39,57,5):B(u,y+2,2,4,GOLD[4])
    panel(32,y+8,31,7,2,GOLD)
    O(47,44,19,18,INK[0]);O(47,44,17,16,JADE[1])
    O(47,48,15,11,JADE[2]);O(47,44+A,16,5,MINT[2])
    arc(47,42,17,15,MINT[4],182,264,2)
    for i in range(5):
        u=34+i*7;v=52-(i*5+F*4)%20
        bubble(u,v,2+i%2,MINT)
        D(u-1,v-2,W)
    tear(48,47,7,MINT)
    panel(19,59,56,8,3,BRONZE)
    for d in (-1,1):
        u=47+28*d
        if U:tear(u,46+A,2,ROSE if d==-1 else AQUA)
        jar(u,56,9,BLUSH if d==-1 else AQUA)
    if U:
        for x in (29,65):light(x,40,AMBER)
        glint(47+T*6,13,2,W)

WORKS += [steelworks,loom,pigment]

def mechanism():
    # A mechanical clock with a pendulum below the rotating escapement.
    if U:
        wall(12,31,68,COPPER,INK)
        chimney(22,21,STEEL)
        chimney(73,22,INK)
    wall(20,31,55,COPPER,BRONZE)
    for u in (26,68):window(u-6,38,13,21,AMBER)
    panel(35,29,25,38,4,INK)
    Q(39,38,17,25,3,I)
    u=47+A*6
    L(BRONZE[1],47,36,u,57,w=4);L(GOLD[3],47,36,u,57,w=2)
    bead(u,57,6,GOLD)
    for sign in (-1,1):
        u=47+sign*(29 if U else 23)
        cog(u,47,12 if U else 9,GOLD if U else STEEL,sign==1)
        if U:
            cog(u,30,8,STEEL,sign<0)
            light(u,47,AQUA)
    r=19 if U else 16
    cog(47,28,r,COPPER)
    dome(47,28,r-4,r-4,GOLD)
    O(47,28,r-7,r-7,I);O(47,28,r-8,r-8,CREAM[4])
    for i in range(12):
        a=i*pi/6
        x=47+round((r-9)*cos(a));y=28+round((r-9)*sin(a))
        D(x,y,BRONZE[0])
    a=F*pi/2-.8
    L(I,42,25,47,28,47+round((r-10)*cos(a)),28+round((r-10)*sin(a)),w=2)
    O(47,28,1,1,ROSE[2])
    if U:
        glint(38,17,2,W)
        for x in (27,68):B(x-3,61,7,2,AQUA[3])
    else:
        for d in (-1,1):
            x=47+d*6
            O(x,12,7,6,I);O(x,12,6,5,GOLD[3]);O(x,12,3,2,I)

def embroidery():
    # Silk pagoda with a suspended needle, a gold hoop and a running stitch.
    if U:
        wall(15,31,65,PEARL,BLUSH)
        roof(12,30,72,13,BLUSH)
        for d in (-1,1):
            u=47+d*25
            B(u,31,2,11,I)
            bead(u,38+T*d,5,ROSE)
            B(u-1,43+T*d,3,7,GOLD[3])
        five(48,10,7,GOLD[1]);five(48,10,5,AMBER[3])
        glint(48,9,2,W)
    wall(24,32,48,BLUSH,AUBERGINE)
    roof(17,34,61,13,BLUSH)
    if not U:five(48,20,6,GOLD[2]);five(48,19,4,Y)
    L(AUBERGINE[0],13,29,19,35,76,35,82,29,w=5)
    L(GOLD[3],13,28,19,34,76,34,82,28,w=2)
    for x in (27,68):
        panel(x-4,36,9,23,3,BLUSH)
        B(x-2,38,2,18,PEARL[4])
    dome(48,45,19,18,GOLD)
    O(48,45,16,15,INK[0]);O(48,45,15,14,AUBERGINE[1])
    O(48,45,13,13,BLUSH[1])
    for i in range(12):
        t=i*pi/6
        x=48+round(12*cos(t));y=45+round(12*sin(t))
        B(x-1,y,2,1,BLUSH[4])
    five(48,45,11,BRONZE[0]);five(48,45,9,GOLD[3]);five(48,44,6,W)
    u=54+A*4;v=30+5*T
    L(I,u,v,u-7,v+19,w=4);L(WHITE[3],u,v,u-7,v+19,w=2)
    O(u,v,2,2,WHITE[4]);D(u,v,I)
    L(BLUSH[3],u,v,68,22+T,73,29,72,53,w=2)
    glint(u-5,v+16,2,W)
    spool(22,54,NOVA if U else BLUSH)
    spool(73,54,BLUSH)
    panel(31,60,34,7,2,AUBERGINE)
    for u in (37,48,59):glint(u,63,2,GOLD[3])

def star_tower():
    # A celestial armillary in two planes. Distant rings pass behind the
    # levitating core, and the near segments carry independent satellites.
    x=48;y=28+T*2
    def orbit(front,side):
        def point(i):
            a=i*tau/40
            dx=round((31 if U else 25)*cos(a))
            return x+dx,y+round(side*dx*.27+7*sin(a))
        pts=[]
        for i in range(21):pts.extend(point(i if front else i+20))
        for c,w in ((I,5),(GOLD[2],3),(GOLD[4],1)):
            L(c,*pts,w=w)
        if front:
            u,v=point((4+5*F)%20 if side==1 else (17-5*F)%20)
            bead(u,v,4,NOVA if side==1 else AQUA)
    for sign in (-1,1):
        u=x+sign*(29 if U else 23)
        if U:
            panel(u-6,31,13,33,3,COSMOS)
            q.crystal(u,35,27,I,SEA[2],AQUA[3],W)
            panel(u-8,33,17,6,2,GOLD)
            B(u-2,42,4,17,AQUA[2])
        else:
            q.crystal(u,60,24,I,COSMOS[2],FROST[3],W)
    panel(20,56,56,11,4,COSMOS)
    panel(26,48,44,13,4,INK)
    panel(31,42,34,12,4,SEA)
    for i in range(5):light(31+i*8,56,AQUA,i)
    for u in (28,68):stud(u,61,GOLD)
    panel(36,37,25,12,4,COSMOS)
    B(35,43,27,3,AQUA[3]);B(36,43,25,1,W)
    orbit(False,1)
    if U:orbit(False,-1)
    for i in range(8):
        t=i*pi/4+F*pi/16
        u=x+round(19*cos(t));v=y+round(19*sin(t))
        glint(u,v,1+i%2,AQUA[3] if i%2 else W)
    dome(x,y,16 if U else 13,16 if U else 13,COSMOS)
    O(x,y,12 if U else 10,12 if U else 10,SEA[1])
    O(x,y,10 if U else 8,10 if U else 8,AQUA[2])
    orbit(True,1)
    if U:orbit(True,-1)
    five(x,y,12 if U else 10,BRONZE[0]);five(x,y,10 if U else 8,GOLD[3])
    five(x,y-1,7 if U else 5,W)
    glint(x-2,y-4,3,W)
    if U:
        crescent(48,10+T,6,GOLD)
        for u in (10,86):glint(u,23+3*T,2,AQUA[4])

WORKS += [mechanism,embroidery,star_tower]

if __name__=='__main__':
    tile('millworks',8,len(WORKS),96,building,70)
