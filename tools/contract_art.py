"""Twelve contracts for the Midnight Freight League.

Build with Python and Pillow. All coordinates are native pixel sizes.
postcontract.png       128 x 72 per story, four columns and three rows.
postcontracticons.png   32 x 32 per stamp, six columns and three rows.
The last icon row has ordinary, bronze, silver, gold, star and red seal.
"""
from math import pi, cos, sin, tau
from random import Random

import quest_art as q
from quest_art import B, D, L, Q, O, P, five, glint, mix, grad
from quest_sprites import (
    I, W, Y, G, R, H, S, M, PINK, V, WHITE, BRONZE, LEMON, ROSE,
    COSMOS, SOOT, EMBER, lined, bean, bead, arc, paw, leaf, crescent,
    tear, bolt, disc, shadow, flower, gear, tile,
)
from quest_events_art import (
    DUSK, DELFT, JADE, PAPER, SCARLET, WATER, FROST, PURPLE, GOLD,
    light, window, timber, roof, lantern,
    kite, cat, pine, pocketwatch, hourglass,
)

AURORA = ['#fa5e72','#ff9741','#ffde56','#93ed68','#56eae4','#5c94ff','#c575ef']
SILVER = ('#2e3059','#657aa5','#96b2db','#d3e9f0','#ffffff')
COPPER = ('#652c43','#9f4940','#db7341','#f3ac70','#fff2b2')
PARCHMENT = ('#463441','#846864','#b3988e','#e6c797','#ffedc1')


def wax(x,y,r,pal=SCARLET):
    a,b,c,e,f=pal
    for n in range(10):
        u=x+round(r*.83*cos(n*pi/5));v=y+round(r*.83*sin(n*pi/5))
        O(u,v,max(1,r//3),max(1,r//3),b if n%2 else c)
    O(x,y,r-1,r-1,a);O(x,y-1,r-2,r-2,c);O(x,y,r-4,r-4,b)
    arc(x,y,r-3,r-3,e,176,320,w=1)
    paw(x,y,max(2,r//3),a);paw(x,y-1,max(2,r//3),f)
    glint(x-r//2,y-r//2,2,W)


def mail(x,y,w=11,p=PAPER,rainbow=False):
    a,b,c,e,f=p
    h=w*2//3
    Q(x-w-1,y-h-1,2*w+3,2*h+3,2,I)
    Q(x-w,y-h,2*w+1,2*h+1,2,c)
    if rainbow:
        for i,col in enumerate(AURORA):
            u=x-w+round(i*(2*w+1)/7)
            B(u,y-h,round((2*w+1)/7)+1,h*2+1,col)
    P(e,x-w+1,y+h-1,x,y-1,x+w-1,y+h-1)
    L(b,x-w+1,y+h-1,x,y-1,x+w-1,y+h-1)
    P(b,x-w+1,y-h+1,x+w-1,y-h+1,x,y+3)
    P(f,x-w+1,y-h,x+w-1,y-h,x,y+1)
    if rainbow:
        for j,col in enumerate(AURORA):
            B(x-w+1+j*3,y-h,3,2,col)
    bead(x,y+2,max(2,w//4),ROSE)


def beacon(x,y,r):
    # Three illuminated windows distinguish the beacon from the bell tower.
    a,b,c,e,f=BRONZE
    lined(a,x-r,y+r,x-r//2,y-r//2,x+r//2,y-r//2,x+r,y+r)
    P(c,x-r+2,y+r-1,x-r//2+1,y-r//2+1,x+r//2-1,y-r//2+1,x+r-2,y+r-1)
    P(f,x-r+2,y+r-1,x-r//2+1,y-r//2,x-1,y-r//2,x-2,y+r-1)
    B(x-r+3,y+r//4,r*2-5,3,b)
    Q(x-r//2-2,y-r,2*(r//2)+5,r//2+4,2,a)
    B(x-r//2,y-r+1,r+1,max(4,r//2),Y)
    B(x-r//4,y-r+1,r//2,r//2,W)
    P(a,x-r,y-r+1,x,y-r-5,x+r,y-r+1)
    P(c,x-r+3,y-r,x,y-r-4,x+r-3,y-r)
    Q(x-2,y+r-5,5,6,1,a);B(x-1,y+r-4,3,5,b)
    for j in (-1,1):
        L(f,x+j*(r//2+2),y-r+2,x+j*(r+4),y-r,w=2)


def beaker(x,y):
    # A tiny crystal goblet on a gold foot.
    lined(DELFT[0],x-10,y-11,x+10,y-11,x+8,y-1,x+3,y+5,x-3,y+5,x-8,y-1)
    P(S,x-8,y-9,x+8,y-9,x+6,y,x+3,y+3,x-3,y+3,x-6,y)
    P(WATER[2],x-6,y-4,x+7,y-4,x+4,y+1,x,y+3,x-5,y)
    B(x-8,y-11,17,2,W);B(x-6,y-8,2,7,W)
    L(W,x-5,y,x,y+3,x+5,y,w=2)
    Q(x-2,y+4,5,8,1,DELFT[0]);B(x-1,y+5,3,6,S)
    Q(x-8,y+10,17,4,2,BRONZE[0]);B(x-6,y+11,13,2,Y)
    glint(x+6,y-8,3,W);glint(x+1,y-2,2,W)


def cell(x,y,level):
    Q(x-5,y-12,11,5,2,I);B(x-3,y-11,7,3,Y)
    Q(x-9,y-9,19,22,2,I);Q(x-8,y-8,17,20,2,SOOT[2])
    Q(x-6,y-6,13,16,1,JADE[0])
    B(x-5,y+9-level,11,level,JADE[2])
    B(x-4,y+9-level,8,2,M)
    B(x-7,y-7,2,16,DELFT[3]);B(x-6,y+10,13,1,COPPER[3])
    bolt(x,y+1,7);glint(x-5,y-6,2,W)


def quill(x,y,blue=False):
    p=DELFT if blue else PURPLE
    a,b,c,e,f=p
    lined(a,x-9,y+8,x-7,y-2,x-3,y-8,x+2,y-11,x+12,y-12,x+11,y-5,x+6,y-3,x+10,y-2,x+3,y+2,x-1,y+1,x-2,y+5)
    P(c,x-8,y+7,x-6,y-2,x-2,y-7,x+6,y-10,x+10,y-11,x+9,y-6,x+3,y-3,x+7,y-2,x+2,y,x-2,y,x-3,y+4)
    L(e,x-6,y+3,x-2,y-6,x+6,y-9,w=2)
    L(G,x-11,y+12,x-3,y+3,x+7,y-7,w=3);L(W,x-11,y+11,x-3,y+2,x+7,y-8)
    P(BRONZE[0],x-12,y+13,x-10,y+6,x-6,y+9)
    B(x-10,y+9,1,2,Y)


def tracks(x,y,w,h):
    for j in range(5):
        yy=y+h//2-j*h//5;ww=w-j*(w-3)//5
        B(x-ww,yy,ww*2+1,3,DUSK[0]);B(x-ww+1,yy,ww*2-1,1,DUSK[3])
    for j in [-1,1]:
        x0=x+j*(w-3);x1=x+3*j
        L(I,x0,y+h//2+2,x1,y-h//2,w=5)
        L(SILVER[2],x0,y+h//2+2,x1,y-h//2,w=3)
        L(W,x0-1,y+h//2+1,x1-1,y-h//2)
    glint(x+w//2,y+4,2,W)


def sailboat(x,y,p):
    a,b,c,e,f=p
    lined(DUSK[0],x-13,y+4,x+13,y+4,x+8,y+11,x-8,y+11)
    P(c,x-11,y+5,x+11,y+5,x+7,y+9,x-7,y+9)
    B(x-9,y+5,19,2,f)
    B(x-2,y-10,2,15,DUSK[0]);B(x-1,y-10,1,15,Y)
    P(W,x-3,y-8,x-11,y+2,x-3,y+2)
    P(e,x,y-11,x+11,y+1,x,y+1)
    L(f,x+2,y-7,x+7,y,w=2)


def sack(x,y):
    p=('#683045','#99422c','#d8803b','#f5ad51','#ffe995')
    bean(x,y+4,11,9,p)
    lined(p[0],x-5,y-2,x-9,y-12,x-3,y-9,x+1,y-12,x+5,y-9,x+10,y-12,x+5,y-2)
    P(p[3],x-4,y-3,x-7,y-9,x-3,y-7,x+1,y-10,x+5,y-7,x+8,y-10,x+4,y-3)
    Q(x-8,y-5,17,5,1,SCARLET[0]);B(x-7,y-4,15,2,SCARLET[2])
    bead(x,y-3,3,BRONZE)
    mail(x,y+5,6)


def coupon(x,y):
    lined(BRONZE[0],x-13,y-9,x+13,y-9,x+13,y-4,x+10,y,x+13,y+4,x+13,y+9,x-13,y+9,x-13,y+4,x-10,y,x-13,y-4)
    P(Y,x-11,y-8,x+11,y-8,x+10,y-4,x+8,y,x+10,y+4,x+11,y+8,x-11,y+8,x-9,y,x-11,y-4)
    Q(x-8,y-6,16,13,2,BRONZE[1]);Q(x-7,y-5,14,11,2,PAPER[3])
    five(x-2,y,5,BRONZE[1])
    for j in range(-2,3):B(x+5,y+3*j,1,2,DUSK[1])
    glint(x-8,y-6,2,W)


def bell(x,y,r):
    a,b,c,e,f=BRONZE
    arc(x,y-r+2,r//3+1,r//2,a,180,360,w=4);arc(x,y-r+2,r//3+1,r//2,e,180,360,w=2)
    bead(x,y+r,max(3,r//3),BRONZE)
    Q(x-r,y-r,2*r+1,r*2,max(2,r*2//3),a)
    Q(x-r+1,y-r+1,2*r-1,r*2-2,max(2,r//2),c)
    Q(x-r+2,y-r+2,r+1,r*2-4,max(2,r//2),e)
    Q(x-r-2,y+r//2,2*r+5,5,2,a);B(x-r-1,y+r//2+1,2*r+3,2,Y)
    B(x-r+3,y-r+4,2,r-2,f);glint(x-r//2,y-r//2,2,W)
    if r>7:paw(x,y,3,b)


def rank(x,y,i):
    pal=[PARCHMENT,COPPER,SILVER,GOLD,('#312255','#5344b1','#499ffa','#6ff5ff','#fffbca')][i]
    a,b,c,e,f=pal
    ribbon=[DELFT,SCARLET,DELFT,PURPLE,ROSE][i]
    for j in (-1,1):
        P(ribbon[0],x,y+3,x+9*j,y+3,x+12*j,y+15,x+6*j,y+13,x+2*j,y+16)
        P(ribbon[2],x+2*j,y+4,x+8*j,y+4,x+10*j,y+13,x+6*j,y+11,x+3*j,y+14)
        L(ribbon[4],x+3*j,y+10,x+9*j,y+8)
    if i>=3:
        for j in [-1,1]:
            for n in range(3):
                u=x+14*j;v=y-8+4*n
                P(c,x+7*j,y-4,u,v,u-j*3,v+5,x+7*j,y+5)
                L(f,x+7*j,y-2,u-j*2,v+2)
    disc(x,y,11,pal);O(x,y-2,8,8,a);O(x,y-2,7,7,b)
    if i==0:paw(x,y-1,3,e)
    else:
        five(x,y-2,7,e);five(x,y-3,5,f);D(x,y-2,W)
        for j in range(i):
            xx=x+(j*2+1-i)*3
            bead(xx,y+8,2,pal)
    glint(x-6,y-8,2,W)
    if i==4:
        glint(x+9,y-10,3,W)
        glint(x-12,y+3,2,Y)
        for j in [-1,1]:D(x+j*2,y-12,W)


def album(x,y):
    Q(x-11,y-12,24,25,3,DUSK[0]);B(x-8,y+7,19,4,PAPER[3])
    Q(x-11,y-13,23,23,3,I);Q(x-10,y-12,21,21,2,DELFT[1])
    B(x-6,y-11,16,19,DELFT[2]);B(x-8,y-11,2,19,JADE[3])
    for u in (x-11,x+7):
        for v in (y-10,y+5):B(u,v,4,3,Y)
    mail(x+2,y-2,7)
    glint(x+7,y-7,2,W)


def stamp(row,col):
    id=row*6+col
    if id==0:
        gear(15,17,12,COPPER,10,.12)
        hourglass(16,15,8)
    elif id==1:beacon(16,17,9)
    elif id==2:beaker(16,15)
    elif id==3:cell(16,15,11)
    elif id==4:quill(16,16)
    elif id==5:tracks(16,15,13,22)
    elif id==6:mail(16,16,12,rainbow=True)
    elif id==7:
        crescent(12,10,8,LEMON)
        sailboat(17,17,FROST)
        glint(25,7,2,W)
    elif id==8:kite(16,16,13)
    elif id==9:sack(16,16)
    elif id==10:coupon(16,16)
    elif id==11:bell(16,16,9)
    elif id<16:rank(16,14,col)
    elif id==16:rank(16,14,4)
    else:
        for j in (-1,1):L(Y,16+9*j,3,16+2*j,16,16-9*j,29,w=3)
        wax(16,16,11)
    shadow()

def paper_bg(p):
    a,b,c,e,f=p
    grad(0,0,128,72,[a,b,c],2)
    for n in range(10):
        x=rand(-8,135);y=rand(-5,57)
        Q(x-7,y-5,15,10,2,mix(b,a,.25))
        L(mix(c,a,.55),x-6,y-4,x,y,x+6,y-4)
    for n in range(32):
        x=rand(0,127);y=rand(0,60)
        D(x,y,e)
        if n%8==0:glint(x,y,2,W)
    B(0,47,128,1,I)
    for y in [48,55,62,69]:
        B(0,y,128,7,DUSK[0]);B(0,y,128,6,DUSK[1]);B(0,y,128,3,DUSK[2]);B(0,y,128,1,DUSK[3])
        for n in range(5):B(rand(0,117),y+3,rand(3,12),1,DUSK[0])


def sky(k,x,y,count):
    a,b,c,sun=q.worlds[k][:4]
    grad(0,0,128,72,[a,b,c],2)
    for j in range(5,0,-1):
        O(x,y,8+2*j,8+2*j,mix(b,sun,.42-.065*j))
    O(x,y,9,9,sun);O(x-1,y-1,7,7,mix(sun,W,.5))
    if k in (2,9,11):O(x-3,y-3,8,8,b)
    for n in range(count):
        q.cloud(n*60+rand(-14,16),rand(8,24),rand(4,12),mix(a,b,.6),mix(b,c,.3),c)
    if k in (2,5,9,11):
        for n in range(48):
            u=rand(0,127);v=rand(0,54)
            if n%8==0:glint(u,v,1,W)
            else:D(u,v,W)


def street(k,sy=14,sx=95):
    sky(k,sx,sy,2)
    a,b,c,e=q.worlds[k][7],q.worlds[k][6],q.worlds[k][5],q.worlds[k][9]
    for u in range(-8,139,15):
        h=rand(9,23)
        Q(u,46-h,14,h,2,b);B(u+1,47-h,6,h,c)
        for v in range(49-h,43,6):
            B(u+2,v,3,3,e);B(u+8,v,3,3,a)
    B(0,45,128,27,a);B(0,46,128,4,c);B(0,51,128,2,e)
    for n in range(18):
        x=rand(-10,127);y=rand(55,70)
        B(x,y,rand(3,10),1,b)


def van(x,y):
    for dx in [14,61]:
        O(x+dx,y,10,10,I);O(x+dx,y-1,8,8,SOOT[1])
        O(x+dx,y-1,5,5,SOOT[3]);bead(x+dx,y-1,3,BRONZE)
    Q(x,y-35,46,32,4,I);Q(x+1,y-34,44,29,3,SCARLET[1])
    Q(x+2,y-33,42,25,3,SCARLET[2]);B(x+4,y-32,38,2,H)
    mail(x+22,y-21,12)
    lined(I,x+44,y-3,x+44,y-34,x+62,y-34,x+72,y-19,x+79,y-16,x+79,y-3)
    P(SCARLET[2],x+46,y-5,x+46,y-33,x+61,y-33,x+70,y-18,x+77,y-15,x+77,y-6)
    L(Y,x+2,y-8,x+76,y-8,w=2)
    lined(I,x+49,y-30,x+60,y-30,x+69,y-17,x+49,y-17)
    P(S,x+50,y-29,x+59,y-29,x+67,y-18,x+50,y-18)
    P(W,x+60,y-26,x+64,y-22,x+60,y-18,x+56,y-18)
    # An alert ginger driver, visible even in the reduced contract list.
    P(I,x+50,y-18,x+50,y-27,x+54,y-24,x+59,y-27,x+61,y-18)
    Q(x+51,y-24,9,6,2,"#ffa651");B(x+54,y-20,5,2,W)
    B(x+53,y-22,1,2,I);B(x+58,y-22,1,2,I)
    D(x+56,y-20,DUSK[1])
    B(x+48,y-15,7,2,DUSK[0])
    Q(x+74,y-15,7,6,2,I);B(x+75,y-14,5,3,Y)
    Q(x+71,y-7,10,5,2,SOOT[0]);B(x+72,y-6,8,2,WHITE[3])
    Q(x+47,y-38,15,5,2,I);B(x+49,y-37,11,3,G);B(x+50,y-37,9,1,Y)


def deadline():
    street(10)
    for n in range(12):
        x=rand(0,39);y=rand(15,67)
        B(x,y,rand(6,32),1,choice([PINK,W,Y]))
    O(66,62,44,3,SOOT[0])
    van(24,53)
    light(102,40,14,Y,.52)
    for j in (0,1,2):
        O(16-j*6,53+j*3,6-j,4-j,WHITE[2]);O(15-j*6,52+j*3,4-j,3-j,W)
    for x,y in [(21,10),(81,11)]:glint(x,y,2,Y)
    B(35,65,57,2,LEMON[3]);B(1,66,28,2,ROSE[3]);B(80,58,43,1,W)


def coastline():
    sky(2,104,18,1)
    for x in (8,28,68,104,123):
        P('#28316b',x-20,48,x,rand(22,42),x+15,48)
    grad(0,44,128,28,['#365fa6','#163b76','#171c47'],3)
    for _ in range(48):
        x=rand(0,127);y=rand(45,72)
        B(x,y,rand(1,8),1,choice([S,WATER[2],DELFT[2]]))


def beacon_relay():
    coastline()
    for x,r in [(15,7),(110,8)]:
        Q(x-r-6,43,r*2+12,9,4,SOOT[0]);beacon(x,44-r,r)
    for col,y in [('#f5aa59',14),('#ef6993',20),('#62e3f1',27)]:
        L(col,15,29,62,y,110,29,w=3)
        L(W,15,29,62,y,110,29)
    O(61,59,35,6,COSMOS[0]);O(61,57,29,6,SOOT[2])
    beacon(61,37,19)
    B(50,17,23,2,DUSK[0]);B(47,25,30,2,DUSK[0]);B(48,25,28,1,Y)
    for x in (55,65):B(x,18,2,7,DUSK[0])
    glint(61,21,3,W)
    for x in [50,69]:
        B(x,40,3,8,DUSK[0]);B(x,40,2,5,W)
    light(61,21,17,Y,.45)
    for x,y in [(20,24),(35,32),(90,20),(109,34)]:glint(x,y,3,W)


def wrapped():
    paper_bg(WATER)
    # Parcel on a wooden counter. Coloured tissue under a fragile porcelain cup.
    lined(I,27,27,37,13,86,13,100,24,96,53,28,55)
    P(DUSK[2],29,27,39,15,85,15,99,25,96,53,29,53)
    B(33,25,62,27,DUSK[0])
    for x,y,r in [(37,29,7),(48,23,8),(78,24,7),(86,31,9),(57,27,8),(44,42,9),(76,43,7)]:
        bean(x,y,r,r,WHITE)
    arc(79,29,9,7,I,w=5);arc(79,29,9,7,W,w=3)
    Q(45,18,34,31,7,I);Q(47,19,30,28,6,DELFT[3]);Q(48,20,26,22,6,W)
    O(62,19,17,6,DELFT[0]);O(62,19,15,4,W);O(63,20,12,3,DELFT[2])
    L(DELFT[2],48,28,62,26,76,28,w=2)
    paw(62,35,4,DELFT[2])
    for x in range(35,96,12):bean(x,44+rand(-4,3),7,6,WHITE)
    Q(26,42,74,21,2,I);B(28,43,70,18,DUSK[3]);B(33,43,6,18,PAPER[3]);B(86,43,6,18,PAPER[3])
    Q(48,44,27,17,2,DUSK[0]);B(49,45,25,15,PAPER[4])
    P(SCARLET[2],55,47,67,47,61,54);B(60,53,3,4,SCARLET[2]);B(56,57,10,1,SCARLET[2])
    cat(109,66,-1,3)
    glint(48,15,3,W);glint(80,26,2,W)


def battery():
    paper_bg(JADE)
    for x,y,r in [(27,21,13),(102,43,18),(99,11,9)]:
        gear(x,y,r,COPPER,9,.22*x)
        bead(x,y,r//3,SOOT)
        L(SILVER[1],x-r//4,y-r//4,x+r//4,y+r//4)
    Q(33,14,62,45,6,I);Q(34,15,60,43,5,SOOT[2])
    Q(36,17,56,39,4,SOOT[1])
    for j in range(3):
        x=43+20*j
        cell(x,34,[3,6,12][j])
        B(x-3,51,7,3,JADE[3] if j==2 else ROSE[2])
        D(x-2,51,W)
        for n in range(4):B(x+rand(-8,8),rand(22,45),2,1,DUSK[3])
    for col,w in [(I,6),(SCARLET[2],4),(H,1)]:L(col,93,27,105,21,119,29,105,56,97,61,87,61,w=w)
    L(Y,108,18,114,8,109,9,118,3,w=2)
    for x,y in [(96,15),(112,39),(65,16)]:glint(x,y,3,Y)
    cat(20,68,1,4)
    for _ in range(21):
        u=rand(40,90);v=rand(15,19)
        B(u,v,rand(1,4),1,choice([DUSK[3],PAPER[2]]))


def inkletter():
    paper_bg(PURPLE)
    window(9,4,40,34,FROST)
    window(79,6,40,31,FROST)
    for x,y in [(17,23),(34,16),(84,16),(91,28),(103,25),(108,16)]:
        L(DELFT[2],x,y,x+3,y-7,w=2)
        L(W,x,y,x+2,y-5)
    for x,y in [(16,42),(89,36)]:q.cloud(x,y,13,'#7560ac','#918dd7','#c7b6ee')
    lined(DUSK[0],33,15,91,7,100,53,47,65)
    P(PAPER[4],34,16,90,9,98,52,47,63)
    P(PAPER[3],34,16,38,15,51,62,47,63)
    for n in range(6):
        x=45+n*2;y=24+n*5
        for shift,width in [(0,13),(17,11)]:L(DELFT[1],x+shift,y,x+shift+width,y-2)
    for x,y,r in [(74,39,6),(66,47,3),(79,48,4),(85,39,2)]:
        O(x,y,r,r//2,PURPLE[0]);O(x-1,y-1,r-1,max(1,r//2-1),COSMOS[1]);D(x-1,y-2,W)
    quill(86,23)
    Q(19,48,23,18,5,I);Q(20,49,21,16,4,COSMOS[1]);B(22,51,6,8,DELFT[2])
    Q(23,43,14,8,2,I);B(24,44,12,5,PURPLE[2]);B(24,43,12,2,W)
    glint(24,52,3,W);tear(77,24,4,WATER)
    wax(98,49,7)


def rails():
    sky(5,104,15,1)
    for x in (6,16,28,86,105,122):
        q.crystal(x,62,rand(18,47),I,PURPLE[1],V,W)
    Q(36,4,59,46,16,COSMOS[0]);Q(39,7,53,43,15,PURPLE[1]);Q(43,11,45,39,14,I)
    for x in (37,91):
        B(x,18,4,39,DUSK[2]);B(x+1,18,1,33,Y)
    P(COSMOS[0],6,72,54,30,76,30,123,72)
    for n in range(7):
        y=31+n*n;w=12+n*6
        timber(64-w,y,w*2,3+n//2)
    for j in (-1,1):
        L(I,64+6*j,24,64+39*j,72,w=6);L(SILVER[2],64+6*j,24,64+39*j,72,w=4)
        L(W,64+6*j,24,64+39*j,72)
    for x in [48,79]:
        disc(x,55,7,COPPER)
    Q(40,26,48,28,4,I);Q(41,27,46,26,3,SCARLET[2])
    cat(66,42,1,0,False)
    timber(37,35,54,7,COPPER)
    Q(43,42,41,9,2,SCARLET[1]);B(45,44,38,4,Y)
    mail(64,44,10)
    for x in [43,84]:bead(x,43,4,LEMON);light(x,43,12,Y,.36)
    for x,y in [(35,53),(98,47),(108,65)]:glint(x,y,3,W)

def relay():
    sky(11,19,15,0)
    for j in range(7):
        arc(62,55,55-j*3,46-j*3,AURORA[j],180,360,w=3)
    for x,y in [(0,52),(20,54),(78,47),(114,53)]:
        q.cloud(x-20,y,19,PURPLE[1],PINK,PAPER[3])
    for n,col in enumerate(AURORA):
        u=12+n*17;v=44-round(27*sin(n*pi/6))
        p=[DUSK[0],I,col,col,W]
        mail(u,v,8,p)
        glint(u-4,v-4,2,W)
    mail(62,47,16,PAPER,True)
    cat(27,67,1,3);cat(97,67,-1,0)
    for x,y in [(16,34),(33,14),(95,30),(118,51),(82,46)]:glint(x,y,2,W)


def misty_port():
    coastline()
    for x in [25,98]:
        q.tower(x,43,18,5,COSMOS[0],DELFT[1],DELFT[2],Y)
    for x,y in [(-5,38),(65,40),(110,32)]:
        q.cloud(x-15,y,13,DELFT[0],DELFT[1],DELFT[2])
    for x in [10,117]:
        B(x,28,4,33,DUSK[0]);B(x+1,30,2,27,DUSK[1])
        lantern(x,32,5,LEMON);light(x,32,10,Y,.42)
    lined(I,26,43,105,43,95,56,39,56)
    P(DELFT[1],28,44,103,44,93,54,40,54)
    B(31,45,69,2,W);B(39,52,56,2,SCARLET[2])
    for x in range(47,94,12):O(x,49,2,2,Y)
    Q(41,27,45,16,3,I);B(43,28,41,14,DELFT[2])
    for x in range(45,83,9):
        B(x,31,7,8,DELFT[0]);B(x+1,32,5,6,Y);B(x+1,32,3,3,W)
    Q(37,24,52,6,2,I);B(38,25,50,3,SCARLET[2])
    Q(53,15,19,9,2,I);B(55,16,15,7,WATER[1]);B(56,17,13,3,S)
    B(76,12,7,13,SOOT[0]);B(78,13,3,10,SOOT[2])
    for x,y,r in [(80,10,4),(87,8,5),(93,5,7)]:
        O(x,y,r,r//2,DELFT[2]);O(x,y-1,r-1,r//2,DELFT[3])
    mail(41,34,8)
    for x,y,r in [(23,57,7),(40,60,12),(85,57,8),(109,55,12)]:
        q.cloud(x-5,y,r,DELFT[1],DELFT[2],DELFT[3])
    for j in range(7):
        x=35+rand(0,55);y=rand(59,70)
        B(x,y,rand(3,12),1,W)


def headwind():
    sky(0,34,15,2)
    for x in [0,52,88,113]:
        q.cloud(x-10,48+rand(-8,8),rand(11,19),FROST[2],FROST[3],W)
    for n in range(6):
        x=rand(8,98);y=rand(13,47)
        L(FROST[4],x,y,x+rand(6,14),y,x+rand(15,22),y-3)
    O(38,72,58,17,JADE[0]);O(42,68,50,11,JADE[2])
    for x in [6,20,54,67]:flower(x,62+rand(0,7),4,choice([ROSE,LEMON]))
    cat(34,65,1,5)
    L(I,40,58,46,47,57,42,61,35,77,30,86,23,w=2)
    L(W,41,58,47,47,58,42,62,35,78,30,87,23)
    lined(PURPLE[0],68,15,90,5,111,20,90,42)
    P(SCARLET[2],70,16,90,7,90,22)
    P(Y,90,7,108,20,90,22)
    P(S,70,16,90,22,90,40)
    P(ROSE[3],90,22,108,20,90,40)
    L(W,71,15,108,20,w=2);L(W,90,7,90,39,w=2)
    bead(90,20,4,BRONZE)
    L(SCARLET[0],90,41,103,44,119,40,123,31,w=3)
    L(Y,90,41,103,44,119,40,123,31)
    for x,y in [(100,43),(112,42),(123,33)]:
        P(R,x-3,y-4,x+3,y+4,x+3,y-4,x-3,y+4)
    leaf(14,30,5,JADE,-1);leaf(64,54,6,JADE,-1)
    glint(90,8,3,W);glint(109,19,2,Y)


def lost_mail():
    street(1,16,31)
    for x in (0,97):
        Q(x,9,30,41,2,I);B(x+1,11,28,37,DUSK[2])
        window(x+6,21,18,21,ROSE);roof(x-3,17,35,10,PURPLE)
    # A crossroads sign and a traveller trying to recover scattered letters.
    B(66,7,5,44,I);B(67,8,3,42,DUSK[2])
    for j,p in [(1,JADE),(-1,SCARLET)]:
        y=18+j*6
        lined(DUSK[0],68-j*11,y-4,68+j*14,y-4,68+j*21,y,68+j*14,y+4,68-j*11,y+4)
        P(p[2],68-j*9,y-3,68+j*13,y-3,68+j*18,y,68+j*13,y+2,68-j*9,y+2)
        L(W,68+5*j,y-1,68+12*j,y,68+5*j,y+1)
    cat(24,65,1,4)
    for x,y,w in [(29,16,8),(47,31,8),(99,55,9),(80,58,7),(39,57,5)]:mail(x,y,w)
    sack(58,49)
    for j in range(5):
        x=rand(85,114);y=rand(12,39)
        P(DUSK[0],x,y,x+5,y-1,x+6,y+3,x,y+6)
        P(PAPER[3],x+1,y,x+4,y,x+5,y+3,x+1,y+5)
        B(x+2,y+1,2,1,DUSK[1])
    for x,y in [(22,13),(46,34),(95,49)]:glint(x,y,2,Y)


def platform():
    sky(4,97,22,2)
    for i in range(2):
        for x in range(-15,140,29):
            y=rand(26,40)+i*9
            P([DUSK[2],DUSK[1]][i],x-34,55,x,y,x+34,55)
    for x in [1,16,24,111,122]:pine(x,54,rand(8,15),DUSK)
    B(0,54,128,18,DUSK[0])
    for j in range(9):
        x=5+j*15
        P(COPPER[1],x,54,x+6,54,x+15,72,x+3,72)
    for y in [57,67]:B(0,y,128,4,I);B(0,y,128,2,SILVER[2]);B(0,y,128,1,W)
    B(0,49,128,8,DUSK[0]);B(0,49,128,2,PAPER[3])
    for x in range(0,128,15):B(x,51,10,2,G)
    for x in (17,66):
        timber(x,13,7,36)
        L(DUSK[0],x-5,15,x+3,23,x+14,13,w=3)
    roof(5,15,77,9,DELFT)
    pocketwatch(44,24,9)
    timber(25,37,40,5)
    for x in (28,58):B(x,41,3,8,DUSK[0])
    B(95,11,3,38,SOOT[0]);B(83,11,14,2,SOOT[0])
    lantern(84,18,5,EMBER);light(84,19,13,Y,.33)
    coupon(95,44)
    for x,y in [(117,9),(110,14),(122,15)]:L(DUSK[0],x-2,y-1,x,y+1,x+3,y-1)


def pigeon(x,y,j):
    bean(x,y,9,6,WHITE)
    P(WHITE[1],x,y,x-11*j,y-11,x-10*j,y-4,x-14*j,y-5,x-7*j,y+3)
    P(WHITE[3],x,y,x-9*j,y-9,x-7*j,y-3,x-11*j,y-4,x-5*j,y+2)
    bean(x+6*j,y-5,5,5,WHITE)
    O(x+7*j,y-6,1,1,I);P(Y,x+10*j,y-6,x+15*j,y-5,x+10*j,y-3)
    B(x-2,y+5,2,3,G);B(x+2,y+5,2,3,G)


def finale():
    sky(9,103,14,3)
    for x in range(-10,141,18):
        q.tower(x,73,rand(7,23),6,COSMOS[0],COSMOS[1],COSMOS[2],Y)
    for x in (34,85):
        Q(x,15,12,46,2,I);B(x+2,18,8,40,BRONZE[1]);B(x+2,18,3,40,BRONZE[3])
        for y in [20,50]:timber(x-3,y,18,6,BRONZE)
    roof(22,19,85,13,SCARLET)
    timber(27,56,78,8,BRONZE)
    Q(62,2,6,10,2,BRONZE[0]);B(63,2,3,8,Y)
    bell(65,35,14)
    glint(60,26,3,W)
    arc(65,36,21,19,Y,330,388,w=2);arc(65,36,21,19,Y,150,208,w=2)
    pigeon(21,27,1);pigeon(108,47,-1);mail(96,47,6)
    for x,y in [(19,44),(112,22),(95,15),(42,33),(70,50)]:glint(x,y,2,Y)


STORIES = [
    deadline,beacon_relay,wrapped,battery,
    inkletter,rails,relay,misty_port,
    headwind,lost_mail,platform,finale,
]


def contract(row,col):
    global rand,choice
    i=row*4+col
    rng=Random(410500+73*i)
    rand=rng.randint
    choice=rng.choice
    STORIES[i]()


if __name__=="__main__":
    tile("postcontract",4,3,128,contract,72)
    tile("postcontracticons",6,3,32,stamp)
