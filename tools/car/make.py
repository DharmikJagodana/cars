from body import *
t0=time.time();step=float(sys.argv[1]) if len(sys.argv)>1 else 10.
v,n,t=surface(body,(-1.5*step,200,-2180),(1010,1720,2330),step)
base=M(v,n,t);base=clip(base,-base.v[:,0]);base.v[np.abs(base.v[:,0])<.05,0]=0;print('surface',len(base.t),time.time()-t0)
X=lambda m:m.v[:,0];Y=lambda m:m.v[:,1];Z=lambda m:m.v[:,2]
OUT={}
def give(name,*ms): OUT.setdefault(name,[]).extend(m for m in ms if m is not None and len(m.t))
def take(rest,d,gap=4):
    f=d(rest);return clip(rest,f+gap/2),clip(rest,f-gap/2,-1)
rest=base
# open the wheel arches and the floor
arch=lambda m,r:np.minimum(np.hypot(Z(m)-W1,Y(m)-WY),np.hypot(Z(m)-W2,Y(m)-WY))-r
rest=clip(rest,np.where(X(rest)>420,-arch(rest,AR),-900))
rest=clip(rest,236-Y(rest))
# ---- glass and doors, drawn on the side view (z, y) ----
exec(open('outline.py').read())
side=lambda m,P:np.where(X(m)>470,sdf(P,Z(m),Y(m)),900.)
for nm,D,G in(('doorF',D1,G1),('doorR',D2,G2)):
    d,rest=take(rest,lambda m:side(m,D),4.5)
    g,fr=take(d,lambda m:side(m,G),0)
    b=1131 if nm=='doorF' else 1133
    belt=lambda m:b+ (Z(m)-985)*-.012-Y(m)
    low=clip(fr,-belt(fr));up=clip(fr,belt(fr))
    give(nm+'__paint',low);give(nm+'__black',inset(up,1.5),rim(clip(d,belt(d)),24));give(nm+'__black',rim(clip(d,-belt(d)),44));give(nm+'__glass',inset(g,7));give(nm+'__black',rim(g,7))
    # a chrome-free waist seal
# ---- windscreen: front view (x, y) ----
WS=shape([(-60,1090),(-60,1604)]+crv([(0,1604),(280,1600),(530,1580)])+crv([(566,1530),(640,1340),(712,1132)])+crv([(700,1110),(400,1098),(0,1092)]),26)
scr=lambda m:np.where((Z(m)>300)&(m.n[:,1]>.35)&(m.n[:,2]>.3)&(Y(m)>1090),sdf(WS,X(m),Y(m)),900.)
w,rest=take(rest,scr,3)
g,fr=take(w,lambda m:sdf(WI,X(m),Y(m)),0);give('windscreen__glass',inset(g,2));give('windscreen__black',inset(fr,2),rim(w,14))
# ---- tailgate: rear view ----
back=lambda m:(Z(m)<np.where(Y(m)>1105,Zr(X(m),Y(m))+34,-1700.))
TG=shape([(-60,722)]+crv([(500,722),(588,744),(632,820),(650,960),(650,1090),(626,1210),(565,1400),(506,1540)])+crv([(470,1580),(240,1592),(-60,1594)]),24)
LAMPR=lambda m:np.where(Z(m)<-1650,(lambda w:sdf(shape(crv([(430,886),(430,968)],2)+crv([(440,980),(640,992),(840,1000),(1000,1000)])+crv([(1052,984),(1010,944),(900,898),(760,872),(600,866),(440,872)]),12),w,Y(m)))(X(m)+np.maximum(0,Z(m)+1975)*1.05),900.)
l,rest=take(rest,LAMPR,4);
give('lampR__lensr',l);give('lampR__signal',rim(l,34),inset(l,34))
tg,rest=take(rest,lambda m:np.where(back(m),sdf(TG,X(m),Y(m)),900.),5)
g,p=take(tg,lambda m:sdf(RG,X(m),Y(m)),0)
give('tailgate__glass',inset(g,4));dark=lambda m:1128-Y(m);give('tailgate__black',inset(clip(p,dark(p)),2),rim(g,6));p=clip(p,-dark(p))
PL=shape([(-60,745),(300,745),(330,770),(330,842),(300,862),(-60,862)],14)     # the hollow for the number plate
q,p=take(p,lambda m:sdf(PL,X(m),Y(m)),0);give('tailgate__paint',p);give('tailgate__black',rim(tg,30));give('tailgate__gloss',inset(q,20),rim(q,20))
# ---- front: lamps, grille, bonnet, bumper ----
fw=lambda m:X(m)+np.maximum(0,2130-Z(m))*1.0
HL=shape(crv([(492,744),(500,790)],2)+crv([(520,800),(720,818),(960,846),(1140,872)])+crv([(1165,866),(1120,824),(980,772),(800,744),(640,736),(505,738)]),11)
l,rest=take(rest,lambda m:np.where(Z(m)>1500,sdf(HL,fw(m),Y(m)),900.),4)
give('lampF__lens',l);give('lampF__black',inset(l,46),rim(l,46))
top=lambda m:(Z(m)>1150)&(m.n[:,1]>.35)
BN=shape(crv([(-60,1266),(300,1254),(660,1192)])+crv([(706,1204),(722,1330),(712,1560),(688,1800),(648,1960)])+crv([(610,2030),(420,2094),(200,2122),(-60,2130)]),34)
bn,rest=take(rest,lambda m:np.where(top(m),sdf(BN,X(m),Z(m)),900.),5);give('bonnet__paint',bn);give('bonnet__black',rim(bn,26))
cw,rest=take(rest,lambda m:np.where(top(m)&(Z(m)>1180)&(Z(m)<1420)&(X(m)<706),1.*(Y(m)*0-5),900.),0);give('cowl__black',inset(cw,10),rim(cw,10))
GR=shape([(-60,762),(430,762),(476,776),(470,796),(430,800),(-60,802)],8)
frt=lambda m:(Z(m)>1900)
g,rest=take(rest,lambda m:np.where(frt(m),sdf(GR,X(m),Y(m)),900.),0);give('bumperF__gloss',inset(g,16),rim(g,16))
LI=shape([(-60,350)]+crv([(440,350),(548,366),(604,424),(588,486)])+crv([(560,506),(300,526),(-60,532)]),22)
g,rest=take(rest,lambda m:np.where(frt(m),sdf(LI,X(m),Y(m)),900.),0);give('bumperF__black',inset(g,60),rim(g,60));LIg=g
VT=shape(crv([(668,398),(716,386),(746,440),(762,590)])+crv([(740,596),(708,560),(684,480)]),12)          # small air slots at the corners
g,rest=take(rest,lambda m:np.where(frt(m),sdf(VT,X(m),Y(m)),900.),0);give('bumperF__black',inset(g,40),rim(g,40))
bl=lambda m:np.where(Z(m)>1500,(1822+(770-Y(m))*.06)-Z(m),900.)
b,rest=take(rest,bl,4);lip=clip(b,Y(b)-312);b=clip(b,312-Y(b));give('bumperF__paint',b);give('bumperF__black',rim(b,18,lambda x,y:np.minimum(np.minimum(np.abs(sdf(GR,x,y)),np.abs(sdf(LI,x,y))),np.abs(sdf(VT,x,y)))<1.5));give('bumperF__black',lip)
# ---- rear bumper ----
rb=lambda m:np.where(Z(m)<-1500,np.maximum(Z(m)+1688,Y(m)-(712-0*Z(m))),900.)
b,rest=take(rest,rb,5);dk=lambda m:Y(m)-424;df=clip(b,dk(b));b=clip(b,-dk(b))
RF=shape([(560,470),(770,470),(770,498),(560,498)],8);r,b=take(b,lambda m:sdf(RF,X(m),Y(m)),0);give('lampR__signal',inset(r,3))
give('bumperR__paint',b);give('bumperR__black',rim(b,18,lambda x,y:(np.abs(y-424)<1)|(np.abs(sdf(RF,x,y))<1.5)));give('diffuser__black',df)
# ---- what is left: sills, wings, quarters, roof ----
sl,rest=take(rest,lambda m:np.where(np.abs(Z(m))<1200,Y(m)-368,900.),0);give('sills__black',sl)
wg,rest=take(rest,lambda m:np.where((Y(m)<1175)&(Z(m)>0),940-Z(m),900.),0);give('wings__paint',wg);give('wings__black',rim(wg,34))
qt,rest=take(rest,lambda m:np.where(Z(m)<-850,Y(m)-1180,900.),0);give('quarter__paint',qt);give('quarter__black',rim(qt,34));give('roof__paint',rest);give('roof__black',rim(rest,30))
# ---- behind the gaps and inside the arches ----
def grid(us,vs,f,flip=False):
    U,V=np.meshgrid(us,vs,indexing='ij');P=np.stack(f(U,V),-1);a,b=P.shape[:2];i=np.arange(a*b).reshape(a,b);t=np.concatenate([np.c_[i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel()],np.c_[i[:-1,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel()]])
    v=P.reshape(-1,3);n=np.zeros_like(v);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for k in range(3): np.add.at(n,t[:,k],fn)
    n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
    return M(v,n,t)
for zw in(W1,W2):
    give('under__under',grid(np.radians(np.linspace(-16,196,40)),np.linspace(560,880,6),lambda a,x:(x,WY+(AR+8)*np.sin(a),zw+(AR+8)*np.cos(a))))
    give('under__under',grid(np.linspace(0,1,10),np.radians(np.linspace(-16,196,40)),lambda r,a:(0*a+560+6*r,WY+(AR+8)*r*np.sin(a)*.98+8,zw+(AR+8)*r*np.cos(a))))
give('under__under',grid(np.linspace(0,560,8),np.linspace(-1960,2120,30),lambda x,z:(x,246+0*x+30*ss(-1500,-1960,z),z)),grid(np.linspace(560,840,5),np.linspace(-890,1060,20),lambda x,z:(x,246+0*x,z)))
# frames round the doors: the pillars and the sill you see when a door is open
full=clip(base,-(Y(base)-300))
for P,k in((D1,1),(D2,1)):
    r=clip(full,side(full,P)-7);r=clip(r,-(side(r,P)+46));give('frame__black',inset(r,24),rim(inset(r,24),26))
# inner skin of the roof
rf=clip(base,-(Y(base)-1560));give('frame__black',inset(clip(rf,Z(rf)-300),28))
SIDE=('doorF','doorR')
exec(open('extra.py').read())
P={}
for k,L in OUT.items():
    m=join(*L);a,mt=k.split('__')
    if a in SIDE or a=='mirror': P[f'{a}L__{mt}']=m;P[f'{a}R__{mt}']=mirror(m)
    elif a=='wheel': P[k]=m
    else: P[k]=join(m,mirror(m))
print({k:len(m.t) for k,m in P.items()},sum(len(m.t) for m in P.values()),time.time()-t0)
pickle.dump({k:(m.v.astype(np.float32),m.n.astype(np.float32),m.t.astype(np.uint32)) for k,m in P.items()},open('out/skin.pkl','wb'))
