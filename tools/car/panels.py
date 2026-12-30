# cuts the outside into panels; run by gen.py
za=np.arange(zmin,W1+200,20.);ra=Rc(za)-60
for _ in range(12): ra=.5*ra+.5*(Rc(za)-crown(np.maximum(Gs(ra,za),0)))
Rs=lambda z:np.interp(z,za,ra)                                       # height of the edge of the roof
ya=np.arange(c.g,ymax+60,10.)
def edge(f,z0):
    z=f(0*ya,ya)
    for _ in range(12): z=.5*z+.5*f(np.maximum(Gs(ya,z),0),ya)
    return lambda y:np.interp(y,ya,z)
ZsE=edge(Zs,0);ZrE=edge(Zr,0)
belt=lambda z:c.belt[0]+c.belt[1]*z
if c.dr: DR_=PC_(c.dr)
def dlo(y,z,o,oz,b):                                                 # the shape of the side windows, made larger or smaller
    a=smax(y-(Rs(z)-o),(z-ZsE(y))*ks+oz,c.dc[0]);a=smax(a,(DR_(y)+b-z)*.95,c.dc[1]);return a
SX=c.sx*W
sidef=lambda m,f:np.where(X(m)>SX,f(Y(m),Z(m)),900.)
arch=lambda y,z,r:np.minimum(np.hypot(z-W1,y-WY),np.hypot(z-W2,y-WY))-r
def archd(y,z,r):
    if not c.box: return arch(y,z,r)
    q=[smax(smax((np.abs(z-w)+(y-WY)*.42)*.92,y-WY,1)-r,(np.abs(z-w)*.62+(y-WY)*.86)-r*1.06,40) for w in(W1,W2)];return np.minimum(*q)
rest=clip(rest,np.where(X(rest)>c.ax*W,-archd(Y(rest),Z(rest),AR),-900));rest=clip(rest,c.g+4-Y(rest))
if c.clad:                                                           # plastic round the arches
    q,rest=take(rest,lambda m:np.where((X(m)>c.ax*W),archd(Y(m),Z(m),AR+c.clad[0]),900.),0);give('clad__black',M(q.v+q.n*3,q.n,q.t),rim(M(q.v+q.n*3,q.n,q.t),30))
if c.open:
    # the opening of an open car, seen from above
    op=PC_(c.open['x']);z0,z1=c.open['z']
    hole=lambda m:np.where((m.n[:,1]>.12)&(Y(m)>c.open['y']),smax(smax(X(m)-op(Z(m)),(Z(m)-z1-c.open.get('cx',0)*(X(m)/W)**2),60),z0+c.open.get('cr',0)*(X(m)/W)**2-Z(m),60),900.)
    h_,rest=take(rest,hole,0)
def door(nm,f,r,o):
    global rest
    f,r=PC_(f),PC_(r);up=lambda y:ss(-30,0,y)
    zf=lambda y:np.minimum(f(y),(ZsE(y)-(c.oz-32)/ks) if not c.open else 9999) if not o.get('ff') else f(y)
    def D(y,z):
        a=smax(z-zf(y),r(y)-z,o.get('r',22))
        if not c.open:a=smax(a,np.where(y>belt(z)-60,(y-(Rs(z)-(c.og-36))),-200.),22);a=smax(a,np.where(y>belt(z)-10,(DR_(y)-o.get('fr',44)-z)*.95,-200.),30) if o.get('last') else a
        a=smax(a,(o.get('y0',c.sill+4)-y),24)
        return smax(a,-arch(y,z,AR+(c.clad[0] if c.clad else 0)+46),30) if not c.box else smax(a,-archd(y,z,AR+(c.clad[0] if c.clad else 0)+30),20)
    d,rest=take(rest,lambda m:sidef(m,D),c.gap)
    if c.open: give(nm+'__paint',d);give(nm+'__black',rim(d,40));return
    if o.get('blind'): give(nm+'__paint',d);give(nm+'__black',rim(d,40));return
    w=o.get('w',46);G=lambda y,z:smax(smax(dlo(y,z,c.og,c.oz,0),np.maximum(z-f(y)+w,r(y)+w-z),12),belt(z)+12-y,16)
    g,fr=take(d,lambda m:sidef(m,G),0);b=lambda m:belt(Z(m))-6-Y(m)
    low=clip(fr,-b(fr));up_=clip(fr,b(fr));mt='__black' if c.frame=='black' else '__paint'
    give(nm+'__paint',low);give(nm+mt,inset(up_,1.5));give(nm+'__black',rim(clip(d,b(d)),24),rim(clip(d,-b(d)),44),rim(g,8));give(nm+'__glass',inset(g,7))
    if c.waist: q=clip(low,(belt(Z(low))-26)-Y(low));q=M(q.v+q.n*2.2,q.n,q.t);give(nm+'__chrome',q,rim(q,4))
for d_ in c.doors: door(*d_)
for (f,r,*o_) in c.fix:                                             # side windows that do not open
    f,r=PC_(f),PC_(r);G=lambda y,z:smax(smax(dlo(y,z,c.og,c.oz,0),np.maximum(z-f(y),r(y)-z),30),belt(z)+12-y,24)
    q,rest=take(rest,lambda m:sidef(m,lambda y,z:G(y,z)-14),2.5);g,fr=take(q,lambda m:sidef(m,G),0);give('fix__glass',inset(g,5));give('fix__black',inset(fr,2),rim(q,18),rim(g,6))
if c.vent:                                                          # an opening for air in the side
    q,rest=take(rest,lambda m:sidef(m,lambda y,z:sdf(shape(crv(c.vent+[c.vent[0]],8),6),z,y)),0);give('vent__black',inset(q,70),rim(q,70))
# windscreen and rear window
yi=max((y for y in ya if Zs(0*y,y)<c.ws[0][0]+400 and Rc(Zs(0*y,y))>y),default=ymax)     # where screen and roof meet
yj=max((y for y in ya if Rc(Zr(0*y,y))>y),default=ymax)
def pane(m,Zf,E,yt,yb,px,back):
    x,y=X(m),Y(m);z=Zf(x,y);e=Gs(y,E(y))
    d=smax(smax(x-(e-px[0]),(y-(yt-px[1]-crown(x)*px[3])),c.wr),yb+px[2]-y,c.wr)
    n=m.n[:,2]*(-1 if back else 1)
    return np.where((np.abs(z-Z(m))*(kr if back else ks)<22)&(n>.12)&(y>yb-80),d,900.)
WB_=c.wb if c.wb else (Tz(c.ws[0][0])-4)
if not c.open:
    w,rest=take(rest,lambda m:pane(m,Zs,ZsE,yi,WB_,(c.ap,c.wt,0,.7),0),3);g,fr=take(w,lambda m:pane(m,Zs,ZsE,yi,WB_,(c.ap+38,c.wt+34,34,.7),0),0)
    give('windscreen__glass',inset(g,2));give('windscreen__black',inset(fr,2),rim(w,14))
else:                                                               # an open car keeps only the frame of its windscreen
    gm=half(lambda x,y,z:np.maximum(green(np.abs(x),y,z),(c.ws[0][1]-90)-y),(-1.5*step,c.ws[0][1]-120,c.ws[1][0]-200),(900,ymax,c.ws[0][0]+120),step)
    w=clip(gm,pane(gm,Zs,ZsE,yi,WB_-70,(12,14,0,.7),0));f_=pane(w,Zs,ZsE,yi,WB_-70,(44,42,0,.7),0);g=clip(w,f_);fr=clip(w,f_,-1)
    give('windscreen__glass',inset(g,10));give('windscreen__'+c.wsf,fr,rim(w,20),rim(g,20));give('windscreen__black',(lambda q:M(q.v,-q.n,q.t[:,::-1]))(inset(fr,20)))
RWp=lambda e:(c.rwp[0]+e,c.rwp[1]+e*.9,e*c.rwp[3]/10,c.rwp[2])
zlow=lambda m:np.where((Z(m)<W2+c.zb)&(m.n[:,2]<.35),1.,0.)
if c.rearglass=='fixed' and not c.open:
    w,rest=take(rest,lambda m:pane(m,Zr,ZrE,yj,c.rwy,RWp(0),1),3);g,fr=take(w,lambda m:pane(m,Zr,ZrE,yj,c.rwy,RWp(26),1),0);give('rearwin__glass',inset(g,2));give('rearwin__black',inset(fr,2),rim(w,14))
fw=lambda m:X(m)+np.maximum(0,c.fz-Z(m))*c.fk
bw_=lambda m:X(m)+np.maximum(0,Z(m)-c.rz)*c.rk
frt=lambda m:Z(m)>W1+.45*AR
bck=lambda m:Z(m)<W2-.45*AR
def rlamp(L):
    global rest
    P=shape(L['p'] if L.get('sharp') else crv(L['p']+[L['p'][0]],10),L.get('r',10))
    l,rest=take(rest,lambda m:np.where(bck(m)&(Z(m)<L.get('z',9e9)),sdf(P,bw_(m),Y(m)),900.),4);give('lampR__black',rim(l,30),inset(l,30))
    for i_,(mt,ax,a,b) in enumerate(L['bands']):
        a=-1e3 if i_==0 else a;b=1e4 if i_==len(L['bands'])-1 else b
        v=lambda m:(bw_(m) if ax=='x' else Y(m));q=clip(l,a+3-v(l));q=clip(q,v(q)-b+3);give('lampR__'+mt,q)
for L in c.rlamps: rlamp(L)
if c.tail:                                                          # a door at the back, with or without its window
    t_=c.tail;y0,y1=t_['y'];xw=PC_(t_['x'])(ya)                       # the edge stays on the back, clear of the rounded corner
    if not t_.get('lid'):
        from scipy.ndimage import gaussian_filter1d
        zt=np.where(ya>c.belt[0],ZrE(ya),R(.8*W+0*ya,ya));lim=np.where(ya>c.belt[0],Gs(ya,zt)-c.rb*1.25,S(ya,zt+40)-c.rr*1.2);xw=gaussian_filter1d(np.minimum(xw,lim),3)
    xe=lambda y:np.interp(y,ya,xw)
    def TG(m):
        x,y,z=X(m),Y(m),Z(m);zz=np.where(y>c.belt[0]-20,Zr(x,y)+60,W2+c.zb);k=(m.n[:,2]<-.05)
        d=smax(smax(x-xe(y),y-y1+(crown(x)*.8 if y1>c.belt[0]+100 else 0),40),y0-y,30)
        if t_.get('lid'): d=np.where(y>t_['lid'][0],smax(x-t_['lid'][1],z-(t_['lid'][2]-c.bl[3]*-x*x),30),d);k=(m.n[:,2]<.5)
        return np.where(k&(z<np.where(t_.get('lid') is not None,t_['lid'][2]+80 if t_.get('lid') else 0,zz)),d,900.)
    tg,rest=take(rest,TG,5);p=tg
    if t_.get('glass'):
        gy0,gy1,gx=t_['glass'];gf=lambda e:lambda m:smax(smax(X(m)-(xe(Y(m))-gx-e),Y(m)-(gy1-e)+crown(X(m))*.7,30),gy0+e-Y(m),24)
        q,p=take(p,gf(0),0);g,fr=take(q,gf(24),0);give('tail__glass',inset(g,4));give('tail__black',inset(fr,2),rim(g,6))
    if c.plate and c.plate[0]=='tail':
        _,a,b=c.plate;PL=shape([(-60,a),(285,a),(312,a+24),(312,b-20),(285,b),(-60,b)],14);q,p=take(p,lambda m:sdf(PL,X(m),Y(m)),0);give('tail__black',inset(q,16),rim(q,16))
    give('tail__paint',p);give('tail__black',rim(tg,34))
    if not t_.get('glass') and t_.get('lid'): give('tail__trim',(lambda q:M(q.v,-q.n,q.t[:,::-1]))(inset(p,30)))
# front lamps, grille, openings
for L in c.flamps:
    if L['k']=='shape':
        P=shape(L['p'] if L.get('sharp') else crv(L['p']+[L['p'][0]],10),L.get('r',10));l,rest=take(rest,lambda m:np.where(frt(m),sdf(P,fw(m),Y(m)),900.),4);give('lampF__lens',l);give('lampF__black',inset(l,44),rim(l,44))
    else:
        x,y,r=L['c'];l,rest=take(rest,lambda m:np.where(frt(m)&(m.n[:,2]>.1),np.hypot(X(m)-x,Y(m)-y)-r,900.),2);give('lampF__black',rim(l,60),inset(l,60))
top=lambda m:(m.n[:,1]>.3)&(Z(m)>c.ws[0][0]-260)
if c.bonnet:
    bx=PC_(c.bonnet['x']);yn=c.bonnet['yn'];bf=c.bonnet['f'];zc=lambda x:c.ws[0][0]-c.ws[3]*x*x+c.bonnet.get('c',46)
    q=lambda m:np.where(top(m)&(Y(m)<c.bonnet.get('ym',WB_+60)),smax(smax(X(m)-bx(Z(m)),Z(m)-(F(X(m),yn)-bf),c.bonnet.get('r',50)),zc(X(m))-Z(m),20),900.)
    bn,rest=take(rest,q,5);give('bonnet__paint',bn);give('bonnet__black',rim(bn,26))
    cw,rest=take(rest,lambda m:np.where(top(m)&(Y(m)<WB_+40)&(X(m)<bx(Z(m))-2),zc(X(m))-Z(m)-3+0*Z(m),900.)*1.-0,0) if 0 else (None,rest)
    q=lambda m:np.where(top(m)&(Y(m)<WB_+40)&(X(m)<bx(c.ws[0][0])),Z(m)-zc(X(m)),900.);cw,rest=take(rest,q,0);give('cowl__black',inset(cw,9),rim(cw,9))
if c.frontdoor:                                                      # a door that is the whole front
    x_,y0_=c.frontdoor;fd,rest=take(rest,lambda m:np.where((m.n[:,2]>.05)&(Z(m)>W1),smax(smax(X(m)-x_,y0_-Y(m),60),Y(m)-(WB_+4),6),900.),5);give('front__paint',fd);give('front__black',rim(fd,34));give('front__trim',(lambda q:M(q.v,-q.n,q.t[:,::-1]))(inset(fd,34)))
GRL=[]
for G_ in c.grille:
    P=shape(G_['p'] if G_.get('sharp') else crv(G_['p'],10),G_.get('r',14));GRL.append(P);g,rest=take(rest,lambda m:np.where(frt(m)&(m.n[:,2]>.1),sdf(P,X(m),Y(m)),900.),0);dp=G_.get('d',36);give('bumperF__'+G_.get('m','black'),inset(g,dp),rim(g,dp))
    if G_.get('ring'): q=M(g.v+g.n*3,g.n,g.t);q,_=take(q,lambda m:-sdf(P,X(m),Y(m))-G_['ring'],0);give('bumperF__chrome',q,rim(q,12))
    G_['_']=P
RG_=[]
for G_ in c.rgrille:
    P=shape(G_['p'] if G_.get('sharp') else crv(G_['p'],10),G_.get('r',14));RG_.append(P);g,rest=take(rest,lambda m:np.where(bck(m)&(m.n[:,2]<-.1),sdf(P,X(m),Y(m)),900.),0);dp=G_.get('d',20);give('bumperR__'+G_.get('m','black'),inset(g,dp),rim(g,dp))
near=lambda Ps:(lambda x,y:np.min([np.abs(sdf(P,x,y)) for P in Ps],0)<1.5) if Ps else None
B_=c.bumper
bl_=lambda m:np.where(Z(m)>W1,np.maximum(W1+AR*B_['f']+(B_['fy']-Y(m))*.05-Z(m),Y(m)-B_['fy']),900.)
b,rest=take(rest,bl_,4);lp=B_.get('lip',c.g+70);lip=clip(b,Y(b)-lp);b=clip(b,lp-Y(b));mt='bumperF__'+B_.get('m','paint');give(mt,b);give('bumperF__black',rim(b,18,near(GRL)),lip)
rb_=lambda m:np.where(Z(m)<W2,np.maximum(Z(m)-(W2-AR*B_['r']),Y(m)-B_['ry']),900.)
b,rest=take(rest,rb_,5);dk=lambda m:Y(m)-B_.get('dif',c.g+120);df=clip(b,dk(b));b=clip(b,-dk(b));give('bumperR__'+B_.get('mr',B_.get('m','paint')),b);give('bumperR__black',rim(b,18,near(RG_)),df)
sl,rest=take(rest,lambda m:np.where((np.abs(Z(m)-(W1+W2)/2)<(W1-W2)/2),Y(m)-c.sill,900.),0);give('sills__black',sl)
if c.canvas:
    q,rest=take(rest,lambda m:np.where((m.n[:,1]>.6)&(Y(m)>YB+150),smax(smax(X(m)-c.canvas[0],Z(m)-c.canvas[1],40),c.canvas[2]-Z(m),40),900.),0);q=M(q.v+q.n*7,q.n,q.t);give('canvas__canvas',q,rim(q,16))
if c.liftroof:
    q,rest=take(rest,lambda m:np.where((m.n[:,1]>.35),smax(smax(X(m)-c.liftroof[0],Z(m)-c.liftroof[1],60),c.liftroof[2]-Z(m),60),900.),4);give('lift__paint2',M(q.v+q.n*16,q.n,q.t),rim(M(q.v+q.n*16,q.n,q.t),26));give('lift__lining',inset(q,4))
if c.two: q,rest=take(rest,lambda m:c.two-Y(m),0);give('roof__paint2',q);give('roof__black',rim(q,24,lambda x,y:np.abs(y-c.two)<2))
if c.bed:
    q=clip(rest,np.where((X(rest)<c.bed[0]+12)&(Y(rest)<c.bed[4])&(Z(rest)<c.bed[2]+12)&(Z(rest)>c.bed[3]-12)&(Y(rest)>c.bed[1]-12)&~((rest.n[:,0]>.5)|((rest.n[:,2]<-.5)&(Z(rest)<c.bed[3]))),-1.,1.));rest=clip(rest,np.where((X(rest)<c.bed[0]+12)&(Y(rest)<c.bed[4])&(Z(rest)<c.bed[2]+12)&(Z(rest)>c.bed[3]-12)&(Y(rest)>c.bed[1]-12)&~((rest.n[:,0]>.5)|((rest.n[:,2]<-.5)&(Z(rest)<c.bed[3]))),1.,-1.));give('bed__black',q)
for cut in c.lines: a_,rest=take(rest,lambda m:np.where((X(m)>cut.get('x',0))&(Y(m)>cut.get('y',0)),Z(m)-cut['z'],900.) ,cut.get('w',4));give('quarter__paint',a_);give('quarter__black',rim(a_,30))
give('shell__paint',rest);give('shell__black',rim(rest,30))
