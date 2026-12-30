# ---- wheels, mirrors, handles, lamps, slats and spoiler ----
rot=lambda p,c,ax=0.:(p[0]-c[0],(p[1]-c[1])*np.cos(ax)+(p[2]-c[2])*np.sin(ax),-(p[1]-c[1])*np.sin(ax)+(p[2]-c[2])*np.cos(ax))
def rb(q,h,r):
    a=[np.abs(q[i])-h[i]+r for i in range(3)];return np.sqrt(sum(np.maximum(u,0)**2 for u in a))+np.minimum(np.maximum(np.maximum(a[0],a[1]),a[2]),0)-r
def cap(p,a,b,r):
    a,b=np.array(a,float),np.array(b,float);d=b-a;w=[p[i]-a[i] for i in range(3)];t=np.clip(sum(w[i]*d[i] for i in range(3))/(d@d),0,1);return np.sqrt(sum((w[i]-d[i]*t)**2 for i in range(3)))-r
def mk(f,lo,hi,s=5.): return M(*surface(lambda x,y,z:f((x,y+0*x,z+0*x)),lo,hi,s))
def turn(P,n=120,mod=None):                      # a turned part round the x axis: points are (x, r)
    P=np.array(P,float);a=np.linspace(0,2*np.pi,n+1);A,I=np.meshgrid(a,np.arange(len(P)),indexing='ij');r=P[I,1]+(mod(A,P[I,0],P[I,1]) if mod else 0)
    g=grid(np.arange(n+1),np.arange(len(P)),lambda u,w:(P[I,0],r*np.cos(A),r*np.sin(A)));return g
# tyre: a tread with four grooves and blocks at the shoulders
tp=[(-88,268),(-100,274),(-112,300),(-116,322),(-110,346),(-100,356),(-90,360)]
for c in(-56,-19,19,56): tp+=[(c-6,362.6),(c-5,355),(c+5,355),(c+6,362.6)]
tp+=[(90,360),(100,356),(110,346),(116,322),(112,300),(100,274),(88,268)]
tp2=[tp[0]]
for a,b in zip(tp[:-1],tp[1:]):
    k=max(1,int(np.hypot(b[0]-a[0],b[1]-a[1])/6));tp2+=[(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k) for i in range(1,k+1)]
ty=turn(tp2,432,lambda A,x,r:-4.5*((A*72/(2*np.pi)+.02*np.abs(x)/6)%1<.17)*(np.abs(x)>63)*(np.abs(x)<108)*(r>344)-1.2*((np.abs(r-312)<2)|(np.abs(r-330)<2)));give('wheel__tyre',ty)
def rim_(p):
    x,y,z=p;r=np.hypot(y,z);a=(np.arctan2(z,y)+np.pi/5)%(2*np.pi/5)-np.pi/5;rr=r*np.cos(a);tt=np.abs(r*np.sin(a))
    face=70+30*(r/262)**2.2
    off=7+.125*rr;w=15-.018*rr+7*ss(200,262,rr)
    sp=smax(smax(np.abs(tt-off)-w,np.abs(x-face+16)-16,9),r-258,4)
    hub=smax(r-66,np.abs(x-60)-20,12);d=smin(sp,hub,12)
    for i in range(5):
        q=i*2*np.pi/5+np.pi/5;d=smax(d,-smax(np.hypot(y-45*np.cos(q),z-45*np.sin(q))-9.5,62-x,2),2)
    return smin(d,smax(r-30,np.abs(x-66)-18,7),3)
give('wheel__rim',mk(rim_,(20,-266,-266),(112,266,266),4))
give('wheel__rim',turn([(-104,270),(-108,276),(-108,266),(-96,258),(-80,250),(40,240),(64,246),(88,254),(103,263),(110,266),(112,271),(109,276),(102,274)],140))
def xat(y,z):
    a,b=300.,1100.
    for _ in range(40):
        m=(a+b)/2;a,b=(m,b) if body(np.array([m]),np.array([float(y)]),np.array([float(z)]))[0]<0 else (a,m)
    return a
def zat(x,y,front=True):
    a,b=(1000.,2400.) if front else (-1000.,-2300.)
    for _ in range(40):
        m=(a+b)/2;a,b=(m,b) if body(np.array([float(x)]),np.array([float(y)]),np.array([m]))[0]<0 else (a,m)
    return a
# handles, with a shallow cup behind them
for nm,zc in(('doorF',-170),('doorR',-1130)):
    y=962;x=(xat(y,zc-70)+xat(y,zc+70))/2;sl=(xat(y,zc+70)-xat(y,zc-70))/140
    give(nm+'__paint',mk(lambda p:smin(rb((p[0]-x-16-sl*(p[2]-zc)+.0011*(p[2]-zc)**2,p[1]-y,p[2]-zc),(7,13,98),6.5),np.minimum(cap(p,(x-14,y,zc-80),(x+10,y,zc-80),9),cap(p,(x-14,y,zc+80),(x+10,y,zc+80),9)),6),(x-24,y-24,zc-110),(x+32,y+24,zc+110),4))
# door mirrors
MC=(1012,1196,858)
hs=lambda p:smax(rb(rot((p[0],p[1]-.05*(p[0]-MC[0]),p[2]+.16*(p[0]-MC[0])),MC,0),(112-.10*np.maximum(p[2]-MC[2],0),66-.38*np.maximum(p[2]-MC[2]+10,0),48),36),-(p[2]-(822-.16*(p[0]-MC[0]))),5)
hm=mk(hs,(880,1110,800),(1140,1280,930),4);cut_=lambda m:1150+.05*(X(m)-MC[0])-Y(m)
give('mirror__paint',clip(hm,cut_(hm)));give('mirror__black',clip(hm,cut_(hm),-1),mk(lambda p:smin(rb((p[0]-890,p[1]-1137-.12*(p[0]-890),p[2]-868),(74,13,30),12),rb((p[0]-812,p[1]-1140,p[2]-880),(18,22,62),12),10),(780,1100,800),(980,1180,950),4))
give('mirror__metal',mk(lambda p:rb(rot((p[0],p[1]-.05*(p[0]-MC[0]),p[2]+.16*(p[0]-MC[0])),(MC[0],MC[1],820)),(100,54,2.4),2.2),(900,1130,790),(1126,1262,846),3.4))
give('mirror__amber',mk(lambda p:smax(np.abs(hs(p)-1.5)-2.2,rb((p[0]-1075,p[1]-1216-.05*(p[0]-MC[0]),p[2]-885),(60,5,60),4),1),(1000,1200,820),(1140,1240,930),2.6))
# lamps: a bright line and three small lenses in front, one long red line behind
def path(f,pts,r,name,s=3.):
    pts=np.array(pts);lo=pts.min(0)-r-4;hi=pts.max(0)+r+4
    def g(p):
        d=1e9
        for a,b in zip(pts[:-1],pts[1:]): d=np.minimum(d,cap(p,a,b,r))
        return d
    give(name,mk(g,lo,hi,s))
hx=np.linspace(516,838,16);hy=np.interp(hx,[516,700,838],[784,802,826]);path(None,[(x,y-2,zat(x,y)-15) for x,y in zip(hx,hy)],5.5,'lampF__headlight')
for x,y in((590,766),(672,772),(752,784)):
    z=zat(x,y)-34;give('lampF__metal',mk(lambda p:smax(np.hypot(p[0]-x,p[1]-y)-21,np.abs(p[2]-z)-12,3),(x-26,y-26,z-18),(x+26,y+26,z+18),3));give('lampF__headlight',mk(lambda p:np.sqrt((p[0]-x)**2+(p[1]-y)**2+(p[2]-z+8)**2)-23,(x-27,y-27,z-34),(x+27,y+27,z+22),3))
rx=[(x,934+.02*(x-440)) for x in np.linspace(446,800,14)];path(None,[(x,y,zat(x,y,False)+12) for x,y in rx],9,'lampR__tail',3.4)
# slats in the lower opening
for y in(392,432,472): give('bumperF__black',grid(np.linspace(-20,590-abs(y-430)*.5,40),np.linspace(0,2*np.pi,13),lambda x,a:(x,y+5*np.cos(a),F(np.abs(x),y+0*x)-34+17*np.sin(a))))
# spoiler over the rear window
give('spoiler__black',mk(lambda p:rb(rot((p[0],p[1]+46*(p[0]/600)**2,p[2]-60*(p[0]/600)**4),(0,1584,-1492),-.13),(548,11,100),10),(-14,1490,-1640),(590,1640,-1350),5))
OUT['spoiler__black'][-1]=clip(OUT['spoiler__black'][-1],-X(OUT['spoiler__black'][-1]))
