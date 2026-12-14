"""Four clockwork dioramas, designed for 240 x 124 native pixels."""
import quest_art as q
from quest_art import canvas, B, D, L, P, Q, O, cloud, glint, grad, mix, pick, rnd, stone, crystal, tower, tree, mill, gate, five, bush, W, I, A
from PIL import Image
from math import sin,cos,pi
def cog(x,y,r,a,b,c,n=10):
    for j in range(n):
        u=j*2*pi/n
        def rad(v,w):return (round(x+v*cos(w)),round(y+v*sin(w)))
        pts=[rad(m,u+p*pi/n) for m,p in ((r-3,-.74),(r+1,-.52),(r+1,.44),(r-3,.79))]
        P(a,*sum(pts,()))
        D(*rad(r,u),c)
    O(x,y,r-2,r-2,a);O(x,y,r-4,r-4,b);O(x,y,r-6,r-6,a)
    for k in range(6):
        u=k*pi/3
        L(b,x,y,round(x+cos(u)*(r-5)),round(y+sin(u)*(r-5)),w=2)
    O(x,y,r//3+1,r//3+1,a);O(x,y,r//3,r//3,b);O(x-1,y-1,1,1,c)
def pipe(x,y,h,c):
    a,b,d,e=c
    B(x,y,11,h,a);B(x+1,y,8,h,b);B(x+2,y,3,h,d)
    for yy in range(y,y+h-1,20):
        B(x-2,yy,15,6,a);B(x-1,yy+1,13,2,d);B(x+1,yy+1,3,3,e)
        B(x+6,yy+1,3,2,b)
palettes=[
 '71b8d2 ffdf98 fff5ca 9c974e 49665c 2d434c 703946 ce7041 ffc04b fff49f',
 '267ab5 60ceee ffe7a7 497cac 224e80 1a3359 254957 2a858d 5cdedf e5fffb',
 '252254 736fc0 e6b0e9 5864a4 303965 241e51 3f4b84 6485ca a7c2ff f2f1ff',
 '16193b 543575 ef969b 8f587a 55335f 271c44 62305d a9406d ff996f ffed9c'
]
def stage(k):
    q.seed.seed(58381921+k*115)
    a,b,c,f,m,h,d,e,l,n=['#'+i for i in palettes[k].split()]
    canvas(240,124)
    grad(0,0,240,99,[a,mix(a,b,.38),b,c],3)
    if k>=2:
        for j in range(70):
            x=rnd(0,238);y=rnd(1,58)
            if j%6==0:glint(x,y,1,n)
            else:D(x,y,pick([n,l,c]))
        if k==2:
            for x in range(240):
                t=x/27
                y=round(22+9*sin(t)+6*cos(t*1.9))
                for i in range(24):
                    if y-i<0:break
                    col=mix('#73feef','#a0eaff',.5+.5*sin(t))
                    B(x,y-i,1,1,mix(q.img.getpixel((x,y-i)),col,(24-i)**2/1000))
    sun=(27,40,17,35)[k]
    O(51,31,sun,sun,mix(b,c,.42));O(51,31,sun-2,sun-2,n)
    if k==3:
        for j in range(-3,4):
            a1=round(36*sin(j*.4))
            O(54,31+a1,abs(25-j*4),max(1,4-abs(j)),mix('#f475a8','#ffbc88',(j+3)/6))
        O(55,29,29,29,'#754278');O(58,28,27,27,'#462957')
        for t in [i/90 for i in range(522)]:
            x=round(51+44*cos(t));y=round(31+9*sin(t)-15*cos(t))
            if y>=32 or (x-54)**2+(y-31)**2>1000:B(x,y,2,2,n)
    for j in range(8):
        x=-15+j*36;y=rnd(18,63);z=rnd(6,17)
        cloud(x,y,z,mix(f,c,.46),mix(b,c,.68),c)
    for row in (0,1):
        for x in range(-10,270,16):
            w=rnd(15,32);y=rnd(42+row*18,65+row*12)
            col=mix(f,m,row*.59)
            P(col,x-w,92,x,y,x+2,y,x+w,92)
            P(mix(col,m,.48),x-1,y,x+w,92,x+3,92)
            if k==2 or y<50:P('#ffe7e0',x-8,y+11,x,y,x+9,y+11,x+2,y+7,x-2,y+10)
    if k==0:
        for x in [2,35,79,171,224]:tree(x,98,rnd(18,26),(h,d,'#477453','#82ad52','#d1de60'))
        for x in [42,205]:
            B(x-4,47,9,48,h);B(x-2,47,4,48,d)
            cog(x,58 if x<90 else 47,21,h,e,n)
        for x in [5,14,220,234]:pipe(x,rnd(27,47),78,(h,d,e,l))
        for x in range(-6,251,14):
            bush(x,91,rnd(7,15),h,'#296553','#77b444')
            q.flower(x,83,pick(['#ed534f',n,W]))
    if k==1:
        grad(0,73,240,38,['#6edfeb','#30a4bb',m],2)
        for j in range(118):
            B(rnd(0,239),rnd(73,100),rnd(2,16),1,pick([c,n,m,l]))
        for x in (25,195,229):
            y=rnd(20,49)
            B(x-1,y,2,84-y,h);P(h,x-22,75,x+21,75,x+13,83,x-15,83)
            P(m,x+3,y+2,x+19,70,x+3,70);P(W,x+4,y+6,x+16,68,x+4,68)
            P(h,x-17,72,x-3,y+9,x-3,72);P(l,x-15,70,x-4,y+12,x-4,70)
            P('#ff7156',x,y,x+13,y+3,x,y+5)
            B(x-19,77,36,2,'#f6ae4d')
        for x in (0,48,187,229):
            Q(x,33,9,71,2,h);B(x+2,35,4,64,d);B(x+2,36,1,61,l)
            Q(x-3,26,15,20,3,h);Q(x-1,28,11,14,3,'#fc7048');Q(x+1,30,7,10,2,A);B(x+3,31,3,8,W)
        for x in range(0,240,2):B(x,round(48+10*abs(sin(x/25))),2,2,h)
    if k==2:
        for x in (17,34,61,164,203,225):tree(x,91,rnd(13,20),(h,d,d,e,l),1)
        for x in range(-5,250,13):
            stone(x,98,rnd(10,31),(h,d,e))
        for x in [2,10,27,48,181,203,219,230]:crystal(x,100,rnd(21,54),h,e,l,n)
        for _ in range(68):
            x,y=rnd(1,239),rnd(12,96);B(x,y,pick([1,2]),1,W)
    if k==3:
        for x in (14,42,167,200,232):
            tower(x,101,rnd(36,57),rnd(8,12),h,d,e,A)
        for x in (1,22,187,216):
            cog(x,rnd(62,82),rnd(10,20),h,d,l)
        for x in (12,230):
            pipe(x-4,27,73,(h,d,e,l));five(x,22,11,h);five(x,22,9,l);five(x-1,20,4,n)
    B(0,93,240,31,h)
    for x in range(0,240,12):
        B(x,94,10,3,d);B(x+1,94,8,1,l)
        B(x+4,98,2,4,e);B(x+6,98,3,4,d)
    grad(0,100,240,20,[l,e,d,h],2)
    for y in [100,104,110,117]:
        B(0,y,240,1,h)
        for x in range(rnd(0,30),240,38):
            L(h,x,y,x+(x-120)//16,y+6)
            B(x+2,y+1,32,1,mix(e,l,.3) if y<=104 else d)
    O(119,105,74,9,h);O(119,104,69,8,d);O(119,103,63,6,l);O(119,103,59,5,h);O(119,102,55,4,d)
    for j in [0,1]:
        for x in range(-10,74,19):
            xx=x if not j else 239-x
            cog(xx,125,rnd(10,17),I,h,e)
        five(12 if not j else 227,108,5,l)
    return q.img
def gem(x,y,r,c):
    P(c,x-r,y,x,y-r-2,x+r,y,x,y+r+2)
    P(W,x-r+1,y,x-1,y-r+1,x-1,y+1)
def rune(i):
    k=i//5;j=i%5
    a,b,c,n=[['#562638','#c84d41','#ff9b4c','#ffe87e'],['#143552','#24669b','#44cde7','#d5ffef'],['#4b2453','#c6376c','#f875a7','#ffce6e'],['#382965','#6a51bf','#b394ff','#c9ffff']][k]
    canvas(36,36)
    Q(0,0,36,36,6,I);Q(1,1,34,34,6,b);Q(2,2,32,32,5,c);Q(3,3,30,30,5,a);Q(5,5,26,26,5,mix(I,a,.35))
    for x in [5,30]:
        for y in [5,30]:B(x-1,y-1,2,2,n)
    for y in range(8,29,4):B(8,y,20,1,a)
    if k==0:
        if j==0:
            L(b,11,28,22,12,w=5);L(n,10,26,21,11,w=1)
            P(c,10,13,17,6,28,15,22,22)
            L(n,10,13,17,6,26,14,w=2);L(b,15,16,21,10,w=3)
        if j==1:
            O(18,18,10,10,b);O(18,18,8,8,c);O(18,18,7,7,a)
            for y in (13,18,23):L(n,13,y,23,y-2,w=2)
            L(W,9,27,27,8,w=2)
        if j==2:
            P(c,9,10,18,7,26,10,25,21,17,28,10,22);P(b,18,9,25,11,23,20,18,25)
            L(I,19,6,15,15,21,17,16,29,w=3);L(n,18,7,14,15,20,17,15,27,w=1)
        if j==3:
            for x in [9,15,21]:
                B(x,9,5,18,b);B(x,10,5,13,c);B(x,10,4,3,n)
                L(a,x,11,x+4,15)
        if j==4:cog(18,18,10,b,n,W);gem(18,18,4,c)
    if k==1:
        if j==0:
            O(18,18,10,10,c);O(18,18,8,8,I);O(18,18,5,5,b)
            B(17,5,2,26,n);B(5,17,26,2,n);O(18,18,2,2,W)
        if j==1:
            for x in (9,15,21):L(c,x,10,x+5,17,x,24,w=3)
            glint(26,17,3,W)
        if j==2:
            P(c,7,10,29,17,6,27,12,18);P(n,8,11,26,17,15,17)
            L(W,15,18,25,17);B(6,16,5,1,b)
        if j==3:
            O(17,17,9,9,b);O(14,15,6,6,c);O(13,13,3,3,W);L(n,22,22,28,28,w=4)
        if j==4:gem(17,18,10,c);gem(17,18,6,b);glint(25,9,3,W)
    if k==2:
        if j==0:
            P(b,8,20,12,9,15,14,20,6,27,20,21,28,13,27)
            P(c,11,20,17,12,16,17,21,13,25,22,19,27,14,25);P(n,14,21,18,16,22,23,18,27)
        if j==1:
            for x,y in ((10,21),(16,14),(23,22)):
                L(c,x,y,x+5,y-10,w=3);O(x,y,3,3,n);D(x,y,W)
        if j==2:five(18,18,12,b);five(18,17,10,c);five(17,16,6,n);glint(17,15,3,W)
        if j==3:
            for x in [10,18,25]:crystal(x,26,14+(x==18)*6,b,c,n,W)
        if j==4:
            O(17,18,9,9,b);O(16,17,7,7,c);O(14,15,4,4,n)
            L(W,9,26,26,9,w=2);glint(27,11,3,W)
    if k==3:
        if j==0:
            B(11,10,13,4,c);B(11,12,2,11,c);B(22,12,2,10,c)
            for x,y in [(10,23),(21,22)]:O(x,y,4,3,n);B(x-2,y-2,3,1,W)
        if j==1:
            for r in [10,6,3]:L(n if r==6 else c,13+r//2,17-r,13+r,17,13+r//2,17+r,w=2)
            O(10,17,2,2,W)
        if j==2:
            O(18,26,3,3,c);B(17,7,3,4,n);Q(11,10,15,15,6,b);Q(12,11,11,12,4,c)
            B(8,22,21,3,n);B(14,13,2,6,W)
        if j==3:
            for x,y in [(11,13),(23,13),(17,23)]:O(x,y,4,4,b);O(x,y,3,3,c);D(x-1,y-1,W)
            L(n,11,13,23,13,17,23,11,13)
        if j==4:
            for x,y in [(12,20),(19,14),(24,23)]:glint(x,y,5,c);glint(x,y,3,n)
    return q.img
if __name__=='__main__':
    img=Image.new('RGBA',(240,124*4))
    for j in range(4):img.paste(stage(j),(0,124*j))
    img.save(q.dest/'titanland.png',optimize=True)
    img=Image.new('RGBA',(36*5,36*4))
    for j in range(20):img.paste(rune(j),(36*(j%5),36*(j//5)))
    img.save(q.dest/'titanrunes.png',optimize=True)
