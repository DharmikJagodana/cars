# wheels of our own: turned rims with spokes, all without a maker's pattern
def wheel(R,W_,rr,k,n,o):
    """outer face to +x; R tyre radius, W_ half width, rr rim radius"""
    w=W_;tp=[(-w*.76,rr+4),(-w*.88,rr+12),(-w*.98,rr+(R-rr)*.36),(-w,rr+(R-rr)*.6),(-w*.95,R-14),(-w*.86,R-4),(-w*.77,R-1)]
    for q in(-.48,-.16,.16,.48): tp+=[(q*w-5,R),(q*w-4,R-7),(q*w+4,R-7),(q*w+5,R)]
    tp+=[(-a,b) for a,b in tp[:7][::-1]]
    big=o.get('mud');nb=o.get('blocks',60)
    t2=[tp[0]]
    for a,b in zip(tp[:-1],tp[1:]):
        m_=max(1,int(np.hypot(b[0]-a[0],b[1]-a[1])/9));t2+=[(a[0]+(b[0]-a[0])*i/m_,a[1]+(b[1]-a[1])*i/m_) for i in range(1,m_+1)]
    mod=(lambda A,x,r:-(11 if big else 4)*((A*nb/(2*np.pi)+(x>0)*.5+.02*np.abs(x)/6)%1<(.3 if big else .17))*(np.abs(x)>(w*.2 if big else w*.55))*(np.abs(x)<w*.96)*(r>R-18))
    out={'tire':turn(t2,nb*6,mod)}
    if o.get('ww'): out['tire_white']=turn([(w*.985+1.5,rr+(R-rr)*.3),(w+1.5,rr+(R-rr)*.55)],96)
    L=[];C=[]
    f0=w*(.86 if k=='aero' else .62);lip=[(-w*.9,rr+4),(-w*.93,rr+10),(-w*.93,rr),(-w*.82,rr-8),(-w*.68,rr-16),(w*.34,rr-26),(w*.55,rr-20),(w*.76,rr-12),(w*.88,rr-3),(w*.94,rr),(w*.96,rr+5),(w*.93,rr+10),(w*.87,rr+8)];L.append(turn(lip,110))
    def holes(d,x,m=5,q=45,h=9):
        for i in range(m):
            a=i*2*np.pi/m+np.pi/m;d=smax(d,-smax(np.hypot(y_-q*np.cos(a),z_-q*np.sin(a))-h,(f0-8)-x,2),2)
        return d
    def spokes(p):
        global y_,z_
        x,y,z=p;y_,z_=y,z;r=np.hypot(y,z);per=2*np.pi/n;a=(np.arctan2(z,y)+per/2)%per-per/2;q=r*np.cos(a);t=r*np.sin(a);face=f0-8+w*.24*(r/rr)**2.2
        if k=='five': sp=smax(smax(np.abs(t)-(38-.07*q),np.abs(x-face+15)-15,8),-smax(np.abs(t)-(9-.0*q),30-(x-face+30),4)-0*q,4);sp=smax(sp,r-rr+6,4)
        elif k=='twin': off=6+.13*q;sp=smax(smax(np.abs(np.abs(t)-off)-(13-.018*q),np.abs(x-face+15)-15,8),r-rr+6,4)
        elif k=='multi': sp=smax(smax(np.abs(t)-(12-.012*q),np.abs(x-face+13)-13,6),r-rr+6,4)
        elif k=='turbine': t2_=r*np.sin((np.arctan2(z,y)-r*.0016+per/2)%per-per/2);sp=smax(smax(np.abs(t2_)-(9+.05*r),np.abs(x-face+13)-13,6),r-rr+6,4)
        elif k=='aero': face=f0+2;sp=smax(np.abs(x-face+10+10*(r/rr)**2)-9,r-rr+7,5);sp=smax(sp,-smax(np.abs(t)-(4+.055*q),np.maximum(rr*.68-r,r-rr*.86),8),5)
        elif k=='steel':
            pr=f0-30+22*np.exp(-((r-rr*.62)/26)**2)-14*ss(rr*.75,rr*.95,r);sp=smax(np.abs(x-pr)-4,r-rr+10,2);sp=smax(sp,-np.sqrt((q-rr*.72)**2+(t*.72)**2)+rr*.085,3)
        else: sp=smax(np.abs(x-f0+16)-9,r-rr+7,5)
        hb=smax(r-(62 if k!='steel' else 40),np.abs(x-(f0-22))-18,10);d=smin(sp,hb,10);return holes(d,x)
    L.append(mk(spokes,(w*.05,-rr,-rr),(w*1.02,rr,rr),4.5 if k!='steel' else 3.6));cr=26 if k!='steel' else 30
    if o.get('hub'): out['tire_chrome']=turn([(f0-24,rr*.6),(f0-6,rr*.58),(f0+4,rr*.5),(f0+10,rr*.38),(f0+13,rr*.2),(f0+14,.1)],64)
    else: L.append(turn([(f0-24,cr),(f0+0,cr),(f0+5,cr-5),(f0+6,.1)],40))
    L.append(turn([(f0-34,rr*.62),(f0-34,40)],50)) if 0 else None
    out['tire_rim']=join(*L);out['tire_disc']=join(turn([(-10,48),(-10,rr*.72),(6,rr*.72),(6,48)],60))
    return out
