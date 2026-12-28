// Cabin: seats and belts, airbags, dashboard, heating and air conditioning. The driver of this car sits in the middle.
import * as THREE from 'three';
export default function({kit,name,split,pieces}){const {put,box,cyl,tube,bar,ring,group,both,flow,V,PI,H}=kit;
  split('cabin','seat',(x,y,z)=>z>1000||z>640&&Math.abs(x)>400||z<-1150&&Math.abs(x)>400?'':y>900?'head-restraint,seat-cushion':'seat-cushion');split('cabin','seat2',(x,y,z)=>y>900?'head-restraint':'seat-cushion');name('cabin','metal',['pedals','stalks']);
  split('cabin','metal',(x,y,z)=>z>1250||y<420?'pedals':'stalks');
  const SE=[[0,330],[500,-340],[-500,-340],[0,-1095]];                                           // seats: x, z of the backrest foot
  const belt=(pts)=>{const c=kit.curve(pts),g=new THREE.TubeGeometry(c,60,22,8);g.computeVertexNormals();return g};
  for(const [x,z]of SE){const s=x<0?-1:1;
    // webbing as a flat band
    const band=(pts,nx)=>{const c=kit.curve(pts),N=50,p=[],ix=[],T=V(0,0,0),up=V(...nx),B=V(0,0,0);for(let i=0;i<=N;i++){const q=c.getPointAt(i/N);c.getTangentAt(i/N,T);B.crossVectors(T,up).normalize().multiplyScalar(24);p.push(q.x+B.x,q.y+B.y,q.z+B.z,q.x-B.x,q.y-B.y,q.z-B.z);if(i<N){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
    put('belt-webbing',band([[x+s*215,880,z-40],[x+s*150,850,z+40],[x+s*40,640,z+170],[x-s*90,430,z+230],[x-s*190,330,z+200]],[0,.3,1]),'belt');
    put('belt-webbing',band([[x+s*225,250,z+120],[x+s*170,370,z+230],[x,400,z+290],[x-s*120,370,z+250],[x-s*190,330,z+200]],[0,.6,1]),'belt');put('belt-webbing',band([[x+s*215,880,z-40],[x+s*230,600,z-20],[x+s*236,300,z+10]],[-s,0,.2]),'belt');
    put('belt-reel',cyl(44,60,'x'),'dark',[x+s*236,270,z+4]);put('belt-reel',cyl(16,110,'z'),'steel',[x+s*236,240,z+70]);
    put('belt-buckle',box(34,70,26,6),'black',[x-s*196,300,z+200],[0,0,s*.2]);put('belt-buckle',box(24,14,28,4),'red',[x-s*203,336,z+200],[0,0,s*.2]);bar('belt-buckle',[x-s*180,190,z+190],[x-s*194,270,z+198],9,'steel');
    for(const q of[-1,1]){put('seat-frame',box(30,24,560,6),'steel',[x+q*170,150,z+230]);bar('seat-frame',[x+q*185,180,z+60],[x+q*150,820,z-110],15,'orange')}bar('seat-frame',[x-185,190,z+420],[x+185,190,z+420],13,'orange');bar('seat-frame',[x-150,820,z-110],[x+150,820,z-110],13,'orange');
    put('occupancy-sensor',box(240,8,200,3),'green',[x,268,z+260]);
    if(z>-1000)put('side-airbag',new THREE.SphereGeometry(1,28,20),'bag',[x+s*265,620,z+60]).userData.bag=[70,250,190]}
  for(const x of[-140,140]){tube('isofix',[[x-500-22,300,-300],[x-500-22,300,-262],[x-500+22,300,-262],[x-500+22,300,-300]],6,'yellow');tube('isofix',[[x+500-22,300,-300],[x+500-22,300,-262],[x+500+22,300,-262],[x+500+22,300,-300]],6,'yellow')}
  {const g=group([-500,300,-120]);put('child-seat',box(360,90,330,40),'blue',[0,40,60],null,g);put('child-seat',box(350,520,90,40),'blue',[0,320,-110],[-.3,0,0],g);for(const q of[-1,1])put('child-seat',box(50,240,170,24),'blue',[q*160,470,-90],[-.3,0,0],g);for(const q of[-1,1])put('child-seat',box(30,360,10,4),'red',[q*55,290,-40],[-.3,0,0],g)}
  // airbags are drawn full size and scaled down until they fire
  const sw=group([0,652,905]);sw.rotation.x=-.38;put('driver-airbag',new THREE.SphereGeometry(1,40,28),'bag',[0,652,850]).userData.bag=[270,260,130];
  put('passenger-airbag',box(10,10,10),'bag',[0,0,0]).visible=false;kit.meshes.pop().removeFromParent();
  both(s=>{put('passenger-airbag',new THREE.SphereGeometry(1,36,26),'bag',[s*520,690,560]).userData.bag=[230,250,230];put('curtain-airbag',new THREE.SphereGeometry(1,40,28),'bag',[s*730,930,-80]).userData.bag=[52,170,640];
    put('crash-sensors',box(60,50,40,8),'red',[s*520,430,2190]);put('crash-sensors',box(40,60,60,8),'red',[s*960,420,-560]);tube('crash-sensors',[[s*520,430,2170],[s*430,250,1700],[s*330,170,1000],[s*60,200,520]],6,'yellow');tube('crash-sensors',[[s*960,390,-560],[s*600,190,-300],[s*60,200,440]],6,'yellow');
    put('knee-airbag',new THREE.SphereGeometry(1,30,20),'bag',[s*110,440,1010]).userData.bag=[120,95,110];put('inflator',cyl(26,170,'x'),'orange',[s*520,760,830]);tube('inflator',[[s*715,1085,-420],[s*715,1090,80]],15,'orange')});
  put('inflator',cyl(42,30,'z'),'orange',[0,648,930],[-.38,0,0]);put('airbag-computer',box(150,46,130,10),'alu',[0,206,480]);put('airbag-computer',box(80,30,30,5),'yellow',[0,206,560]);tube('airbag-computer',[[0,215,570],[60,300,900],[30,560,1090],[0,640,980]],7,'yellow');
  put('clock-spring',cyl(58,24,'z',40),'black',[0,630,965],[-.38,0,0]);for(let i=0;i<4;i++)put('clock-spring',ring(24+i*9,2.4,'z',40),'copper',[0,634,951],[-.38,0,0]);
  put('steering-wheel',ring(172,17,'z',60),'dark',null,null,sw);put('steering-wheel',cyl(60,40,'z'),'dark',null,null,sw);for(const a of[0,PI,-H])put('steering-wheel',box(130,34,14,6),'alu',[100*Math.cos(a),100*Math.sin(a),4],[0,0,a],sw);put('horn',cyl(46,10,'z'),'red',[0,0,-26],null,sw);
  // dashboard
  put('instrument-cluster',box(330,120,40,14),'dark',[0,745,1130],[-.35,0,0]);const face=x=>{put('instrument-cluster',cyl(46,6,'z'),'white',[x,748,1106],[-.35,0,0]);put('instrument-cluster',box(5,40,4,1),'red',[x+10,756,1101],[-.35,0,-.6])};face(-90);face(90);
  ['red','yellow','green','blue'].forEach((c,i)=>put('warning-lights',box(16,16,8,3),c,[-33+i*22,716,1112],[-.35,0,0]));
  put('touchscreen',box(330,200,18,10),'black',[-330,700,1080],[-.3,.35,0]);put('touchscreen',box(300,170,8,4),'blue',[-326,701,1069],[-.3,.35,0]);
  put('head-up-display',box(150,40,120,10),'dark',[0,770,1270]);put('head-up-display',box(200,70,3,2),'green',[0,905,1210],[-.9,0,0]);bar('head-up-display',[0,785,1270],[0,890,1215],3,'green');
  tube('stalks',[[60,650,965],[150,655,955],[230,665,945]],9,'steel');tube('stalks',[[-60,650,965],[-150,655,955],[-230,665,945]],9,'steel');
  both(s=>{put('horn',cyl(64,40,'z'),'dark',[s*260,360,2170]);put('horn',cyl(40,20,'z'),'steel',[s*260,360,2200])});
  put('pedals',box(60,96,12,5),'rubber',[90,300,1490],[.4,0,0]);put('pedals',box(90,64,14,5),'rubber',[-60,330,1480],[.4,0,0]);bar('pedals',[90,340,1505],[90,520,1550],7,'steel');bar('pedals',[-60,360,1492],[-60,540,1550],8,'steel');
  put('infotainment-audio',box(260,60,180,8),'alu',[500,190,300]);both(s=>{put('infotainment-audio',cyl(80,30,'x'),'dark',[s*900,360,640]);put('infotainment-audio',cyl(24,14,'x'),'red',[s*882,360,640]);put('infotainment-audio',cyl(30,20,'x'),'dark',[s*720,800,1080]);tube('infotainment-audio',[[500,215,380],[s*600,180,520],[s*880,340,640]],6,'orange')});
  put('cabin-fuses',box(170,130,50,8),'dark',[560,520,1120]);for(let i=0;i<4;i++)for(let j=0;j<7;j++)put('cabin-fuses',box(12,20,14,2),['red','blue','yellow','green'][(i+j)%4],[494+j*22,476+i*30,1090]);
  put('emergency-call',box(120,30,70,8),'dark',[0,1090,260]);put('emergency-call',cyl(16,10),'red',[0,1072,260]);
  // ---------- air conditioning, front to back ----------
  put('ac-compressor',cyl(62,150,'z'),'alu',[640,330,1100]);put('ac-compressor',cyl(56,30,'z'),'dark',[640,330,1010]);
  const fins=[];for(let i=0;i<60;i++)fins.push(new THREE.BoxGeometry(2,300,16).translate(-354+i*12,0,0));put('condenser',kit.merge(fins),'iron',[0,400,2130]);for(let i=0;i<9;i++)put('condenser',box(740,10,22,3),'alu',[0,270+i*32,2130]);both(s=>put('condenser',box(24,310,30,6),'alu',[s*372,400,2130]));
  const hot=tube('ac-compressor',[[640,390,1100],[700,420,1260],[560,300,1780],[430,500,2060],[380,530,2120]],13,'red');const liq=tube('condenser',[[-380,280,2120],[-440,280,2020],[-420,250,1700],[-330,430,1330],[-240,560,1230]],9,'orange');
  put('expansion-valve',box(50,60,50,8),'brass',[-230,560,1210]);
  const ev=[];for(let i=0;i<26;i++)ev.push(new THREE.BoxGeometry(2.4,210,70).translate(-92+i*7.4,0,0));put('evaporator',kit.merge(ev),'blue',[-60,570,1220]);put('evaporator',box(210,14,80,4),'alu',[-60,680,1220]);put('evaporator',box(210,14,80,4),'alu',[-60,460,1220]);tube('evaporator',[[-30,452,1230],[-20,300,1240],[-10,110,1260]],8,'rubber');
  const suc=tube(['refrigerant','evaporator'],[[-150,650,1240],[60,770,1290],[380,620,1290],[620,420,1190],[640,392,1130]],14,'blue');for(const m of[hot,liq])m.userData.ids=[...m.userData.ids,'refrigerant'];
  const hc=[];for(let i=0;i<20;i++)hc.push(new THREE.BoxGeometry(2.4,160,46).translate(-70+i*7.4,0,0));put('heater-core',kit.merge(hc),'red',[-60,570,1110]);both(s=>tube('heater-core',[[-60+s*50,480,1110],[-60+s*50,300,1140],[s*140,200,900],[s*150,190,-500]],13,s>0?'red':'blue'));
  const fan=group([-330,570,1240]);put('cabin-blower',cyl(80,20,'x'),'dark',null,null,fan);for(let i=0;i<22;i++){const a=i/22*2*PI;put('cabin-blower',box(76,6,16,2),'white',[0,72*Math.cos(a),72*Math.sin(a)],[a,0,0],fan)}put('cabin-blower',ring(96,14,'x'),'black',[-330,570,1240]);
  put('cabin-filter',box(26,190,220,4),'white',[-470,570,1240]);for(let i=0;i<12;i++)put('cabin-filter',box(30,186,4,1),'yellow',[-470,570,1140+i*18]);
  put('climate-panel',box(220,70,30,8),'dark',[200,640,1085],[-.3,-.3,0]);for(const q of[-60,0,60])put('climate-panel',cyl(20,20,'z'),'red',[200+q,640,1066-q*.3],[-.3,0,0]);for(const x of[-560,-120,120,560]){put('climate-panel',box(130,50,30,6),'black',[x,745,1040]);tube('climate-panel',[[-60,600,1060],[x*.5,690,1080],[x,740,1060]],24,'clear')}
  put('cabin-heat-pump',box(240,170,200,16),'green',[430,430,1350]);put('cabin-heat-pump',cyl(40,60),'brass',[430,540,1350]);
  const A=['heating-and-air-con'];flow(A,hot.userData.curve,'hot',{speed:300,gap:110,r:20});flow(A,liq.userData.curve,'hot',{speed:220,gap:90,r:15});flow(A,suc.userData.curve,'cold',{speed:300,gap:110,r:21});for(const x of[-560,-120,120,560])flow(A,[[-450,570,1240],[-330,570,1240],[-60,570,1220],[-60,600,1060],[x*.5,690,1080],[x,740,1050],[x*.95,720,600]],'cooldown',{speed:360,gap:130,r:13});
  const bags=kit.meshes.filter(m=>m.userData.bag);let was=-1;
  return{pickSize:.2,link:a=>a[0],
    sections:{overview:{show:['seat-cushion','head-restraint','belt-webbing','belt-reel','instrument-cluster','touchscreen','steering-wheel','pedals','evaporator','cabin-blower'],bodySolid:true,frame:[[-760,100,-700],[760,1020,1500]],angle:[34,38]},
      'seats-and-belts':{angle:[38,30],context:['child-seat'],frame:[[-760,60,-640],[760,1040,880]],bodySolid:true,angles:{isofix:[20,40],'belt-reel':[70,16]}},
      airbags:{angle:[30,34],context:['steering-wheel'],show:['driver-airbag','passenger-airbag','side-airbag','curtain-airbag','knee-airbag','inflator','crash-sensors','airbag-computer','clock-spring','occupancy-sensor','steering-wheel'],control:{label:'Inflated',min:0,max:100,value:100,text:v=>v+'%',auto:true}},
      dashboard:{angle:[196,24],show:['instrument-cluster','warning-lights','touchscreen','stalks','steering-wheel','pedals','head-up-display','emergency-call','cabin-fuses','infotainment-audio','horn'],bounds:{horn:[[-500,200,1700],[500,600,2300]]},angles:{horn:[30,14],'infotainment-audio':[30,40]}},
      'heating-and-air-con':{angle:[36,30],context:[],angles:{evaporator:[150,16],'heater-core':[170,16],'cabin-filter':[120,20],'climate-panel':[190,20]}}},
    pose(t,st,p){let k=1;if(st.section==='airbags'){if(st.play){const c=t%4.4;k=c<.3?0:c<.55?(c-.3)/.25:c<2.8?1:Math.max(.35,1-(c-2.8)*.5);st.onAuto?.(Math.round(k*100))}else k=st.value/100}
      for(const m of bags){const [a,b,c]=m.userData.bag,q=.08+.92*k;m.scale.set(a*q,b*q,c*q)}fan.rotation.x=t*9;const ch=Math.abs(k-was)>.01;was=k;return ch&&st.section==='airbags'}}}
