# lamps, wheels, mirrors, handles, liners; run by gen.py
rot=lambda p,c_,ax=0.:(p[0]-c_[0],(p[1]-c_[1])*np.cos(ax)+(p[2]-c_[2])*np.sin(ax),-(p[1]-c_[1])*np.sin(ax)+(p[2]-c_[2])*np.cos(ax))
def rb(q,h,r):
    a=[np.abs(q[i])-h[i]+r for i in range(3)];return np.sqrt(sum(np.maximum(u,0)**2 for u in a))+np.minimum(np.maximum(np.maximum(a[0],a[1]),a[2]),0)-r
def cap(p,a,b,r):
    a,b=np.array(a,float),np.array(b,float);d=b-a;w=[p[i]-a[i] for i in range(3)];t=np.clip(sum(w[i]*d[i] for i in range(3))/(d@d),0,1);return np.sqrt(sum((w[i]-d[i]*t)**2 for i in range(3)))-r
def mk(f,lo,hi,s=5.): return M(*surface(lambda x,y,z:f((x,y+0*x,z+0*x)),lo,hi,s))
def grid(us,vs,f,flip=False):
    U,V=np.meshgrid(us,vs,indexing='ij');P=np.stack([q+0*U for q in f(U,V)],-1);a,b=P.shape[:2];i=np.arange(a*b).reshape(a,b);t=np.concatenate([np.c_[i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel()],np.c_[i[:-1,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel()]])
    if flip:t=t[:,::-1]
    v=P.reshape(-1,3);n=np.zeros_like(v);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for k in range(3): np.add.at(n,t[:,k],fn)
    n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;return M(v,n,t)
def tube(pts,r,n=12,sq=None):
    pts=np.array(pts,float);d=np.gradient(pts,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;ref=np.array([0,1,0.]) if abs(d[:,1]).max()<.8 else np.array([0,0,1.]) if abs(d[:,2]).max()<.8 else np.array([1.,0,0]);u=np.cross(d,ref);u/=np.linalg.norm(u,axis=1)[:,None]+1e-9;w=np.cross(u,d);a=np.linspace(0,2*np.pi,n+1);ry=sq or r
    v=(pts[:,None]+u[:,None]*(r*np.cos(a))[None,:,None]+w[:,None]*(ry*np.sin(a))[None,:,None]);nn=u[:,None]*(np.cos(a)/r)[None,:,None]+w[:,None]*(np.sin(a)/ry)[None,:,None];nn/=np.linalg.norm(nn,axis=2)[:,:,None]
    N,K=v.shape[:2];i=np.arange(N*K).reshape(N,K);t=np.concatenate([np.c_[i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel()],np.c_[i[:-1,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel()]]);v=v.reshape(-1,3);nn=nn.reshape(-1,3)
    caps_v=[];o=len(v);C=[v]; Nn=[nn];T_=[t]
    for e,s in((0,-1),(N-1,1)):
        ring=v[e*K:(e+1)*K];ce=pts[e];C+=[ring,ce[None]];Nn+=[np.tile(d[e]*s,(K,1)),(d[e]*s)[None]];T_.append(np.c_[o+np.arange(K-1),o+1+np.arange(K-1),np.full(K-1,o+K)]);o+=K+1
    return M(np.concatenate(C),np.concatenate(Nn),np.concatenate(T_))
def turn(P,n=120,mod=None):
    P=np.array(P,float);a=np.linspace(0,2*np.pi,n+1);A,I=np.meshgrid(a,np.arange(len(P)),indexing='ij');r=P[I,1]+(mod(A,P[I,0],P[I,1]) if mod else 0);return grid(np.arange(n+1),np.arange(len(P)),lambda u,w:(P[I,0],r*np.cos(A),r*np.sin(A)))
# ---------- wheels ----------
exec(open('wheel.py').read())
w_=c.wheel;Q=wheel(c.R,w_['w'],w_['r'],w_['k'],w_.get('n',5),w_)
for k,m in Q.items(): give('wheel__'+k,m)
# ---------- arches, floor ----------
xo=c.xa-20;xi=c.ax*W+6
for zw in(W1,W2):
    a=np.radians(np.linspace(-20,200,34));give('under__under',grid(a,np.linspace(xi,xo-(90 if c.box else 40),5),lambda a,x:(x,WY+(AR+(18 if c.box else 7))*np.sin(a),zw+(AR+(26 if c.box else 7))*np.cos(a))),grid(np.linspace(0,1,6),a,lambda r,a:(0*a+xi,WY+(AR+20)*r*np.sin(a),zw+(AR+20)*r*np.cos(a))))
give('under__under',grid(np.linspace(0,xi,6),np.linspace(min(q[1] for q in c.ry)+300,max(q[1] for q in c.fy)-330,30),lambda x,z:(x,c.g+10+0*x,z)),grid(np.linspace(xi,W-70,4),np.linspace(W2+AR+20,W1-AR-20,12),lambda x,z:(x,c.g+10+0*x,z)))
# ---------- lamps ----------
def unroll(front,y):                                                 # lamp shapes are drawn along the skin; back to plain x
    x=np.arange(0,W+30,24.);z=np.array([zat(a,y,front) for a in x]);u=x+(np.maximum(0,c.fz-z)*c.fk if front else np.maximum(0,z-c.rz)*c.rk);return lambda q:np.interp(q,u,x)
def flat_(q,front):
    f=unroll(front,np.mean([a[1] for a in q]));return [(float(f(a[0])),)+tuple(a[1:]) for a in q]
def sweep(xs,ys,front,dz,r,name,sq=None): give(name,tube([(x,y,zat(x,y,front)+dz) for x,y in zip(xs,ys)],r,10,sq))
for L in c.flamps:
    if L['k']=='shape':
        for q in L.get('line',[]): q=flat_(q,True);ys=np.interp(np.linspace(0,len(q)-1,18),np.arange(len(q)),[a[1] for a in q]);xs=np.interp(np.linspace(0,len(q)-1,18),np.arange(len(q)),[a[0] for a in q]);sweep(xs,ys,True,-14,L.get('lr',5.5),'lampF__led')
        for x,y,r in (flat_(L['eyes'],True) if L.get('eyes') else []):
            z=zat(x,y)-10-r;give('lampF__bowl',M(*[(lambda m:(m.v[:,[2,1,0]]*[1,1,1]+[x,y,z],m.n[:,[2,1,0]],m.t[:,::-1]))(turn([(-14,r*1.0),(8,r*1.12),(12,r*1.2),(10,r*1.26),(-14,r*1.24)],32))][0]) );give('lampF__led',mk(lambda p:np.sqrt((p[0]-x)**2+(p[1]-y)**2+(p[2]-z+r*.35)**2)-r*1.04,(x-r*1.2,y-r*1.2,z-r*1.5),(x+r*1.2,y+r*1.2,z+r*.9),max(3,r/8)))
        for x,y,w,h in (flat_(L['box'],True) if L.get('box') else []):
            z=zat(x,y)-30;give('lampF__bowl',mk(lambda p:smax(rb((p[0]-x,p[1]-y,p[2]-z),(w,h,18),8),-rb((p[0]-x,p[1]-y,p[2]-z-14),(w-7,h-7,18),8),3),(x-w-6,y-h-6,z-24),(x+w+6,y+h+6,z+24),4));give('lampF__led',mk(lambda p:rb((p[0]-x,p[1]-y,p[2]-z-1),(w-18,h-14,8),7),(x-w,y-h,z-14),(x+w,y+h,z+14),4))
    else:
        x,y,r=L['c'];z=L.get('z') or zat(x,y);sl=L.get('t',0.)
        f=lambda m:M(*(lambda v,n:(v,n,m.t[:,::-1]))((lambda v:np.c_[v[:,2]+x,v[:,1]*np.cos(sl)+v[:,0]*np.sin(sl)+y,v[:,0]*np.cos(sl)-v[:,1]*np.sin(sl)+z])(m.v),(lambda v:np.c_[v[:,2],v[:,1]*np.cos(sl)+v[:,0]*np.sin(sl),v[:,0]*np.cos(sl)-v[:,1]*np.sin(sl)])(m.n)))
        o=L.get('o',10);give('lampF__'+L.get('m','chrome'),f(turn([(-70,r-2),(o,r+3),(o+7,r+1),(o+9,r-5),(o+5,r-11),(o-6,r-14)],64)));give('lampF__bowl',f(turn([(o-6,r-13),(o-22,r*.8),(o-46,r*.5),(o-56,.1)],48)));give('lampF__lens',f(turn([(o+3,r-10),(o+13,r*.72),(o+20,r*.4),(o+23,.1)],48)));give('lampF__led',f(turn([(o-46,r*.3),(o-20,r*.27),(o-10,r*.16),(o-8,.1)],32)))
for x,y,r,mt in c.rround:                                           # round lamps standing on the skin
    z=zat(x,y,False);f=lambda m:M(np.c_[m.v[:,2]+x,m.v[:,1]+y,-m.v[:,0]+z],np.c_[m.n[:,2],m.n[:,1],-m.n[:,0]],m.t)
    give('lampR__chrome',f(turn([(-50,r-3),(8,r+3),(13,r-1),(9,r-6)],48)));give('lampR__'+mt,f(turn([(7,r-5),(17,r*.7),(24,r*.35),(26,.1)],48)))
for q in c.hi: # high brake light
    x,y,h=q;xs=np.linspace(-1,x,10);sweep(xs,0*xs+y,False,-2,h,'lampR__lamp_red')
for G_ in c.grille:
    P=G_['_'];ys=P[:,1]
    for y in np.linspace(ys.min(),ys.max(),G_.get('n',0)+2)[1:-1]:
        xm=[x for x in np.arange(0,1000,6.) if sdf(P,np.array([x]),np.array([y]))[0]<-3]
        if not xm: continue
        xs=np.linspace(-1,max(xm),26);h=G_.get('h',5);dd=G_.get('sd',12);give('bumperF__'+G_.get('sm','black'),tube([(x,y,F(x,y)-dd) for x in xs],9,10,h))
    for x in np.arange(G_.get('v0',30),900,G_['v']) if G_.get('v') else []:
        yy=[y for y in np.arange(ys.min(),ys.max(),4.) if sdf(P,np.array([x]),np.array([y]))[0]<-2]
        if yy: yy=np.linspace(min(yy),max(yy),10);give('bumperF__'+G_.get('sm','black'),tube([(x,y,F(x,y)-G_.get('sd',12)) for y in yy],G_.get('h',5),8,9))
# ---------- handles and mirrors ----------
for nm,zc,y in c.handles:
    x=(xat(y,zc-70)+xat(y,zc+70))/2;sl=(xat(y,zc+70)-xat(y,zc-70))/140;hm='__'+c.handle_m
    give(nm+hm,mk(lambda p:smin(rb((p[0]-x-14-sl*(p[2]-zc)+.0011*(p[2]-zc)**2,p[1]-y,p[2]-zc),(7,12,88),6.5),np.minimum(cap(p,(x-14,y,zc-70),(x+8,y,zc-70),8),cap(p,(x-14,y,zc+70),(x+8,y,zc+70),8)),6),(x-24,y-22,zc-100),(x+32,y+22,zc+100),4))
if c.mirror:
    q=c.mirror;MC=np.array(q['c'],float);s_=q.get('s',1.);mt=q.get('m','paint')
    if q.get('round'):
        r=q['round'];give('mirror__chrome',mk(lambda p:smax(np.sqrt((p[0]-MC[0])**2+(p[1]-MC[1])**2+((p[2]-MC[2]+10)*1.35)**2)-r,-(p[2]-MC[2]+8),4),MC-[r+6,r+6,30],MC+[r+6,r+6,r+10],4),tube([q['f'],[(q['f'][0]+MC[0])/2,(q['f'][1]+MC[1])/2-6,(q['f'][2]+MC[2])/2],MC],7));give('mirror__mirror',mk(lambda p:smax(np.hypot(p[0]-MC[0],p[1]-MC[1])-r+7,np.abs(p[2]-MC[2]+9)-2,1),MC-[r,r,16],MC+[r,r,0],3))
    else:
        w,h,d=q.get('b',(112,66,48))
        hs=lambda p:smax(rb((p[0]-MC[0],p[1]-.05*(p[0]-MC[0])-MC[1],p[2]+.16*(p[0]-MC[0])-MC[2]),(w-.10*np.maximum(p[2]-MC[2],0),h-q.get('tp',.38)*np.maximum(p[2]-MC[2]+10,0),d),q.get('r',36)),-(p[2]-(MC[2]-d*.75-.16*(p[0]-MC[0]))),5)
        hm=mk(hs,MC-[w+20,h+20,d+20],MC+[w+20,h+20,d+24],4);cut_=lambda m:MC[1]-h*.7+.05*(X(m)-MC[0])-Y(m);give('mirror__'+mt,clip(hm,cut_(hm)));give('mirror__black',clip(hm,cut_(hm),-1))
        if q.get('amber'): give('mirror__lamp_amber',mk(lambda p:smax(np.abs(hs(p)-1.5)-2.4,rb((p[0]-MC[0]-w*.5,p[1]-MC[1]-.05*(p[0]-MC[0])-h*.1,p[2]-MC[2]-20),(w*.55,6,60),4),1),MC+[-w*.1,-h*.4,-60],MC+[w+20,h*.6,d+30],3))
        fx=np.array(q['f'],float);give('mirror__black',mk(lambda p:cap((p[0],p[1],p[2]),fx+[-14,0,0],[MC[0]-w*.45,MC[1]-h*.62,MC[2]-4],15),np.minimum(fx,MC-[w*.45,h*.62,0])-40,np.maximum(fx,MC-[w*.45,h*.62,0])+40,4.5))
        give('mirror__mirror',mk(lambda p:rb((p[0]-MC[0],p[1]-.05*(p[0]-MC[0])-MC[1],p[2]+.16*(p[0]-MC[0])-MC[2]+d*.75+2),(w-12,h-12,2.4),2.2),MC-[w,h,d+30],MC+[w,h,20],3.6))
if c.rails:
    x0,zf,zb_,hh=c.rails;zz=np.linspace(zf,zb_,26);u=np.linspace(0,1,26);yy=lambda z:Rc(z)-crown(x0);give('rail__'+c.rails_m,tube([(x0,yy(z)+hh*min(1,8*min(t,1-t))**.5-4,z) for z,t in zip(zz,u)],11,10,9))
    for t in(.02,.98): z=zf+(zb_-zf)*t;give('rail__'+c.rails_m,mk(lambda p:rb((p[0]-x0,p[1]-yy(z)-hh*.3,p[2]-z),(12,hh*.7,42),9),(x0-18,yy(z)-hh,z-52),(x0+18,yy(z)+hh+8,z+52),5))
if c.wipers:
    for a_,b_ in c.wipers:
        f=lambda t:(lambda x,y:(x,y,Zs(x,y)+7))(a_[0]+(b_[0]-a_[0])*t,a_[1]+(b_[1]-a_[1])*t);give('wiper1__black',tube([f(t) for t in np.linspace(0,1,14)],5,8,9))
if c.spoiler:
    y,z,w,d=c.spoiler;give('spoiler__'+c.spoiler_m,(lambda m:clip(m,-X(m)))(mk(lambda p:rb(rot((p[0],p[1]+.00012*p[0]**2,p[2]-60*(p[0]/w)**4),(0,y,z),-.13),(w,10,d),9),(-14,y-70,z-d-60),(w+20,y+50,z+d+70),6)))

if c.plate:                                                          # a plain number plate
    y=(c.plate[1]+c.plate[2])/2;z=zat(0,y,False)+(3 if c.plate[0]=='tail' else -3);z2=zat(0,y+30,False)+(3 if c.plate[0]=='tail' else -3);sl=np.arctan2(z2-z,30.)
    give('plate1__plate',mk(lambda p:rb(rot(p,(0,y,z-2),sl),(258,min(54,(c.plate[2]-c.plate[1])/2-8),6),2.5),(-266,y-62,z-40),(266,y+62,z+40),5))
if c.spare:                                                          # a spare wheel on the back door
    z,y=c.spare;f=lambda m:M(np.c_[m.v[:,2],m.v[:,1]+y,-m.v[:,0]+z],np.c_[m.n[:,2],m.n[:,1],-m.n[:,0]],m.t)
    for k,m in Q.items():
        if k!='tire_disc': give('spare1__'+k,f(m))
    give('spare1__black',mk(lambda p:rb((p[0],p[1]-y,p[2]-z-70),(60,60,66),12),(-66,y-66,z-4),(66,y+66,z+142),6))

if c.tail and c.tail.get('split'): ys=np.linspace(c.tail['y'][0]+6,c.tail['y'][1]-6,40);give('tail__black',tube([(0,y,zat(0,y,False)+1) for y in ys],4))
