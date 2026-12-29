// The kinds of engine. One builder makes every piston engine from its banks and crank throws, so each one really moves the way it should.
import * as THREE from 'three';
const D=Math.PI/180,V=(x,y,z)=>new THREE.Vector3(x,y,z),TURN={label:'Turn it',min:0,max:720,value:0,text:v=>v+'°',auto:true};
// banks: angles from upright; list: for every cylinder [bank, place along the crank, crank throw angle]
function pistonEngine(kit,{banks,list,bore=84,stroke=84,pitch=98,rod=142,head=1,covers='red',cover=1,angle=[38,20],wide=1}){
  const {put,box,cyl,ring,lathe,cut,tube,group,see,PI,glow}=kit,R=stroke/2,deck=rod+R+32,places=list.map(c=>c[1]),z0=Math.min(...places)*pitch,z1=Math.max(...places)*pitch,L=z1-z0+pitch,mid=(z0+z1)/2,Z=p=>-(p*pitch-mid);
  const crank=group(),n=list.length,step=720/n,used=new Set();
  // when each cylinder fires: evenly spread wherever the crank allows it
  const fire=list.map(([b,,th])=>{const t=((banks[b]-th)%360+360)%360;let best=0,err=1e9;for(const k of[0,360]){const s=Math.round((t+k)/step)%n,e=Math.abs((t+k)/step-Math.round((t+k)/step))*step+(used.has(s)?500:0);if(e<err-1e-6){err=e;best=t+k}}used.add(Math.round(best/step)%n);return best});
  // crankshaft: main bearings, crank pins, webs with counterweights
  const pins=[];for(const [,p,th]of list)if(!pins.some(q=>Math.abs(q[0]-p)<.01&&Math.abs((q[1]-th)%360)<.01))pins.push([p,th]);pins.sort((a,b)=>a[0]-b[0]);
  const web=cut([[-24,-R-26],[24,-R-26],[46,-R*.6],[34,4],[21,R+14],[-21,R+14],[-34,4],[-46,-R*.6]],13,[],3);
  for(const [p,th]of pins){const a=th*D,g=group([0,0,Z(p)],crank);g.rotation.z=-a;const w=pins.filter(q=>Math.abs(q[0]-p)<.45).length>1?18:30;put('x',cyl(21,w+8,'z'),'steel',[0,R,0],null,g);for(const s of[-1,1])put('x',web,'cast',[0,0,s*(w/2+8)],null,g)}
  put('x',cyl(26,L+70,'z'),'steel',[0,0,0],null,crank);
  const fw=group([0,0,-L/2-44],crank);put('x',lathe([[0,-9],[132,-9],[140,-5],[140,9],[118,9],[112,4],[40,4],[36,12],[0,12]],'z',72),'iron',null,null,fw);put('x',kit.gear(142,8,84,'z',5),'steel',[0,0,-3],null,fw);kit.bolts(6,24,[0,0,-12],6,'z','steel',fw);
  const pu=group([0,0,L/2+44],crank);put('x',lathe([[0,-12],[74,-12],[78,-9],[72,-5],[78,-1],[72,3],[78,7],[74,12],[24,12],[20,6],[0,6]],'z',64),'dark',null,null,pu);kit.bolt([0,0,14],13,'z','steel',pu);
  // cylinders
  const cyls=list.map(([b,p,th],i)=>{const a=banks[b]*D,ax=V(Math.sin(a),Math.cos(a),0),g=group();const pis=group([0,0,0],g);pis.rotation.z=-a;const r=bore/2;
    put('x',lathe([[0,24],[r*.62,24],[r*.7,27],[r-1,27],[r-1,20],[r-4,20],[r-4,17],[r-1,17],[r-1,11],[r-4,11],[r-4,8],[r-1,8],[r-1,-6],[r-3,-34],[r-10,-34],[r-10,6],[0,8]],'y',48),'alu',null,null,pis);for(const y of[18.5,9.5])put('x',ring(r-1.5,1.7,'y',48),'dark',[0,y,0],null,pis);put('x',cyl(11,r*1.55,'z'),'steel',[0,-8,0],null,pis);
    const rd=group([0,0,0],g);put('x',cut([[-9,0],[9,0],[13,rod*.75],[17,rod],[-17,rod],[-13,rod*.75]],13,[],3).rotateZ(PI),'steel',[0,0,0],null,rd);put('x',kit.pipe(11,19,20,'z'),'steel',null,null,rd);put('x',kit.pipe(21,33,18,'z'),'steel',[0,-rod,0],null,rd);
    const bk=group([0,0,Z(p)]);bk.rotation.z=-a;see(put('x',kit.pipe(r,r+5,stroke+58,'y',48),'alu',[0,deck-stroke/2-29+2,0],null,bk));const f=put('x',cyl(r-2,1,'y'),glow(0xff7a1a,.85),null,null,bk);f.userData.noFrame=true;
    put('x',cyl(5,46),'white',[0,deck+34,0],null,bk);put('x',cyl(8,12,'y',6),'steel',[0,deck+16,0],null,bk);put('x',cyl(3,14),'steel',[0,deck+4,0],null,bk);
    return{ax,th,z:Z(p),pis,rd,f,a}});
  // block, heads and covers per bank
  const bl=banks.map(a=>{const g=group();g.rotation.z=-a*D;return g}),share=head===1&&banks.length>1&&Math.abs(banks[0]-banks[1])<20;
  banks.forEach((a,b)=>{const own=list.filter(c=>c[0]===b),za=Z(Math.max(...own.map(c=>c[1])))-pitch/2,zb=Z(Math.min(...own.map(c=>c[1])))+pitch/2,l=zb-za,zc=(za+zb)/2,g=bl[b];see(put('x',box(bore+34,stroke+66,l+8,8),'cast',[0,deck-stroke/2-32,zc],null,g));
    if(cover===b+0||cover===1&&!share||cover===2){see(put('x',box(bore+50,52,l+12,8),'alu',[0,deck+28,zc],null,g));for(const s of[-1,1]){const cam=group([s*30,deck+66,zc],g);put('x',cyl(9,l+4,'z'),'steel',null,null,cam);cam.userData.cam=1;own.forEach(c=>{const i=list.indexOf(c);for(const q of[-16,16]){const lobe=put('x',cyl(15,12,'z',28),'steel',[0,0,Z(c[1])+q-zc],null,cam),fa=(fire[i]+(s<0?-105:105))/2*D;lobe.position.x=Math.sin(fa)*6;lobe.position.y=-Math.cos(fa)*6}});put('x',kit.gear(32,12,30,'z',4),'dark',[0,0,l/2+12],null,cam)}
      const cv=put('x',box(bore+44,30,l+8,12),covers,[0,deck+98,zc],null,g);see(cv,'far');for(const s of[-1,1])for(const e of[-1,1])kit.bolt([s*(bore/2+14),deck+110,zc+e*(l/2-12)],5,'y','steel',g)}});
  // the narrow-angle engines share one wide head
  if(share||head===2){const list2=head===2?[[0,1],[2,3]]:[[0,1]];for(const [i,j]of list2){const g=group(),a=(banks[i]+banks[j])/2;g.rotation.z=-a*D;const w=2*Math.sin(Math.abs(banks[j]-banks[i])/2*D)*deck+bore+34;see(put('x',box(w,56,L+10,8),'alu',[0,deck+28,0],null,g));for(const s of[-1,1]){const c=group([s*w*.22,deck+66,0],g);put('x',cyl(9,L,'z'),'steel',null,null,c);c.userData.cam=1;for(let k=0;k<n/list2.length;k++){const e=k*137*D,m=put('x',cyl(15,12,'z',28),'steel',[Math.sin(e)*6,Math.cos(e)*6,-L/2+30+k*(L-60)/(n/list2.length-1)],null,c)}put('x',kit.gear(32,12,30,'z',4),'dark',[0,0,L/2+10],null,c)}see(put('x',box(w-6,30,L+4,12),covers,[0,deck+98,0],null,g),'far')}}
  const flat=banks.some(a=>Math.abs(a)>80);see(put('x',lathe([[R+58,-L/2-4],[R+58,L/2+4]],'z',48),'cast'));if(!flat)see(put('x',box(R*2+110,86,L-6,18),'dark',[0,-R-84,0]));else see(put('x',box(R*2+120,54,L-6,16),'dark',[0,-R-74,0]));
  const cams=[];kit.root.traverse(o=>o.userData.cam&&cams.push(o));
  return{angle,control:TURN,pose(t,v,st){if(st.play){v=(t*110)%720;st.onAuto?.(Math.round(v))}crank.rotation.z=-v*D;for(const c of cams)c.rotation.z=-v/2*D;
    cyls.forEach((c,i)=>{const w=(v+c.th)*D,px=Math.sin(w)*R,py=Math.cos(w)*R,al=px*c.ax.x+py*c.ax.y,off=px*c.ax.y-py*c.ax.x,s=al+Math.sqrt(rod*rod-off*off),X=c.ax.x*s,Y=c.ax.y*s;c.pis.position.set(X,Y+0,c.z);c.pis.position.addScaledVector(c.ax,8);c.rd.position.set(X,Y,c.z);c.rd.rotation.z=Math.atan2(px-X,-(py-Y));
      let ph=((v-fire[i])%720+720)%720;const on=ph<150;c.f.visible=on;if(on){const h=Math.max(3,deck-(s+35)),q=1-ph/150;c.f.scale.set(1,h,1);c.f.position.y=deck-h/2;c.f.material.opacity=.25+.65*q}});return true}}}
const row=(th)=>th.map((a,i)=>[0,i,a]),vee=(th,splay=0,off=.18)=>th.flatMap((a,i)=>[[0,i-off/2*0,a],[1,i+off,a+splay]]);
const E={
  'inline-3':k=>pistonEngine(k,{banks:[0],list:row([0,240,120])}),
  'inline-4':k=>pistonEngine(k,{banks:[0],list:row([0,180,180,0])}),
  'inline-5':k=>pistonEngine(k,{banks:[0],list:row([0,144,216,288,72])}),
  'inline-6':k=>pistonEngine(k,{banks:[0],list:row([0,240,120,120,240,0]),angle:[46,20]}),
  v6:k=>pistonEngine(k,{banks:[-30,30],list:vee([0,240,120],-60,.34),angle:[24,20]}),
  v8:k=>pistonEngine(k,{banks:[-45,45],list:vee([0,270,90,180]),angle:[24,20]}),
  v10:k=>pistonEngine(k,{banks:[-45,45],list:vee([0,144,216,288,72]),angle:[28,20]}),
  v12:k=>pistonEngine(k,{banks:[-30,30],list:vee([0,240,120,120,240,0]),angle:[32,20]}),
  vr6:k=>pistonEngine(k,{banks:[-7.5,7.5],bore:81,pitch:62,rod:164,cover:0,head:1,list:[[0,0,0],[1,1,240],[0,2,120],[1,3,120],[0,4,240],[1,5,0]],angle:[30,24]}),
  w16:k=>pistonEngine(k,{banks:[-52.5,-37.5,37.5,52.5],bore:86,pitch:66,rod:190,cover:9,head:2,list:[0,1,2,3,4,5,6,7].flatMap(i=>[[i%2?1:0,i,[0,270,90,180,180,90,270,0][i]],[i%2?3:2,i+.24,[0,270,90,180,180,90,270,0][i]]]),angle:[26,22]}),
  boxer:k=>pistonEngine(k,{banks:[-90,90],list:[[0,0,0],[1,.52,180],[0,1.25,180],[1,1.77,0]],bore:92,stroke:80,angle:[26,26]}),
  rotary:k=>{const {put,cyl,group,cut,see,pipe,bolts,PI,glow}=k,e=15,R=104,W=78;
    // the housing curve and a rotor whose three tips always touch it
    const hous=[];for(let i=0;i<160;i++){const a=i/160*2*PI;hous.push([R*Math.cos(a)-e*Math.cos(3*a),R*Math.sin(a)-e*Math.sin(3*a)])}
    const outer=new THREE.Shape();outer.absellipse(0,0,R+12,R+e+28,0,2*PI);const hole=new THREE.Path(hous.map(p=>new THREE.Vector2(...p)));outer.holes.push(hole);const rim=new THREE.ExtrudeGeometry(outer,{depth:W,bevelEnabled:false,curveSegments:64}).translate(0,0,-W/2);
    const pack=[];for(const z of[56,-56]){const g=group([0,0,z]);put('x',rim,'cast',null,null,g);const plate=k.disc(1);const s=new THREE.Shape();s.absellipse(0,0,R+12,R+e+28,0,2*PI);see(put('x',new THREE.ExtrudeGeometry(s,{depth:6,bevelEnabled:false,curveSegments:48}),'alu',[0,0,z>0?W/2:-W/2-10],null,g),'far');
      const rot=group([0,0,0],g),tri=new THREE.Shape(),tip=R-1.5,bul=R*.5+e*1.55;for(let i=0;i<3;i++){const a0=i*120*D,a1=a0+120*D,am=a0+60*D;if(!i)tri.moveTo(tip*Math.cos(a0),tip*Math.sin(a0));const c=bul*2-tip*.5;tri.quadraticCurveTo(c*Math.cos(am),c*Math.sin(am),tip*Math.cos(a1),tip*Math.sin(a1))}const h=new THREE.Path();h.absarc(0,0,36,0,2*PI,true);tri.holes.push(h);
      put('x',new THREE.ExtrudeGeometry(tri,{depth:W-16,bevelEnabled:true,bevelThickness:3,bevelSize:2,bevelOffset:-2,curveSegments:40}).translate(0,0,-W/2+8),'red',null,null,rot);for(let i=0;i<3;i++){const a=i*120*D;put('x',k.box(9,3.5,W-6,1),'steel',[tip*Math.cos(a)-3*Math.cos(a),tip*Math.sin(a)-3*Math.sin(a),0],[0,0,a],rot)}put('x',k.gear(42,8,42,'z',4),'steel',[0,0,W/2-6],null,rot);
      const sp=[];for(const y of[-17,17]){put('x',cyl(7,44,'x'),'white',[-(R-e)-46,y,0],null,g);put('x',cyl(10,14,'x',6),'steel',[-(R-e)-22,y,0],null,g)}const f=put('x',k.ball(1),glow(0xff7a1a,.8),[-(R-e)+2,0,0],null,g);f.userData.noFrame=true;pack.push({rot,f,ph:z>0?0:180})}
    // the narrow waist of the housing holds the plugs, the other side the two ports
    const turn=group();put('x',cyl(18,300,'z'),'steel',null,null,turn);const ecc=pack.map((p,i)=>{const m=put('x',cyl(35,W-4,'z'),'steel',[0,0,i?-56:56],null,turn);return m});put('x',cyl(96,18,'z',64),'iron',[0,0,-150],null,turn);
    for(const [y,c]of[[46,'blue'],[-46,'rubber']])for(const z of[56,-56])put('x',pipe(17,21,60,'x'),c,[R+14,y,z]);for(let i=0;i<12;i++){const a=(i+.5)/12*2*PI;k.bolt([(R+3)*Math.cos(a),(R+e+19)*Math.sin(a),102],5,'z')};
    k.flow('x',[[R+150,46,56],[R+30,46,56],[R-6,40,56]],'air',{gap:26,speed:90,r:6});k.flow('x',[[R-6,-40,56],[R+30,-46,56],[R+150,-46,56]],'exhaust',{gap:26,speed:90,r:6});
    return{angle:[14,12],box:[[-180,-150,-165],[200,150,125]],control:{...TURN,max:1080},pose(t,v,st){if(st.play){v=(t*110)%1080;st.onAuto?.(Math.round(v))}const s=v*D;turn.rotation.z=0;pack.forEach((p,i)=>{const a=s+p.ph*D;p.rot.position.set(-e*Math.cos(a),-e*Math.sin(a),0);p.rot.rotation.z=a/3;ecc[i].position.x=-e*Math.cos(a);ecc[i].position.y=-e*Math.sin(a);const q=(((v+p.ph)%360)+360)%360;p.f.visible=q<110;const c=12+q*.28;p.f.scale.set(Math.min(14,c*.5),c,W*.4);p.f.material.opacity=.85*(1-q/110)});turn.rotation.z=0;return true}}}};
export default E;
