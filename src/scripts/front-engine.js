// The everyday layout: a four-cylinder engine lying across the car under the bonnet, its gearbox beside it, driving the front wheels.
// The crankshaft runs from side to side at y 510, z 1690. The belts are on the car's right, the gearbox on its left.
import * as THREE from 'three';
export const CRANK=[510,1690],DIFF=[363,1484];
export function frontEngine(kit,{gearbox=true,exhaust=false,plain=false,id='engine-block'}={}){const {put,box,cyl,ring,tube,group,both,PI,H}=kit,[Y,Z]=CRANK,G=group([-250,Y,Z]),spin=[];
  const at=(geo,mat,p,rot,parent=G)=>put(id,geo,mat,p,rot,parent),pipe=(pts,r,mat,parent=G)=>tube(id,pts,r,mat,parent);
  // block, sump, head and cover
  at(box(400,236,176,14),'iron',[0,46,0]);for(let i=0;i<5;i++)at(box(12,200,192,4),'iron',[-190+i*95,52,0]);at(box(404,16,190,5),'alu',[0,168,0]);
  at(box(396,40,196,10),'iron',[0,-86,0]);at(box(384,74,168,20),'dark',[0,-138,0]);at(cyl(9,18),'steel',[120,-178,0]);
  at(box(400,96,196,14),'alu',[0,222,0]);at(box(398,14,204,5),'alu',[0,272,0]);at(box(386,58,172,22),'red',[0,302,0]);
  for(let i=0;i<4;i++){const x=-142+i*95;at(box(40,26,62,8),'black',[x,338,0]);at(box(24,16,34,5),'black',[x,340,-40]);at(cyl(6,18,'y',6),'steel',[x+28,336,24])}at(cyl(28,22,'y',28),'black',[-172,338,-52]);for(const x of[-186,186])for(const z of[-72,72])at(cyl(7,12,'y',6),'steel',[x,332,z]);
  if(plain)return{G,pose(){}};
  // belt drive
  const pulley=(y,z,r,w=26)=>{const g=group([-226,y,z],G);at(cyl(r,w,'x',48),'dark',null,null,g);for(const q of[-6,0,6])at(ring(r,1.6,'x',48),'steel',[q,0,0],null,g);at(cyl(r*.35,w+8,'x',24),'steel',null,null,g);for(let i=0;i<3;i++){const a=i/3*2*PI;at(cyl(r*.14,w+2,'x',14),'black',[-1,r*.62*Math.cos(a),r*.62*Math.sin(a)],null,g)}spin.push([g,76/r]);return g};
  pulley(0,0,76);pulley(150,20,54);pulley(96,152,31);pulley(-70,146,50);pulley(60,72,26);
  at(new THREE.TubeGeometry(kit.curve([[-226,-60,-52],[-226,30,-78],[-226,168,-34],[-226,202,30],[-226,150,120],[-226,124,172],[-226,82,186],[-226,-40,194],[-226,-112,172],[-226,-114,120],[-226,-84,20]],true),120,7,8,true).scale(1,1,1),'black');
  at(cyl(62,120,'x',40),'alu',[-136,96,152]);for(const x of[-176,-150,-124,-98])at(ring(60,4,'x',40),'iron',[x,96,152]);at(cyl(56,140,'x',36),'alu',[-130,-70,146]);at(box(60,50,60,10),'dark',[-90,-20,150]);
  at(cyl(38,92,'z',30),'orange',[70,-20,130]);
  // air in at the front of the engine
  for(let i=0;i<4;i++){const x=-142+i*95;pipe([[x,226,92],[x,238,150],[x,290,196],[x,336,186]],21,'black')}at(cyl(48,390,'x',36),'black',[0,350,176]);at(cyl(38,70,'x',30),'alu',[230,350,176]);pipe([[262,350,176],[340,350,160],[400,330,60],[420,320,-10]],36,'rubber');at(box(230,130,210,22),'dark',[520,300,-10]);at(box(220,30,200,12),'black',[520,376,-10]);
  pipe([[-150,300,112],[0,300,114],[150,300,112]],9,'steel');for(let i=0;i<4;i++)at(cyl(10,46),'green',[-142+i*95,276,110],[.5,0,0]);
  // exhaust out at the back
  for(let i=0;i<4;i++){const x=-142+i*95;pipe([[x,216,-94],[x*.92,214,-138],[x*.5,160,-182],[x*.16,90,-204]],18,'copper')}pipe([[0,96,-204],[0,20,-250],[0,-60,-300],[0,-150,-330]],27,'steel');at(cyl(58,150,'y',36),'steel',[0,-66,-304],[.12,0,0]);
  if(exhaust){tube(id,[[-250,360,1360],[-250,268,1240],[-120,250,1080],[0,262,800],[0,262,-500],[60,262,-800],[330,300,-1120],[430,330,-1300],[430,330,-1560]],25,'steel');put(id,cyl(68,360,'z',36),'steel',[0,262,240]);put(id,box(520,140,250,60),'steel',[330,330,-1700]);for(const x of[470,540])put(id,cyl(26,170,'z',24),'steel',[x,330,-1880])}
  // radiator and its hoses, battery
  put(id,box(660,360,34,8),'black',[0,470,2020]);for(let i=0;i<13;i++)put(id,box(620,8,38,2),'alu',[0,318+i*25,2020]);both(s=>put(id,box(44,370,52,10),'dark',[s*340,470,2020]));put(id,ring(150,9,'z',48),'dark',[0,470,1988]);const fan=group([0,470,1984]);for(let i=0;i<7;i++){const a=i/7*2*PI;put(id,box(126,46,8,3),'dark',[Math.cos(a)*76,Math.sin(a)*76,0],[.35,0,a],fan)}put(id,cyl(32,34,'z'),'dark',null,null,fan);
  tube(id,[[-330,620,1996],[-380,690,1940],[-330,740,1830],[-120,735,1790]],19,'rubber');tube(id,[[330,330,1996],[330,330,1930],[180,340,1880],[-60,420,1820]],19,'rubber');
  put(id,box(170,180,230,12),'black',[560,800,1330]);put(id,box(174,26,234,6),'dark',[560,892,1330]);for(const [z,m]of[[1250,'red'],[1410,'steel']])put(id,cyl(12,26),m,[560,916,z]);tube(id,[[560,925,1250],[430,905,1300],[180,800,1500],[-30,640,1560]],8,'red');
  if(gearbox){const L=new THREE.LatheGeometry([[168,0],[168,24],[150,46],[134,118],[126,132]].map(p=>new THREE.Vector2(...p)),48).rotateZ(-H);put(id,L,'alu',[-46,Y,Z]);put(id,box(270,250,200,46),'alu',[216,Y-24,Z-34]);for(let i=0;i<5;i++)put(id,box(9,256,206,4),'alu',[110+i*52,Y-24,Z-34]);put(id,cyl(118,160,'x',44),'alu',[34,...DIFF]);put(id,cyl(80,30,'x',36),'alu',[128,...DIFF]);put(id,box(90,40,80,12),'dark',[200,Y+118,Z-30]);
    both(s=>{const x0=s>0?140:-60;put(id,cyl(40,60,'x'),'dark',[x0+s*26,...DIFF]);const l=s*700-x0;put(id,cyl(15,Math.abs(l),'x'),'steel',[x0+l/2,...DIFF]);for(const x of[x0+s*70,s*650])for(let i=0;i<4;i++)put(id,ring(24+i*4,5,'x',28),'rubber',[x+(x===s*650?1:-1)*s*i*12,...DIFF])})}
  return{G,pose(t){for(const [g,k]of spin)g.rotation.x=t*k*Math.PI/180;fan.rotation.z=t*.02}}}
