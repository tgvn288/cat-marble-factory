"""Original pixel illustrations and keepsakes for Cat Paw Expedition.

Run with Python and Pillow. Each postcard is drawn at 160 x 80 without resampling.
The index of a story is twice the region plus the encounter number (0 or 1).
"""
from math import pi, sin, cos, tau
from random import Random

import quest_art as q
from quest_art import B,D,P,L,Q,O,mix,glint,five,grad
from quest_sprites import (
    I,W,Y,G,R,H,S,M,PINK,V, FAMS, BRONZE, WHITE, LEMON, ROSE, CATS, COSMOS, EMBER, SOOT,
    arc, halo, lined, leaf, paw, bead, flower, bean, ruby, capbell,
    crescent, disc, gear, snow, bubble, tear, flame, crown, shadow, tile,
)

DUSK = ('#392135','#693546','#995041','#d1864a','#f6bc75')
BREAD = ('#7b3540','#b36036','#e88c38','#ffc957','#fff3a2')
JADE = ('#194958','#1e7a6d','#39b884','#80df86','#d2f7ae')
DELFT = ('#35255b','#3d397e','#5282bf','#8fddf5','#e3ffff')
PAPER = ('#783d58','#ba6752','#e9a365','#ffe2a5','#fff7cc')
SCARLET = ('#532344','#942641','#dc414b','#fe7660','#ffb853')
WATER = FAMS[1]
WOODLAND = FAMS[2]
FROST = FAMS[3]
PURPLE = FAMS[5]
GOLD = FAMS[4]


def weather_vane(x,y,r):
    for n in range(4):
        a=n*pi/2+.22
        u=round(cos(a)*r);v=round(sin(a)*r)
        b,c,h=(JADE[1],JADE[2],JADE[4]) if n%2 else (G,Y,W)
        lined(b,x,y,x+u,y+v,x+u-v//2,y+v+u//2,x-v//2,y+u//2)
        P(c,x,y,x+u-1,y+v,x+u-v//2,y+v+u//2)
        L(h,x,y,x+round(.83*u),y+round(.83*v))
    bead(x,y,max(2,r//4),BRONZE)


def pawbun(x,y,r):
    for j in (-1,0,1):
        bean(x+j*r*3//4,y-r+abs(j)*2,r//3+1,r//3+2,BREAD)
    bean(x,y,r,r*2//3+1,BREAD)
    paw(x,y-1,max(2,r//3),BREAD[1]);paw(x,y-2,max(2,r//3),BREAD[4])
    for dx in (-r//2,r//3):B(x+dx,y+r//3,2,1,BREAD[3])


def lantern(x,y,r,pal=ROSE):
    a,b,c,e,f=pal
    for sign in (-1,1):
        Q(x-r//2-1,y+sign*(r+1)-2,r+3,5,1,DUSK[0])
        B(x-r//2,y+sign*(r+1)-1,r+1,2,G)
    bean(x,y,r,r+1,pal)
    for h in (-r//2,0,r//2):
        B(x-r+1,y+h,r*2-2,1,b)
        B(x-r+2,y+h+1,r*2-4,1,e)
    O(x,y,max(2,r//2),max(3,r//2+1),f)
    flower(x,y,max(2,r//2),LEMON)
    B(x-1,y+r+3,3,4,b);B(x,y+r+3,1,4,Y)


def tea(x,y,r):
    p=JADE
    bean(x,y,r,r*2//3,PAPER)
    Q(x-r//2,y+r//2,r+1,4,2,DUSK[0]);B(x-r//2+2,y+r//2,r-3,2,p[2])
    O(x,y-r//4,r,r//3,DUSK[0]);O(x,y-r//4,r-1,max(2,r//3-1),W)
    O(x,y-r//4+1,r-3,max(1,r//3-2),p[1])
    B(x-r//2,y-r//4,r,1,p[3])
    leaf(x,y+r//4,4,WOODLAND)
    for sign in (-1,1):
        u=x+sign*3
        L(W,u,y-r//2,u+2,y-r//2-4,u-1,y-r//2-7,u,y-r//2-10,w=2)


def mask(x,y,r):
    for j in (-1,1):
        for n in range(3):
            u=x+j*(r-n);v=y-r+n*4
            lined(PURPLE[1],x+j*4,y+1,u,v,u-j,v+6,x+j*6,y+6)
            L(PINK if n%2 else V,x+j*5,y,u-j*2,v+3,w=2)
        u=x+j*r//2
        O(u,y,6,6,BRONZE[2]);O(u,y-1,6,5,Y);O(u,y-1,5,4,PURPLE[1])
        P(W,u-j*4,y-2,u+j*4,y-3,u+j*2,y+1,u-j*2,y+1)
        P(I,u-j*3,y-2,u+j*3,y-2,u,y+1)
        bead(x+9*j,y+7,2,ROSE)
    P(Y,x-3,y,x,y+7,x+3,y)
    ruby(x,y-4,4,4)


def bookmark(x,y):
    lined(SCARLET[1],x-7,y-9,x+7,y-9,x+7,y+13,x,y+9,x-7,y+13)
    B(x-5,y-7,11,14,PURPLE[2]);B(x-4,y-7,9,13,PURPLE[0])
    Q(x-9,y-11,19,5,2,DUSK[0]);B(x-8,y-10,17,2,Y)
    crescent(x,y,5,LEMON);glint(x+2,y-2,2,W)
    L(Y,x-5,y+10,x,y+7,x+5,y+10)


def orb(x,y,r):
    bean(x,y,r,r,WATER)
    O(x,y,r-2,r-2,S);O(x+2,y-1,r-4,r-4,WATER[2])
    O(x-2,y-3,r//2,r//3,WATER[4])
    arc(x,y,r-1,r-1,W,180,246,w=2)
    for j in (-1,1):
        L(DUSK[0],x+j*3,y-r,x+j*(r-1),y,x+j*3,y+r,w=3)
        L(Y,x+j*3,y-r,x+j*(r-1),y,x+j*3,y+r)
    Q(x-4,y-r-3,9,5,1,DUSK[0]);B(x-3,y-r-2,7,2,G)
    arc(x,y-r-3,3,3,Y,180,360,w=2)
    glint(x-r//2,y-r//2,3,W)


def wind_chime(x,y,r):
    L(DUSK[0],x,y-r-4,x,y+11,w=3);L(Y,x,y-r-4,x,y+11)
    for j in (-1,1):
        xx=x+j*(r-2)
        L(PAPER[3],xx,y,xx,y+8,w=2)
        tear(xx,y+9,3,WATER)
    bean(x,y-2,r,7,ROSE)
    Q(x-r-2,y,r*2+5,5,2,ROSE[0]);B(x-r-1,y+1,r*2+3,2,ROSE[3])
    for j in (-1,0,1):
        L(W,x+j*3,y-7,x+j*6,y-1,w=2)
    bead(x,y+11,4,BRONZE);glint(x-1,y+9,2,W)


def brass_bell(x,y,r):
    arc(x,y-r+1,4,5,I,180,360,w=5);arc(x,y-r+1,4,5,Y,180,360,w=2)
    bean(x,y,r,r-1,BRONZE)
    Q(x-r-2,y+2,2*r+5,5,2,BRONZE[0]);B(x-r,y+3,2*r+1,2,Y)
    capbell(x,y+8,max(3,r//3),BRONZE)
    B(x-r+1,y-2,2*r-2,3,JADE[0]);B(x-r+2,y-2,2*r-4,1,M)
    ruby(x,y-1,4,1)


def hourglass(x,y,r):
    for j in (-1,1):
        yy=y+j*(r-1)
        lined(DELFT[2],x,y-j,x-r+2,yy,x+r-2,yy)
        P(DELFT[3],x,y,x-r+4,yy-j,x+r-4,yy-j)
        if j==-1:P(Y,x-4,y-6,x+4,y-6,x,y)
        else:P(Y,x-6,y+7,x,y+3,x+6,y+7)
        B(x-r+2,y-r,2,2*r,G);B(x+r-3,y-r,2,2*r,G)
        Q(x-r,y+j*r-2,2*r+1,5,2,DUSK[0]);B(x-r+1,y+j*r-1,r*2-1,2,G)
        B(x-r+2,y+j*r-1,r,1,W)
    B(x,y,1,5,Y);glint(x-4,y-3,2,W)


def mine_lamp(x,y,r):
    arc(x,y-r+1,r-3,6,I,180,360,w=5);arc(x,y-r+1,r-3,6,G,180,360,w=2)
    Q(x-r+1,y-r,2*r-1,r*2,2,DELFT[0])
    B(x-r+3,y-r+2,r*2-6,r*2-5,PURPLE[1])
    for j in (-1,1):
        yy=y+r*j
        Q(x-r-1,yy-2,r*2+3,5,2,DUSK[0]);B(x-r,yy-1,r*2+1,2,G)
        B(x-4,yy-1,7,1,Y)
        L(PAPER[4],x+(r-2)*j,y-r+2,x+(r-2)*j,y+r-2)
    q.crystal(x,y+r-2,r*2-3,PURPLE[0],PURPLE[2],V,W)
    glint(x-3,y-2,3,W)


def fork(x,y):
    for c,w in [(I,7),(DELFT[2],5),(S,3),(W,1)]:
        L(c,x-7,y-10,x-7,y,x,y+5,x+7,y,x+7,y-10,w=w)
        L(c,x,y+5,x,y+12,w=w)
    for j in (-1,1):
        ruby(x+j*7,y-10,4,4)
        B(x+11*j,y-6,2,6,V)
    bead(x,y+4,4,PURPLE);glint(x-2,y+2,2,W)


def stamp(x,y):
    Q(x-11,y-12,23,25,2,W)
    for j in (-1,1):
        for n in range(-2,3):
            O(x+j*11,y+4*n,1,1,I);O(x+n*4,y+j*12,1,1,I)
    B(x-8,y-9,17,19,DELFT[1]);B(x-7,y-8,15,17,DELFT[3])
    for v in [y-7,y-3,y+1]:
        P(JADE[0],x-6,v+5,x,v,x+6,v+5)
        P(W,x-4,v+3,x,v,x+4,v+3)
    B(x-1,y+6,3,3,DUSK[0]);glint(x+5,y-5,2,W)


def silverfish(x,y,r):
    lined(DELFT[1],x+3,y,x+r+2,y-7,x+r,y,x+r+2,y+7)
    P(S,x+4,y,x+r,y-4,x+r-2,y,x+r,y+4)
    P(DELFT[2],x-5,y-5,x+3,y-11,x+6,y-3)
    bean(x-3,y,r-2,r//2+1,WHITE);O(x-4,y+1,r-5,r//3,W)
    for j in range(3):L(DELFT[2],x-1+j*2,y-4,x-3+j*2,y-1,w=2)
    O(x-8,y-1,2,2,I);D(x-9,y-2,W)
    glint(x+2,y-6,3,W)


def bucket(x,y,r):
    lined(DUSK[1],x-r,y-r//2,x+r,y-r//2,x+r-2,y+r,x-r+2,y+r)
    for n in range(4):
        u=x-8+n*4
        B(u,y-2,3,r+1,DUSK[3]);B(u,y-2,1,r+1,PAPER[3])
    B(x-r+1,y+5,2*r-2,3,JADE[0]);B(x-r+1,y+5,2*r-2,1,M)
    O(x,y-r//2,r,4,DUSK[0]);O(x,y-r//2,r-1,3,PAPER[3]);O(x,y-r//2,r-3,2,S)
    L(DUSK[0],x-7,y-4,x+4,y-12,w=4);L(PAPER[2],x-7,y-4,x+4,y-12,w=2)
    O(x+5,y-11,4,3,DUSK[1]);O(x+5,y-12,3,2,PAPER[3])


def cat_mug(x,y):
    arc(x+8,y+1,6,6,I,w=5);arc(x+8,y+1,6,6,EMBER[2],w=3)
    Q(x-10,y-6,20,17,4,SCARLET[0]);Q(x-9,y-5,18,14,3,SCARLET[2])
    O(x,y-6,10,4,SCARLET[0]);O(x,y-6,9,3,SCARLET[4]);O(x,y-5,8,2,DUSK[0])
    for j in (-1,1):
        P(EMBER[2],x+j*4,y-4,x+j*8,y-13,x+j*10,y-5)
        O(x+j*4,y+1,1,2,W);L(W,x+6*j,y+4,x+9*j,y+3)
    O(x,y+4,2,1,Y);glint(x-8,y-7,2,W)


def anemone(x,y,r):
    for j in range(-3,4):
        u=x+j*max(3,r//4);v=y-r+abs(j)*3
        for col,w in [(PURPLE[0],5),(ROSE[2],3),(PINK,1)]:
            L(col,x,y+r//2,u+1,y-3,u-1,v+4,u,v,w=w)
        O(u,v,2,2,M);D(u-1,v-1,W)
    Q(x-r+2,y+r//3,r*2-3,r//2+2,3,DELFT[1])
    for j in (-1,0,1):
        O(x+4*j,y+5,3,3,JADE[2]);O(x+4*j,y+4,2,2,M)
    glint(x,y-5,2,W)


def compass(x,y,r):
    arc(x,y-r,3,4,G,180,360,w=2);disc(x,y,r,BRONZE)
    O(x,y-2,r-3,r-3,DELFT[0])
    for n in range(8):
        ang=tau*n/8
        B(x+round((r-5)*cos(ang)),y-2+round((r-5)*sin(ang)),2,2,Y)
    P(R,x-4,y-4,x+6,y-10,x+3,y+1)
    P(W,x-4,y-4,x-6,y+6,x+3,y+1)
    bead(x,y-2,2,BRONZE);glint(x-6,y-9,2,W)


def rainbow_seed(x,y):
    for j in (-1,1):leaf(x+6*j,y-5,7,WOODLAND,j)
    bean(x,y+5,9,8,BRONZE)
    for j,c in enumerate([R,Y,M,S,V]):arc(x,y+5,8-j,8-j,c,185,370)
    glint(x-4,y+1,2,W);glint(x+1,y+6,2,Y)


def kite(x,y,r):
    lined(DELFT[0],x-r,y-r//2,x-2,y-2,x,y-r,x+2,y-2,x+r,y-r//2,x+r//2,y+2,x,y+5,x-r//2,y+2)
    for j in (-1,1):
        P(SCARLET[2],x,y,x+j*(r-2),y-r//2+2,x+4*j,y+2)
        L(Y,x+j*(r-2),y-r//2+1,x+j*4,y+1,w=2)
        L(PINK,x+j,y+4,x+4*j,y+8,x+6*j,y+7,x+8*j,y+10,w=2)
    B(x-1,y-5,3,10,W);bead(x,y-5,2,LEMON)


def pocketwatch(x,y,r,hour=10,minute=5,face=W):
    arc(x,y-r-1,4,4,BRONZE[2],180,360,w=3)
    disc(x,y,r,BRONZE);O(x,y-2,r-3,r-3,face)
    for n in range(12):
        ang=tau*n/12
        u=x+round((r-5)*cos(ang));v=y-2+round((r-5)*sin(ang))
        D(u,v,DUSK[0])
        if r>=12 and n%3==0:B(u-1,v-1,2,2,DUSK[1])
    for turn,extent in [(hour/12,.48),(minute/60,.66)]:
        ang=tau*turn
        L(DUSK[0],x,y-2,x+round(sin(ang)*r*extent),y-2-round(cos(ang)*r*extent),w=2)
    bead(x,y-2,2,BRONZE)


def ticket(x,y):
    lined(BRONZE[1],x-13,y-7,x+13,y-7,x+13,y-2,x+10,y,x+13,y+2,x+13,y+8,x-13,y+8,x-13,y+2,x-10,y,x-13,y-2)
    B(x-10,y-5,21,12,Y);B(x-9,y-4,18,10,BRONZE[2]);B(x-8,y-3,16,8,Y)
    for j in range(-2,3):B(x+4,y+j*3,1,2,DUSK[0])
    five(x-2,y+1,5,DUSK[0]);glint(x-8,y-5,2,W)
    B(x+6,y-2,2,6,DUSK[0])


def starbottle(x,y):
    bean(x,y+3,9,9,DELFT);O(x,y+4,7,6,PURPLE[1])
    Q(x-4,y-10,9,10,1,DELFT[0]);B(x-3,y-9,7,8,DELFT[3])
    Q(x-5,y-12,11,5,1,DUSK[0]);B(x-4,y-11,9,2,G)
    L(Y,x-5,y-5,x+6,y-5,x+10,y-2,w=2)
    five(x,y+3,6,Y);glint(x-2,y+1,2,W);glint(x+10,y-6,2,W)


def baby_whale(x,y):
    p=COSMOS
    P(p[0],x+2,y+4,x+6,y-2,x+5,y-10,x+10,y-6,x+13,y-11,x+13,y-3,x+7,y+3)
    L(p[3],x+3,y+3,x+11,y-4,x+12,y-8,w=2)
    bean(x-2,y,10,8,p);O(x-3,y+4,7,3,S)
    O(x-7,y,2,2,I);D(x-8,y-1,W)
    P(p[2],x-1,y+2,x+5,y+2,x+7,y+7)
    five(x,y-3,4,Y);glint(x-2,y-4,2,W)
    crown(x-4,y-6,4)

KEEPSAKES = [
    (weather_vane,16,16,11), (pawbun,16,19,11),
    (lantern,16,14,9), (tea,16,19,11),
    (mask,16,17,12), (bookmark,16,16),
    (orb,16,19,10), (wind_chime,16,15,9),
    (brass_bell,16,15,9), (hourglass,16,16,11),
    (mine_lamp,16,17,9), (fork,16,16),
    (stamp,16,16), (silverfish,16,17,11),
    (bucket,16,17,10), (cat_mug,15,16),
    (anemone,16,16,12), (compass,16,18,12),
    (rainbow_seed,16,15), (kite,16,16,13),
    (pocketwatch,16,18,11), (ticket,16,16),
    (starbottle,16,16), (baby_whale,15,17),
]


def squad(i):
    p=[JADE,WATER,EMBER,PURPLE][i]
    a,b,c,e,t=p
    for j in (-1,1):
        P(a,16,12,16+13*j,7,16+12*j,17,16+15*j,22,16+5*j,21,16,27)
        L(c,16+10*j,13,16+10*j,18,16+12*j,20,w=2)
    disc(16,17,11,BRONZE);O(16,15,8,8,b)
    if i==0:
        O(15,12,5,5,Y);O(15,11,4,4,W)
        L(e,8,13,14,14,19,13,21,15,w=2)
        leaf(16,17,6,WOODLAND)
    if i==1:
        O(16,15,8,8,WATER[0])
        P(W,8,19,11,13,15,11,20,13,16,14,14,17,17,19,21,18,23,21)
        O(18,14,3,3,S);glint(14,10,2,W)
        L(e,9,20,14,18,19,20,22,18,w=2)
    if i==2:
        O(16,15,8,8,ROSE[2]);O(16,15,5,5,Y)
        for j in range(3):B(9+j,15+j*2,14-j*2,1,ROSE[0])
        O(10,17,2,2,ROSE[3]);O(13,18,3,1,ROSE[3])
    if i==3:
        O(16,15,8,8,COSMOS[1])
        crescent(16,14,6,LEMON);five(18,12,5,Y);glint(20,9,2,W)
        L(S,9,19,14,19,23,14)
    bead(16,25,3,p)


def signpost(x,y):
    Q(x-2,y-12,6,27,1,DUSK[0]);B(x-1,y-11,3,24,DUSK[3])
    for j in [-1,1]:
        v=y+j*5
        lined(DUSK[0],x-10*j,v-4,x+8*j,v-4,x+13*j,v,x+8*j,v+4,x-10*j,v+4)
        P(PAPER[3] if j==1 else JADE[2],x-9*j,v-3,x+7*j,v-3,x+10*j,v,x+7*j,v+2,x-9*j,v+2)
        B(x-6,v-2,11,1,W);O(x+4*j,v,1,1,DUSK[0])
    leaf(x-5,y+10,4,WOODLAND,-1)


def journal(x,y):
    Q(x-11,y-11,22,24,3,DUSK[0]);Q(x-10,y-10,20,22,2,PAPER[3])
    Q(x-11,y-13,22,23,3,DUSK[0]);Q(x-10,y-12,20,20,2,EMBER[1])
    B(x-6,y-11,15,18,EMBER[2]);B(x-8,y-11,2,19,DUSK[1])
    P(Y,x+2,y+8,x+6,y+8,x+6,y+13,x+4,y+11,x+2,y+13)
    paw(x+1,y-1,4,Y);glint(x+6,y-7,2,W)


def route(i):
    if i==0:
        lined(JADE[0],4,8,16,3,28,8,26,20,16,29,6,20)
        P(JADE[3],6,9,16,5,26,9,24,19,16,26,8,19)
        P(JADE[1],8,10,16,6,24,10,22,18,16,24,10,18)
        L(W,10,14,15,18,22,11,w=3)
    if i==1:
        for j in (-1,1):
            P(EMBER[1],6,17,12,11,21,18,25,23,28,30,17,25)
            L(Y,8,18,18,21,24,27)
        ruby(17,14,11,0);glint(13,9,3,W)
    if i==2:
        for x,y,p in [(10,19,DELFT),(21,18,PURPLE),(16,12,BRONZE)]:disc(x,y,8,p)
        five(16,10,5,Y);glint(14,8,2,W)
        Q(4,22,25,7,2,DUSK[0]);B(5,23,22,4,G);B(6,24,19,2,Y)
    if i==3:
        for x in (3,13):
            lined(WHITE[0],x,6,x+12,16,x,26)
            P(WHITE[2],x+2,9,x+10,16,x+2,23)
            L(WHITE[4],x+3,11,x+7,15)
        Q(25,6,4,21,1,WHITE[1]);B(26,7,2,18,W)
    if i==4:
        Q(4,5,24,22,2,DUSK[1]);Q(5,6,22,20,2,PAPER[3])
        L(DUSK[2],12,6,12,26,20,26,20,6,w=2)
        for x,y in [(7,20),(9,18),(12,17),(16,19),(19,17),(22,13)]:B(x,y,2,2,DUSK[1])
        five(22,11,6,EMBER[2]);glint(20,9,2,W)
        leaf(8,10,5,JADE,-1)
    if i==5:
        for col,w in [(PURPLE[0],8),(PURPLE[2],6),(PINK,3)]:
            L(col,9,10,11,6,19,6,23,10,22,14,16,18,16,20,w=w)
        bead(16,26,3,PURPLE);glint(22,8,2,W)


def icon(row,col):
    if row<4:
        draw,*args=KEEPSAKES[row*6+col]
        draw(*args)
    elif row==4:
        if col<4:squad(col)
        elif col==4:signpost(16,15)
        else:journal(16,16)
    else:route(col)
    shadow()

# Postcards share the world's twelve palettes, not the level backgrounds.
def sky(k,sunx=118,sy=18,clouds=3):
    sky0,mid,far,sun,haze,moss,b,a,green,pale,soil,sand=q.worlds[k]
    grad(0,0,160,62,[sky0,mid,far],2)
    if sunx is not None:
        for i in range(5,0,-1):
            O(sunx,sy,8+i*3,8+i*3,mix(mid,sun,.44-i*.072))
        O(sunx,sy,10,10,sun);O(sunx-1,sy-1,8,8,mix(sun,W,.58))
        if k in (2,9,11):O(sunx-4,sy-3,9,9,mid)
    if k in (2,5,8,9,11):
        for n in range(53):
            x=rand(1,159);y=rand(0,42)
            if n%13==0:glint(x,y,1,pale)
            else:D(x,y,pale)
    for n in range(clouds):
        x=(11+n*61+rand(-11,9))%156;y=rand(7,30)
        q.cloud(x-12,y,rand(5,10),mix(haze,mid,.4),mix(far,mid,.6),mix(far,sun,.28))
    B(0,61,160,20,soil)
    return q.worlds[k]


def outdoors(k,sunx=118,sy=18,clouds=3):
    p=sky(k,sunx,sy,clouds)
    sky0,mid,far,sun,haze,moss,b,a,green,pale,soil,sand=p
    for i in range(2):
        for x in range(-10,195,30):
            y=rand(24,37)+i*10
            u=mix(haze,mid,.35) if i==0 else moss
            P(u,x-30,58,x,y,x+38,58)
            P(mix(u,far,.3),x-29,58,x,y,x-5,y+15,x+3,y+12,x-2,58)
            if k==6:
                P(W,x-12,y+12,x,y,x+15,y+12,x+4,y+8,x+2,y+12,x-3,y+6,x-5,y+11)
    for y,col in [(56,moss),(58,b),(60,green),(63,sand)]:
        B(0,y,160,80-y,col)
    for _ in range(79):
        x=rand(0,159);y=rand(64,80)
        B(x,y,rand(1,8),1,choice([mix(soil,sand,.6),soil,mix(pale,sand,.5)]))
    return p


def pine(x,y,r,p,white=False):
    a,b,c,e,f=p
    B(x-1,y-2*r,3,2*r,DUSK[0])
    for n in range(3):
        v=y-r+n*r//3
        w=round(r*(.39+.12*n))
        P(a,x-w,v,x,v-r,x+w,v)
        P(b,x-w+1,v-1,x,v-r+2,x+1,v-3)
        P(c,x-w+2,v-3,x,v-r+3,x+1,v-8)
        if white:P(e,x-w+2,v-3,x,v-r+1,x+w-2,v-4,x+2,v-6,x,v-4,x-4,v-7)


def shrubs(x,y,r,p):
    a,b,c,e,f=p
    for dx,dy,s in [(0,0,r),(-r,2,r//2+1),(r,2,r//2)]:
        bean(x+dx,y+dy,s,max(3,s*3//4),p,False)
    for n in range(r*2):
        u=x+rand(-r-1,r+1);v=y+rand(-r//2,r//3)
        B(u,v,rand(1,3),1,choice([c,e,f]))


def sea_floor(y,deep,top,foam):
    grad(0,y,160,80-y,[top,deep],2)
    for n in range(42):
        x=rand(0,159);v=rand(y,79)
        B(x,v,rand(2,10),1,choice([foam,top,deep]))
    for n in range(8):
        glint(rand(1,159),rand(y+2,77),1,foam)


def railing(x,y,w,p=DUSK):
    a,b,c,e,f=p
    for u in range(x+3,x+w,18):
        Q(u-2,y-8,6,14,1,a);B(u-1,y-7,4,12,c);B(u-1,y-7,2,10,e)
        B(u-1,y-7,4,2,f)
    B(x,y-5,w,5,a);B(x+1,y-4,w-2,3,c);B(x+1,y-4,w-2,1,e)


def planks(y,p=DUSK):
    a,b,c,e,f=p
    B(0,y,160,80-y,a)
    for v in range(y,80,6):
        x=-rand(4,30)
        while x<160:
            w=rand(23,44)
            B(x,v,w-1,5,b);B(x,v,w-1,3,c);B(x,v,w-1,1,e)
            B(x+2,v+2,4,1,b);D(x+w-4,v+2,f)
            x+=w


def room(k):
    top,mid,far,sun,haze,moss,b,a,green,pale,soil,sand=q.worlds[k]
    grad(0,0,160,65,[a,mix(b,a,.5),b],3)
    for y in [1,14,27,40,53]:
        B(0,y,160,1,a)
        for x in range(-10+(y%2)*12,165,22):
            B(x,y+1,1,12,a);B(x+1,y+1,18,1,mix(b,a,.5))
    for x in [0,78,154]:
        B(x-2,0,11,62,I);B(x,0,7,64,a);B(x+1,0,2,64,b)
        for y in (4,54):
            Q(x-4,y,15,6,2,I);B(x-3,y+1,13,2,mix(moss,b,.35))
            B(x+1,y+1,4,1,pale)
    planks(62)
    B(0,59,160,5,I)
    B(0,59,160,2,soil)
    return q.worlds[k]


def light(x,y,r,col,alpha=.42):
    # Quantized rings, so all lighting is native-resolution pixel art.
    img=q.img
    for i in range(4,0,-1):
        cr=round(r*i*.25)
        for yy in range(max(0,y-cr),min(y+cr+1,80)):
            dx=int(max(0,cr*cr-(yy-y)**2)**.5)
            for xx in range(max(0,x-dx),min(x+dx+1,160)):
                px=img.getpixel((xx,yy))
                img.putpixel((xx,yy),mix(px[:3],col,alpha*.41)+(px[3],))


def timber(x,y,w,h,p=DUSK):
    a,b,c,e,f=p
    Q(x,y,w,h,1,a)
    B(x+1,y+1,w-2,h-2,b)
    B(x+2,y+1,w-4,max(1,h//2-1),c)
    B(x+2,y+1,w-4,1,e)
    if w>=15:
        for u in (x+3,x+w-5):
            B(u,y+h//2,2,2,a);D(u,y+h//2,f)


def window(x,y,w,h,p=PAPER):
    a,b,c,e,f=p
    Q(x,y,w,h,3,I);Q(x+1,y+1,w-2,h-2,3,b);Q(x+3,y+3,w-6,h-6,2,e)
    B(x+4,y+4,w-8,h//2-2,f)
    B(x+w//2-1,y+1,2,h-2,a);B(x+1,y+h//2,w-2,2,a)
    B(x-1,y+h-3,w+2,4,a);B(x,y+h-2,w,1,c)


def cat(x,y,side=1,style=0,pack=True):
    # x,y is the midpoint on the ground. Big cheeks and a thick traveller's scarf.
    a,b,c,e,f=CATS[style]
    j=side
    O(x,y,11,2,'#392639')
    for col,t in [(I,6),(b,4),(c,2)]:
        L(col,x,y-4,x-10*j,y-3,x-13*j,y-7,x-13*j,y-11,w=t)
    B(x-13*j-1,y-11,3,3,f)
    for u in (x-4,x+4):
        Q(u-3,y-6,7,7,2,I);Q(u-2,y-5,5,4,1,f)
    Q(x-7,y-14,15,12,4,I);Q(x-6,y-13,13,10,3,c)
    O(x+2*j,y-7,4,4,f)
    if pack:
        u=x-7*j
        Q(u-4,y-14,9,12,2,I);Q(u-3,y-13,7,10,2,DUSK[2])
        Q(u-3,y-12,7,5,2,DUSK[3]);B(u-1,y-9,2,3,Y)
        Q(u-4,y-16,9,4,1,I);B(u-3,y-15,7,2,JADE[2])
    Q(x-7,y-14,16,5,2,I);B(x-6,y-13,14,3,SCARLET[2]);B(x+1,y-13,5,1,H)
    for s in [-1,1]:
        u=x+6*s
        P(I,u-4,y-19,u+2*s,y-27,u+3*s,y-17,u+3,y-16)
        P(c,u-2,y-19,u+2*s,y-25,u+2*s,y-17,u+2,y-16)
        P(H,u-s,y-20,u+2*s,y-23,u+2*s,y-20)
    Q(x-9,y-22,19,12,4,I);Q(x-8,y-21,17,10,3,c)
    B(x-5,y-14,12,3,b)
    for u,h in [(x-3,2),(x,3),(x+3,2)]:B(u,y-21,2,h,b)
    Q(x+3*j-5,y-16,11,5,2,f)
    for u in (x-2*j,x+5*j):
        B(u-1,y-18,2,4,I);D(u-1,y-18,W)
        B(u-2,y-14,2,1,H)
    B(x+1*j,y-15,2,1,a);D(x+1*j,y-14,I)
    D(x+1*j-1,y-13,I);D(x+1*j+1,y-13,I)
    B(x-7*j-2,y-15,3,1,a)
    B(x+5*j-2,y-8,5,3,I);B(x+5*j-1,y-8,3,2,f)


def roof(x,y,w,r,p=SCARLET):
    a,b,c,e,f=p
    lined(a,x,y,x+7,y-r,x+w-7,y-r,x+w,y)
    P(c,x+3,y-2,x+8,y-r+1,x+w-8,y-r+1,x+w-3,y-2)
    for xx in range(x+6,x+w-6,7):
        L(b,xx,y-2,xx+2,y-r+2,w=2)
    B(x+8,y-r+1,w-16,2,e);B(x+1,y-2,w-1,3,b)
    B(x+4,y-2,w-7,1,f)


def awning(x,y,w,p=SCARLET):
    a,b,c,e,f=p
    for n in range(w//8):
        u=x+n*8
        Q(u,y,9,12,2,a);Q(u+1,y+1,7,10,2,c if n%2 else PAPER[3])
        B(u+1,y+1,7,4,e if n%2 else W);B(u+2,y+9,5,1,e if n%2 else PAPER[2])


def market(x,y,w,p=SCARLET):
    for u in (x+3,x+w-3):
        B(u-2,y-32,5,34,DUSK[0]);B(u-1,y-31,3,32,DUSK[2])
    Q(x+2,y-10,w-4,12,2,DUSK[0]);B(x+4,y-8,w-8,7,DUSK[2])
    for u in range(x+6,x+w-4,7):B(u,y-8,2,7,DUSK[1])
    timber(x,y-13,w,5)
    awning(x,y-40,w,p)


def hills():
    outdoors(0,132,17)
    for x,h in [(10,22),(139,27),(148,20),(155,33)]:pine(x,60,h,JADE)
    q.mill(29,55,22,'#255053','#55a157','#f1e69a',W,.34)
    for x in range(-6,169,15):shrubs(x,57,7,WOODLAND)
    P('#629e47',0,76,46,54,101,48,160,65,160,80,0,80)
    P('#a8d655',0,79,53,55,86,51,126,67,157,79)
    for n in range(48):
        x=rand(0,159);y=rand(62,80)
        B(x,y,rand(2,6),1,choice(['#58964e',JADE[2],LEMON[3]]))
    P(PAPER[3],85,57,97,54,115,60,112,67,133,80,104,80,94,64,104,61)
    # Windmill on the hill above the path.
    lined(DUSK[0],65,57,72,20,94,20,100,58)
    P(PAPER[3],68,55,73,21,93,21,98,56)
    P(PAPER[2],87,21,93,21,98,56,87,56)
    lined(SCARLET[0],62,23,81,8,104,23)
    P(SCARLET[2],66,22,81,10,94,20)
    L(W,69,20,81,11,89,16,w=2)
    window(86,35,10,11,DELFT)
    Q(73,41,11,16,4,DUSK[0]);B(75,44,7,12,DUSK[2]);D(80,49,Y)
    for j in range(4):
        angle=-.56+j*pi/2
        x=82+round(31*cos(angle));y=28+round(31*sin(angle))
        u=round(6*sin(angle));v=round(-6*cos(angle))
        lined(DUSK[0],82,28,x,y,x+u,y+v,82+u+round(7*cos(angle)),28+v+round(7*sin(angle)))
        L(W,82+u//2+round(8*cos(angle)),28+v//2+round(8*sin(angle)),x+u//2,y+v//2,w=4)
        L(BRONZE[2],82,28,x,y,w=2)
        for n in (14,23):
            xx=82+round(n*cos(angle));yy=28+round(n*sin(angle))
            L(DUSK[1],xx,yy,xx+u,yy+v)
    bead(82,28,5,BRONZE)
    railing(-4,66,70);railing(122,68,50)
    for x,y in [(19,23),(48,18),(126,33)]:leaf(x,y,4,WOODLAND,-1)
    for x in (5,13,19,51,58,141,149,156):q.flower(x,rand(71,79),choice([ROSE[2],W,Y]))
    cat(40,74)
    for x in [64,76]:bean(x,56,4,4,CATS[4]);O(x,56,2,2,H)
    bean(70,68,8,7,CATS[4]);bean(70,61,8,6,CATS[4])
    for x in [66,73]:O(x,60,1,2,I);D(x,59,W)
    O(69,65,4,2,W);O(69,63,2,1,ROSE[1])
    L(DUSK[1],62,68,57,45,w=3)
    weather_vane(57,46,8)
    bean(63,67,3,3,CATS[4]);bean(77,64,3,3,CATS[4])
    for x,y in [(19,12),(131,21)]:
        Q(x-5,y-3,11,11,3,DUSK[0]);Q(x-4,y-3,9,10,2,PAPER[3])
        B(x-3,y-6,7,3,DUSK[1]);B(x-2,y-8,6,2,PAPER[3]);paw(x,y+2,2,DUSK[2])
        for j in range(4):D(x-6-2*j,y+3+j,W)


def bakery():
    outdoors(0,32,16)
    for y in range(42,71,5):
        for x in range(-6,170,6):
            yy=y+rand(-3,2);u=x+rand(-2,2)
            L(DUSK[3],u,yy+5,u-3,yy-3,w=2)
            P(BREAD[3],u,yy,u-6,yy-6,u-1,yy-4)
            B(u-4,yy-6,3,1,LEMON[4])
    for x in (58,113):
        disc(x,68,10,DUSK);bead(x,66,5,BRONZE)
    Q(41,22,84,44,4,I);Q(43,23,80,41,3,DUSK[2]);B(46,23,73,37,LEMON[3])
    Q(51,26,65,25,4,I);B(54,27,59,23,DUSK[0])
    for x in (58,75,92):
        B(x,27,3,22,DUSK[1])
        O(x+4,34,6,4,G);O(x+5,33,4,3,Y)
    timber(40,47,86,7)
    awning(39,16,88,SCARLET)
    Q(67,9,34,15,5,DUSK[0]);Q(68,10,32,12,4,LEMON[3])
    paw(84,16,3,SCARLET[1])
    for x in [57,73,87]:pawbun(x,42,7)
    pawbun(109,40,10)
    for x in (50,115):
        B(x,56,5,4,SCARLET[2]);B(x+2,56,2,2,ROSE[3])
    for x in range(70,98,7):B(x,56,4,3,G);B(x,56,4,1,W)
    cat(28,74)
    for n in range(9):
        t=pi*n/9
        u=137+round(cos(t)*15);v=65-round(sin(t)*16)
        lined(DUSK[2],132,66,u,v,u+4,v+3,140,66)
    bean(138,66,12,8,CATS[4]);O(133,66,8,6,PAPER[4])
    O(124,66,2,2,I);O(132,64,2,2,I);D(131,63,W)
    B(132,68,3,1,H);B(136,71,4,3,DUSK[0]);B(145,71,4,3,DUSK[0])
    for x in (6,11,158,162):
        for j in range(3):L(BREAD[2],x,81,x+j*4-8,70-j*4,w=2)
        for j in range(3):B(x-8+4*j,67-j*4,4,4,Y)


def shrine_steps():
    outdoors(1,109,18)
    q.torii(72,44,29,'#4e2847','#d54f5a','#ffae63')
    for x in (3,17,32,125,143,158):shrubs(x,29,18,ROSE)
    P('#4e2a49',28,79,51,36,93,36,134,79)
    for n in range(8):
        x=49-n*4;y=37+n*5;w=46+8*n
        B(x,y,w,4,'#86516b');B(x,y,w,2,'#d58b82');B(x+3,y+1,w//3,1,'#ffe49f')
        for u in range(x+8,x+w,18):B(u+n%2*7,y,1,4,DUSK[0])
    for j in (-1,1):
        for n in range(3):
            x=71+j*(32+10*n);y=40+13*n
            B(x-2,y-12,5,18,DUSK[0]);B(x-1,y-12,3,18,SCARLET[1])
            lantern(x,y-10,4+int(n*.8),EMBER)
            light(x,y-10,10,Y,.25)
    cat(49,73)
    lantern(103,57,12)
    for x,y in [(81,54),(92,38),(69,58),(116,31)]:
        glint(x,y,2,Y);D(x,y,W)
    light(103,55,20,Y,.24)
    for n in range(32):
        x=rand(0,159);y=rand(0,79);B(x,y,rand(1,3),1,PINK)
        D(x,y+1,W)


def fox_tea():
    room(1)
    window(14,9,39,38,ROSE)
    for x in (109,138):
        window(x-8,10,21,33,BRONZE)
    for x in range(7,162,25):
        Q(x,0,23,15,2,SCARLET[0]);B(x+1,0,21,13,SCARLET[1])
        flower(x+10,8,4,ROSE)
    for x in (14,142):
        lantern(x,27,8)
        light(x,27,14,Y,.29)
    # Cream fox at the shop counter.
    tail=('#7d434b','#d47651','#f4a867','#ffdb90','#fff9db')
    bean(108,40,14,18,tail);O(112,31,9,9,W)
    bean(84,47,20,14,SCARLET)
    for j in (-1,1):
        u=83+13*j
        lined(tail[2],u-j*10,31,u+4*j,9,u+8*j,33)
        P(ROSE[3],u-4*j,29,u+4*j,15,u+5*j,31)
    bean(83,34,20,15,tail)
    O(75,40,10,7,W);O(90,40,10,7,W)
    for x in (73,91):
        L(I,x-4,35,x,32,x+4,35,w=2);B(x-2,37,5,2,H)
    O(82,38,3,2,I);L(I,82,39,82,42,78,42)
    flower(100,22,6,ROSE)
    timber(10,52,142,9)
    for x in (42,117):
        tea(x,48,9)
    for x in [38,45]:flower(x,44,3,ROSE)
    for x in [112,119]:flame(x,43,4)
    Q(22,60,115,12,3,SCARLET[0]);B(24,62,111,7,SCARLET[1])
    for x in (43,69,94,119):flower(x,66,4,LEMON)
    cat(23,76);tea(88,58,13)

def candles(x,y):
    for u,v in [(x-5,y),(x,y-5),(x+5,y)]:
        B(u-1,v-9,3,12,LEMON[3]);B(u-1,v-10,1,10,W)
        flame(u,v-10,3)
        light(u,v-10,6,Y,.24)
    B(x-6,y,13,3,G);B(x,y,2,5,Y);B(x-4,y+5,10,2,G)


def dancing():
    room(2)
    for x in [9,126]:window(x,5,24,44,FROST)
    for x in (16,139):
        j=1 if x==16 else -1
        P('#321938',x-20*j,0,x+39*j,0,x+22*j,16,x-4*j,38,x+5*j,55,x-19*j,55)
        P('#7d234b',x-17*j,0,x+35*j,0,x+20*j,15,x-7*j,37,x-1*j,54,x-17*j,54)
        for off in (4,12,19):L(SCARLET[1],x+off*j,0,x+5*j,17,x-8*j,26,w=2)
        B(x-7,32,11,4,Y)
    for j in range(5):
        for x in range(-18,180,18):
            B(x+(j%2)*9,59+5*j,9,5,'#69436d')
    # Ornate mirror with a midnight dance.
    for rx,ry,col in [(33,32,I),(31,31,BRONZE[2]),(30,29,Y),(28,28,DUSK[0]),(26,26,PURPLE[0]),(24,24,'#6254a1')]:
        O(80,34,rx,ry,col)
    crescent(79,24,11,LEMON)
    O(81,26,5,5,I)
    for j in (-1,1):
        P(I,81,27,81+5*j,20,81+5*j,27)
        D(81+2*j,26,Y)
    Q(78,29,7,8,2,I)
    for x,y in [(70,21),(93,23),(66,39),(88,43),(64,31),(82,17)]:glint(x,y,2,W)
    for x,j in [(72,-1),(89,1)]:
        for n in [-1,1]:
            P(I,x+n*6,35,x+n*5,26,x,34)
        O(x,36,7,6,I)
        O(x,44,5,7,I)
        L(I,x,42,x+10*j,38,x+11*j,42,w=2)
        L(I,x,47,x+4*j,54,x+8*j,51,w=3)
        L(I,x,47,x-3*j,55,w=3)
        L(I,x,42,80,39,w=2)
        B(x-4*j,35,2,2,Y)
        P(ROSE[2],x-6,39,x-1,41,x+4,39,x+4,44,x,42,x-6,44)
    mask(79,16,10)
    for x in (38,122):
        B(x-6,51,12,13,DUSK[0]);B(x-2,54,4,8,G);candles(x,47)
    cat(50,75);cat(110,75,-1,2)
    timber(127,55,28,9)
    L(G,140,56,147,49,146,40,w=3)
    lined(BRONZE[2],146,46,128,47,126,31,146,39)
    L(Y,144,41,128,35,w=2)
    O(128,39,4,9,DUSK[0]);O(128,39,3,7,BRONZE[1])
    note(118,29,Y)


def study():
    room(2)
    for j in (-1,1):
        x=0 if j<0 else 108
        B(x,0,53,58,I)
        for y in [12,30,48]:
            for u in range(x+2,x+53,6):
                h=rand(8,17)
                pal=choice([DUSK,DELFT,JADE,ROSE,BRONZE])
                B(u,y-h,5,h,pal[1]);B(u,y-h,2,h,pal[2])
                B(u,y-h+2,4,1,pal[3]);B(u,y-3,4,1,G)
            timber(x,y,55,5)
    window(56,0,47,43,FROST)
    crescent(87,13,9,LEMON)
    for x,j in ((39,-1),(112,1)):
        y=19+(10 if j>0 else 0)
        P(I,x-14,y-10,x-9,y-9,x,y,x+12,y-9,x+7,y+3,x+3,y+1,x,y+8,x-6,y+1,x-10,y+4)
        O(x,y,5,5,I);O(x-2,y,1,1,Y);O(x+2,y,1,1,Y)
    timber(-1,57,163,8)
    for x in (22,129):candles(x,51)
    for j in [-1,1]:
        u=127+17*j
        lined(DUSK[0],127,59,u,56,u+2*j,69,127,73)
        P(PAPER[3],127,57,u,53,u+j,66,127,70)
        for n in range(3):L(DUSK[2],127+2*j,60+3*n,u-3*j,56+3*n)
    for j in (-1,1):
        u=78+j*37
        lined(DUSK[0],78,47,u,40,u+3*j,68,78,74)
        P(SCARLET[1],78,48,u-j,42,u+2*j,66,78,72)
        P(PAPER[2],78,45,u-4*j,36,u,64,78,70)
        P(PAPER[4],78,43,u-6*j,36,u-2*j,60,78,67)
        for n in range(5):L(PAPER[1],78+j*5,47+n*4,u-9*j,42+n*4)
    bookmark(83,44)
    light(80,41,25,Y,.3)
    for x,y in [(59,42),(87,22),(69,31),(93,52)]:glint(x,y,3,Y)
    cat(25,76,1,2)


def ferry():
    outdoors(3,125,15)
    sea_floor(41,WATER[0],WATER[2],WATER[4])
    for x in [13,147]:
        q.tower(x,44,18,4,WATER[0],WATER[1],WATER[3],Y)
    # Paddle ferry body.
    lined(DUSK[0],38,47,122,47,113,61,50,61)
    P(DELFT[0],40,49,119,49,111,59,50,59)
    L(SCARLET[2],42,51,116,51,w=3)
    L(W,44,54,115,54,w=2)
    Q(54,27,54,20,2,I);B(55,28,52,18,W)
    for x in range(59,107,11):
        Q(x,30,8,10,2,DELFT[1]);B(x+1,31,5,6,WATER[3])
        B(x+1,31,3,1,W)
    Q(50,23,62,6,2,SCARLET[0]);B(51,24,60,3,SCARLET[2])
    Q(65,11,31,12,2,DUSK[0]);B(66,12,29,11,W)
    for x in range(68,95,7):B(x,14,5,6,DELFT[2]);B(x,14,4,3,S)
    Q(62,8,38,5,2,SCARLET[0]);B(63,9,36,2,R)
    B(101,12,7,12,I);B(102,13,5,9,SCARLET[2])
    for x in (48,111):disc(x,47,7,SCARLET);O(x,45,4,4,W);O(x,45,2,2,DELFT[0])
    disc(78,52,11,SCARLET);gear(78,50,8,BRONZE);bead(78,50,3,WATER)
    for x,y,r in [(44,61,6),(53,64,7),(62,62,6),(92,61,6),(102,63,8),(109,61,5)]:
        O(x,y,r,r,WATER[2]);bubble(x,y,r,WATER)
    for x in (31,37,43,51,65,98,108,119,125):
        B(x,rand(59,65),7,2,W);B(x,rand(61,67),7,1,S)
    for x,y,r in [(31,36,12),(39,17,7),(117,29,12),(103,8,4),(135,46,7),(58,43,5),(21,21,5)]:
        bubble(x,y,r,WATER);glint(x-r//2,y-r//2,2,W)
    cat(18,72)
    timber(-2,72,44,8)
    orb(132,62,10)


def tide_market():
    outdoors(3,37,15)
    sea_floor(42,WATER[1],WATER[2],WATER[3])
    planks(59)
    market(32,57,96,WATER)
    for x in (6,136):market(x,52,24,ROSE)
    for x in [47,77,109]:
        B(x,25,1,12,DUSK[0])
        if x==47:
            orb(x,36,7)
        elif x==109:
            wind_chime(x,37,6)
        else:
            wind_chime(x,35,9)
    for x in [25,66,100,116,139]:
        y=rand(53,68)
        P(DUSK[1],x-7,y-5,x+2,y-5,x+7,y+1,x+7,y+8,x-7,y+8)
        timber(x-8,y+1,17,8)
        for m in [-1,0,1]:
            u=x+4*m
            O(u,y,3,3,PINK if m else LEMON[3]);L(W,u-1,y-2,u+1,y+1)
    cat(48,74,1,1);cat(124,75,-1,4)
    for j in [-1,1]:
        for n in range(3):
            L(EMBER[1],81+j*4,71,81+j*(6+n*2),70-n,81+j*(7+n*2),73-n,w=2)
        bead(81+j*12,63,4,EMBER)
    bean(81,68,8,5,EMBER)
    for x in (77,84):
        O(x,64,3,4,W);O(x,64,2,3,I);D(x,62,W)
    B(79,69,4,1,I)
    for u in range(5,155,14):
        v=3+round(9*sin(u*pi/160))
        L(I,u-9,v-2,u+8,v)
        P(ROSE[2] if u%3 else Y,u-5,v,u+5,v,u+2,v+7)
        B(u-2,v+1,4,1,W)

def dunes():
    sky(4,116,19,2)
    for i in range(3):
        y=35+i*10
        for x in range(160):
            yy=y+round(6*sin(x*.049+i*2.82))
            B(x,yy,1,80-yy,[DUSK[2],BREAD[2],BREAD[3]][i])
            B(x,yy,1,1,[BREAD[3],LEMON[2],W][i])
        for _ in range(17):
            B(rand(0,159),rand(y+3,y+13),rand(2,10),1,[DUSK[2],BREAD[2],BREAD[4]][i])


def camel(x,y,r):
    p=('#703340','#ad5132','#d9873e','#f9b957','#ffe39c')
    j=r//2
    for u in [x-j,x-j//2,x+j-2,x+j+2]:
        Q(u-2,y-r,5,r,1,p[0]);B(u-1,y-r+1,3,r-3,p[3]);B(u-2,y-2,5,2,I)
    bean(x,y-r-2,r,max(4,r//2),p)
    bean(x+1,y-r-7,j,max(6,j),p)
    L(p[0],x-r+3,y-r,x-r-4,y-r-8,x-r-7,y-r*2-2,w=8)
    L(p[2],x-r+3,y-r,x-r-4,y-r-8,x-r-7,y-r*2-2,w=6)
    u=x-r-7;v=y-r*2-3
    P(p[1],u+1,v,u+6,v-8,u+6,v)
    bean(u-3,v,8,5,p)
    O(u-6,v+1,5,3,p[4]);B(u-3,v-2,2,3,I);D(u-3,v-2,W)
    B(u-9,v+2,4,1,p[0]);D(u-9,v,p[0])
    Q(x-j-1,y-r-10,2*j+5,13,2,SCARLET[0])
    B(x-j,y-r-9,2*j+3,10,SCARLET[2])
    B(x-j,y-r-5,2*j+3,3,JADE[0])
    for dx in range(-j,j+1,4):B(x+dx,y-r-5,2,2,M)
    capbell(x-r-3,y-r-3,4)


def palm(x,y,h):
    for col,w in [(DUSK[0],6),(DUSK[2],4),(DUSK[3],2)]:L(col,x,y,x+3,y-h//2,x,y-h,w=w)
    for n in range(6):
        a=n*pi/3-.1
        u=x+round(17*cos(a));v=y-h+round(12*sin(a))
        P(JADE[0],x,y-h,(x+u)//2,y-h-9,u,v,u-2,v+6,(x+u)//2,y-h-3)
        L(JADE[2],x,y-h,(x+u)//2,y-h-7,u,v+1,w=2)
    for dx in (-3,0,3):bead(x+dx,y-h+1,2,BRONZE)


def oasis():
    dunes()
    for x,h in [(12,32),(145,37),(156,25)]:palm(x,48,h)
    for x in (20,36,56,155):shrubs(x,45,7,WOODLAND)
    O(32,52,36,8,JADE[0]);O(32,50,35,7,WATER[2]);O(30,48,30,4,S)
    for x in (10,22,37,49):B(x,50,9,1,W)
    for x,y,r in [(128,50,9),(100,59,12),(68,70,15)]:camel(x,y,r)
    cat(17,76)
    bean(39,67,7,7,DELFT)
    O(39,61,5,3,DUSK[0]);O(39,61,4,2,S)
    timber(89,69,25,8)
    for x in [93,100,109]:bead(x,67,4,ROSE);leaf(x+2,62,3,JADE)
    brass_bell(133,61,9)
    glint(135,53,3,W)
    for n in range(20):B(rand(0,159),rand(67,79),3,1,BREAD[2])


def sandstorm():
    dunes()
    for x in (11,139):
        q.tower(x,47,26,7,DUSK[1],DUSK[2],BREAD[2],PAPER[3],False)
    for k in range(7):
        r=12+k*6;yy=64-k*7
        arc(86,yy,r,max(2,r//5),BREAD[1],35+k*45,300+k*45,w=3)
        arc(86,yy-1,r,max(2,r//5),LEMON[3],45+k*45,300+k*45,w=2)
        arc(86,yy-2,r,max(2,r//5),W,100+k*45,226+k*45)
    for n in range(97):
        x=rand(28,149);y=rand(8,74)
        B(x,y,rand(1,3),1,choice([Y,W,G]))
    O(86,66,25,3,BREAD[1])
    hourglass(85,40,21)
    P(Y,72,21,98,21,85,39);P(Y,73,58,85,51,97,58)
    B(85,39,2,15,Y)
    for x in [65,103]:
        B(x,20,3,40,DUSK[0]);B(x+1,20,1,40,Y)
    for x,y in [(66,21),(98,51),(112,29)]:glint(x,y,3,W)
    cat(32,73,1,4)


def crystals():
    outdoors(5,116,18,0)
    for x in range(0,170,13):
        h=rand(8,24)
        P(COSMOS[0],x-8,0,x+8,0,x+2,h)
        P(PURPLE[1],x-5,0,x,0,x+2,h-3)
        L(PURPLE[2],x,1,x+2,h-5)
    for x in range(0,168,15):
        q.crystal(x,56,rand(13,37),COSMOS[0],PURPLE[1],PURPLE[2],V)
    for x in (10,27,138,157):q.crystal(x,69,rand(31,59),I,PURPLE[1],V,PINK)


def minecart():
    crystals()
    for j in [-1,1]:
        x=3 if j>0 else 157
        for u in range(10,157,16):
            y=55+round(j*(u-80)*.17)
            B(u,y,6,26,DUSK[0]);B(u+1,y,3,26,DUSK[2])
        for yy,col,w in [(54,I,8),(54,SOOT[2],6),(52,FROST[3],2),(57,I,2)]:
            L(col,x,yy-14,160-x,yy+14,w=w)
    for x in (61,96):
        disc(x,55,7,SOOT);bead(x,53,3,BRONZE)
    for x,h in [(58,16),(68,26),(81,18),(90,28),(100,19)]:
        q.crystal(x,39,h,I,PURPLE[2],PINK,W)
    lined(I,49,33,107,33,100,52,57,52)
    P(SOOT[1],52,35,104,35,99,50,58,50)
    timber(47,31,63,6,SOOT)
    B(59,39,41,6,SOOT[2])
    for xx in (61,96):bead(xx,42,3,BRONZE)
    mine_lamp(80,39,8)
    light(79,40,19,PINK,.25)
    for x,y in [(57,52),(102,54),(48,35),(93,23)]:glint(x,y,3,Y)
    cat(125,72,-1,2)
    for x in (0,8,16,21,148,156):q.crystal(x,79,rand(9,21),I,PURPLE[2],V,W)


def note(x,y,col):
    O(x,y,3,2,col);B(x+2,y-9,2,10,col)
    L(col,x+2,y-9,x+6,y-7,x+6,y-5,w=2)
    D(x-1,y-1,W)


def recital():
    crystals()
    for x,h in [(28,42),(39,53),(50,36),(108,37),(118,48),(131,41)]:
        q.crystal(x,58,h,I,DELFT[1],S,W)
    O(81,65,45,9,COSMOS[0]);O(81,62,44,9,DELFT[2]);O(80,61,42,7,PURPLE[1])
    # A harp of gold and purple quartz.
    for x in range(61,100,6):
        v=28-round((x-60)*.37)
        B(x,v,1,51-v,S);D(x,v+9,W)
    for col,w in [(I,7),(BRONZE[1],5),(Y,3),(W,1)]:
        L(col,52,18,61,26,71,25,91,14,101,13,96,51,86,57,67,51,52,18,w=w)
    for x,y in [(53,17),(101,13),(86,57)]:bead(x,y,5,PURPLE)
    for x,y in [(46,20),(54,39),(76,14),(98,29),(112,39)]:note(x,y,Y)
    cat(38,74,1,1);fork(123,55)
    bean(99,65,7,8,SOOT);bean(99,57,8,6,SOOT)
    for x in [95,103]:
        O(x,56,4,4,BRONZE[3]);O(x,56,3,3,DELFT[1]);D(x-1,55,W)
    O(98,60,3,2,PINK)
    L(SOOT[1],104,69,112,65,114,55,111,48,w=4)
    L(H,104,69,112,65,114,55,111,48)
    L(W,93,64,80,50,w=2);bead(93,64,3,SOOT)
    for x,y in [(63,28),(87,16),(96,48),(121,42)]:glint(x,y,3,W)


def snowfall():
    for _ in range(60):
        x=rand(0,159);y=rand(0,79);r=rand(1,2)
        B(x,y,r,r,W)
    for x,y in [(9,17),(50,12),(94,25),(133,8),(151,49)]:snow(x,y,3,W)


def chalet(x,y,w,h):
    Q(x,y-h,w,h,3,DUSK[0]);B(x+2,y-h,w-4,h-2,DUSK[2])
    for v in range(y-h,y,5):B(x+2,v,w-4,2,DUSK[1])
    B(x+w-14,y-h-12,7,15,DUSK[0]);B(x+w-13,y-h-10,5,10,DUSK[2])
    roof(x-6,y-h+5,w+12,14,DELFT)
    P(W,x-4,y-h+2,x+3,y-h-8,x+w-1,y-h-8,x+w+4,y-h,x+w-4,y-h-3,x+w-10,y-h+1,x+12,y-h-3)
    window(x+5,y-h+9,14,16)
    if w>38:window(x+w-18,y-h+9,14,16)
    Q(x+w//2-5,y-17,11,18,2,DUSK[0]);B(x+w//2-3,y-15,7,14,DUSK[1])
    D(x+w//2+2,y-6,Y)


def postoffice():
    outdoors(6,38,19)
    for x in [0,13,29,89,148,159]:pine(x,57,rand(15,30),DELFT,True)
    O(72,68,86,12,WHITE[2]);O(39,66,60,8,W)
    chalet(21,57,56,36)
    snow(50,20,6,W)
    for x,y in [(64,12),(68,8),(77,5)]:O(x,y,4,2,W)
    O(110,69,20,4,DELFT[2])
    Q(88,31,33,37,5,I);Q(89,32,31,35,4,SCARLET[1]);Q(90,33,26,31,4,SCARLET[2])
    Q(84,24,41,15,5,I);Q(85,25,39,13,4,SCARLET[2]);B(89,26,28,4,SCARLET[3])
    Q(83,20,42,9,4,DELFT[2]);Q(84,19,40,8,4,W)
    Q(92,31,26,6,2,SCARLET[0]);B(94,32,21,2,I)
    Q(92,40,22,12,2,PAPER[0]);B(93,41,20,10,W)
    L(EMBER[1],94,42,103,48,112,42,w=2)
    Q(86,63,37,6,2,I);B(89,64,30,3,DUSK[1])
    cat(73,73)
    Q(124,42,34,28,3,DELFT[0]);Q(125,43,32,26,2,PAPER[3])
    L(DUSK[2],126,45,140,55,155,46);L(DUSK[2],126,66,140,56,156,66)
    stamp(141,50)
    L(DELFT[1],127,64,135,61,143,64,152,61)
    snowfall()


def ice_fishing():
    sky(2,31,17,1)
    for x in range(0,170,13):pine(x,46,rand(11,18),DELFT,True)
    for x in [119,143]:chalet(x,48,19,19)
    sea_floor(46,DELFT[2],DELFT[3],W)
    O(94,60,28,9,W);O(94,61,26,8,DELFT[2]);O(94,59,24,6,DELFT[0])
    arc(94,59,19,4,S,170,330)
    cat(44,61,1,3)
    Q(36,33,18,9,4,SCARLET[0]);Q(37,33,16,8,4,R);B(35,39,18,3,W);O(43,33,3,3,W)
    L(I,47,57,60,36,77,22,91,22,w=4);L(BRONZE[3],48,56,61,36,77,22,91,22,w=2)
    L(W,91,22,97,51,97,60)
    O(97,55,3,3,W);B(95,52,4,3,R)
    silverfish(102,40,12)
    for x,y in [(92,30),(108,54),(118,45)]:glint(x,y,2,W)
    mine_lamp(19,55,8);light(19,53,15,Y,.38)
    for x in (124,141):bean(x,36,5,5,WHITE)
    bean(133,53,13,13,WHITE);bean(133,43,12,10,WHITE)
    for x in (126,136):O(x,42,1,2,I)
    O(131,47,5,4,W);O(130,45,3,2,I)
    B(124,51,18,4,DELFT[2])
    for x in (123,141):bean(x,57,4,5,WHITE)
    L(DUSK[0],124,57,119,44,107,30,w=2)
    L(W,107,30,103,55)
    for x in (4,10,18,123,147,159):O(x,78,15,4,W)
    snowfall()

def volcano(x,y):
    P('#361731',x-38,y,x-7,y-40,x+9,y-40,x+47,y)
    P('#6b2441',x-33,y,x-7,y-40,x+5,y-40,x-3,y-19,x+5,y)
    L(EMBER[2],x-25,y,x-12,y-25,x-4,y-30,x-4,y-40,x+3,y-40,x+8,y-28,x+7,y-22,x+25,y,w=3)
    L(Y,x-25,y,x-12,y-25,x-4,y-30,x-4,y-40,x+3,y-40,x+8,y-28,x+7,y-22,x+25,y)
    for _ in range(10):B(x+rand(-12,12),y-40-rand(2,11),2,2,choice([Y,W,R]))


def steam(x,y):
    for n in range(3):
        xx=x+3*n;yy=y-n*4
        O(xx,yy,n+3,n+1,'#ead1c0');O(xx-1,yy-1,n+2,n+1,'#ffeed4')
    L(W,x+4,y-8,x+8,y-10,x+3,y-14,w=2)


def inn():
    outdoors(7,122,12,0)
    volcano(122,50)
    for x in range(-4,175,10):
        y=rand(48,54)
        Q(x-6,y,14,9,3,SOOT[0]);B(x-2,y+2,6,3,SOOT[2])
    chalet(5,55,60,35)
    roof(-1,25,72,12,SCARLET)
    lantern(52,33,8);light(52,33,14,Y,.2)
    O(84,64,73,16,SOOT[0]);O(84,62,71,15,SOOT[2]);O(84,61,66,13,JADE[1]);O(82,60,60,10,WATER[3])
    for n in range(24):B(rand(30,137),rand(56,69),rand(1,9),1,W)
    for x in range(17,150,13):
        y=72+round(7*sin((x-17)*pi/133))
        Q(x-7,y-6,15,9,4,SOOT[0]);Q(x-6,y-5,13,6,3,SOOT[2]);B(x-3,y-4,6,1,SOOT[3])
    for x,k in [(70,0),(106,2)]:
        cat(x,65,1 if x<80 else -1,k,False)
        O(x,62,16,7,WATER[3]);arc(x,56,14,3,W,0,180,w=2)
        Q(x-6,38,13,5,2,WHITE[1]);B(x-5,38,10,3,W)
    for x,y in [(38,47),(83,38),(123,48)]:steam(x,y)
    bucket(29,61,10)
    bucket(142,63,9)
    for x,y in [(141,55),(147,51),(138,47)]:bead(x,y,3,ROSE,False)


def kiln():
    room(7)
    for x in (5,119):
        for y in [29,49]:
            timber(x,y,37,6)
            for xx in (x+9,x+24):
                bean(xx,y-6,6,6,SCARLET if xx%2 else JADE)
                Q(xx-3,y-15,8,6,1,DUSK[0]);B(xx-2,y-14,6,3,G)
    Q(49,10,62,55,13,I);Q(50,11,60,52,12,DUSK[1])
    for m in range(6):
        for n in range(4):
            x=54+n*13+(3 if m%2 else 0);y=13+m*8
            Q(x,y,12,7,1,DUSK[0]);B(x+1,y+1,10,4,DUSK[2]);B(x+1,y+1,8,1,DUSK[3])
    Q(59,22,43,40,14,DUSK[0]);Q(62,24,37,37,12,SOOT[0]);Q(65,28,31,31,9,EMBER[1])
    for n in range(5):flame(68+n*6,50,rand(6,11))
    light(79,43,21,Y,.55)
    for x in range(66,97,7):B(x,51,3,7,SOOT[0])
    B(61,57,39,3,I);B(61,57,35,1,EMBER[3])
    timber(41,63,80,8)
    cat(27,74)
    bean(134,62,9,10,JADE);bean(134,51,11,8,JADE)
    for x in (128,138):
        O(x,46,4,5,W);O(x,46,2,3,I);D(x,44,W)
    Q(124,54,18,4,2,LEMON[3]);B(127,55,5,1,JADE[0])
    for j in [-1,1]:
        x=134+11*j
        L(DUSK[0],x,64,x+3*j,48,w=4)
        L(Y,x,64,x+3*j,48,w=2)
        Q(x+3*j-2,42,5,8,2,SCARLET[2] if j>0 else WATER[2]);B(x+3*j-2,48,5,2,W)
        bean(x,61,3,4,JADE)
    cat_mug(57,54)
    for x in [98,112]:
        bean(x,60,6,4,DELFT);B(x-3,54,7,2,S)
    for x,y in [(83,14),(98,36),(63,26)]:glint(x,y,2,Y)


def undersea():
    sky(8,None,clouds=0)
    for x in [13,48,109,140]:
        P('#294776',x,0,x+10,0,x-24,52,x-40,52)
        P('#315884',x,0,x+4,0,x-34,48,x-36,48)
    for x,h in [(4,26),(22,42),(121,28),(149,38)]:
        B(x-4,58-h,11,h,COSMOS[0]);B(x-2,58-h,5,h,DELFT[1]);B(x-2,58-h,2,h,DELFT[2])
        Q(x-6,56-h,16,5,2,DELFT[0]);B(x-4,56-h,12,2,WATER[2])
    for x in range(-3,172,12):O(x,62,14,rand(5,13),DELFT[0])
    grad(0,60,160,20,[DELFT[2],DELFT[1],DELFT[0]],3)
    for _ in range(50):
        B(rand(0,159),rand(60,79),rand(1,6),1,choice([S,DELFT[2],DELFT[0]]))
    for n in range(25):
        bubble(rand(0,159),rand(1,55),rand(1,3),WATER)


def kelp(x,y,h):
    for j in (-1,1):
        for col,w in [(JADE[0],5),(JADE[1],4),(M,1)]:
            L(col,x,y,x+j*4,y-h//4,x+j,y-h//2,x+6*j,y-h+3,x+2*j,y-h,w=w)
        leaf(x+j*5,y-h//2,5,JADE,j)


def diving_cat(x,y,k):
    cat(x,y,-1 if x>80 else 1,k)
    halo(x,y-17,15,15,WATER[1]);halo(x,y-17,14,14,S)
    arc(x,y-17,12,12,W,195,254,w=2)
    glint(x-12,y-21,2,W)
    Q(x-10,y-7,20,5,2,I);B(x-9,y-6,18,3,BRONZE[3])
    for dx in (-5,0,5):D(x+dx,y-5,I)


def garden():
    undersea()
    # Arches of nacre curve above a bed of bioluminescent flowers.
    for x in range(38,120,12):
        h=25-abs(x-78)//4
        arc(x,55,14,h,'#a8c9d8',165,308,4);arc(x,55,14,h,W,179,303)
    L(DELFT[1],24,55,53,37,107,38,129,52,w=6)
    L(WHITE[2],24,54,53,36,107,37,129,51,w=4)
    for x,y,r in [(8,58,11),(24,54,8),(59,55,14),(84,55,12),(104,61,14),(145,65,11)]:
        anemone(x,y,r);light(x,y-7,12,M,.2)
    for x in [12,53,124,154]:kelp(x,79,rand(13,31))
    for x in range(8,157,13):
        y=rand(67,78);flower(x,y,4,choice([ROSE,JADE,PURPLE]));glint(x-1,y,1,W)
    diving_cat(32,75,3)
    for col,w in [(BRONZE[0],8),(BREAD[2],6),(Y,2)]:
        L(col,132,27,137,37,132,46,125,51,129,57,133,54,w=w)
    bean(131,29,7,6,BREAD)
    Q(119,30,12,5,2,DUSK[1]);B(120,31,10,2,Y)
    O(128,28,2,2,I);D(127,27,W)
    for y in (32,37,42):P(BREAD[3],137,y,143,y-3,138,y+4)
    for x,y in [(54,21),(66,15),(78,21),(135,24)]:
        O(x,y,5,3,JADE[3]);P(Y,x+3,y,x+8,y-3,x+8,y+3);D(x-2,y,I)


def treasure():
    undersea()
    P(DUSK[0],24,29,124,11,150,34,103,53,52,53)
    P(DUSK[1],28,30,121,14,146,33,103,49,55,49)
    for n in range(4):
        L(DUSK[0],37+7*n,31+6*n,126+4*n,16+5*n,w=2)
    for x in [40,102]:
        L(DUSK[0],x+3,29,x-7,0,w=6);L(DUSK[2],x+3,29,x-7,0,w=3)
    Q(54,20,50,28,6,I);Q(56,22,46,24,5,DUSK[2])
    Q(59,24,40,20,5,G);Q(61,26,36,16,5,DUSK[0])
    for n in range(13):bead(rand(59,97),rand(35,46),rand(2,4),choice([BRONZE,BRONZE,LEMON,ROSE]))
    Q(52,43,54,19,3,I);B(54,44,50,15,DUSK[1])
    for y in [44,50,56]:B(55,y,48,4,DUSK[2]);B(56,y,46,1,DUSK[3])
    for x in [58,96]:
        Q(x,42,5,20,1,BRONZE[0]);B(x+1,43,3,17,Y);B(x+2,46,1,10,G)
    Q(73,43,12,11,2,DUSK[0]);B(74,44,10,9,Y);B(78,47,3,5,I)
    light(79,35,24,Y,.57)
    for x,y in [(68,29),(84,38),(58,36),(99,26)]:glint(x,y,3,W)
    for x in [9,36,55,149]:kelp(x,70,rand(17,41))
    diving_cat(127,70,5)
    for x in range(61,96,7):bead(x,rand(64,72),4,BRONZE)
    compass(106,61,11)


def cloudbase():
    sky(9,114,21,4)
    for x,y,r in [(0,49,25),(45,57,25),(89,44,22),(115,53,25),(80,70,40),(10,71,35)]:
        q.cloud(x,y,r,'#8848a9','#cf73cd','#f4bfdc')
    for x,y in [(18,42),(138,36)]:
        q.tower(x,y,17,4,PURPLE[0],PURPLE[1],PINK,Y)
        q.cloud(x-13,y,10,'#8848a9','#cf73cd','#f4bfdc')


def island(x,y,r):
    P(PURPLE[0],x-r,y,x+r,y,x+r//3,y+12,x,y+18,x-r//3,y+13)
    P(PURPLE[1],x-r+5,y+2,x+r-5,y+2,x+r//3,y+8,x+3,y+16,x-r//3,y+9)
    O(x,y,r,6,JADE[0]);O(x,y-1,r-2,5,JADE[2]);O(x,y-3,r-3,4,JADE[3])
    for _ in range(9):B(x+rand(-r+4,r-4),y+rand(-3,2),3,1,WOODLAND[4])


def garden_cloud():
    cloudbase()
    for n,col in enumerate([R,Y,M,S,V]):arc(102,46,41-n*3,35-n*3,col,175,343,w=3)
    island(80,61,68)
    house=('#743b79','#bd548a','#fb7e95','#ffb5a1','#fff0ce')
    Q(30,24,40,33,2,PURPLE[0]);B(32,25,36,31,W)
    roof(25,30,49,13,house);window(37,35,11,14,JADE)
    Q(52,34,11,22,3,DUSK[1]);B(53,37,7,18,DUSK[2]);D(58,46,Y)
    for x in (76,94,114,129):
        L(JADE[0],x,60,x,44,w=3);leaf(x-4,51,6,WOODLAND,-1)
        flower(x,43,7,choice([ROSE,PURPLE,LEMON]))
    for x in (0,6,14,28,108,148):q.cloud(x,69,12,PURPLE[1],PINK,W)
    cat(49,68,1,3)
    rainbow_seed(91,61)
    for x,y in [(84,56),(114,39),(72,34)]:glint(x,y,2,W)


def kites():
    cloudbase()
    island(54,68,60);island(139,56,20)
    for u,v,w,x,y in [(51,55,10,36,15),(133,43,9,145,14),(79,53,19,102,21)]:
        L(W,u,v,u+3,v-10,x-8,y+12,x,y)
        kite(x,y,w)
    cat(45,64,1,0);cat(77,65,-1,1)
    for x in (-10,21,97,122):q.cloud(x,77,16,PURPLE[1],PINK,W)
    for x,y in [(43,14),(113,26),(72,39),(94,35)]:glint(x,y,2,Y)

def clock_shop():
    room(10)
    for n,(x,y,r) in enumerate([(18,15,10),(40,23,13),(113,19,12),(136,21,9),(24,41,8)]):
        gear(x,y,r+2,BRONZE,10,.1*x)
        pocketwatch(x,y,r,[9,2,6,11,4][n],[29,0,44,11,38][n],[PAPER[3],WHITE[4],DELFT[4],PAPER[3],W][n])
    # Grandfather clock and its swinging brass bob.
    Q(61,9,37,55,6,I);Q(63,10,33,53,5,DUSK[2]);Q(68,21,23,38,3,DUSK[0])
    L(Y,79,22,84,48,w=3);bead(84,48,6,BRONZE)
    roof(56,15,47,11,DUSK);pocketwatch(79,24,15,10,1)
    for x in [49,110]:
        L(DUSK[0],x,32,x,51,w=4);L(Y,x,30,x,51,w=2)
        bead(x,50,5,BRONZE)
    timber(5,58,150,7)
    gear(96,62,8,BRONZE,7,.21);gear(55,61,7,WHITE)
    cat(31,73,1,4);cat(132,74,-1,2)
    for x,y in [(33,21),(63,17),(82,47),(112,14)]:glint(x,y,2,W)


def night_train():
    sky(2,32,15,1)
    for x in range(5,170,15):
        q.tower(x,41,rand(13,27),6,COSMOS[0],COSMOS[1],COSMOS[2],Y,False)
    for x in range(0,170,9):
        B(x,51,5,9,DUSK[1]);B(x,51,3,8,DUSK[3])
    B(0,52,160,4,I);B(0,52,160,2,WHITE[1])
    planks(59)
    # Carriage on the left, engine and boiler to the right.
    Q(-12,19,81,31,5,I);Q(-11,20,79,28,4,DELFT[1]);B(0,44,65,3,G)
    timber(-12,18,83,6,SOOT)
    for x in range(0,56,14):
        window(x,25,13,16)
    for x in (12,50,86,125):disc(x,49,9,SOOT);bead(x,46,4,BRONZE)
    Q(68,17,39,32,3,I);B(70,19,34,26,DELFT[1])
    timber(65,14,45,6,SOOT)
    window(73,22,14,18);window(89,22,14,18)
    B(70,41,33,3,G)
    Q(101,28,40,18,6,I);Q(103,30,36,13,5,SCARLET[1]);B(109,32,22,3,G)
    for x in (108,127):B(x,29,4,17,BRONZE[0]);B(x+1,30,2,13,Y)
    Q(116,18,11,15,2,SOOT[0]);B(118,19,6,11,SOOT[2]);timber(114,15,15,6,SOOT)
    for x,y,r in [(119,13,5),(112,10,6),(104,8,9),(91,5,7)]:O(x,y,r,r//2,WHITE[2]);O(x-1,y-1,r-2,r//2,W)
    bead(140,37,6,LEMON);light(141,37,14,Y,.45)
    ticket(106,66);cat(54,72,1,1)
    for x in (22,151):B(x-2,12,5,57,I);B(x-1,12,2,56,DUSK[2]);lantern(x,25,5,EMBER)
    timber(-2,-3,165,8,SOOT)


def twilight():
    sky(11,114,15,0)
    for n in range(90):
        x=rand(0,159);y=rand(0,60)
        if n%13==0:glint(x,y,2,W)
        else:D(x,y,choice([V,W,S,Y]))
    for x in range(0,170,13):
        q.tower(x,76,rand(9,30),4,COSMOS[0],COSMOS[1],COSMOS[2],S)
    B(0,71,160,9,COSMOS[0])


def wish():
    twilight()
    for x,h in [(3,31),(20,39),(145,26)]:
        q.tower(x,68,h,8,COSMOS[0],COSMOS[1],COSMOS[3],S)
    # Comets above the observatory.
    for x,y,r in [(40,19,5),(111,23,4),(75,28,10)]:
        for n,col in enumerate([V,S,W]):
            L(col,x+34,y-18+2*n,x,y,w=3)
        five(x,y,r+1,PURPLE[1]);five(x,y,r,Y);five(x,y,r-3,W);glint(x-2,y-2,2,W)
    planks(62,DELFT)
    railing(7,62,156,DELFT)
    cat(49,71,1,3);cat(119,71,-1,1)
    for x in [17,88,143]:starbottle(x,56)
    light(88,55,20,Y,.27)
    for x,y in [(81,38),(89,34),(93,40)]:glint(x,y,2,Y)


def whale_market():
    twilight()
    # The star whale's back doubles as a promenade.
    lined(COSMOS[0],84,62,123,46,131,26,144,32,155,21,153,37,130,55,104,65)
    P(COSMOS[2],93,61,125,44,132,29,140,36,153,25,150,37,126,53,106,63)
    L(S,104,58,129,45,145,36,w=2)
    bean(74,54,51,18,COSMOS)
    O(64,62,38,10,DELFT[3]);O(65,59,40,9,COSMOS[2])
    for yy in (64,67):arc(61,yy-4,29,8,DELFT[2],15,156)
    O(43,55,6,6,I);B(39,51,3,3,W);D(44,58,S)
    B(47,60,6,2,H);L(I,27,59,32,60,36,58)
    lined(COSMOS[0],80,53,101,55,116,70,99,66)
    P(COSMOS[2],82,54,99,56,113,67,100,64)
    for x,y in [(84,48),(66,57),(99,60),(113,47)]:five(x,y,4,Y);glint(x-2,y-1,2,W)
    timber(36,37,82,5)
    for x,p in [(41,SCARLET),(83,WATER)]:
        for u in [x+1,x+28]:
            B(u,16,3,22,DUSK[0]);B(u,17,1,19,G)
        awning(x,11,32,p)
        for u in (x+5,x+14,x+24):bead(u,32,4,choice([BRONZE,PURPLE,ROSE]))
    cat(77,38,-1,0,False)
    for x in (33,123):
        B(x,9,1,14,G);lantern(x,24,5,ROSE);light(x,23,9,Y,.37)
    O(138,69,15,3,PURPLE[0]);O(137,68,14,2,DELFT[2]);baby_whale(137,60)
    for x,y in [(27,65),(42,38),(95,7),(151,41)]:glint(x,y,3,W)


POSTCARDS = [
    hills,bakery,shrine_steps,fox_tea,dancing,study,
    ferry,tide_market,oasis,sandstorm,minecart,recital,
    postoffice,ice_fishing,inn,kiln,garden,treasure,
    garden_cloud,kites,clock_shop,night_train,wish,whale_market,
]


def postcard(row,col):
    global rand,choice
    index=row*6+col
    rng=Random(589123+index*391)
    rand=rng.randint
    choice=rng.choice
    POSTCARDS[index]()


if __name__=='__main__':
    tile('qevent',6,4,160,postcard,80)
    tile('qeventicons',6,6,32,icon)

