// Headlights and signal lights: a real car on a dark road, and one headlamp opened up. Lengths in mm, front towards +z.
import * as THREE from 'three';
import {car} from './stand-cars.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),H=Math.PI/2;
const paintTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const ROUND=()=>paintTex(128,128,(g)=>{const r=g.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
let round;
// a soft shine around a lamp; it always faces the viewer
const shine=(p,color,size,parent,opacity=.9)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:round??=ROUND(),color,transparent:true,opacity,depthWrite:false,toneMapped:false}));s.position.set(...p);s.scale.setScalar(size);parent.add(s);return s};
// the light that lands on the road: a fan drawn from the lamp, length and spread in mm
const pool=(k,x,z,len,spread,color,o={})=>{const W=spread*2,t=paintTex(256,512,(g,w,h)=>{const id=g.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=1-j/h,u=(i/w-.5)*2,fan=.1+.9*Math.pow(v,.8),e=Math.abs(u)/fan,side=Math.max(0,1-e*e),L=o.cut?(u*o.cut>0?1:.72):1,end=v>L?0:Math.min(1,(L-v)*6),a=side**1.2*Math.min(1,v*9)*end*(1-.45*v),q=(j*w+i)*4;id.data[q]=id.data[q+1]=id.data[q+2]=255;id.data[q+3]=255*a*(o.a||.85)}g.putImageData(id,0,0)});
  const m=k.put('x',new THREE.PlaneGeometry(W,len).rotateX(-H).rotateY(Math.PI),new THREE.MeshBasicMaterial({map:t,color,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),[x,14,z+(o.back?-1:1)*len/2],o.back?[0,Math.PI,0]:null);m.userData.noFrame=true;return m};
const beam=(k,p,l,w,h,color,a,rot)=>{const g=new THREE.ConeGeometry(1,l,40,1,true).translate(0,-l/2,0).rotateX(-H).scale(w,h,1),m=k.put('x',g,new THREE.MeshBasicMaterial({color,transparent:true,opacity:a,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),p,rot);m.userData.noFrame=true;return m};

// the car on a piece of dark road; lamps come back sorted by what they do
async function night(k,o={}){const [z0,z1]=o.road||[-3400,6400],c=await car(k,'crossover'),mats={},dim=m=>mats[m.uuid]??=(()=>{const q=m.clone();if(!q.transparent)q.color.multiplyScalar(.8);return q})();
  const lamps={};for(const m of c.all){const n=m.material.name;if(/brakelights_red|front_lamps|back_blinkers|rearlights_white/.test(n))lamps[n.replace(/@.*/,'')]=m;else m.material=dim(m.material)}
  const road=k.put('x',k.box(4200,60,z1-z0,20),k.mat(0x2b2d31,0,.95),[0,-32,(z0+z1)/2]);road.userData.noFrame=true;
  for(const x of[-1900,1900])k.put('x',k.box(70,4,z1-z0-200,1),k.mat(0xb9bbb8,0,.9),[x,1,(z0+z1)/2]).userData.noFrame=true;
  // front lamps: the big ones above, the low strip in the bumper
  const cutOut=(m,planes)=>{const q=k.group();c.cut(planes,q,x=>x===m);return q.children[0]||null};
  const L={front:lamps.front_lamps,red:lamps.brakelights_red,amber:lamps.back_blinkers,white:lamps.rearlights_white};
  L.frontLow=cutOut(L.front,[[0,-1,0,-760]]);L.high=cutOut(L.red,[[0,1,0,1300]]);L.low=cutOut(L.red,[[0,-1,0,-760]]);
  L.amberL=cutOut(L.amber,[[1,0,0,0]]);
  const flat=(col,x)=>k.mat(col,.1,.25,x);const off={front:flat(0xc9ced2),red:flat(0x5a0d10),amber:flat(0x8a4a14),white:flat(0xc9ced2)};
  for(const [n,q]of[['front','front'],['frontLow','front'],['red','red'],['high','red'],['low','red'],['amber','amber'],['amberL','amber'],['white','white']])if(L[n])L[n].material=off[q];
  const on=(m,col)=>{if(m)m.material=k.glow(col)};
  return{c,L,off,on,g:k.group()}}
const FRONT=[[-1050,0,-2300],[1050,1650,2400]],AHEAD=[[-1500,0,-2300],[1500,1650,5600]],REAR=[[-1050,150,-2400],[1050,1600,-700]],WHITE=0xfff3d0,RED=0xff2a1c,AMBER=0xffa11c;
const LX=690,LY=850,LZ=1900;
const ahead=(len,spread,o)=>async k=>{const n=await night(k,{road:[-2700,6400]});n.on(n.L.front,0xffffff);for(const s of[-1,1])shine([s*LX,LY,LZ+40],WHITE,900,n.g);const P=[-1,1].map(s=>pool(k,s*LX*.7,LZ+250,len,spread,WHITE,o)),B=[-1,1].map(s=>beam(k,[s*LX,LY,LZ],len*(o.b||.8),spread*.55,o.h,WHITE,.16,[o.tilt||0,0,0]));return{P,B,n}};
const signal=(f,o={})=>async k=>{const n=await night(k,{road:o.road||[-4300,2700]});const r=f(k,n)||{};return{angle:[152,14],box:REAR,...r}};
const X={
  'low-beam':async k=>{await ahead(3000,1150,{cut:1,h:300,tilt:.16,b:.85})(k);return{angle:[58,24],box:AHEAD,notes:{'Bright close by':[0,20,3300],'Dark further away':[0,20,5900]}}},
  'high-beam':async k=>{await ahead(4400,1500,{h:420,tilt:.04,b:.98})(k);return{angle:[58,24],box:AHEAD,notes:{'Reaches far down the road':[0,20,5600]}}},
  drl:async k=>{const n=await night(k,{road:[-2700,3000]});n.on(n.L.frontLow,0xffffff);for(const s of[-1,1])shine([s*775,580,2060],0xffffff,520,n.g);return{angle:[30,10],box:[[-1050,100,700],[1050,1500,2300]],notes:{'Small white lights, on by day':[759,596,1932]}}},
  'matrix-led':async k=>{const n=await night(k,{road:[-2700,7600]});n.on(n.L.front,0xffffff);for(const s of[-1,1])shine([s*LX,LY,LZ+40],WHITE,800,n.g);const o=k.group([0,0,5900]),a=[],N=9;await car(new Proxy(k,{get:(t,p)=>p==='put'?(i,g,m,q,r,par)=>t.put(i,g,m,q,r,par||o):p==='group'?(q,par)=>t.group(q,par||o):t[p]}),'hatchback');
    for(let i=0;i<N;i++){const t=(i-(N-1)/2)*.115,m=pool(k,0,2000,5000,300,WHITE,{a:.95}),g=k.group([0,0,2000]);g.rotation.y=t;m.position.set(0,14+i*.4,2500);g.add(m);a.push([m,t])}
    return{angle:[36,38],box:[[-1700,0,-2000],[1700,1500,7400]],notes:{'Dark gap around the other car':()=>V(o.position.x,1550,5600)},pose(t){const x=Math.sin(t*.6)*1050;o.position.x=x;const q=Math.atan2(x,3300);for(const [m,b]of a)m.visible=Math.abs(b-q)>.2}}},
  'tail-lights':signal((k,n)=>{n.on(n.L.red,0xb3140e);for(const s of[-1,1])shine([s*700,1080,-2130],RED,460,n.g,.35)}),
  'brake-lights':signal((k,n)=>{const S=[-1,1].map(s=>shine([s*690,1080,-2140],RED,900,n.g,.95)),hi=shine([0,1490,-1800],RED,420,n.g,.9),A=k.glow(0xff3a28),B=k.glow(0x8e110c);return{notes:{'Brighter when you brake':[690,1150,-2130]},pose(t){const on=t%2.6>.9;n.L.red.material=on?A:B;if(n.L.high)n.L.high.material=on?A:n.off.red;S.forEach(s=>s.visible=on);hi.visible=on}}}),
  'third-brake-light':signal((k,n)=>{n.on(n.L.high,0xff3a28);shine([0,1490,-1800],RED,460,n.g,.95);return{notes:{'High up, so more drivers see it':[0,1500,-1760]}}}),
  indicators:signal((k,n)=>{const A=k.glow(AMBER),s=[shine([725,1052,-2080],AMBER,560,n.g),shine([975,1140,640],AMBER,340,n.g)];return{angle:[138,14],box:[[-1050,100,-2400],[1050,1650,1600]],pose(t){const on=t%.9<.5;n.L.amberL.material=on?A:n.off.amber;s.forEach(q=>q.visible=on)}}}),
  hazards:signal((k,n)=>{const A=k.glow(AMBER),s=[-1,1].flatMap(q=>[shine([q*725,1052,-2080],AMBER,560,n.g),shine([q*975,1140,640],AMBER,340,n.g)]);return{angle:[158,22],box:[[-1050,100,-2400],[1050,1650,1600]],pose(t){const on=t%.9<.5;for(const m of[n.L.amber,n.L.amberL])m.material=on?A:n.off.amber;s.forEach(q=>q.visible=on)}}}),
  'reversing-lights':signal((k,n)=>{n.on(n.L.white,0xffffff);for(const s of[-1,1]){shine([s*610,1066,-2140],0xffffff,620,n.g);pool(k,s*480,-2350,1700,800,0xfff8e6,{back:true,a:.75})}return{box:[[-1050,0,-3600],[1050,1600,-700]],notes:{'White at the back means reversing':[610,1080,-2110]}}}),
  'fog-lights':signal((k,n)=>{for(const s of[-1,1]){k.put('x',k.cyl(52,20,'z'),k.glow(0xffffff),[s*790,500,2130],[0,s*.5,0]);shine([s*790,500,2170],WHITE,520,n.g);pool(k,s*640,2300,1500,1300,0xfff0c4)}return{angle:[34,18],box:[[-1300,0,400],[1300,1600,3700]],notes:{'Low and wide, under the fog':[790,560,2170]}}},{road:[-2700,4300]}),
  'plate-light':signal((k,n)=>{const P=k.put('x',k.box(490,112,8,4),k.mat(0xf6f3dc,0,.6,{emissive:0xfff2c0,emissiveIntensity:.45}),[0,752,-2238],[.08,0,0]);for(const s of[-1,1]){k.put('x',k.box(50,14,24,4),k.glow(0xffffff),[s*120,905,-2222]);shine([s*120,895,-2240],0xfff2d0,190,n.g,.9)}return{angle:[160,8],box:[[-520,600,-2300],[520,1100,-1900]],notes:{'Two small lamps over the plate':[120,925,-2222]}}}),
  reflectors:signal((k,n)=>{n.on(n.L.low,0xff3324);for(const s of[-1,1])shine([s*740,640,-2170],RED,300,n.g,.6);const b=beam(k,[0,700,-4100],1950,800,240,WHITE,.2);return{box:[[-1050,100,-3000],[1050,1500,-1200]],angle:[142,14],notes:{'No bulb: they bounce back other lights':[740,690,-2180]}}})
};
// ---------- one headlamp, opened ----------
function lamp(k,o={}){const {put,box,cyl,lathe,group,glow}=k,edge=(w,h,r)=>k.round(w,h,r),shell=edge(400,180,56);shell.holes.push(new THREE.Path(edge(386,166,50).getPoints(10)));
  k.see(put('x',k.cut(shell,190),'dark',[0,0,0]),o.shell||'near');put('x',k.cut(edge(398,178,56),6),'dark',[0,0,-94]);
  const lens=put('x',k.cut(edge(404,184,58),7,[],3),new THREE.MeshPhysicalMaterial({color:0xeaf4f8,transparent:true,opacity:.2,roughness:.04,depthWrite:false,side:THREE.DoubleSide}));lens.position.z=106;
  const tilt=group([0,0,-20]);put('x',k.cut(edge(290,112,22),8),'iron',[-10,8,-40],null,tilt);const eyes=[];
  for(const x of[-84,66]){const g=group([x,8,0],tilt);put('x',lathe([[14,-34],[34,-24],[46,0],[50,26],[46,26],[42,0],[30,-20]],'z',48),'alu',null,null,g);put('x',k.ring(50,5,'z',48),'steel',[0,0,28],null,g);put('x',lathe([[0,64],[24,58],[40,44],[45,32],[0,32]],'z',48),new THREE.MeshPhysicalMaterial({color:0xcfe4ff,transparent:true,opacity:.5,roughness:.03,depthWrite:false}),null,null,g);
    put('x',box(26,26,5,2),'green',[0,0,-26],null,g);const chip=put('x',box(13,13,4,1),glow(0xfff6d0),[0,0,-22],null,g);eyes.push(g);for(let i=0;i<7;i++)put('x',box(70,3,34,1),'alu',[0,-30+i*10,-62],null,g);if(o.on!==false)shine([x,8,16],0xfff0c0,150,k.group(),.8)}
  k.tube('x',[[-176,46,74],[-180,-20,74],[-166,-62,74],[-120,-72,76],[60,-72,78],[150,-66,78]],5,glow(0xffffff));for(let i=0;i<6;i++)put('x',box(22,11,6,2),glow(AMBER),[-60+i*32,74,72]);
  // the motor that tilts both lamps
  const rod=k.bar('x',[128,-34,-150],[128,-34,-54],5,'steel');put('x',box(56,50,52,8),o.pick||'red',[128,-34,-150]);put('x',cyl(17,34,'z'),'dark',[128,-34,-190]);put('x',k.ball(10),'brass',[128,-34,-56]);put('x',box(44,28,30,5),'black',[-130,-40,-112]);
  return{tilt,eyes,rod}}
Object.assign(X,{
  'headlamp-unit'(k){lamp(k);return{angle:[34,16],notes:{'Clear lens':[190,30,108],'Lamp':[-84,60,30],'Daytime light':[-60,-74,78],'Turn signal':[36,82,72],'Motor aims the beam':[128,-56,-150]}}},
  'led-headlight'(k){const {put,box,lathe,glow}=k;put('x',box(120,120,6,6),'green',[0,0,-40]);put('x',box(34,34,8,3),'steel',[0,0,-33]);for(let i=0;i<2;i++)for(let j=0;j<2;j++)put('x',box(12,12,4,1),glow(0xfff6c8),[i*15-7.5,j*15-7.5,-27]);for(const [x,y]of[[-42,42],[40,40],[-40,-42]])put('x',box(16,10,8,2),'black',[x,y,-33]);for(const x of[-50,50])k.bolt([x,-50*Math.sign(x),-35],4,'z');
    for(let i=0;i<9;i++)put('x',box(124,4,60,1),'alu',[0,-56+i*14,-76]);put('x',box(124,124,8,3),'alu',[0,0,-47]);shine([0,0,-16],0xfff0c0,120,k.group(),.9);const L=new THREE.MeshPhysicalMaterial({color:0xcfe4ff,transparent:true,opacity:.42,roughness:.03,depthWrite:false});put('x',lathe([[0,86],[30,79],[50,62],[58,44],[0,44]],'z',56),L);
    for(const [a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){k.bar('x',[a*5,b*5,-24],[a*44,b*44,50],1.1,glow(0xffd76a));k.bar('x',[a*44,b*44,50],[a*44,b*44,190],1.1,glow(0xffd76a))}return{angle:[54,16],notes:{'Four small chips':[8,14,-24],'Fins carry heat away':[0,62,-90],'Lens makes the beam':[0,58,60]}}},
  levelling(k){const l=lamp(k,{shell:'far',on:false}),B=l.eyes.map(g=>{const m=k.put('x',k.cyl(1,1),k.mats.beam);m.removeFromParent();const q=new THREE.Mesh(new THREE.CylinderGeometry(84,40,420,40,1,true).rotateX(H),new THREE.MeshBasicMaterial({color:0xffd76a,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}));q.position.z=270;g.add(q);m.visible=false;return q});
    return{angle:[72,10],box:[[-210,-110,-210],[210,110,400]],control:{label:'Boot load',min:0,max:100,value:0,text:v=>v<20?'Empty':v<70?'Half full':'Full',auto:true},notes:{'This motor tilts the lamps':[128,-10,-150]},pose(t,v,st){if(st.play){v=Math.round((1-Math.cos(t*.9))*50);st.onAuto?.(v)}l.tilt.rotation.x=v/100*.16;return true}}}
});
export default X;
