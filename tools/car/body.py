# Our own five-door hatchback. The outside is an implicit solid (rounded where surfaces meet), cut into panels along curves.
import numpy as np, sys, pickle, time
from scipy.interpolate import PchipInterpolator as PC, CubicSpline as CS
from skimage.measure import marching_cubes
from shapely.geometry import Polygon
from matplotlib.path import Path
W1,W2,WY,AR=1484.,-1316.,363.,404.
sp=lambda d,C=PC:(lambda k:C(k,[d[i] for i in k],extrapolate=True))(sorted(d))
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def smax(a,b,r): return np.minimum(np.maximum(a,b),-r)+np.hypot(np.maximum(a+r,0),np.maximum(b+r,0))
def smin(a,b,r): return -smax(-a,-b,r)
soft=lambda u,k:(u+np.sqrt(u*u+k*k))/2                    # a crease, rounded over about k mm
Wz=sp({-2300:760,-2080:838,-1900:872,-1600:903,-1316:912,-800:916,0:920,700:918,1100:914,1484:908,1800:888,2000:858,2300:790})
Sy=sp({200:-86,260:-62,330:-40,420:-24,540:-11,660:-3,760:0,1300:0})
def S(y,z):
    line=868+34*(700-z)/2400                                  # the crease under the windows climbs towards the back
    u=y-line; s=Wz(z)+Sy(y)
    s=s-.30*soft(u,7)-.00028*np.maximum(u,0)**2+ 9*np.exp(-(np.minimum(u,0)/34)**2)*(u<0)+9*np.exp(-(np.maximum(u,0)/16)**2)*(u>=0)
    low=470+60*(900-z)/2000; v=y-low; mid=ss(1150,820,z)*ss(-930,-700,z)   # a scoop low in the doors
    s=s-mid*(15*ss(10,-8,v)*ss(-150,-30,v))
    for zw in(W1,W2):
        d=np.hypot(z-zw,y-WY); s=s+(958-(Wz(zw)+0)+20)*.62*(1-ss(432,492,d))*(y<1000)
    return s
Tz=sp({-2300:1040,-2000:1085,-1700:1118,-1000:1128,0:1122,900:1108,1250:1096,1450:1073,1700:1030,1900:981,2060:926,2180:868,2300:800})
def T(x,z):
    dome=ss(520,455,x)*ss(1180,1500,z)*9
    return Tz(z)-58*(x/900)**2-26*(x/900)**6+dome
Fy=sp({150:2085,230:2130,300:2168,400:2206,520:2224,640:2232,740:2230,820:2214,900:2176,1000:2090,1100:1980})
def F(x,y): return Fy(y)-95*(x/900)**2-215*(x/900)**5
Ry=sp({150:-1890,230:-1950,320:-2006,430:-2046,560:-2064,690:-2060,800:-2040,950:-2028,1050:-2010,1100:-1985,1200:-1950})
def R(x,y): return Ry(y)+78*(x/900)**2+150*(x/900)**6+20*ss(700,722,y)
def lower(x,y,z):
    a=smax((x-S(y,z))*.97,(y-T(x,z))*.95,46)
    a=smax(a,(z-F(x,y))*.93,95); a=smax(a,(R(x,y)-z)*.95,70)
    return smax(a,232-y,26)
Wg=sp({-2100:560,-1900:655,-1650:738,-1300:790,-700:812,100:814,700:802,1000:786,1400:748})
Rc=sp({-2000:1400,-1700:1512,-1500:1573,-1200:1628,-800:1664,-300:1681,100:1677,400:1652,700:1590,1000:1500})
def Gs(y,z): d=np.maximum(y-1100,-200); return Wg(z)-.285*d-.00012*d*np.abs(d)
def Zs(x,y): return 1352-(y-1085)*1.62-.00017*(y-1085)*(1640-y)*-.35-.00023*x*x
def Zr(x,y): return np.maximum(-1452-(1600-y)*.98+.00018*x*x,np.where(y<1130,R(x,y)+8,-9999.))
def green(x,y,z):
    a=smax((x-Gs(y,z))*.95,(y-(Rc(z)-52*(x/640)**2-14*(x/640)**6))*.96,58)
    a=smax(a,(z-Zs(x,y))*.525,42); return smax(a,(Zr(x,y)-z)*.714,46)
def body(x,y,z): x=np.abs(x);return smin(lower(x,y,z),smax(green(x,y,z),1040-y,1),24)
def grad(f,p,h=.6):
    g=np.empty_like(p)
    for i in range(3):
        a=p.copy();b=p.copy();a[:,i]+=h;b[:,i]-=h;g[:,i]=(f(*a.T)-f(*b.T))/(2*h)
    return g
def surface(f,lo,hi,s):
    ax=[np.arange(l,h+s,s) for l,h in zip(lo,hi)]
    V=np.empty([len(a) for a in ax],np.float32)
    for i,x in enumerate(ax[0]): Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij');V[i]=f(x,Y,Z)
    v,t,_,_=marching_cubes(V,0.); v=v*s+np.array([a[0] for a in ax])
    for _ in range(3):
        g=grad(f,v);l=(g*g).sum(1)+1e-9;st=f(*v.T)/l;v=v-np.clip(g*st[:,None],-6,6)
    g=grad(f,v);n=g/np.linalg.norm(g,axis=1)[:,None]
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);fl=(fn*n[t[:,0]]).sum(1)<0;t[fl]=t[fl][:,::-1]
    keep=np.linalg.norm(fn,axis=1)>1e-4
    return v,n,t[keep]
# ---- cutting ----
class M:
    def __init__(s,v,n,t): s.v,s.n,s.t=v,n,t
    def pack(s):
        u,i=np.unique(s.t,return_inverse=True);return M(s.v[u],s.n[u],i.reshape(-1,3))
def clip(m,d,sign=1):
    """the part of the mesh where d*sign<0, cut exactly on the line"""
    d=d*sign;d=np.where(np.abs(d)<1e-3,1e-3,d);t=m.t;k=(d[t]<0).sum(1);v=[m.v];n=[m.n];N=len(m.v);out=[t[k==3]]
    cache={}
    for c in(1,2):
        q=t[k==c]
        if not len(q): continue
        w=(d[q]<0) if c==1 else (d[q]>=0); i=w.argmax(1); a=q[np.arange(len(q)),i];b=q[np.arange(len(q)),(i+1)%3];e=q[np.arange(len(q)),(i+2)%3]
        def mid(p,r):
            u=(d[p]/(d[p]-d[r]))[:,None];return m.v[p]+(m.v[r]-m.v[p])*u,m.n[p]+(m.n[r]-m.n[p])*u
        P,Pn=mid(a,b);Q,Qn=mid(a,e);v+=[P,Q];n+=[Pn,Qn];ip=N+np.arange(len(q));iq=ip+len(q);N+=2*len(q)
        out+= [np.c_[a,ip,iq]] if c==1 else [np.c_[ip,b,e],np.c_[ip,e,iq]]
    v=np.concatenate(v);n=np.concatenate(n);n/=np.linalg.norm(n,axis=1)[:,None]+1e-12;t=np.concatenate(out)
    # weld the points made on the line
    key=np.round(v*200).astype(np.int64);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    t=inv[t];v,n=v[first],n[first];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    return M(v,n,t).pack()
def rim(m,depth,skip=None):
    """walls that go inwards from every open edge, so a panel looks thick"""
    if not len(m.t): return m
    e=np.concatenate([m.t[:,[0,1]],m.t[:,[1,2]],m.t[:,[2,0]]]);k=np.sort(e,1);_,i,c=np.unique(k,axis=0,return_index=True,return_counts=True);e=e[i[c==1]]
    e=e[~((np.abs(m.v[e[:,0],0])<.6)&(np.abs(m.v[e[:,1],0])<.6))]      # not along the middle of the car
    if skip is not None:
        q=(m.v[e[:,0]]+m.v[e[:,1]])/2;e=e[~skip(q[:,0],q[:,1])]
    if not len(e): return M(np.zeros((0,3)),np.zeros((0,3)),np.zeros((0,3),int))
    u,e=np.unique(e,return_inverse=True);e=e.reshape(-1,2);V,Nn=m.v[u],m.n[u];a,b=e.T
    w=-np.cross(V[b]-V[a],-Nn[a]);k=np.zeros_like(V);np.add.at(k,a,w);np.add.at(k,b,w);k/=np.linalg.norm(k,axis=1)[:,None]+1e-9;q=len(u)
    v=np.concatenate([V,V-Nn*depth]);n=np.concatenate([k,k]);t=np.concatenate([np.c_[a,a+q,b+q],np.c_[a,b+q,b]])
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);f=(fn*n[t[:,0]]).sum(1)<0;t[f]=t[f][:,::-1]
    return M(v,n,t)
def inset(m,d): return M(m.v-m.n*d,m.n,m.t)
def join(*L):
    L=[m for m in L if m is not None and len(m.t)];o=0;v=[];n=[];t=[]
    if not L: return M(np.zeros((0,3)),np.zeros((0,3)),np.zeros((0,3),int))
    for m in L: v.append(m.v);n.append(m.n);t.append(m.t+o);o+=len(m.v)
    return M(np.concatenate(v),np.concatenate(n),np.concatenate(t))
def mirror(m): return M(m.v*[-1,1,1],m.n*[-1,1,1],m.t[:,::-1])
def shape(pts,r=0,ri=None):
    p=Polygon(pts).buffer(0)
    if r: p=p.buffer(-r,quad_segs=16).buffer(r,quad_segs=16)
    if ri: p=p.buffer(ri,quad_segs=16).buffer(-ri,quad_segs=16)
    return np.array(p.exterior.coords)
def sdf(poly,a,b):
    P=poly[:-1];Q=np.roll(P,-1,0);q=np.c_[a,b];D=np.full(len(q),1e9)
    for p,r in zip(P,Q):
        e=r-p;w=q-p;h=np.clip((w@e)/(e@e+1e-9),0,1);D=np.minimum(D,np.hypot(*(w-h[:,None]*e).T))
    return np.where(Path(poly).contains_points(q),-D,D)
