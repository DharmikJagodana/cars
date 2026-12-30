// How the pistons, valves and cams move. Lengths in mm, angles in degrees.
// Both engines share one cylinder: bore 73, stroke 58.8, rod 112, as in the Ferrari 250 V12, under a simplified head with two camshafts.
// layout('i4') is the everyday four-cylinder engine, layout('v12') the special one; everything else is the same for both.
export const RAD=Math.PI/180;
export const R=29.4,L=112,BORE=73,DECK=176.5,COMP=34,PITCH=90,TILT=24;
export const SEATU=17.5,SEATV=185,VLEN=105,RB=17,LIFT=8,HALF=65;
export const CAMU=SEATU+(VLEN+RB)*Math.sin(TILT*RAD),CAMV=SEATV+(VLEN+RB)*Math.cos(TILT*RAD);
export const mod=(a,n)=>((a%n)+n)%n;
export function slider(a){const s=R*Math.sin(a*RAD),k=Math.sqrt(L*L-s*s);return{u:s,v:R*Math.cos(a*RAD),pin:R*Math.cos(a*RAD)+k,tilt:Math.asin(s/L)}}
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

// N cylinders, in banks that lean by ALPHA; P crankpins at the angles PINPH; valves of one kind at VZ from the middle of the cylinder;
// LEN and C: length and middle of the block; B: how much further forward the back of the engine is than on the V12
const LAYOUT={v12:{N:12,ORDER:[1,7,5,11,3,9,6,12,2,8,4,10],PINPH:[0,120,240,240,120,0],ALPHA:[-30,30],SIDE:10.5,VZ:[0],LEN:568,B:0},
  i4:{N:4,ORDER:[1,3,4,2],PINPH:[0,180,180,0],ALPHA:[0],SIDE:0,VZ:[-16,16],LEN:388,B:180}};
export function layout(kind){const O=LAYOUT[kind],{N,ORDER,PINPH,ALPHA}=O,P=PINPH.length,bank=c=>c<=P?0:1,pinOf=c=>(c-1)%P,pinZ=i=>225-PITCH*i,
  pinAngle=(th,i)=>ALPHA[0]+th-PINPH[i];                       // clockwise from vertical, seen from the front
  return{...O,kind,P,C:O.B/2,BANKS:ALPHA.map((_,i)=>i),bank,pinOf,pinZ,pinAngle,cylZ:c=>pinZ(pinOf(c))+(bank(c)?-O.SIDE:O.SIDE),
    rel:(th,c)=>pinAngle(th,pinOf(c))-ALPHA[bank(c)],          // pin angle from this cylinder's own axis
    phase:(th,c)=>mod(th-ORDER.indexOf(c)*720/N,720)}}         // 0 = firing TDC
