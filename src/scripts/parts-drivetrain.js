// Drivetrain: a five-speed manual gearbox behind the engine, with a real ratio for each gear, and a working differential.
import * as THREE from 'three';
const RATIO=[[30,86],[43,73],[53,63],[62,54],[69,47]];
export default function({kit,model}){const {put,box,cyl,tube,gear,group,both,ring,flow,V,PI,H}=kit;
  const Y1=500,Y2=384,Z=-1316,MB='manual-gearbox';
  // engine, only as a shape to show where it sits
  put('',box(420,430,560,40),'iron',[0,470,-760]);for(const s of[-1,1])put('',box(170,220,540,30),'iron',[s*170,690,-760],[0,0,-s*.5]);
  const input=group([0,Y1,0]),out=group([0,Y2,0]),press=group([0,0,0],input),disc=group([0,0,0],input),fly=group([0,Y1,0]);
  put('friction-clutch',cyl(150,26,'z',60),'iron',[0,0,-1062],null,fly);put('friction-clutch',cyl(128,12,'z',60),'brass',[0,0,-1082],null,disc);
  const plate=group([0,0,0],fly);put('friction-clutch',cyl(134,18,'z',60),'steel',[0,0,-1100],null,plate);for(let i=0;i<14;i++){const a=i/14*2*PI;put('friction-clutch',box(84,20,5,2),'iron',[Math.cos(a)*78,Math.sin(a)*78,-1116],[0,0,a],plate)}
  const rel=group([0,Y1,-1136]);put('release-bearing',ring(36,14,'z'),'steel',null,null,rel);put('release-bearing',box(20,150,16,5),'dark',[0,-85,-14],null,rel);
  put(['input-shaft',MB],cyl(17,760,'z'),'steel',[0,0,-1450],null,input);put(['output-shaft',MB],cyl(19,440,'z'),'steel',[0,0,-1640],null,out);
  const free=[],zs=[-1475,-1548,-1621,-1694,-1767];
  RATIO.forEach(([a,b],i)=>{const g=put(['gear-pairs',MB],gear(a,24,Math.round(a/3.4)),'alu',[0,0,zs[i]],null,input);const h=group([0,Y2,zs[i]]);put(['gear-pairs',MB],gear(b,24,Math.round(b/3.4)),'alu',null,null,h);free.push(h)});
  const sync=[];for(const [i,z]of[[0,(zs[0]+zs[1])/2],[1,(zs[2]+zs[3])/2],[2,zs[4]-38]]){const g=group([0,0,z],out);put(['synchros',MB],cyl(40,20,'z',30),'brass',null,null,g);put(['synchros',MB],ring(40,6,'z',30),'copper',null,null,g);sync.push(g)}
  const forks=sync.map((g,i)=>{const f=group([0,Y2,g.position.z]);put(['shift-forks',MB],new THREE.TorusGeometry(50,7,8,24,PI),'red',null,[0,0,-H],f);put(['shift-forks',MB],box(70,14,12,4),'red',[84,0,0],null,f);return f});
  put(['shift-forks',MB],cyl(8,420,'z'),'steel',[118,Y2,-1640]);
  tube('gear-lever',[[118,Y2,-1430],[150,330,-1300],[330,210,-900],[330,190,200],[250,230,560]],8,'dark');put('gear-lever',cyl(9,190),'steel',[250,350,560],[.18,0,0]);put('gear-lever',new THREE.SphereGeometry(30,24,18),'red',[250,446,578]);
  // final drive and differential
  const cage=group([0,Y2,Z]);const RG=['final-drive'];put(RG,gear(104,26,62,'x',5),'iron',[52,0,0],null,cage);
  put('final-drive',cyl(34,46,'z',18,16),'steel',[0,0,-1433],null,out);
  for(const s of[-1,1])put('differential',ring(66,8,'x',50),'dark',[s*34,0,0],null,cage);for(let i=0;i<4;i++){const a=i*H+.78;put('differential',box(76,14,14,4),'dark',[0,66*Math.cos(a),66*Math.sin(a)],null,cage)}put('differential',cyl(7,132,'y'),'steel',null,null,cage);
  const bevel=(r,r2,w,n)=>{const g=gear(r,w,n,'z',6),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+(p.getZ(i)/w+.5)*(r2/r-1);p.setXY(i,p.getX(i)*k,p.getY(i)*k)}g.computeVertexNormals();return g};
  const spider=[1,-1].map(s=>{const g=group([0,s*38,0],cage);put('spider-gears',bevel(26,17,20,12).rotateX(s*H),'brass',null,null,g);return g});
  const side=[1,-1].map(s=>{const g=group([0,Y2,Z]);put('side-gears',bevel(34,24,20,16).rotateY(-s*H),'copper',[s*30,0,0],null,g);
    put(['drive-shafts','cv-joint'],cyl(30,66,'x'),'dark',[s*150,0,0],null,g);put('drive-shafts',cyl(16,620,'x'),'steel',[s*470,0,0],null,g);put('cv-joint',cyl(40,60,'x'),'iron',[s*830,0,0],null,g);
    put('cv-joint',new THREE.CylinderGeometry(20,38,90,28,6,true).rotateZ(-s*H),'rubber',[s*755,0,0],null,g);put('cv-joint',new THREE.CylinderGeometry(20,36,80,28,1,true).rotateZ(s*H),'rubber',[s*222,0,0],null,g);
    for(let i=0;i<3;i++)put('cv-joint',ring(28+i*4,5,'x',28),'rubber',[s*(735+i*20),0,0],null,g);put('drive-shafts',box(14,26,8,2),'red',[s*400,16,0],null,g);return g});
  const casing=new THREE.Shape();casing.absellipse(0,0,150,190,0,PI*2);put([MB,'gear-oil'],new THREE.CylinderGeometry(178,168,440,40,1,true).rotateX(H),'clear',[10,436,-1645]);put([MB],new THREE.CylinderGeometry(205,178,365,40,1,true).rotateX(H),'clear',[0,445,-1242]);
  flow(['gearboxes','clutch-and-gears'],[[0,Y1,-1060],[0,Y1,-1300],[0,Y1,-1640],[0,Y2+40,-1660],[0,Y2,-1600],[0,Y2,-1450],[60,Y2,-1330],[300,Y2,Z],[840,Y2,Z]],'amp',{speed:260,gap:120,r:12});
  kit.anchors['gear-lever']=V(250,446,578);
  let a=0,b=0,l=0,r=0,last=0;const geared={label:'Gear',min:1,max:5,value:1,text:v=>['1st','2nd','3rd','4th','5th'][v-1]};
  return{pickSize:.1,
    sections:{overview:{show:[MB,'input-shaft','output-shaft','gear-pairs','friction-clutch','final-drive','differential','drive-shafts','cv-joint'],context:[''],cover:[],angle:[128,24],control:geared},
      gearboxes:{angle:[118,18],control:geared},'clutch-and-gears':{angle:[112,16],control:geared,angles:{'gear-lever':[60,24]}},
      differential:{angle:[24,26],control:{label:'Turning',min:-100,max:100,value:60,text:v=>v?`${Math.abs(v)<50?'gentle':'tight'} ${v<0?'left':'right'}`:'straight ahead'}}},
    enter(st){for(const m of kit.meshes)if(m.geometry.parameters?.openEnded&&m.userData.ids[0]===MB)m.userData.shell=true},
    pose(t,st){const dt=Math.max(0,Math.min(.1,t-last));last=t;const diff=st.section==='differential',g=diff?2:Math.min(5,Math.max(1,st.value))-1,[r1,r2]=RATIO[g],w=2.4;
      a-=w*dt;const wo=w*r1/r2;b+=wo*dt;input.rotation.z=fly.rotation.z=a;out.rotation.z=b;free.forEach((h,i)=>h.rotation.z=-a*RATIO[i][0]/RATIO[i][1]+.09);
      const col=[0,0,1,1,2][g],dir=[1,-1,1,-1,1][g]*15;sync.forEach((s,i)=>{const z0=[(zs[0]+zs[1])/2,(zs[2]+zs[3])/2,zs[4]-38][i]+(i===col?dir:0);s.position.z=z0;forks[i].position.z=z0});
      const wc=diff?1.1:wo/2.6,k=diff?st.value/100*.6:0;cage.rotation.x=(cage.rotation.x||0)+wc*dt;l+=wc*(1+k)*dt;r+=wc*(1-k)*dt;side[0].rotation.x=l;side[1].rotation.x=r;const s=(l-r)*.65;spider[0].rotation.y=s;spider[1].rotation.y=-s;
      model.wheels[0].g.rotation.x=l;model.wheels[1].g.rotation.x=r;return false}}}
