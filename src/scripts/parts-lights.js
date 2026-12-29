// Lights, wipers, mirrors, cameras and sensors.
import * as THREE from 'three';
export default function({kit,name,split,pieces,model}){const {put,box,cyl,tube,ring,group,both,V,PI,H}=kit;
  name('hood','headlight',['headlamp-unit','low-beam','high-beam','drl','led-headlight','matrix-led','levelling']);name('rear','signal',['indicators','hazards']);name('rear','brakelight',['tail-lights','brake-lights']);
  name('shell','glass',['windscreen']);name('doorL','metal',['door-mirror']);name('doorR','metal',['door-mirror']);
  const glow=(c,k=2)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k,roughness:.4}),amber=glow('#ff9a1f'),red=glow('#ff2a1f'),white=glow('#ffffff',1.6),dimR=glow('#8c0d0d',.5);
  // beams: a flattened cone from each lamp, cut off along the top for low beam
  const cone=(l,w,h,drop)=>{const g=new THREE.BufferGeometry(),n=28,p=[],ix=[];p.push(0,0,0);for(let i=0;i<=n;i++){const a=i/n*2*PI;p.push(w*Math.cos(a),-drop+h*Math.max(-1,Math.min(.18,Math.sin(a))),l)}for(let i=1;i<=n;i++)ix.push(0,i,i+1);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
  const full=(l,w,h)=>{const g=new THREE.ConeGeometry(1,l,30,1,true);g.translate(0,-l/2,0).rotateX(-H).scale(w,h,1);return g};
  both(s=>{const L=[s*700,660,2200];put('low-beam',cone(2600,620,430,420),'beam',L);put('high-beam',full(3800,420,300),'high',L,[0,s*-.02,0]);
    for(let i=0;i<8;i++)if(!(s>0?i===2||i===3:i===5||i===4))put('matrix-led',new THREE.BoxGeometry(86,150,2200).translate(0,0,1100),i%2?'beam':'high',L,[0,(i-3.5)*.075,0]);
    put('fog-lights',cyl(44,30,'z'),white,[s*820,330,2215]);put('drl',box(150,14,26,6),white,[s*770,600,2235],[0,s*.62,s*.12]);
    put('indicators',box(26,34,130,8),amber,[s*1010,560,2030],[0,s*.2,0]);put('hazards',box(26,34,130,8),amber,[s*1011,560,2030],[0,s*.2,0]);
    put('reversing-lights',box(170,34,20,8),white,[s*560,640,-1925],[0,s*-.06,0]);put('reflectors',box(180,30,14,6),red,[s*780,440,-1905],[0,s*-.12,0]);put('indicators',box(150,20,16,5),amber,[s*760,900,-1650],[0,s*-.5,0]);put('hazards',box(150,20,16,5),amber,[s*760,900,-1651],[0,s*-.5,0]);
    put('blind-spot',box(90,70,30,8),'red',[s*860,460,-1760],[0,s*.6,0]);put('blind-spot',new THREE.CylinderGeometry(1500,1500,60,24,1,false,0,.8).rotateY(s>0?PI/2:PI*1.5-.8),'wave',[s*900,460,-1650])});
  put('fog-lights',cyl(40,20,'z'),red,[-420,330,-1900]);put('third-brake-light',box(420,18,22,6),red,[0,1108,-560]);put('plate-light',box(70,16,20,5),white,[0,610,-1950]);put('plate-light',box(420,100,8,3),'white',[0,530,-1945]);
  put('levelling',cyl(30,70,'z'),'orange',[640,560,2010]);put('levelling',cyl(30,70,'z'),'orange',[-640,560,2010]);
  put('headlamp-unit',box(10,10,10),'dark',[700,640,2120]).visible=false;kit.meshes.pop().removeFromParent();
  // wipers: two arms that sweep together; the glass leans back about 24 degrees
  const base=[[330,812,1560],[-300,812,1560]],arms=base.map(p=>{const tilt=group(p);tilt.rotation.x=-.43;const g=group([0,0,0],tilt);put('wiper-blades',box(16,10,430,4),'black',[0,34,-215],null,g);put('wiper-blades',box(10,22,560,3),'rubber',[0,24,-430],[0,.08,0],g);put('wiper-motor',cyl(20,40),'steel',[0,0,0],null,g);return g});
  put('wiper-motor',cyl(42,130,'x'),'dark',[60,700,1590]);const crank=group([60,745,1580]);put('wiper-motor',box(80,10,22,4),'steel',[40,0,0],null,crank);tube('wiper-motor',[[70,750,1590],[330,762,1585]],8,'steel');tube('wiper-motor',[[50,750,1590],[-300,762,1585]],8,'steel');for(const x of[330,-300]){put('wiper-motor',cyl(9,70),'steel',[x,790,1570]);put('wiper-motor',box(24,10,40,4),'steel',[x,764,1576])}
  put('washers',box(200,190,150,24),'clear',[-700,380,1960]);put('washers',box(190,110,140,20),'coolant',[-700,340,1960]);tube('washers',[[-700,480,1960],[-560,640,1880],[-300,760,1720],[-180,800,1640]],7,'blue');for(const x of[-200,200])put('washers',box(36,12,22,4),'dark',[x,822,1640]);tube('washers',[[-180,800,1640],[0,790,1660],[200,808,1640]],7,'blue');
  for(let i=0;i<11;i++){const k=i/10,z=-640-k*760;tube('demister',[[-560+k*70,1132-k*110,z],[0,1140-k*112,z],[560-k*70,1132-k*110,z]],4,'red')}put('demister',box(760,20,60,8),'orange',[0,806,1420]);
  put('rain-sensor',cyl(26,20),'blue',[60,1062,470],[.42,0,0]);put('interior-mirror',box(230,64,26,12),'steel',[0,985,430]);put('interior-mirror',cyl(8,70),'dark',[0,1035,450]);
  put('front-camera',box(110,40,70,8),'dark',[-60,1052,470],[.3,0,0]);put('front-camera',cyl(14,24,'z'),'red',[-60,1050,512]);put('front-camera',full(3000,900,330),'high',[-60,1040,520],[.1,0,0]);
  put('front-radar',box(150,90,40,8),'red',[0,420,2360]);put('front-radar',full(3200,520,110),'wave',[0,420,2380]);
  for(const [z,r]of[[2300,0],[-1935,PI]])for(const x of[-700,-260,260,700]){const zz=z-Math.abs(x)*(z>0?.22:-.06);put('parking-sensors',cyl(20,18,'z'),'steel',[x,z>0?400:500,zz]);for(const k of[130,230])put('parking-sensors',new THREE.TorusGeometry(k,5,6,24,1.1).rotateX(H).rotateY(-PI/2+.55+PI+r+PI/2),'red',[x,z>0?400:500,zz])}
  put('rear-camera',box(50,34,30,8),'dark',[0,700,-1945]);put('rear-camera',cyl(12,16,'z'),'red',[0,698,-1964]);put('rear-camera',full(1700,850,300).rotateY(PI),'high',[0,690,-1965],[-.24,0,0]);
  const lane=new THREE.BoxGeometry(60,4,900);for(const z of[-1500,0,1500,3000])both(s=>put('lane-assist',lane,'white',[s*1700,3,z]));
  // the driver's wheel, seen as a ghost, with the cruise buttons on its two spokes
  const sw=group([0,652,905]);sw.rotation.x=-.38;put('driver-wheel',ring(172,17,'z',60),'dark',null,null,sw);put('driver-wheel',cyl(52,40,'z'),'dark',null,null,sw);for(const a of[0,PI,-H])put('driver-wheel',box(130,34,14,6),'alu',[100*Math.cos(a),100*Math.sin(a),4],[0,0,a],sw);put('driver-wheel',cyl(22,330,'z'),'steel',[0,0,170],null,sw);
  for(const q of[-1,1]){put('cruise-control',box(66,56,16,8),'orange',[q*88,2,-8],null,sw);for(const y of[-14,14])put('cruise-control',box(46,18,10,4),'red',[q*88,2+y,-18],null,sw)}kit.anchors['cruise-control']=V(-88,660,890);
  both(s=>put('door-mirror',box(6,6,6),'dark',[s*1100,700,370]).visible=false);
  model.mats.paint.color.set('#4a4d52');                                             // a darker car, so its lights stand out
  for(const k of['headlamp-unit','low-beam','high-beam'])kit.anchors[k]=V(740,650,2170);kit.anchors.drl=V(800,600,2215);kit.anchors.indicators=V(760,900,-1650);kit.anchors['tail-lights']=V(500,800,-1800);kit.anchors['brake-lights']=V(300,810,-1850);
  const F=[[-1150,0,500],[1150,1150,4300]],fr=[42,16];
  const beams={'low-beam':[62,20],'high-beam':[62,20],'matrix-led':[24,30]};
  return{pickSize:.2,link:a=>a[0],
    sections:{overview:{paint:true,show:['drl','low-beam','indicators','fog-lights'],angle:[44,16],keep:true,plain:false},
      headlights:{paint:true,show:['drl'],angle:fr,angles:beams,near:true,keep:true,bounds:{'low-beam':F,'high-beam':F,'matrix-led':F}},
      signals:{paint:true,show:['tail-lights','brake-lights','indicators','third-brake-light','reversing-lights'],angle:[142,20],near:true,keep:true,bounds:{indicators:[[-1150,0,-1950],[1150,1150,2300]],hazards:[[-1150,0,-1950],[1150,1150,2300]],'brake-lights':[[-900,300,-1950],[900,1150,-900]],'tail-lights':[[-900,300,-1950],[900,1150,-900]]}},
      'seeing-out':{angle:[46,28],context:['driver-wheel'],show:['wiper-blades','wiper-motor','washers','rain-sensor','interior-mirror','front-camera','front-radar','rear-camera','parking-sensors','blind-spot','door-mirror','demister','cruise-control','lane-assist'],hideCones:true,
        angles:{'cruise-control':[-150,24],'rear-camera':[150,24],demister:[150,40],'blind-spot':[140,40],'parking-sensors':[50,30]},bounds:{'front-camera':[[-900,0,0],[900,1150,3300]],'front-radar':[[-900,0,1200],[900,900,4600]],'rear-camera':[[-900,0,-3300],[900,900,-1700]],'blind-spot':[[-2300,0,-3000],[2300,900,400]],'lane-assist':[[-1800,0,-1900],[1800,1100,3400]],'parking-sensors':[[-1000,0,-2300],[1000,800,2700]]}}},
    enter(st,p){for(const m of kit.meshes){const u=m.userData;u.all??=u.ids;const translucent=/^(Mesh)Basic/.test(m.material.type)||u.mat?.isMeshBasicMaterial;u.basic??=translucent;
        // beams and sensor fields only show for the part that was picked
        u.ids=u.basic||/drl|matrix|fog|hazards|lane|reflectors/.test(u.all[0])?(p&&u.all.includes(p)||(!p&&(u.all[0]==='drl'||!st.section&&u.all[0]==='low-beam'))?u.all:[]):p&&st.section!=='seeing-out'?(u.all.includes(p)?u.all:[]):u.all}},
    pose(t,st,p){if(st.section!=='seeing-out'){const blink=t%.9<.5,on=k=>p===k;for(const e of pieces('rear','signal'))e.m.material=(p==='indicators'||p==='hazards'||!p)&&blink&&st.section==='signals'?amber:model.mats.signal;
      for(const e of pieces('rear','brakelight'))e.m.material=p==='brake-lights'?red:p==='tail-lights'?dimR:st.section==='signals'&&!p?red:model.mats.brakelight;
      for(const m of kit.meshes)if(/indicators|hazards/.test(m.userData.part)){const lone=p==='indicators';m.visible=m.userData.ids.length>0&&m.userData.look!=='hide'&&blink&&(!lone||m.position.x>0)}
      for(const e of pieces('hood','headlight'))e.m.material=st.section!=='signals'?white:model.mats.headlight}
      const s=st.section==='seeing-out'?(1-Math.cos(t*2.6))/2:0;arms.forEach(a=>a.rotation.y=-1.35+s*1.25);crank.rotation.y=t*2.6;return false}}}
