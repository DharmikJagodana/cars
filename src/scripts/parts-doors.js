// Doors: a front door that opens, folding rear doors, and what is inside a door.
import * as THREE from 'three';
import {extend} from './stand-kit.js';
const R=Math.PI/180;
export default function({kit,name,split,pieces,car}){const {box,cyl,V,loft,lathe,cut,round,group,pipe}=extend(kit),HP=Math.PI/2;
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
  // each hinge: one leaf bolted to the pillar, one to the door, and a pin through both
  for(const y of[390,740]){const g=group(W([1030,y,945])),h=(...a)=>kit.put('door-hinges',...a,g);h(cyl(8,104,'y',20),'steel',null,null);h(cyl(13,8),'steel',[0,54,0],null);for(const [q,d]of[[-34,1],[0,-1],[34,1]])h(cyl(16,32),d>0?'iron':'alu',[0,q,0],null);
    h(loft([[0,-34,2,22,12],[-8,-34,26,22,12],[-14,0,44,70,12]],{ref:[1,0,0]}),'iron',null,null);h(loft([[0,34,2,22,12],[-8,34,26,22,12],[-14,0,44,70,12]],{ref:[1,0,0]}),'iron',null,null);h(cut(round(66,92,14),9,[],2),'iron',[-34,0,48],null);for(const [a,b]of[[-48,26],[-48,-26],[-20,0]]){h(cyl(10,8,'z',6),'steel',[a,b,40],null);h(cyl(14,3,'z'),'steel',[a,b,43],null)}
    h(loft([[0,0,-2,30,12],[-6,0,-24,32,12],[-12,0,-40,56,12]],{ref:[1,0,0]}),'alu',null,null);h(cut(round(66,72,12),9,[],2),'alu',[-34,0,-44],null);for(const b of[-20,20]){h(cyl(10,8,'z',6),'steel',[-40,b,-36],null);h(cyl(14,3,'z'),'steel',[-40,b,-39],null)}}
  // the strap has bumps along it; rollers in the box drop in behind them and hold the door
  {const a=W([985,570,985]),b=W([960,570,700]),n=8,st=[];for(let i=0;i<=n;i++){const u=i/n;st.push([a[0]+(b[0]-a[0])*u,a[1],a[2]+(b[2]-a[2])*u,7,i%3===1?30:19])}kit.put('door-check',loft(st,{n:60}),'steel');const g=group(W([965,570,870])),h=(...q)=>kit.put('door-check',...q,g);h(cut(round(62,58,10),4,[],1),'steel',[0,0,22],null);for(const q of[-1,1]){h(box(44,6,40,2),'dark',[0,q*25,0],null);h(box(6,54,40,2),'dark',[q*22,0,0],null);h(cyl(8,40,'x',20),'orange',[0,q*17,2],null);h(cyl(7,9,'z',6),'steel',[q*24,q*22,28],null)}
   const p=group(a);kit.put('door-check',cut(round(46,54,8),6,[],1),'iron',[0,0,8],null,p);kit.put('door-check',cyl(6,46,'y',14),'steel',[0,0,-6],null,p)}
  tube('impact-beam',[[1085,330,-420],[1100,400,200],[1080,500,840]],30,'strong');
  for(const z of[-180,420])tube('window-regulator',[[X-35,330,z],[X-30,620,z],[X-55,880,z]],13,'steel');put('window-regulator',cyl(58,46,'x'),'dark',[X-40,430,110]);put('window-regulator',box(60,70,120,12),'black',[X-40,430,30]);
  tube('window-regulator',[[X-36,470,110],[X-34,840,-180],[X-34,350,-180],[X-36,430,60],[X-34,350,420],[X-34,840,420],[X-36,470,110]],5,'steel');for(const z of[-180,420])put('window-regulator',box(34,46,90,6),'orange',[X-42,740,z]);
  put('window-switch',box(56,18,120,5),'dark',[862,735,430]);for(const z of[395,460])put('window-switch',box(30,14,34,4),'white',[862,748,z]);
  tube('weatherstrip',[[935,905,-480],[940,900,0],[925,892,460],[905,885,780]],13,'orange');
  kit.tube('door-seals',[[614,1560,-250],[615,1558,-85],[615,1552,85],[623,1535,253],[636,1489,416],[662,1411,566],[689,1321,710],[713,1230,853],[740,1117,960],[843,948,974],[870,778,970],[864,609,962],[839,442,938],[834,406,795],[836,406,625],[838,406,287],[841,406,-52],[842,406,-222],[863,543,-254],[873,713,-254],[882,882,-254],[800,1051,-254],[733,1221,-254],[677,1390,-254]],12,'rubber',undefined,{closed:true});
  put('door-speaker',cyl(92,34,'x'),'dark',[918,360,640]);put('door-speaker',new THREE.CylinderGeometry(84,34,40,40,1,true).rotateZ(Math.PI/2),'iron',[892,360,640]);put('door-speaker',cyl(26,16,'x'),'red',[902,360,640]);
  tube('door-wiring',[[960,650,1050],[985,640,960],[960,660,840],[935,700,600],[900,725,470]],11,'yellow');tube('door-wiring',[[935,700,600],[925,520,620],[920,400,650]],6,'blue');tube('door-wiring',[[935,700,600],[950,600,200],[965,585,-300],[962,560,-480]],6,'green');tube('door-wiring',[[965,652,1040],[985,642,975]],24,'rubber');
  // ---------- latch, handles and locks ----------
  // the latch seen from the end of the door: a steel plate with a slot, a claw that turns round the striker, and a catch that holds the claw
  {const g=group(W([985,600,-560])),h=(...a)=>kit.put('door-latch',...a,g),S=new THREE.Shape();S.moveTo(-46,-62);S.lineTo(40,-62);S.quadraticCurveTo(48,-62,48,-54);S.lineTo(48,54);S.quadraticCurveTo(48,62,40,62);S.lineTo(-46,62);S.lineTo(-46,14);S.lineTo(6,9);S.absarc(6,0,9,HP,-HP,true);S.lineTo(-46,-14);S.closePath();
   h(cut(S,5,[[-30,46,5],[34,46,5],[34,-46,5]]),'steel',[0,0,-18],null);h(cut(round(92,130,14),46,[],5),'black',[4,0,14],null);h(box(30,44,34,5),'black',[20,-84,14],null);for(const [x,y]of[[-30,46],[34,46],[34,-46]])h(cyl(8,5,'z',20),'iron',[x,y,-22],null);
   const c=new THREE.Shape();c.absarc(0,0,27,.35,5.5);c.lineTo(9,-9);c.absarc(4,0,9,-HP,HP,true);c.closePath();h(cut(c,10,[[-13,0,4]],1.5),'brass',[8,0,-27],[0,0,Math.PI]);h(cyl(5,16,'z',16),'steel',[21,0,-27],null);
   h(loft([[34,34,-27,10,14],[20,30,-27,10,16],[4,25,-27,10,9]],{ref:[0,1,0]}),'orange',null,null);h(cyl(5,16,'z',16),'steel',[34,34,-27],null)}
  tube('striker',[[1000,585,-590],[1000,585,-655],[960,585,-655],[960,585,-590]],9,'red');{const g=group(W([980,590,-664]));kit.put('striker',cut(round(56,84,12),7,[[0,30,6],[0,-30,6]],1.5),'steel',null,null,g);for(const y of[-30,30])kit.put('striker',cyl(12,7,'z',28),'iron',[0,y,5],null,g)}
  {const [x,y,z]=W([1128,760,-330]);kit.put('outer-handle',loft([[x-10,y,z+112,20,28],[x+14,y+2,z+92,14,32],[x+26,y+3,z+20,13,34],[x+24,y+2,z-60,13,34],[x+4,y,z-98,18,30],[x-12,y,z-104,18,24]],{n:60}),'steel');kit.put('outer-handle',box(12,40,34,8),'steel',[x+6,y,z-128]);kit.put('outer-handle',cyl(9,4,'x',28),'dark',[x+13,y,z-128]);kit.put('outer-handle',box(8,30,226,4),'black',[x-16,y,z-4])}bar('outer-handle',[1115,755,-400],[1005,660,-530],6,'steel');
  {const [x,y,z]=W([850,650,330]);kit.put('inner-handle',box(16,72,170,8),'dark',[x+14,y,z]);kit.put('inner-handle',loft([[x+6,y,z-56,18,34],[x-8,y+1,z-20,10,40],[x-14,y+2,z+34,9,42],[x-8,y+2,z+64,8,30]],{n:40}),'steel');kit.put('inner-handle',cyl(7,52,'y',16),'steel',[x+4,y,z-60])}tube('inner-handle',[[860,650,270],[930,640,0],[960,630,-300],[975,625,-500]],6,'dark');
  {const g=group(W([960,470,-500])),h=(...a)=>kit.put('lock-actuator',...a,g);h(cut(round(96,70,16),34,[],4).rotateY(HP),'orange',null,null);h(cyl(19,74,'z',32),'steel',[0,-46,0],null);h(cut(round(80,46,20),30,[],3).rotateY(HP),'orange',[0,-44,0],null);h(box(26,24,40,4),'black',[0,-6,64],null);h(cyl(17,6,'x',30),'brass',[20,8,-20],null);h(loft([[24,8,-20,5,18],[24,34,-14,5,12],[24,52,-10,5,10]],{ref:[0,0,1]}),'steel',null,null)}bar('lock-actuator',[962,530,-510],[975,560,-535],6,'steel');
  put('keyless-entry',box(44,14,86,7),'dark',[1560,760,-330]);put('keyless-entry',box(20,18,22,4),'red',[1560,762,-310]);for(const r of[110,190,270])put('keyless-entry',new THREE.TorusGeometry(r,4,8,40,1.3).rotateX(Math.PI/2).rotateY(.65),'red',[1560-20,760,-330],[0,Math.PI,0]);
  {const g=group(W([1012,672,-592])),h=(...a)=>kit.put('child-lock',...a,g);h(cut(round(40,56,10),4,[],1),'black',[0,0,5],null);h(cyl(15,14,'z',36),'white',null,null);h(box(6,24,5,1),'red',[0,0,-8],[0,0,.6])}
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
