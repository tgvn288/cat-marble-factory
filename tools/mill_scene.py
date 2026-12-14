"""Hand-drawn river terraces behind the nine production sites."""
from PIL import Image
import quest_art as q
from quest_art import B,D,L,O,P,Q,glint,mix,grad,cloud,tree,bush,rnd,pick,I,W,A
from supply_art import home
def backdrop(k):
    q.seed.seed(7083)
    sky,light,haze,far,city,deep,mid,turf,stone,sun,water,line,rail=['#'+s for s in [
        '409cf4 91e6ee fff0bd 89b8c6 559293 214559 357376 68b768 326171 fffba4 319eb5 82efe2 f8b379',
        '413079 dd7798 ffc170 aa648c 673e76 302442 613956 b86e68 4d3b5f ffe885 6f5389 f9a4a2 e8a068',
        '141d49 354694 8bc4df 405095 313272 171c39 2a406c 38787b 2d3c66 fbf1c6 255588 66bec9 a9887d'
    ][k].split()]
    q.canvas(486,339)
    grad(0,0,486,74,[sky,light,haze])
    O(393,21,17,17,mix(light,sun,.3));O(393,21,14,14,sun);O(391,20,12,12,W)
    if k==2:
        O(399,16,11,11,mix(light,sky,.62))
        for i in range(62):
            x,y=rnd(0,484),rnd(0,32)
            if i%8: D(x,y,W)
            else:glint(x,y,2,W)
    for x in [-8,74,163,295,406]:
        cloud(x,rnd(7,26),rnd(8,16),mix(haze,far,.45),mix(light,haze,.8),mix(W,haze,.31))
    for i in range(-60,575,20):
        x=i+rnd(0,16);y=rnd(26,58)
        P(far,x-60,79,x,y,x+45,79)
        P(mix(far,city,.32),x,y,x+45,79,x+5,79)
    for x in range(-20,520,15):
        h=rnd(10,32)
        B(x,75-h,14,h,city);B(x+1,74-h,7,h,mix(city,haze,.21))
        if rnd(0,4)==1:
            B(x+1,59-h,6,16,city);B(x,57-h,8,2,deep)
            if k: B(x+1,58-h,2,1,sun)
        for y in range(76-h,70,5):B(x+2,y,3,2,sun if k else light)
    B(0,70,486,270,deep)
    for i in range(3):
        y=79+i*110
        if i:
            grad(0,y-75,486,72,[stone,mid,deep])
            for x in range(-5,492,23):
                B(x,y-55,10,50,deep);B(x+2,y-54,3,50,stone)
                if x%5==1:home(x,y,13,rnd(15,38),deep,mid,turf,stone)
            for x in range(-4,500,7):
                if rnd(1,4)==1:tree(x,y-4,rnd(7,13),(deep,stone,deep,mid,turf),1)
                else:bush(x,y-3,rnd(5,10),deep,mid,turf)
        else:
            for x in range(0,512,9):bush(x,y-3,rnd(5,10),deep,mid,turf)
        B(0,y-3,486,11,deep);B(0,y-2,486,8,stone)
        B(0,y-2,486,1,turf)
        for x in range(-5,490,9):B(x,y,6,2,mid)
        B(0,y+7,486,32,deep)
        for x in range(0,510,18):
            B(x,y+10,14,18,stone);B(x+1,y+11,12,8,deep);B(x+3,y+13,2,4,rail)
        grad(0,y+25,486,10,[deep,water,stone],1)
        for _ in range(58):B(rnd(0,486),rnd(y+25,y+34),rnd(2,19),1,pick([line,water,mid]))
        for a in [14,174,334,462]:
            B(a,y-9,9,33,deep);B(a+2,y-8,5,31,rail);B(a+4,y-6,4,28,mid)
            B(a-2,y-10,13,5,deep);B(a,y-9,9,3,sun)
        for x in [126,286]:
            B(x-4,y-25,66,14,I);B(x-3,y-24,64,11,mid)
            B(x-3,y-24,64,2,rail);B(x-3,y-21,64,6,deep)
            for xx in range(x-2,x+62,7):
                B(xx,y-20,4,4,stone);D(xx,y-20,line)
        if i==2:
            B(0,333,486,6,deep);B(0,334,486,2,rail)
    return q.img
if __name__=='__main__':
    out=Image.new('RGBA',(486,339*3))
    for k in range(3):out.paste(backdrop(k),(0,k*339))
    out.save(q.dest/'millriver.png',optimize=True)
