// Doors: a front door that opens, folding rear doors, and what is inside a door.
import * as THREE from 'three';
const R=Math.PI/180;
export default function({kit,name,split,pieces,car}){const {box,cyl,V}=kit;
  // the rear doors are cut along the belt line, because a falcon door folds there
  for(const d of['doorRL','doorRR'])for(const m of['paint','black','trim','trim2','glass'])split(d,m,(x,y)=>y>1172?'up':'low');
  const FULL=['conventional'],doors=[];
  for(const [side,q]of[[1,'L'],[-1,'R']])for(const back of[false,true]){const up=new THREE.Group(),low=new THREE.Group();car.add(up,low);
      for(const e of pieces(back?'doorR'+q:new RegExp(`^(doorF|mirror)${q}$`))){(e.key==='up'?up:low).add(e.m);
        const id=e.area[0]==='m'?'door-mirror':e.mat==='glass'?'door-glass':/trim|seat/.test(e.mat)?'door-trim':'door-shell';e.ids=back?['falcon']:side>0?[id,...FULL]:[...FULL];}
      up.matrixAutoUpdate=low.matrixAutoUpdate=false;doors.push({side,back,up,low})}
  const about=(p,...ms)=>{const m=new THREE.Matrix4().makeTranslation(...p);for(const x of ms)m.multiply(x);return m.multiply(new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2]))},ry=a=>new THREE.Matrix4().makeRotationY(a*R),rz=a=>new THREE.Matrix4().makeRotationZ(a*R),I=new THREE.Matrix4(),mir=new THREE.Matrix4().makeScale(-1,1,1);
  // the movement of the left doors, from shut (t=0) to open (t=1); the right ones are the mirror image
  const pose=(kind,t)=>{for(const d of doors){let up=I,low=I;if(kind==='falcon'&&d.back){up=about([620,1600,0],rz(96*t));low=up.clone().multiply(about([826,1172,0],rz(-52*Math.sin(Math.PI*t)-24*t)))}else if(kind!=='falcon'&&!d.back)up=low=about([905,700,985],ry(-64*t));
      if(d.side<0){up=mir.clone().multiply(up).multiply(mir);low=mir.clone().multiply(low).multiply(mir)}
      d.up.matrix.copy(up);d.low.matrix.copy(low);d.up.matrixWorldNeedsUpdate=d.low.matrixWorldNeedsUpdate=true}};
  let cur=null;
  // ---------- inside the left front door ----------
  // these parts were drawn for a longer, lower door: W moves each point to its place in this one
  const W=([x,y,z])=>[x<1150?815+(x-950)*.7:955+(x-1150)*.7,410+(y-190)*1.035,990-(975-z)*.793],put=(i,g,m,p,r)=>kit.put(i,g,m,p&&W(p),r),tube=(i,q,r,m,a,o)=>kit.tube(i,q.map(W),r,m,a,o),bar=(i,a,b,r,m)=>kit.bar(i,W(a),W(b),r,m);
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
  const redMat=new THREE.MeshPhysicalMaterial({color:0xb8141a,metalness:.1,roughness:.35,clearcoat:1,side:THREE.DoubleSide});let red='';
  return{pickSize:.12,
    // the doors that move are painted red
    enter(st,p){const on=!st.section||st.section==='types',w=on?(p==='falcon'?/^doorR/:/^doorF/):/^$/;if(String(w)===red)return;red=String(w);for(const e of pieces(/^door/,'paint')){const u=e.m.userData;u.was??=u.mat;u.mat=w.test(e.area)?redMat:u.was}},
    link:a=>a[0],
    sections:{overview:{paint:true,plain:true,angle:[42,16],control:{label:'How far open',min:0,max:100,value:0,text:v=>v+'%',auto:true}},
      types:{paint:true,plain:true,noLabels:true,angle:[42,16],control:{label:'How far open',min:0,max:100,value:0,text:v=>v+'%',auto:true},angles:{falcon:[128,14]},wideOpen:true},
      'inside-a-door':{angle:[58,14],still:true,cover:['door-shell','door-trim'],far:['door-shell','door-trim'],bounds:{'door-shell':[[660,380,-330],[1000,1660,1020]],'door-trim':[[640,380,-330],[1000,1500,1020]]},angles:{'door-trim':[-50,14],'window-switch':[-55,20],'door-speaker':[-60,8]},whole:false},
      'locks-and-safety':{angle:[122,12],still:true,context:['door-shell'],angles:{'inner-handle':[-60,14],'manual-release':[-60,14],'keyless-entry':[70,24]}}},
    pose(t,st,p){const on=!st.section||st.section==='types',kind=on&&p==='falcon'?p:'conventional';let k=0;
      if(on){if(st.play){const c=t%5.2;k=c<1.6?c/1.6:c<3?1:c<4.4?1-(c-3)/1.4:0;k=k*k*(3-2*k);st.onAuto?.(Math.round(k*100))}else k=st.value/100}
      const key=kind+k.toFixed(4);if(key===cur)return false;cur=key;pose(kind,k);return true}}}
