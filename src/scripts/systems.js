// Everything bolted to or feeding the engine: air, fuel, exhaust, cooling, oil, electrics and sensors.
// Lengths in mm, y up. The V12 points forwards, so +z is the front of the car. The four lies across the car: +x is the front, +z the car's right.
// Distances to the tank and mufflers are shortened.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export function buildSystems(E){
  const {root,meshes,h,banks,crank,K}=E,v12=K.kind==='v12',ALL=Array.from({length:K.N},(_,i)=>i+1),{zc,lathe,extr,poly,ring,hull,circ,merge}=h,PI=Math.PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const S=(color,metalness,roughness,o={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,side:THREE.DoubleSide,...o});
  const m={alu:S(0xc4c8cd,.8,.42),dark:S(0x26292d,.35,.6),rubber:S(0x1d1e20,0,.85),black:S(0x34383d,.2,.55),steel:S(0xd2d7de,.92,.32),
    ex:S(0x9a8573,1,.38),cat:S(0xb7a894,1,.3),brass:S(0xd0a84e,1,.32),copper:S(0xc8703f,1,.35),white:S(0xe9e9e4,.05,.5),
    red:S(0xc4161c,.1,.45),blue:S(0x1f5fbf,.1,.45),yellow:S(0xf0b400,.1,.45),green:S(0x2f8f4e,.1,.5),orange:S(0xe2631c,.1,.5),
    paper:S(0xe8dcae,0,.9),oil:S(0xc98a12,.1,.25,{transparent:true,opacity:.75}),fuel:S(0xe8b84a,.05,.2,{transparent:true,opacity:.6}),
    coolant:S(0x2f86d6,.05,.25,{transparent:true,opacity:.5}),clear:S(0xdfe9ee,.05,.2,{transparent:true,opacity:.45}),fin:S(0x8d949b,.8,.5)};
  // things that belong to the car, not the engine, are placed in a frame of their own: F is the frame in use
  let F=null;const frame=(x,y,z,ry)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.updateMatrix();root.add(g);return g},at=(f,go)=>{F=v12?null:f;go();F=null},up=()=>F||root;
  const CAR=frame(160,0,54,PI/2),W=(x,y,z)=>F?V(x,y,z).applyMatrix4(F.matrix):V(x,y,z),car=(...q)=>q.map(p=>v12?p:[p[2]+160,p[1],54-p[0]]);
  const put=(part,geo,mat,p,rot,parent=root,still=true,raw=false)=>{if(F&&parent===root&&!raw)parent=F;const o=new THREE.Mesh(geo,m[mat]);if(p)o.position.set(...p);if(rot)o.rotation.set(...rot);
    parent.add(o);o.userData={part,g:'sys',still};meshes.push(o);return o};
  const box=(w,hh,d,r=6)=>new RoundedBoxGeometry(w,hh,d,3,Math.min(r,w/2-.1,hh/2-.1,d/2-.1));
  const cy=(r,l,n=32,r2=r)=>new THREE.CylinderGeometry(r2,r,l,n);            // upright
  const curve=pts=>new THREE.CatmullRomCurve3(pts.map(p=>W(...p)),false,'centripetal');
  const anchors={};
  // turned parts along z, y or any axis; many equal small pieces as one; a flat strap round a rounded box
  const tz=(pts,n=44,a0=0,a1=PI*2)=>lathe(pts,n,a0,a1).rotateX(PI/2),many=(geo,at)=>merge(at.map(p=>geo.clone().translate(...p))),rr=(w,q,k)=>{const s=new THREE.Shape(),x=w/2,y=q/2;s.moveTo(-x+k,-y);s.lineTo(x-k,-y);s.absarc(x-k,-y+k,k,-PI/2,0);s.lineTo(x,y-k);s.absarc(x-k,y-k,k,0,PI/2);s.lineTo(-x+k,y);s.absarc(-x+k,y-k,k,PI/2,PI);s.lineTo(-x,-y+k);s.absarc(-x+k,-y+k,k,PI,PI*1.5);return s};
  const band=(w,q,k,t,d)=>{const s=rr(w+t*2,q+t*2,k+t);s.holes.push(new THREE.Path(rr(w,q,k).getPoints(16)));return extr(s,d,1)};
  // a small sensor: threaded nose, hexagon, body and plug, pointing up its own y axis
  const sensor=(part,p,rot=null,k=1,mt='brass')=>{const g=new THREE.Group();g.position.set(...p);if(rot)g.rotation.set(...rot);up().add(g);const th=[[0,-16*k],[5*k,-16*k]];for(let i=0;i<5;i++)th.push([6.6*k,(-15+i*2.6)*k],[5.6*k,(-13.7+i*2.6)*k]);th.push([5.6*k,0],[0,0]);put(part,lathe(th,20),mt,null,null,g);put(part,cy(11*k,7*k,6),mt,[0,3.5*k,0],null,g);put(part,lathe([[0,7*k],[8*k,7*k],[8*k,16*k],[9.5*k,17*k],[9.5*k,19*k],[7*k,20*k],[0,20*k]],24),'dark',null,null,g);put(part,box(17*k,16*k,13*k,3*k),'dark',[0,27*k,0],null,g);put(part,box(5*k,8*k,3*k,1),'black',[0,28*k,7.4*k],null,g);return g};
  // a swept, twisted blade that grows out of a hub along +x; the shaft is z
  const blade=(r0,r1,w0,w1,sweep,tw0,tw1,t=3)=>{const N=12,M=6,P=[],I=[];for(const f of[1,-1])for(let i=0;i<=N;i++){const u=i/N,q=r0+(r1-r0)*u,w=w0+(w1-w0)*u,a=sweep*u*u,tw=tw0+(tw1-tw0)*u;for(let j=0;j<=M;j++){const v=j/M-.5,c=v*w,an=a+c*Math.cos(tw)/q,z=c*Math.sin(tw)+(.25-v*v)*w*.22+f*t/2*Math.sqrt(1.02-4*v*v);P.push(q*Math.cos(an),q*Math.sin(an),z)}}
    const L=(N+1)*(M+1);for(let f=0;f<2;f++)for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=f*L+i*(M+1)+j,b=a+M+1;f?I.push(a,a+1,b,b,a+1,b+1):I.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
  // a rolled steel can along z: cones at the ends, a raised seam at each joint, shallow ribs between
  const can=(L,R,r0,cone,ribs=3)=>{const p=[[r0,-L/2-cone],[r0+1,-L/2-cone+6],[R-4,-L/2-2],[R+4,-L/2],[R+4,-L/2+7],[R,-L/2+9]];for(let i=1;i<=ribs;i++){const z=-L/2+i*L/(ribs+1);p.push([R,z-9],[R+2.6,z-4],[R+2.6,z+4],[R,z+9])}p.push([R,L/2-9],[R+4,L/2-7],[R+4,L/2],[R-4,L/2+2],[r0+1,L/2+cone-6],[r0,L/2+cone]);return tz(p)};
  // a two-bolt flange with a gasket, square to z
  const flange=(part,x,y,z,k=1)=>{for(const [d,mt]of[[-5,'ex'],[5,'ex'],[0,'copper']])put(part,extr((()=>{const s=poly(hull([...circ(0,0,30*k),...circ(-38*k,0,12*k),...circ(38*k,0,12*k)]));s.holes.push(new THREE.Path().absarc(0,0,20*k,0,PI*2,true));return s})(),mt==='ex'?8:2,.4),mt,[x,y,z+d]);for(const q of[-38,38]){put(part,zc(5*k,5*k,34*k,12),'steel',[x+q*k,y,z]);put(part,zc(9*k,9*k,7*k,6),'steel',[x+q*k,y,z+14*k]);put(part,zc(9*k,9*k,7*k,6),'steel',[x+q*k,y,z-14*k])}};
  const pipe=(part,pts,r,mat,n=16)=>{const c=curve(pts);const o=put(part,new THREE.TubeGeometry(c,Math.max(24,pts.length*10),r,n),mat,null,null,root,true,true);anchors[part]??=c.getPointAt(.5);return c};
  const flows=[],flow=(sys,c,color,o={})=>flows.push({sys,c,color,gap:46,speed:150,r:4.5,...o});
  const spin=[];                                                              // things that turn: {o, ratio | speed}

  // ---------- air: snorkel, filter box, airflow sensor, throttle, plenum ----------
  // the four has the same parts, turned round: its throttle faces the gearbox and its manifold lies along the front of the engine
  const AX=v12?-300:175,AZ=v12?430:455,DUCT=v12?[[-300,390,430],[-300,428,400],[-262,436,372],[-190,428,364],[-90,412,364],[-22,402,352],[0,400,326]]:[[175,390,455],[175,426,424],[152,436,388],[110,430,366],[62,414,364],[18,403,350],[0,400,326]],MX=v12?-232:128,MZ=v12?368:374,IX=v12?-140:58,PZ=v12?-150:10,AIR=frame(205,-78,174,PI);
  let plate;at(AIR,()=>{
  put('air-filter',box(210,64,190,14),'black',[AX,300,AZ]);
  put('air-filter',box(214,56,194,14),'clear',[AX,362,AZ]);
  for(let i=0;i<15;i++)put('air-filter',new THREE.BoxGeometry(3,34,160),'paper',[AX-91+i*13,346,AZ],[0,0,i%2?.32:-.32]);
  const snork=pipe('intake-duct',v12?[[-300,290,700],[-300,292,620],[-300,300,560],[-300,300,520]]:[[-190,286,AZ],[-110,288,AZ],[0,298,AZ],[75,300,AZ]],34,'rubber',24);
  put('intake-duct',new THREE.CylinderGeometry(38,56,60,28),'rubber',v12?[-300,290,720]:[-206,284,AZ],v12?[PI/2,0,0]:[0,0,PI/2]).scale.set(v12?1.35:.8,1,v12?.8:1.35);
  const toThr=pipe('intake-duct',DUCT,32,'rubber',24);
  put('maf-sensor',zc(37,37,44),'black',[MX,434,MZ],[0,PI/2,0]);put('maf-sensor',box(26,26,30,4),'dark',[MX,476,MZ]);
  put('iat-sensor',cy(7,26,16),'brass',[IX,456,364]);put('iat-sensor',box(18,16,18,3),'dark',[IX,474,364]);
  put('throttle-body',extr(ring(44,31),46,2),'alu',[0,400,302]);
  put('throttle-body',box(42,54,42,6),'black',[62,400,302]);
  plate=put('throttle-body',new THREE.CylinderGeometry(30,30,2.5,40),'brass',[0,400,304],[.55,0,0],up(),false);
  put('throttle-body',new THREE.CylinderGeometry(3.5,3.5,84,12),'steel',[4,400,304],[0,0,PI/2]);
  if(v12)put('intake-manifold',box(150,78,560,30),'alu',[0,400,-2]);
  put('map-sensor',box(34,18,24,4),'dark',[0,447,PZ]);put('map-sensor',cy(6,14,14),'brass',[0,436,PZ]);
  flow('air',curve([...(v12?[[-300,290,740],[-300,295,600],[-300,300,470]]:[[-230,284,AZ],[-60,292,AZ],[90,300,AZ]]),...DUCT,[0,400,300],[0,400,120],[0,400,v12?-240:-80]]),'air',{speed:320,gap:40,r:6});
  });
  for(const c of v12?[1,3,5,8,10,12]:ALL){const s=K.bank(c)?1:-1,z=K.cylZ(c);flow('air',curve(v12?[[0,400,z],[s*28,372,z],[s*28,290,z],[s*30,250,z],[s*50,212,z],[s*72,196,z]]:[[205,322,z],[172,276,z],[132,236,z],[86,212,z],[50,204,z]]),'air',{speed:200,gap:44,r:5})}

  // ---------- fuel: tank, pump, lines, rail, injectors, vapour ----------
  const TZ=-1190,TY=120,RX=v12?-7:126,RY=v12?312:281,R0=v12?-268:-98;                 // RX, RY, R0: where the fuel rail runs and ends
  at(CAR,()=>{
  put('fuel-tank',box(620,170,330,46),'black',[0,TY,TZ]);for(const x of[-190,-20,150])put('fuel-tank',band(332,172,46,3,16).rotateY(PI/2),'black',[x,TY,TZ]);for(const x of[-255,215]){put('fuel-tank',band(336,176,48,4,34).rotateY(PI/2),'steel',[x,TY,TZ]);for(const q of[-1,1])put('fuel-tank',box(34,8,46,3),'steel',[x,TY+92,TZ+q*182])}
  put('fuel-level',new THREE.BoxGeometry(560,86,280),'fuel',[0,TY-36,TZ]).userData.part='fuel-tank';
  put('fuel-pump',cy(58,8,40),'steel',[-90,TY+89,TZ]);put('fuel-pump',lathe([[0,0],[46,0],[46,8],[40,14],[0,14]],40),'black',[-90,TY+92,TZ]);put('fuel-pump',many(cy(4,8,6),[0,1,2,3,4,5].map(i=>[52*Math.cos(i*PI/3),0,52*Math.sin(i*PI/3)])),'steel',[-90,TY+96,TZ]);put('fuel-pump',box(28,18,16,3),'dark',[-104,TY+114,TZ-14]);
  put('fuel-pump',lathe([[0,-58],[24,-58],[26,-54],[26,-38],[28,-36],[28,-30],[26,-28],[26,34],[28,36],[28,42],[22,50],[9,54],[9,66],[0,66]],36),'alu',[-90,TY-6,TZ]);put('fuel-pump',lathe([[0,-10],[36,-10],[38,-6],[38,6],[34,10],[0,10]],36),'white',[-90,TY-72,TZ]);put('fuel-pump',many(cy(3,150,10),[[-34,0,0],[34,0,0]]),'steel',[-90,TY+8,TZ]);
  put('fuel-level-sender',new THREE.CylinderGeometry(3,3,122,8),'steel',[-4,TY-14,TZ],[0,0,-1.153]);put('fuel-level-sender',box(34,20,26,8),'orange',[50,TY+13,TZ]);
  put('fuel-level-sender',box(16,40,14,3),'dark',[-66,TY-38,TZ]);
  pipe('filler-neck',[[240,TY+60,TZ],[330,TY+120,TZ],[400,TY+210,TZ+10],[440,TY+290,TZ+20]],27,'black',20);
  put('filler-neck',new THREE.CylinderGeometry(36,36,24,32),'dark',[450,TY+310,TZ+23],[0,0,-.42]);put('filler-neck',box(12,30,8,3),'white',[456,TY+326,TZ+24],[0,0,-.42]);
  put('fuel-filter',tz([[6,-82],[8,-80],[8,-62],[20,-58],[27,-52],[29,-50],[29,-44],[27,-42],[27,42],[29,44],[29,50],[27,52],[20,58],[8,62],[8,80],[6,82]]),'alu',[-90,-40,-820]);put('fuel-filter',band(56,56,27,3,22),'dark',[-90,-40,-820]);put('fuel-filter',box(10,34,22,3),'dark',[-90,2,-820]);put('fuel-filter',many(zc(10,10,10,6),[[0,0,-70],[0,0,70]]),'brass',[-90,-40,-820]);
  });
  const fl=pipe('fuel-lines',[...car([-90,TY+100,TZ],[-90,TY+112,TZ+70],[-90,TY+90,TZ+185],[-90,-20,TZ+215],[-90,-40,-875],[-90,-40,-820],[-90,-40,-765],[-90,-60,-600]),...(v12?[[-90,40,-440],[-60,240,-390],[-8,300,-330],[-7,312,-270]]:[[-330,20,60],[-260,180,-90],[-150,250,-190],[20,270,-200],[110,276,-150],[RX,RY,-104]])],6,'steel',10);
  for(const s of v12?[-1,1]:[1])put('fuel-rail',zc(6.5,6.5,v12?540:384,14),'steel',[v12?s*7:RX,RY,K.C]);
  put('fuel-rail',box(34,16,14,4),'steel',[v12?0:RX,RY,v12?272:284]);
  put('fuel-pressure-regulator',cy(14,22,22),'brass',[v12?0:RX,RY+22,R0]);put('fuel-pressure-regulator',cy(9,18,18),'steel',[v12?0:RX,RY+38,R0]);
  for(const c of ALL){const s=K.bank(c)?1:-1,g=new THREE.Group();if(v12)g.position.set(s*15,284,K.cylZ(c));else g.position.set(115,255,K.cylZ(c));g.rotation.z=v12?s*.42:-.42;root.add(g);
    put('fuel-injectors',cy(4.6,18,14),'steel',[0,18,0],null,g);put('fuel-injectors',cy(6.2,22,14),'green',[0,0,0],null,g);put('fuel-injectors',cy(3.2,14,12),'steel',[0,-17,0],null,g);put('fuel-injectors',box(9,8,9,2),'dark',[-s*5,7,0],null,g)}
  at(CAR,()=>{put('charcoal-canister',box(110,120,90,18),'dark',[-370,TY+20,TZ-10]);put('charcoal-canister',many(box(6,104,96,2),[-36,-18,0,18,36].map(x=>[x,0,0])),'dark',[-370,TY+20,TZ-10]);put('charcoal-canister',box(118,12,98,4),'black',[-370,TY+72,TZ-10]);put('charcoal-canister',many(cy(9,26,20),[[0,0,0],[0,0,40],[34,0,20]]),'dark',[-370,TY+86,TZ-10]);
  pipe('charcoal-canister',[[-240,TY+88,TZ-60],[-300,TY+130,TZ-50],[-370,TY+110,TZ-10],[-370,TY+80,TZ-10]],6,'rubber',10);
  });
  const [QX,QY,QZ]=v12?[-120,420,-330]:[0,344,-180];
  put('purge-valve',lathe([[0,-18],[17,-18],[19,-14],[19,12],[14,18],[0,18]],32),'dark',[QX,QY+4,QZ]);put('purge-valve',box(20,18,22,3),'black',[QX+24,QY+8,QZ]);put('purge-valve',zc(5,5,80,12),'dark',[QX,QY,QZ]);
  const pv=pipe('purge-valve',[...car([-370,TY+80,TZ+36],[-370,TY+60,-1000],[-250,-20,-800],[-220,60,-520]),...(v12?[[-160,360,-410],[-120,420,-370]]:[[-240,250,40],[-160,322,-190],[-70,340,-236],[QX,QY,QZ-40]])],5,'rubber',10);
  pipe('purge-valve',v12?[[-120,420,-290],[-110,424,-240],[-74,420,-200]]:[[QX,QY,QZ+40],[30,352,-96],[90,362,-78],[166,345,-70]],5,'rubber',10);anchors['purge-valve']=V(QX,QY,QZ);
  flow('fuel',fl,'fuel',{speed:190,gap:52,r:7.5});flow('fuel',curve([[RX,RY,R0],[RX,RY,270]]),'fuel',{speed:190,gap:44,r:7});
  for(const c of ALL){const s=K.bank(c)?1:-1,z=K.cylZ(c);flow('fuel',curve(v12?[[s*7,308,z],[s*21,270,z],[s*36,238,z],[s*58,206,z]]:[[RX,RY-4,z],[112,250,z],[96,226,z],[58,205,z]]),'fuel',{speed:120,gap:30,r:3})}
  flow('fuel',pv,'vapour',{speed:90,gap:80,r:5});

  // ---------- exhaust: down pipes, catalysts, resonators, silencer ----------
  const EO=v12?0:-160;                                                         // the V12 has two pipes side by side, the four has one down the middle
  at(CAR,()=>{for(const s of v12?[-1,1]:[1]){
    const X=s*196+EO;
    pipe('downpipe',[[X,18,-360],[X,14,-400],[(s*184+EO),-30,-450],[(s*170+EO),-66,-490]],21,'ex',24);
    {const p=[];for(let i=0;i<=60;i++)p.push([28+3.4*Math.cos(i*PI/3),-30+i]);put('flex-joint',tz([[21,-46],[29,-44],[29,-30],...p,[29,30],[29,44],[21,46]],40),'steel',[(s*166+EO),-75,-530]);}flange('downpipe',(s*168+EO),-72,-494,.72);
    pipe('exhaust-pipe',[[(s*166+EO),-75,-560],[(s*162+EO),-76,-620]],21,'ex',24);
    put('catalytic-converter',can(180,60,22,44,2),'cat',[(s*160+EO),-76,-748]);put('catalytic-converter',box(56,2,60,1),'steel',[(s*160+EO),-14.5,-748]);
    {const g=new THREE.CylinderGeometry(80,80,250,64,50,true,-1.2,2.4),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=1+.028*Math.sin(y*.26);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();put('heat-shields',g.rotateX(-PI/2),'alu',[(s*160+EO),-72,-750]);for(const q of[-1,1])put('heat-shields',box(22,3,200,1),'alu',[(s*160+EO)+q*84,-44,-750]);put('heat-shields',many(cy(5,6,6),[[-84,0,-80],[84,0,-80],[-84,0,80],[84,0,80]]),'steel',[(s*160+EO),-40,-750])}
    for(const [x,z]of[[(s*166+EO),-600],[(s*160+EO),-900]]){put('oxygen-sensors',lathe([[0,0],[9,0],[9,16],[7,18],[7,34],[4,40],[0,40]],24),'steel',[x,-46,z]);put('oxygen-sensors',cy(5,12,16),'black',[x,-2,z])}put('oxygen-sensors',cy(10,14,6),'brass',[(s*166+EO),-50,-600]);
    put('oxygen-sensors',cy(10,14,6),'brass',[(s*160+EO),-50,-900]);
    pipe('exhaust-pipe',[[(s*160+EO),-76,-878],[(s*160+EO),-78,-960]],21,'ex',24);
    put('resonator',can(170,44,21,20,3),'ex',[(s*160+EO),-80,-1050]);flange('exhaust-pipe',(s*160+EO),-78,-930,.72);
    pipe('exhaust-pipe',[[(s*160+EO),-80,-1144],[(s*160+EO),-80,-1300],[(s*170+EO),-60,-1400],[(s*170+EO),-40,-1470]],21,'ex',24);
    for(const q of[-26,26])put('tailpipe',tz([[19,-70],[24,-66],[26.5,-64],[26.5,-61],[24,-58],[21,50],[19,50],[19,-70]],40),'steel',[s*250+q*1.05,-40,-1705]);
    for(const z of[-930,-1230]){put('exhaust-hangers',new THREE.TorusGeometry(24,3.5,8,28),'steel',[(s*160+EO),-79,z]);put('exhaust-hangers',box(16,46,12,5),'rubber',[(s*160+EO),-32,z])}
    flow('exhaust',curve([...(v12?[[s*212,100,200],[X,30,110],[X,20,0]]:[[36,150,-300],[36,80,-340]]),[X,18,-360],[(s*184+EO),-30,-450],[(s*166+EO),-75,-530],[(s*160+EO),-76,-750],[(s*160+EO),-80,-1050],[(s*160+EO),-80,-1300],[(s*170+EO),-40,-1470],[s*230,-40,-1560],[s*250,-40,-1840]]),'exhaust',{speed:330,gap:58,r:9});
  }
  {const e=(w,q,k,d)=>extr(rr(w,q,k),d,3).rotateY(PI/2),M='muffler',O=[0,-40,-1560];put(M,e(176,126,62,690),'ex',O);for(const x of[-346,346])put(M,e(186,136,67,12),'ex',[x,-40,-1560]);for(const x of[-338,338])put(M,e(150,100,49,12),'ex',[x*1.045,-40,-1560]);for(let i=0;i<4;i++)put(M,e(181,131,64,16),'ex',[-210+i*140,-40,-1560]);put(M,box(660,3,8,1),'steel',[0,24,-1560]);for(const s of[-1,1])put(M,tz([[22,-14],[32,-10],[32,0],[24,4],[22,18]],32),'ex',[(s*170+EO),-40,-1466])}
  anchors['exhaust-pipe']=W(160+EO,-78,-1230);});

  // ---------- cooling: radiator, fan, pump, thermostat, hoses ----------
  const RZ=v12?640:296;at(CAR,()=>{
  const tubes=[];for(let i=0;i<34;i++)tubes.push(new THREE.BoxGeometry(520,4,26).translate(0,-66+i*12.2,0));put('radiator',merge(tubes),'alu',[0,0,RZ]);
  const fins=[];for(let i=0;i<86;i++)fins.push(new THREE.BoxGeometry(1.2,406,20).translate(-257+i*6.05,136,0));put('radiator',merge(fins),'fin',[0,0,RZ]);
  for(const s of[-1,1]){put('radiator',box(44,440,52,12),'black',[s*282,136,RZ]);put('radiator',many(box(50,5,58,2),[...Array(8)].map((_,i)=>[0,-175+i*50,0])),'black',[s*282,136,RZ]);put('radiator',box(22,14,20,4),'black',[s*282,-92,RZ]);put('radiator',new THREE.CylinderGeometry(24,24,26,32).rotateX(PI/2),'black',[s*282,s>0?-40:322,RZ-34])}for(const y of[-76,348])put('radiator',box(524,10,46,3),'alu',[0,y,RZ]);
  put('radiator-cap',lathe([[14,0],[18,0],[18,14],[26,16],[26,20],[14,20]],36),'brass',[282,354,RZ]);put('radiator-cap',lathe([[0,20],[28,20],[30,22],[30,28],[24,32],[12,33],[10,36],[0,36]],40),'steel',[282,354,RZ]);for(const q of[-1,1])put('radiator-cap',box(16,8,18,3),'steel',[282+q*32,379,RZ]);
  put('cooling-fan',extr((()=>{const s=poly([[-258,-196],[258,-196],[258,206],[-258,206]]);s.holes.push(new THREE.Path().absarc(0,0,176,0,PI*2,true));return s})(),16,2),'black',[0,130,RZ-34]).userData.part='fan-shroud';put('fan-shroud',tz([[176,-52],[182,-54],[184,-20],[200,-6],[200,0],[176,0]],72),'black',[0,130,RZ-34]);
  const fan=new THREE.Group();fan.position.set(0,130,RZ-46);up().add(fan);
  put('cooling-fan',tz([[0,-22],[34,-22],[44,-16],[48,-6],[48,18],[44,18],[42,-4],[0,-4]],48),'dark',null,null,fan,false);put('cooling-fan',tz([[166,-9],[171,-9],[171,11],[166,11],[166,-9]],80),'dark',null,null,fan,false);
  {const L=[],b=blade(44,168,52,74,-.42,.85,.42);for(let i=0;i<7;i++)L.push(b.clone().rotateZ(i/7*2*PI));put('cooling-fan',merge(L),'dark',null,null,fan,false)}
  spin.push({o:fan,speed:7});
  for(let i=0;i<4;i++){const a=i*PI/2+.4;put('fan-shroud',box(146,9,14,3),'black',[Math.cos(a)*109,130+Math.sin(a)*109,RZ-84],[0,0,a])}
  put('cooling-fan',tz([[0,-20],[30,-20],[36,-14],[36,12],[42,14],[42,18],[0,18]]),'steel',[0,130,RZ-88]);put('cooling-fan',box(20,16,12,3),'dark',[18,150,RZ-108]);
  });
  put('water-pump',tz([[0,-20],[52,-20],[54,-16],[54,-8],[42,-4],[30,8],[26,16],[0,16]]),'alu',[0,165,334]);put('water-pump',many(zc(8,8,14,20),[0,1,2,3,4,5].map(i=>[54*Math.cos(i*PI/3+.3),54*Math.sin(i*PI/3+.3),0])),'alu',[0,165,322]);put('water-pump',many(zc(6,6,6,6),[0,1,2,3,4,5].map(i=>[54*Math.cos(i*PI/3+.3),54*Math.sin(i*PI/3+.3),0])),'steel',[0,165,332]);const wp=new THREE.Group();wp.position.set(0,165,356);root.add(wp);
  {const q=[[0,-4],[20,-4],[24,-8],[40,-8],[46,-10]];for(let i=0;i<4;i++)q.push([46,-9+i*5],[43,-7+i*5],[46,-5+i*5]);q.push([46,10],[40,10],[38,2],[20,2],[18,6],[0,6]);put('water-pump',tz(q,48),'dark',null,null,wp,false)}for(let i=0;i<4;i++)put('water-pump',zc(5,5,4,6),'steel',[12*Math.cos(i*PI/2),12*Math.sin(i*PI/2),8],null,wp,false);
  spin.push({o:wp,ratio:66/46});
  const TS=new THREE.Group();if(!v12){TS.position.set(88,122,238);TS.rotation.y=PI/2}else TS.position.set(0,264,306);root.add(TS);
  put('thermostat',tz([[0,-24],[40,-24],[40,-17],[33,-15],[31,-4],[24,10],[21,30],[23,32],[23,36],[17,36],[0,36]]),'alu',null,null,TS);for(const q of[-1,1]){put('thermostat',zc(10,10,9,20),'alu',[q*42,0,-20],null,TS);put('thermostat',zc(6.5,6.5,8,6),'steel',[q*42,0,-12],null,TS)}put('thermostat',tz([[0,-26],[8,-26],[9,-8],[14,-4],[26,-3],[26,0],[0,0]]),'brass',[0,0,-24],null,TS);put('thermostat',(()=>{const c=[];for(let i=0;i<=70;i++){const a=i/70*2*PI*5;c.push(V(14*Math.cos(a),14*Math.sin(a),-4-i*.36))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),140,1.6,6)})(),'steel',[0,0,-24],null,TS);
  const top=pipe('radiator-hoses',v12?[[0,264,340],[0,268,400],[-60,300,450],[-180,322,520],[-268,322,600],[-282,322,626]]:[[120,122,238],[158,126,238],[206,152,232],[262,232,246],[316,302,300],[380,322,336],[442,322,336]],20,'rubber',20);
  const low=pipe('radiator-hoses',v12?[[282,-40,626],[270,-46,560],[190,-60,480],[80,60,430],[-46,120,400],[-52,160,360],[-36,165,338]]:[[442,-40,-228],[392,-46,-222],[332,-60,-120],[318,-66,120],[306,-60,320],[230,-30,412],[90,70,430],[-40,140,404],[-54,160,364],[-36,165,338]],20,'rubber',20);
  at(CAR,()=>{
  put('expansion-tank',box(120,110,100,22),'clear',[390,330,RZ-80]);put('expansion-tank',box(110,54,90,16),'coolant',[390,306,RZ-80]);put('expansion-tank',band(120,110,22,3,5),'white',[390,330,RZ-82]);{const q=[[0,0],[27,0]];q.push([28,3],[28,17],[25,21],[0,21]);put('expansion-tank',lathe(q,40),'blue',[390,390,RZ-80]);put('expansion-tank',many(box(3,14,3,1),[...Array(20)].map((_,i)=>[28.5*Math.cos(i*PI/10),0,28.5*Math.sin(i*PI/10)])),'blue',[390,400,RZ-80]);put('expansion-tank',cy(20,10,28),'white',[390,386,RZ-80])}put('expansion-tank',many(box(30,2.5,2,1),[[0,0,0],[0,-34,0]]),'dark',[390,346,RZ-29]);for(const q of[-1,1])put('expansion-tank',box(16,16,8,3),'white',[390+q*66,372,RZ-80]);
  pipe('expansion-tank',[[300,366,RZ],[340,385,RZ-20],[380,384,RZ-55]],6,'rubber',10);anchors['expansion-tank']=W(390,340,RZ-80);
  });
  for(const b of K.BANKS)for(let i=0;i<K.P;i++){const o=put('water-jacket',new THREE.CylinderGeometry(43.5,43.5,74,36,1,true),'coolant',[0,136,K.cylZ(i+1+K.P*b)],null,banks[b])}
  sensor('coolant-temp-sensor',v12?[34,268,312]:[72,150,180],[0,0,-PI/2],.9);
  at(CAR,()=>{for(let i=0;i<5;i++){const y=-40+i*88;flow('cooling',curve([[-262,y+20,RZ+16],[-240,y,RZ+16],[240,y,RZ+16],[262,y-10,RZ+16]]),'cooldown',{speed:120,gap:60,r:7})}});
  flow('cooling',top,'hot',{speed:190,gap:50,r:12,skin:22});flow('cooling',low,'cold',{speed:190,gap:50,r:12,skin:22});
  for(const s of[-1,1])flow('cooling',curve(v12?[[0,165,330],[s*30,120,290],[s*64,110,200],[s*64,112,-230],[s*92,170,-240],[s*92,190,200],[s*50,240,290],[0,262,318]]:[[0,165,330],[s*30,120,290],[s*50,110,250],[s*50,112,-60],[s*50,186,-80],[s*50,190,200],[60,150,236],[104,122,238]]),'warmup',{speed:190,gap:46,r:7});

  // ---------- oil: pump, pickup, filter, galleries, level ----------
  put('engine-oil',new THREE.BoxGeometry(136,24,K.LEN-28),'oil',[0,-88,K.C]);
  put('oil-pump',extr(poly(hull([...circ(-17,0,25),...circ(17,0,25)])),46,3),'alu',[0,-66,238]);put('oil-pump',extr(poly(hull([...circ(-17,0,31),...circ(17,0,31)])),6,1.5),'alu',[0,-66,216]);put('oil-pump',many(zc(4.5,4.5,6,6),[[-40,18,0],[40,18,0],[-40,-18,0],[40,-18,0]].map(q=>[q[0]*.86,q[1],0])),'steel',[0,-66,221]);
  const gears=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*15,-66,266);root.add(g);const pts=[];for(let i=0;i<40;i++){const a=i/40*2*PI,r=i%4<2?17.5:12.5;pts.push([r*Math.cos(a),r*Math.sin(a)])}
    put('oil-pump',extr(poly(pts),8),'steel',null,null,g,false);spin.push({o:g,ratio:s*.9});return g});
  pipe('oil-pickup',[[0,-74,216],[0,-84,170],[0,-92,110]],8,'steel',12);put('oil-pickup',new THREE.CylinderGeometry(16,30,12,28),'steel',[0,-95,104]);
  put('oil-filter',tz([[0,-52],[24,-52],[32,-49],[37,-42],[38,-36],[38,34],[40,36],[40,42],[37,44],[0,44]],48),'red',[-142,-60,226]);put('oil-filter',many(new THREE.BoxGeometry(5,3,18),[...Array(16)].map((_,i)=>[36.5*Math.cos(i*PI/8),36.5*Math.sin(i*PI/8),-40])),'red',[-142,-60,226]);put('oil-filter',tz([[24,0],[33,0],[34,3],[33,6],[24,6]],40),'rubber',[-142,-60,269]);put('oil-filter',tz([[0,0],[42,0],[44,3],[44,10],[30,16],[0,16]],40),'alu',[-142,-60,275]);put('oil-filter',box(60,30,30,8),'alu',[-100,-58,276]);
  pipe('oil-galleries',[[-30,-62,250],[-60,-60,256],[-96,-58,262]],7,'copper',10);
  // the main gallery runs the length of the block: between the banks of a V, down the side of a four
  const [GX,GY]=v12?[0,84]:[-76,44],Gb=K.B-300,MB=[270,...K.PINPH.map((_,i)=>K.pinZ(i)-45)];
  pipe('oil-galleries',v12?[[-100,-46,250],[-80,20,262],[-30,70,264],[0,84,250]]:[[-100,-46,250],[-100,-10,256],[-88,30,256],[GX,GY,246]],7,'copper',10);
  pipe('oil-galleries',[[GX,GY,262],[GX,GY,K.C],[GX,GY,Gb]],7,'copper',10);
  for(const z of MB)pipe('oil-galleries',v12?[[0,84,z],[0,60,z],[0,30,z]]:[[GX,GY,z],[-52,28,z],[-26,12,z]],4,'copper',8);
  for(const s of[-1,1])pipe('oil-galleries',v12?[[0,84,-300],[s*50,140,-298],[s*130,252,-292]]:[[GX,GY,Gb],[-78,130,Gb+4],[s*40-20,226,Gb+6],[s*K.CAMU,250,Gb+10]],5,'copper',8);
  anchors['oil-galleries']=V(GX,GY,60);
  put('drain-plug',lathe([[0,0],[13,0],[13,9],[0,9]],6),'brass',[40,-126,-60]);put('drain-plug',lathe([[0,0],[17,0],[17,3],[0,3]],32),'copper',[40,-117,-60]);{const q=[[0,0]];for(let i=0;i<6;i++)q.push([10,i*3.2],[8.4,i*3.2+1.6]);q.push([8.4,20],[0,20]);put('drain-plug',lathe(q,24),'steel',[40,-114,-60])}
  pipe('dipstick',v12?[[118,-70,-120],[134,20,-128],[186,150,-150],[206,196,-160]]:[[92,-66,2],[110,10,2],[190,150,0],[276,250,0],[290,350,0]],4.5,'steel',10);put('dipstick',new THREE.TorusGeometry(13,3.5,8,24),'yellow',v12?[211,214,-162]:[291,366,0]);
  {const p=v12?E.w(1,-67,330):[67,330];const g=new THREE.Group();g.position.set(p[0],p[1],v12?-215:-45);g.rotation.z=v12?-K.ALPHA[1]*K.RAD:0;root.add(g);put('oil-filler-cap',lathe([[0,-12],[17,-12],[17,-2],[27,-2],[28,1],[28,12],[25,15],[0,15]],40),'dark',null,null,g);put('oil-filler-cap',box(44,13,11,4),'dark',[0,18,0],null,g);put('oil-filler-cap',many(box(4,11,4,1),[...Array(16)].map((_,i)=>[28*Math.cos(i*PI/8),6,28*Math.sin(i*PI/8)])),'dark',null,null,g)}
  const PC=v12?[-96,330,-215]:[67,336,205];put('pcv-valve',lathe([[0,-16],[8,-16],[9,-10],[13,-9],[13,-4],[10,-3],[10,10],[7,13],[7,18],[0,18]],28),'dark',PC);pipe('pcv-valve',v12?[[-96,344,-215],[-96,392,-220],[-72,404,-225]]:[[67,350,205],[72,386,205],[130,392,205],[178,362,205]],7,'rubber',12);anchors['pcv-valve']=V(PC[0],PC[1]+5,PC[2]);
  sensor('oil-pressure-sensor',[-96,-36,276]);
  flow('oil',curve([[0,-94,104],[0,-84,170],[0,-72,225],[-40,-62,252],[-96,-58,262],[-142,-60,226],[-104,-46,250],...(v12?[[-80,20,262],[-30,70,264]]:[[-100,-10,256],[-88,30,256]]),[GX,GY,250],[GX,GY,K.C],[GX,GY,Gb]]),'oil',{speed:130,gap:34,r:9.5});
  for(const z of MB){flow('oil',curve([[GX,GY,z],[v12?0:-30,v12?30:14,z],[14,-10,z],[20,-84,z]]),'oil',{speed:90,gap:36,r:6})}
  for(const s of[-1,1])flow('oil',curve(v12?[[0,84,-300],[s*50,140,-298],[s*130,252,-292],[s*150,250,0],[s*150,240,240],[s*110,120,240],[s*70,-80,200]]:[[GX,GY,Gb],[-78,130,Gb+4],[s*40-20,226,Gb+6],[s*K.CAMU,254,Gb+16],[s*K.CAMU,254,90],[s*K.CAMU,246,250],[s*62,120,262],[s*60,-80,200]]),'oil',{speed:140,gap:46,r:6.5});

  // ---------- accessory belt, alternator ----------
  const AL=[232,64],TP=[-128,66];
  {const r=[...circ(0,0,67),...circ(0,165,49),...circ(...AL,31),...circ(...TP,27)],r2=[...circ(0,0,71.5),...circ(0,165,53.5),...circ(...AL,35.5),...circ(...TP,31.5)];
    const s=poly(hull(r2));s.holes.push(new THREE.Path(hull(r).map(p=>new THREE.Vector2(...p))));put('accessory-belt',extr(s,19),'rubber',[0,0,356])}
  const alt=new THREE.Group();alt.position.set(...AL,356);root.add(alt);put('alternator',zc(30,30,20),'dark',null,null,alt,false);put('alternator',zc(8,8,26,6),'steel',null,null,alt,false);
  for(let i=0;i<10;i++){const a=i/10*2*PI;put('alternator',new THREE.BoxGeometry(20,4,5),'steel',[24*Math.cos(a),24*Math.sin(a),-20],[0,0,a+.5],alt,false)}
  put('alternator',zc(46,46,22),'alu',[...AL,322]);put('alternator',zc(46,46,22),'alu',[...AL,278]);put('alternator',zc(44,44,24),'copper',[...AL,300]);
  {const L=[];for(let i=0;i<20;i++)L.push(new THREE.BoxGeometry(4,9,14).translate(0,46,0).rotateZ(i/20*PI*2));const g=merge(L);for(const z of[322,278])put('alternator',g,'dark',[...AL,z]);put('alternator',many(zc(4,4,66,10),[0,1,2,3].map(i=>[47*Math.cos(i*PI/2+.6),47*Math.sin(i*PI/2+.6),0])),'steel',[...AL,300])}
  put('voltage-regulator',box(48,34,16,4),'dark',[AL[0],AL[1]+6,262]);
  put('alternator',box(70,16,40,4),'alu',[AL[0]-66,AL[1]-28,296]);
  spin.push({o:alt,ratio:66/30});
  const ten=new THREE.Group();ten.position.set(...TP,356);root.add(ten);put('belt-tensioner',zc(26,26,20),'black',null,null,ten,false);for(let i=0;i<5;i++)put('belt-tensioner',zc(3.5,3.5,3,10),'steel',[15*Math.cos(i*1.257),15*Math.sin(i*1.257),11],null,ten,false);
  put('belt-tensioner',box(22,78,14,6),'alu',[TP[0]+14,TP[1]-24,338],[0,0,.5]);spin.push({o:ten,ratio:66/26});

  // ---------- starting and power ----------
  const [BX,BZ,FX,FZ]=v12?[430,330,430,60]:[-130,-560,100,-560];                       // battery and fuse box
  put('battery',box(170,150,250,8),'black',[BX,105,BZ]);put('battery',box(182,14,262,5),'black',[BX,176,BZ]);put('battery',box(170,18,248,7),'dark',[BX,189,BZ]);put('battery',many(new THREE.BoxGeometry(3,106,5),[...Array(12)].flatMap((_,i)=>[[86,0,-110+i*20],[-86,0,-110+i*20]])),'black',[BX,96,BZ]);put('battery',box(2,62,150,.8),'white',[BX+88,104,BZ]);put('battery',many(cy(9,4,20),[0,1,2,3,4,5].map(i=>[0,0,i*36])),'black',[BX+30,199,BZ-90]);
  {const c=curve([[BX+40,196,BZ-100],[BX+48,206,BZ-70],[BX+48,208,BZ+70],[BX+40,196,BZ+100]]);put('battery',new THREE.TubeGeometry(c,40,4,10),'dark')}
  for(let i=0;i<6;i++)for(let j=0;j<7;j++)put('battery-cells',new THREE.BoxGeometry(136,110,2),j%2?'copper':'fin',[BX,100,BZ-100+i*40-11+j*3.6]);
  put('battery-tray',box(196,14,276,5),'steel',[BX,22,BZ]);put('battery-tray',box(200,8,18,3),'steel',[BX,201,BZ-40]);for(const s of[-1,1])put('battery-tray',cy(4,180,10),'steel',[BX+s*96,112,BZ-40]);
  for(const [z,mt]of[[92,'red'],[-98,'dark']]){put('battery-terminals',lathe([[0,0],[11,0],[9.5,22],[0,22]],24),'steel',[BX-50,196,BZ+z]);put('battery-terminals',extr((()=>{const s=poly(hull([...circ(0,0,17),...circ(26,0,10)]));s.holes.push(new THREE.Path().absarc(0,0,10,0,PI*2,true));return s})(),13,2).rotateX(-PI/2),mt,[BX-50,207,BZ+z],[0,z>0?PI/2:-PI/2,0]);put('battery-terminals',zc(4,4,34,6).rotateY(PI/2),'steel',[BX-50,207,BZ+z-Math.sign(z)*20])}
  put('fuse-box',box(150,44,210,8),'dark',[FX,80,FZ]);put('fuse-box',box(154,30,214,8),'clear',[FX,116,FZ]);
  const fc=['red','blue','yellow','green','orange'];for(let i=0;i<4;i++)for(let j=0;j<9;j++)put('fuses',box(9,14,5,1.5),fc[(i*2+j)%5],[FX-56+i*17,109,FZ-86+j*13]);
  for(let i=0;i<5;i++)put('relays',box(30,28,30,3),i%2?'black':'white',[FX+36,116,FZ-80+i*36]);
  put('main-fuse',box(40,26,60,5),'red',[BX-50,222,BZ+34]);
  const P1=[[BX-50,214,BZ+92],[BX-50,226,BZ+60],[BX-50,226,BZ+8],...(v12?[[BX-80,190,BZ-90],[BX-90,130,190],[BX-60,100,160]]:[[-140,236,-580],[-60,210,-560],[-4,140,-540],[30,100,-530]])],P2=v12?[[BX-50,212,BZ-98],[BX-90,180,BZ-120],[310,40,190],[200,-20,130],[104,0,96]]:[[BX-50,212,BZ-98],[-240,170,-640],[-250,60,-500],[-190,0,-260],[-104,0,-60]];
  pipe('positive-cable',P1,9,'red',12);
  const st=pipe('positive-cable',v12?[[BX-76,86,60],[320,20,20],[270,-50,-60],[200,-70,-190],[146,-38,-230]]:[[120,86,-452],[170,20,-390],[214,-30,-260],[200,-40,-100],[146,-38,-50]],9,'red',12);
  const chg=pipe('positive-cable',[[AL[0]+20,AL[1]+10,254],...(v12?[[300,40,220],[340,60,150],[BX-76,84,110]]:[[284,60,180],[290,30,-60],[250,40,-320],[176,84,-480]])],8,'red',12);
  pipe('ground-cable',P2,9,'rubber',12);
  put('ground-cable',box(20,26,26,4),'brass',v12?[100,0,96]:[-100,0,-60]);
  put('ground-cable',box(30,5,40,2),'steel',[BX+70,10,BZ-160]);pipe('ground-cable',[[BX-50,212,BZ-98],[BX-94,130,BZ-140],[BX-40,14,BZ-154],[BX+66,14,BZ-160]],8,'rubber',12);
  put('starter-motor',tz([[0,-66],[14,-66],[16,-60],[30,-58],[34,-54],[34,-48],[33,-46],[33,40],[36,42],[36,52],[33,54],[22,78],[0,78]]),'black',[128,-74,K.B-226],[0,PI,0]);put('starter-motor',many(zc(3.5,3.5,122,10),[[-25,-25,0],[25,25,0]]),'steel',[128,-74,K.B-216]);put('starter-motor',extr((()=>{const s=poly(hull([...circ(0,0,38),...circ(-48,-14,12),...circ(40,34,12)]));for(const [x,y]of[[-48,-14],[40,34]])s.holes.push(new THREE.Path().absarc(x,y,6,0,PI*2,true));return s})(),11,1.5),'alu',[128,-74,K.B-276]);
  put('starter-solenoid',tz([[0,-40],[16,-40],[18,-36],[18,24],[20,26],[20,32],[15,38],[0,38]]),'steel',[146,-26,K.B-232]);put('starter-solenoid',tz([[0,0],[17,0],[17,8],[14,12],[0,12]]),'black',[146,-26,K.B-192]);for(const [x,y]of[[-8,5],[8,5]]){put('starter-solenoid',zc(3.5,3.5,20,12),'copper',[146+x,-26+y,K.B-174]);put('starter-solenoid',zc(6,6,5,6),'brass',[146+x,-26+y,K.B-172])}
  {const p=[];for(let i=0;i<44;i++){const a=i/44*2*PI,r=i%4<2?17:12;p.push([r*Math.cos(a),r*Math.sin(a)])}put('starter-motor',extr(poly(p),16),'brass',[128,-74,K.B-306])}
  at(CAR,()=>{put('ignition-switch',cy(26,14,36),'dark',[-330,250,-560],[PI/2-.3,0,0]);{const g=new THREE.Group();g.position.set(-330,250,-560);g.rotation.x=-.3;up().add(g);put('ignition-switch',tz([[0,-46],[15,-46],[18,-42],[18,4],[24,6],[24,12],[19,16],[0,16]]).rotateY(PI),'steel',null,null,g);put('ignition-switch',new THREE.BoxGeometry(2.4,9,34),'brass',[0,0,-30],null,g);put('ignition-switch',box(9,34,30,4),'red',[0,0,-60],null,g);put('ignition-switch',new THREE.TorusGeometry(11,1.6,8,28).rotateX(.5),'steel',[0,-14,-76],null,g)}
  });
  flow('electric',curve(P1),'amp',{speed:260,gap:42,r:11,skin:11});
  flow('electric',st,'amp',{speed:260,gap:42,r:11,skin:11});flow('electric',chg,'amp',{speed:260,gap:42,r:10,skin:11});
  flow('electric',curve(P2.slice().reverse()),'ampback',{speed:260,gap:42,r:11,skin:11});

  // ---------- engine computer, sensors, harness ----------
  const EC=v12?[430,200,-160]:[330,190,-560];
  put('ecu',box(150,40,190,6),'alu',EC);for(let i=0;i<9;i++)put('ecu',new THREE.BoxGeometry(130,14,5),'alu',[EC[0],EC[1]+26,EC[2]-72+i*18]);
  for(const q of[-32,32]){put('ecu',box(26,30,56,4),'dark',[EC[0]-84,EC[1],EC[2]+q]);put('ecu',box(10,8,40,2),'black',[EC[0]-86,EC[1]+18,EC[2]+q])}for(const [x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]]){put('ecu',box(24,6,22,3),'alu',[EC[0]+x*52,EC[1]-16,EC[2]+z*102]);put('ecu',cy(6,6,6),'steel',[EC[0]+x*52,EC[1]-10,EC[2]+z*105])}
  {const g=new THREE.Group();g.position.set(-72,-52,348);g.rotation.z=.9;root.add(g);put('crank-sensor',lathe([[0,-26],[9,-26],[9,-4],[11,-3],[11,0],[9,1],[9,4],[0,4]],28),'dark',null,null,g);put('crank-sensor',extr((()=>{const q=poly(hull([...circ(0,0,13),...circ(24,0,9)]));q.holes.push(new THREE.Path().absarc(24,0,5,0,PI*2,true));return q})(),6,1).rotateX(-PI/2),'dark',[0,4,0],null,g);put('crank-sensor',cy(4.5,14,6),'steel',[24,8,0],null,g);put('crank-sensor',box(17,24,14,3),'dark',[-3,18,0],[0,0,.35],g)}
  {const p=E.w(0,67,300);const g=new THREE.Group();g.position.set(p[0],p[1],346);g.rotation.x=PI/2;root.add(g);put('cam-sensor',lathe([[0,-26],[9,-26],[9,-4],[11,-3],[11,0],[9,1],[9,4],[0,4]],28),'dark',null,null,g);put('cam-sensor',extr((()=>{const q=poly(hull([...circ(0,0,13),...circ(24,0,9)]));q.holes.push(new THREE.Path().absarc(24,0,5,0,PI*2,true));return q})(),6,1).rotateX(-PI/2),'dark',[0,4,0],null,g);put('cam-sensor',cy(4.5,12,6),'steel',[24,8,0],null,g);put('cam-sensor',box(17,26,14,3),'dark',[0,18,-4],[-.5,0,0],g)}
  at(AIR,()=>{put('throttle-position-sensor',lathe([[0,-7],[19,-7],[20,-5],[20,5],[15,8],[0,8]],36).rotateZ(-PI/2),'orange',[90,400,302]);for(const q of[-1,1]){put('throttle-position-sensor',box(8,13,13,3),'orange',[86,400+q*21,302]);put('throttle-position-sensor',new THREE.CylinderGeometry(4,4,6,6).rotateZ(PI/2),'steel',[92,400+q*22,302])}put('throttle-position-sensor',box(15,14,24,3),'dark',[92,400,324]);});
  const KN=new THREE.Group();if(v12)KN.position.set(0,118,-60);else{KN.position.set(70,112,45);KN.rotation.z=-PI/2}root.add(KN);
  put('knock-sensor',lathe([[7,-8],[17,-8],[18,-6],[18,6],[14,10],[7,10],[7,-8]],36),'dark',[0,0,0],null,KN);put('knock-sensor',cy(9,6,6),'steel',[0,13,0],null,KN);put('knock-sensor',cy(5,22,12),'steel',[0,6,0],null,KN);put('knock-sensor',box(30,14,15,3),'dark',[28,2,0],null,KN);
  sensor('fuel-pressure-sensor',[v12?0:RX,RY+14,250],null,.85);
  at(CAR,()=>{
  {const g=new THREE.Group();g.position.set(-330,20,-650);g.rotation.x=.5;up().add(g);put('accelerator-pedal',box(54,110,9,4),'black',null,null,g);put('accelerator-pedal',many(box(46,5,5,2),[...Array(7)].map((_,i)=>[0,-42+i*14,0])),'rubber',[0,0,-6],null,g)}pipe('accelerator-pedal',[[-330,30,-640],[-330,80,-612],[-330,140,-596]],7,'steel',10);put('accelerator-pedal',box(52,64,46,10),'dark',[-330,146,-580]);put('accelerator-pedal',new THREE.CylinderGeometry(20,20,60,32).rotateZ(PI/2),'dark',[-330,140,-596]);put('accelerator-pedal',box(78,86,8,5),'dark',[-330,150,-556]);for(const [x,y]of[[-31,184],[31,184],[-31,116],[31,116]])put('accelerator-pedal',zc(6,6,12,6),'steel',[-330+x,y,-562]);put('accelerator-pedal',box(26,18,24,4),'black',[-330,184,-574]);
  {const q=(w0,w1,y)=>poly([[-w0,-y],[w0,-y],[w1,y],[-w1,y]]),o=q(27,34,13);o.holes.push(new THREE.Path(q(23,30,10).getPoints().reverse()));put('obd-port',extr(o,34,1),'dark',[-200,150,-642]);put('obd-port',extr(q(22,29,9.6),20,.2),'blue',[-200,150,-632]);put('obd-port',many(box(3,4,3,.5),[...Array(8)].flatMap((_,i)=>[[-19+i*5.4,4,0],[-19+i*5.4,-4.5,0]])),'brass',[-200,150,-643]);put('obd-port',box(90,8,16,3),'dark',[-200,166,-640])}
  });
  const eIn=[EC[0]-98,EC[1],EC[2]],hub=v12?[250,340,-120]:[96,392,-150];
  const wires=v12?[[[90,416,302],[150,420,240]],[[0,456,-150],[90,452,-140]],[[-232,488,368],[-120,470,330],[110,460,250]],[[-140,482,364],[-60,476,330],[110,460,250]],[[58,268,318],[150,350,290],[200,400,200]],
    [[-90,268,376],[-60,330,372],[60,380,350],[180,420,240]],[[-72,-40,356],[-160,60,380],[-190,240,372],[-110,440,340],[120,462,250]],[[0,132,-60],[0,170,-316],[120,330,-330],[200,350,-220]],[[0,352,250],[60,372,290],[170,420,230]],
    [[-96,-4,276],[-170,60,330],[-196,240,360],[-116,446,336],[120,466,246]],[[166,-24,-600],[250,40,-520],[300,160,-330]],[[-166,-24,-600],[0,40,-520],[250,130,-400],[310,190,-300]],[[160,-24,-900],[260,40,-700],[300,160,-330]],
    [[-330,176,-574],[-200,240,-540],[200,280,-420],[290,250,-300]],[[-200,150,-624],[-100,230,-560],[210,270,-420],[290,240,-290]]]:
    [[[113,330,-150],[104,366,-150]],[[205,382,160],[150,400,80]],[[77,412,-200],[84,412,-180]],[[147,404,-190],[120,410,-170]],[[116,150,180],[140,230,160],[150,380,60]],
    [[67,330,370],[20,372,330],[0,372,160],[40,392,0]],[[-72,-40,356],[-150,60,372],[-120,260,372],[-40,372,330],[-6,376,100],[40,396,-60]],[[92,112,45],[120,180,0],[140,380,-40]],[[RX,322,250],[140,392,150],[110,400,0]],
    [[-96,-4,276],[-130,90,340],[-110,270,350],[-30,368,300],[0,380,60],[50,396,-80]],...[[[6,-24,-600],[-60,60,-560],[-60,300,-420]],[[0,-24,-900],[-100,80,-760],[-140,300,-560]]].map(w=>[...car(...w),[-60,372,-300],[100,330,-400]]),
    ...[[[-330,176,-574],[-200,240,-540]],[[-200,150,-624],[-100,230,-560]]].map(w=>[...car(...w),[-150,350,-330],[80,340,-420]])];
  wires.forEach((w,i)=>{const via=i<10?[hub]:[];const c=pipe('engine-harness',[...w,...via,eIn],3.2,['black','blue','yellow','green','orange'][i%5],7);flow('control',c,'signal',{speed:300,gap:150,r:7,skin:4})});
  pipe('engine-harness',[hub,v12?[320,280,-140]:[190,320,-360],eIn],10,'rubber',12);anchors['engine-harness']=V(...hub);
  for(const b of K.BANKS){const s=b?1:-1,p=E.w(b,0,294);pipe('engine-harness',v12?[[p[0],p[1],225],[p[0],p[1]+3,0],[p[0],p[1]+3,-260],[s*110,370,-310],[180,372,-200],hub]:[[0,302,225],[0,305,100],[0,305,-50],[20,340,-110],hub],5,'rubber',8)}
  for(const c of ALL){const p=E.w(K.bank(c),0,292);flow('spark',curve(v12?[hub,[150,372,-250],[K.bank(c)?120:-120,360,-300],[p[0],p[1],K.cylZ(c)]]:[hub,[20,340,-110],[0,312,-60],[0,310,K.cylZ(c)-12],[0,296,K.cylZ(c)]]),'signal',{speed:500,gap:400,r:6})}

  // ---------- mounts ----------
  const ZM=v12?40:140;
  for(const s of[-1,1]){put('engine-mounts',box(40,54,70,6),'alu',[s*112,-6,ZM]);put('engine-mounts',cy(28,40,28),'rubber',[s*140,-44,ZM]);put('engine-mounts',box(76,8,76,3),'steel',[s*140,-68,ZM])}
  {const p=E.w(0,-66,130);anchors['timing-chain']=V(p[0],p[1],300);anchors['accessory-belt']=V(130,-17,356)}
  return{flows,spin,anchors,plate};
}

// Join parts that never move into one mesh per part and material, so phones have far fewer things to draw.
export function mergeStill(E){
  const {meshes,root,h}=E;root.updateMatrixWorld(true);const by=new Map(),keep=[];
  for(const o of meshes){if(!o.userData.still){keep.push(o);continue}
    const k=o.userData.part+'|'+o.userData.g+'|'+o.material.uuid;(by.get(k)||by.set(k,[]).get(k)).push(o)}
  for(const list of by.values()){const f=list[0];const g=h.merge(list.map(o=>{const c=o.geometry.clone();c.applyMatrix4(o.matrixWorld);return c}));
    list.forEach(o=>o.parent.remove(o));const n=new THREE.Mesh(g,f.material);n.userData=f.userData;n.userData.many=list.length;root.add(n);keep.push(n)}
  E.meshes=keep;return keep;
}
