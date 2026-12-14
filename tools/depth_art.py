"""Small original art for existing cats and giant cores. Run from the project root."""
from math import pi, cos, sin
import quest_art as q
from quest_art import B, D, L, P, Q, O, glint, five, mix
from quest_sprites import (
    tile, I, W, S, M, Y, H, V, G, PINK, FAMS, BRONZE, LEMON, WHITE, ROSE,
    snow, bead, tear, heart, crown, leaf, crescent, flame, bolt, disc, ruby,
    firepot, gear, sigil, discharge, paw, bean, arc, spiral, flower, shadow, lined
)

fire, tide, wood, ice, spark, star = FAMS
pearl = ('#4f437f','#8464ab','#cf91ce','#f6ceb9','#fff7d9')


def guard(pal):
    for off, color in enumerate([I,pal[0],pal[4],pal[2],pal[1]]):
        a=5+off
        P(color,a,a+3,16,a-2,31-a,a+3,30-a,20-off//2,16,28-off,1+a,20-off//2)
    P(pal[2],16,7,22,10,21,18,16,23)
    B(8,11,1,5,W);glint(10,8,2,W)


def sprig(x,y,side):
    leaf(x,y,5,wood,side);D(x,y,W)


def twin(x,y,r,pal=LEMON):
    five(x,y,r,I);five(x,y,r-1,pal[1]);five(x,y-1,r-2,pal[3]);five(x,y-1,r//2,pal[4])
    glint(x-2,y-2,1,W)


def wave(x,y):
    P(tide[0],x-12,y+6,x-6,y+2,x-3,y-7,x+4,y-11,x+9,y-9,x+12,y-3,x+6,y-4,x+3,y+1,x+6,y+5,x+12,y+6,x+8,y+9,x-11,y+9)
    P(tide[2],x-11,y+6,x-5,y+2,x-2,y-6,x+4,y-9,x+9,y-8,x+10,y-5,x+5,y-5,x+1,y-1,x+3,y+4,x+9,y+7,x-9,y+7)
    L(S,x-9,y+6,x-5,y+3,x-1,y-5,x+4,y-9,x+8,y-8,x+11,y-4,w=3)
    L(W,x-10,y+6,x-6,y+3,x-2,y-6,x+4,y-10,x+9,y-8,x+11,y-5,w=2)
    L(tide[4],x-5,y+6,x-2,y+5,x+2,y+6,x+9,y+6)
    B(x-1,y+2,2,2,S);B(x+7,y-7,2,2,W)


def rune(k):
    if k==0:
        for x,y,r in [(6,20,4),(24,17,5),(16,19,8)]:flame(x,y,r)
        B(6,8,2,4,Y);B(23,5,2,3,H);glint(12,14,2,W)
    elif k==1:
        guard(BRONZE);flame(16,17,6);heart(16,16,4,ROSE)
    elif k==2:
        tear(16,19,8,tide);heart(16,18,6,ROSE)
        glint(6,9,3,M);glint(25,7,2,W)
    elif k==3:
        sigil(16,21,12,tide)
        for x,y,r in [(7,13,3),(25,15,3),(16,15,6)]:tear(x,y,r,tide)
        bolt(16,15,4)
    elif k==4:
        for i in range(3):
            L([wood[0],wood[2],wood[3]][i],6,24,14,24,19,17,12,13,18,8,25,7,w=5-2*i)
        sprig(8,19,-1);sprig(23,17,1);leaf(19,9,7,wood)
        glint(10,7,3,Y)
    elif k==5:
        leaf(13,17,11,wood,-1)
        for x,y in [(8,9),(17,24),(22,13)]:bead(x,y,3,star)
        bolt(20,14,10,star);bolt(20,14,7,LEMON)
    elif k==6:
        for x,y,h in [(5,14,9),(21,14,9),(11,8,17)]:
            B(x,y,7,h,ice[0]);B(x+1,y,4,h-2,ice[2]);B(x+1,y+1,2,h-3,W)
            lined(ice[3],x-1,y+2,x+3,y-6,x+7,y+2)
        B(5,23,22,3,ice[3]);B(6,23,16,1,W);snow(18,18,6,ice[4])
    elif k==7:
        for t in range(3):
            L(ice[t+1],4,21+t*2,26,7+t*2,w=2)
        snow(10,17,7,ice[4]);snow(21,13,7,W);glint(23,21,2,S)
    elif k==8:
        arc(15,16,11,10,Y,198,322,2);arc(15,16,11,10,W,12,135,2)
        bolt(12,15,9);bolt(22,18,7);glint(22,6,2,W)
    elif k==9:
        for n in range(3):
            x=5+n*3;y=9+n*4
            lined(LEMON[3],x,y,x+13,y,x+18,y+3,x+7,y+3)
            B(x+3,y,8,1,W)
        bolt(21,14,9);B(5,22,6,2,Y);B(9,26,9,1,W)
    elif k==10:
        for x,y in [(6,22),(22,7),(11,8),(25,21)]:glint(x,y,2,W)
        twin(12,13,10,star);twin(21,20,8)
    elif k==11:
        guard(star)
        arc(15,18,12,5,Y,0,176,w=2)
        twin(16,14,8);glint(6,21,2,PINK)
    elif k==12:
        for x in [6,13,20]:L(LEMON[2],x,9,x+1,19,x+5,22,w=2)
        L(W,6,18,16,14,25,19);L(Y,6,14,15,19,25,12)
        flame(10,21,5);flame(22,21,4)
        bean(14,8,10,4,BRONZE);B(9,7,9,1,W)
    elif k==13:
        gear(16,17,11,BRONZE);flame(16,15,7);bolt(16,14,4,LEMON)
    elif k==14:
        guard(tide);tear(16,17,6,tide)
        arc(16,19,9,4,W,0,178,2)
    elif k==15:
        wave(16,17);bead(9,8,3,tide);B(5,13,2,2,W);glint(20,6,3,S)
    elif k==16:
        O(15,22,11,4,ice[1]);O(14,21,9,3,W)
        L(wood[0],15,21,16,11,w=3)
        leaf(10,13,7,wood,-1);leaf(21,10,7,wood);glint(6,8,2,W);glint(24,17,3,M)
    elif k==17:
        B(13,17,6,11,BRONZE[0]);B(14,18,2,8,G)
        for j,r in enumerate([11,9,6]):
            y=22-j*6
            lined(wood[j+1],16-r,y,16,y-r-2,16+r,y)
            L(W,16-r,y,16,y-r-1,16+r,y,18,y-3,14,y-3,w=2)
        glint(16,6,3,Y)
    elif k==18:
        for x,y,j in [(8,7,0),(24,10,0),(9,23,1),(24,23,1)]:
            P(ice[0],x-5,y,x,y-4,x+4,y+4,x,y+5);P(ice[3],x-4,y,x,y-3,x+3,y+3)
            L(W,x-3,y,x,y-3)
        discharge(16,16,10,ice,pi/5);snow(16,16,6,W)
    elif k==19:
        crescent(15,15,11,ice);snow(20,13,7,ice[4]);glint(23,23,2,W)
    elif k==20:
        discharge(16,16,11,spark,pi/6);bolt(16,16,10)
        bolt(7,16,4);bolt(24,15,5,ROSE)
    elif k==21:
        for col,h in [(I,7),(spark[1],5),(spark[3],3)]:
            arc(16,16,9,9,col,0,180,w=h);L(col,9,17,9,8,w=h);L(col,23,17,23,8,w=h)
        B(6,6,7,5,S);B(20,6,7,5,H);B(7,7,5,1,W);B(21,7,5,1,W)
        bolt(16,11,5,LEMON)
    elif k==22:
        for x,y in [(6,10),(16,6),(26,10)]:B(x-1,y-3,2,5,Y)
        crown(16,22,10,BRONZE);B(10,25,13,1,W);B(13,27,7,1,Y)
    elif k==23:
        heart(16,18,10,ROSE);crown(16,14,7,LEMON);glint(22,18,3,Y)
    elif k==24:
        firepot(16,18,12)
        for x in [10,16,22]:
            L(W,x,13,x-2,10,x+1,6,w=2)
        heart(16,19,5,ROSE)
    elif k==25:
        lined(fire[2],4,25,11,19,14,11,21,6,26,13,22,21,16,24)
        L(fire[3],8,24,16,20,19,14,w=3);B(20,11,3,3,W)
        sprig(23,7,1);flame(8,13,5)
    elif k==26:
        for x,y in [(5,13),(7,20),(13,25)]:bead(x,y,3,tide)
        bead(18,14,10,tide);paw(18,14,4,tide[0]);paw(18,13,3,W)
    elif k==27:
        for x in range(6,27,5):L(tide[3],16,26,x,12,w=3)
        bead(16,13,9,pearl);glint(11,8,3,W);bead(5,19,2,pearl);bead(26,17,2,pearl)
        L(pearl[1],7,23,15,27,24,22,w=2);L(W,7,21,15,25,24,20)
    elif k==28:
        for r in range(3):
            y=r*6+9
            arc(16,y,10-r,4,wood[r+1],w=3)
            arc(16,y,10-r,4,wood[4],20,143)
        sprig(8,11,-1);sprig(23,15,1);flower(15,21,5,ROSE)
    elif k==29:
        for x in [6,11,19,25]:
            L(BRONZE[1],16,14,16+(x-16)//2,21,x,25,w=3)
            L(BRONZE[4],16,14,16+(x-16)//2,21,x,25)
        leaf(10,11,7,wood,-1);leaf(21,11,7,wood);B(15,12,2,7,wood[2])
    elif k==30:
        crescent(14,14,10,ice)
        for x,y,r in [(10,22,4),(17,20,5),(23,22,4)]:O(x,y,r,r,ice[3]);O(x,y-1,r-1,r-1,ice[4])
        twin(20,10,6);glint(26,6,2,W)
    elif k==31:
        for x,y in [(10,20),(21,17)]:
            bead(x,y,5,ice);B(x+3,y-11,3,12,ice[3]);B(x+3,y-11,1,11,W)
        L(ice[3],14,10,25,7,w=4);L(W,14,9,25,6);glint(6,11,2,PINK)
    elif k==32:
        L(BRONZE[0],16,17,26,27,w=6);L(BRONZE[3],16,17,26,27,w=3)
        disc(13,14,10,BRONZE);O(13,13,6,6,tide[1]);bolt(13,13,6);glint(9,9,3,W)
    elif k==33:
        for j in range(3):disc(11,21-j*3,7,BRONZE)
        disc(21,20,7,LEMON);paw(21,19,2,BRONZE[1]);glint(22,8,3,Y)
    elif k==34:
        wave(16,17);crescent(13,10,6,star);twin(21,14,7);glint(9,19,2,V)
    elif k==35:
        L(W,15,5,15,22,w=2)
        lined(star[2],13,6,13,17,4,17);lined(star[4],18,7,18,17,26,17)
        lined(BRONZE[3],5,20,27,20,22,25,10,25)
        B(11,26,11,2,S);glint(8,7,2,Y);glint(21,9,2,PINK)
    shadow()


def technique(row,col):
    # Odd/even cells are the two branches of one hero's original skill.
    k=row*6+col
    rune(k)
    motif=q.img.copy()
    a,b,c,e,f=FAMS[(k//2)%6]
    q.canvas(32,32)
    Q(0,0,32,32,7,I)
    Q(1,1,30,30,6,a)
    Q(1,1,30,28,6,c)
    Q(2,2,28,26,6,e)
    Q(3,3,26,25,5,mix(a,I,.45))
    L(f,3,7,7,3,16,3)
    for i in range(10):
        x=5+(i*11+k)%22;y=6+(i*3+k)%21
        B(x,y,1+i%2,1,mix(a,e,.28))
    q.img.alpha_composite(motif)
    glint(5,6,1,W);glint(26,25,1,e)


def core(row,k):
    pal=[BRONZE,tide,star,wood][k]
    if k==0:
        gear(16,16,13,BRONZE)
        gear(16,16,9,LEMON,6)
        Q(10,12,5,9,1,I);Q(17,12,5,9,1,I)
        B(11,13,3,6,S);B(18,13,3,6,H)
    elif k==1:
        L(tide[3],3,15,14,9,26,14,w=3);L(W,5,15,15,10,27,14)
        P(WHITE[3],8,26,13,7,19,7,23,26);B(12,12,9,5,ROSE[2])
        B(9,22,14,4,ROSE[2]);B(11,7,10,5,BRONZE[2]);B(13,7,6,4,Y)
        P(ROSE[2],9,7,16,2,23,7);glint(16,9,3,W)
        L(S,5,26,10,28,16,26,23,28,26,26,w=2)
    elif k==2:
        ruby(16,16,12,5)
        arc(16,17,14,5,star[4],10,178,2);glint(21,7,3,W)
    else:
        crown(16,12,6,LEMON)
        disc(16,17,11,BRONZE);O(16,16,7,7,wood[0])
        L(W,16,10,16,16,21,18,w=2)
        glint(16,16,2,Y);bead(16,26,3,LEMON)
    shadow()
    if row:
        glint(7,7,3,W);glint(24,23,3,pal[4])
        glint(26,7,2,Y)


if __name__ == '__main__':
    tile('qtech',6,6,32,technique)
    tile('titancores',4,2,32,core)
