// Body: the hidden crash structure, and the outer panels.
import * as THREE from 'three';
export default function({kit,name,split}){const {put,box,cyl,tube,both,V}=kit;
  split('hood','paint',(x,y,z)=>z>2020&&y<610||y<300&&z>1900?'bumpers':Math.abs(x)<600&&y>560&&z<2060?'bonnet,clamshell':'front-wings,clamshell');split('hood','black',()=>'bonnet,clamshell');
  split('shell','under',(x,y,z)=>y<165?'undertray':'wheel-arch-liners');name('cabin','under','');split('rear','paint',(x,y,z)=>z<-1480&&y>820?'rear-spoiler':'rear-quarter');split('shell','black',(x,y,z)=>z<-1500&&y<520?'diffuser':'');
  name('shell','glass','windscreen');name('doorL','glass','side-glass');name('doorR','glass','side-glass');name('rear','glass','side-glass');
  both(s=>{
    tube('a-pillar',[[s*865,800,1230],[s*780,960,740],[s*665,1095,230]],27,'strong');tube('roof-rails',[[s*665,1095,230],[s*650,1122,-120],[s*652,1120,-460]],25,'body');
    tube('b-pillar',[[s*652,1120,-460],[s*800,880,-520],[s*985,600,-600],[s*985,210,-470]],33,'strong');tube('c-pillar',[[s*652,1120,-460],[s*700,1070,-950],[s*760,960,-1480],[s*740,560,-1650],[s*600,430,-1680],[s*410,400,-1690]],26,'body');
    put('sills',box(120,120,1560,18),'strong',[s*985,180,190]);
    put('crash-rails',box(84,120,920,10),'orange',[s*400,390,1600]);for(let i=0;i<5;i++)put('crash-rails',box(94,130,12,3),'dark',[s*400,390,1780+i*60]);put('bumper-beam',box(76,96,110,8),'yellow',[s*400,400,2120]);
    put('crash-rails',box(84,110,560,10),'orange',[s*400,400,-1500]);tube('crash-rails',[[s*400,140,-560],[s*400,165,-740],[s*400,300,-1010],[s*400,385,-1190],[s*400,398,-1300]],40,'orange');
    tube('a-pillar',[[s*865,800,1230],[s*905,500,1160],[s*930,200,1000]],33,'strong');
    tube('subframe',[[s*330,250,1730],[s*430,230,1600],[s*430,230,1340],[s*330,250,1210]],28,'iron')});
  tube('roof-rails',[[-655,1112,120],[0,1140,170],[655,1112,120]],22,'body');tube('roof-rails',[[-652,1120,-460],[0,1146,-460],[652,1120,-460]],22,'body');
  tube('bumper-beam',[[-720,410,2090],[-400,410,2180],[0,410,2225],[400,410,2180],[720,410,2090]],48,'yellow');
  tube('subframe',[[-330,250,1730],[0,240,1740],[330,250,1730]],26,'iron');tube('subframe',[[-330,250,1210],[0,240,1200],[330,250,1210]],26,'iron');
  put('floor-pan',box(1840,14,1620,6),'body',[0,128,160]);put('floor-pan',box(260,150,1500,40),'body',[0,190,140]);for(const z of[-420,100,620])put('floor-pan',box(1800,46,70,8),'iron',[0,154,z]);
  put('floor-pan',box(1560,14,210,6),'body',[0,140,1060]);put('firewall',box(1560,560,16,6),'body',[0,430,1150]);put('firewall',box(1560,60,60,12),'iron',[0,720,1150]);
  const S=['a-pillar','b-pillar','c-pillar','roof-rails','sills','floor-pan','firewall','subframe','crash-rails','bumper-beam'];for(const m of kit.meshes)m.userData.ids.push('unibody');
  return{pickSize:.35,link:a=>a.find(i=>i!=='rear-quarter'),
    sections:{overview:{show:S,angle:[38,22],still:true},structure:{angle:[38,22],still:true,bounds:{unibody:[[-1100,60,-1900],[1100,1150,2300]]},angles:{'crash-rails':[52,26],subframe:[40,-14],'floor-pan':[36,40]}},
      'panels-and-glass':{paint:true,still:true,near:true,angle:[40,20],angles:{'rear-spoiler':[150,20],diffuser:[160,2],undertray:[40,-24],'wheel-arch-liners':[62,-6],'side-glass':[74,18]}}}}}
