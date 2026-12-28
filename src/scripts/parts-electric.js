// Electric car: battery floor, rear motor, orange cables, charging and the 12-volt side.
import * as THREE from 'three';
export default function({kit,model}){const {put,box,cyl,tube,gear,group,both,ring,flow,V,PI,H}=kit;
  const BP='battery-pack',SK='skateboard';
  put([BP,SK],box(1500,14,1760,6),'alu',[0,118,40]);for(const s of[-1,1])put([BP,SK],box(50,150,1760,10),'alu',[s*752,180,40]);for(const z of[-820,900])put([BP,SK],box(1500,150,50,10),'alu',[0,180,z]);const lid=put([BP],box(1500,10,1760,5),'clear',[0,262,40]);lid.userData.lid=1;
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=-480+j*480,z=-560+i*370;put(['battery-modules',SK],box(440,18,330,5),'dark',[x,150,z]);const c=[];for(let k=0;k<12;k++)c.push(new THREE.BoxGeometry(31,82,300).translate(-187+k*34,0,0));put(['battery-modules',SK],kit.merge(c),'steel',[x,202,z]);const t=[];for(let k=0;k<12;k++)for(const q of[-1,1])t.push(new THREE.BoxGeometry(18,6,18).translate(-187+k*34,46,q*110));put(['battery-modules',SK],kit.merge(t),(i+j)%2?'copper':'orange',[x,202,z])}
  for(let j=0;j<3;j++){const x=-480+j*480;tube('battery-cooling',[[x-120,134,860],[x-120,134,-760],[x+120,134,-760],[x+120,134,860]],14,'blue')}tube('battery-cooling',[[-640,140,890],[0,140,900],[640,140,890],[640,300,1100],[560,420,1500],[440,420,1980],[330,420,2070]],16,'blue');put('battery-cooling',box(700,300,40,10),'black',[0,420,2080]);
  put('battery-computer',box(170,30,120,6),'green',[430,250,800]);tube('battery-computer',[[430,262,740],[430,262,0],[430,262,-600]],5,'green');tube('battery-computer',[[430,262,700],[-60,262,600],[-430,262,-500]],5,'green');
  for(const x of[-60,60])put('contactors',box(80,80,90,8),'red',[x-200,236,820]);put('contactors',box(240,20,20,4),'copper',[-200,284,820]);
  put('service-disconnect',box(110,60,80,8),'orange',[60,300,820]);put('service-disconnect',ring(34,8,'x',30,PI),'red',[60,326,820],[0,H,0]);
  // rear motor, opened: stator ring with coils, rotor and gear
  const M=[0,384,-1316],D='drive-motor',rot=group(M);const sh=new THREE.Shape();sh.absarc(0,0,150,0,PI*2);const ho=new THREE.Path();ho.absarc(0,0,98,0,PI*2,true);sh.holes.push(ho);put(['stator',D],new THREE.ExtrudeGeometry(sh,{depth:190,bevelEnabled:false,curveSegments:60}).translate(0,0,-95).rotateY(H),'iron',[-40,384,-1316]);
  for(const x of[-150,70])for(let i=0;i<18;i++){const a=i/18*2*PI;put(['stator',D],new THREE.TorusGeometry(20,8,8,16,PI).rotateY(x<0?0:PI),'copper',[x,384+124*Math.cos(a),-1316+124*Math.sin(a)],[a,0,0])}
  put(['rotor',D],cyl(92,186,'x',50),'steel',[-40,0,0],null,rot);for(let i=0;i<8;i++){const a=i/8*2*PI;put(['rotor','permanent-magnet-motor',D],box(180,14,40,3),i%2?'red':'blue',[-40,86*Math.cos(a),86*Math.sin(a)],[a,0,0],rot)}put(['rotor',D],cyl(20,420,'x'),'steel',[0,0,0],null,rot);
  put([D],new THREE.CylinderGeometry(168,168,250,50,1,true,0,PI*1.25).rotateZ(H),'alu',[-40,384,-1316]);
  const g1=group([170,384,-1316]);put('reduction-gear',gear(34,30,14,'x',7),'brass',null,null,g1);const g2=group([170,300,-1180]);put('reduction-gear',gear(120,28,44,'x',7),'steel',null,null,g2);put('reduction-gear',box(30,330,380,60),'clear',[205,340,-1250]);
  const ax=[1,-1].map(s=>{const g=group([0,384,-1316]);put('',cyl(17,700,'x'),'steel',[s*520,0,0],null,g);put('',box(14,24,8,2),'red',[s*420,17,0],null,g);return g});
  put('inverter',box(420,110,320,14),'alu',[-40,610,-1290]);put('inverter',box(380,14,280,5),'dark',[-40,672,-1290]);for(const z of[-60,0,60])put('inverter',cyl(12,90),'orange',[-160,570,-1290+z]);
  tube('drive-cooling',[[-240,600,-1200],[-420,480,-1100],[-560,300,-960],[-640,150,-860]],14,'blue');tube('drive-cooling',[[-190,300,-1300],[-420,260,-1180],[-600,170,-960]],14,'blue');
  put('drive-cooling',box(70,150,60,10),'blue',[-640,170,-860]);
  // orange lines
  const c1=tube('hv-cables',[[-140,300,860],[-140,330,980],[-300,430,1180]],15,'orange'),c2=tube('hv-cables',[[-60,300,-840],[-60,330,-960],[-120,460,-1060],[-120,600,-1130]],17,'orange'),c2b=tube('hv-cables',[[20,300,-840],[20,330,-960],[-20,460,-1060],[-20,600,-1130]],17,'orange');
  put('hv-junction',box(260,110,200,12),'orange',[-330,470,1270]);const c3=tube('hv-cables',[[-210,470,1290],[0,440,1330],[150,450,1310]],13,'orange');const c4=tube('hv-cables',[[-440,480,1230],[-700,560,700],[-820,640,200],[-880,600,-500],[-900,640,-980]],14,'orange');
  put('onboard-charger',box(300,100,230,12),'alu',[290,450,1300]);for(let i=0;i<8;i++)put('onboard-charger',box(280,16,6,2),'alu',[290,508,1210+i*26]);put('dc-dc',box(180,80,170,10),'blue',[230,330,1320]);const c5=tube('hv-cables',[[-210,440,1250],[0,350,1280],[140,335,1300]],11,'orange');
  put('charge-port',cyl(70,40,'x'),'dark',[-1070,700,-1000]);for(const [y,z]of[[25,-20],[25,20],[-5,-28],[-5,28],[-5,0],[-32,-14],[-32,14]])put('charge-port',cyl(8,12,'x'),'brass',[-1093,700+y,-1000+z]);tube('charge-port',[[-1050,700,-1000],[-960,680,-1000],[-900,640,-980]],16,'orange');
  put('charge-plugs',box(150,100,90,20),'black',[-1230,700,-1000]);put('charge-plugs',cyl(56,60,'x'),'dark',[-1140,700,-1000]);tube('charge-plugs',[[-1300,690,-1000],[-1420,560,-1000],[-1470,250,-980],[-1480,30,-900],[-1500,20,-300]],22,'black');put('vehicle-to-load',box(170,60,110,10),'white',[-1500,40,-160]);for(const q of[-40,40])put('vehicle-to-load',cyl(26,14),'dark',[-1500+q,74,-160]);tube('vehicle-to-load',[[-1230,690,-1000],[-1400,400,-900],[-1500,60,-220]],9,'green');
  const plugAC=tube('ac-charging',[[-1070,700,-1000],[-900,640,-980],[-820,640,200],[-700,560,700],[-330,470,1240],[290,450,1300]],9,'yellow'),plugDC=tube('dc-charging',[[-1070,690,-990],[-900,620,-970],[-840,560,-600],[-780,320,-300],[-700,230,-100]],13,'red');
  put('low-voltage-battery',box(240,170,170,12),'black',[560,420,1700]);put('low-voltage-battery',box(244,24,174,6),'dark',[560,512,1700]);put('low-voltage-battery',cyl(12,24),'red',[490,534,1700]);put('low-voltage-battery',cyl(12,24),'steel',[630,534,1700]);const c6=tube('dc-dc',[[320,340,1330],[430,420,1500],[490,560,1640],[490,545,1700]],10,'red');
  tube('interlock',[[-260,540,1200],[-60,560,1230],[260,520,1240],[330,250,900],[200,290,-700],[60,700,-1180],[-160,700,-1180],[-260,300,-800],[-330,320,700],[-260,540,1200]],5,'yellow',undefined,{closed:true});
  put('insulation-monitor',box(110,40,90,8),'green',[-420,290,700]);tube('insulation-monitor',[[-420,275,660],[-600,200,600],[-770,190,560]],6,'green');
  const E=c=>c.userData.curve,B=['motor','high-voltage','overview'];
  flow([...B,'battery'],E(c2),'hv',{speed:520,gap:120,r:21});flow(B,E(c2b),'hv',{speed:520,gap:120,r:21});flow(['high-voltage'],E(c1),'hv',{speed:420,gap:110,r:20});flow(['high-voltage'],E(c5),'hv',{speed:420,gap:110,r:16});flow(['high-voltage'],E(c6),'amp',{speed:380,gap:110,r:16});
  flow(['charging'],E(plugAC),'amp',{speed:360,gap:170,r:20,only:['ac-charging','onboard-charger']});flow(['charging'],E(plugDC),'hv',{speed:900,gap:100,r:24,only:['dc-charging']});for(let j=0;j<3;j++){const x=-480+j*480;flow(['battery'],[[x-120,150,860],[x-120,150,-760],[x+120,150,-760],[x+120,150,860]],'warmup',{speed:300,gap:200,r:22,only:['battery-cooling']})}
  for(const m of kit.meshes)if(m.userData.ids.includes('stator')||m.userData.ids[0]===D)m.userData.ids.push('drive-cooling_');
  let last=0,a=0;
  return{pickSize:.22,link:x=>x[0],
    enter(st,p){lid.userData.ids=!st.section||p&&p!==BP?[]:[BP]},
    sections:{overview:{show:[BP,'battery-modules','drive-motor','inverter','hv-cables','hv-junction','charge-port','onboard-charger','low-voltage-battery','reduction-gear',''],angle:[142,30]},
      battery:{angle:[38,34],bounds:{[SK]:[[-1100,0,-1700],[1100,800,1900]]},angles:{'battery-cooling':[40,-24]}},motor:{angle:[-138,22],bounds:{'drive-motor':[[-330,160,-1560],[300,720,-1050]]}},
      charging:{angle:[-128,26],show:['charge-port','onboard-charger','ac-charging','dc-charging','charge-plugs'],context:['battery-pack']},'high-voltage':{angle:[40,34],context:['battery-pack','inverter','drive-motor']}},
    pose(t){const dt=Math.max(0,Math.min(.1,t-last));last=t;a+=dt*3;rot.rotation.x=a;g1.rotation.x=a;g2.rotation.x=-a*34/120;const w=a*34/120*.6;ax.forEach(g=>g.rotation.x=w);model.wheels.forEach(m=>m.g.rotation.x=w);return false}}}
