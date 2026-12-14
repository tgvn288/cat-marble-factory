"""Draw achievement paint jobs without rebuilding the factory.

Run with Python and Pillow from any directory. Outputs are the numbered
frame/cart/panel sprites. Pass --preview to write a contact sheet to qa/.
Use --only 18 19 20 to redraw just the three final editions.
Every source alpha mask is preserved, including the glass area and chute.
"""
import json
from argparse import ArgumentParser
from math import sin
from pathlib import Path
from PIL import Image, ImageColor, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "art"
NEAREST = Image.Resampling.NEAREST

# Ink, enamel shadow, metal, bevel, main lamps, lamp centre, glint, inlay.
SKINS = {
    9: ("leaf",    "#181b32 #213948 #216554 #459747 #73da55 #fff586 #fff9cb #ffc551"),
    10: ("post",   "#15132d #19244b #234384 #375cbb #588bf8 #ffb451 #fff3b9 #a2eeff"),
    11: ("citrus", "#211534 #34284a #8a395d #d85463 #ff7969 #67fff1 #fffecc #ffc950"),
    12: ("factory","#210f2b #421731 #761931 #b12a2e #fb483d #ffd449 #fffabb #ff8a2e"),
    13: ("starbit","#18132e #252049 #39337d #604cbf #966fff #fff168 #fffada #6ce8ff"),
    14: ("blossom","#221334 #3e1d42 #791e5e #bf2d75 #ff549e #ffd674 #fff6d2 #ffa9cb"),
    15: ("train",  "#141829 #192d40 #254966 #337e9c #49b1d4 #ffc969 #fff8d7 #d77a3e"),
    16: ("foil",   "#171330 #262049 #403770 #6653b4 #8b7bf6 #82ffc8 #fffcdd #f69dd4"),
    17: ("beacon", "#131e39 #16324a #195374 #208090 #30cfbf #efffff #ffffff #95f296"),
    18: ("gear",   "#221321 #472439 #763a3b #bf6637 #ffac49 #7effda #fff3ba #f6cb69"),
    19: ("heart",  "#271736 #402247 #723669 #b34a83 #ff88c7 #ffeda3 #fff8f1 #9cedad"),
    20: ("pulse",  "#131233 #1b1f4a #2d327a #345cc3 #5691ff #fff08e #f4fffd #65e1ff"),
}
SIZES = {"frame": (502, 367), "cart": (68, 44), "panel": (250, 282)}


def rgb(col):
    return ImageColor.getrgb(col) if isinstance(col, str) else col


def mix(left, right, amount):
    return tuple(round(a+(b-a)*amount) for a,b in zip(rgb(left),rgb(right)))


def rim_colors(original, steps):
    """Preserve luminance differences in the original hand-painted case."""
    inks = { "#211933": steps[0], "#312542": steps[1],
             "#392338": mix(steps[0],steps[1],.7), "#392842": steps[1] }
    def remap(px):
        if not px[3]:
            return px
        source = "#%02x%02x%02x" % px[:3]
        if source in inks:
            return rgb(inks[source]) + (px[3],)
        value = .65*max(px[:3]) + .25*px[1] + .10*min(px[:3])
        q = min(5.999, max(0,(value-18)/36.1))
        return mix(steps[int(q)],steps[int(q)+1],q%1) + (px[3],)
    table = {v:remap(v) for count,v in original.getcolors(65536)}
    out = Image.new("RGBA",original.size)
    px = original.get_flattened_data() if hasattr(original,"get_flattened_data") else original.getdata()
    out.putdata([table[x] for x in px])
    return out


class Case:
    def __init__(self, k, original, icon):
        self.k = k
        self.icon = icon
        self.p = SKINS[k][1].split()
        self.img = rim_colors(original,self.p)
        self.d = ImageDraw.Draw(self.img)
        self.mask = original.getchannel("A")

    def box(self,x,y,w,h,c):
        self.d.rectangle((x,y,x+w-1,y+h-1),fill=c)

    def line(self,c,*coords,w=1):
        self.d.line(coords,c,width=w)

    def shape(self,c,*coords):
        self.d.polygon(coords,fill=c)

    def oval(self,x,y,w,h,c):
        self.d.ellipse((x-w,y-h,x+w,y+h),fill=c)

    def panel(self,x,y,w,h,r,c):
        u=x+w-1;v=y+h-1
        self.shape(c,x+r,y,u-r,y,u,y+r,u,v-r,u-r,v,x+r,v,x,v-r,x,y+r)

    def spark(self,x,y,r=2):
        c=self.p[5]
        self.box(x-r,y,r*2+1,1,c);self.box(x,y-r,1,r*2+1,c)
        self.box(x,y,1,1,self.p[6])

    def lamp(self,x,y,r):
        a,b,c,d,n,l,w,s=self.p
        self.oval(x,y,r,r,a)
        self.oval(x,y-1,r-1,r-1,n)
        self.oval(x-1,y-2,r-2,r-2,l)
        self.box(x-r//2,y-r//2-1,2,2,w)
        self.box(x,y+r-2,2,1,s)

    def paw(self,x,y,c):
        self.oval(x,y+2,3,2,c)
        for j in [-1,0,1]:self.oval(x+3*j,y-2+abs(j),1,1,c)
        self.box(x-1,y+1,2,1,self.p[6])

    def petal(self,x,y):
        a,b,c,d,n,l,w,s=self.p
        for u,v in [(0,-2),(-2,-1),(2,-1),(1,2),(-1,2)]:self.oval(x+u,y+v,1,1,s)
        self.oval(x,y,1,1,l);self.box(x-1,y-1,1,1,w)

    def cog(self,x,y):
        a,b,c,d,n,l,w,s=self.p
        for dx,dy in [(0,3),(3,0),(-3,0),(0,-3),(2,2),(2,-2),(-2,2),(-2,-2)]:
            self.box(x+dx-1,y+dy-1,2,2,s)
        self.oval(x,y,3,3,l);self.oval(x,y,2,2,s);self.oval(x,y,1,1,a)
        self.box(x-2,y-2,2,1,w)

    def motif(self,x,y,j):
        # A nine-pixel unit that appears on the upright, the sash and the cart.
        a,b,c,d,n,l,w,s=self.p
        if self.k==9:
            if j%2==0:
                for sign in (-1,1):
                    self.shape(l,x,y,x-4*sign,y,x-4*sign,y-2*sign,x-2*sign,y-sign)
                    self.shape(w,x,y,x,y-4*sign,x+2*sign,y-4*sign,x+sign,y-sign)
                self.oval(x,y,1,1,s);self.box(x,y,1,1,w)
            else:
                self.line(l,x,y+4,x,y-3)
                self.shape(n,x,y+2,x-4,y+1,x-4,y-2,x-1,y-1)
                self.shape(n,x,y-1,x+1,y-3,x+4,y-4,x+3,y-1)
                self.box(x+2,y+2,2,2,s)
        elif self.k==10:
            if j%2==0:
                self.box(x-4,y-2,9,6,l);self.box(x-4,y-3,9,5,w)
                self.line(d,x-4,y-3,x,y,x+4,y-3)
                self.box(x-1,y,3,2,"#ed6042")
            else:
                self.oval(x,y,4,4,n);self.oval(x,y,3,3,l)
                self.box(x,y-3,1,4,a);self.line(a,x,y,x+2,y)
                self.box(x-2,y-2,1,1,w)
        elif self.k==11:
            if j%2==0:
                self.oval(x,y,4,4,s);self.oval(x,y,3,3,w);self.oval(x,y,2,2,s)
                self.box(x-2,y,5,1,w);self.box(x,y-2,1,5,w)
                self.box(x+1,y-4,3,1,l)
            else:
                self.line(c,x,y+4,x,y-4,w=3)
                self.line(n,x-4,y-2,x-4,y,x,y+2,x+4,y,x+4,y-3,w=2)
                self.line(s,x,y+3,x,y-4)
                for u,v in [(-4,-2),(0,-4),(4,-3)]:self.box(x+u,y+v,1,2,w)
        elif self.k==12:
            if j%2==0:self.cog(x,y)
            else:
                self.shape(n,x-3,y+2,x-3,y-2,x-2,y,x,y-4,x+2,y,x+3,y-2,x+3,y+2,x,y+4)
                self.shape(l,x-2,y+2,x,y-2,x+2,y+2,x,y+3)
                self.box(x,y,1,2,w)
        elif self.k==13:
            if j%2==0:
                self.shape(l,x,y-4,x+1,y-1,x+4,y-1,x+2,y+1,x+3,y+4,x,y+2,x-3,y+4,x-2,y+1,x-4,y-1,x-1,y-1)
                self.spark(x,y,2)
            else:
                self.oval(x,y,3,3,n);self.oval(x-1,y-1,2,2,s)
                self.line(l,x-4,y+2,x-1,y+2,x+4,y-2)
                self.box(x-2,y-2,2,2,w)
        elif self.k==14:
            if j%2==0:self.paw(x,y,l)
            else:self.petal(x,y)
        elif self.k==15:
            if j%2==0:
                # Copper steam whistle.
                self.box(x-3,y+2,7,3,s);self.box(x-2,y+2,5,1,l)
                self.box(x-2,y-3,5,5,s);self.box(x-1,y-3,2,5,l)
                self.box(x-3,y-4,7,2,l);self.box(x-2,y-4,4,1,w)
                self.box(x+1,y-1,2,2,a)
            else:
                self.oval(x,y,4,4,s);self.oval(x,y,3,3,l)
                self.oval(x,y,2,2,b);self.line(s,x-2,y-1,x+2,y+1)
                self.box(x-1,y-1,2,2,n);self.box(x-3,y-3,2,1,w)
        elif self.k==16:
            if j%2==0:
                self.box(x-4,y-3,9,7,l);self.box(x-3,y-2,7,5,w)
                self.line(d,x-4,y-3,x,y,x+4,y-3)
                self.oval(x,y+1,1,1,"#ee587a");self.box(x-1,y,1,1,s)
            else:
                self.oval(x,y,4,4,l);self.oval(x+1,y-1,3,3,b)
                self.box(x+2,y-3,1,3,w);self.box(x+1,y-2,3,1,w)
                self.box(x-2,y+2,1,1,w)
        elif self.k==17:
            if j%3==0:self.paw(x,y,l)
            elif j%3==1:
                self.shape(n,x-5,y+3,x-1,y-4,x+5,y+3)
                self.shape(l,x-4,y+1,x-1,y-4,x+3,y+1,x,y,x-1,y+2,x-2,y)
                self.box(x-4,y+3,9,1,s)
            else:
                for i in [-1,1]:
                    self.line(n,x-3,y-3*i,x+3,y+3*i)
                self.line(l,x,y-4,x,y+4);self.line(l,x-4,y,x+4,y)
                for i in [-1,1]:
                    self.line(w,x-1,y+3*i,x,y+2*i,x+1,y+3*i)

        elif self.k==18:
            if j%2:self.cog(x,y)
            else:
                self.oval(x,y,4,4,s);self.oval(x,y,3,3,b)
                self.line(l,x-2,y,x,y+1,x+2,y-2,w=1)
                for dx in (-2,0,2):self.box(x+dx,y-3+abs(dx)//2,1,1,w)
        elif self.k==19:
            if not j%3:self.paw(x,y,l)
            elif j%3==1:
                self.line(s,x,y+4,x+1,y-3)
                for i in range(3):
                    self.box(x-2,y+1-2*i,2,2,l);self.box(x+1,y+2-2*i,2,2,l)
                self.box(x,y-4,1,2,w)
            else:
                self.oval(x-2,y-1,2,2,n);self.oval(x+2,y-1,2,2,n)
                self.shape(n,x-4,y,x+4,y,x,y+4);self.box(x-3,y-2,2,1,w)
        elif self.k==20:
            if j%2:
                self.shape(s,x,y-5,x+4,y,x,y+5,x-4,y)
                self.shape(c,x,y-4,x+3,y,x,y+4,x-3,y)
                self.spark(x,y,2)
            else:
                self.oval(x,y,4,4,l);self.oval(x,y,3,3,b)
                self.line(w,x,y-3,x,y,x+2,y+1);self.box(x,y,1,1,s)

    def aurora(self,x,y,width,height):
        """Quantized pleats in a green and cyan sky."""
        a,b,c,d,n,l,w,s=self.p
        for i in range(width):
            offset=round(1.3*sin(i*.21)+sin(i*.42))
            yy=y+height//2+offset
            length=min(yy-y,1+(i*7)%max(1,height//2))
            self.box(x+i,yy-length,1,length,d if i%3 else c)
            self.box(x+i,yy-1,1,2,n)
            self.box(x+i,yy,1,1,s if i%13<7 else l)

    def wings(self,x,y,size,side):
        a,b,c,d,n,l,w,s=self.p
        for j in range(2,-1,-1):
            u=x+side*(size-2*j);v=y-5+j*4
            self.shape(d,x,y,u,v,u-side,v+3,x+2*side,y+4)
            self.line(l,x,y+2,u-side,v+1,w=2)
            self.line(w,x,y+1,u,v)

    def cargo(self,x,y,side):
        a,b,c,d,n,l,w,s=self.p
        def at(value):return x+value if not side else x+87-value
        for yy,col in [(8,s),(9,l)]:self.box(x+2,y+yy,84,1,col)
        for j in range(3):
            u=min(at(3+17*j),at(18+17*j))
            self.panel(u,y+2,15,6,1,c)
            self.box(u+1,y+2,13,1,n)
            self.box(u+2,y+4,11,2,d)
            for dx in [3,8]:
                self.line(l,u+dx,y+3,u+dx+3,y+5)
                self.line(s,u+dx,y+5,u+dx+3,y+3)
            for dx in (2,12):self.oval(u+dx,y+8,1,1,a)
        u=at(56)
        self.box(min(u,at(68)),y+1,12,7,s)
        self.box(min(u,at(68)),y+1,12,1,l)
        self.box(min(at(58),at(65)),y+3,6,3,b)
        self.box(min(at(59),at(64)),y+3,5,2,n)
        self.box(min(at(68),at(81)),y+4,14,4,d)
        self.box(min(at(68),at(81)),y+4,14,1,n)
        self.box(min(at(74),at(78)),y+1,4,6,s)
        self.box(min(at(73),at(79)),y+1,6,1,l)
        self.box(min(at(81),at(83)),y+5,3,2,w)
        for v in [58,65,73,79]:
            self.oval(at(v),y+8,2,2,a)
            self.oval(at(v),y+8,1,1,l)
        for v in [35,44,51]:
            self.box(at(v),y+1,2,1,w)

    def sash(self,x,y,side):
        """Narrow decorative panoramas at each end of the cabinet."""
        a,b,c,d,n,l,w,s=self.p
        self.panel(x,y,88,11,2,a);self.box(x+2,y+1,84,9,b)
        if self.k==9:
            self.line(c,x+2,y+7,x+25,y+4,x+48,y+7,x+65,y+4,x+85,y+8,w=3)
            self.line(d,x+2,y+9,x+25,y+7,x+44,y+9,x+62,y+6,x+84,y+9)
            for u in range(7):
                xx=x+7+12*u;yy=y+5
                if u%3==1:self.motif(xx,yy,0)
                else:
                    self.oval(xx,yy,2,2,l)
                    self.box(xx,yy-1,1,3,s);self.box(xx-1,yy,3,1,s)
                    self.box(xx+4,yy-3,2,2,w)
        elif self.k==10:
            # Live train-window sequence, warm cabin lights in a dark blue shell.
            for j in range(2):
                u=x+4+40*j
                self.panel(u,y+1,39,8,2,d)
                self.box(u+1,y+1,36,1,s)
                self.box(u+1,y+8,36,1,l)
                for m in range(5):
                    v=u+3+m*7
                    self.box(v,y+3,5,4,a);self.box(v,y+3,4,3,l if (m+j+side)%2 else s)
                    self.box(v,y+3,2,1,w)
                self.box(u+3,y+9,5,1,c);self.box(u+30,y+9,5,1,c)
        elif self.k==11:
            for z in range(7):
                u=x+4+z*11;v=y+3+(z%2)*2
                self.line(l,u,v+1,u+3,v-1,u+6,v+1,u+9,v-1,u+12,v,w=2)
                self.line(w,u,v,u+3,v-2,u+6,v,u+9,v-2)
                self.box(u+2,y+8,4,1,n);self.box(u+3,y+7,3,1,s)
                if z%2:self.box(u+6,v+2,2,2,w)
        elif self.k==12:
            for j in range(7):
                u=x+j*12+3
                if j%2:self.cog(u+4,y+5)
                else:
                    self.shape(n,u,y+8,u+4,y+2,u+10,y+2,u+6,y+8)
                    self.shape(l,u,y+7,u+4,y+2,u+8,y+2,u+5,y+7)
                    self.box(u+4,y+2,4,1,w)
        elif self.k==13:
            coordinates=[(x+5+j*11,y+3+4*(j%2)) for j in range(8)]
            self.line(d,*[v for p in coordinates for v in p],w=2)
            for j,(u,v) in enumerate(coordinates):
                if j%3==2:self.motif(u,y+5,0)
                else:
                    self.box(u-1,v-1,3,3,s);self.box(u,v,1,1,w)
                self.box(u+5,y+2,1,1,l)
        elif self.k==14:
            for j in range(7):
                u=x+7+12*j
                if j%3==0:self.motif(u,y+5,0)
                else:
                    self.shape(s if j%2 else l,u-4,y+2,u+4,y+2,u,y+8)
                    self.box(u-4,y+2,8,1,w)
                    self.box(u-1,y+4,2,2,n)
            self.box(x+2,y+1,84,1,c)
        elif self.k==15:
            self.cargo(x,y,side)
        elif self.k==16:
            for j in range(3):
                u=x+15+29*j
                self.wings(u-4,y+5,7,-1)
                self.wings(u+4,y+5,7,1)
                self.motif(u,y+5,0)
                self.box(u-13,y+3,1,2,s)
                self.box(u+12,y+6,2,1,l)
        elif self.k==17:
            self.aurora(x+2,y+1,84,9)
            for m in range(5):
                u=x+10+m*17
                v=y+2+(m+side)%3
                self.shape(c,u-8,y+10,u,v,u+8,y+10)
                self.shape(d,u-8,y+10,u,v,u-2,y+9)
                self.shape(l,u-5,v+5,u,v,u+5,v+5,u+1,v+4,u,v+5,u-2,v+3)
                self.box(u+7,y+1,1,1,l)

        elif self.k==18:
            for i in range(10):
                u=x+i*8+5
                self.shape(n if i%2 else d,u-3,y+10,u+1,y+2,u+5,y+2,u+1,y+10)
            self.box(x+1,y+5,86,3,b);self.box(x+2,y+6,84,1,l)
            for u in (x+12,x+43,x+75):self.cog(u,y+6)
        elif self.k==19:
            for i in range(83):
                u,v=x+2+i,y+6+round(2*sin(i*.2))
                self.box(u,v,1,1,s)
                if i%8==0:self.oval(u,v-2,1,1,s)
            for j in range(5):
                self.motif(x+10+j*16,y+5,(j+side)%3)
        elif self.k==20:
            for j in range(20):
                u=x+5+j*4;h=2+int(6*abs(sin(.75*j)))
                self.box(u-1,y+10-h,3,h,c);self.box(u,y+10-h,1,h,n)
                self.box(u,y+10-h,1,1,w if j%3 else l)
            for u in (x+12,x+43,x+75):self.spark(u,y+4,3)

    def beacon(self,x,y):
        a,b,c,d,n,l,w,s=self.p
        self.panel(x-11,y-8,23,17,3,a)
        self.panel(x-10,y-7,21,15,3,l)
        self.panel(x-9,y-6,19,13,2,c)
        self.panel(x-8,y-6,17,12,2,b)
        self.img.alpha_composite(self.icon.resize((16,16),NEAREST),(x-8,y-8))
        self.box(x-10,y-2,1,4,w);self.box(x+10,y-2,1,4,w)
        self.box(x-7,y-7,4,1,w)

    def frame(self):
        a,b,c,d,n,l,w,s=self.p
        for side in [0,1]:
            x=8+485*side
            for base,h in ((41,45),(274,56)):
                self.panel(x-7,base,15,h,3,a)
                self.panel(x-6,base+1,13,h-2,2,d)
                self.panel(x-5,base+2,11,h-4,2,b)
                self.box(x-5,base+4,1,h-8,n)
                self.box(x+5,base+4,1,h-8,c)
                count=3 if h==45 else 4
                for j in range(count):
                    self.motif(x,base+10+j*12,j+side+(count==4))
            for v in [102,190]:
                self.panel(x-6,v,13,76,3,a)
                self.panel(x-5,v+1,11,74,2,n)
                self.panel(x-4,v+2,9,72,2,b)
                self.box(x-4,v+5,1,66,c)
                self.box(x+4,v+5,1,66,c)
                for j in range(9):
                    yy=v+7+j*7
                    self.box(x-3,yy-1,7,6,a)
                    self.box(x-2,yy,5,4,c)
                    self.box(x-1,yy,3,3,d)
                    self.box(x-2,yy,4,1,mix(d,n,.6))
                self.box(x-2,v+2,5,1,l);self.box(x-2,v+72,5,1,s)
            for y in [31,92,184,335]:
                self.panel(x-6,y-6,13,13,3,a)
                self.panel(x-5,y-5,11,11,3,c)
                self.panel(x-4,y-4,9,9,2,b)
                self.motif(x,y,int(y in (31,335)))
            sx=29+356*side
            for y in (2,353):self.sash(sx,y,side)
            for y in (9,356):self.beacon(14+474*side,y)
            for y in (6,358):
                x0=131+191*side
                self.panel(x0,y-3,50,7,2,a)
                for j in range(8):
                    u=x0+3+j*6
                    self.box(u,y-2,3,4,n if j%2 else s)
                    self.box(u,y-2,3,2,w if j%2 else l)
        # A shallow central inlay leaves the original glass and conveyor exposed.
        for y in (6,358):
            self.box(196,y-2,110,6,b)
            self.box(196,y-2,110,1,n)
            self.box(196,y+3,110,1,d)
            for j in range(9):
                u=201+j*12
                if j in (0,4,8):self.motif(u,y+1,0)
                elif j%2:self.spark(u,y,2)
                else:self.box(u-3,y,7,2,s);self.box(u-2,y,4,1,w)
        for j in range(36):
            x=18+j*13
            self.box(x,342,11,1,n if j%2 else s)
            self.box(x+2,345,7,2,c);self.box(x+3,345,5,1,d)
            self.box(x+2,348,7,1,d)
        if self.k>=18:
            for y in (7,358):
                for x in (135,326):
                    self.panel(x-2,y-4,45,9,2,b)
                    for j in range(4):
                        self.motif(x+3+j*11,y,j)
            for x in (8,493):
                for y in (109,197):
                    for j in range(8):
                        self.box(x-2,y+7*j,4,1,l if j%2 else s)
        elif self.k>=15:self.frame_inlay()

    def frame_inlay(self):
        """Long edge details that do not cross the animated lamps or glass."""
        a,b,c,d,n,l,w,s=self.p
        for y in (7,358):
            self.panel(132,y-4,47,9,2,a)
            self.panel(322,y-4,47,9,2,a)
            for j in range(2):
                x=133+190*j
                if self.k==15:
                    for i in range(7):
                        self.box(x+i*6+3,y-3,3,7,s)
                        self.box(x+i*6+3,y-3,1,6,l)
                    for v in [y-2,y+2]:
                        self.box(x,v,45,2,d);self.box(x,v,45,1,w)
                elif self.k==16:
                    for i in range(6):
                        u=x+1+i*7
                        self.shape(l if i%2 else s,u,y+3,u+3,y-3,u+6,y-3,u+3,y+3)
                elif self.k==17:
                    self.aurora(x,y-4,45,8)
        for x in (8,493):
            if self.k==15:
                # Large framed pressure gauges with black hands.
                for v in (31,92,184,335):
                    self.oval(x,v,6,6,a);self.oval(x,v,5,5,s)
                    self.oval(x,v-1,4,4,l);self.oval(x,v-1,3,3,w)
                    self.line(c,x-3,v-1,x,v-4,x+3,v-1)
                    self.line(a,x,v,x+(2 if v%2 else -2),v-3,w=1)
                    self.box(x,v,2,1,s)
                for base,height in [(41,45),(274,56)]:
                    for sign in [-1,1]:
                        u=x+sign*5
                        self.box(u,base+3,1,height-6,s)
                        for j in range(base+6,base+height-2,8):
                            self.box(u-1,j,3,1,l)
            if self.k==16:
                for y in (31,92,184,335):self.motif(x,y,1)
                for v,h in [(44,39),(277,50)]:
                    for u in [x-6,x+6]:
                        for y in range(v,v+h,4):self.box(u,y,1,2,l)
            if self.k==17:
                for v in [31,92,184,335]:
                    self.panel(x-6,v-5,13,11,3,b)
                    self.motif(x,v,0)
                for v in [102,190]:
                    for k0 in range(3,72):
                        color=[s,n,"#7effe2","#acbefb"][(k0//7)%4]
                        self.box(x-5,v+k0,1,1,color)
                        self.box(x+5,v+k0,1,1,color)
        for j in range(36):
            x=18+j*13
            if self.k==15:
                self.box(x,342,11,6,b)
                self.line(s,x+1,343,x+9,347);self.line(s,x+9,343,x+1,347)
                self.box(x,342,11,1,l);self.box(x,348,11,1,s)
            if self.k==16:
                self.box(x,342,11,7,b)
                self.box(x+1,343,9,5,s if j%3==0 else l)
                self.line(d,x+1,343,x+5,346,x+9,343)
                self.box(x+5,346,1,1,w)
            if self.k==17:
                self.box(x,342,11,7,b)
                self.shape(d,x,348,x+5,342,x+10,348)
                self.shape(l,x+1,347,x+5,342,x+8,346,x+5,345,x+5,347,x+3,346)
                self.box(x,342,2,1,s)

    def cart(self):
        a,b,c,d,n,l,w,s=self.p
        # The central 28 px belong to the operator sprite at runtime.
        self.box(5,7,58,2,s)
        for u in (8,59):
            self.panel(u-5,8,11,10,2,a);self.panel(u-4,9,9,8,2,b)
            self.motif(u,12,0)
        for u in (12,55):
            self.lamp(u,20,4)
            self.box(u+(-1 if u<32 else -7),26,8,2,l)
        for u in (15,48):
            self.box(u,8,5,2,l);self.box(u+1,8,3,1,w)
            self.box(u,14,4,11,c)
            self.box(u+1,15,2,8,n)
            self.box(u+1,16,2,3,s)
        self.box(18,29,32,2,d)
        for j,u in enumerate(range(19,50,6)):self.box(u,29,5,2,l if j%2 else s)
        self.box(21,35,26,3,n);self.box(23,35,22,1,l)
        self.box(27,36,14,2,b)
        for x in [29,33,37]:self.box(x,36,2,2,w)
        for x in (12,54):
            self.box(x-3,4,8,1,n);self.box(x-1,4,3,1,l)
        self.box(28,40,12,2,d)
        if self.k>=18:
            for z,x in enumerate((10,57)):
                self.panel(x-5,7,11,11,2,b)
                self.motif(x,12,z if self.k!=19 else 2)
                self.motif(x,25,z+1 if self.k!=19 else 1)
            self.box(22,34,24,4,c)
            for j in range(5):
                self.box(24+j*4,35,3,2,l if j%2 else n)
            if self.k==20:self.spark(34,35,4)
        elif self.k>=15:self.cart_inlay()

    def cart_inlay(self):
        a,b,c,d,n,l,w,s=self.p
        for sign in (-1,1):
            u=12 if sign<0 else 55
            if self.k==15:
                # Twin exhaust stacks, bronze cab windows and a striped skirt.
                self.box(u-3,4,7,10,a);self.box(u-2,5,5,8,s)
                self.box(u-2,6,2,6,l);self.box(u-4,4,9,2,l)
                self.box(u-3,4,6,1,w);self.box(u-1,7,3,2,b)
                self.box(u-1,2,4,1,w);self.box(u,3,2,1,n)
                self.panel(u-4,14,9,12,2,a);self.box(u-3,15,7,9,s)
                self.box(u-2,16,5,7,b);self.box(u-1,17,3,4,n)
                self.box(u-1,17,2,2,w)
                self.lamp(u-sign*5,27,4)
            if self.k==16:
                # Airmail edge stripes and articulated ivory wings.
                for y in [9,15,21]:
                    x=u-sign*5
                    self.shape(b,x,y-2,x+sign*10,y-2,x+sign*8,y+3,x,y+5)
                    self.shape(l,x,y,x+sign*8,y-2,x+sign*7,y+1,x,y+4)
                    self.line(w,x,y,x+sign*7,y-2)
                self.panel(u-5,7,11,11,3,b)
                self.motif(u,12,1)
                self.motif(u-sign*5,26,0)
            if self.k==17:
                self.panel(u-5,7,11,11,2,b)
                self.motif(u,11,0)
                self.motif(u-sign*2,21,1)
                self.box(u-2,26,8,1,l)
                self.box(u-1,27,5,1,s)
        if self.k==15:
            for x in range(21,49,4):self.box(x,29,2,3,l)
            self.box(23,35,22,3,b)
            for x in range(24,43,5):
                self.line(s,x,37,x+2,35,w=2);self.box(x+2,35,2,1,l)
        if self.k==16:
            for i in range(7):
                self.line(l if i%2 else s,19+4*i,31,22+4*i,29,w=2)
            self.box(22,35,24,3,l)
            self.line(d,23,35,34,38,45,35)
            self.box(32,36,4,3,"#ff7791")
        if self.k==17:
            self.box(18,28,32,4,b)
            self.aurora(18,26,32,6)
            self.box(23,35,22,3,n)
            self.box(24,36,20,1,l)

    def rack(self):
        a,b,c,d,n,l,w,s=self.p
        for side in (0,1):
            x=4+241*side
            for j in range(5):
                yy=43+j*46
                self.box(x-2,yy,5,36,b)
                self.box(x-1,yy+2,3,32,d)
                self.box(x,yy+3,1,18,n)
                self.box(x-1,yy+24,3,7,s)
                self.box(x,yy+24,1,5,w)
                self.panel(x-3,yy+9,7,8,2,c)
                self.box(x-1,yy+10,3,6,n)
                self.spark(x,yy+13,2)
            for y in [7,276,36,246]:
                self.lamp(6+237*side,y,3)
        for y in [3,277]:
            self.box(13,y-1,224,3,c)
            for j in range(16):
                x=15+j*14
                self.box(x,y-1,10,3,n if j%4 else s)
                self.box(x,y-1,9,1,l if j%4 else w)
        for x in (21,228):
            self.box(x,276,1,5,w)
        for x,y in [(7,7),(242,7),(7,275),(242,275)]:
            self.panel(x-5,y-5,11,11,2,b)
            self.motif(x,y,int(y>70))
        if self.k>=18:
            for y in (4,277):
                for j in range(18):
                    u=15+12*j
                    self.box(u,y-1,10,3,b)
                    self.box(u+1,y,8,1,n if j%2 else s)
                    if j%3==0:self.spark(u+5,y,2)
            for x in (4,245):
                for j in range(5):
                    u=58+46*j
                    self.motif(x,u,j)
                    for dy in (-9,9):self.box(x-1,u+dy,3,2,l)
        elif self.k>=15:self.rack_inlay()

    def rack_inlay(self):
        a,b,c,d,n,l,w,s=self.p
        for y in (3,277):
            self.box(13,y-2,224,5,b)
            if self.k==15:
                for i in range(33):
                    x=15+i*7
                    self.box(x,y-2,3,5,s);self.box(x,y-2,1,4,l)
                self.box(13,y-1,224,1,w);self.box(13,y+1,224,1,n)
            if self.k==16:
                for i in range(35):
                    x=15+6*i
                    self.shape(s if i%2 else l,x,y+2,x+2,y-2,x+5,y-2,x+3,y+2)
            if self.k==17:
                self.aurora(13,y-3,224,6)
        for x in [4,245]:
            for j in range(5):
                y=43+j*46
                if self.k==15:
                    self.box(x-2,y,5,36,a)
                    for v in range(y+2,y+34,6):
                        self.box(x-2,v,5,3,s)
                    self.box(x-1,y,1,36,l);self.box(x+1,y,1,36,n)
                if self.k==16:
                    self.box(x-2,y,5,36,b)
                    for v in range(y+1,y+34,6):
                        self.line(l if ((v-y)//6+j)%2 else s,x-2,v+3,x+2,v,w=2)
                if self.k==17:
                    self.box(x-2,y,5,36,c)
                    for v in range(y,y+36):
                        self.box(x+round(sin(v*.29))-1,v,2,1,s)
                        self.box(x+round(sin(v*.29)),v,2,1,n)
                    self.spark(x,y+17,2)

    def finish(self):
        self.img.putalpha(self.mask)
        return self.img

def skins(selected=None):
    """Only read original PNGs. Existing themes are never used as inputs."""
    images = {}
    source = {name:Image.open(ART/(name+".png")).convert("RGBA") for name in SIZES}
    ids = json.loads((ART/"icons.json").read_text(encoding="utf-8"))
    atlas = Image.open(ART/"icons.png").convert("RGBA")
    for k,(sym,colors) in SKINS.items():
        if selected and k not in selected:continue
        u = ids.index(sym)*26
        icon = atlas.crop((u,0,u+26,26))
        for name,expected in SIZES.items():
            original=source[name]
            if original.size!=expected:
                raise ValueError("Unexpected source size for "+name)
            case=Case(k,original,icon)
            {"frame":case.frame,"cart":case.cart,"panel":case.rack}[name]()
            images[k,name]=case.finish()
    return images


def montage(images):
    """Contact sheet at the same scale for all skins.

    A cart is additionally shown at 3x in the left half of each panel.
    """
    indices=sorted({k for k,name in images})
    columns=3 if len(indices) in (3,6,9,12) else min(2,len(indices))
    rows=(len(indices)+columns-1)//columns
    sheet=Image.new("RGBA",(522*columns+16,387*rows+3),"#171328")
    for j,k in enumerate(indices):
        ox=18+522*(j%columns);oy=15+387*(j//columns)
        panel=images[k,"panel"]
        frame=images[k,"frame"]
        cart=images[k,"cart"]
        p=SKINS[k][1].split()
        d=ImageDraw.Draw(sheet)
        d.rectangle((ox+14,oy+11,ox+490,oy+349),p[0])
        sheet.alpha_composite(frame,(ox,oy))
        sheet.alpha_composite(panel,(ox+221,oy+36))
        sheet.alpha_composite(cart.resize((204,132),NEAREST),(ox+17,oy+98))
        # Reference backdrop and driver are not part of the exported sprites.
        region=[0,10,3,7,11,1,10,2,6,10,0,11][k-9]
        scene=Image.open(ART/f"qland{region}.png").convert("RGBA")
        scene=scene.crop((0,10,400,140)).resize((218,71),NEAREST)
        sheet.alpha_composite(scene,(ox+237,oy+52))
        # Show a second, actual-size cart in the larger panel.
        sheet.alpha_composite(cart,(ox+312,oy+135))
        source=Image.open(ART/"cats.png").convert("RGBA")
        xoff=44*((k-9)%6)
        driver=source.crop((xoff,0,xoff+44,44)).resize((28,28),NEAREST)
        sheet.alpha_composite(driver,(ox+332,oy+137))
        for n,col in enumerate(p):
            x=ox+242+n*26
            d.rectangle((x,oy+251,x+22,oy+273),p[0])
            d.rectangle((x+1,oy+252,x+21,oy+272),col)
        for n in (0,1):
            x=ox+304+44*n
            d.rectangle((x,oy+202,x+37,oy+218),p[n+4])
        for n,col in enumerate([p[4],p[5]]):
            for m in range(5):
                u=ox+29+18*m+n*93
                d.rectangle((u,oy+245,u+12,oy+249),col)
    return sheet


def main():
    parser=ArgumentParser(description=__doc__)
    parser.add_argument("--only",nargs="+",type=int,choices=sorted(SKINS))
    parser.add_argument("--preview",action="store_true")
    args=parser.parse_args()
    images=skins(args.only)
    for (k,name),picture in images.items():
        picture.save(ART/f"{name}{k}.png",optimize=True)
    if args.preview:
        target=ROOT/"qa"
        target.mkdir(exist_ok=True)
        montage(images).save(target/"bonus-skins.png",optimize=True)


if __name__=="__main__":
    main()

