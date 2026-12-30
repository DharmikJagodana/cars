// Unique cars: nine models that each show one unusual idea. The bodies are invented, so no real car's shape or badge is used.
// Lengths in mm, y up, +z is the front.
import * as THREE from 'three';
import {car} from './stand-chassis.js';
import {bladed} from './stand-engine-parts.js';
const {lerp,smoothstep}=THREE.MathUtils,PI=Math.PI,H=PI/2,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const dial=(label,text=v=>v+'%')=>({label,min:0,max:100,value:0,text,auto:true});
// slow there-and-back movement while the model plays; otherwise the slider decides
const swing=(t,v,st,T=9)=>{if(st.play){const c=t%T/T,k=c<.12?0:c<.42?smoothstep(c,.12,.42):c<.66?1:c<.94?1-smoothstep(c,.66,.94):0;v=Math.round(k*100);st.onAuto?.(v)}return v/100};
const paint=color=>new THREE.MeshPhysicalMaterial({color,metalness:.1,roughness:.4,clearcoat:1,clearcoatRoughness:.04,side:THREE.DoubleSide});
const pane=()=>new THREE.MeshPhysicalMaterial({color:0x1a2226,roughness:.05,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide});
// an arrow of length 1 along +y; stretch it with scale.y
const arrow=(k,parent,r,mat)=>k.put('x',k.lathe([[0,0],[r,0],[r,.62],[r*2.3,.62],[0,1]],'y',28),mat,null,null,parent);
// a skin through cross-sections along z: each is [z, half width, bottom, top, corner 2 to 8, how much the top is drawn in]
const skin=(S,n=60,m=48)=>{const c=[0,1,2,3,4,5].map(j=>new THREE.CatmullRomCurve3(S.map((s,i)=>V(i,s[j],0)),false,'centripetal')),P=[],I=[],k=S.length-1;
  for(let i=0;i<=n;i++){const u=i/n,[z,w,b,t,e,d]=c.map(q=>q.getPoint(u).y),cy=(b+t)/2,h=(t-b)/2;for(let j=0;j<=m;j++){const a=j/m*2*PI,C=Math.cos(a),s=Math.sin(a),x=Math.sign(C)*Math.abs(C)**(2/e),y=Math.sign(s)*Math.abs(s)**(2/e);P.push(x*w*(1-d*Math.max(0,y)),cy+y*h,z);if(i<n&&j<m){const q=i*(m+1)+j;I.push(q,q+m+1,q+1,q+1,q+m+1,q+m+2)}}}
  for(const i of[0,n]){const o=P.length/3,q=i*(m+1);let x=0,y=0;for(let j=0;j<m;j++){x+=P[(q+j)*3]/m;y+=P[(q+j)*3+1]/m}P.push(x,y,P[q*3+2]);for(let j=0;j<m;j++)i?I.push(o,q+j+1,q+j):I.push(o,q+j,q+j+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
// arches over a wheel: a band around it, open below
const arch=(k,parent,mat,x,y,z,R,w)=>k.put('x',k.lathe([[R+16,-w/2],[R+34,-w/2+16],[R+34,w/2-16],[R+16,w/2],[R+10,w/2-6],[R+10,-w/2+6],[R+16,-w/2]],'x',48,PI*1.02,PI*.96),mat,[x,y,z],null,parent);
// small marks on the ground that slide past: dx and dz are how far the car has gone
const ground=(k,mat='dark',step=700,N=4)=>{const g=k.group(),L=[];for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++){const m=k.put('x',new THREE.CylinderGeometry(1,1,2,16),mat,null,null,g);m.userData.noFrame=true;L.push([m,i,j])}
  return{g,set(x,z){const f=v=>((v%step)+step)%step;for(const [m,i,j]of L){const a=i*step-f(x),b=j*step-f(z),r=46*Math.max(0,1-(Math.hypot(a,b)/(step*(N-.6)))**4)+.01;m.position.set(a,1,b);m.scale.set(r,1,r)}}}};

const U={
  'fan-car'(k){const {put,cyl,box,group,lathe,flow}=k,B=group(),white=paint(0xe9e7df),R=320;
    // a low wedge between four wheels, a small dark canopy and two ducts at the back
    put('x',skin([[2020,480,190,230,4,.1],[1700,600,120,310,5,.12],[1000,560,110,430,6,.14],[200,640,110,520,6,.2],[-700,650,110,600,6,.2],[-1500,640,130,690,6,.12],[-1800,630,150,700,6,.1]]),white,null,null,B);
    put('x',skin([[760,90,430,455,2.4,.1],[480,250,440,610,2.4,.3],[60,330,470,820,2.4,.4],[-420,320,480,850,2.4,.4],[-900,220,520,760,2.4,.3],[-1250,80,560,660,2.4,.2]]),pane(),null,null,B);
    put('x',box(260,420,120,50),'dark',[0,520,-420],[-.25,0,0],B);put('x',k.ball(120),'red',[0,690,-300],null,B);put('x',k.ring(120,14,'z',40),'dark',[0,610,110],[-.4,0,0],B);
    for(const s of[-1,1]){put('x',box(30,90,2300,10),'red',[s*640,150,-150],null,B);for(const z of[1300,-1250]){arch(k,B,white,s*790,R,z,R,250);put('x',box(140,60,300,20),white,[s*610,330,z],null,B)}}
    // rubber skirts that slide up and down and stay on the road
    const sk=group();for(const s of[-1,1])put('x',box(16,130,2160,4),'rubber',[s*612,68,-190],null,sk);put('x',box(1230,130,16,4),'rubber',[0,68,890],null,sk);put('x',box(1230,130,16,4),'rubber',[0,68,-1270],null,sk);
    const fans=[-1,1].map(s=>{const d=group([s*305,450,-1810],B);put('x',lathe([[232,-140],[262,-130],[268,120],[232,130],[232,-140]],'z',56),'dark',null,null,d);put('x',cyl(222,8,'z',48),'ink',[0,0,110],null,d);const f=group([0,0,-40],d);put('x',lathe([[0,-70],[34,-62],[62,-20],[66,50],[0,50]],'z',36),'alu',null,null,f);
      for(let i=0;i<11;i++){const b=group(null,f);b.rotation.z=i/11*2*PI;const g=new THREE.BoxGeometry(62,168,7,3,8,1),p=g.attributes.position;for(let q=0;q<p.count;q++){const y=p.getY(q)+84,a=1.05-.5*y/168,x=p.getX(q)*(1+.25*y/168),z=p.getZ(q);p.setXYZ(q,x*Math.cos(a)-z*Math.sin(a),y+56,x*Math.sin(a)+z*Math.cos(a))}g.computeVertexNormals();put('x',g,'orange',null,null,b)}return f});
    const W=[];for(const s of[-1,1])for(const z of[1300,-1250]){const g=group([s*790,R,z]),q=group(null,g);k.wheel(R,240,q,{side:s,n:5});W.push(g)}
    for(const s of[-1,1]){flow('x',[[s*1150,40,300],[s*800,30,200],[s*500,40,-300],[s*330,60,-1000],[s*305,300,-1560],[s*305,450,-1800],[s*305,450,-2100],[s*330,470,-2700],[s*360,520,-3300]],'air',{gap:95,speed:1500,r:20});flow('x',[[s*180,30,1500],[s*200,40,700],[s*260,50,-900],[s*305,380,-1650],[s*305,520,-2000],[s*290,600,-3200]],'air',{gap:120,speed:1500,r:18})}
    const A=[[0,1250],[-420,-1000],[420,-1000],[-420,500],[420,500]].map(([x,z])=>{const g=group([x,z>1000?1000:1180,z]);g.rotation.x=PI;arrow(k,g,26,'red');return g});let a=0,last=0;
    return{angle:[142,22],box:[[-1000,0,-2700],[1000,1300,2050]],control:dial('Fans'),notes:{'Two fans pull air out':[0,730,-1850],'Skirts seal the gap':[640,120,-500],'The air above pushes it down':[-420,1150,500]},
      pose(t,v,st){const f=swing(t,v,st),dt=Math.max(0,Math.min(.1,t-last));last=t;a+=dt*(1+f*26);fans[0].rotation.z=a;fans[1].rotation.z=-a;B.position.y=44*(1-f);for(const g of A)g.scale.y=20+430*f;for(const w of W)w.scale.y=1-.035*f,w.position.y=R*(1-.035*f);return true}}},

  'gas-suspension'(k){const {put,cyl,box,group,lathe,pipe}=k,L=430,B=group(),arm=group([0,330,330],B),hub=group();
    const shell='cast',gas=new THREE.MeshPhysicalMaterial({color:0xa9d3ee,transparent:true,opacity:.42,roughness:.2,depthWrite:false,side:THREE.DoubleSide}),oil=k.mat(0xe07a12,.05,.25);
    // wheel, arm and lever
    const w=group([120,0,0],hub);{const n0=k.meshes.length;k.wheel(310,170,w,{side:1,n:5});for(const m of k.meshes.slice(n0))k.see(m,'near')}put('x',pipe(60,130,22,'x',56),'iron',[14,0,0],null,hub);put('x',cyl(34,110,'x'),'cast',[-20,0,0],null,hub);
    put('x',k.loft([[-60,0,0,80,86],[-62,8,-200,60,74],[-62,0,-L,64,90]],{e:4}),'red',null,null,arm);put('x',pipe(20,48,130,'x'),'dark',[-60,0,0],null,arm);put('x',cyl(18,190,'x'),'steel',[-60,0,0],null,arm);
    // body side, cylinder and sphere
    k.see(put('x',box(20,300,900,30),'cast',[-170,420,60],null,B),'near');put('x',box(60,90,120,14),'cast',[-150,330,330],null,B);const zc=60,cy=group([-62,520,zc],B);
    put('x',lathe([[58,-10],[74,-10],[74,220],[58,220],[58,-10]],'y',48,1.95,PI*1.45),'alu',null,null,cy);put('x',lathe([[22,-26],[74,-26],[74,-10],[22,-10],[22,-26]],'y',48),'alu',null,null,cy);
    const S=group([0,372,0],cy);put('x',lathe([[36,-152],[58,-152],[74,-160],[74,-140],[44,-132],[44,-112]],'y',48),'steel',null,null,S);
    const sph=[];for(let i=0;i<=30;i++){const q=-1.16+i/30*(H+1.16);sph.push([122*Math.cos(q),122*Math.sin(q)])}for(let i=30;i>=0;i--){const q=-1.16+i/30*(H+1.16);sph.push([113*Math.cos(q),113*Math.sin(q)])}put('x',lathe(sph,'y',60,1.95,PI*1.45),shell,null,null,S);put('x',k.ring(118,8,'y',60),'dark',null,null,S);
    const O=put('x',new THREE.BufferGeometry(),oil,null,null,S),G=put('x',new THREE.BufferGeometry(),gas,null,null,S),M=put('x',new THREE.BufferGeometry(),'rubber',null,null,S);
    const col=put('x',cyl(57,1,'y',40),oil,null,null,cy),pis=group(null,cy);put('x',lathe([[0,0],[56,0],[56,-34],[50,-38],[0,-38]],'y',44),'steel',null,null,pis);const rod=k.bar('x',[0,0,0],[0,1,0],17,'steel',B);
    // pipe that brings more oil
    put('x',cyl(16,50,'z'),'brass',[-62,736,zc-66],null,B);k.tube('x',[[-62,736,zc-80],[-90,736,-120],[-120,640,-300],[-150,620,-430]],10,'orange',B);k.flow('x',[[-150,620,-430],[-120,640,-300],[-90,736,-120],[-62,736,zc-80]],'oil',{gap:46,speed:110,r:15,parent:B});
    const road=put('x',box(520,20,1500,4),'dark',[60,-10,-100]),hump=put('x',new THREE.PlaneGeometry(520,520,2,40).rotateX(-H),'black');{const p=hump.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,70*Math.exp(-((p.getZ(i)/105)**2)));hump.geometry.computeVertexNormals()}hump.userData.noFrame=true;
    const dome=(h,up)=>{const P=[];for(let i=0;i<=14;i++){const q=i/14*H;P.push([111*Math.cos(q),h*Math.sin(q)])}const E=[];for(let i=0;i<=16;i++){const q=(up?H:-H)*(1-i/16);E.push([111*Math.cos(q),111*Math.sin(q)])}return[new THREE.LatheGeometry([...E.map(a=>new THREE.Vector2(Math.max(0,a[0]),a[1])),...P.map(a=>new THREE.Vector2(Math.max(0,a[0]),a[1]))],40),P]};
    let old=1e9;return{angle:[62,12],box:[[-330,-20,-620],[330,1130,560]],control:dial('Ride height',v=>v<34?'Low':v<67?'Normal':'High'),notes:{'Gas is the spring':[-62,1010,zc+20],'Oil passes the push on':[-10,640,zc+60],'More oil comes in here':[-150,630,-420]},
      pose(t,v,st){const h=swing(t,v,st,12),c=t%3.2/3.2,z=lerp(900,-900,c),y=70*Math.exp(-((z/150)**2));hump.position.set(60,1,z-100);hump.visible=Math.abs(z)<700;hub.position.set(0,310+y,-100);w.rotation.x=t*3.4;
        const by=-40+130*h+y*.12;B.position.y=by;const s=THREE.MathUtils.clamp((310+y-(330+by))/L,-.9,.9),a=Math.asin(s);arm.rotation.x=a;
        // where the arm pushes: a point a third of the way along it
        const d=270,py=330+d*Math.sin(a),top=py+150;rod.scale.y=1;k.aim(rod,V(-62,py,330-d*Math.cos(a)),V(-62,top,zc));const p=top-520;pis.position.y=p+20;const len=Math.max(4,222-p-18);col.scale.y=len;col.position.y=p+20+len/2;
        const m=lerp(-30,58,y/70);if(Math.abs(m-old)>.4){old=m;const [go,P]=dome(m,false),[gg]=dome(m,true);O.geometry.dispose();G.geometry.dispose();M.geometry.dispose();O.geometry=go;G.geometry=gg;M.geometry=new THREE.LatheGeometry(P.map(a=>new THREE.Vector2(Math.max(0,a[0]),a[1]+3)),40)}return true}}},

  'tank-turn':async k=>{const {W}=await car(k,'saloon',{}),{put,box,group}=k,floor=ground(k,'iron');
    // one motor for every wheel, and an arrow beside each that shows which way it drives
    const w=['fl','fr','rl','rr'].map(n=>{const s=n[1]==='l'?1:-1,z=n[0]==='f'?1498:-1346,g=group([s*470,314,z]);put('x',k.lathe([[0,-90],[118,-90],[126,-80],[126,80],[118,90],[0,90]],'x',44),'orange',null,null,g);const R=[];for(let i=0;i<10;i++){const a=i/10*2*PI;R.push(new THREE.BoxGeometry(150,12,8).translate(0,128,0).rotateX(a))}put('x',k.merge(R),'orange',null,null,g);put('x',k.cyl(20,200,'x'),'steel',[s*170,0,0],null,g);const a=group([s*1130,60,z]);arrow(k,a,34,s>0?'red':'blue');return{n,s,f:z>0,a}});
    put('x',box(1100,130,1500,20),'cast',[0,250,60]);const MODE=['Normal','On the spot','Diagonal'];let yaw=0,x=0,z=0,last=0,roll=[0,0,0,0];
    return{angle:[32,52],box:[[-1500,0,-2300],[1500,1300,2350]],control:{label:'Mode',min:0,max:2,value:1,text:v=>MODE[v],auto:true},notes:{'One motor for each wheel':[470,450,1498]},
      pose(t,v,st){if(st.play){v=[1,2,0][Math.floor(t/7)%3];st.onAuto?.(v)}const dt=Math.max(0,Math.min(.1,t-last));last=t;const spin=v===1,crab=v===2,ang=crab?.42:0,S=900;if(spin)yaw+=dt*.75;else{const d=Math.atan2(Math.sin(-yaw),Math.cos(-yaw));yaw+=d*Math.min(1,dt*4);x+=Math.sin(ang)*S*dt;z+=Math.cos(ang)*S*dt}
        k.root.rotation.y=yaw;floor.g.rotation.y=-yaw;floor.set(x,z);w.forEach((q,i)=>{const dir=spin?(q.s>0?-1:1):1;roll[i]+=dt*dir*(spin?2.4:2.9);W[q.n].sp.rotation.x=roll[i];W[q.n].st.rotation.y+=(ang-W[q.n].st.rotation.y)*Math.min(1,dt*6+(dt?0:1));q.a.rotation.set(dir*H,0,0);if(crab)q.a.rotation.set(H,0,-ang);q.a.position.z=(q.f?1498:-1346)-dir*230;q.a.scale.set(1,480,1)});return true}}},

  'floating-car'(k){const {put,cyl,box,group,lathe}=k,B=group(),cream=paint(0xe8dcbc),R=300;
    // a boat below, an open car above
    put('x',skin([[2120,120,560,640,2.6,0],[1880,520,330,720,2.8,.05],[1300,740,190,790,3.4,.08],[300,770,170,790,4,.06],[-900,770,170,800,4,.06],[-1650,720,240,800,3.6,.08],[-2080,560,420,760,3,.1]]),cream,null,null,B);
    put('x',box(1230,30,1600,60),'dark',[0,800,-330],null,B);put('x',box(1300,34,1700,40),'red',[0,784,-330],null,B);
    for(const s of[-1,1]){put('x',box(500,120,430,60),'red',[s*300,830,60],null,B);put('x',box(500,420,120,50),'red',[s*300,960,-190],[-.18,0,0],B)}put('x',box(1130,110,380,50),'red',[0,830,-720],null,B);put('x',box(1130,330,110,45),'red',[0,930,-960],[-.16,0,0],B);
    {const g=group([0,800,560],B);g.rotation.x=-.5;put('x',box(1180,400,12,5),pane(),[0,200,0],null,g);for(const s of[-1,1])put('x',cyl(13,410),'steel',[s*590,205,0],null,g);put('x',cyl(13,1190,'x'),'steel',[0,405,0],null,g)}
    put('x',box(1180,120,190,50),cream,[0,830,470],null,B);{const g=group([-300,940,330],B);g.rotation.x=-1.05+PI/2;put('x',k.ring(165,12,'z',44),'dark',null,null,g);put('x',box(300,26,14,5),'dark',null,null,g);put('x',cyl(18,160,'z'),'dark',[0,0,80],null,g)}
    put('x',box(1530,34,2600,12),'steel',[0,470,-160],null,B);for(const s of[-1,1]){put('x',lathe([[0,0],[86,0],[98,16],[98,40],[0,60]],'z',40),'steel',[s*420,650,1690],null,B);put('x',k.ball(82),'white',[s*420,650,1712],null,B).scale.z=.4;put('x',cyl(44,30,'z',28),'red',[s*520,650,-2010],null,B)}
    const W=['fl','fr','rl','rr'].map(n=>{const s=n[1]==='l'?1:-1,f=n[0]==='f',z=f?1250:-1200,st=group([s*780,R,z],B),sp=group(null,st);k.wheel(R,170,sp,{side:s,n:5});arch(k,B,cream,s*790,R+20,z,R+10,200);return{st,sp,f}});
    // engine at the back, with a drive to the wheels or to the propellers
    const props=[-1,1].map(s=>{const g=group([s*300,250,-1990],B);k.bar('x',[s*300,330,-1500],[s*300,250,-1960],20,'steel',B);put('x',lathe([[0,-70],[20,-50],[36,-10],[36,40],[0,44]],'z',32),'brass',null,null,g);for(let i=0;i<3;i++){const b=group(null,g);b.rotation.z=i/3*2*PI;const e=new THREE.SphereGeometry(1,20,14).scale(62,92,7);const m=put('x',e,'brass',[0,112,0],null,b);m.rotation.y=.6}put('x',k.pipe(222,234,60,'z',48),'dark',[0,0,20],null,g);return g});
    const water=put('x',box(4300,900,6200,10),new THREE.MeshPhysicalMaterial({color:0x2f86c6,transparent:true,opacity:.36,roughness:.12,depthWrite:false,side:THREE.DoubleSide}));water.userData.noFrame=true;const road=ground(k,'iron',620);let roll=0,pr=0,z=0,last=0;
    return{angle:[140,18],box:[[-1300,-60,-2500],[1300,1350,2300]],control:dial('Water',v=>v<50?'On the road':'Afloat'),notes:{'Propellers push it in water':[300,250,-2060],'The front wheels steer it like rudders':[800,560,1250]},
      pose(t,v,st){const f=swing(t,v,st,12),on=smoothstep(f,.45,.95),dt=Math.max(0,Math.min(.1,t-last));last=t;const lev=lerp(-30,520,f),up=Math.max(0,f-.55)*130;B.position.y=up+on*14*Math.sin(t*1.5);B.rotation.set(on*.014*Math.sin(t*1.2),0,on*.02*Math.sin(t*.9));water.position.y=lev-450;water.visible=f>.02;
        roll+=dt*3*(1-on);pr+=dt*16*on;z+=dt*900*(1-on);road.set(0,z);road.g.visible=f<.3;const a=.38*Math.sin(t*.9)*(.35+.65*on);for(const w of W){w.sp.rotation.x=roll;if(w.f)w.st.rotation.y=a}props[0].rotation.z=pr;props[1].rotation.z=-pr;return true}}},

  'battery-swap':async k=>{await car(k,'saloon',{});const {put,box,cyl,group}=k;
    // the station: two tracks for the wheels, a pit between them and arms that carry the batteries
    for(const s of[-1,1]){put('x',box(330,300,4700,14),'cast',[s*770,-150,0]);put('x',box(16,60,4700,5),'yellow',[s*612,-22,0]);put('x',box(200,40,300,10),'dark',[s*770,18,1960])}put('x',box(5200,30,2300,8),'dark',[0,-560,60]);for(const s of[-1,1])for(const z of[-600,720])put('x',cyl(26,5000,'x',20),'steel',[0,-520,z]);
    const pack=(m,fill)=>{const g=group();put('x',box(1130,120,1560,22),'alu',null,null,g);for(let i=0;i<7;i++)put('x',box(1180,16,30,4),'steel',[0,0,-660+i*220],null,g);const c=[];for(let i=0;i<4;i++)for(let j=0;j<6;j++)c.push(box(230,20,215,8).translate(-390+i*260,64,-600+j*240));put('x',k.merge(c),m,null,null,g);for(const x of[-540,540])for(const z of[-640,0,640])put('x',cyl(20,150,'y',20),'dark',[x,0,z],null,g);put('x',box(120,60,40,8),'orange',[0,0,790],null,g);
      // a lamp row that shows how full it is
      for(let i=0;i<5;i++)put('x',box(80,26,14,4),i<fill?'green':'dark',[-200+i*100,0,785],null,g).visible=true;return g},old=pack('red',1),neu=pack('green',5);
    const lift=group();for(const s of[-1,1])put('x',box(80,24,1500,8),'yellow',[s*330,-80,0],null,lift);const legs=[-1,1].map(s=>put('x',cyl(40,1,'y',28),'steel',[0,0,s*420]));
    return{angle:[34,16],box:[[-2100,-580,-2300],[2100,1300,2350]],notes:{'The empty battery comes out':()=>V(old.position.x-300,old.position.y-60,old.position.z+780),'A full one goes in':()=>V(neu.position.x+300,neu.position.y-60,neu.position.z+780)},
      pose(t){const c=t%13,m=(a,b)=>smoothstep(c,a,b),UP=262,DN=-370;let oy=lerp(UP,DN,m(1.4,3.6)),ox=-1750*m(3.8,5.8),nx=1750*(1-m(4,6)),ny=lerp(DN,UP,m(6.4,8.8));if(c>11.6){const f=m(11.6,12.8);ox=lerp(-1750,-2600,f)}
        old.visible=c<11.6;old.position.set(ox,oy,60);neu.position.set(nx,ny,60);const ly=c<3.8?lerp(DN,UP,m(.2,1.2)*(c<1.4?1:0)+(c>=1.4?1-m(1.4,3.6):0)):c<6.4?DN:c<9.2?ny:lerp(UP,DN,m(9.2,10.6));lift.position.set(0,ly,60);for(const l of legs){const h=Math.max(6,ly-90+545);l.scale.y=h;l.position.y=-545+h/2}return true}}},

  'linked-springs'(k){const {put,cyl,box,group,lathe}=k,R=290,ZF=1050,PV=520,L=ZF-PV,Y=330,D=105,B=group();
    // the body rides level: a floor plate and two cross tubes that carry the arms
    k.see(put('x',box(40,150,2500,24),'cast',[-190,Y+90,0],null,B),'near');put('x',box(330,26,2500,10),'white',[-20,Y+178,0],null,B);for(const s of[-1,1]){put('x',cyl(58,300,'x',44),'cast',[-60,Y,s*PV],null,B);put('x',cyl(24,340,'x',28),'steel',[-40,Y,s*PV],null,B)}
    const arm=[1,-1].map(s=>{const g=group([60,Y,s*PV],B);put('x',k.loft([[0,0,0,74,110],[10,24,s*L*.5,58,86],[30,0,s*L,62,84]],{e:4}),s>0?'red':'blue',null,null,g);put('x',k.pipe(26,60,96,'x',44),s>0?'red':'blue',null,null,g);put('x',box(40,D+34,46,14),s>0?'red':'blue',[0,-D/2-6,0],null,g);put('x',cyl(12,70,'x',20),'steel',[0,-D,0],null,g);return g});
    const W=[1,-1].map(()=>{const g=group();k.wheel(R,125,g,{side:1,n:4});return g});
    // one long tube with a spring at each end; the tube itself can slide
    const T=group(null,B),TY=Y-D;put('x',lathe([[74,-300],[82,-300],[82,300],[74,300],[74,-300]],'z',56,2.4,PI*1.44),'alu',null,null,T);for(const s of[-1,1])put('x',lathe([[20,s*286],[82,s*286],[82,s*304],[20,s*304],[20,s*286]],'z',56,2.4,PI*1.44),'steel',null,null,T);put('x',cyl(74,12,'z',48),'dark',null,null,T);for(const z of[-200,200])put('x',box(50,60,50,8),'cast',[-130,TY,z],null,B);
    const sp=[1,-1].map(s=>k.spring('x',52,8.5,6,s>0?'red':'blue',B)),cup=[1,-1].map(()=>put('x',cyl(66,12,'z',44),'steel',null,null,B)),rod=[1,-1].map(s=>k.bar('x',[60,TY,0],[60,TY,s*400],11,'steel',B));
    const road=put('x',box(520,20,3400,4),'dark',[60,-10,0]),HW=230,hump=put('x',new THREE.PlaneGeometry(520,900,2,60).rotateX(-H),'black');{const p=hump.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,110*Math.exp(-((p.getZ(i)/HW)**2)));hump.geometry.computeVertexNormals()}hump.userData.noFrame=true;const bump=z=>110*Math.exp(-((z/(HW*1.15))**2));
    return{angle:[66,10],box:[[-260,-20,-1750],[260,720,1750]],notes:{'One tube holds both springs':[70,TY+90,0],'A bump here pulls the tube':[90,Y+60,PV+260],'So this wheel is pushed down':[90,Y+60,-PV-260]},
      pose(t){const c=t%5.2/5.2,z=lerp(2100,-2100,c),h=[bump(z-ZF),bump(z+ZF)];hump.position.set(60,1,z);hump.visible=Math.abs(z)<1650;const by=(h[0]+h[1])*.42;B.position.y=by;const lev=[1,-1].map((s,i)=>{const a=Math.asin(THREE.MathUtils.clamp((R+h[i]-(Y+by))/L,-.9,.9));arm[i].rotation.x=-s*a;W[i].position.set(150,R+h[i],s*(PV+L*Math.cos(a)));W[i].rotation.x=t*3.4;return s*PV+D*Math.sin(a)*s});
        const sh=(lev[0]+lev[1])/2;T.position.set(60,TY,sh);[1,-1].forEach((s,i)=>{const cz=lev[i]-s*(PV-125);cup[i].position.set(60,TY,cz);sp[i].userData.stretch(V(60,TY,cz+s*6),V(60,TY,sh+s*284));k.aim(rod[i],V(60,TY,cz),V(60,TY,lev[i]))});return true}}},

  'six-wheels'(k){const {put,cyl,box,group,lathe}=k,B=group(),body=paint(0x2f6f52),RF=205,RR=330;
    put('x',skin([[2150,560,110,170,4,.05],[1960,620,100,330,5,.1],[1500,470,110,450,5,.16],[900,430,110,560,5,.2],[200,520,110,600,6,.2],[-600,560,110,600,6,.2],[-1200,400,130,560,5,.2],[-1700,240,190,470,4,.15]]),body,null,null,B);
    // cockpit, seat, engine cover and wings
    put('x',skin([[520,60,560,585,2.4,.1],[300,230,560,680,2.6,.3],[90,290,560,700,2.6,.3]]),pane(),null,null,B);put('x',box(470,60,620,28),'ink',[0,600,-160],null,B);put('x',k.ball(118),'white',[0,760,-230],null,B);put('x',box(190,62,60,26),'ink',[0,772,-142],null,B);put('x',box(400,190,150,70),'red',[0,610,-270],null,B);put('x',box(330,300,110,50),'dark',[0,680,-430],[-.3,0,0],B);{const g=group([0,680,110],B);g.rotation.x=-.45;put('x',k.ring(118,13,'z',40),'dark',null,null,g);put('x',box(220,24,12,5),'dark',null,null,g)}
    put('x',skin([[-470,190,560,820,3,.3],[-700,230,540,870,3,.3],[-1100,150,520,740,3,.3],[-1500,70,440,560,3,.2]]),body,null,null,B);for(const s of[-1,1]){put('x',box(420,250,560,60),body,[s*560,320,-560],null,B);put('x',box(330,190,20,20),'ink',[s*560,325,-276],null,B);put('x',k.pipe(34,42,520,'z',32),'steel',[s*210,420,-1700],null,B)}
    const wing=(w,c,m,p,r)=>{const g=new THREE.Shape();g.moveTo(-c/2,0);g.quadraticCurveTo(-c*.42,c*.13,-c*.1,c*.1);g.quadraticCurveTo(c*.3,c*.05,c/2,0);g.quadraticCurveTo(0,c*.0,-c/2,0);put('x',new THREE.ExtrudeGeometry(g,{depth:w,bevelEnabled:false,curveSegments:20}).translate(0,0,-w/2).rotateY(H),m,p,r,B)};
    wing(1180,380,'yellow',[0,930,-1850],[-.22,0,0]);for(const s of[-1,1])put('x',box(14,260,470,6),body,[s*595,900,-1850],null,B);put('x',box(40,420,150,14),'dark',[0,700,-1790],null,B);put('x',box(1500,26,330,10),'yellow',[0,150,2090],[-.05,0,0],B);for(const s of[-1,1])put('x',box(14,130,380,6),body,[s*752,180,2080],null,B);
    const F=[];for(const z of[1560,1080])for(const s of[-1,1]){const st=group([s*690,RF,z],B),sp=group(null,st);k.wheel(RF,210,sp,{side:s,n:6,r:RF*.62,mat:'gold'});for(const [y,q]of[[60,40],[-50,-40]])k.bar('x',[s*380,RF+y+20,z+q],[s*600,RF+y,z],12,'steel',B);const tie=k.bar('x',[s*380,RF,z-70],[s*600,RF,z-70],9,'orange',B);F.push({st,sp,s,z,tie})}
    const Q=[-1,1].map(s=>{const g=group([s*730,RR,-1330],B);k.wheel(RR,400,g,{side:s,n:6,r:RR*.55,mat:'gold'});k.bar('x',[s*200,RR,-1330],[s*560,RR,-1330],24,'steel',B);return g});const road=ground(k,'iron',640);let z=0,last=0,a1=0,a2=0;
    return{angle:[38,24],box:[[-960,0,-2100],[960,1080,2280]],control:dial('Steering',v=>v<45?'Right':v>55?'Left':'Straight'),notes:{'Four small wheels steer':[690,440,1330],'Two big wheels drive':[-730,680,-1330]},
      pose(t,v,st){let a;if(st.play){a=Math.sin(t*1.1);st.onAuto?.(Math.round(50+50*a))}else a=v/50-1;const dt=Math.max(0,Math.min(.1,t-last));last=t;z+=dt*1100;a1+=dt*1100/RF;a2+=dt*1100/RR;road.set(0,z);for(const f of F){const q=a*.34*(f.z>1300?1:.78);f.st.rotation.y=q;f.sp.rotation.x=a1;const p=V(f.s*600,RF,f.z-70);k.aim(f.tie,V(f.s*380+q*70,RF,f.z-90),V(f.s*640-70*Math.sin(q),RF,f.z-70*Math.cos(q)))}for(const g of Q)g.rotation.x=a2;B.rotation.z=a*.012;return true}}},

  'variable-compression'(k){const {put,cyl,box,group,lathe,cut,pipe,see}=k,R=44,a=46,b=80,d=PI-.25,C=[88,-92],e=14,Lc=95,Lu=120,xp=-34,r=54,TOP=210.5;
    // crankshaft with its pin and counterweights
    const cr=group();for(const s of[-1])put('x',cut([[-26,-74],[26,-74],[52,-46],[36,6],[22,R+20],[-22,R+20],[-36,6],[-52,-46]],14,[],3),'cast',[0,0,s*34],null,cr);put('x',cyl(20,58,'z',36),'steel',[0,R,0],null,cr);put('x',cyl(26,60,'z',36),'steel',[0,0,-70],null,cr);
    // the extra link between crankshaft and piston, and the two rods that hold it
    const A0=[a*Math.cos(d),a*Math.sin(d)],lk=group();put('x',cut([[A0[0]-17,A0[1]-10],[A0[0]-6,A0[1]-20],[0,-36],[b-4,-18],[b+17,-4],[b+15,12],[b-2,18],[0,38],[A0[0]-6,A0[1]+20],[A0[0]-19,A0[1]+8]],24,[[0,0,21],[b,0,9],[A0[0],A0[1],9]],3),'red',null,null,lk);
    const rod=(L,m,r1,r2)=>{const g=group(),q=cut([[-r2*.55,0],[r2*.55,0],[r1*.55,L],[-r1*.55,L]],14,[],3);put('x',q,m,null,null,g);for(const [y,s]of[[0,r2],[L,r1]])put('x',pipe(s*.55,s,20,'z',36),m,[0,y,0],null,g);return g};const up=rod(Lu,'orange',18,18),ct=rod(Lc,'blue',17,24);
    const pins=[0,1,2].map(()=>put('x',cyl(9,44,'z',28),'steel'));
    // the control shaft: a round shaft whose lobe sits off centre, turned by a motor
    const sh=group([...C,0]);put('x',cyl(17,150,'z',36),'green',null,null,sh);put('x',cyl(24,20,'z',40),'green',[e,0,0],null,sh);{const m=group([...C,-110]);put('x',cyl(40,80,'z',44),'dark',null,null,m);put('x',box(96,96,16,8),'dark',[0,0,40],null,m)}
    // piston, cylinder and head
    const ps=group([xp,0,0]);put('x',lathe([[0,14],[r-2,14],[r-2,8],[r-5,8],[r-5,5],[r-2,5],[r-2,-1],[r-5,-1],[r-5,-4],[r-2,-4],[r-2,-30],[r-12,-32],[r-12,2],[0,2]],'y',56),'alu',null,null,ps);put('x',cyl(8,r*1.5,'z'),'steel',[0,-10,0],null,ps);
    see(put('x',lathe([[r,40],[r+9,40],[r+9,TOP+15],[r,TOP+15],[r,40]],'y',56),'cast',[xp,0,0]));see(put('x',box(170,60,150,8),'alu',[xp,TOP+46,0]));for(const s of[-1,1]){const g=group([xp+s*25,TOP+15,0]);put('x',lathe([[0,0],[19,0],[19,3],[5,12],[3.5,20],[3.5,80],[0,80]],'y',32),s<0?'blue':'copper',null,null,g)}put('x',cyl(5,60),'white',[xp,TOP+52,0]);
    const gap=put('x',cyl(r-2,1,'y',48),k.glow(0xff7a1a,.8)),mark=put('x',pipe(r+10,r+13,1.6,'y',56),k.glow(0xc4161c));
    const solve=(t,ph)=>{const P=[R*Math.sin(t),R*Math.cos(t)],E=[C[0]+e*Math.cos(ph),C[1]+e*Math.sin(ph)],dx=E[0]-P[0],dy=E[1]-P[1],D=Math.hypot(dx,dy),x=(D*D+b*b-Lc*Lc)/(2*D),h=Math.sqrt(Math.max(0,b*b-x*x)),B=[P[0]+dx/D*x-dy/D*h,P[1]+dy/D*x+dx/D*h],g=Math.atan2(B[1]-P[1],B[0]-P[0]),A=[P[0]+a*Math.cos(g+d),P[1]+a*Math.sin(g+d)],q=xp-A[0],y=A[1]+Math.sqrt(Lu*Lu-q*q);return{P,E,B,A,g,q,y}};
    const top=ph=>{let m=-1e9;for(let i=0;i<180;i++)m=Math.max(m,solve(i/90*PI,ph).y);return m},T=[];for(let i=0;i<=20;i++)T.push(top(lerp(95,205,i/20)*PI/180));const ratio=v=>{const c=TOP-T[Math.round(v/5)];return 1+137.5/c};
    return{angle:[16,10],box:[[-160,-190,-130],[190,300,100]],control:{label:'Compression',min:0,max:100,value:100,text:v=>Math.round(ratio(v))+' to 1',auto:true},notes:{'The piston stops higher or lower':[xp-r-8,TOP-8,40],'Extra link':[40,4,24],'This shaft turns to tilt the link':[C[0]+18,C[1]-6,60]},
      pose(t,v,st){const f=swing(t,v,st,11),ph=lerp(95,205,f)*PI/180,w=t*2.6,s=solve(w,ph);cr.rotation.z=-w;lk.position.set(...s.P,0);lk.rotation.z=s.g;up.position.set(...s.A,0);up.rotation.z=-Math.atan2(s.q,s.y-s.A[1]);ct.position.set(...s.E,0);ct.rotation.z=-Math.atan2(s.B[0]-s.E[0],s.B[1]-s.E[1]);sh.rotation.z=ph;pins[0].position.set(...s.A,0);pins[1].position.set(...s.B,0);pins[2].position.set(xp,s.y,0);ps.position.y=s.y+10;ps.position.x=xp;
        const g=TOP+15-(s.y+24);gap.scale.y=Math.max(1,g);gap.position.set(xp,s.y+24+g/2,0);gap.visible=g<46;gap.material.opacity=.85*Math.max(0,1-g/46);mark.position.set(xp,T[Math.round(f*20)]+24,0);return true}}},

  'turbine-car'(k){const {put,cyl,box,group,lathe,see,gear,flow}=k,HP=group(),LP=group();
    // front (+z): air comes in; back: hot gas leaves. The first turbine and the compressor share one shaft, the second turbine has its own.
    const im=group([0,0,250],HP);bladed(k,{R:128,h:96,n:13,mat:'blue',parent:im}).rotation.x=H;put('x',lathe([[0,0],[24,0],[20,26],[0,40]],'z',32),'steel',[0,0,346],null,HP);put('x',cyl(20,430,'z'),'steel',[0,0,60],null,HP);
    const disc=(g,z,R0,R1,n,m,tw)=>{put('x',lathe([[20,-20],[R0,-13],[R0,13],[20,20]],'z',56),'steel',[0,0,z],null,g);const L=[];for(let i=0;i<n;i++){const q=new THREE.BoxGeometry(5,R1-R0,36,1,6,4),p=q.attributes.position;for(let j=0;j<p.count;j++){const zz=p.getZ(j);p.setX(j,p.getX(j)+tw*13*(1-(zz/18)**2)+tw*zz*.35)}q.translate(0,(R0+R1)/2,0).rotateZ(i/n*2*PI);L.push(q)}const o=k.merge(L);o.computeVertexNormals();put('x',o,m,[0,0,z],null,g)};
    disc(HP,-110,86,136,32,'red',1);disc(LP,-210,86,146,32,'orange',-1);put('x',cyl(22,220,'z'),'orange',[0,0,-320],null,LP);put('x',gear(34,34,18,'z',6),'orange',[0,0,-400],null,LP);const out=group([0,-150,-400]);put('x',gear(113,30,58,'z',6),'alu',null,null,out);put('x',cyl(24,210,'z'),'steel',[0,0,-90],null,out);put('x',cyl(54,16,'z',40),'steel',[0,0,-196],null,out);
    // fixed vanes that aim the gas at each wheel
    for(const [z,s]of[[-62,-1],[-160,1]]){const L=[];for(let i=0;i<24;i++)L.push(new THREE.BoxGeometry(4,50,34).rotateY(s*.6).translate(0,112,0).rotateZ(i/24*2*PI));put('x',k.merge(L),'cast',[0,0,z])}
    // the burner: a can with holes, a spray nozzle and a flame that never goes out
    const bz=70,by=250,bn=group([0,by,bz]);put('x',lathe([[66,-130],[70,-130],[74,60],[50,104],[20,112],[20,106],[46,98],[70,58],[66,-130]],'z',52,PI*1.06,PI*1.3),'copper',null,null,bn);const hole=[];for(let i=0;i<12;i++)for(const z of[-90,-40,10]){const a=(i+(z===-40?.5:0))/12*2*PI;const q=(Math.atan2(-Math.sin(a),-Math.cos(a))+4*PI)%(2*PI);if(q>PI*1.1||q<PI*.3)hole.push(cyl(8,3,'y',18).translate(0,74,0).rotateZ(a).translate(0,0,z))}put('x',k.merge(hole),'ink',null,null,bn);put('x',lathe([[0,60],[7,60],[14,84],[14,130],[0,130]],'z',28),'steel',null,null,bn);k.tube('x',[[0,by,bz+128],[0,by+20,bz+170],[-40,by+90,bz+180],[-60,by+150,bz+160]],8,'yellow');
    const fl=[[54,150,.5,0xff8a1e],[34,110,.8,0xffd34a]].map(([r,l,o,c])=>put('x',lathe([[0,56],[r*.5,40],[r,0],[r*.8,-l*.5],[r*.3,-l*.9],[0,-l]],'z',36),k.glow(c,o),null,null,bn));
    // cut-open cases
    const a0=PI*1.06,a1=PI*1.18;put('x',lathe([[70,370],[92,350],[86,300],[104,262],[150,244],[196,240],[196,200],[160,196],[164,204],[186,208],[186,232],[150,236],[98,254],[78,300],[82,346],[62,366]],'z',64,a0,a1),'alu');put('x',lathe([[142,40],[152,40],[154,-250],[176,-330],[168,-332],[146,-252],[142,40]],'z',64,a0,a1),'cast');put('x',lathe([[60,-330],[176,-330],[176,-344],[60,-344]],'z',64,a0,a1),'cast');
    k.tube('x',[[120,140,220],[110,220,240],[70,262,220]],34,'alu');k.tube('x',[[0,by,-70],[0,by-10,-110],[-20,170,-90],[-60,128,-40]],38,'copper');k.tube('x',[[-150,-40,-290],[-230,-60,-330],[-300,-70,-420],[-310,-70,-560]],46,'copper');put('x',box(250,34,90,10),'dark',[0,-290,-400]);for(const s of[-1,1])put('x',box(26,150,40,8),'dark',[s*128,-220,-400]);put('x',box(120,18,520,8),'dark',[0,-205,-30]);for(const z of[180,-180])put('x',box(80,90,30,8),'dark',[0,-165,z]);
    flow('x',[[60,60,700],[50,60,480],[45,50,360],[90,80,270],[150,120,226],[110,220,240],[60,258,200],[30,by,110]],'air',{gap:44,speed:520,r:13});flow('x',[[-50,-50,700],[-45,-50,480],[-40,-50,350],[-110,-80,240],[-150,80,226],[-60,230,215],[-20,by,120]],'air',{gap:44,speed:520,r:12});
    flow('x',[[0,by,40],[0,by,-70],[-20,170,-90],[-60,128,-40],[-80,80,-80],[-84,76,-150],[-90,72,-230],[-150,-40,-290],[-230,-60,-330],[-300,-70,-420],[-310,-70,-820]],'hot',{gap:42,speed:560,r:14});
    return{angle:[118,16],box:[[-340,-320,-560],[230,420,520]],notes:{'Compressor squeezes air':[0,120,330],'Fuel burns all the time':[0,by+78,60],'Turbine 1 runs the compressor':[0,140,-110],'Turbine 2 drives the wheels':[0,-142,-210]},pose(t){HP.rotation.z=t*9;LP.rotation.z=-t*5;out.rotation.z=t*5*34/113;const f=1+.05*Math.sin(t*23)+.04*Math.sin(t*37);fl[0].scale.set(f,f,1/f);fl[1].scale.set(1/f,1/f,f);return true}}}
};
export default U;
