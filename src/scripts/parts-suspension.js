// Suspension and steering: four working corners. The left front wheel rides over a bump, and the front wheels steer.
import * as THREE from 'three';
import {extend} from './stand-kit.js';
export default function({kit,model,pieces}){const {put,box,cyl,bar,aim,spring,loft,group,ring,lathe,pipe,cut,round,V,PI,H}=extend(kit);
  const corners=[];
  for(const e of pieces('steer'))e.hide=true;                     // the steering wheel is drawn here, so that it can turn
  model.wheels.forEach((w,i)=>{const s=i%2?-1:1,f=i>1,z=f?1484:-1316,D=['double-wishbone'],hub=group([s*690,363,z]);
    // hub: a flange with five studs on a sealed bearing
    put('wheel-hub',lathe([[0,-52],[40,-52],[44,-46],[44,2],[50,6],[50,22],[76,26],[76,40],[34,40],[34,58],[0,58]].map(([r,x])=>[r,s*x]),'x',56),'steel',null,null,hub);put('wheel-hub',cyl(56,34,'x',56),'iron',[-s*22,0,0],null,hub);
    for(let k=0;k<5;k++){const a=k/5*2*PI;put('wheel-hub',cyl(7,40,'x',12),'steel',[s*58,55*Math.cos(a),55*Math.sin(a)],null,hub);put('wheel-hub',cyl(11,5,'x',6),'iron',[s*24,55*Math.cos(a),55*Math.sin(a)],null,hub)}
    // wheel carrier: one casting from ball joint to ball joint, with a ring for the bearing, ears for the caliper and an arm for the tie rod
    const cast=(g)=>put('knuckle',g,'cast',null,null,hub);
    cast(loft([[-s*42,-134,0,52,30],[-s*40,-84,0,62,40],[-s*32,0,0,118,46],[-s*38,82,0,58,36],[-s*38,136,0,46,28]],{ref:[1,0,0]}));cast(lathe([[57,-26],[74,-26],[78,-20],[78,14],[72,20],[57,20],[57,-26]].map(([r,x])=>[r,x-s*22]),'x',56));
    for(const q of[-1,1])cast(loft([[-s*34,q*30,f?-50:50,40,26],[-s*30,q*62,f?-96:96,34,20],[-s*26,q*66,f?-122:122,34,16]],{ref:[1,0,0]}));
    cast(loft([[-s*40,-52,f?-30:30,40,26],[-s*42,-68,f?-90:90,30,22],[-s*40,-70,f?-150:150,34,22]]));
    const c={s,f,z,hub,w};
    // the two arms are forged in one piece and swing on rubber bushes
    const arm=(id,at,out,inn,t,m,d)=>{const g=group([s*at[0],at[1],z]),S=new THREE.Shape(),P=a=>a.map(([x,y])=>new THREE.Vector2(s*x,y)),o=[...out,...out.slice(0,-1).reverse().map(([x,y])=>[x,-y])],n=[...inn.map(([x,y])=>[x,-y]),...inn.slice(0,-1).reverse()];
      S.moveTo(s*o[0][0],o[0][1]);S.splineThru(P(o).slice(1));S.lineTo(s*n[0][0],n[0][1]);S.splineThru(P(n).slice(1));S.closePath();put([id,...D],cut(S,t,[],t*.24).rotateX(H),m,null,null,g);
      for(const q of[-1,1]){const zz=q*(out[0][1]+inn[0][1])/2;put([id,...D],pipe(d*.74,d,44,'z'),m,[0,0,zz],null,g);put('bushes',pipe(d*.34,d*.74,50,'z'),'rubber',[0,0,zz],null,g);put('bushes',pipe(9,d*.34,62,'z'),'steel',[0,0,zz],null,g);put('bushes',cyl(8,92,'z',16),'iron',[0,0,zz],null,g);put('bushes',cyl(15,10,'z',6),'iron',[0,0,zz+q*48],null,g)}return g};
    c.low=arm('lower-arm',[330,216],[[0,212],[90,186],[190,112],[272,52],[322,36],[352,0]],[[0,170],[74,142],[142,78],[166,0]],34,'red',34);c.up=arm('upper-arm',[400,500],[[0,156],[80,152],[165,122],[222,52],[256,28],[278,0]],[[0,122],[76,116],[142,84],[180,36],[190,0]],26,'orange',27);
    for(const [g,L,q]of[[c.low,315,1],[c.up,252,-1]]){put('ball-joint',cyl(26,20),'steel',[s*L,-q*20,0],null,g);put('ball-joint',lathe([[27,q*16],[29,q*24],[21,q*31],[24,q*37],[13,q*46]],'y',36),'rubber',[s*L,0,0],null,g);put('ball-joint',cyl(9,34,'y',20),'steel',[s*L,q*52,0],null,g);put('ball-joint',new THREE.SphereGeometry(19,24,16),'steel',[s*L,0,0],null,g)}
    // spring and damper: the tube hangs on the lower arm, the rod on the body
    c.top=V(s*470,f?770:750,z);const DA=['damper',...D],lo=c.d1=group(),hi=c.d2=group();
    put(DA,pipe(11,25,44,'z'),'dark',[0,0,0],null,lo);put('bushes',pipe(7,14,48,'z'),'rubber',[0,0,0],null,lo);put(DA,cyl(8,86,'z',16),'iron',null,null,lo);put(DA,lathe([[0,18],[22,22],[31,34],[31,262],[27,270],[13,272]],'y',44),'blue',null,null,lo);put(DA,lathe([[31,112],[70,116],[80,128],[76,130],[66,121],[31,119]],'y',48),'dark',null,null,lo);
    put(DA,cyl(11,330,'y',24),'steel',[0,165,0],null,hi);put(DA,lathe([[13,18],[25,20],[21,34],[27,46],[21,58],[25,70],[13,78]],'y',32),'yellow',null,null,hi);put('strut-mount',lathe([[14,10],[66,12],[78,20],[74,24],[60,18],[14,16]],'y',48),'dark',null,null,hi);
    c.spring=spring(['coil-spring',...D],62,7.5,5.5,'yellow');
    put('strut-mount',lathe([[12,-6],[60,-6],[84,4],[84,10],[56,12],[44,28],[24,32],[12,32]],'y',56),'iron',[c.top.x,c.top.y,z]);put('strut-mount',lathe([[14,30],[40,30],[36,38],[14,40]],'y',40),'rubber',[c.top.x,c.top.y,z]);put('strut-mount',cyl(17,14,'y',6),'steel',[c.top.x,c.top.y+46,z]);for(let k=0;k<3;k++){const a=k/3*2*PI+.5;put('strut-mount',cyl(5,30,'y',12),'steel',[c.top.x+66*Math.cos(a),c.top.y+20,z+66*Math.sin(a)]);put('strut-mount',cyl(10,8,'y',6),'steel',[c.top.x+66*Math.cos(a),c.top.y+16,z+66*Math.sin(a)])}
    // drop link: a short rod with a ball joint at each end, between the end of the anti-roll bar and the lower arm
    c.link=group();put('drop-link',cyl(6,84,'y',16),'green',[0,46,0],null,c.link);for(const y of[0,92]){put('drop-link',cyl(15,18,'x',24),'dark',[0,y,0],null,c.link);put('drop-link',cyl(6,44,'x',12),'steel',[-s*18,y,0],null,c.link)}
    if(f){c.tie=group();put('tie-rod',cyl(9,1,'y',18),'green',null,null,c.tie).userData.long=1;c.end=group();put('tie-rod',lathe([[0,-19],[17,-15],[20,-4],[20,8],[12,15]],'y',32),'steel',null,null,c.end);put('tie-rod',lathe([[15,13],[18,20],[9,28]],'y',28),'rubber',null,null,c.end);put('tie-rod',cyl(7,24,'y',12),'steel',[0,34,0],null,c.end);c.nut=group();put('tie-rod',cyl(15,16,'y',6),'steel',[0,-84,0],null,c.nut);put('tie-rod',cyl(12,62,'y',18),'steel',[0,-46,0],null,c.nut)}
    corners.push(c)});
  // anti-roll bar: held by two rubber blocks, with a bent end on each side that follows the wheel
  const barMesh={};for(const f of[1,0]){const zz=(f?1484:-1316)+230;put('anti-roll-bar',new THREE.TubeGeometry(kit.curve([[-370,318,zz],[-250,318,zz],[-190,f?292:318,zz],[190,f?292:318,zz],[250,318,zz],[370,318,zz]]),70,12,16),'alu');
    for(const s of[1,-1]){const g=barMesh[f+'_'+s]=group([s*370,318,zz]);put('anti-roll-bar',new THREE.TubeGeometry(kit.curve([[0,0,0],[s*48,0,-6],[s*76,0,-34],[s*98,0,-96],[s*106,0,-128]]),40,12,16),'alu',null,null,g);put('anti-roll-bar',loft([[s*106,0,-122,24,20],[s*107,0,-140,32,10],[s*108,0,-160,30,9]],{ref:[1,0,0]}),'alu',null,null,g);
      put('anti-roll-bar',box(44,40,40,14),'rubber',[s*300,318,zz]);put('anti-roll-bar',new THREE.TorusGeometry(22,3,8,24,PI).scale(1,1,8).rotateY(H),'steel',[s*300,322,zz]);put('anti-roll-bar',box(30,6,88,2),'steel',[s*300,300,zz]);for(const q of[-34,34])put('anti-roll-bar',cyl(7,10,'y',6),'iron',[s*300,307,zz+q])}}
  // steering: the driver sits on the right
  const rack=group([0,300,1310]);put('steering-rack',cyl(17,820,'x'),'steel',null,null,rack);for(let i=0;i<26;i++)put('steering-rack',box(5,7,30,1),'steel',[-300+i*9.6,18,0],null,rack);
  put('steering-rack',new THREE.CylinderGeometry(34,34,560,30,1,true,.6,PI*1.2).rotateZ(H),'alu',[0,300,1310]);for(const s of[1,-1])for(let i=0;i<6;i++)put('steering-rack',ring(30-(i%2)*7,8,'x',28),'rubber',[s*(292+i*18),300,1310]);
  const wheelAt=V(-370,1111,456),u1=V(-370,790,1010),u2=V(-180,345,1310);const sw=group([-370,1111,456]);sw.rotation.x=-.38;const swIn=group([0,0,0],sw);put('steering-wheel',new THREE.TorusGeometry(180,16,18,80).scale(1,1,.9),'dark',null,null,swIn);put('steering-wheel',cut(round(158,124,44),44,[],10),'black',[0,-8,4],null,swIn);put('steering-wheel',cut(round(120,86,30),8,[],3),'dark',[0,-6,-20],null,swIn);
  for(const q of[-1,1]){put('steering-wheel',loft([[q*60,0,2,62,26],[q*110,4,-2,50,20],[q*172,10,0,58,22]],{ref:[0,0,1]}),'dark',null,null,swIn);put('steering-wheel',cut(round(44,34,10),8,[],2),'alu',[q*106,3,-13],null,swIn)}put('steering-wheel',loft([[0,-56,4,60,24],[0,-110,0,34,16],[0,-172,0,46,20]],{ref:[0,0,1]}),'alu',null,null,swIn);
  const cols=[[wheelAt,u1],[u1,u2]].map(([a,b])=>{const m=bar('steering-column',a.toArray(),b.toArray(),15,'steel');return m});put('steering-column',pipe(17,31,250,'z'),'iron',[-370,1035,583],[.525,0,0]);put('steering-column',box(150,14,90,5),'iron',[-370,1072,590],[.525,0,0]);
  for(const [p,r]of[[u1,.75],[V(-203,400,1273),.6]]){const g=group(p.toArray());g.rotation.x=r;put('steering-column',cyl(7,54,'x',12),'steel',null,null,g);put('steering-column',cyl(7,54,'y',12),'steel',null,null,g);for(const q of[-1,1]){put('steering-column',loft([[0,q*22,q*2,22,10],[0,q*24,q*-16,26,10],[0,q*10,-40,30,12]],{ref:[0,1,.01]}),'iron',null,null,g);put('steering-column',loft([[q*22,0,-2,22,10],[q*24,0,16,26,10],[q*10,0,40,30,12]],{ref:[1,0,.01]}),'iron',null,null,g)}put('steering-column',cyl(20,24,'z'),'iron',[0,0,-46],null,g);put('steering-column',cyl(20,24,'z'),'iron',[0,0,46],null,g)}const pin=group([-180,322,1310]);put('steering-rack',new THREE.CylinderGeometry(16,16,60,10),'brass',null,[.9,0,0],pin);
  put('steering-assist',cyl(58,150,'x'),'dark',[60,395,1310]);put('steering-assist',box(110,80,100,12),'alu',[-50,372,1310]);put('steering-assist',cyl(40,20,'x'),'copper',[144,395,1310]);
  const P=V(0,0,0);
  const up=V(0,1,0),dir=V(0,0,0),point=(o,a,b)=>{o.position.copy(a);o.quaternion.setFromUnitVectors(up,dir.subVectors(b,a).normalize())};
  const api={pickSize:.17,
    sections:{overview:{show:['coil-spring','damper','upper-arm','lower-arm','knuckle','wheel-hub','anti-roll-bar','drop-link','steering-rack','tie-rod','steering-wheel','steering-column','steering-assist','strut-mount'],angle:[38,22],control:{label:'Bump size',min:0,max:100,value:50,text:v=>v+' mm'}},
      'springs-and-dampers':{angle:[146,16],control:{label:'Bump size',min:0,max:100,value:60,text:v=>v+' mm'},one:true},
      types:{show:['double-wishbone','knuckle','ball-joint','bushes','strut-mount','wheel-hub'],angle:[146,16],control:{label:'Bump size',min:0,max:100,value:60,text:v=>v+' mm'},one:true},
      steering:{angle:[38,30],control:{label:'Steering',min:-100,max:100,value:0,text:v=>v?`${Math.round(Math.abs(v)*.32)}° ${v<0?'left':'right'}`:'straight ahead',auto:true}}},
    enter(st){const one=/springs|types/.test(st.section||'');for(const m of kit.meshes){if(m.userData.all===undefined)m.userData.all=m.userData.ids;}
      // the close-up shows one front corner only
      kit.meshes.forEach(m=>{m.userData.noFrame=false});if(one){const box=new THREE.Box3();for(const m of kit.meshes){m.updateWorldMatrix(true,false);box.setFromObject(m);const c=box.getCenter(P);const bar=m.userData.ids.includes('anti-roll-bar');if(!(c.x>200&&c.z>1000)||bar)m.userData.noFrame=true;m.userData.ids=(c.x>200&&c.z>1000)||(bar&&c.z>1000)?m.userData.all:[]}}else for(const m of kit.meshes)m.userData.ids=m.userData.all},
    pose(t,st){const steering=st.section==='steering',amp=steering?0:st.value*.75;let steer=0;
      if(steering){if(st.play){steer=Math.sin(t*1.1)*100;st.onAuto?.(Math.round(steer))}else steer=st.value}
      const yaw=-steer/100*32*PI/180,dx=-yaw*150;
      for(const c of corners){const ph=t*3.1-(c.f?0:1.2)+(c.s>0?0:.9),y=363+(amp?amp*(.5*Math.sin(ph)+.3*Math.sin(ph*1.7)):0),{s,z}=c,ya=c.f?yaw:0;
        c.hub.position.y=y;c.hub.rotation.y=ya;c.w.g.position.y=y;c.w.g.rotation.y=ya;
        const ang=(a,b,h)=>s*Math.asin(Math.max(-.6,Math.min(.6,(b-a)/h)));c.low.rotation.z=ang(216,y-140,315);c.up.rotation.z=ang(500,y+140,252);
        const on=(g,x,h,q)=>V(g.position.x+Math.cos(g.rotation.z)*s*x-Math.sin(g.rotation.z)*h,g.position.y+Math.sin(g.rotation.z)*s*x+Math.cos(g.rotation.z)*h,z+q);
        P.copy(on(c.low,226,40,0));point(c.d1,P,c.top);point(c.d2,c.top,P);const L=P.distanceTo(c.top);c.spring.userData.stretch(P.clone().lerp(c.top,128/L),P.clone().lerp(c.top,1-26/L));
        const le=on(c.low,166,30,70),zz=z+230,g=barMesh[(c.f?1:0)+'_'+s],a=Math.asin(Math.max(-.6,Math.min(.6,(le.y+92-318)/160)));g.rotation.x=a;c.link.position.set(le.x,le.y,le.z);point(c.link,le,V(s*478,318+160*Math.sin(a),zz-160*Math.cos(a)));
        if(c.tie){const A=V(s*400+dx,300,1310),B=V(s*(690-40*Math.cos(ya))-150*Math.sin(ya),y-96,z-150*Math.cos(ya)+s*40*Math.sin(ya));for(const m of c.tie.children)aim(m,A,B);c.end.position.copy(B);point(c.nut,B,A);c.nut.rotateX(PI)}}
      rack.position.x=dx;swIn.rotation.z=steering?steer/100*7.8:0;pin.rotation.y=steer*.06;return amp>0&&false}};
  // set every arm and spring in place before the first section asks where they are
  api.pose(0,{value:50});return api}
