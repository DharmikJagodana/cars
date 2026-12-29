// Body: the hidden crash structure, and the outer panels.
import * as THREE from 'three';
export default function({kit,name,split}){const {put,box,cyl,tube,both,V}=kit;
  split('under','under',(x,y,z)=>y<262&&Math.abs(x)<640||z>-900&&z<1060?'undertray':'wheel-arch-liners');split('bumperF','black',(x,y,z)=>'bumpers');
  name('bonnet',null,['bonnet','clamshell']);name('wings',null,['front-wings','clamshell']);for(const a of['bumperF','bumperR'])name(a,null,'bumpers');name('quarter',null,'rear-quarter');name('spoiler',null,'rear-spoiler');name('diffuser',null,'diffuser');
  name('windscreen',null,'windscreen');name(/^door..$|^tailgate$/,'glass','side-glass');
  both(s=>{
    tube('a-pillar',[[s*768,1120,990],[s*700,1392,710],[s*612,1606,440]],27,'strong');tube('roof-rails',[[s*612,1606,440],[s*640,1650,0],[s*640,1652,-600],[s*610,1600,-1200]],25,'body');
    tube('b-pillar',[[s*636,1636,-280],[s*770,1190,-285],[s*850,800,-300],[s*850,330,-290]],33,'strong');tube('c-pillar',[[s*610,1600,-1200],[s*690,1330,-1520],[s*740,1060,-1700],[s*730,760,-1730],[s*600,560,-1740],[s*420,500,-1750]],26,'body');
    put('sills',box(120,120,1900,18),'strong',[s*850,300,60]);
    put('crash-rails',box(84,120,900,10),'orange',[s*430,480,1660]);for(let i=0;i<5;i++)put('crash-rails',box(94,130,12,3),'dark',[s*430,480,1800+i*56]);put('bumper-beam',box(76,96,60,8),'yellow',[s*430,480,2110]);
    put('crash-rails',box(84,110,620,10),'orange',[s*430,480,-1620]);tube('crash-rails',[[s*430,330,-480],[s*430,340,-700],[s*430,400,-980],[s*430,466,-1180],[s*430,478,-1330]],40,'orange');tube('crash-rails',[[s*430,476,1240],[s*430,440,1130],[s*430,360,1020],[s*430,335,900]],40,'orange');
    tube('a-pillar',[[s*768,1120,990],[s*830,800,1060],[s*850,500,1040],[s*850,330,960]],33,'strong');
    tube('subframe',[[s*330,262,1730],[s*430,242,1600],[s*430,242,1340],[s*330,262,1210]],28,'iron')});
  tube('roof-rails',[[-612,1606,440],[0,1642,470],[612,1606,440]],22,'body');tube('roof-rails',[[-636,1648,-280],[0,1684,-280],[636,1648,-280]],22,'body');tube('roof-rails',[[-610,1600,-1200],[0,1640,-1210],[610,1600,-1200]],22,'body');
  tube('bumper-beam',[[-740,480,2030],[-430,484,2130],[0,486,2170],[430,484,2130],[740,480,2030]],48,'yellow');
  tube('subframe',[[-330,262,1730],[0,252,1740],[330,262,1730]],26,'iron');tube('subframe',[[-330,262,1210],[0,252,1200],[330,262,1210]],26,'iron');
  put('floor-pan',box(1580,14,1860,6),'body',[0,372,40]);put('floor-pan',box(250,120,1700,40),'body',[0,410,60]);for(const z of[-700,-150,400,820])put('floor-pan',box(1560,46,70,8),'iron',[0,398,z]);put('floor-pan',box(1160,14,860,6),'body',[0,520,-1400]);put('floor-pan',box(1160,160,14,6),'body',[0,446,-960]);
  put('firewall',box(1330,690,16,6),'body',[0,720,1130]);put('firewall',box(1420,60,60,12),'iron',[0,1075,1130]);
  const S=['a-pillar','b-pillar','c-pillar','roof-rails','sills','floor-pan','firewall','subframe','crash-rails','bumper-beam'];for(const m of kit.meshes)m.userData.ids.push('unibody');
  return{pickSize:.35,link:a=>a.find(i=>i!=='rear-quarter'),
    sections:{overview:{show:S,angle:[38,22],still:true},structure:{angle:[38,22],still:true,bounds:{unibody:[[-1100,60,-1900],[1100,1720,2250]]},angles:{'crash-rails':[52,26],subframe:[40,-14],'floor-pan':[36,40]}},
      'panels-and-glass':{paint:true,still:true,near:true,angle:[40,20],angles:{'rear-spoiler':[150,20],diffuser:[160,2],undertray:[40,-24],'wheel-arch-liners':[62,-6],'side-glass':[74,18],'front-wings':[60,16],'rear-quarter':[130,14]}}}}}
