"""Freight line: twelve station panoramas and the orange courier locomotive."""
from PIL import Image
import quest_art as q
from quest_art import canvas, B, D, L, Q, O, P, grad, mix, bush, glint, five, crystal, cloud, mill, tower, tree, rnd, pick, I, W, A
palettes=[
 "449eee 93eeff fff2af 72acc5 40838e 2b6664 5ea663 bedd5b",
 "6ea5c9 a1eadb fff9bd 7fa6ba 497f8b 265068 218271 9ac454",
 "697bda f9b6cb ffd594 c57ca1 934e82 513362 aa5372 fca463",
 "45275e bb476a ff884c 803b64 612f5b 352041 c34252 f99e4b",
 "de7f9e fab895 fff3cf be7b97 924566 57334a b8474d e98972",
 "197cb3 59d2ed fffcb7 4995bc 246594 254771 109eaa 59ffd6",
 "7f576f ec9161 ffe191 8f465f 623654 3b263f 964557 f06945",
 "282568 6850aa a396fa 583687 463572 241e51 1f8598 56edde",
 "16193c 382966 db74a1 56377d 35274e 21203e 864298 f281a4",
 "63559b fca7c3 ffe1db a17baf 6c619b 383366 d571ab ffdfe2",
 "6166d2 c18cff ffe3ac 9c6bab 655595 4c3b74 e37188 ffdba0",
 "181c51 3265a4 86fadf 2e5c9e 313d7a 1f235e 2589ad 8af7e6"
]
def home(x,y,w,h,c,b,l,roof):
    B(x-w,y-h,w*2,h,c);B(x-w+2,y-h,w+4,h-1,b);B(x-w+3,y-h+2,w,h//2,l)
    for a in range(x-w+3,x+w-1,6):
        B(a,y-7,4,7,c);B(a+1,y-6,2,4,A)
    P(c,x-w-3,y-h+3,x-w+2,y-h-4,x+w,y-h-4,x+w+3,y-h+3)
    P(roof,x-w-1,y-h+2,x-w+3,y-h-3,x+w-1,y-h-3,x+w+1,y-h+2)
    B(x-w+3,y-h-4,2*w-5,1,l);B(x-w-2,y-h+3,w*2+5,1,c)
    for xx in range(x-w+5,x+w,5):B(xx,y-h-2,1,4,c)
def pier(x,y,c,b,l):
    B(x-4,y-23,8,24,c);B(x-3,y-22,5,22,l);B(x-1,y-22,3,22,b)
    for y1 in (y-16,y-8):B(x-3,y1,6,4,'#e65e46')
    B(x-6,y-24,12,3,c);B(x-4,y-30,8,7,c);B(x-3,y-29,6,5,A)
    B(x-2,y-29,3,4,W);P(c,x-6,y-30,x,y-36,x+6,y-30)
    D(x,y-36,A);glint(x+5,y-27,3,W)
def scene(k):
    q.seed.seed(603238+k)
    a,b,c,f,g,h,j,l=['#'+v for v in palettes[k].split()]
    canvas(368,60)
    grad(0,0,368,50,[a,b,c],2)
    if k==11:
        for n in range(0,368,2):
            y=14+int(7*q.sin(n/19)+7*q.sin(n/34))
            for u in range(0,18,2):
                B(n,y-u,2,2,mix(q.img.getpixel((n,max(0,y-u))),['#85ffcf','#5be7ee','#e086fd'][n//130],(18-u)/23))
    if k in [3,7,8,10,11]:
        for _ in range(60):
            x=rnd(0,367);y=rnd(1,29)
            if rnd(1,6)==1:glint(x,y,1,W)
            else:D(x,y,W)
    O(285,17,12,12,mix(b,c,.65));O(285,17,10,10,'#fff3a6');O(284,16,8,8,W)
    if k in [3,7,8,11]:O(288,14,8,8,b)
    for x in (5,42,137,209,248,310):
        cloud(x,rnd(6,19),rnd(6,12),mix(f,c,.3),mix(b,c,.36),mix(c,W,.44))
    for x in range(-15,405,18):
        w=rnd(18,50);y=rnd(16,35)
        P(f,x-w,44,x,y,x+w,44)
        P(mix(f,g,.33),x,y,x+w,44,x+5,44)
        if k in [1,4,9,11]:
            P(c,x-6,y+5,x,y,x+8,y+5,x+2,y+3,x,y+6)
    for x in range(0,385,6):
        B(x,43-rnd(4,15),rnd(7,19),17,g)
        if rnd(0,2)==0:B(x+1,36,2,2,A)
    if k in [5,8,9,10,11]:
        grad(0,35,368,18,[c,f,g])
        for _ in range(65):B(rnd(0,368),rnd(35,49),rnd(1,12),1,pick([W,f,b]))
    if k==0:
        mill(84,44,22,h,'#ce5243',W,A,.51);mill(135,45,16,g,j,W,A,.2)
    if k==1:
        for x in range(14,165,18):tree(x,45,rnd(7,13),(h,g,h,j,l),1)
        P(I,62,43,83,19,106,43);P('#ec7242',65,42,83,21,100,42);P(h,70,42,78,29,83,42)
    if k in [2,3,6,8]:
        for x in range(3,347,23):
            height=rnd(10,26)
            if k==6:
                B(x,45-height-10,8,height+10,h);B(x+2,35-height,4,height+10,j)
                B(x-1,35-height,10,3,c);B(x-1,39-height,10,2,l)
            home(x,46,11,height,h,j,l,g)
        if k==2:tower(90,40,23,6,h,j,c,A)
        if k==8:
            for x in [67,89,111]:tower(x,44,23+(x==89)*5,7,h,j,l,A)
            five(89,19,5,A)
    if k==3:
        for x in range(0,381,18):
            y=6+round(4*q.sin(x*.05));L(h,x-18,6+round(4*q.sin((x-18)*.05)),x,y)
            Q(x-4,y+1,9,11,2,h);Q(x-3,y+2,7,8,2,'#ff5b37');B(x-1,y+3,3,6,A);B(x,y+11,1,4,A)
    if k==4:
        for i in range(3):home(57+i*28,45,17,rnd(15,22),h,j,c,g)
        for x in [87,124,288]:
            for z in range(3):cloud(x+z*2,42-9*z,6,l,c,W)
    if k==5 or k==11:
        pier(80,43,h,g,W)
        for x in [99,140,207]:
            B(x,23,1,18,h);P(W,x+1,24,x+11,36,x+1,36);P(c,x-1,28,x-1,36,x-9,36)
            P(g,x-10,37,x+14,37,x+9,41,x-5,41)
    if k==7:
        for x in range(4,355,10):crystal(x,45,rnd(11,35),h,j,l,W)
    if k==9:
        for x in [58,88,133,249]:tree(x,47,rnd(11,18),(h,g,'#8d4577',j,l))
        for _ in range(35):B(rnd(0,367),rnd(0,47),2,1,W)
    if k==10:
        for x in range(8,340,50):
            O(x,26,14,4,h);O(x,24,14,3,j);B(x-1,9,2,19,g);five(x,8,6,A)
            cloud(x+17,35,14,f,c,W)
    for x in [3,21,298,326,357]:
        bush(x,45,11,h,j,l)
    # Destination stop with gabled ticket hall, clock, post and company flag.
    home(320,47,24,19,I,'#a14c50','#ffd993','#c4383b')
    B(303,19,5,17,I);B(304,20,3,6,'#bb6a52')
    B(320,11,1,11,I);P('#fa4c42',321,11,335,12,331,14,335,16,321,16);B(323,12,3,3,A)
    P(I,300,30,320,16,340,30);P('#e05b39',303,29,320,18,337,29)
    P('#ff9562',307,27,320,18,316,27)
    O(320,26,6,6,I);O(320,26,5,5,A);O(320,26,4,4,W);L(I,320,23,320,26,323,27)
    B(315,34,10,14,I);B(316,35,8,11,'#573446');B(321,40,2,2,A)
    for x in [302,330]:
        B(x,34,7,8,I);B(x+1,35,5,6,'#ffb24c');B(x+1,35,2,4,W)
    for x in [286,350]:
        B(x-1,24,3,24,I);Q(x-4,18,9,11,3,I);Q(x-3,19,7,9,2,'#70454b');O(x,23,2,2,'#80fb73');D(x-1,22,W)
    B(0,46,368,7,h);B(0,46,368,1,l)
    for x in range(3,368,4):B(x,46,rnd(1,4),rnd(1,4),j)
    B(0,50,368,10,I);B(0,50,368,1,W);B(0,51,368,2,'#957689')
    for x in range(3,368,10):
        B(x,54,7,5,'#633647');B(x,54,6,2,'#ca7c5b');D(x+2,56,A)
    B(0,58,368,1,'#613953')
    return q.img
def wheels(x,y,r,k):
    O(x,y,r,r,I);O(x,y,r-1,r-1,'#c24539');O(x,y,r-2,r-2,'#673348')
    for i in range(3):
        t=i*q.pi/3+k*q.pi/12;dx=round((r-1)*q.cos(t));dy=round((r-1)*q.sin(t))
        L('#f5784b',x-dx,y-dy,x+dx,y+dy)
    O(x,y,1,1,A);D(x,y,W)
def locomotive(k):
    canvas(160,44)
    B(3,34,150,4,I)
    for i,(c,d) in enumerate([('#4b77b5','#93ebfd'),('#a04850','#ffc978'),('#358581','#83ffb3')]):
        x=3+i*31
        for j in [0,1]:
            xx=x+1+12*j
            Q(xx,16-j*3,13,14+j*3,2,I);B(xx+1,17-j*3,11,12+j*3,'#cf7342')
            B(xx+1,17-j*3,11,3,A);L('#943e42',xx+1,28,xx+11,18-j*3,w=2);B(xx+4,17-j*3,3,4,W)
        Q(x-2,25,30,12,2,I);B(x,26,26,8,c);B(x,26,26,2,d)
        for j in range(4):B(x+2+6*j,29,4,4,d);B(x+2+6*j,29,3,3,c)
        for u in (5,21):wheels(x+u,39,4,k)
        B(x+11,26,5,8,W);B(x+10,29,7,3,A)
    Q(94,12,27,25,2,I);Q(96,14,23,19,2,'#c73f44');B(98,14,18,15,'#59263a')
    # Driver with raised ears and a navy cap.
    B(99,18,17,11,I)
    for xx in (99,112):
        B(xx,14,4,7,I);B(xx+1,15,2,4,'#ff9761')
    Q(100,18,15,12,2,'#ffa949');Q(103,22,12,7,2,'#fff0bb')
    for xx in [106,112]:B(xx,21,2,3,I)
    B(109,24,2,1,I);D(109,25,I);D(108,26,I);D(111,26,I)
    Q(100,12,13,6,2,I);B(101,13,11,4,'#316696');B(101,15,11,1,A);B(107,17,10,1,I)
    B(95,29,25,2,A);B(101,28,4,3,W)
    Q(91,6,32,7,3,I);B(94,7,25,3,'#3c7897');B(96,7,19,1,'#91d7e4')
    B(135,11,12,15,I);B(137,13,7,11,'#6e485a');B(138,13,2,10,'#ba6d58')
    Q(132,6,17,9,2,I);B(134,8,13,5,'#a9493b');B(134,8,13,2,A)
    Q(116,19,36,18,5,I);Q(118,20,32,15,4,'#c43e3b');B(118,25,31,6,'#f26232');B(120,22,27,2,'#ffb338')
    for x in (121,133,145):
        B(x,20,3,15,'#8a3532');B(x,20,2,11,A);D(x,21,W)
    Q(146,24,11,12,3,I);O(151,29,4,4,'#fe9633');O(152,28,3,3,A);O(153,27,1,1,W)
    P(I,143,35,152,35,159,42,144,42);L('#e35744',147,36,155,40,146,40,147,36)
    B(93,34,57,4,I);B(94,34,53,2,A)
    wheels(105,36,7,k);wheels(121,36,7,k);wheels(138,39,4,k)
    t=k*q.pi*.5;xx=round(2*q.cos(t));yy=round(2*q.sin(t))
    B(104+xx,35+yy,19,3,I);B(105+xx,36+yy,17,1,W)
    return q.img
if __name__=='__main__':
    sheet=Image.new('RGBA',(368,60*12))
    for k in range(12):sheet.paste(scene(k),(0,k*60))
    sheet.save(q.dest/'freightlands.png',optimize=True)
    sheet=Image.new('RGBA',(160,44*4))
    for k in range(4):sheet.paste(locomotive(k),(0,44*k))
    sheet.save(q.dest/'freight.png',optimize=True)
