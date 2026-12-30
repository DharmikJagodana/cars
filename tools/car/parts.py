# single parts of our own: three wheels and a racing seat
import numpy as np
from body import *
from glb import car
exec(open('fit.py').read().split('# ---------- wheels ----------')[0])
exec(open('wheel.py').read())
up=lambda m,y:M(m.v+[0,y,0],m.n,m.t)
MT=dict(tire=('1a1b1d',0,.85),tire_rim=('b9bdc3',.85,.33),steel=('c4c8cd',.8,.36),barrel=('c9ccd0',.95,.2),centre=('4a4e55',.8,.35),ring=('dfe2e5',1,.12),bolt=('b08a3a',.9,.3),fabric=('9e1b22',0,.92),fabric2=('1f2023',0,.92),shell=('17181b',.2,.35),metal=('303338',.5,.45))
for nm,k,o in(('steel-wheel','steel',dict(n=10)),('aero-wheel','aero',dict(n=14))):
    q=wheel(320,112,222 if k=='aero' else 205,k,o['n'],o);P={'a__tire':up(q['tire'],320),'a__'+('steel' if k=='steel' else 'tire_rim'):up(q['tire_rim'],320)};car(f'out/t/{nm}.glb',P,[],MT,{})
# a wheel in three pieces: inner barrel, centre with ten spokes, outer ring held by bolts
R0=228;y0=240
bar=turn([(-140,R0+4),(-146,R0+10),(-146,R0-2),(-134,R0-8),(-110,R0-12),(-90,R0-24),(8,R0-34),(22,R0-34),(22,R0-62),(16,R0-62),(16,R0-40),(6,R0-40),(-92,R0-30),(-112,R0-18),(-136,R0-14),(-140,R0+4)],120)
ring=turn([(30,R0-62),(30,R0-32),(44,R0-24),(80,R0-14),(120,R0-6),(134,R0),(138,R0+8),(132,R0+10),(126,R0+4),(112,R0),(74,R0-8),(36,R0-20),(24,R0-28),(24,R0-62),(30,R0-62)],120)
def ctr(p):
    x,y,z=p;r=np.hypot(y,z);n=7;per=2*np.pi/n;a=(np.arctan2(z,y)+per/2)%per-per/2;q=r*np.cos(a);t=np.abs(r*np.sin(a));face=34+22*(1-np.clip(r/170,0,1)**2)
    sp=smax(smax(np.abs(t-(4+.125*q))-(12-.012*q),np.abs(x-face+13)-13,7),r-R0+44,4);rg=smax(np.abs(r-(R0-50))-12,np.abs(x-28)-6,3);hb=smax(r-62,np.abs(x-30)-22,10);d=smin(smin(sp,hb,12),rg,6)
    for i in range(5): b=i*2*np.pi/5;d=smax(d,-smax(np.hypot(y-46*np.cos(b),z-46*np.sin(b))-9,40-x,2),2)
    return smax(d,-(r-28),3)
cen=mk(ctr,(4,-R0,-R0),(64,R0,R0),3.4)
hx=[]
for i in range(28):
    a=i/28*2*np.pi;h=turn([(24,7.5),(40,7.5),(43,5.5),(43,.1)],6);hx.append(M(h.v+[0,(R0-47)*np.cos(a),(R0-47)*np.sin(a)],h.n,h.t))
car('out/t/multi-piece-wheel.glb',{'a__barrel':up(bar,y0),'b__centre':up(cen,y0),'c__ring':up(ring,y0),'d__bolt':up(join(*hx),y0)},[],MT,{})
# ---------- racing seat: one stiff shell with a thin cushion ----------
SP=np.array(crv([(330,196),(200,170),(40,142),(-90,140),(-172,190),(-214,300),(-262,460),(-312,620),(-356,760),(-392,880),(-410,945)],14)) if 0 else None
def crv(P,n=14):
    P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.linspace(0,d[-1],150);return np.c_[CS(d,P[:,0])(u),CS(d,P[:,1])(u)],u/d[-1]
SP,US=crv([(330,200),(200,172),(40,142),(-90,138),(-176,186),(-216,300),(-262,460),(-308,620),(-350,760),(-384,870),(-402,935)])
T_=np.gradient(SP,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];NN=np.c_[T_[:,1],-T_[:,0]]            # towards the driver
NN*=np.sign(NN[40,1]);
K_=lambda k,v:(lambda f:lambda u:f(u))(PC(k,v))
HW=K_([0,.06,.2,.36,.46,.58,.70,.77,.84,.92,.97,1],[150,196,212,206,196,204,240,226,150,138,122,86]);WG=K_([0,.08,.25,.36,.46,.58,.68,.77,.84,.93,1],[30,84,120,112,104,112,128,70,46,64,34])
def sheet(off,tm,g=0,k0=0,k1=1):
    us=np.linspace(k0,k1,240);ts=np.linspace(-tm,tm,90)
    def f(u,t):
        a=t*np.pi/2;hw=HW(u);wg=WG(u);x=hw*np.sign(a)*np.abs(np.sin(a))**.8;fw=wg*(1-np.abs(np.cos(a))**.75)
        z=np.interp(u,US,SP[:,0]);y=np.interp(u,US,SP[:,1]);nz=np.interp(u,US,NN[:,0]);ny=np.interp(u,US,NN[:,1]);o=off+fw
        if g: o=o-g*np.exp(-(((u*22)%1-.5)/.055)**2)*(np.abs(x)<.62*hw)*(u<.76)-g*np.exp(-((np.abs(x)-.62*hw)/4)**2)+7*ss(tm,.55*tm,np.abs(t))
        return x*(1-0*off),y+ny*o,z+nz*o
    m=grid(us,ts,f);UV=np.stack(np.meshgrid(us,ts,indexing='ij'),-1).reshape(-1,2);return m,UV
def cutslots(m,uv):
    x=np.abs(m.v[:,0]);d=-(np.hypot(np.maximum(np.abs(x-62)-17,0),np.maximum(np.abs((uv[:,0]-.835)*1290)-1,0))-12)
    d=np.maximum(d,-(np.hypot(np.maximum(np.abs((uv[:,0]-.375)*1290)-28,0),(np.abs(uv[:,1])-.66)*250)-15));x=np.abs(uv[:,1]);d=np.maximum(d,(uv[:,0]-(1-.075*x**4-.0*x))*1290);d=np.maximum(d,((.012+.035*x**4)-uv[:,0])*1290);return clip(m,d)
def thick(m,d,flip):
    n=m.n*flip;m=M(m.v,n,m.t);return join(m,rim(m,d),M(inset(m,d).v,-n,m.t))
m,uv=sheet(0,1.0);m=cutslots(m,uv);sg=np.sign((m.n*[0,1,1]).sum(1).mean());sh=thick(M(m.v,m.n,m.t),-9 if sg>0 else 9,1)
m,uv=sheet(24,.86,4,.02,.985);m=cutslots(m,uv);pd=thick(m,24 if sg>0 else -24,1)
f=lambda m:np.abs(m.v[:,0])-122
rl=join(*[mk(lambda p:rb((p[0]-s*232,p[1]-100,p[2]-20),(4,82,150),4),(s*232-10,10,-150),(s*232+10,172,250),4) for s in(1,-1)],*[mk(lambda p:rb((p[0]-s*232,p[1]-12,p[2]-50),(22,12,230),6),(s*232-28,-4,-190),(s*232+28,28,290),6) for s in(1,-1)],*[mk(lambda p:cap(p,(-228,y,z),(228,y,z),9),(-240,y-12,z-12),(240,y+12,z+12),4) for y,z in((60,150),(60,-60))])
car('out/t/bucket-seat.glb',{'a__shell':sh,'b__fabric':clip(pd,f(pd)),'b__fabric2':clip(pd,f(pd),-1),'c__metal':rl},[],MT,{})
