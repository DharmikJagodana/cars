// Drivetrain: the engine lies across the car, with a five-speed manual gearbox beside it. Every gear has a real ratio, and the differential works.
import * as THREE from 'three';
import {frontEngine,CRANK,DIFF} from './front-engine.js';
const RATIO=[[30,86],[43,73],[53,63],[62,54],[69,47]];
export default function({kit,model}){const {put,box,cyl,tube,gear,group,both,ring,flow,V,PI,H}=kit;
  // the crankshaft and input shaft share one line; the output shaft and the differential lie below and behind it. All turn around x.
  const [Y1,Z1]=CRANK,[Y3,Z3]=DIFF,Y2=437,Z2=1600,XD=30,MB='manual-gearbox';
  const engine=frontEngine(kit,{gearbox:false,plain:true,id:'engine-block'});
  const input=group([0,Y1,Z1]),out=group([0,Y2,Z2]),disc=group([0,0,0],input),fly=group([0,Y1,Z1]);
  put('friction-clutch',cyl(150,24,'x',60),'iron',[-30,0,0],null,fly);put('friction-clutch',cyl(128,12,'x',60),'brass',[-11,0,0],null,disc);
  const plate=group([0,0,0],fly);put('friction-clutch',cyl(134,16,'x',60),'steel',[4,0,0],null,plate);for(let i=0;i<14;i++){const a=i/14*2*PI;put('friction-clutch',box(5,84,20,2),'iron',[16,Math.cos(a)*78,Math.sin(a)*78],[a,0,0],plate)}
  const rel=group([36,Y1,Z1]);put('release-bearing',ring(36,13,'x'),'steel',null,null,rel);put('release-bearing',box(14,150,20,5),'dark',[10,85,0],null,rel);
  put(['input-shaft',MB],cyl(17,380,'x'),'steel',[172,0,0],null,input);put(['output-shaft',MB],cyl(19,295,'x'),'steel',[216,0,0],null,out);
  const free=[],xs=[138,188,238,288,338];
  RATIO.forEach(([a,b],i)=>{put(['gear-pairs',MB],gear(a,20,Math.round(a/3.4),'x'),'alu',[xs[i],0,0],null,input);const h=group([xs[i],Y2,Z2]);put(['gear-pairs',MB],gear(b,20,Math.round(b/3.4),'x'),'alu',null,null,h);free.push(h)});
  const mids=[(xs[0]+xs[1])/2,(xs[2]+xs[3])/2,xs[4]+25],sync=mids.map(x=>{const g=group([x,0,0],out);put(['synchros',MB],cyl(40,14,'x',30),'brass',null,null,g);put(['synchros',MB],ring(40,5,'x',30),'copper',null,null,g);return g});
  const forks=mids.map(x=>{const f=group([x,Y2,Z2]);put(['shift-forks',MB],new THREE.TorusGeometry(49,6,8,24,PI).rotateY(H),'red',null,[-H-.5,0,0],f);put(['shift-forks',MB],box(10,14,66,4),'red',[0,-42,-68],[-.5,0,0],f);return f});
  put(['shift-forks',MB],cyl(8,262,'x'),'steel',[226,Y2-58,Z2-94]);
  // two cables join the lever between the seats to the gearbox
  const LX=0,LZ=330;for(const s of[-1,1])tube('gear-lever',[[230+s*16,650,1600],[200+s*14,720,1500],[90+s*12,640,1240],[LX+s*14,500,900],[LX+s*14,480,LZ+20]],6,'dark');put('gear-lever',box(80,34,60,8),'dark',[230,640,1615]);
  put('gear-lever',cyl(9,190),'steel',[LX,590,LZ],[-.14,0,0]);put('gear-lever',new THREE.SphereGeometry(30,24,18),'red',[LX,690,LZ-14]);put('gear-lever',box(90,20,130,8),'dark',[LX,492,LZ]);
  // final drive and differential
  const cage=group([XD,Y3,Z3]);put('final-drive',gear(104,24,62,'x',5),'iron',[52,0,0],null,cage);put('final-drive',gear(33,30,20,'x',5),'steel',[XD+52,0,0],null,out);
  for(const s of[-1,1])put('differential',ring(62,8,'x',50),'dark',[s*34,0,0],null,cage);for(let i=0;i<4;i++){const a=i*H+.78;put('differential',box(76,14,14,4),'dark',[0,62*Math.cos(a),62*Math.sin(a)],null,cage)}put('differential',cyl(7,124,'y'),'steel',null,null,cage);
  const bevel=(r,r2,w,n)=>{const g=gear(r,w,n,'z',6),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+(p.getZ(i)/w+.5)*(r2/r-1);p.setXY(i,p.getX(i)*k,p.getY(i)*k)}g.computeVertexNormals();return g};
  const spider=[1,-1].map(s=>{const g=group([0,s*38,0],cage);put('spider-gears',bevel(26,17,20,12).rotateX(s*H),'brass',null,null,g);return g});
  const side=[1,-1].map(s=>{const g=group([XD,Y3,Z3]),a=s>0?120:-80,e=s*690-XD,l=e-a;put('side-gears',bevel(34,24,20,16).rotateY(-s*H),'copper',[s*30,0,0],null,g);
    put('drive-shafts',cyl(17,Math.abs(a),'x'),'steel',[a/2+s*10,0,0],null,g);put(['drive-shafts','cv-joint'],cyl(30,60,'x'),'dark',[a,0,0],null,g);put('drive-shafts',cyl(16,Math.abs(l),'x'),'steel',[a+l/2,0,0],null,g);put('cv-joint',cyl(40,56,'x'),'iron',[e,0,0],null,g);
    put('cv-joint',new THREE.CylinderGeometry(20,38,80,28,6,true).rotateZ(-s*H),'rubber',[e-s*66,0,0],null,g);put('cv-joint',new THREE.CylinderGeometry(20,34,66,28,1,true).rotateZ(s*H),'rubber',[a+s*62,0,0],null,g);
    for(let i=0;i<3;i++)put('cv-joint',ring(26+i*4,5,'x',28),'rubber',[e-s*(88-i*18),0,0],null,g);put('drive-shafts',box(14,26,8,2),'red',[a+l*.5,16,0],null,g);return g});
  const shell=(g,p,r,ids=[MB])=>{const m=put(ids,g,'clear',p,r);m.userData.shell=true};
  // the cast case follows the shafts inside it: a wide bell around the clutch and differential, a slimmer box around the gears, ribs, and bolted joints
  const outline=(cs,more=0)=>{const pts=[];for(const [y,z,r]of cs)for(let i=0;i<60;i++){const a=i/60*2*PI;pts.push([z+(r+more)*Math.cos(a),y+(r+more)*Math.sin(a)])}pts.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
    const half=l=>{const h=[];for(const p of l){while(h.length>1){const [a,b]=h.slice(-2);if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break;h.pop()}h.push(p)}h.pop();return h};return half(pts).concat(half(pts.slice().reverse()))};
  const cast=(cs,x0,x1,more=0,hole=0)=>{const sh=new THREE.Shape(outline(cs,more).map(p=>new THREE.Vector2(-p[0],p[1])));if(hole)sh.holes.push(new THREE.Path(outline(cs,more-hole).map(p=>new THREE.Vector2(-p[0],p[1]))));return new THREE.ExtrudeGeometry(sh,{depth:x1-x0,bevelEnabled:false,curveSegments:1}).rotateY(H).translate(x0,0,0)};
  const wide=[[Y1,Z1,172],[Y3,Z3,122]],slim=[[Y1,Z1,88],[Y2,Z2,106]],oil=[MB,'gear-oil'];
  shell(cast(wide,-46,104,0,5));shell(cast(slim,104,366,0,5),null,null,oil);shell(cast(slim,366,372),null,null,oil);
  {const s=new THREE.Shape(outline(wide).map(p=>new THREE.Vector2(-p[0],p[1])));s.holes.push(new THREE.Path(outline(slim).map(p=>new THREE.Vector2(-p[0],p[1]))));shell(new THREE.ExtrudeGeometry(s,{depth:5,bevelEnabled:false}).rotateY(H).translate(99,0,0))}
  for(const x of [-46,96])shell(cast(wide,x,x+9,12,14));shell(cast(slim,350,358,10,12),null,null,oil);for(const x of [150,200,250,300])shell(cast(slim,x,x+5,8,8),null,null,oil);
  const bolts=(cs,x,more,n)=>{const o=outline(cs,more),d=[0];o.forEach((p,i)=>d.push(d[i]+Math.hypot(p[0]-o[(i+1)%o.length][0],p[1]-o[(i+1)%o.length][1])));for(let k=0;k<n;k++){const at=k/n*d.at(-1);let i=d.findIndex(v=>v>at)-1;const f=(at-d[i])/(d[i+1]-d[i]),a=o[i],b=o[(i+1)%o.length];put(MB,cyl(5.5,16,'x',6),'steel',[x,a[1]+(b[1]-a[1])*f,a[0]+(b[0]-a[0])*f])}};
  bolts(wide,-36,6,12);bolts(wide,106,6,12);bolts(slim,360,5,9);
  flow(['gearboxes','clutch-and-gears'],[[-40,Y1,Z1],[60,Y1,Z1],[138,Y1,Z1],[150,Y2+40,Z2+30],[130,Y2,Z2],[82,Y2,Z2],[82,Y3+40,Z3+30],[110,Y3,Z3],[300,Y3,Z3],[690,Y3,Z3]],'amp',{speed:220,gap:100,r:11});
  kit.anchors['gear-lever']=V(LX,690,LZ-14);
  let a=0,b=0,l=0,r=0,last=0;const geared={label:'Gear',min:1,max:5,value:1,text:v=>['1st','2nd','3rd','4th','5th'][v-1]};
  return{pickSize:.1,
    sections:{overview:{show:[MB,'input-shaft','output-shaft','gear-pairs','friction-clutch','final-drive','differential','drive-shafts','cv-joint'],context:['engine-block'],cover:[],angle:[150,36],control:geared},
      gearboxes:{angle:[36,34],control:geared,context:['engine-block'],frame:[[-460,180,1330],[420,860,1860]]},'clutch-and-gears':{angle:[30,34],control:geared,angles:{'gear-lever':[60,34]}},
      differential:{angle:[24,30],control:{label:'Turning',min:-100,max:100,value:60,text:v=>v?`${Math.abs(v)<50?'gentle':'tight'} ${v<0?'left':'right'}`:'straight ahead'}}},
    pose(t,st){const dt=Math.max(0,Math.min(.1,t-last));last=t;const diff=st.section==='differential',g=diff?2:Math.min(5,Math.max(1,st.value))-1,[r1,r2]=RATIO[g],w=2.4;
      a-=w*dt;const wo=w*r1/r2;b+=wo*dt;input.rotation.x=fly.rotation.x=a;engine.pose(a*180/PI);out.rotation.x=b;free.forEach((h,i)=>h.rotation.x=-a*RATIO[i][0]/RATIO[i][1]+.09);
      const col=[0,0,1,1,2][g],dir=[-1,1,-1,1,-1][g]*10;sync.forEach((s,i)=>{const x=mids[i]+(i===col?dir:0);s.position.x=x;forks[i].position.x=x});
      const wc=diff?1.1:wo/3.1,k=diff?st.value/100*.6:0;cage.rotation.x=(cage.rotation.x||0)-wc*dt;l+=wc*(1+k)*dt;r+=wc*(1-k)*dt;side[0].rotation.x=-l;side[1].rotation.x=-r;const s=(l-r)*.65;spider[0].rotation.y=s;spider[1].rotation.y=-s;
      model.wheels[2].g.rotation.x=l;model.wheels[3].g.rotation.x=r;return false}}}
