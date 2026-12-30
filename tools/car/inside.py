# The inside of our own car, in the measures of the cabin pages: seats, dashboard, wheel, pedals, trims. car = 1.1165*p + (0,88.7,88)
from body import *
K=1.1165;OFF=np.array([0,88.7,88.]);DX,PX=-331.,331.
OUT={}
def give(name,*ms): OUT.setdefault(name,[]).extend(m for m in ms if m is not None and len(m.t))
def rot(p,c,ax=0.): # into a frame at c turned about x
    q=[p[0]-c[0],p[1]-c[1],p[2]-c[2]];s,k=np.sin(ax),np.cos(ax);return q[0],q[1]*k+q[2]*s,-q[1]*s+q[2]*k
def rb(q,h,r):
    a=[np.abs(q[i])-h[i]+r for i in range(3)];return np.sqrt(sum(np.maximum(u,0)**2 for u in a))+np.minimum(np.maximum(np.maximum(a[0],a[1]),a[2]),0)-r
def cap(p,a,b,r):
    a,b=np.array(a,float),np.array(b,float);d=b-a;w=[p[i]-a[i] for i in range(3)];t=np.clip(sum(w[i]*d[i] for i in range(3))/(d@d),0,1);return np.sqrt(sum((w[i]-d[i]*t)**2 for i in range(3)))-r
def mk(f,lo,hi,s=5.): return M(*surface(lambda x,y,z:f((x,y+0*x,z+0*x)),lo,hi,s))
groove=lambda u,w=4,d=3:d*np.exp(-(u/w)**2)
X=lambda m:m.v[:,0];Y=lambda m:m.v[:,1];Z=lambda m:m.v[:,2]
shift=lambda m,dx=0,dy=0,dz=0:M(m.v+[dx,dy,dz],m.n,m.t)
def two(nm,m,pred): give(nm[0],clip(m,pred(m)));give(nm[1],clip(m,pred(m),-1))
# ---------- front seat, centred on x=0 ----------
def cush(p):
    x,y,z=rot(p,(0,478,118),-.13)
    a=rb((x,y,z),(236,66,252),42)+groove(np.abs(x)-140,5,5)*(y>0)
    a=a+np.where(np.abs(x)<136,groove((z+20+400)%92-46,5,3.5),0)*(y>0)
    bol=np.minimum(cap((np.abs(x),y,z),(208,52,-190),(212,50,205),40),900)
    return smin(a+10*np.exp(-(x/120)**2)*ss(-10,40,y),bol,26)
LEAN=.36
def back(p):
    x,u,w=rot(p,(0,770,-262),LEAN*-1)           # u up the back, w towards the driver
    half=222-26*ss(120,300,u)-14*ss(-120,-300,u)
    a=rb((x*222/half,u,w+16*np.exp(-((u+120)/110)**2)*-1),(222,312,54),46)
    a=a+groove(np.abs(x)-132,5,5)*(w>0)+np.where(np.abs(x)<128,groove((u+500)%92-46,5,3.5),0)*(w>0)
    bol=cap((np.abs(x),u,w),(196,-240,40),(190,120,42),38)
    return smin(a+12*np.exp(-(x/115)**2)*ss(0,40,w),bol,30)
def head(p):
    x,u,w=rot(p,(0,1172,-356),-.2);return rb((x,u,w-.0012*x*x*-1),(128-.0009*u*u,82,44),38)+groove(np.abs(x)-86,4,3)
c=mk(cush,(-290,370,-190),(290,600,410));b=mk(back,(-280,400,-470),(280,1130,-60));h=mk(head,(-170,1070,-430),(170,1275,-270))
base=mk(lambda p:rb(rot(p,(0,382,90),-.1),(214,40,214),24),(-230,310,-160),(230,450,330),7)
for cx in(DX,PX):
    for m,q in((c,'seat-cushion'),(b,'seat-cushion'),(h,'head-restraint')):
        m=shift(m,cx);lim=86 if q[0]=='h' else 137
        two((q+'__cloth',q+'__cloth2'),m,lambda m:np.maximum(np.abs(X(m)-cx)-lim,np.where((m.n[:,2]<-.35)&(q[0]=='s')&(Y(m)>560),60.,-99.)) if q[0]=='s' else np.abs(X(m)-cx)-lim)
    give('seat-cushion__dark',shift(base,cx))
    for s in(-1,1):
        give('head-restraint__steel',mk(lambda p:cap(p,(cx+s*58,1020,-330),(cx+s*58,1110,-342),6),(cx+s*58-12,1010,-360),(cx+s*58+12,1120,-310),3))
        give('seat-frame__dark',mk(lambda p:rb((p[0]-cx-s*190,p[1]-311,p[2]-12),(17,13,290),6),(cx+s*190-24,292,-290),(cx+s*190+24,330,312),5))
    give('seat-cushion__dark',mk(lambda p:rb((p[0]-cx-np.sign(cx)*240,p[1]-430,p[2]+40),(16,40,120),13),(cx+np.sign(cx)*240-22,380,-170),(cx+np.sign(cx)*240+22,480,90),5))
# ---------- rear bench ----------
def rc(p):
    x,y,z=rot(p,(0,474,-905),-.12);ax=np.abs(x);a=rb((x,y,z),(612,74,212),44)
    return a+groove(ax-150,6,6)*(y>0)+groove(ax-486,5,5)*(y>0)+12*np.exp(-((ax-318)/110)**2)*ss(0,50,y)+np.where((ax>156)&(ax<480),groove((z+400)%84-42,5,3.5),0)*(y>0)
def rk(p):
    x,u,w=rot(p,(0,800,-1128),-.3);ax=np.abs(x);a=rb((x,u,w),(612-40*ss(100,300,u),300,54),44)
    return a+groove(ax-150,6,6)*(w>0)+groove(ax-486,5,5)*(w>0)+13*np.exp(-((ax-318)/115)**2)*ss(0,40,w)+np.where((ax>156)&(ax<480),groove((u+500)%92-46,5,3.5),0)*(w>0)
ins=lambda m:np.maximum(152-np.abs(X(m)),np.abs(X(m))-484)
for m in(mk(rc,(-640,370,-1150),(640,600,-660),6),mk(rk,(-640,470,-1310),(640,1130,-960),6)): two(('seat-cushion__cloth','seat-cushion__cloth2'),m,ins)
for cx,k in((DX,1),(PX,1),(0,.72)):
    rh=lambda p:rb(rot(p,(cx,1150-(1-k)*90,-1238),-.24),(118*(.6+.4*k),70*k,38),32)+groove(np.abs(p[0]-cx)-78*k,4,3)
    two(('head-restraint__cloth','head-restraint__cloth2'),mk(rh,(cx-140,1030,-1310),(cx+140,1240,-1170)),lambda m:np.abs(X(m)-cx)-78*k)
# ---------- dashboard ----------
prof=shape([(1012,884),(860,926),(690,938),(590,928),(548,900),(520,868),(500,838),(486,806),(492,770),(540,690),(600,620),(700,574),(1012,560)],22,40)
from scipy.ndimage import map_coordinates
from scipy.ndimage import gaussian_filter
gz=np.arange(380,1090,4.);gy=np.arange(480,1100,4.);GZ,GY=np.meshgrid(gz,gy,indexing='ij');PD=sdf(prof,GZ.ravel(),GY.ravel()).reshape(GZ.shape);PD=gaussian_filter(PD,3.2)
def pd(z,y): return map_coordinates(PD,[(np.asarray(z)-380)/4,(np.asarray(y)-480)/4],order=1,mode='nearest')
VENT=[(-575,1),(575,1),(-104,1),(104,1)]
def dash(p):
    x,y,z=p;zz=z-.00016*x*x+22*np.exp(-(x/200)**2)*ss(900,800,y)*ss(520,600,y)
    sh=np.broadcast_shapes(np.shape(zz),np.shape(y),np.shape(x));zz=np.broadcast_to(zz,sh);yy=np.broadcast_to(y,sh)
    a=pd(zz.ravel(),yy.ravel()).reshape(sh)
    a=smax(a,np.abs(x)-652,24)
    a=smin(a,rb(rot((x,y,z),(0,610,640),-.10),(150-.0006*(y-700)**2*(y<700),190,128),34),30)     # the middle runs down to the console
    a=smin(a,smax(rb((x-DX-6,y-978,z-640),(176,76,112),52),-(z-548),6),34)             # the hood over the dials
    a=smax(a,-rb((x-DX-6,y-972,z-520),(152,66,44),18),5)                              # and the space the dials sit in
    for vx,_ in VENT: a=smax(a,-rb((x-vx,y-838,z-(505+.00016*vx*vx)),(66,27,34),14),4)
    a=smax(a,-rb((x-PX,y-690,z-470),(190,2.2,90),2),2)                                  # the line of the glovebox lid
    return a+groove(y-(800+0*x),3,2.5)*(z<640)
d=mk(dash,(-664,400,470),(664,1068,1030),5.5)
acc=lambda m:np.where((Z(m)<640)&(m.n[:,2]<-.2)&(np.abs(X(m))<640),np.maximum(Y(m)-800,768-Y(m)),900.)
a=clip(d,acc(d));d=clip(d,acc(d),-1);give('dash__dark',d);give('dash__cloth2',a)
for vx,_ in VENT:
    z0=508+.00016*vx*vx
    give('climate-vents__gloss',mk(lambda p:smax(rb((p[0]-vx,p[1]-838,p[2]-z0+6),(68,29,7),6),-rb((p[0]-vx,p[1]-838,p[2]-z0+6),(60,21,20),10),2),(vx-74,804,z0-18),(vx+74,872,z0+8),3))
    for i in range(3): give('climate-vents__dark',mk(lambda p:rb(rot(p,(vx,826+i*12,z0+6),.3),(60,1.8,12),1.6),(vx-64,816+i*12,z0-10),(vx+64,836+i*12,z0+22),2.4))
    give('climate-vents__dark',mk(lambda p:rb((p[0]-vx-8,p[1]-838,p[2]-z0+8),(5,9,7),3),(vx-2,826,z0-18),(vx+18,850,z0+2),2.4))
give('screen__dark',mk(lambda p:rb(rot(p,(0,966,566),.08),(172,94,11),10),(-180,866,545),(180,1066,592),4))
give('climate-panel__gloss',mk(lambda p:rb(rot(p,(0,742,486),.12),(114,30,26),10),(-122,704,450),(122,780,530),4))
for x in(-72,0,72): give('climate-panel__dark',mk(lambda p:smax(np.hypot(*rot((p[0]-x,p[1],p[2]),(0,742,462),.12)[:2])-19-.7*np.cos(14*np.arctan2(p[1]-742,p[0]-x)),np.abs(rot(p,(0,742,454),.12)[2])-13,4),(x-24,716,434),(x+24,768,476),2.4))
for s in(-1,1): # camera screens at the ends, for cars that have them instead of glass mirrors
    give('screen-side__screen',mk(lambda p:rb((p[0]-s*600,p[1]-948,p[2]-(600)),(44,34,7),6),(s*600-50,908,588),(s*600+50,988,612),4))
# ---------- steering wheel ----------
C=(DX,914,330);TL=-.42
def wheel(p):
    x,y,z=rot(p,C,TL);r=np.hypot(x,y);a=np.hypot(r-172+6*np.exp(-((y+172)/40)**2)*-0,z*.92)-14.5
    a=a+1.2*np.exp(-((np.abs(x)-150)/3)**2)*(y>0)
    sp=np.minimum(rb((np.abs(x)-110,y-4,z-6),(62,19,7),7),rb((x,y+112,z-6),(20,62,7),7))
    a=smin(a,sp,16);pad=rb((x,y+6,z-2),(74-.0016*(y+6)**2*4,58,26),24)
    return smin(a,pad+1.6*np.exp(-((pad+0)/9)**2)*0,10)
give('steering-wheel__dark',mk(wheel,(DX-196,720,236),(DX+196,1108,436),4))
give('steering-wheel__dark',mk(lambda p:smax(np.hypot(*rot(p,C,TL)[:2])-46+.05*rot(p,C,TL)[2],np.abs(rot(p,C,TL)[2]-150)-126,14),(DX-60,770,330),(DX+60,960,640),6))
give('stalks__dark',mk(lambda p:rb(rot(p,(DX,900,366),TL),(58,40,26),18),(DX-66,850,326),(DX+66,950,410),5))
# ---------- pedals ----------
for x,w,hh in((-402,30,66),(-316,42,34),(-226,36,34)):
    give('pedals__steel',mk(lambda p:rb(rot(p,(x,470 if hh>50 else 486,800),-.5),(w,hh,6),5),(x-w-8,390,750),(x+w+8,560,850),4))
    give('pedals__dark',mk(lambda p:cap(p,(x,500,812),(x+6,690,880),9),(x-14,488,800),(x+20,702,892),4))
    for i in range(3): give('pedals__dark',mk(lambda p:rb(rot(p,(x,(470 if hh>50 else 486)+(i-1)*hh*.52,790+(i-1)*hh*.3),-.5),(w-6,3.4,5),3),(x-w,400,745),(x+w,560,850),3))
# ---------- floor, console, lever ----------
def carpet(x,z):
    tun=128*ss(150,95,np.abs(x))*ss(-1330,-700,z*0-600)*1.;f=285+tun*ss(-1420,-1180,z)
    f=f+ss(700,1010,z)*300;f=np.maximum(f,285+ss(-640,-720,z)*70*ss(-1380,-1300,z));f=f+ss(-1290,-1340,z)*110
    return f
from numpy import linspace as ls
def grid(us,vs,f,flip=False):
    U,V=np.meshgrid(us,vs,indexing='ij');P=np.stack(f(U,V),-1);a,b=P.shape[:2];i=np.arange(a*b).reshape(a,b);t=np.concatenate([np.c_[i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel()],np.c_[i[:-1,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel()]])
    if flip:t=t[:,::-1]
    v=P.reshape(-1,3);n=np.zeros_like(v);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for k in range(3): np.add.at(n,t[:,k],fn)
    n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;return M(v,n,t)
give('floor__floor',grid(ls(-690,690,70),ls(-1335,1005,100),lambda x,z:(x,carpet(x,z),z),True))
con=lambda p:smax(smin(rb((p[0],p[1]-420,p[2]-70),(84,64,460),26),rb(rot(p,(0,520,-170),.0),(78,54,150),26),24),-np.minimum(np.hypot(p[0]-36,p[2]-85)-34,np.hypot(p[0]+36,p[2]-85)-34)+0*p[1]+np.where(p[1]<430,900,0)*-1,5)
give('floor__dark',mk(con,(-94,350,-360),(94,582,500),5))
gt=mk(lambda p:cap(p,(0,480,300),(0,600,268),7),(-12,470,250),(12,612,320),3);give('floor__dark',gt)
give('floor__dark',mk(lambda p:smax(np.hypot(p[0]*1.,(p[2]-300))-52+.42*(p[1]-480),-(p[1]-478),6),(-60,470,240),(60,600,362),4),mk(lambda p:rb(rot(p,(0,622,262),.2),(24,32,26),22),(-30,580,230),(30,664,296),3))
# ---------- buckles, belt guides, mirror, call button ----------
for s in(-1,1):
    for x,y,z,a in((s*104,522,-24,.3),(s*96,556,-945,.3)):
        give('belt-buckle__dark',mk(lambda p:rb(rot(p,(x,y-10,z),a),(15,46,24),8),(x-20,y-70,z-46),(x+20,y+46,z+46),3.4));give('belt-buckle__gloss',mk(lambda p:rb(rot(p,(x,y+30,z+11),a),(10,7,15),3),(x-14,y+16,z-10),(x+14,y+46,z+34),2.4))
    give('belt-loop__dark',mk(lambda p:rb(rot(p,(s*594,1168,-376),0),(9,24,34),8),(s*594-12,1138,-416),(s*594+12,1198,-336),3.4),mk(lambda p:rb((p[0]-s*566,p[1]-1230,p[2]+1186),(9,20,30),8),(s*566-12,1204,-1222),(s*566+12,1256,-1150),3.4) if s<0 else None)
give('mirror__dark',mk(lambda p:rb(rot(p,(0,1276,340),.12),(112,33,13),12),(-118,1236,318),(118,1316,364),3.6),mk(lambda p:cap(p,(0,1290,350),(0,1345,385),8),(-12,1280,338),(12,1358,398),3.4))
give('mirror__gloss',mk(lambda p:rb(rot(p,(0,1276,329),.12),(104,27,3),2.6),(-108,1240,320),(108,1312,340),3))
give('emergency-call__gloss',mk(lambda p:rb((p[0],p[1]-1338,p[2]-250),(64,9,44),8),(-70,1324,200),(70,1352,300),4))
for s,n in((1,'L'),(-1,'R')): give(f'sill{n}__body',mk(lambda p:rb((p[0]-s*770,p[1]-206,p[2]+10),(36,70,880),14),(s*770-42,130,-896),(s*770+42,282,878),12))
# ---------- trims that follow the body: doors, pillars, roof lining ----------
v,n,t=surface(body,(-15,200,-1900),(1000,1720,1400),9.);SK=M(v,n,t);SK=clip(SK,-SK.v[:,0]);
exec(open('outline.py').read())
toC=lambda m:M((m.v-OFF)/K,-m.n,m.t[:,::-1])            # seen from inside
side=lambda m,P:np.where(X(m)>470,sdf(P,Z(m),Y(m)),900.)
def panel(P,G,z0,z1,sw):
    d=clip(SK,side(SK,P)+16);d=clip(d,side(d,G),-1);yb=1128
    low=clip(d,Y(d)-yb);up=clip(d,yb-Y(d))
    y,z=Y(low),Z(low);mid=(z0+z1)/2;hw=(z1-z0)/2
    q=np.where(np.abs(m_edge:=side(low,P))<60,1,0);e=ss(-14,-52,side(low,P))          # thinner towards its edges
    line=748+.05*(z-z0)
    arm=62*ss(line+46,line+8,y)*ss(line-86,line-20,y)*ss(z0+70,z0+170,z)*ss(z1-60,z1-230,z)
    pocket=34*ss(545,520,y)*ss(425,450,y)*ss(z0+90,z0+150,z)*ss(z1-90,z1-200,z)
    roll=26*np.exp(-((y-(yb-34))/46)**2)
    off=66+e*(30+arm+pocket+roll)-6*np.exp(-((y-(line+52))/6)**2)*e-5*np.exp(-((y-560)/5)**2)*e
    T=M(low.v-low.n*0-np.c_[off,0*off,0*off],low.n,low.t)
    fn=np.zeros_like(T.v);f=np.cross(T.v[T.t[:,1]]-T.v[T.t[:,0]],T.v[T.t[:,2]]-T.v[T.t[:,0]])
    for k in range(3): np.add.at(fn,T.t[:,k],f)
    fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-9;T=M(T.v,np.where(((fn*T.n).sum(1)<0)[:,None],-fn,fn),T.t)
    L=lambda m:748+.05*(Z(m)-z0)
    top=clip(T,(L(T)+52)-Y(T));T=clip(T,(L(T)+52)-Y(T),-1);seat=clip(T,np.maximum(L(T)-10-Y(T),np.maximum(z0+110-Z(T),Z(T)-(z1-110))));bot=clip(T,np.maximum(L(T)-10-Y(T),np.maximum(z0+110-Z(T),Z(T)-(z1-110))),-1)
    return dict(trim=join(bot,inset(up,34)),seat=seat,trim2=top)
CAR={}
for nm,P,G,z0,z1 in(('F',D1,G1,-288,1000),('R',D2,G2,-1290,-292)):
    q=panel(P,G,z0,z1,0)
    for k,m in q.items():
        m=M(m.v,-m.n,m.t[:,::-1]);CAR[f'door{nm}L__{k}']=m;CAR[f'door{nm}R__{k}']=mirror(m)
        c=M((m.v-OFF)/K,m.n,m.t);kk={'trim':'dark','seat':'cloth','trim2':'body'}[k];give('doorsL__'+kk,c);give('doorsR__'+kk,mirror(c))
        if k=='trim': pass
hd=[]
for z in(330,-560):
    h_=mk(lambda p:rb((p[0]-(700 if z>0 else 706),p[1]-880,p[2]-z),(7,11,62),6),(690,864,z-70),(716,896,z+70),4);hd.append(h_)
hd=join(*hd);
rest=clip(SK,1176-Y(SK));rest=clip(rest,np.minimum(side(rest,G1),side(rest,G2))-10,-1)
ws=np.where((Z(rest)>300)&(rest.n[:,1]>.35)&(rest.n[:,2]>.3),sdf(WI,X(rest),Y(rest)),900.);rest=clip(rest,ws-6,-1)
rg=np.where((Z(rest)<Zr(X(rest),Y(rest))+34),sdf(RG,X(rest),Y(rest)),900.);rest=clip(rest,rg-6,-1)
hl=clip(rest,1540-Y(rest));pl=clip(rest,1540-Y(rest),-1);hl,pl=inset(hl,44),inset(pl,40)
plc=toC(pl);zc=Z(plc);c=clip(plc,np.minimum(zc+760,150-zc))          # front and rear trims
def post(p): # the middle pillar, floor to roof
    x,y,z=p;xm=np.interp(y,[290,640,900,1000,1100,1170,1230,1290],[718,712,670,645,612,590,566,545]);w=np.interp(y,[290,520,760,1290],[92,66,46,40]);zz=z+300+.05*(y-600)
    return smax(rb((x-xm-16,np.zeros(1),zz),(17,99,w),15),np.abs(y-785)-505,8)
c=join(c,mk(post,(560,270,-440),(770,1300,-150),6))
R0=plc.v[plc.v[:,1]>1200];print('rail',[(lambda q:[round(float(u)) for u in q[np.argmax(q[:,1])]])(R0[np.abs(R0[:,2]-z)<20]) for z in range(450,-1250,-150) if (np.abs(R0[:,2]-z)<20).any()])
Fp=plc.v[plc.v[:,2]>300];print('apil',[[round(float(u)) for u in np.median(Fp[np.abs(Fp[:,2]-z)<15],0)] for z in range(330,1100,80) if (np.abs(Fp[:,2]-z)<15).any()])
give('pillarsL__light',c);give('pillarsR__light',mirror(c));c=toC(hl);give('headlining__light',c,mirror(c))
# ---------- the rest of the car as a shell round the cabin ----------
S=pickle.load(open('out/skin.pkl','rb'))
for k in('bonnet__paint','wings__paint','bumperF__paint','bumperF__black','lampF__lens','cowl__black'):
    v,n,t=S[k];give('front__body',M((v-OFF)/K,n,t))
P={k:join(*L) for k,L in OUT.items()}
pickle.dump({k:(m.v,m.n,m.t) for k,m in P.items()},open('out/cabin.pkl','wb'))
# the same things inside the car on the other pages
MAP={'seat-cushion__cloth':'seats__seat','seat-cushion__cloth2':'seats__seat2','head-restraint__cloth':'seats__seat','head-restraint__cloth2':'seats__seat2','seat-cushion__dark':'seats__dark','head-restraint__steel':'seats__dark','dash__dark':'dash__dark','dash__cloth2':'dash__trim2','climate-vents__gloss':'dash__dark','climate-vents__dark':'dash__dark','screen__dark':'dash__screen','climate-panel__gloss':'dash__dark','climate-panel__dark':'dash__dark','steering-wheel__dark':'steer__dark','stalks__dark':'steer__dark','pedals__steel':'pedals__metal','pedals__dark':'pedals__metal','floor__floor':'floor__floor','floor__dark':'floor__floor','mirror__dark':'imirror__dark','headlining__light':'floor__trim2','pillarsL__light':'floor__trim2','pillarsR__light':'floor__trim2'}
H={}
for k,q in MAP.items():
    if q=='floor__trim2': q='frame__lining'
    m=P[k];H.setdefault(q,[]).append(M(m.v*K+OFF,m.n,m.t))
# dials for the driver
H.setdefault('dash__screen',[]).append(mk(lambda p:rb((p[0]-(DX+6)*K,p[1]-(972*K+88.7),p[2]-(556*K+88)),(150,70,5),4),((DX+6)*K-160,1090,695),((DX+6)*K+160,1260,722),6))
CAR.update({k:join(*L) for k,L in H.items()})
pickle.dump({k:(m.v,m.n,m.t) for k,m in CAR.items()},open('out/inside.pkl','wb'))
print({k:len(m.t) for k,m in P.items()});print(sum(len(m.t) for m in P.values()),sum(len(m.t) for m in CAR.values()))
