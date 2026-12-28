// Suspension and steering: four working corners. The left front wheel rides over a bump, and the front wheels steer.
import * as THREE from 'three';
export default function({kit,model,pieces}){const {put,box,cyl,tube,bar,aim,spring,group,both,ring,V,PI,H}=kit;
  const corners=[];
  for(const e of pieces('cabin'))if(e.mat==='metal')e.ids=[];
  model.wheels.forEach((w,i)=>{const s=i%2?-1:1,f=i>1,z=f?1484:-1316,D=['double-wishbone'],hub=group([s*860,384,z]);
    put('wheel-hub',cyl(78,26,'x'),'steel',[s*44,0,0],null,hub);put('wheel-hub',cyl(46,76,'x'),'iron',[0,0,0],null,hub);for(let k=0;k<5;k++){const a=k/5*2*PI;put('wheel-hub',cyl(8,36,'x',12),'steel',[s*66,50*Math.cos(a),50*Math.sin(a)],null,hub)}
    put('knuckle',box(46,250,70,14),'iron',[-s*30,4,0],null,hub);put('knuckle',box(40,60,150,12),'iron',[-s*30,-20,f?50:-50],null,hub);
    const c={s,f,z,hub,w,low:[],up:[]};
    for(const q of[-1,1]){c.low.push([put(['lower-arm',...D],new THREE.CylinderGeometry(22,22,1,18),'red'),V(s*420,235,z+q*190)]);c.up.push([put(['upper-arm',...D],new THREE.CylinderGeometry(17,17,1,18),'orange'),V(s*500,520,z+q*140)])
      put(['bushes'],cyl(32,60,'z'),'rubber',[s*420,235,z+q*190]);put(['bushes'],cyl(26,48,'z'),'rubber',[s*500,520,z+q*140])}
    c.bj=[-1,1].map(q=>put('ball-joint',new THREE.SphereGeometry(27,24,16),'steel'));
    c.spring=spring(['coil-spring',...D],58,11,6,'yellow');c.d1=put(['damper',...D],new THREE.CylinderGeometry(34,34,1,26),'blue');c.d2=put(['damper',...D],new THREE.CylinderGeometry(12,12,1,18),'steel');
    c.top=V(s*560,f?740:760,z);put('strut-mount',cyl(80,24),'dark',[c.top.x,c.top.y+16,z]);put('strut-mount',cyl(40,36),'steel',[c.top.x,c.top.y+30,z]);
    c.link=put('drop-link',new THREE.CylinderGeometry(9,9,1,14),'green');c.barEnd=V(s*560,330,z+(f?-260:260));
    if(f)c.tie=put('tie-rod',new THREE.CylinderGeometry(13,13,1,16),'green');corners.push(c)});
  const barMesh={};for(const f of[1,0]){const z=f?1484:-1316,zz=z+(f?-260:260);const g=group([0,330,zz]);put('anti-roll-bar',new THREE.TubeGeometry(kit.curve([[-460,0,0],[-300,0,f?-40:40],[300,0,f?-40:40],[460,0,0]]),60,16,14),'alu',null,null,g);for(const s of[1,-1])barMesh[f+'_'+s]=put('anti-roll-bar',new THREE.CylinderGeometry(15,15,1,16),'alu');for(const s of[1,-1])put('anti-roll-bar',box(50,52,40,10),'rubber',[s*270,330,zz+(f?-36:36)])}
  // steering: the driver of this car sits in the middle
  const rack=group([0,300,1310]);put('steering-rack',cyl(17,1020,'x'),'steel',null,null,rack);for(let i=0;i<26;i++)put('steering-rack',box(5,7,30,1),'steel',[-120+i*9.6,18,0],null,rack);
  put('steering-rack',new THREE.CylinderGeometry(34,34,560,30,1,true,.6,PI*1.2).rotateZ(H),'alu',[0,300,1310]);for(const s of[1,-1])for(let i=0;i<6;i++)put('steering-rack',ring(30-(i%2)*7,8,'x',28),'rubber',[s*(330+i*20),300,1310]);
  const wheelAt=V(0,652,905),u1=V(0,560,1130),u2=V(0,345,1310);const sw=group([0,652,905]);sw.rotation.x=-.38;const swIn=group([0,0,0],sw);put('steering-wheel',ring(172,17,'z',60),'dark',null,null,swIn);put('steering-wheel',cyl(52,40,'z'),'dark',null,null,swIn);for(const a of[0,PI,-H])put('steering-wheel',box(130,34,14,6),'alu',[100*Math.cos(a),100*Math.sin(a),4],[0,0,a],swIn);put('steering-wheel',box(26,22,20,5),'red',[0,172,0],null,swIn);
  const cols=[[wheelAt,u1],[u1,u2]].map(([a,b])=>{const m=bar('steering-column',a.toArray(),b.toArray(),15,'steel');return m});for(const p of[u1,V(0,400,1264)])put('steering-column',box(46,46,46,8),'iron',p.toArray(),[.6,0,0]);const pin=group([0,322,1310]);put('steering-rack',new THREE.CylinderGeometry(16,16,60,10),'brass',null,[.9,0,0],pin);
  put('steering-assist',cyl(58,150,'x'),'dark',[-330,395,1310]);put('steering-assist',box(110,80,100,12),'alu',[-210,372,1310]);put('steering-assist',cyl(40,20,'x'),'copper',[-414,395,1310]);
  put('alignment',box(4,4,900,1),'red',[984,30,1484]).userData.steer=1;put('alignment',box(4,4,900,1),'red',[-984,30,1484]).userData.steer=1;const al=kit.meshes.filter(m=>m.userData.steer);for(const x of[984,-984])put('alignment',box(3,3,900,1),'white',[x*1.0,28,1484]);
  const lerp=(a,b,t)=>a+(b-a)*t,P=V(0,0,0),Q=V(0,0,0),R2=V(0,0,0);
  const front=[[250,60,1130],[1130,860,1840]];
  return{pickSize:.17,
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
      for(const c of corners){const ph=t*3.1-(c.f?0:1.2)+(c.s>0?0:.9),y=384+(amp?amp*(.5*Math.sin(ph)+.3*Math.sin(ph*1.7)):0),{s,z}=c,ya=c.f?yaw:0;
        c.hub.position.y=y;c.hub.rotation.y=ya;c.w.g.position.y=y;c.w.g.rotation.y=ya;
        const lo=V(s*815,y-140,z),up=V(s*822,y+140,z);for(const [m,a]of c.low)aim(m,a,lo);for(const [m,a]of c.up)aim(m,a,up);c.bj[0].position.copy(lo);c.bj[1].position.copy(up);
        P.lerpVectors(V(s*420,235,z),lo,.74);P.y+=24;const mid=P.clone().lerp(c.top,.52);aim(c.d1,P,mid);aim(c.d2,P.clone().lerp(c.top,.4),c.top);c.spring.userData.stretch(P.clone().lerp(c.top,.2),P.clone().lerp(c.top,.96));
        const le=V(s*420,235,z).lerp(lo,.5);le.z=c.barEnd.z*.6+z*.4;const be=c.barEnd.clone();be.y=330+(y-384)*.4;aim(barMesh[(c.f?1:0)+'_'+s],V(s*455,330,c.barEnd.z),be);aim(c.link,be,le);
        if(c.tie){aim(c.tie,V(s*505+dx,300,1310),V(s*820+dx*.98,y-70,z-150))}}
      rack.position.x=dx;swIn.rotation.z=steering?steer/100*7.8:0;pin.rotation.y=steer*.06;al.forEach(m=>{m.rotation.y=yaw});return amp>0&&false}}}
