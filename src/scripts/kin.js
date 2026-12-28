// Pure kinematics, shared by the film and by the numeric checks. Lengths in mm, angles in degrees.
// Bottom end: Ferrari 250 (bore 73, stroke 58.8, rod 112). Heads are a simplified DOHC two-valve design.
export const RAD=Math.PI/180;
export const R=29.4,L=112,BORE=73,DECK=176.5,COMP=34,PITCH=90,TILT=24;
export const SEATU=17.5,SEATV=185,VLEN=105,RB=17,LIFT=8,HALF=65;
export const CAMU=SEATU+(VLEN+RB)*Math.sin(TILT*RAD),CAMV=SEATV+(VLEN+RB)*Math.cos(TILT*RAD);
export const ORDER=[1,7,5,11,3,9,6,12,2,8,4,10];
export const PINPH=[0,120,240,240,120,0];
export const ALPHA=[-30,30];
export const bank=c=>c<=6?0:1;
export const pinOf=c=>(c-1)%6;
export const pinZ=i=>225-PITCH*i;
export const cylZ=c=>pinZ(pinOf(c))+(bank(c)?-10.5:10.5);
export const mod=(a,n)=>((a%n)+n)%n;
export const pinAngle=(th,i)=>-30+th-PINPH[i];               // clockwise from vertical, seen from the front
export const rel=(th,c)=>pinAngle(th,pinOf(c))-ALPHA[bank(c)]; // pin angle from this cylinder's own axis
export function slider(a){const s=R*Math.sin(a*RAD),k=Math.sqrt(L*L-s*s);return{u:s,v:R*Math.cos(a*RAD),pin:R*Math.cos(a*RAD)+k,tilt:Math.asin(s/L)}}
export const phase=(th,c)=>mod(th-ORDER.indexOf(c)*60,720);   // 0 = firing TDC
export const EXC=252.5,INC=470;                               // crank angle of peak valve lift
// flat-tappet cam: gentle negative acceleration over the nose, short positive flank
const N=2000,H=new Float64Array(N+1),HP=new Float64Array(N+1);
{const x0=.62,p=x0*Math.PI/(2*(1-x0));let v=0,y=0;const Y=[0];
 for(let i=0;i<N;i++){const x=(i+.5)/N;v+=(x<x0?-1:p*Math.sin(Math.PI*(x-x0)/(1-x0)))/N;y+=v/N;HP[i+1]=v;Y.push(y)}
 for(let i=0;i<=N;i++){H[i]=1-Y[i]/y;HP[i]=-HP[i]/y}}
const samp=(T,x)=>{const f=Math.min(1,Math.abs(x))*N,i=Math.min(N-1,Math.floor(f));return T[i]+(T[i+1]-T[i])*(f-i)};
export const camLift=phi=>LIFT*samp(H,phi/HALF);
export const camSlope=phi=>Math.abs(phi)>=HALF?0:LIFT*samp(HP,phi/HALF)*Math.sign(phi)/(HALF*RAD); // mm per rad
export const camPhi=(psi,ctr)=>mod(psi-ctr+360,720)/2-180;
export const lift=(psi,ctr)=>camLift(camPhi(psi,ctr));
export function camProfile(n=240){const P=[];for(let i=0;i<n;i++){const f=-180+360*i/n,r=RB+camLift(f),q=camSlope(f),a=f*RAD;
  P.push([r*Math.sin(a)+q*Math.cos(a),r*Math.cos(a)-q*Math.sin(a)])}return P}
// gas-pressure torque of one cylinder (arbitrary units): compression, quick burn, expansion
const A=Math.PI*BORE*BORE/4,VC=A*2*R/8;
export function torque1(psi){psi=mod(psi,720);const s=slider(psi),V=x=>VC+A*(R+L-slider(x).pin);
  let p=0;const g=1.3,comp=Math.pow(V(180)/V(psi),g)-1;
  if(psi>=540)p=comp; else if(psi<180){const b=Math.min(1,psi/35),burn=b*b*(3-2*b),ev=psi>125?1-(psi-125)/55:1;p=(Math.pow(V(180)/V(psi),g)*(1+2.6*burn)-1)*ev}
  const a=psi*RAD,lam=R/L;return p*Math.sin(a)*(1+lam*Math.cos(a)/Math.sqrt(1-(lam*Math.sin(a))**2))}
export function accel(a){const d=.5,f=x=>slider(x).pin;return (f(a+d)-2*f(a)+f(a-d))/((d*RAD)**2)/R}
