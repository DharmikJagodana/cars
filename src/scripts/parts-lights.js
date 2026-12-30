// Lights, wipers, mirrors, cameras and sensors.
import * as THREE from 'three';
export default function({kit,name,split,pieces,model}){const {put,box,cyl,tube,ring,group,both,V,PI,H}=kit;
  const LAMP=['headlamp-unit','low-beam','high-beam','drl','led-headlight','matrix-led','levelling'];name('lampF',null,LAMP);name('lampR',/lensr|tail/,['tail-lights','brake-lights']);split('lampR','signal',(x,y)=>y<500?'reflectors':'');
  name('windscreen','glass',['windscreen']);name(/^mirror/,null,['door-mirror']);name(/^mirror/,'amber',['indicators','hazards','door-mirror']);name('imirror',null,'interior-mirror');name('steer',null,'driver-wheel');
  // the spot where a straight line meets the outside of the car: from ahead or behind (axis z) or from above (axis y)
  const ray=new THREE.Raycaster(),two=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),skin=(areas,mat)=>pieces(areas,mat).map(e=>{const m=new THREE.Mesh(e.m.geometry,two);e.m.updateWorldMatrix(true,false);m.matrixWorld.copy(e.m.matrixWorld);return m});
  const bumpers=skin(/^bumper/),rearGlass=skin('tailgate','glass'),screen=skin('windscreen','glass'),hit=(L,p,d)=>{ray.set(V(...p),V(...d));return ray.intersectObjects(L,false)[0]?.point};
  const glow=(c,k=2)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k,roughness:.4}),amber=glow('#ff9a1f'),red=glow('#ff2a1f'),white=glow('#ffffff',1.6),dimR=glow('#8c0d0d',.5);
  // beams: a flattened cone from each lamp, cut off along the top for low beam
  const cone=(l,w,h,drop)=>{const g=new THREE.BufferGeometry(),n=28,p=[],ix=[];p.push(0,0,0);for(let i=0;i<=n;i++){const a=i/n*2*PI;p.push(w*Math.cos(a),-drop+h*Math.max(-1,Math.min(.18,Math.sin(a))),l)}for(let i=1;i<=n;i++)ix.push(0,i,i+1);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
  const full=(l,w,h)=>{const g=new THREE.ConeGeometry(1,l,30,1,true);g.translate(0,-l/2,0).rotateX(-H).scale(w,h,1);return g};
  both(s=>{const L=[s*672,774,2128],line=(id,m,pts,r)=>tube(id,pts.map(([x,y,z])=>[s*x,y,z]),r,m),DAY=[[516,781,2178],[580,787,2158],[640,793,2132],[700,800,2100],[770,811,2047],[838,824,1958]],BACK=[[640,938,-1956],[710,939,-1931],[760,940,-1906],[800,941,-1880]];put('low-beam',cone(2600,620,430,420),'beam',L);put('high-beam',full(3800,420,300),'high',L,[0,s*-.02,0]);
    for(let i=0;i<8;i++)if(!(s>0?i===2||i===3:i===5||i===4))put('matrix-led',new THREE.BoxGeometry(86,150,2200).translate(0,0,1100),i%2?'beam':'high',L,[0,(i-3.5)*.075,0]);
    put('fog-lights',cyl(24,24,'z'),white,[s*714,492,2076]);line('drl',white,DAY,7);
    for(const id of['indicators','hazards'])line(id,amber,DAY.slice(2).map(([x,y,z])=>[x,y+1,z+3]),9);
    put('reversing-lights',box(110,30,20,8),white,[s*500,906,-1984],[0,s*.1,0]);for(const id of['indicators','hazards'])line(id,amber,BACK,12);
    put('blind-spot',box(90,70,30,8),'red',[s*800,600,-1925],[0,s*.6,0]);put('blind-spot',new THREE.CylinderGeometry(1500,1500,60,24,1,false,0,.8).rotateY(s>0?PI/2:PI*1.5-.8),'wave',[s*840,600,-1880])});
  put('fog-lights',box(150,22,14,6),red,[-660,484,-1996],[0,-.12,0]);put('third-brake-light',box(420,12,16,5),red,[0,1562,-1592]);put('plate-light',box(70,12,18,5),white,[0,866,-2012]);put('plate-light',box(520,104,6,3),'white',[0,802,-2007]);
  put('levelling',cyl(30,70,'z'),'orange',[672,774,1990]);put('levelling',cyl(30,70,'z'),'orange',[-672,774,1990]);
  put('headlamp-unit',box(10,10,10),'dark',[700,640,2120]).visible=false;kit.meshes.pop().removeFromParent();
  // wipers: two arms that sweep together; the glass leans back about 29 degrees
  const base=[[330,1112,1302],[-300,1116,1308]],arms=base.map(p=>{const tilt=group(p);tilt.rotation.x=-.555;const g=group([0,0,0],tilt);put('wiper-blades',box(16,10,430,4),'black',[0,34,-215],null,g);put('wiper-blades',box(10,22,560,3),'rubber',[0,24,-430],[0,.08,0],g);put('wiper-motor',cyl(20,40),'steel',[0,0,0],null,g);return g});
  put('wiper-motor',cyl(42,130,'x'),'dark',[60,1030,1370]);const crank=group([60,1075,1360]);put('wiper-motor',box(80,10,22,4),'steel',[40,0,0],null,crank);tube('wiper-motor',[[70,1080,1370],[330,1092,1365]],8,'steel');tube('wiper-motor',[[50,1080,1370],[-300,1092,1365]],8,'steel');for(const x of[330,-300]){put('wiper-motor',cyl(9,70),'steel',[x,1108,1350]);put('wiper-motor',box(24,10,40,4),'steel',[x,1094,1356])}
  put('washers',box(200,190,150,24),'clear',[-560,470,1960]);put('washers',box(190,110,140,20),'coolant',[-560,430,1960]);tube('washers',[[-560,570,1960],[-600,800,1850],[-420,1000,1640],[-180,1070,1470]],7,'blue');for(const x of[-200,200])put('washers',box(36,12,22,4),'dark',[x,1084,1440]);tube('washers',[[-180,1070,1470],[0,1064,1480],[200,1072,1460]],7,'blue');
  for(let i=0;i<11;i++){const y=1192+i*31,q=[];for(let j=-6;j<=6;j++){const p=hit(rearGlass,[j*(90-i*1.9),y,-3000],[0,0,1]);if(p)q.push([p.x,p.y,p.z-3])}tube('demister',q,3.5,'red')}put('demister',box(760,20,60,8),'orange',[0,1140,1040]);
  put('rain-sensor',cyl(26,20),'blue',[70,1566,552],[.55,0,0]);
  put('front-camera',box(110,40,70,8),'dark',[-50,1548,556],[.55,0,0]);put('front-camera',cyl(14,24,'z'),'red',[-50,1540,596]);put('front-camera',full(3000,900,330),'high',[-50,1536,606],[.1,0,0]);
  put('front-radar',box(150,90,40,8),'red',[0,440,2165]);put('front-radar',full(3200,520,110),'wave',[0,440,2210]);
  for(const [z,r]of[[2300,0],[-1935,PI]])for(const x of[-700,-260,260,700]){const h=z>0?560:600,zz=hit(bumpers,[x,h,z>0?4000:-4000],[0,0,z>0?-1:1])?.z??z;put('parking-sensors',cyl(20,18,'z'),'steel',[x,h,zz]);for(const k of[130,230])put('parking-sensors',new THREE.TorusGeometry(k,5,6,24,1.1).rotateX(H).rotateY(-PI/2+.55+PI+r+PI/2),'red',[x,h,zz])}
  put('rear-camera',box(50,34,30,8),'dark',[0,884,-2006]);put('rear-camera',cyl(12,16,'z'),'red',[0,882,-2022]);put('rear-camera',full(1700,850,300).rotateY(PI),'high',[0,874,-2026],[-.24,0,0]);
  const lane=new THREE.BoxGeometry(60,4,900);for(const z of[-1500,0,1500,3000])both(s=>put('lane-assist',lane,'white',[s*1750,3,z]));
  // the car's own steering wheel, with the cruise buttons on its two spokes
  const sw=group([-370,1112,452]);sw.rotation.x=-.38;
  for(const q of[-1,1]){put('cruise-control',box(66,56,16,8),'orange',[q*88,2,-8],null,sw);for(const y of[-14,14])put('cruise-control',box(46,18,10,4),'red',[q*88,2+y,-18],null,sw)}kit.anchors['cruise-control']=V(-458,1118,440);
  model.mats.paint.color.set('#4a4d52');                                             // a darker car, so its lights stand out
  for(const k of['headlamp-unit','low-beam','high-beam'])kit.anchors[k]=V(672,774,2126);kit.anchors.drl=V(700,802,2102);kit.anchors.indicators=V(740,952,-1914);kit.anchors['tail-lights']=V(560,936,-1974);kit.anchors['brake-lights']=V(-560,936,-1974);
  const F=[[-1150,0,500],[1150,1600,4300]],fr=[42,16];
  const beams={'low-beam':[62,20],'high-beam':[62,20],'matrix-led':[24,30]};
  return{pickSize:.2,link:a=>a[0],
    sections:{overview:{paint:true,show:['drl','low-beam','indicators','fog-lights'],angle:[44,16],keep:true,plain:false},
      headlights:{paint:true,show:['drl'],angle:fr,angles:beams,near:true,keep:true,bounds:{'low-beam':F,'high-beam':F,'matrix-led':F}},
      signals:{paint:true,show:['tail-lights','brake-lights','indicators','third-brake-light','reversing-lights'],angle:[142,20],near:true,keep:true,bounds:{indicators:[[-1150,0,-2090],[1150,1720,2260]],hazards:[[-1150,0,-2090],[1150,1720,2260]],'brake-lights':[[-960,300,-2090],[960,1660,-1100]],'tail-lights':[[-960,300,-2090],[960,1660,-1100]]}},
      'seeing-out':{angle:[46,28],context:['driver-wheel'],show:['wiper-blades','wiper-motor','washers','rain-sensor','interior-mirror','front-camera','front-radar','rear-camera','parking-sensors','blind-spot','door-mirror','demister','cruise-control','lane-assist'],hideCones:true,
        angles:{'cruise-control':[-150,24],'rear-camera':[150,24],demister:[150,40],'blind-spot':[140,40],'parking-sensors':[50,30]},bounds:{'front-camera':[[-900,0,0],[900,1700,3300]],'front-radar':[[-900,0,1200],[900,900,4600]],'rear-camera':[[-900,0,-3300],[900,900,-1700]],'blind-spot':[[-2300,0,-3000],[2300,900,400]],'lane-assist':[[-1800,0,-2090],[1800,1600,3400]],'parking-sensors':[[-1000,0,-2500],[1000,1100,2700]]}}},
    enter(st,p){for(const m of kit.meshes){const u=m.userData;u.all??=u.ids;const translucent=/^(Mesh)Basic/.test(m.material.type)||u.mat?.isMeshBasicMaterial;u.basic??=translucent;
        // beams and sensor fields only show for the part that was picked
        u.ids=u.basic||/drl|matrix|fog|hazards|lane|reflectors/.test(u.all[0])?(p&&u.all.includes(p)||(!p&&(u.all[0]==='drl'||!st.section&&u.all[0]==='low-beam'))?u.all:[]):p&&st.section!=='seeing-out'?(u.all.includes(p)?u.all:[]):u.all}},
    pose(t,st,p){if(st.section!=='seeing-out'){const blink=t%.9<.5,on=k=>p===k;for(const e of pieces(/^mirror/,'amber'))e.m.material=(p==='indicators'||p==='hazards'||!p)&&blink&&st.section==='signals'?amber:model.mats.amber;
      for(const e of pieces('lampR','tail'))e.m.material=p==='brake-lights'?red:p==='tail-lights'?dimR:st.section==='signals'&&!p?red:model.mats.tail;
      for(const m of kit.meshes)if(/indicators|hazards/.test(m.userData.part)){const lone=p==='indicators';m.visible=m.userData.ids.length>0&&m.userData.look!=='hide'&&blink&&(!lone||m.position.x>0)}
      for(const e of pieces('lampF','headlight'))e.m.material=st.section!=='signals'?white:model.mats.headlight}
      const s=st.section==='seeing-out'?(1-Math.cos(t*2.6))/2:0;arms.forEach(a=>a.rotation.y=-1.35+s*1.25);crank.rotation.y=t*2.6;return false}}}
