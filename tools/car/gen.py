# One generator for every type of car on the site. A car is a list of measures (types.py); this file turns it into panels, glass, lamps, wheels and a cabin.
# python gen.py name [step]
import sys,pickle,time
from body import *
from glb import write
PC_=lambda pts:(lambda a:(lambda q:np.interp(q,a[:,0],a[:,1])) if len(a)<3 else (lambda f:lambda q:f(np.clip(q,a[0,0],a[-1,0])))(PC(a[:,0],a[:,1])))(np.array(sorted(pts),float))
def crv(P,n=14):
    P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T)**.5)];u=np.concatenate([np.linspace(a,b,n,endpoint=False) for a,b in zip(d[:-1],d[1:])]+[[d[-1]]]);return [tuple(q) for q in np.c_[CS(d,P[:,0],bc_type='natural')(u),CS(d,P[:,1],bc_type='natural')(u)]]
from types_ import CARS
name=sys.argv[1];step=float(sys.argv[2]) if len(sys.argv)>2 else 12.;t0=time.time()
class NS: pass
c=NS();c.__dict__.update(CARS[name])
W=c.W;WY=c.R;AR=c.AR;W1,W2=c.W1,c.W2
Wz,Tz,Fy,Ry,Rc,Wg=map(PC_,(c.wz,c.tz,c.fy,c.ry,c.rc,c.wg));Sy=PC_(c.sy);Rm=Rc
line=lambda z:c.crease[0]+c.crease[1]*z
def S(y,z):
    l=line(z);u=y-l;s=Wz(z)+Sy(y);k=c.crease_h
    s=s-c.lean*soft(u,7)-c.lean2*np.maximum(u,0)**2+k*np.exp(-(np.minimum(u,0)/34)**2)*(u<0)+k*np.exp(-(np.maximum(u,0)/16)**2)*(u>=0)
    if c.scoop:
        a,b,yy,dp=c.scoop;v=y-yy-.03*(a-z);mid=ss(a+110,a-160,z)*ss(b-110,b+130,z);s=s-mid*dp*ss(10,-8,v)*ss(-150,-30,v)
    for zw in(W1,W2):
        d=np.hypot(z-zw,y-WY)
        if c.box: d=smax(smax((np.abs(z-zw)+(y-WY)*.42)*.92,y-WY,1)-AR,(np.abs(z-zw)*.62+(y-WY)*.86)-AR*1.06,40)+AR
        s=s+np.maximum(0,c.xa-Wz(zw)-Sy(WY+AR*.7))*(1-ss(AR+22,AR+c.aw,d))*ss(WY+AR+c.aw+30,WY+AR-20,y)
    return s
def T(x,z): return Tz(z)-c.tc[0]*(x/W)**2-c.tc[1]*(x/W)**6+(c.fender*(np.exp(-((np.abs(x)-.80*W)/170)**2)*(np.exp(-((z-W1)/360)**2)+.8*np.exp(-((z-W2)/420)**2))) if c.fender else 0)+c.dome*ss(.58*W,.5*W,np.abs(x))*ss(c.ws[0][0]-120,c.ws[0][0]+220,z)
def F(x,y): return Fy(y)-c.fc[0]*(x/W)**2-c.fc[1]*np.abs(x/W)**5
def R(x,y): return Ry(y)+c.rcv[0]*(x/W)**2+c.rcv[1]*np.abs(x/W)**6
def lower(x,y,z):
    a=smax((x-S(y,z))*.97,(y-T(x,z))*.95,c.rs);a=smax(a,(z-F(x,y))*.93,c.rf);a=smax(a,(R(x,y)-z)*.95,c.rr);a=smax(a,c.g-y,24)
    if c.bed: a=smax(a,-np.maximum(np.maximum(np.maximum(x-c.bed[0],c.bed[1]-y),z-c.bed[2]),c.bed[3]-z),10)
    return a
YB=c.yb
def Gs(y,z): d=np.maximum(y-YB,-200);return Wg(z)-c.tum*d-c.tum2*d*np.abs(d)
def scr(P):
    (z0,y0),(z1,y1),b,cx=P
    def f(x,y): t=np.clip((y-y0)/(y1-y0),-.5,1.4);return z0+(z1-z0)*t+b*4*t*(1-t)-cx*x*x
    return f,1/np.hypot(1,(z1-z0)/(y1-y0))
Zs,ks=scr(c.ws);Zr0,kr=scr(c.bl);
if c.rearglass=='tail' or c.hug:                                     # the back above and below the window flows as one
    def Zr(x,y): a=Zr0(0*x,y)+c.rcv[0]*(x/W)**2+c.rcv[1]*np.abs(x/W)**6;b=R(x,y)+3;h=np.maximum(80-np.abs(a-b),0);return np.maximum(a,b)+h*h/320
else:                                                                 # a sloping back stays inside the tail below it
    def Zr(x,y): a=Zr0(x,y);b=R(x,y)+30;h=np.maximum(40-np.abs(a-b),0);return np.maximum(a,b)+h*h/160
if c.hug: Zs1=Zs;Zs=lambda x,y:np.minimum(Zs1(x,y),F(x,y)-3)
crown=lambda x:c.crn[0]*(x/600)**2+c.crn[1]*np.abs(x/600)**6
def green(x,y,z):
    a=smax((x-Gs(y,z))*.95,(y-(Rc(z)-crown(x)))*.96,c.rg);a=smax(a,(z-Zs(x,y))*ks,c.rw);return smax(a,(Zr(x,y)-z)*kr,c.rb)
def body(x,y,z):
    x=np.abs(x);a=lower(x,y,z)
    return a if c.open else smin(a,smax(green(x,y,z),c.gb-y,1),c.join)
X=lambda m:m.v[:,0];Y=lambda m:m.v[:,1];Z=lambda m:m.v[:,2]
OUT={}
def give(name,*ms): OUT.setdefault(name,[]).extend(m for m in ms if m is not None and len(m.t))
def take(rest,d,gap=4):
    f=d(rest);return clip(rest,f+gap/2),clip(rest,f-gap/2,-1)
def half(f,lo,hi,s):
    v,n,t=surface(f,lo,hi,s);m=M(v,n,t);m=clip(m,-m.v[:,0]);m.v[np.abs(m.v[:,0])<.05,0]=0;return m
zmax=max(q[1] for q in c.fy)+20;zmin=min(q[1] for q in c.ry)-20;ymax=max(max(q[1] for q in c.rc),max(q[1] for q in c.tz))+20
rest=base=half(body,(-1.5*step,c.g-20,zmin),(max(q[1] for q in c.wz)+90,(max(q[1] for q in c.tz)+30) if c.open else ymax,zmax),step);print('surface',len(base.t),time.time()-t0)
def xat(y,z):
    a,b=100.,1400.
    for _ in range(40):
        m=(a+b)/2;a,b=(m,b) if body(np.array([m]),np.array([float(y)]),np.array([float(z)]))[0]<0 else (a,m)
    return a
def zat(x,y,front=True):
    a,b=(W1-200,zmax) if front else (W2+200,zmin)
    for _ in range(40):
        m=(a+b)/2;a,b=(m,b) if body(np.array([float(x)]),np.array([float(y)]),np.array([m]))[0]<0 else (a,m)
    return a
exec(open('panels.py').read())
exec(open('fit.py').read())
exec(open('cabin.py').read())
# ---------- write ----------
MAT=dict(paint=(c.paint,.1,.38),paint2=(c.paint2,.1,.4),black=('1b1c1f',.1,.6),gloss=('0c0d0f',.2,.2),glass=('11181b',0,.04,.62),lens=('e6ebee',0,.05,.34),lamp_red=('b3121a',.05,.14),lamp_amber=('d9781a',.05,.16),lamp_white=('e4e8ea',.1,.14),plate=('eceae2',0,.6),led=('ffffff',.1,.2),bowl=('b9bdc3',.8,.25),chrome=('cfd3d7',.95,.16),under=('1d1e20',.2,.8),lining=('b7b4ac',0,.95),trim=('26282c',0,.8),seat=(c.seat,0,.85),seat2=(c.seat2,0,.9),dark=('202226',0,.75),screen=('0b1016',.2,.15),metal=('b9bdc3',.8,.35),tire=('1a1b1d',0,.85),tire_rim=(c.rimc,.85,.33),tire_disc=('6d7074',.8,.45),tire_chrome=('cfd3d7',.95,.16),tire_white=('e9e6de',0,.8),cargo=('8d8f90',0,.9),canvas=('b59a6c',0,.95),mirror=('c9ccd0',.95,.08))
P={}
for k,L in OUT.items():
    a,mt=k.split('__');m=join(*L);side_=a.startswith(('door','mirror'))
    if a=='wheel': P[k]=m;continue
    if a.endswith('1'): P[k]=m;continue                     # one of a kind: already whole
    if side_: P[a+'l__'+mt]=m;P[a+'r__'+mt]=mirror(m)
    else: P[k]=join(m,mirror(m))
WH=[(s*c.tx,c.R,z,s<0) for s in(1,-1) for z in(W1,W2)]
pickle.dump(dict(P=P,WH=WH,MAT=MAT,pieces=c.pieces),open(f'out/t/{name}.pkl','wb'))
from glb import car as wcar
wcar(f'out/t/{name}.glb',P,WH,MAT,c.pieces);print(name,sum(len(m.t) for m in P.values()),time.time()-t0)
