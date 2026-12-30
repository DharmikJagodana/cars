# the cabin: our own seats, dashboard and wheel, fitted to each car; floor, door trims and lining follow its body; run by gen.py
cb=c.cab;FL=cb['fl'];I_={k:M(*[np.asarray(a,float) if i<2 else np.asarray(a,int) for i,a in enumerate(v)]) for k,v in pickle.load(open('out/inside.pkl','rb')).items()}
def fit(m,o,s,to): s=np.array(s,float);n=m.n/s;return M((m.v-o)*s+to,n/(np.linalg.norm(n,axis=1)[:,None]+1e-9),m.t)
def part(m,f):
    k=f(m.v)[m.t].all(1);return M(m.v,m.n,m.t[k]).pack()
SEAT=[(k,I_[k]) for k in('seats__seat','seats__seat2','seats__dark')];mts={'seats__seat':'seat','seats__seat2':'seat2','seats__dark':'dark'}
zr_=lambda v:v[:,2]+.36*(v[:,1]-700)*(v[:,1]>700)
for r_ in cb['rows']:
    for k,m in SEAT:
        if r_['k']=='bench': q=part(m,lambda v:zr_(v)<-520);give('seats1__'+mts[k],fit(q,(0,407,-900),(r_.get('sx',1),r_.get('sy',1),r_.get('sz',1)),(0,r_.get('y',FL),r_['z'])))
        else:
            q=part(m,lambda v:(zr_(v)>=-520)&(v[:,0]>0))
            for s in((1,-1) if r_['k']=='two' else (0,)): give('seats1__'+mts[k],fit(q,(369.6,407,50),(r_.get('sx',1),r_.get('sy',1),r_.get('sz',1)),(s*r_['x'],r_.get('y',FL),r_['z'])))
if cb.get('dash') is not None:
    dz,dy,dx,dsy=cb['dash'];g_=dict(dash__dark='dark',dash__trim2='seat2' if not c.open else 'trim',dash__screen='screen',steer__dark='dark',pedals__metal='metal')
    for k,mt in g_.items():
        m=I_[k];st=k[0] in'sp';lx=cb.get('xs',369.6);
        q=fit(m,(-369.6 if st else 0,407,900),(1 if st else dx,dsy,cb.get('dsz',1)),((-lx if st else 0),FL+dy,900+dz))
        give(('pedal1__' if k[0]=='p' else 'dash1__')+mt,q)
    if not c.open or 1:
        yy=Rc(c.ws[1][0]-60) if not c.open else c.ws[1][1]+10;zz=c.ws[1][0]-(120 if not c.open else -20);m=I_['imirror__dark'];ce=(m.v.min(0)+m.v.max(0))/2;give('dash1__dark',fit(m,ce,(.9,.9,.9),(0,yy-115+cb.get('my',0),zz)))
# floor and bulkheads
z0,z1=cb['z'];wf=cb.get('w',W-95);wx=lambda z:np.minimum(wf,Wz(z)-85)
xar=c.ax*W-6
fx=lambda z:np.where(np.abs(z-W2)<AR+40,np.minimum(xar,wx(z)),np.where(np.abs(z-W1)<AR+40,np.minimum(xar,wx(z)),wx(z)))
tn=cb.get('tun',110);lf=cb.get('load')                              # load floor height and where it starts
def fy_(x,z):
    f=FL+tn*ss(150,95,np.abs(x))+ss(z1-330,z1,z)*330
    if lf: f=np.maximum(f,FL+(lf[0]-FL)*ss(lf[1]+20,lf[1]-20,z))
    return f
give('floor__trim',grid(np.linspace(0,1,24),np.linspace(z0,z1,60),lambda u,z:(u*fx(z),fy_(u*fx(z),z),z),True))
give('floor__trim',grid(np.linspace(0,1,8),np.linspace(0,1,8),lambda u,v:(u*fx(z0+0*u)*.86,(lf[0] if lf else FL)+(belt(z0)-40-(lf[0] if lf else FL))*v,z0+14+0*u)))
if cb.get('shelf'): a,b,h=cb['shelf'];give('floor__trim',grid(np.linspace(0,1,8),np.linspace(a,b,6),lambda u,z:(u*(Gs(h+0*z,z)-22 if not c.open else wx(z)),h+0*z,z)))
if cb.get('wall'):
    zc_,h0=cb['wall'];give('floor__trim',grid(np.linspace(0,1,12),np.linspace(0,1,16),lambda u,v:(u*np.minimum(Gs(h0+(Rs(zc_)-h0)*v,zc_+0*u)*(h0+(Rs(zc_)-h0)*v>belt(zc_))+wx(zc_+0*u)*(h0+(Rs(zc_)-h0)*v<=belt(zc_)),wx(zc_+0*u)+40)-24*0,h0+(Rs(zc_)-40-h0)*v,zc_+0*u)))
for s in cb.get('tunbox',[]): give('floor__dark',mk(lambda p:rb((p[0],p[1]-s[1],p[2]-s[0]),(s[2],s[3],s[4]),24),(-s[2]-8,s[1]-s[3]-8,s[0]-s[4]-8),(s[2]+8,s[1]+s[3]+8,s[0]+s[4]+8),6))
# lining: the inside of the roof and pillars
if not c.open:
    hd=clip(base,(belt(Z(base))+15)-Y(base));hd=clip(hd,np.where(hd.n[:,1]>.985,-1,-1.))
    k=np.minimum(sidef(hd,lambda y,z:smax(dlo(y,z,c.og,c.oz,0),belt(z)+12-y,16)),900.)
    fc_=np.minimum(pane(hd,Zs,ZsE,yi,WB_,(c.ap+38,c.wt+34,34,.7),0),pane(hd,Zr,ZrE,yj,c.rwy,RWp(26),1) if c.rearglass=='fixed' else 900.)
    if c.tail and c.tail.get('glass'): fc_=np.minimum(fc_,np.where((hd.n[:,2]<-.05)&(Z(hd)<Zr(X(hd),Y(hd))+60),gf(24)(hd),900.))
    fc_=np.where(np.isfinite(fc_),fc_,900.);k=np.minimum(k,fc_);ln=clip(hd,k-5,-1)
    if not c.bed or 1: ln=clip(ln,cb.get('lz',z0-300)-Z(ln))
    if c.canvas: ln=clip(ln,np.where((ln.n[:,1]>.6)&(Y(ln)>YB+150),np.maximum(np.maximum(X(ln)-c.canvas[0]+20,Z(ln)-c.canvas[1]+20),c.canvas[2]+20-Z(ln)),900.),-1)
    give('lining__lining',(lambda q:M(q.v,-q.n,q.t[:,::-1]))(inset(ln,cb.get('ld',30))))
# inside of the lower body and the doors
in_=clip(base,FL-20-Y(base));in_=clip(in_,Y(in_)-(belt(Z(in_)) if not c.open else 9999));in_=clip(in_,np.maximum(z0-Z(in_),Z(in_)-min(z1,c.ws[0][0]+60)));in_=clip(in_,-(X(in_)-.62*W));in_=clip(in_,np.where(in_.n[:,1]>.6,1.,-1.) if c.open else in_.n[:,1]-.9)
def card(m,zz0,zz1):
    y,z=Y(m),Z(m);bt=belt(z);ln_=FL+(bt-FL)*.52;e=ss(zz0,zz0+60,z)*ss(zz1,zz1-60,z)
    arm=58*ss(ln_+46,ln_+8,y)*ss(ln_-86,ln_-20,y)*ss(zz0+70,zz0+170,z)*ss(zz1-60,zz1-230,z)
    off=58+e*(18+arm+18*np.exp(-((y-bt+34)/46)**2));v=m.v-np.c_[off,0*off,0*off];v[:,0]=np.minimum(v[:,0],wx(z)+10)
    n=np.zeros_like(v);f=np.cross(v[m.t[:,1]]-v[m.t[:,0]],v[m.t[:,2]]-v[m.t[:,0]])
    for k in range(3): np.add.at(n,m.t[:,k],f)
    n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;return M(v,-n,m.t[:,::-1])
rem=in_
for nm,f,r,o in c.doors:
    ff,rr_=PC_(f),PC_(r);D=lambda m:np.maximum(np.maximum(Z(m)-ff(Y(m))+22,rr_(Y(m))+22-Z(m)),np.maximum(o.get('y0',c.sill+4)+22-Y(m),-arch(Y(m),Z(m),AR+70)))
    q=clip(rem,D(rem));rem=clip(rem,D(rem),-1)
    if len(q.t):
        k_=card(q,rr_(FL+300.)+20,min(ff(FL+300.),z1)-20);ym=lambda m:FL+(belt(Z(m))-FL)*.52
        give(nm+'__trim',clip(k_,Y(k_)-ym(k_)+10));give(nm+'__seat2',clip(k_,ym(k_)-10-Y(k_)))
if len(rem.t):
    give('inner__trim',(lambda q:M(q.v-np.c_[24+0*q.v[:,0],0*q.v[:,0],0*q.v[:,0]],-q.n,q.t[:,::-1]))(clip(rem,-arch(Y(rem),Z(rem),AR+2))))
    rem=clip(rem,-arch(Y(rem),Z(rem),AR+14)) if len(rem.t) else rem
    give('inner__trim',(lambda q:M(q.v-np.c_[62+0*q.v[:,0],0*q.v[:,0],0*q.v[:,0]],-q.n,q.t[:,::-1]))(rem))
if c.tail and c.tail.get('glass'):
    b0=clip(OUT['tail__paint'][0],Y(OUT['tail__paint'][0])-c.belt[0]);give('tail__trim',(lambda q:M(q.v-q.n*34,-q.n,q.t[:,::-1]))(b0))

if c.trunk:                                                          # the hollow under a boot lid
    x_,yy0,zz0,zz1=c.trunk;yt=np.linspace(0,1,8);x9=np.linspace(0,x_,8);z9=np.linspace(zz0,zz1,12);dk=lambda z:Tz(z)-46
    give('trunk__cargo',grid(x9,z9,lambda x,z:(x,yy0+0*x,z),True),grid(yt,z9,lambda t,z:(x_+0*t,yy0+(dk(z)-yy0)*t,z)),grid(x9,yt,lambda x,t:(x,yy0+(c.tail['y'][0]-8-yy0)*t,zz0+0*x)),grid(x9,yt,lambda x,t:(x,yy0+(dk(zz1)-yy0)*t,zz1+0*x),True))
    ce=c.tail['lid'][2];give('trunk__cargo',grid(x9,np.linspace(ce+60,zz1,6),lambda x,z:(x,dk(z)+8+0*x,z)))
