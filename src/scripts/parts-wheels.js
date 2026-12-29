// Brakes, ABS, tyres and wheels. The left front wheel is taken off to show the brake; a cut-open tyre stands in for the tyre page.
import * as THREE from 'three';
export default function({kit,model,pieces}){const {put,box,cyl,tube,ring,group,both,flow,V,PI,H}=kit;
  const spin=[],gap=[];
  model.wheels.forEach((w,i)=>{const s=i%2?-1:1,f=i>1,z=f?1484:-1316,r=f?190:172,d=group([s*930,384,z]),fix=group([s*930,384,z]);spin.push(d);
    for(const q of f?[-9,9]:[0]){const sh=new THREE.Shape();sh.absarc(0,0,r,0,PI*2);const h=new THREE.Path();h.absarc(0,0,92,0,PI*2,true);sh.holes.push(h);if(f)for(let k=0;k<30;k++){const a=k/30*2*PI,o=new THREE.Path();const rr=[112,136,160][k%3];o.absarc(rr*Math.cos(a),rr*Math.sin(a),5,0,PI*2,true);sh.holes.push(o)}put('disc',new THREE.ExtrudeGeometry(sh,{depth:7,bevelEnabled:false,curveSegments:60}).translate(0,0,-3.5).rotateY(H),'steel',[q,0,0],null,d)}
    if(f)for(let k=0;k<36;k++){const a=k/36*2*PI;put('disc',new THREE.BoxGeometry(12,86,4),'iron',[0,140*Math.cos(a),140*Math.sin(a)],[a,0,0],d)}
    put('disc',cyl(94,34,'x'),'dark',[s*14,0,0],null,d);for(let k=0;k<5;k++){const a=k/5*2*PI;put('wheel-nuts',cyl(9,46,'x',12),'steel',[s*48,57*Math.cos(a),57*Math.sin(a)],null,d);put('wheel-nuts',cyl(14,20,'x',6),'brass',[s*76,57*Math.cos(a),57*Math.sin(a)],null,d)}
    // caliper as an arch over the disc, on the rear side of the wheel
    const arch=(a0,a1,r0,r1,w)=>{const sh=new THREE.Shape();sh.absarc(0,0,r1,a0,a1);sh.absarc(0,0,r0,a1,a0,true);return new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:true,bevelSize:4,bevelThickness:4,bevelSegments:2,curveSegments:24}).translate(0,0,-w/2).rotateY(-H)},A0=PI-.5,A1=PI+.5;
    for(const q of[-1,1]){put('caliper',arch(A0,A1,r-78,r+18,26),'red',[q*46,0,0],null,fix);const p=group([0,0,0],fix);put('brake-pads',arch(A0+.1,A1-.1,r-62,r-6,8),'brass',[q*20,0,0],null,p);put('brake-pads',arch(A0+.06,A1-.06,r-66,r-2,5),'dark',[q*28,0,0],null,p);gap.push([p,q])}
    put('caliper',arch(A0,A0+.24,r+4,r+24,92),'red',null,null,fix);put('caliper',arch(A1-.24,A1,r+4,r+24,92),'red',null,null,fix);for(const q of[-.24,.24])put('caliper',cyl(20,20,'x'),'steel',[-s*66,-(r-34)*Math.sin(q),-(r-34)*Math.cos(q)],null,fix);
    put('tone-ring',(()=>{const g=[];for(let k=0;k<40;k++){const a=k/40*2*PI;g.push(new THREE.BoxGeometry(12,9,7).translate(0,74,0).rotateX(a))}g.push(ring(66,6,'x',40));return kit.merge(g.map(x=>x.toNonIndexed()))})(),'brass',[-s*62,0,0],null,d);
    put('wheel-speed-sensor',box(18,52,20,5),'blue',[-s*62,118,0],null,fix);tube('wheel-speed-sensor',[[s*868,530,z],[s*760,580,z],[s*620,540,z+(f?-120:120)],[s*330,470,f?1200:-900],[-200,520,1290]],5,'blue');
    if(!f){put('parking-brake',box(70,80,90,12),'dark',[-s*108,-30,-r+20],null,fix);tube('parking-brake',[[s*800,360,z-150],[s*600,300,z-60],[s*300,220,-900],[0,230,-300]],6,'dark')}
    const y=f?1240:-1130;tube('brake-lines',f?[[-300,560,1350],[s*300,520,1330],[s*640,470,1380],[s*760,440,1330],[s*868,384,1330]]:[[-330,520,1330],[-300,180,1100],[-300,150,0],[s*300,170,-800],[s*640,300,-1230],[s*760,380,-1440],[s*868,384,-1470]],8,'orange');
    flow(['brakes'],kit.meshes[kit.meshes.length-1].userData.curve,'brake',{speed:300,gap:150,r:15})});
  // pedal, booster, cylinder and ABS in front of the driver, who sits in the middle of this car
  const ped=group([-70,620,1290]);put('brake-pedal',box(20,300,14,4),'steel',[0,-150,0],[.12,0,0],ped);put('brake-pedal',box(84,64,16,6),'rubber',[0,-300,-34],[.25,0,0],ped);
  put('brake-pedal',box(64,56,120,8),'dark',[-70,632,1340]);put('brake-pedal',cyl(9,84,'x'),'steel',[-70,620,1290]);
  const rod=put('brake-booster',cyl(9,120,'z'),'steel',[-70,540,1330]);put('brake-booster',cyl(120,70,'z',50),'dark',[-70,540,1430]);put('brake-booster',cyl(108,30,'z',50),'black',[-70,540,1480]);
  put('master-cylinder',cyl(30,170,'z'),'alu',[-70,540,1575]);put(['brake-fluid','master-cylinder'],box(90,70,130,16),'clear',[-70,610,1570]);put('brake-fluid',box(82,36,122,12),'yellow',[-70,592,1570]);put('master-cylinder',cyl(28,16),'black',[-70,652,1570]);
  tube('brake-lines',[[-70,530,1660],[-140,480,1640],[-260,500,1500],[-300,560,1400]],8,'orange');tube('brake-lines',[[-40,530,1610],[-150,440,1600],[-300,470,1480],[-330,530,1400]],8,'orange');
  put('abs-unit',box(130,110,110,10),'alu',[-300,560,1350]);put('abs-unit',box(130,96,50,8),'dark',[-300,560,1270]);put('abs-unit',cyl(40,90,'x'),'steel',[-410,560,1360]);
  put('stability-control',box(110,24,130,6),'red',[-300,625,1330]);put('yaw-sensor',box(90,40,90,8),'red',[0,250,120]);for(const r of[95,140])put('yaw-sensor',ring(r,5,'y',50,4.6),'orange',[0,280,120]);tube('yaw-sensor',[[0,255,165],[-160,210,600],[-300,420,1180],[-300,520,1260]],5,'blue');
  tube('regen-braking',[[0,384,-1316],[1,384,-1316]],2,'dark');kit.meshes.pop().removeFromParent();
  // a tyre cut open: outer rubber stops first, then belts, then casing, so each layer shows
  const tyre=group([984,384,1484]),prof=(r,w,t)=>{const p=[];for(const [x,y]of[[-.78,-1],[-1,-.62],[-1.02,-.2],[-.93,.2],[-.8,.32],[-.4,.36],[0,.37],[.4,.36],[.8,.32],[.93,.2],[1.02,-.2],[1,-.62],[.78,-1]])p.push(new THREE.Vector2(r+y*78-(y>.1?t:0),x*(w/2-t*.8)));return p};
  const lathe=(pts,a0,a1)=>new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(60),90,a0,a1).rotateZ(H);
  const body=lathe(prof(353,268,0),0,4.5);put('tyre-sidewall',body,'rubber',null,null,tyre);put('tyre-sidewall',lathe(prof(353,268,14),0,4.9),'dark',null,null,tyre);
  const blocks=[];for(let k=0;k<62;k++){const a=k/62*4.5+.03;for(const [x,w]of[[-92,44],[-40,36],[8,36],[56,36],[100,30]])blocks.push(new RoundedB(w,12,24).translate(x+(k%2)*2,384,0).rotateX(PI/2+a))}
  function RoundedB(w,h,d){return new THREE.BoxGeometry(w,h,d)}put('tyre-tread',kit.merge(blocks),'black',null,null,tyre);
  const bars=[];for(let k=0;k<6;k++)for(const x of[-66,-16,32,80])bars.push(new THREE.BoxGeometry(12,7,16).translate(x,381,0).rotateX(PI/2+.4+k*.72));put('wear-bars',kit.merge(bars),'red',null,null,tyre);
  const beltG=(r,a1,m,ang)=>{const b=[];for(let k=0;k<190*a1/5;k++)b.push(new THREE.BoxGeometry(210,2.6,3.2).rotateY(ang).translate(0,r,0).rotateX(PI/2+k*5/190));put('tyre-belts',kit.merge(b),m,null,null,tyre)};beltG(375,4.85,'copper',.42);beltG(371,5.15,'steel',-.42);
  for(const x of[-104,104])put('tyre-bead',ring(277,9,'x',90),'yellow',[x,0,0],null,tyre);
  put('tyre-valve',cyl(7,60,'x'),'brass',[104,-196,0],[0,0,.5],tyre);put('tpms',box(64,22,34,6),'orange',[58,-218,0],null,tyre);put('tyre-valve',cyl(10,14,'x'),'black',[134,-180,0],[0,0,.5],tyre);
  for(const e of pieces('wheel')){const lf=e.wheel===2;e.ids=lf?({rim:['rim','spokes','alloy-wheel'],metal:['spokes'],black:['spokes'],tyre:[],caliper:[]})[e.mat]||[]:[]}
  for(const [k,p]of Object.entries({disc:[945,520,1484],caliper:[985,430,1300],'brake-pads':[950,300,1310],'wheel-speed-sensor':[868,500,1484],'tone-ring':[868,384,1484],rim:[1050,625,1500],spokes:[1050,470,1570]}))kit.anchors[k]=V(...p);
  const TY=['tyre-tread','tyre-sidewall','tyre-belts','tyre-bead','wear-bars','tyre-valve','tpms'],near=[[700,0,1090],[1130,770,1880]];
  const onlyFL=st=>{const one=st.section==='wheels';for(const m of kit.meshes){m.userData.all??=m.userData.ids;const nuts=m.userData.all.includes('wheel-nuts');m.userData.ids=one&&nuts&&m.parent!==spin[2]?[]:m.userData.all}};
  return{pickSize:.14,alsoDrawn:[],placed:['rim','spokes'],
    enter:onlyFL,
    sections:{overview:{show:['disc','caliper','brake-pads','master-cylinder','brake-booster','brake-lines','brake-pedal','abs-unit','brake-fluid'],angle:[52,24]},
      brakes:{angle:[48,26],wheels:(i)=>i===2?'hide':'far',angles:{disc:[70,12],caliper:[104,14],'brake-pads':[104,14],'brake-pedal':[-130,14],'parking-brake':[150,14]},bounds:{disc:near,caliper:near,'brake-pads':near,'parking-brake':[[500,100,-1700],[1100,650,-1000]]},control:{label:'Brake pedal',min:0,max:100,value:35,text:v=>v+'%'}},
      'abs-and-stability':{context:['disc'],angle:[48,30],wheels:(i)=>i===2?'hide':'far',angles:{'tone-ring':[-60,16],'wheel-speed-sensor':[-60,16]},bounds:{'tone-ring':near,'wheel-speed-sensor':near}},
      tyres:{angle:[56,14],wheels:(i,u)=>i===2?(u.mat==='tyre'||u.mat==='caliper'?'hide':'far'):'far',still:true,angles:{'tyre-belts':[70,30],'tyre-bead':[70,20]},bounds:Object.fromEntries(TY.map(k=>[k,near]))},
      wheels:{angle:[58,10],still:true,context:[],frame:near,bounds:{rim:near,spokes:near,'wheel-nuts':near,'alloy-wheel':near}}},
    pose(t,st){const br=st.section==='brakes'||!st.section?st.value/100:0,push=st.section==='brakes'?br:.3;for(const d of spin)d.rotation.x=st.section==='wheels'||st.section==='tyres'?0:t*(5.2*(1-br)+.05);if(st.section!=='tyres')model.wheels.forEach((w,i)=>w.g.rotation.x=spin[i].rotation.x);else model.wheels.forEach(w=>w.g.rotation.x=0);
      for(const [p,q]of gap)p.position.x=q*(1-push)*9-q*5;ped.rotation.x=-push*.2;rod.position.z=1330+push*18;return false}}}
