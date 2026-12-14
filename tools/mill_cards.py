"""The Brass Foundry | assembly cards and inventory emblems.
Each card is 128 x 78, and each transparent item is 32 x 32.
Run with Python and Pillow. Does not open or rewrite existing art.
"""
from math import cos, sin, tau, pi
from random import Random
import quest_art as q
from quest_art import B, D, L, Q, O, P, five, glint, mix, grad
from quest_sprites import (
    I, W, Y, H, S, WHITE, BRONZE, ROSE,
    COSMOS, EMBER, lined, bead, arc, paw, leaf, crescent,
    tear, shadow, flower, gear, tile, ngon)
from titan_art import (ROSEWOOD, BISCUIT, JADE, SEA, LIME, INK, RUBY, LILAC,
    FROST, MINT, NOVA, COPPER, GOLD, AMBER, AQUA, dome, panel, stud, tube)
from quest_events_art import timber

STEEL=('#262447','#424b76','#6b8bbb','#ace5f8','#f1ffff')
RUST=('#411b37','#82343c','#b94435','#e8773b','#ffb866')
BLUSH=('#761e60','#b83f83','#ea69b1','#ffacdc','#ffe6fd')
PETROL=('#142337','#14425a','#146076','#3b9eab','#9bfeeb')
MOSS=('#143945','#1b5c55','#318758','#66bd58','#ceff81')
AUBERGINE=('#221838','#40204b','#79234f','#bd4670','#ffb682')
PEARL=('#556386','#91a4c9','#cbd8e9','#edf9ff','#fffff6')
MINE=('#1f1834','#3a2a42','#67414a','#9d5e4c','#f0a254')

def ore(x,y,r,p=RUST):
    a,b,c,e,z=p
    def poly(s,*pts):
        return [round((y if i%2 else x)+v*r*s) for i,v in enumerate(pts)]
    outline=(-1,.2,-.67,-.63,-.13,-.96,.55,-.68,.97,-.05,.78,.62,.03,.85,-.74,.71)
    lined(a,*poly(1,*outline))
    P(c,*poly(.89,*outline))
    P(b,*poly(1,-.86,.25,-.31,-.16,.23,.13,.1,.71,-.68,.62))
    P(e,*poly(1,-.86,.12,-.59,-.56,-.13,-.85,.45,-.59,.26,-.18,-.19,-.32))
    P(z,*poly(1,-.61,-.49,-.12,-.82,.15,-.68,-.23,-.58))
    P(b,*poly(1,.32,-.13,.52,-.51,.83,.02,.67,.44,.34,.14))
    L(a,*poly(1,-.2,-.81,-.32,-.21,.22,.06,.37,.68))
    L(e,*poly(1,-.7,.24,-.38,.03,-.1,.16))
    D(x-r//3,y-r//2,W)

def ingot(x,y,r,p=STEEL):
    a,b,c,e,z=p
    def pts(*nums):
        return [round((y if i%2 else x)+u*r) for i,u in enumerate(nums)]
    lined(a,*pts(-1,.22,-.74,-.33,.21,-.74,.77,-.41,1,.23,-.01,.78,-.91,.53))
    P(c,*pts(-.88,.24,-.65,-.26,.2,-.65,.69,-.37,.55,.18,.02,.66,-.82,.46))
    P(b,*pts(-.15,.06,.69,-.3,.88,.19,.01,.64))
    P(e,*pts(-.66,-.25,.24,-.64,.66,-.34,-.13,.01))
    L(z,*pts(-.86,.2,-.65,-.26,-.13,.05,-.03,.52),w=2)
    L(e,*pts(.04,.08,.16,.38,.28,.31,.15,.04),w=2)
    L(z,*pts(-.44,-.35,-.05,-.17))
    L(a,*pts(-.75,-.27,-.13,.06,.66,-.3))

def cloth(x,y,pal,stars=False):
    a,b,c,e,f=pal
    # The textile unrolls toward the viewer. Its little tassels stay visible.
    lined(a,x-12,y-3,x+3,y-12,x+11,y-7,x+9,y+5,x+12,y+9,x-2,y+13,x-6,y+12)
    P(c,x-8,y-1,x+5,y-7,x+8,y+6,x+10,y+8,x-1,y+11,x-5,y+10)
    L(e,x+3,y-3,x+4,y+4,x+7,y+8,w=2)
    L(GOLD[3] if stars else f,x-4,y+9,x+9,y+6,w=2)
    L(b,x-2,y+2,x+9,y-4,w=2)
    O(x+5,y-6,6,6,a);O(x+5,y-6,5,5,e)
    P(c,x-10,y-3,x+3,y-11,x+9,y-5,x+8,y-2,x-4,y+6)
    L(f,x-7,y-3,x+4,y-9,w=2)
    L(e,x-6,y,x+7,y-7,w=2)
    O(x-6,y+2,6,6,a);O(x-6,y+2,5,5,e)
    arc(x-6,y+2,4,4,b,35,327,2)
    O(x-6,y+2,2,2,a);D(x-7,y+1,f)
    if stars:
        five(x+4,y-4,5,BRONZE[0]);five(x+4,y-4,4,Y)
        glint(x-5,y-7,2,W);glint(x+1,y+4,2,W)

def spring(x,y,r):
    coords=[]
    for j in range(46):
        angle=j*pi/12
        rr=2+round(r*j/45)
        coords.extend((x+round(rr*cos(angle)),y+round(rr*sin(angle))))
    for c,size in ((I,5),(BRONZE[1],3),(GOLD[3],2)):
        L(c,*coords,w=size)
    stud(x,y,WHITE,3)
    u,v=coords[-2:]
    panel(u-2,v-3,6,6,2,COPPER)
    glint(x+4,y-6,2,W)

def vapor(x,y,r=1):
    for u,v,s in ((-3,0,4),(1,-2,5),(4,0,3),(-1,-5,4)):
        O(x+u*r,y+v*r,s*r,s*r,STEEL[1])
        O(x+u*r,y+v*r-r,s*r-1,s*r-1,WHITE[3])

def goods(row,col):
    k=row*6+col
    if k==0:
        ore(13,14,11);ore(20,20,9);ore(8,22,5)
        glint(10,9,2,W)
    elif k==1:
        for x,y,r in ((15,10,7),(9,17,6),(22,16,6),(16,19,6)):
            dome(x,y,r,r,PEARL,False)
        for u,v in ((10,14),(17,12),(19,16)):O(u,v,4,4,PEARL[3])
        arc(21,15,6,6,PEARL[2],3,95)
        arc(10,14,6,5,PEARL[2],78,146);arc(16,12,6,5,PEARL[2],283,330)
        lined(LIME[2],4,21,10,21,17,25,15,27,8,26)
        lined(JADE[2],27,20,20,21,15,25,17,28,24,26)
        L(LIME[4],8,22,14,26);L(JADE[4],24,22,16,26)
        B(14,25,3,4,BRONZE[2]);D(15,25,W)
    elif k==2:
        lined(SEA[0],3,23,10,17,14,11,19,10,24,18,28,22,26,25,11,27)
        P(AQUA[2],5,22,11,18,16,12,20,14,22,20,27,22,24,24,9,25)
        P(AQUA[3],6,22,13,17,17,12,19,19,15,22)
        for x,y in ((10,21),(17,18),(21,23),(23,20),(11,24)):
            B(x,y,2,1,SEA[1]);D(x,y-1,W)
        for x,y,r in ((8,12,2),(22,6,3),(14,7,1),(24,15,1)):
            glint(x,y,r,AQUA[3]);D(x,y,W)
    elif k==3:
        ingot(16,16,13)
        glint(10,12,2,W);glint(23,7,2,S)
    elif k==4:
        cloth(16,15,LILAC)
    elif k==5:
        panel(6,11,21,17,5,JADE)
        panel(10,6,13,9,3,MINT)
        Q(8,13,17,12,3,JADE[0])
        Q(9,16,15,8,3,JADE[2]);B(10,16,12,2,MINT[3])
        B(9,14,3,8,WHITE[4]);B(10,15,1,4,AQUA[4])
        panel(11,3,11,8,2,BRONZE)
        B(10,10,13,2,GOLD[3])
        tear(18,19,4,MINT,False)
        glint(24,13,2,W)
    elif k==6:
        spring(15,16,10)
        for x in (7,13):O(x,6,3,3,I);O(x,6,2,2,GOLD[3]);D(x,6,I)
        B(9,8,2,5,GOLD[4])
    elif k==7:cloth(16,15,BLUSH,True)
    elif k==8:
        for j in range(6):
            a=j*pi/3
            u=16+round(10*cos(a));v=16+round(10*sin(a))
            ngon(u,v,4 if j not in (0,3) else 3,5,GOLD[2],a)
            glint(u,v,2,GOLD[4])
        dome(16,16,10,10,GOLD)
        O(16,16,8,8,COSMOS[0])
        O(16,16,7,7,SEA[2]);O(16,16,6,6,AQUA[2])
        five(16,16,6,AQUA[4]);glint(16,16,3,W)
    elif k==9:
        panel(4,4,24,24,6,GOLD)
        Q(7,7,18,17,4,BRONZE[0]);Q(8,8,16,15,4,GOLD[2])
        P(AMBER[3],9,15,10,10,14,12,18,12,22,10,23,15,22,19,18,21,13,21,10,19)
        for x in (13,19):B(x,15,2,3,BRONZE[0])
        D(16,18,BRONZE[1]);glint(8,8,2,W)
    elif k==10:
        vapor(16,11)
        panel(9,11,14,8,2,INK)
        panel(6,14,20,14,4,SEA)
        panel(5,23,22,5,2,COPPER)
        B(10,15,3,8,S)
        dome(18,17,6,6,GOLD)
        O(18,17,4,4,W);L(RUBY[1],18,18,20,14,w=2);D(18,18,I)
    else:
        lined(SEA[0],5,4,19,4,27,11,27,27,5,27)
        P(SEA[2],6,5,19,5,26,12,26,26,6,26)
        for j in range(4):B(8,10+4*j,16,1,SEA[1])
        for j in range(4):B(9+4*j,8,1,16,SEA[1])
        L(WHITE[3],8,21,8,14,15,9,22,14,22,21,8,21)
        B(14,16,4,6,W);B(9,24,11,1,S)
        lined(WHITE[3],19,4,19,12,27,12)
    shadow()

def shine(x,y,r,c):
    for a in range(1,r+1):
        alpha=.55*max(0,1-(a-1)/r)
        # An intentionally short palette for the bloom around lamps and metal.
        if a not in (r//3,2*r//3,r):continue
        for yy in range(max(0,y-a),min(78,y+a+1)):
            s=int(max(0,a*a-(y-yy)**2)**.5)
            for xx in range(max(0,x-s),min(128,x+s+1)):
                D(xx,yy,mix(q.img.getpixel((xx,yy))[:3],c,alpha))

def rays(x,y,pal):
    grad(0,0,128,78,[pal[0],pal[1],pal[2],pal[0]],2)
    for i in range(15):
        a=i*tau/15
        u=x+round(91*cos(a));v=y+round(91*sin(a))
        t=x+round(91*cos(a+.17));s=y+round(91*sin(a+.17))
        P(pal[2],x,y,u,v,t,s)
    for i in range(42):
        u=rand(1,126);v=rand(3,74)
        D(u,v,pal[3])

def industrial(pal):
    """Distant clockwork towers with warm lights behind the equipment."""
    for j in range(13):
        x=j*11-6;y=rand(21,44)
        B(x,y,13,78-y,pal[0]);B(x,y,13,2,pal[3])
        B(x+5,y-6,5,6,pal[0])
        for i in range(3):
            for d in (2,7):
                B(x+d,y+5+i*7,3,4,pal[2] if rand(0,3) else pal[4])
    for y in (52,65):
        B(0,y,128,6,pal[0]);B(0,y+1,128,1,pal[3])
        for u in range(-2,132,17):B(u,y+1,6,2,pal[1])

def fan(x,y,sign,pal):
    for j in range(4):
        u=x+sign*(52-4*j);v=y-24+12*j
        lined(pal[0],x+14*sign,y+j*4,u,v,u-5*sign,v+18-3*j,x+12*sign,y+17)
        P(pal[3],x+17*sign,y+2+j*4,u-sign*4,v+5,u-7*sign,v+14-2*j,x+15*sign,y+16)
        L(pal[4],x+18*sign,y+4+j*4,u-sign*5,v+7)

def badge(x,y,pal):
    O(x,y,34,34,I);O(x,y,32,32,pal[3]);O(x,y,30,30,pal[1])
    for i in range(16):
        u=x+round(28*cos(i*tau/16));v=y+round(28*sin(i*tau/16))
        O(u,v,1,1,pal[4])
    O(x,y,25,25,I);O(x,y,23,23,pal[0])
    arc(x,y,24,24,pal[2],212,322,1)
    arc(x,y,32,32,pal[4],195,265,2)

def wheel(x,y,r,p=STEEL):
    dome(x,y,r,r,p,False)
    O(x,y,r-2,r-2,INK[0])
    for i in range(4):
        a=i*pi/2+.45
        L(p[2],x,y,x+round((r-2)*cos(a)),y+round((r-2)*sin(a)),w=2)
    stud(x,y,GOLD,3)

def mini_cat(x,y,pal):
    for d in (-1,1):
        lined(pal[2],x+d*4,y-4,x+d*9,y-12,x+d*10,y+1)
        P(H,x+d*7,y-5,x+d*9,y-9,x+d*9,y-4)
    dome(x,y,10,8,pal,False)
    O(x,y+2,8,5,pal[4])
    for d in (-1,1):
        u=x+d*5
        O(u,y,1,2,I);D(u,y-1,W)
        B(u-1,y+3,3,1,H)
    L(I,x-3,y+3,x-1,y+4,x,y+3,x+1,y+4,x+3,y+3)
    B(x-1,y+1,3,1,ROSEWOOD[0])

def cart():
    # 0. A car carrying red ore breaks through a glimmering mineshaft.
    rays(65,38,MINE)
    for side in (-1,1):
        x=64+54*side
        for i in range(4):
            q.crystal(x+rand(-8,8),64,rand(14,36),MINE[0],RUST[1],RUST[3],RUST[4])
        timber(x-3,4,8,38,MINE)
        timber(x-13,6,30,9,MINE)
        fan(64,37,side,AMBER)
    for i in range(7):
        x=3+i*20
        P(MINE[0],x,78,x+6,63,x+14,63,x+12,78)
    B(0,64,128,6,I);B(0,65,128,3,STEEL[2]);B(0,65,128,1,W)
    for u in (49,78):wheel(u,58,8)
    for x,y,r in ((50,31,11),(67,23,13),(80,32,10)):ore(x,y,r)
    mini_cat(52,27,BISCUIT)
    panel(42,14,21,8,3,GOLD);B(45,13,15,3,AMBER[3]);bead(55,18,4,AQUA)
    lined(INK[0],35,34,92,34,86,56,42,56)
    P(STEEL[2],38,36,89,36,84,53,43,53)
    panel(34,31,60,8,3,COPPER)
    for u in (45,79):B(u,39,4,15,STEEL[0]);stud(u+2,45)
    panel(53,39,22,16,5,GOLD);paw(64,46,3,BRONZE[0])
    for i in range(5):
        u=rand(8,38);v=rand(48,63)
        B(u,v,rand(6,15),1,AMBER[3])
    shine(54,18,13,W);glint(54,18,3,W)

def conveyor():
    # 1. Polished brass wheels, planetary arms and a silver ingot on a belt.
    rays(65,47,PETROL)
    for x,y in ((11,14),(114,17),(13,67),(113,65)):gear(x,y,14,SEA,10)
    for d in (-1,1):fan(64,35,d,GOLD)
    for x in (43,85):
        panel(x-7,6,15,23,4,INK)
        for y in (11,16,21):B(x-4,y,9,2,AMBER[3])
        tube(COPPER,4,x,24,64+(x-64)//2,31)
        dome(x,23,7,7,GOLD);stud(x,23,WHITE,3)
    gear(64,25,17,GOLD,10,pi/10)
    O(64,25,9,9,I);O(64,25,7,7,PETROL[2]);paw(64,25,3,W)
    panel(18,47,92,22,10,INK)
    for x in range(30,102,17):
        wheel(x,58,8,GOLD)
    panel(15,43,98,8,3,COPPER)
    for u in range(19,112,9):
        L(GOLD[4],u+3,44,u,48,w=2)
    ingot(63,40,15)
    for side in (-1,1):
        x=64+side*37;v=31
        L(AQUA[3],x-5,v-5,x,v,x-5,v+5,w=3)
        L(W,x+2,v-5,x+7,v,x+2,v+5,w=2)
    glint(59,33,3,W)

def pressure():
    # 2. A copper pressure dial in a cloud of steam.
    rays(64,37,SEA)
    for x,y,r in ((9,14,2),(114,32,2),(18,52,2),(111,61,3)):
        vapor(x,y,r)
    for x in (18,108):
        tube(COPPER,6,x,77,x,54,x+(-8 if x>70 else 8),44,x+(-8 if x>70 else 8),35)
        panel(x-8,57,17,6,2,GOLD)
    badge(64,38,AQUA)
    panel(46,34,37,24,7,SEA)
    panel(44,50,41,8,3,BRONZE)
    for i in range(5):B(49+i*7,51,3,3,GOLD[4])
    dome(64,32,18,18,COPPER)
    O(64,32,15,15,I);O(64,32,13,13,W)
    arc(64,32,12,12,LIME[2],148,276,3)
    arc(64,32,12,12,EMBER[2],281,365,3)
    for j in range(8):
        a=2.62+j*.54
        L(INK[0],64+round(cos(a)*9),32+round(sin(a)*9),64+round(cos(a)*12),32+round(sin(a)*12))
    L(RUBY[1],60,36,72,23,w=3);stud(64,32,GOLD,3)
    for d in (-1,1):
        x=64+21*d
        panel(x-4,39,9,14,3,STEEL);B(x-2,42,4,7,AQUA[3])
    glint(70,20,3,W)

def sparks():
    # 3. Hot metal and an angled hammer silhouette above a shower of sparks.
    rays(62,48,AUBERGINE)
    for j in range(40):
        a=rand(-140,12)*pi/60;r=rand(22,67)
        x=64+round(cos(a)*r);y=47+round(sin(a)*r)
        dx=round(8*cos(a));dy=round(8*sin(a))
        L(EMBER[3],x,y,x+dx,y+dy,w=2);D(x,y,W)
    badge(64,38,EMBER)
    lined(INK[1],43,44,83,44,83,49,73,52,68,57,74,61,52,61,58,56,54,51,46,49)
    B(46,45,35,3,STEEL[2]);B(54,59,19,2,STEEL[3])
    ingot(60,43,10,AMBER)
    L(I,42,20,67,31,w=9);L(COPPER[2],42,20,67,31,w=6);L(GOLD[4],43,18,67,29,w=2)
    lined(STEEL[0],68,14,85,22,76,42,59,35)
    P(STEEL[2],69,16,82,22,74,37,62,33)
    P(WHITE[3],69,16,81,22,77,27,65,21)
    L(INK[0],62,33,75,38,w=2)
    for j in range(10):
        a=j*pi/5;r=rand(8,19)
        L(AMBER[3],64,40,64+round(r*cos(a)),40+round(r*sin(a)),w=2)
    shine(64,40,24,AMBER[3])
    glint(64,40,6,W)
    glint(82,19,2,W)

def recycle():
    # 4. A compact mint truck with a rotating scrap basket.
    rays(64,46,JADE)
    industrial(PETROL)
    for x,y in ((9,15),(118,12),(20,51),(105,42)):
        gear(x,y,9,MOSS,8);stud(x,y,BRONZE,3)
    badge(64,38,MINT)
    for u,v,r in ((50,33,8),(61,29,7)):
        gear(u,v,r,STEEL,7);stud(u,v,COPPER)
    panel(42,34,26,18,4,JADE)
    panel(40,32,30,6,2,MINT)
    panel(66,27,16,24,4,COPPER)
    panel(65,26,19,5,2,GOLD)
    Q(69,32,10,9,2,SEA[0]);B(71,32,7,6,AQUA[3]);B(71,32,3,4,W)
    panel(75,40,11,12,3,COPPER);B(81,42,4,4,Y)
    B(41,50,44,5,I);B(44,50,39,2,GOLD[3])
    for x in (51,75):wheel(x,54,6)
    L(MINT[4],49,47,53,40,57,40,61,47,49,47,w=2)
    P(MINT[4],47,41,50,46,53,43)
    P(MINT[4],58,41,62,44,63,39)
    for x in (16,104):
        arc(x,35,9,9,MINT[3],39,308,w=3)
        P(W,x+3,23,x+11,32,x+1,31)
    glint(82,42,3,W)

def greenhouse():
    # 5. A wind-up sprout under an arched, faceted glass canopy.
    rays(64,40,MOSS)
    O(104,18,10,10,LEMONY)
    for j in range(12):
        x=rand(0,127);y=rand(49,75)
        leaf(x,y,rand(6,11),LIME if j%2 else JADE,1 if j%2 else -1)
    for i in range(11):
        x=i*13+2;y=rand(59,74)
        flower(x,y,4,ROSE if i%2 else GOLD)
    for x,y in ((17,26),(111,39)):gear(x,y,11,JADE,9)
    badge(64,38,LIME)
    O(64,38,18,19,SEA[1]);O(64,38,16,17,PETROL[2])
    arc(64,37,18,19,MINT[3],181,359,w=2)
    arc(64,38,11,19,MINT[2],178,360,w=1)
    panel(42,48,44,10,3,BRONZE)
    for x in range(46,86,7):B(x,49,3,5,GOLD[3])
    L(LIME[0],64,50,64,31,w=5);L(LIME[3],64,50,64,31,w=3)
    leaf(56,32,8,LIME,-1);leaf(71,27,8,MINT)
    gear(64,45,10,GOLD,9)
    dome(64,45,5,5,LIME);glint(62,43,2,W)
    glint(76,22,2,W);glint(46,37,2,W)

def factory():
    # 6. Night shift lit by sawtooth windows and a silver moon.
    grad(0,0,128,78,[INK[0],COSMOS[1],DUSKBLUE,COSMOS[2]],2)
    for i in range(52):
        x=rand(2,125);y=rand(3,42)
        D(x,y,FROST[3])
        if i%11==0:glint(x,y,1,W)
    crescent(103,16,12,WHITE)
    industrial(COSMOS)
    for x in (13,112):
        panel(x-5,24,11,40,3,INK)
        for k in range(3):B(x-5,26+8*k,11,3,COSMOS[2])
        for k in range(3):
            for u in (x-3,x+1):B(u,49+k*4,2,2,GOLD[3] if (u+k)%3 else AMBER[4])
        vapor(x,18,1)
    badge(64,38,COSMOS)
    for x,h in ((72,15),(78,9)):
        panel(x-3,20,7,h+7,2,STEEL)
        B(x-3,21,7,3,EMBER[3])
    panel(43,35,41,21,3,COPPER)
    for x in (43,56,69):
        lined(INK[1],x,36,x+12,25,x+13,36)
        L(STEEL[4],x+1,35,x+11,26,w=2)
        P(GOLD[3],x+6,34,x+10,30,x+10,34)
        B(x+3,39,8,10,I)
        B(x+4,40,6,7,AMBER[3]);B(x+4,41,3,5,W)
        B(x+7,39,1,9,INK[1]);B(x+4,43,7,1,INK[1])
    B(44,53,38,2,INK[1]);B(48,54,32,1,GOLD[2])
    gear(64,51,8,STEEL);bead(64,51,3,AMBER)
    for x,y in ((48,42),(76,43),(13,52),(112,52)):shine(x,y,11,GOLD[3])

def stardust():
    # 7. A falling star sets a stamping ram in motion.
    rays(64,45,COSMOS)
    for i in range(28):
        x=rand(5,123);y=rand(5,70);s=rand(4,15)
        L(COSMOS[3],x,y,x+s,y-s)
        if i%2:glint(x,y,2,NOVA[3] if i%3 else W)
    for side in (-1,1):
        x=64+side*48
        five(x,43,10,GOLD[0]);five(x,43,8,GOLD[3]);five(x,43,5,W)
    badge(64,38,NOVA)
    panel(44,49,41,10,3,STEEL)
    panel(48,46,33,7,3,COPPER)
    for d in (-1,1):panel(62+d*15,24,6,24,2,STEEL)
    for j in range(3):
        panel(57,15+5*j,15,7,2,FROST if j!=1 else GOLD)
    panel(46,29,37,10,3,COSMOS)
    B(50,36,29,3,NOVA[3]);B(52,37,25,1,W)
    for j in range(10):
        a=j*tau/10;r=rand(11,19)
        L(AMBER[3],64,42,64+round(r*cos(a)),42+round(r*sin(a)),w=2)
    five(64,43,12,AMBER[1]);five(64,42,10,AMBER[3]);five(64,42,6,W)
    shine(64,42,24,W)
    glint(64,42,4,W)

LEMONY='#fff487'
DUSKBLUE='#5647b1'
CARDS=(cart,conveyor,pressure,sparks,recycle,greenhouse,factory,stardust)
ACCENTS=(GOLD,GOLD,AQUA,AMBER,MINT,LIME,FROST,NOVA)

def card(row,col):
    global rand
    rand=Random(4319+col*559).randint
    CARDS[col]()
    # Match the little bright rivets and 1px inset rails on the postal deck.
    p=ACCENTS[col]
    for x,y in ((17,15+col*4),(93,10),(110,53),(25,60),(43,23)):
        glint(x,y,2,W)
    B(0,0,128,2,I);B(0,77,128,1,p[3])
    for x in (1,126):
        B(x,2,1,74,p[3])
        for y in (3,72):B(x-1,y,3,3,p[4])

if __name__=='__main__':
    tile('millcards',8,1,128,card,78)
    tile('millgoods',6,2,32,goods)

