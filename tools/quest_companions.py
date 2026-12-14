"""Star Companions | map spirits for the expedition.

No UI text or backgrounds baked in. Run with Python and Pillow to rebuild
all five atlases. Character and portrait index = species * 3 + growth.
The first four columns of a character cycle, then gather and release.
The six skill frames play once, centred on target or beneficiary.
"""
from math import pi, tau, sin, cos, sqrt
import quest_art as q
from quest_art import canvas, B, D, P, L, O, Q, glint, five, mix
from quest_sprites import (I, W, Y, H, S, PINK, V, BRONZE,
    WHITE, LEMON, ROSE, COSMOS, EMBER, SOOT, arc, halo, lined, leaf, paw,
    bead, flower, capbell, crescent, gear, snow, tear, flame, bubble,
    heart, bolt, shadow, tile, ngon)
from titan_art import (ROSEWOOD, BISCUIT, JADE, SEA, LIME, INK, RUBY, LILAC,
    FROST, MINT, NOVA, COPPER, GOLD, AMBER, AQUA, enamel, dome, panel, wing)

BUN=('#98576e','#c78683','#efb98d','#ffdfad','#fff8df')
PEACH=('#a04369','#d57079','#f89f9e','#ffccd1','#fff2e8')
CREAM=('#b6666b','#e69571','#ffce88','#fff1b9','#fffae5')
DUSK=('#402259','#674193','#9562c3','#cd99e3','#f3d7ff')
SEAGLASS=('#14536b','#197b9b','#45b3c7','#82e7e5','#daffed')
ORCHID=('#631853','#a93d85','#e965c0','#fface1','#ffe5ee')
FLURRY=('#3d5a90','#6a8cc4','#90bdda','#b4e6fc','#fbffff')
SHERBET=('#7a364c','#be5944','#ed8b43','#ffba56','#ffe59a')
RAINBOW=(ROSE,AMBER,LIME,AQUA,COSMOS,NOVA)
MAGIC=(LIME,ROSE,DUSK,AQUA,AMBER,LILAC,FROST,EMBER,MINT,ROSE,GOLD,COSMOS)

def twinkle(x,y,r=2,c=W,edge=False):
    if edge:glint(x,y,r+1,I)
    glint(x,y,r,c);D(x,y,W)

def floof(x,y,w,h,pal):
    """Soft fur with a cutaway along the chin."""
    O(x,y,w+1,h+1,I)
    O(x,y,w,h,pal[0]);O(x-1,y-1,w-1,h-1,pal[1])
    O(x,y-2,w-1,h-2,pal[2])
    O(x-1,y-h//3,w-3,h//2,pal[3])
    arc(x,y,w-3,h-2,pal[4],219,260,w=2 if w>14 else 1)

def satin(x,y,w,h,pal):
    q.img.alpha_composite(enamel(w,h,pal),(x-w,y-h))

def ear(x,y,w,h,pal,inner,tilt=1):
    lined(pal[1],x-w,y+3,x-w+tilt,y-h//2,x+tilt*2-1,y-h,x+tilt*2+2,y-h,
          x+w+tilt,y-h//2,x+w,y+4)
    P(pal[3],x-w+1,y,x-w+2+tilt,y-h//2,x+tilt*2,y-h+1,x+w-1,y)
    P(inner,x-w+2,y,x+tilt*2,y-h+4,x+w-2,y)

def squint(u,v,w,c=I):
    L(c,u-w,v+1,u-1,v-2,u+1,v-2,u+w,v+1,w=2)

def eyes(x,y,dx,kind='bright',tint=ROSE,blush=True):
    size=4 if portrait else 3
    for side in (-1,1):
        u=x+dx*side
        if blush:
            B(u-1+side*2,y+size,4+int(portrait),2,PINK if K in (1,2,6,8,9,11) else H)
            D(u-1+side*2,y+size,W)
        if F==4 or (F==3 and side==(-1 if K%2 else 1)):
            L(I,u-size,y,u+size,y,w=2)
        elif F==5 or kind=='happy':
            squint(u,y,size)
        else:
            O(u,y,size-1,size+int(portrait),I)
            O(u,y+size-1,max(1,size-2),1,tint[1])
            B(u-1,y-size+1,2,2,W)
            if size>3:B(u+1,y+1,2,2,tint[3])
            else:D(u+1,y+1,tint[3])
            if kind=='lash':L(I,u+side,y-2,u+side*(size+1),y-size,w=2)
            if kind=='fierce':L(I,u-side*size,y-1,u+side*size,y-size-1,w=2)

def grin(x,y,r=3,cat=False):
    if F==5:
        O(x,y+1,r,r,I);B(x-r+1,y+r-1,2*r-1,2,ROSE[2])
        D(x-1,y-1,W)
    elif F==4:
        O(x,y+1,1,2,I)
    elif cat:
        L(I,x-r,y,x-2,y+1,x,y,x+2,y+1,x+r,y)
    else:
        L(I,x-r,y-1,x-1,y+1,x+1,y+1,x+r,y-1)

def nose(x,y,c=I):
    B(x-2,y-1,5,2,c);B(x-1,y+1,3,1,c);D(x-1,y-1,W)

def scarf(x,y,pal,medal=None):
    Q(x-9,y-3,20,7,3,I);Q(x-8,y-2,18,5,2,pal[1])
    B(x-6,y-2,14,2,pal[3]);B(x-5,y-1,5,1,pal[4])
    if medal:bead(x+1,y+2,3,medal)

def paws(x,y,pal,pad=True):
    for d in (-1,1):
        u=x+(6+stage)*d
        v=y+d*A
        dome(u,v,4,3,pal,False)
        if pad:
            B(u-1,v,3,2,PEACH[2]);D(u-2,v-1,PEACH[3]);D(u+2,v-1,PEACH[3])

def mitts(x,y,pal):
    for d in (-1,1):
        u=x+d*(8+stage+int(cast))
        v=y+A*d-int(cast)*4+int(gather)
        dome(u,v,3+int(final),3,pal,False)
        D(u+1,v,pal[4])

def base(x,y,pal,belly,feet=True):
    dome(x,y,9+stage,8+stage,pal,False)
    satin(x+2,y+2,6+stage,5+stage,belly)
    if feet:paws(x,y+7,pal)

def grain(x,y,r,side=1,pal=GOLD):
    """Three pairs of kernels around one central stalk."""
    x2=x+side*round(r*.38)
    L(pal[0],x,y,x2,y-r,w=2)
    for n in range(1,4):
        u=x+round((x2-x)*n/4);v=y-round(n*r/4)
        for s in (-1,1):
            L(pal[1],u,v,u+3*s,v-2,w=3)
            L(pal[3],u,v-1,u+3*s,v-3,w=2)
            D(u+2*s,v-3,pal[4])
    O(x2,y-r,1,2,pal[3]);D(x2,y-r-1,W)

def sprig(x,y,side):
    leaf(x+2*side,y-2,5,LIME,side)
    leaf(x-3*side,y-3,4,JADE,-side)
    grain(x,y,9,side)

def mouse():
    # Harvest mouse: round ears, chubby white cheeks, then a sheaf and a store sack.
    x,y,w,h=HEAD
    fur=(BISCUIT,SHERBET,GOLD)[stage]
    if not portrait:
        for c,r in ((I,4),(PEACH[2],2)):
            L(c,21,33,14,37,8,34,7,29-T,11,26-T,w=r)
        if final:
            dome(12,30,7,8,LIME,False)
            leaf(12,22,6,JADE,-1)
            grain(11,27,11,-1)
        base(23,32,fur,CREAM)
    for side in (-1,1):
        u=x+side*(w-3-int(portrait));v=y-h+2+side*A
        dome(u,v,6+int(portrait),6+int(portrait),fur)
        O(u,v,4+int(portrait),4+int(portrait),PEACH[1])
        O(u+1,v-1,3+int(portrait),3+int(portrait),PEACH[3])
    floof(x,y,w,h,fur)
    for side in (-1,1):
        satin(x+1+side*w//2,y+3,w//2,5+int(portrait),CREAM)
    if stage:
        leaf(x-2,y-h,5,JADE,-1);leaf(x+3,y-h+1,5,LIME)
    if final:
        grain(x-1,y-h+5,8,1)
        for u in (x-5,x+5):D(u,y-h+4,W)
    eyes(x+2,y-1,w//2,tint=GOLD)
    nose(x+2,y+2);grin(x+2,y+4,3,True)
    if portrait:
        scarf(x,y+h+1,JADE if stage else LIME,GOLD)
        sprig(37,43,1)
    else:
        if stage:scarf(24,32,JADE,GOLD if final else None)
        mitts(23,33,fur)
        grain(34,36-2*int(cast),9+stage,1)
        if cast:leaf(36,26,4,LIME)

def rabbit():
    # Floppy eared sakura keeper with a branch of bells in the last stage.
    x,y,w,h=HEAD
    coat=(BUN,PEACH,ROSE)[stage]
    for d in (-1,1):
        u=x+d*(5+int(portrait))
        v=y-h+3
        height=(10,12,13)[stage]-int(portrait)*2
        lean=(6 if d==-1 else 2)+A
        wing(u,v,d*lean,-height,6,coat)
        L(ROSE[2],u,v-1,u+d*(lean-1),v-height+4,w=3)
        L(PEACH[3],u,v-2,u+d*(lean-2),v-height+5)
    if not portrait:
        dome(12,33-T,5,5,CREAM,False)
        base(24,33,coat,CREAM)
        if stage:
            lined(ROSE[1],24,31,13,27+A,9,30+A,16,36,12,41,25,36)
            P(ROSE[3],22,32,14,29+A,11,30+A,16,33,15,38)
    floof(x,y,w,h,coat)
    satin(x+2,y+3,w-3,h-4,BUN if stage else CREAM)
    O(x+1,y-3,w//3,h//2,CREAM[3])
    eyes(x+2,y,w//2,'lash',ROSE)
    nose(x+2,y+3,ROSE[1]);grin(x+2,y+5,3,True)
    if stage:
        leaf(x-w+2,y-h+1,5,JADE,-1)
        flower(x-w+2,y-h+2,5,ROSE if stage==1 else LEMON)
    if final:
        flower(x-3,y-h+1,4,ROSE)
        flower(x+3,y-h+2,3,LEMON)
        capbell(x+w-1,y+5+A,3,GOLD)
    if portrait:
        scarf(x,y+h,ROSE,GOLD)
        capbell(x+2,y+h+1,5,GOLD)
    else:
        mitts(24,34,PEACH)
        capbell(25,35+T,4+int(final),GOLD)

def wisp():
    # A shy candle spirit in an antique lantern with a long smoke tail.
    x,y,w,h=HEAD
    pals=(DUSK,COSMOS,INK)
    pal=pals[stage]
    if not portrait:
        lined(pal[1],13,24,34,26,32,35,29,39,16,42,10,41,16,36,12,33)
        P(pal[3],15,31,29,32,25,37,14,41,19,35)
        if stage:
            for side in (-1,1):
                u=x+side*15;v=y+4+A*side
                wing(x+10*side,y+5,side*8,-6-A*side,5,COSMOS)
                flame(u,v,4,MINT)
    dome(x,y,w,h,pal,False)
    O(x+1,y+1,w-2,h-2,pal[1]);O(x+1,y,w-4,h-3,pal[0])
    for d in (-1,1):
        u=x+1+d*(w//2-1)
        if cast:squint(u,y,3,MINT[3])
        elif F in (3,4):B(u-2,y+1,5,2,MINT[3])
        else:O(u,y,2,4,MINT[2]);B(u-1,y-3,2,4,W)
        B(u+d*3-1,y+4,3,1,PINK)
    L(MINT[3],x-1,y+3,x+1,y+5,x+4,y+3,w=1)
    if stage:
        for d in (-1,1):
            u=x+d*(w-1)
            L(BRONZE[0],u-d*2,y-h+4,u,y,u-d*2,y+h-3,w=4)
            L(GOLD[3],u-d*2,y-h+4,u,y,u-d*2,y+h-3,w=2)
        panel(x-w+3,y+h-3,w*2-5,7,2,GOLD)
        bead(x+1,y+h-1,3,MINT)
    top=y-h+3
    if final:
        dome(x,top-2,7,5,BRONZE)
        panel(x-w+1,top-3,2*w-1,5,2,INK)
        crescent(x,top,5,GOLD)
    elif stage:panel(x-w+2,top-2,2*w-3,5,2,BRONZE)
    flame(x+T,top-4,4,MINT)
    if not portrait:
        for i in (-1,1):
            v=30+i*A
            dome(24+i*11,v,3,3,DUSK,False)
        if final:
            glint(18,10+A,1,W);twinkle(34,11+T,2,MINT[3])

def otter():
    x,y,w,h=HEAD
    fur=(ROSEWOOD,BISCUIT,SEA)[stage]
    if not portrait:
        wing(19,34,-14,-6-T*3,5,fur)
        base(23,32,fur,BUN)
        if stage:
            bubble(8,22+T,3,AQUA)
            bubble(37,34-A,4,SEAGLASS)
    for d in (-1,1):
        u=x+d*(w-2);v=y-h+4+A*d
        dome(u,v,4,4,fur,False);O(u,v,2,2,PEACH[2])
    floof(x,y,w,h,fur)
    satin(x+1,y+3,w-1,h-3,CREAM)
    for u in (x-w//2+1,x+w//2+1):O(u,y-1,4,4,CREAM[3])
    eyes(x+2,y-1,w//2,'bright',SEA)
    for d in (-1,1):
        for j in range(2):
            u=x+2+d*6;v=y+4+2*j
            L(BISCUIT[0],u,v,u+d*7,v-2+j*3)
    nose(x+2,y+2);grin(x+2,y+4,4,True)
    if stage:
        for d in (-1,1):
            u=x+d*5;v=y-h+1
            dome(u,v,5,4,SEA if not final else GOLD,False)
            O(u,v,3,3,AQUA[2]);B(u-1,v-2,3,1,W)
        B(x-1,y-h,3,2,BRONZE[2])
    if final:
        bead(x,y-h-2,3,AQUA)
        bubble(x+w-2,y-h-2,3,AQUA)
    if portrait:
        scarf(x,y+h+1,SEA,AQUA);bubble(39,12,5,AQUA)
    else:
        mitts(23,34,fur)
        # The shell held between the paws grows into a pearl.
        for u in range(21,30,3):
            O(u,34+T,2,3,PEACH[0]);O(u,33+T,1,2,PEACH[3])
        bead(26,36+T,3,AQUA if final else WHITE)

# The portrait deliberately uses a larger head and repositioned costume
# details. Resampling an idle frame would blur the eyes at small UI sizes.
BODY_DIMS=(
    (23,22,11,10),(24,24,11,9),(24,23,11,10),(24,21,11,10),
    (24,23,11,10),(24,22,11,10),(24,23,11,10),(24,22,11,10),
    (24,22,11,10),(24,22,11,10),(24,22,11,10),(25,23,11,10))
def actor(k,f,icon=False):
    global HEAD,K,F,A,T,stage,final,gather,cast,portrait
    K,stage=divmod(k,3);F=f;portrait=icon;final=stage==2
    A=(0,1,0,-1,-1,1)[F];T=(1,0,-1,0,2,-2)[F]
    gather=F==4;cast=F==5
    x,y,w,h=BODY_DIMS[K]
    if icon:
        HEAD=(23,24+int(K in (1,2,8)),w+5+stage//2,h+3+stage//2)
    else:
        HEAD=(x,y+int(gather)-int(cast),w+stage,h+stage//2)
    PAINTERS[K]()
    if icon:
        shadow()
        return
    # Breathing and anticipation are independent of the ear / wing motion.
    if cast:
        for u,v in ((8,13),(37,9),(39,32)):
            twinkle(u,v,2,MAGIC[K][3])
    elif gather:
        for u,v in ((11,12),(39,20)):twinkle(u,v,1,W)
    if final and not cast:
        glint(7,18+2*T,1,MAGIC[K][3])
        glint(39,39-A,1,MAGIC[K][4])
    offset=((0,0),(0,-1),(1,-2),(0,-1),(-1,1),(1,-2))[F]
    layer=q.img.copy()
    canvas(48,48)
    q.img.alpha_composite(layer,offset)

def spirit(row,col):actor(row,col)
def face(row,col):actor(row*6+col,0,True)

PAINTERS=[mouse,rabbit,wisp,otter]

def fennec():
    # Velvet ear flags, tilted sun disk and a trailing desert scarf.
    x,y,w,h=HEAD
    fur=(SHERBET,BISCUIT,GOLD)[stage]
    if not portrait:
        u=6+A;v=21-T
        lined(fur[1],22,36,16,29,u,v,u-1,31,8,37,18,39)
        P(fur[3],19,35,14,30,u+1,v+3,7,31,11,36)
        P(CREAM[3],u+1,v+2,8,29,13,27)
        base(23,33,fur,CREAM)
        if stage:
            u=7;v=29+2*T
            lined(SEA[0],24,31,14,31,u,v,u+1,v+7,17,38,24,35)
            L(SEAGLASS[3],21,32,14,33,u+1,v+2,w=2)
    for d in (-1,1):
        u=x+d*(w-3)
        lean=d*(4 if portrait else 7)+A
        height=16+stage+int(portrait)
        top=y-height
        lined(fur[1],u-d*6,y-4,u+d*1,top+3,u+lean,top,u+lean+d*2,top+3,u+d*5,y-2)
        P(fur[3],u-d*5,y-5,u+lean,top+1,u+lean+d,top+6,u+d*4,y-4)
        P(PEACH[1],u-d*4,y-6,u+lean,top+5,u+d*4,y-5)
        P(PEACH[3],u-d*2,y-5,u+lean,top+8,u+d*2,y-6)
    floof(x,y,w,h,fur)
    for d in (-1,1):
        u=x+d*(w-2)
        P(CREAM[3],x+1,y+3,u+d*2,y-2,u+d*2,y+4,x+2,y+h-1)
    eyes(x+2,y,w//2,'lash',GOLD)
    nose(x+2,y+3);grin(x+2,y+5,3,True)
    if stage:
        L(SEA[0],x-w+3,y-h+3,x+2,y-h+6,x+w-2,y-h+3,w=3)
        L(SEAGLASS[3],x-w+3,y-h+2,x+2,y-h+5,x+w-2,y-h+2,w=2)
        bead(x+2,y-h+5,3,GOLD)
        if final:
            for i in (-1,0,1):
                u=x+2+4*i;v=y-h+1+abs(i)
                bead(u,v,3-i*i,AMBER)
            capbell(x-w+1,y+4+T,3,BRONZE)
    if portrait:
        scarf(x,y+h+1,JADE if not stage else SEA,GOLD)
    else:
        scarf(24,33,SEA if stage else JADE,AMBER if stage else None)
        mitts(23,35,fur)

def crystal(x,y,h,pal):
    q.crystal(x,y,h,I,pal[1],pal[3],pal[4])

def mole():
    # A gem-burrowing mole. Round eyes peek out above a huge pink nose.
    x,y,w,h=HEAD
    coat=(SOOT,DUSK,COSMOS)[stage]
    if not portrait:
        if stage:
            for i in range(3):
                crystal(10+5*i,33,10+3*i+A,LILAC if i!=1 else MINT)
        base(23,33,coat,BUN)
    floof(x,y,w+1,h+1,coat)
    O(x+2,y+4,w-3,h-5,BUN[1])
    O(x+2,y+3,w-4,h-6,BUN[3])
    eyes(x+2,y-1,w//2+1,'bright',LILAC,False)
    dome(x+2,y+2,4+int(portrait),3+int(portrait),ROSE)
    grin(x+1,y+6,3)
    if stage:
        panel(x-w,y-h+2,w*2+1,6,2,GOLD if final else BRONZE)
        for d in (-1,1):
            B(x+d*(w-4),y-h+3,2,2,W)
        bead(x+2,y-h+4,4,MINT)
    else:
        leaf(x,y-h+1,5,LILAC,-1)
    if final:
        for i in (-1,1):crystal(x+2+i*6,y-h+4,8,LILAC)
        crystal(x+2,y-h+1,8,MINT)
    if portrait:
        scarf(x,y+h+1,ORCHID,WHITE)
        for d in (-1,1):crystal(x+d*15,y+h+2,10,LILAC)
    else:
        for d in (-1,1):
            u=24+10*d;v=34+T*d-4*int(cast)
            dome(u,v,5,4,coat,False)
            for i in (-1,0,1):
                P(WHITE[4],u+2*i-1,v,u+2*i,v-5+abs(i),u+2*i+1,v)

def owl():
    x,y,w,h=HEAD
    coat=(FLURRY,FROST,COSMOS)[stage]
    if not portrait:
        dome(23,31,10+stage,9,coat,False)
        satin(24,33,7,6,WHITE)
        for i in (-1,0,1):
            u=24+i*4;v=33+(1-abs(i))*2
            L(FROST[1],u-1,v-1,u,v,u+1,v-1)
        for d in (-1,1):
            u=23+d*6
            dome(u,40+d*A,4,2,GOLD,False)
            for j in range(3):
                length=10-j*2+stage+int(cast)*2
                wing(u,29+j*2,d*length,2+3*j+T*2,5,coat if j!=1 else WHITE)
    ear(x-w+4,y-5,4,8+stage+A,coat,WHITE[3],-1)
    ear(x+w-4,y-5,4,8+stage-A,coat,WHITE[3],1)
    floof(x,y,w,h,coat)
    for d in (-1,1):
        u=x+1+d*(w//2-1)
        O(u,y+1,5+int(portrait)*2,6+int(portrait)*2,WHITE[3])
        if F==4 or (F==3 and d>0):squint(u,y,3)
        else:
            O(u,y,4+int(portrait),4+int(portrait),INK[0])
            O(u,y+1,3+int(portrait),3+int(portrait),AQUA[1 if stage else 2])
            O(u,y,2+int(portrait),3,I);B(u-2,y-2,2,2,W);D(u+1,y+2,AQUA[4])
        B(u-1+d*2,y+5,4,1,PEACH[2])
    P(GOLD[0],x-1,y+2,x+4,y+2,x+1,y+6)
    P(GOLD[3],x,y+2,x+3,y+2,x+1,y+4)
    if stage:
        L(WHITE[3],x-w+1,y-8,x+1,y-4,x+w-2,y-9,w=2)
        snow(x+1,y-h,5,FROST[0]);snow(x+1,y-h,4,W)
        if final:
            for d in (-1,1):wing(x+d*6,y-h+1,d*8,-7+T,4,WHITE)
            bead(x+1,y-h,3,AQUA)
        scarf(x,y+h+1,SEA,AQUA if final else None)

def lizard():
    x,y,w,h=HEAD
    coat=(SHERBET,EMBER,RUBY)[stage]
    if not portrait:
        for c,r in ((I,7),(coat[1],5),(coat[3],3)):
            L(c,21,36,12,37,8,33,8,25+T,w=r)
        flame(8,24+T,4+stage,EMBER if stage<2 else AMBER)
        base(23,33,coat,AMBER)
        for j in range(2):B(21,34+j*3,7,1,BRONZE[1])
    for i in range(stage+1):
        u=x-w+2+i*6;v=y-h+4-i
        lined(GOLD[2],u-4,v+1,u-6,v-7,u+4,v)
        L(GOLD[4],u-4,v-4,u+2,v,w=2)
    floof(x,y,w,h,coat)
    satin(x+3,y+4,w-2,6+int(portrait)*2,CREAM)
    eyes(x+1,y-1,w//2,'fierce' if stage else 'bright',AMBER)
    for u in (x+1,x+5):B(u,y+2,2,1,ROSEWOOD[1])
    grin(x+2,y+5,3 if cast else 5)
    if F!=5:
        for u in (x-1,x+5):P(W,u-1,y+5,u+1,y+5,u,y+8)
    if stage:
        L(RUBY[0],x-w+2,y-5,x-5,y-h+3,x+2,y-5,x+w-3,y-h+2,w=2)
        L(AMBER[3],x-w+2,y-5,x-5,y-h+3,x+2,y-5,x+w-3,y-h+2)
        if final:flame(x+2,y-h+2,5,AMBER)
    if portrait:
        scarf(x,y+h+1,INK,AMBER)
        flame(8,35+T,6,EMBER)
    else:
        mitts(23,33,coat)
        if cast:flame(39,24,4,AMBER)

PAINTERS += [fennec,mole,owl,lizard]

def jelly():
    x,y,w,h=HEAD
    coat=(SEAGLASS,DUSK,ORCHID)[stage]
    if not portrait:
        # Tentacles swing in opposing phases and end in little glowing bells.
        for i in range(-2,3):
            u=x+i*5;v=y+7
            dx=(A if i%2 else T)*2;dy=(T if i%2 else A)
            end=40-abs(i)*2+dy
            pts=(u,v,u-dx,v+4,u+dx,end)
            L(I,*pts,w=5);L(coat[2],*pts,w=3);L(coat[4],*pts)
            bead(u+dx,end,2,MINT if i%2 else LILAC)
        if final:
            for u,v in ((8,26+T),(40,25-T)):bubble(u,v,3,AQUA)
    dome(x,y-1,w+2,h+2,coat)
    for d in (-1,1):
        arc(x,y,w+1,h+1,coat[3],210 if d==-1 else 295,250 if d==-1 else 337,2)
    for i in range(-2,3):
        u=x+i*(6 if portrait else 5)
        v=y+h-4+int(i%2)+A*(i%2)
        dome(u,v,5 if portrait else 4,4,MINT if final else SEAGLASS,False)
    O(x+1,y+1,w+1,h-3,coat[2])
    O(x,y-1,w-1,h-4,coat[3])
    eyes(x+1,y,w//2,'bright',COSMOS);grin(x+1,y+3,3)
    for i in (-1,0,1):
        u=x+i*6;v=y-h+2+abs(i)
        if stage:twinkle(u,v,2 if i else 3,MINT[4])
        else:O(u,v,1,1,W)
    if final:
        tubeY=y-h+3
        arc(x,tubeY-4,9,3,BRONZE[0],0,359,3)
        arc(x,tubeY-4,9,3,AMBER[3],0,359,1)
        five(x,tubeY-5,5,GOLD[0]);five(x,tubeY-5,4,AMBER[3]);D(x,tubeY-5,W)
    if portrait:
        for j in (-2,-1,0,1,2):
            u=x+j*6;v=40-j*j//2
            bead(u,v,3,MINT if j%2 else LILAC)

def curl(x,y,pal,side):
    dome(x,y,6,6,pal,False)
    arc(x,y,4,4,pal[4],80,332,2)
    arc(x+1,y,3,3,pal[1],10,265,1)
    D(x+side,y+1,pal[4])

def sheep():
    x,y,w,h=HEAD
    coat=(WHITE,PEACH,LILAC)[stage]
    if not portrait:
        if stage:
            for j in range(4):
                c=RAINBOW[3-j][3]
                arc(23,23,16+j,13+j,c,175,316,2)
        if final:
            for side in (-1,1):
                for j in (0,1):wing(23+side*8,32+j*3,side*11,-9+9*j+A*2,5,WHITE)
        for i in range(-1,2):dome(23+i*7,33+abs(i)*2,7,6,coat,False)
        for d in (-1,1):dome(23+6*d,39+d*A,4,3,SOOT,False)
    dome(x,y,w,h,BUN if stage==0 else CREAM,False)
    for d in (-1,1):
        curl(x+d*(w-1-2*int(portrait)),y-2+A*d,GOLD if stage else BISCUIT,d)
        O(x+d*(w-1),y+5,4,2,I);O(x+d*(w-1),y+5,3,1,PEACH[2])
    for i in range(-2,3):
        u=x+i*(5 if portrait else 4);v=y-h+abs(i)
        dome(u,v,6 if portrait else 5,5,coat,False)
    for i in range(-1,2):
        u=x+i*5;v=y-h+3
        O(u,v,4,4,coat[3])
    if stage:
        for i in range(-1,2):
            u=x+i*4;v=y-h+1
            bead(u,v,2,RAINBOW[(i+1)*2])
    if final:
        five(x,y-h,6,GOLD[0]);five(x,y-h,5,GOLD[3]);five(x,y-h-1,3,W)
    eyes(x+1,y+1,w//2-1,'bright',ORCHID)
    nose(x+1,y+4,ROSE[1]);grin(x+1,y+6,3,True)
    capbell(x+1,y+h+2,4 if portrait else 3,GOLD)

def sparrow():
    x,y,w,h=HEAD
    coat=(BISCUIT,COPPER,SEA)[stage]
    if not portrait:
        for i in (-1,0,1):
            wing(17,32,-12+abs(i)*2,i*6+T*2,4,coat if i else AMBER)
        dome(23,32,10+stage,8,coat,False)
        satin(25,34,7,5,CREAM)
        for d in (-1,1):
            u=24+d*5
            L(I,u,38,u,41+d*A,u+3,41+d*A,w=3)
            L(GOLD[3],u,38,u,41+d*A,u+3,41+d*A,w=1)
        for i in (1,0):
            wing(19,30+i*4,-10-i,-4+6*i+A*4,5,coat if i else GOLD)
    # Wing-nut gear behind the far wing.
    if stage:
        gear(x-w+5,y-3,8,BRONZE,8,F*pi/8)
        bead(x-w+5,y-3,3,AQUA)
    dome(x,y,w,h,coat)
    satin(x+2,y+3,w-3,h-4,CREAM)
    for i in (-1,1):
        u=x+2+i*(w//2)
        if final or portrait:
            O(u,y,6,6,I);O(u,y,5,5,GOLD[3]);O(u,y,4,4,SEA[0])
            if F in (3,4):B(u-3,y,7,2,AQUA[3])
            else:O(u+1,y,2,3,AQUA[2]);B(u-1,y-2,2,2,W)
    if not final and not portrait:eyes(x+2,y,w//2,'bright',SEA)
    lined(GOLD[2],x-1,y+3,x+6,y+2,x+8,y+4,x+3,y+7)
    L(GOLD[4],x+1,y+4,x+6,y+3)
    if stage:
        panel(x-7,y-h-1,15,6,2,GOLD)
        v=y-h-3
        L(I,x,v,x,y-h+1,w=3);L(GOLD[2],x,v,x,y-h+1)
        length=(10,5,2,7,3,11)[F]
        if final:
            O(x,v,length,3,I);O(x,v,length-1,2,AQUA[3])
        bead(x,v,3,ROSE)
    elif not portrait:wing(x-2,y-h+1,-7,-7+T,4,BRONZE)
    if not portrait:
        gear(16,32,7,GOLD,8,F*pi/12);bead(16,32,2,AQUA)
    else:
        scarf(x+2,y+h+1,COPPER,AQUA)
        gear(x-w+5,y+8,7,GOLD);bead(x-w+5,y+8,3,AQUA)

def comet():
    # A miniature astral whale. Its forked tail is hinged at the lower fluke.
    x,y,w,h=HEAD
    coat=(COSMOS,DUSK,INK)[stage]
    if not portrait:
        u=10;v=18+T*2
        for c,r in ((I,10),(coat[2],8),(coat[3],4)):
            L(c,21,31,u,25,u,v,w=r)
        wing(u,v,-6,-6-A,4,coat);wing(u,v,5,-8+A,4,coat)
        glint(u,v-2,2,AQUA[3])
        if stage:
            for i in (-1,1):
                twinkle(u+6*i,27+A*i,1,AQUA[4])
    dome(x,y,w+2,h+2,coat)
    O(x+1,y+4,w+1,h-3,FLURRY[2]);O(x+2,y+3,w-1,h-4,WHITE[3])
    for i in (-1,0,1,2):
        u=x+1+4*i;v=y+h-3
        L(FLURRY[2],u,v-2,u+1,v+1)
    O(x+1,y-2,w+1,h-3,coat[2])
    eyes(x+2,y,w//2,'happy' if stage==0 else 'bright',NOVA)
    grin(x+2,y+4,3)
    if not portrait:
        wing(x-2,y+6,-9,-1+T*2,5,coat)
        wing(x+8,y+7,7,1-T,4,coat)
    # A constellation and a growing, orbiting golden moon.
    if stage:
        L(MINT[3],x-7,y-6,x-2,y-h+1,x+5,y-6,x+9,y-h+3)
        for dx,dy in ((-7,-6),(-2,-h+1),(5,-6),(9,-h+3)):glint(x+dx,y+dy,1,W)
        u=x+1;v=y-h-3
        if final:
            arc(x,y+6,w+6-int(portrait),9,GOLD[1],13,164,3)
            arc(x,y+6,w+6-int(portrait),9,GOLD[4],13,164,1)
            bead(x-T*4,y+15,4,ORCHID)
            crescent(u,v,6,GOLD)
            twinkle(u+4,v-3,2,W)
        else:
            five(u+T,v,4,AMBER[3]);D(u+T,v,W)
    else:
        glint(x+3,y-h+2,2,W)
    if portrait:
        u=x-w+3;v=y+9
        wing(u+2,v-1,-6,3,6,coat)

PAINTERS += [jelly,sheep,sparrow,comet]

# Effects are built at native resolution. A thin, translucent edge remains
# legible both on the lava maps and against the golden desert sky.
def motif(k,x,y,r):
    if k==0:
        leaf(x-2,y+2,r,LIME,-1);grain(x,y+5,r+4,1)
    if k==1:flower(x,y,r,ROSE)
    if k==2:flame(x,y+3,r,MINT)
    if k==3:bubble(x,y,r,AQUA);twinkle(x-r//2,y-r//2,2,W)
    if k==4:
        for i in range(8):
            a=i*pi/4
            L(GOLD[3],x+round(r*cos(a)),y+round(r*sin(a)),x+round((r+2)*cos(a)),y+round((r+2)*sin(a)))
        bead(x,y,r-1,AMBER)
    if k==5:crystal(x,y+r,r*2,LILAC)
    if k==6:snow(x,y,r,FROST[3]);D(x,y,W)
    if k==7:flame(x,y+2,r,EMBER)
    if k==8:tear(x,y+2,r-1,MINT)
    if k==9:heart(x,y,r,ROSE)
    if k==10:gear(x,y,7,GOLD);bead(x,y,2,AQUA)
    if k==11:five(x,y,r+1,COSMOS[1]);five(x,y,r,V);five(x-1,y-1,r-2,W)

def alpha(c,a):return tuple(mix(c,c,0))+(a,)

def circle(r,a,x=48,y=48):
    return x+round(r*cos(a)),y+round(r*sin(a))

def aura(row,col):
    k=row*3+col
    pal=MAGIC[k]
    edge=pal[3];bright=pal[4]
    # Two small particle orbits and a tapered radial glow.
    for i in range(13):
        v=30+i
        halo(48,48,v,v,alpha(pal[2],max(0,60-abs(i-6)*9)))
    halo(48,48,34,34,alpha(edge,176))
    for j in range(8):
        a=j*45
        arc(48,48,40,40,alpha(pal[2],126),a+6,a+40,2)
        arc(48,48,41,41,alpha(edge,215),a+10,a+28,1)
        arc(48,48,31,31,alpha(bright,170),a-4,a+4,1)
        for offset in (-6,6):
            u,v=circle(37,(a+offset)*pi/180)
            O(u,v,1,1,alpha(bright,176))
        if j%2:
            u,v=circle(38,a*pi/180)
            motif(k,u,v,6)
        else:
            u,v=circle(37,a*pi/180)
            glint(u,v,4,edge);glint(u,v,2,W)
            u,v=circle(43,(a-8)*pi/180);glint(u,v,1,bright)
            u,v=circle(43,(a+8)*pi/180);glint(u,v,1,bright)
    # Individual borders built from leaves, droplets, diamonds or stars.
    for i in range(8):
        u,v=circle(43,(i+.5)*pi/4)
        if k in (0,1,9):
            O(u,v,2,1,JADE[3] if k!=9 else RAINBOW[i%6][3])
            D(u-1,v,W)
        elif k in (3,8):
            bubble(u,v,2,pal)
        elif k in (6,10,11):
            glint(u,v,2,edge)
        else:ngon(u,v,2,4,bright)

def spritz(k,f,n,reach=34,palette=None):
    pal=palette or MAGIC[k]
    for j in range(n):
        a=j*tau/n+.13*f
        r=round(reach*(.3+f*.14))-(j%3)*3
        u,v=circle(r,a)
        if j%3:
            glint(u,v,1+(f in (2,3)),pal[3] if j%2 else W)
        else:
            L(pal[2],u,v,*circle(r+5,a),w=2)
            L(W,u,v,*circle(r+3,a))

def cross(x,y,r,pal):
    for i,c in ((0,pal[0]),(1,pal[3])):
        B(x-r+i,y-2+i,2*r+1-2*i,5-2*i,c)
        B(x-2+i,y-r+i,5-2*i,2*r+1-2*i,c)
    glint(x,y,r-2,W)

def effect(k,f):
    pal=MAGIC[k]
    # 0–1 gather, 2–3 contact, 4–5 leave a short trail.
    z=(4,7,11,13,8,4)[f]
    distance=(4,14,25,31,36,39)[f]
    if k==0:
        y=68-f*6
        for d in (-1,1):
            u=48+d*(9+f*3)
            grain(u,y+3,10+z,d)
            leaf(u-d*3,y+2,6+z//3,LIME,-d)
            if f in (1,2,3,4):cross(u+3*d,y-21,4,LIME)
        cross(48,y-9,max(6,z),MINT)
        for i in range(3):
            v=69-f*2+i*4;r=9+f*4-i*4
            arc(48,v,r,5,alpha(LIME[3],206-i*48),10,170,2)
        spritz(k,f,10)
    elif k==1:
        # A stream of falling blossom bells.
        for i in range(7):
            x=16+i*10+round(4*sin(i+f));y=12+((f*11+i*21)%68)
            if i%2:flower(x,y,4+z//4,ROSE)
            else:
                P(ROSE[2],x-5,y-2,x-3,y+3,x+1,y+2,x+4,y-3,x-1,y-4)
                L(ROSE[4],x-2,y+1,x+3,y-3,w=2)
        if f<5:
            x=49;y=21+10*f
            capbell(x,y,5+z,GOLD)
            flower(x+7,y-10,7,ROSE)
            L(ROSE[3],x-6,y-11,x-13,y-19,x-18,y-6,w=3)
        if f>=2:spritz(k,f,12)
    elif k==2:
        r=z*2+5
        for j in range(5):
            u,v=circle(distance,.9*f+j*tau/5)
            flame(u,v+4,4+z//3,MINT)
        O(48,47,r,r,alpha(DUSK[1],130))
        for i in range(2):
            arc(48,47,r+3*i,r+3*i,DUSK[3],f*40+i*180,f*40+i*180+143,2)
        if f in (2,3):
            crescent(47,47,z+4,MINT)
            glint(55,40,5,W)
        else:flame(48,51,z,MINT)
    elif k==3:
        r=(10,21,33,37,36,29)[f]
        O(48,48,r,r,alpha(AQUA[2],50))
        bubble(48,48,r,AQUA)
        arc(48,48,r-3,r-3,W,206,240,2)
        arc(48,48,r-3,r-3,W,30,58,2)
        for i in range(6):
            u,v=circle(r,.4*f+i*pi/3)
            bubble(u,v,3+i%4,AQUA)
        if f in (1,2,3,4):
            y=55-f*3
            lined(SEA[2],48-z,y-z,48,y-z-5,48+z,y-z,48+z-2,y+3,48,y+z+3,50-z,y+3)
            L(MINT[3],49-z,y-z+1,48,y-z-3,47+z,y-z+1,46+z,y+3,48,y+z+1,50-z,y+3,49-z,y-z+1,w=2)
            paw(48,y,3,W)
    elif k==4:
        for i in range(6):
            x=48+round(3*sin(i*.8+f));y=70-i*8
            r=1+i*4+z
            a=(f*65+i*28)%360
            arc(x,y,r,6,alpha(GOLD[2],155),a,a+269,5)
            arc(x,y-1,r,6,AMBER[3],a+8,a+145,2)
            arc(x,y-2,r-2,5,W,a+15,a+86)
            u,v=circle(r,a*pi/180,x,y)
            if 5<v<89:bead(u,y+int(v>y)*5-2,2,AMBER)
        if f in (1,2,3,4):
            for i in (0,1):
                u,v=circle(27,i*pi+f)
                glint(u,v,3,W)
        spritz(k,f,8)
    elif k==5:
        y=68-f
        for i in (-2,-1,0,1,2):
            u=48+i*13
            height=(15-3*abs(i))+round(z*(3.6-.5*abs(i)))
            if f==5:height//=2
            if height>8:
                crystal(u,y-3*abs(i),height,LILAC if i%2==0 else MINT)
                twinkle(u-3,y-height-abs(i)*3+3,2,W)
        for r in (distance,distance+3):
            arc(48,67,r,6,LILAC[3],10,176,2)
        spritz(k,f,10)
    elif k==6:
        for i in range(5):
            a=f*.3+i*tau/5
            u,v=circle(distance,a)
            if f<5:wing(u,v,round(-12*sin(a)),round(12*cos(a)),5,FLURRY)
            snow(u,v,4,FROST[4])
        if f in (1,2,3,4):
            snow(48,48,z*2+3,SEA[2])
            snow(48,48,z*2+1,AQUA[3])
            snow(48,48,z+5,W)
            glint(48,48,7,W)
        else:snow(48,48,9,FROST[3])
    elif k==7:
        for j in range(5):
            u=16+j*16;v=63+round(sin(f+j)*6)
            r=z+int(j==2)*3
            flame(u,v,r,AMBER if j%2 else EMBER)
            glint(u+2,v-2*r-5,2,AMBER[3])
        arc(48,66,12+2*z,8,EMBER[3],0,180,3)
        arc(48,65,12+2*z,8,AMBER[3],5,130)
        if f>=2:spritz(k,f,14)
    elif k==8:
        for i in range(6):
            u,v=circle(distance,i*pi/3+.3*f)
            bubble(u,v,4+z//4,MINT)
            if i%2:twinkle(u,v,2,MINT[4])
        for i in range(3):
            u=34+i*14;v=68-f*8+6*int(i!=1)
            tear(u,v,4+z//4,SEAGLASS)
        if f in (1,2,3,4):
            cross(48,48,z,MINT)
            for j in (-1,1):
                x=48+j*22
                L(MINT[2],x,68,x,24,w=3);L(W,x,35,x,54)
                twinkle(x,26+f*3,3,W)
    elif k==9:
        for i,p in enumerate(RAINBOW):
            r=14+f*4+i*2
            arc(48,53,r,r-6,p[3],182,359,2)
        for d in (-1,1):
            x=48+d*(14+f*4)
            for j in (-1,0,1):
                O(x+j*5,55+abs(j)*2,5,4,FLURRY[2])
                O(x+j*5,54+abs(j)*2,5,4,WHITE[3])
        if f<5:
            for d in (-1,1):
                wing(48+d*z,48,d*15,-f*2-5,7,WHITE)
            heart(48,53-f*2,z+3,ROSE)
            cross(48,53-f*2,5,MINT)
        else:spritz(k,f,11)
    elif k==10:
        for i in range(3):
            a=f*.66+i*tau/3
            u,v=circle(min(33,distance),a)
            gear(u,v,8+i,GOLD,8,f*.3)
            bead(u,v,3,AQUA)
        if f in (1,2,3,4):
            gear(48,48,z+7,BRONZE,10,f*.28)
            bead(48,48,z-2,SEA)
            bolt(48,48,z-1,AMBER)
        if f in (2,3,4):spritz(k,f,9)
    else:
        if f<5:
            u=74-f*12;v=17+f*13
            for i,c in enumerate((COSMOS[2],NOVA[2],AQUA[3],W)):
                L(c,u,v,min(90,u+26+i*4),max(7,v-29),w=10-2*i)
            five(u,v,z+7,COSMOS[0]);five(u,v,z+5,GOLD[3]);five(u-1,v-1,z+1,W)
        for j in range(6):
            x=12+((j*17-6*f)%70);y=12+((j*23+9*f)%72)
            twinkle(x,y,2+(f==3),AQUA[3] if j%2 else NOVA[3])
        if f>=2:
            spritz(k,f,12)
            arc(46,60,distance,distance//4,NOVA[3],0,180,2)
            if f>=4:twinkle(46,60,9-(f-4)*4,W)
    if f==5:
        q.img.putalpha(q.img.getchannel('A').point(lambda v: v*2//3))

def icon(row,k):
    if k==0:
        tear(16,19,8,AQUA)
        arc(16,19,7,7,SEA[2],8,113,2)
        glint(13,17,3,W);D(20,22,W)
        glint(23,8,2,S)
    elif k==1:
        lined(NOVA[1],16,2,21,11,29,16,21,21,16,29,11,21,3,16,11,11)
        P(ORCHID[2],16,4,20,12,27,16,17,18,16,27,12,20,5,16,13,13)
        P(ORCHID[3],16,5,16,16,5,16,13,12)
        P(ORCHID[4],16,16,20,12,26,16,19,17,16,24)
        glint(14,13,3,W);glint(24,7,2,Y)
    elif k==2:
        for u,v in ((10,13),(16,10),(22,13)):
            dome(u,v,5,5,BISCUIT)
        P(GOLD[3],14,8,10,6,11,12);P(GOLD[3],18,8,22,6,21,12)
        panel(4,14,24,12,4,SEA)
        panel(3,13,26,6,2,AQUA)
        paw(16,21,2,W)
    elif k==3:
        for d in (-1,1):
            wing(16,21,d*13,-10,5,LILAC)
            wing(16,23,d*11,2,4,WHITE)
        five(16,14,10,BRONZE[0]);five(16,14,8,GOLD[3]);five(16,14,5,W)
        glint(23,5,2,NOVA[3]);glint(8,8,1,AQUA[3])
    elif k==4:
        dome(16,17,11,11,LIME)
        Q(13,13,7,12,2,JADE[0]);Q(14,13,5,10,1,W)
        P(JADE[0],7,16,16,6,25,16);P(W,9,15,16,8,23,15)
        glint(23,7,2,Y)
    elif k==5:
        for d in (-1,1):
            wing(16+5*d,18,d*6,-9,5,AQUA)
            wing(16+5*d,19,d*7,-1,4,WHITE)
        dome(16,18,8,9,LILAC)
        for u in (13,19):
            O(u,18,1,2,I);D(u,17,W)
        L(I,14,21,16,22,18,21)
        five(16,9,6,GOLD[0]);five(16,9,5,GOLD[3]);D(16,8,W)
    shadow()

if __name__=='__main__':
    tile('qspirit',6,36,48,spirit)
    tile('qspiritface',6,6,48,face)
    tile('qspiritaura',3,4,96,aura)
    tile('qspiritfx',6,12,96,effect)
    tile('qspiriticon',6,1,32,icon)

