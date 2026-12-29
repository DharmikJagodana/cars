// Doors: ten ways to open the same door, and what is inside it.
import * as THREE from 'three';
const R=Math.PI/180;
export default function({kit,name,split,pieces,car}){const {put,box,cyl,tube,bar,V}=kit;
  const KINDS=['conventional','rear-hinged','sliding','gullwing','falcon','scissor','butterfly','synchro-helix','swan'];
  // cut the doors along the belt line, so the falcon door can fold there
  const glassy=/glass/;for(const d of['doorL','doorR'])for(const m of['paint','black','under','trim','metal','seat','glass'])split(d,m,(x,y)=>y>880&&!/metal|seat/.test(m)?'up':'low');
  const doors=[];for(const [side,area]of[[1,'doorL'],[-1,'doorR']]){const up=new THREE.Group(),low=new THREE.Group();car.add(up,low);for(const e of pieces(area)){(e.key==='up'?up:low).add(e.m);const L=side>0;
      e.ids=[...(L?{paint:['door-shell'],black:['door-shell'],under:['door-shell'],glass:['door-glass'],trim:['door-trim'],seat:['door-trim'],metal:['door-mirror']}[e.mat]:[]),...KINDS];
      if(e.mat==='paint'){e.red=true}}up.matrixAutoUpdate=low.matrixAutoUpdate=false;doors.push({side,up,low})}
  const M=new THREE.Matrix4(),A=new THREE.Matrix4(),B=new THREE.Matrix4();
  const about=(p,...ms)=>{const m=new THREE.Matrix4().makeTranslation(...p);for(const x of ms)m.multiply(x);return m.multiply(new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2]))};
  const rx=a=>new THREE.Matrix4().makeRotationX(a*R),ry=a=>new THREE.Matrix4().makeRotationY(a*R),rz=a=>new THREE.Matrix4().makeRotationZ(a*R),tr=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z),lerp=(a,b,t)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
  // the movement of the left door, from shut (t=0) to open (t=1); the right one is its mirror image
  const F=[1070,560,930];
  const move={conventional:t=>about(F,ry(-62*t)),'rear-hinged':t=>about([1040,560,-560],ry(66*t)),swan:t=>about(F,rz(13*t),ry(-60*t)),
    sliding:t=>tr(150*lerp(0,.25,t),0,-1330*lerp(.2,1,t)),scissor:t=>about([1040,480,900],rx(68*t)),butterfly:t=>about([1000,620,930],ry(-30*t),rz(16*t),rx(58*t)),
    'synchro-helix':t=>tr(250*lerp(0,.45,t),0,0).multiply(about([1050,470,860],rx(84*lerp(.3,1,t)))),gullwing:t=>about([690,1120,0],rz(88*t))};
  let cur=null,shown=-1;
  const pose=(kind,t)=>{for(const d of doors){let up,low;if(kind==='falcon'){up=about([690,1120,0],rz(64*t));low=up.clone().multiply(about([945,890,0],rz(-58*Math.sin(Math.PI*Math.min(1,t*.62)))))}else up=low=move[kind](t);
      if(d.side<0){const mir=new THREE.Matrix4().makeScale(-1,1,1);up=mir.clone().multiply(up).multiply(mir);low=mir.clone().multiply(low).multiply(mir)}
      d.up.matrix.copy(up);d.low.matrix.copy(low);d.up.matrixWorldNeedsUpdate=d.low.matrixWorldNeedsUpdate=true}};
  // ---------- inside the left door ----------
  const X=985;
  for(const y of[390,740]){put('door-hinges',box(70,64,70,8),'steel',[1010,y,905]);put('door-hinges',cyl(17,96),'iron',[1030,y,945]);put('door-hinges',box(60,60,50,6),'steel',[1000,y,975])}
  bar('door-check',[960,570,740],[985,570,985],13,'steel');put('door-check',box(56,54,46,8),'dark',[965,570,870]);
  tube('impact-beam',[[1085,330,-420],[1100,400,200],[1080,500,840]],30,'strong');
  for(const z of[-180,420])tube('window-regulator',[[X-35,330,z],[X-30,620,z],[X-55,880,z]],13,'steel');put('window-regulator',cyl(58,46,'x'),'dark',[X-40,430,110]);put('window-regulator',box(60,70,120,12),'black',[X-40,430,30]);
  tube('window-regulator',[[X-36,470,110],[X-34,840,-180],[X-34,350,-180],[X-36,430,60],[X-34,350,420],[X-34,840,420],[X-36,470,110]],5,'steel');for(const z of[-180,420])put('window-regulator',box(34,46,90,6),'orange',[X-42,740,z]);
  put('window-switch',box(56,18,120,5),'dark',[862,735,430]);for(const z of[395,460])put('window-switch',box(30,14,34,4),'white',[862,748,z]);
  tube('weatherstrip',[[935,905,-480],[940,900,0],[925,892,460],[905,885,780]],13,'orange');
  tube('door-seals',[[945,900,-520],[955,560,-630],[950,260,-450],[960,190,-120],[965,185,500],[960,240,880],[955,640,960],[930,860,860],[930,898,400],[940,905,0]],13,'rubber',undefined,{closed:true});
  put('door-speaker',cyl(92,34,'x'),'dark',[918,360,640]);put('door-speaker',new THREE.CylinderGeometry(84,34,40,40,1,true).rotateZ(Math.PI/2),'iron',[892,360,640]);put('door-speaker',cyl(26,16,'x'),'red',[902,360,640]);
  tube('door-wiring',[[960,650,1050],[985,640,960],[960,660,840],[935,700,600],[900,725,470]],11,'yellow');tube('door-wiring',[[935,700,600],[925,520,620],[920,400,650]],6,'blue');tube('door-wiring',[[935,700,600],[950,600,200],[965,585,-300],[962,560,-480]],6,'green');tube('door-wiring',[[965,652,1040],[985,642,975]],24,'rubber');
  // ---------- latch, handles and locks ----------
  put('door-latch',box(70,130,90,10),'steel',[985,610,-545]);const claw=put('door-latch',new THREE.TorusGeometry(26,10,10,30,4.4),'brass',[985,610,-598],[0,0,-.6]);
  tube('striker',[[1000,585,-590],[1000,585,-655],[960,585,-655],[960,585,-590]],9,'red');put('striker',box(90,70,10,4),'steel',[980,600,-664]);
  put('outer-handle',box(26,34,200,10),'steel',[1136,760,-330]);bar('outer-handle',[1115,755,-400],[1005,660,-530],6,'steel');
  put('inner-handle',box(26,30,130,10),'alu',[850,650,330]);tube('inner-handle',[[860,650,270],[930,640,0],[960,630,-300],[975,625,-500]],6,'dark');
  put('lock-actuator',box(56,110,76,10),'orange',[960,480,-500]);bar('lock-actuator',[962,530,-510],[975,560,-535],6,'steel');
  put('keyless-entry',box(44,14,86,7),'dark',[1560,760,-330]);put('keyless-entry',box(20,18,22,4),'red',[1560,762,-310]);for(const r of[110,190,270])put('keyless-entry',new THREE.TorusGeometry(r,4,8,40,1.3).rotateX(Math.PI/2).rotateY(.65),'red',[1560-20,760,-330],[0,Math.PI,0]);
  put('child-lock',cyl(15,20,'z'),'white',[966,562,-594]);put('child-lock',box(7,24,8,2),'red',[966,562,-606]);
  put('manual-release',box(24,18,90,6),'yellow',[846,520,200]);tube('manual-release',[[858,520,160],[930,530,-60],[960,575,-320],[975,592,-500]],6,'yellow');
  const inner=[...['door-hinges','door-check','impact-beam','window-regulator','window-switch','weatherstrip','door-seals','door-speaker','door-wiring']];
  const redMat=new THREE.MeshPhysicalMaterial({color:0xb8141a,metalness:.1,roughness:.35,clearcoat:1,side:THREE.DoubleSide});let red=false;
  return{pickSize:.12,
    enter(st){const on=!st.section||st.section==='types';if(on===red)return;red=on;for(const d of doors)for(const g of[d.up,d.low])for(const m of g.children)if(m.userData.mat?.color&&m.userData.mat!==redMat&&m.userData.area&&pieces(m.userData.area).find(e=>e.m===m)?.red||m.userData.mat===redMat){m.userData.was??=m.userData.mat;m.userData.mat=on?redMat:m.userData.was}},
    link:a=>a[0],
    sections:{overview:{paint:true,plain:true,angle:[42,16],control:{label:'How far open',min:0,max:100,value:0,text:v=>v+'%',auto:true}},
      types:{paint:true,plain:true,noLabels:true,angle:[42,16],control:{label:'How far open',min:0,max:100,value:0,text:v=>v+'%',auto:true},angles:{sliding:[62,18],'rear-hinged':[66,18],gullwing:[34,12],falcon:[30,10]},wideOpen:true},
      'inside-a-door':{angle:[58,14],still:true,cover:['door-shell','door-trim'],far:['door-shell','door-trim'],bounds:{'door-shell':[[840,150,-700],[1180,1110,1000]],'door-trim':[[740,150,-700],[1180,1110,1000]]},angles:{'door-trim':[-50,14],'window-switch':[-55,20],'door-speaker':[-60,8]},whole:false},
      'locks-and-safety':{angle:[122,12],still:true,context:['door-shell'],angles:{'inner-handle':[-60,14],'manual-release':[-60,14],'keyless-entry':[70,24]}}},
    pose(t,st,p){const on=!st.section||st.section==='types',kind=on&&KINDS.includes(p)?p:'conventional';let k=0;
      if(on){if(st.play){const c=t%5.2;k=c<1.6?c/1.6:c<3?1:c<4.4?1-(c-3)/1.4:0;k=k*k*(3-2*k);st.onAuto?.(Math.round(k*100))}else k=st.value/100}
      const key=kind+k.toFixed(4);if(key===cur)return false;cur=key;pose(kind,k);return true}}}
