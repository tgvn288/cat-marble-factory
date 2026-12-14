"""Paint the station visible only on the native edition's title screen."""
from pathlib import Path
import sys
folder=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(folder.parent/'tools'))
import quest_art as q
from quest_art import canvas, B,D,P,L,O,Q,mix,grad,glint,five,ring,cloud,stone,crystal,bush,tree,tower,flower,seed,rnd,pick
seed.seed(81721)
canvas(400,225,'#352041')
grad(0,0,400,128,['#555bbe','#9d72c7','#ee9291','#ffb781','#ffe799','#ffb365'],2)
for i in range(115):
    x=rnd(0,399);y=rnd(0,65)
    D(x,y,pick(['#fff4d2','#fea2cd','#9f8ae5']))
    if i%9==0:glint(x,y,2,'#fffcdc')
for x,y,r in [(195,74,35),(345,68,25)]:
    for j in range(5):
        a=r-j*3;O(x,y,a,a,['#ffb382','#ffc17f','#ffd989','#ffedaa','#fffad8'][j])
for i in range(10):
    cloud(rnd(-45,385),rnd(16,74),rnd(6,18),'#e08da1','#ffaf95','#ffd59d')
for i in range(0,412,46):
    cloud(i-20,rnd(78,87),rnd(13,23),'#db8798','#ffb083','#ffeaa7')
for i in range(40):
    B(rnd(0,385),rnd(30,89),rnd(2,22),1,'#ffce9d')
for k,(a,b) in enumerate([('#d67e98','#ef9c98'),('#a05e86','#c47587'),('#824779','#ad6178')]):
    for x in range(-8,415,7):
        y=rnd(84+k*9,105+k*8)
        w=rnd(6,18)
        B(x,y,w,145-y,a);B(x,y,w//3,145-y,b);B(x-1,y,w+1,2,a)
        if rnd(0,1):B(x+3,y-7,3,7,a)
        if rnd(0,1):B(x+5,y-11,1,12,a)
        for yy in range(y+4,123,4):
            for u in range(x+2,x+w-1,3):
                if rnd(0,3)==0:B(u,yy,2,2,pick(['#ffd890',b,b]))
ink='#342044';steel='#524073';metal='#87618c';cream='#ffe4a0';amber='#ed8349';pink='#cf5260'
def chimney(x,y,w,h):
    B(x,y,w,h,ink);B(x+1,y,w-3,h,'#a14e63');B(x+1,y,2,h,'#e88565')
    for yy in range(y,y+h,7):
        B(x-1,yy,w+2,3,ink);B(x,yy,w-2,1,amber)
    B(x-2,y-1,w+4,2,ink);B(x-1,y-1,w+1,1,cream)
def building(x,y,w,h):
    Q(x,y,w,h,2,ink);B(x+2,y+3,w-4,h-3,'#8a4562');B(x+3,y+3,w-8,h-3,'#bc575b')
    for u in range(x+4,x+w-6,7):
        B(u,y+5,5,h-7,ink);B(u+1,y+6,3,h-9,'#f3895b')
        for v in range(y+6,y+h-3,5):B(u+1,v,3,3,pick([cream,'#fbaf56','#ffdf80']))
    Q(x-2,y-3,w+4,5,1,ink);B(x-1,y-2,w+2,2,'#524070');B(x-1,y-2,w+2,1,'#ffa16f')
def clockhouse(x,y):
    building(x-14,y-5,29,47)
    for j in [-1,1]:
        P(ink,x+j*14,y+1,x+j*14,y-21,x+j*3,y-12,x-j*3,y)
        P(amber,x+j*12,y-6,x+j*12,y-17,x+j*6,y-10)
    ring(x,y,14,ink,'#8a465d',amber)
    ring(x,y,11,ink,'#fff6c4','#ffdd80')
    for j in range(12):
        t=j*q.pi/6;B(round(x+7*q.sin(t)),round(y-1+7*q.cos(t)),1,2,'#b86242')
    L(ink,x+5,y-5,x,y-1,x-4,y-4,w=1);O(x,y-1,1,1,pink)
    B(x-5,y+14,11,3,ink);B(x-4,y+14,9,1,cream)
    glint(x-9,y-8,3,'#fff9d4')
for u in [0,252]:
    chimney(u+6,79,9,48);chimney(u+16,98,7,27);chimney(u+68,91,8,36);chimney(u+80,80,9,50)
    building(u-8,111,107,28);building(u+1,102,26,18);building(u+54,101,36,20)
    clockhouse(u+41,92)
    B(u+77,77,1,14,ink);P(pink,u+78,77,u+90,79,u+85,81,u+78,82);B(u+78,78,6,1,'#ffb361')
tower(193,129,25,6,'#67466d','#b05971','#eb876d','#ffea8f')
tower(210,129,37,8,'#604169','#a3586b','#fd936d','#ffde75')
tower(226,129,30,5,'#824772','#cd6669','#fd936d','#ffde75')
# Trestle and narrow gauge track.
for x in range(-15,422,37):
    B(x,123,32,6,ink)
    for i in range(8):
        q.d.arc((x-4-i,125-i,x+32+i,166+i),180,357,[ink,'#e58265','#a65565',steel,steel,steel,ink,ink][i])
    B(x-7,128,8,30,ink);B(x-6,128,3,30,steel);B(x-6,138,5,2,amber)
B(0,121,400,6,ink);B(0,122,400,1,cream);B(0,124,400,1,metal)
for x in range(0,400,9):
    B(x,125,4,1,'#bf6a76')
for x in range(0,412,10):
    bush(x,rnd(146,153),rnd(8,19),'#29305a','#355976','#479287')
for x,r in [(-2,22),(216,13),(237,25),(392,28)]:
    tree(x,163,r,('#251f45','#67304a','#713557','#b74e67','#fc826c'))
for i in range(62):
    flower(rnd(0,399),rnd(151,160),pick([cream,pink,'#b3fff0']))
# Platform, brass rails and floor boards.
for x in range(0,420,9):
    B(x,150,2,14,ink);B(x,151,1,12,amber)
for y in [148,155]:
    B(0,y,400,3,ink);B(0,y,400,1,cream if y==148 else '#c9765f')
B(0,160,400,65,ink);B(0,161,400,1,'#fff099')
for i in range(6):
    y=162+i*3
    B(0,y,400,2,pick(['#eb8c5f','#bd6357','#8e495a']))
    for x in range((i%2)*14,400,31):
        B(x,y,1,2,ink);B(x+1,y,rnd(3,12),1,'#eda55c')
for i in range(124):
    B(rnd(0,400),rnd(183,224),rnd(2,9),1,pick(['#43274b','#2e2042']))
for x in range(-17,420,24):
    Q(x,190,21,17,2,'#241b37');B(x+1,190,19,1,'#472b52')
for x in [-4,224,396]:
    for i in range(3):
        crystal(x+7*i,166,rnd(10,24),'#292145','#524c9b','#618dd5','#adfaff')
    bush(x,168,12,'#222044','#145276','#27a89a')
for i in range(14):
    B(rnd(0,399),rnd(215,222),rnd(2,6),1,'#603861')
q.img.save(folder/'assets'/'concourse.png',optimize=True)
