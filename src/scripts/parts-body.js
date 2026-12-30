// Body: the hidden crash structure, and the outer panels.
import * as THREE from 'three';
import {extend} from './stand-kit.js';
export default function({kit,name,split}){const {put,box,cyl,loft,lathe,cut,round,both,H}=extend(kit);
  split('under','under',(x,y,z)=>y<262&&Math.abs(x)<640||z>-900&&z<1060?'undertray':'wheel-arch-liners');split('bumperF','black',(x,y,z)=>'bumpers');
  name('bonnet',null,['bonnet','clamshell']);name('wings',null,['front-wings','clamshell']);for(const a of['bumperF','bumperR'])name(a,null,'bumpers');name('quarter',null,'rear-quarter');name('spoiler',null,'rear-spoiler');name('diffuser',null,'diffuser');
  name('windscreen',null,'windscreen');name(/^door..$|^tailgate$/,'glass','side-glass');
  const bump=(p,r,h)=>put('floor-pan',cyl(r,h,'y',40),'iron',p);
  both(s=>{const X={ref:[1,0,0]};
    // pillars and rails are pressed steel boxes: wide where they join the sill, narrow at the glass
    put('a-pillar',loft([[s*856,330,985,150,86],[s*858,520,1040,120,84],[s*836,800,1062,104,80],[s*770,1120,990,84,66],[s*700,1392,710,62,50],[s*614,1606,440,60,46]],X),'strong');
    put('roof-rails',loft([[s*612,1606,440,58,44],[s*640,1650,0,66,46],[s*640,1652,-600,66,46],[s*610,1600,-1200,70,46]],X),'body');
    put('b-pillar',loft([[s*850,318,-290,300,84],[s*852,430,-290,176,88],[s*850,800,-300,142,84],[s*778,1190,-285,104,64],[s*690,1470,-280,86,50],[s*640,1640,-280,150,44]],{...X,n:60}),'strong');for(const y of[470,640,860])put('b-pillar',cyl(17,8,'x'),'dark',[s*(y>800?885:896),y,-300]);
    put('c-pillar',loft([[s*610,1600,-1200,120,46],[s*688,1330,-1490,190,64],[s*742,1060,-1640,200,72],[s*735,760,-1690,170,72],[s*640,560,-1720,130,80],[s*440,500,-1750,110,80]],{...X,n:60}),'body');
    const sill=new THREE.Shape([[-52,-66],[40,-66],[58,-40],[58,34],[36,62],[8,70],[8,100],[0,100],[0,70],[-52,70]].map(([x,y])=>new THREE.Vector2(s*x,y)));put('sills',new THREE.ExtrudeGeometry(sill,{depth:1980,bevelEnabled:true,bevelSize:3,bevelThickness:3,bevelSegments:2}).translate(s*850,296,-930),'strong');for(let i=0;i<7;i++)put('sills',cyl(20,8,'x'),'dark',[s*909,292,-760+i*270]);
    // front rail, with folds pressed in so that it crumples from the front, and a short crash box ahead of it
    put('crash-rails',loft([[s*430,480,1990,84,122],[s*430,480,1300,88,126],[s*430,452,1160,92,128],[s*430,366,1030,96,112],[s*430,332,880,96,90]]),'orange');for(let i=0;i<4;i++)put('crash-rails',box(80,132,16,4),'dark',[s*430,480,1660+i*84]);
    put('crash-rails',box(118,156,10,3),'iron',[s*430,480,1996]);put('crash-rails',loft([[s*430,480,2000,76,104],[s*430,480,2112,66,88]]),'yellow');for(let i=0;i<3;i++)put('crash-rails',box(70,100,7,2),'dark',[s*430,480,2026+i*28]);
    put('crash-rails',loft([[s*430,322,-460,90,80],[s*430,342,-700,90,90],[s*430,410,-980,90,110],[s*430,472,-1180,86,112],[s*430,480,-1420,84,110],[s*430,480,-1930,80,104]]),'orange');
    // strut tower and the panel between it and the rail
    put('unibody',lathe([[14,0],[60,0],[96,-14],[112,-60],[128,-300]],'y',48),'body',[s*480,806,1484]);put('unibody',loft([[s*690,770,1960,60,40],[s*720,850,1500,76,46],[s*772,900,1090,86,60]]),'body');
    put('subframe',loft([[s*330,250,1770,64,52],[s*400,244,1650,76,56],[s*372,236,1484,96,60],[s*400,244,1330,80,56],[s*350,258,1170,70,52]]),'iron');for(const [x,z]of[[330,1770],[350,1170]]){put('subframe',cyl(38,64),'iron',[s*x,256,z]);put('subframe',cyl(25,72),'rubber',[s*x,256,z]);put('subframe',cyl(9,92,'y',12),'steel',[s*x,258,z]);put('subframe',cyl(17,10,'y',6),'steel',[s*x,214,z])}
    for(const z of[1674,1294]){put('subframe',loft([[s*380,238,z,58,46],[s*330,222,z,44,56]]),'iron')}});
  const across=(id,x,y,z,w,h,m,lift=36)=>put(id,loft([[-x,y,z,w,h],[-x*.5,y+lift*.8,z,w,h],[0,y+lift,z,w,h],[x*.5,y+lift*.8,z,w,h],[x,y,z,w,h]]),m);across('roof-rails',620,1604,440,62,34,'body');across('roof-rails',640,1648,-280,86,34,'body');across('roof-rails',614,1600,-1200,70,36,'body',42);
  put('bumper-beam',loft([[-730,480,2050,44,104],[-430,480,2132,52,118],[0,480,2166,52,118],[430,480,2132,52,118],[730,480,2050,44,104]]),'yellow');for(const q of[-1,1])put('bumper-beam',loft([[-600,480+q*26,2110,20,18],[0,480+q*26,2192,20,18],[600,480+q*26,2110,20,18]]),'iron');
  put('subframe',loft([[-340,250,1740,60,50],[0,232,1752,70,46],[340,250,1740,60,50]]),'iron');put('subframe',loft([[-370,246,1250,120,46],[0,232,1236,150,40],[370,246,1250,120,46]]),'iron');
  // floor: pressed sheet with a tunnel, long ribs, seat cross-members and a well for the spare wheel
  put('floor-pan',box(1580,10,1900,4),'body',[0,340,20]);put('floor-pan',loft([[0,372,960,300,110],[0,378,500,250,96],[0,372,-300,230,84],[0,360,-900,230,60]]),'body');both(s=>{for(const x of[230,350,560,680])put('floor-pan',loft([[s*x,344,880,34,16],[s*x,344,480,34,16]]),'body');for(const x of[260,440,620])put('floor-pan',loft([[s*x,344,-360,34,16],[s*x,344,-860,34,16]]),'body');for(const z of[330,-190])put('floor-pan',loft([[s*130,372,z,86,58],[s*790,366,z,86,50]]),'iron');bump([s*470,342,680],34,14)});
  put('floor-pan',cut(round(1160,860,60),10,[[0,-60,290]]).rotateX(H),'body',[0,520,-1400]);put('floor-pan',lathe([[0,-150],[230,-150],[270,-130],[288,-20],[300,2]],'y',64),'body',[0,520,-1460]);put('floor-pan',loft([[0,340,-930,1180,12],[0,430,-950,1180,12],[0,522,-985,1180,12]],{ref:[0,0,1]}),'body');
  // bulkhead: a pressed panel with holes for the steering column, the brake servo and the heater
  {const S=new THREE.Shape([[-690,-370],[-690,-120],[-760,60],[-760,370],[760,370],[760,60],[690,-120],[690,-370],[190,-370],[130,-270],[-130,-270],[-190,-370]].map(p=>new THREE.Vector2(...p)));put('firewall',cut(S,12,[[-324,100,66],[-250,-150,48],[-20,80,26],[60,80,26],[330,40,40],[-560,150,32]],3),'body',[0,700,1120]);
   for(const [x,y,w]of[[-560,-10,200],[560,-40,220],[560,-130,220],[0,-120,300],[0,-190,300],[560,220,260],[0,220,330]])put('firewall',loft([[x-w/2,700+y,1130,26,12],[x+w/2,700+y,1130,26,12]]),'body');put('firewall',loft([[-770,1078,1110,120,56],[0,1096,1150,130,60],[770,1078,1110,120,56]]),'iron')}
  const S=['a-pillar','b-pillar','c-pillar','roof-rails','sills','floor-pan','firewall','subframe','crash-rails','bumper-beam'];for(const m of kit.meshes)if(m.userData.part!=='unibody')m.userData.ids.push('unibody');
  return{pickSize:.35,link:a=>a.find(i=>i!=='rear-quarter'),
    sections:{overview:{show:S,angle:[38,22],still:true},structure:{angle:[38,22],still:true,bounds:{unibody:[[-1100,60,-1900],[1100,1720,2250]]},angles:{'crash-rails':[52,26],subframe:[40,-14],'floor-pan':[36,40]}},
      'panels-and-glass':{paint:true,still:true,near:true,angle:[40,20],angles:{'rear-spoiler':[150,20],diffuser:[160,2],undertray:[40,-24],'wheel-arch-liners':[62,-6],'side-glass':[74,18],'front-wings':[60,16],'rear-quarter':[130,14]}}}}}
