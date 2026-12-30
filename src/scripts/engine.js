import polygonClipping from 'polygon-clipping';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as KIN from './kin.js';
const {RAD,R,DECK,TILT}=KIN, T=TILT*RAD, sT=Math.sin(T), cT=Math.cos(T);
export const COL={intake:'#3987e5',compression:'#c98500',power:'#e34948',exhaust:'#8b8f98'};
const V2=(x,y)=>new THREE.Vector2(x,y), V3=(x,y,z)=>new THREE.Vector3(x,y,z);

// kind: 'i4', the everyday engine, or 'v12'. The front end is the same on both; the four is shorter and has one upright bank.
export function build(scene,kind){
  const K={...KIN,...KIN.layout(kind)},v12=kind==='v12',mid=[0,0,K.C];
  // Every mesh carries userData.part (its id in parts.js) and userData.g (which cylinder group it belongs to).
  const mats={},meshes=[];let tag='';
  const defs={
    steel:{color:0xd2d7de,metalness:.92,roughness:.32}, forged:{color:0xa3aab4,metalness:.8,roughness:.48},
    alu:{color:0xd9dbde,metalness:.9,roughness:.38}, dark:{color:0x3a3f47,metalness:.9,roughness:.45},
    rod:{color:0xd8c3a0,metalness:.85,roughness:.42}, valveI:{color:0x7fb0ee,metalness:.75,roughness:.3},
    valveE:{color:0xe0a58a,metalness:.75,roughness:.3}, spring:{color:0xaab2bd,metalness:1,roughness:.3},
    cam:{color:0xe3c27a,metalness:1,roughness:.28}, chain:{color:0x70777f,metalness:1,roughness:.35},
    mark:{color:0xffffff,emissive:0xffffff,emissiveIntensity:.9}, bolt:{color:0x9aa0a8,metalness:1,roughness:.3},
    cut:{color:0x66788c,metalness:.1,roughness:.8}, inner:{color:0x8b9098,metalness:.8,roughness:.5,side:THREE.DoubleSide},
  };
  const M=name=>mats[name]??=new THREE.MeshStandardMaterial(defs[name]);
  const add=(geo,mat,g,parent,p,rz)=>{const m=new THREE.Mesh(geo,typeof mat==='string'?M(mat):mat);
    if(p)m.position.set(...p);if(rz)m.rotation.z=rz;parent.add(m);m.userData={part:geo.userData.part||tag,g};meshes.push(m);return m};
  const as=(part,geo)=>{geo.userData.part=part;return geo};

  // ---------- helpers ----------
  const zc=(rT,rB,h,n=40)=>new THREE.CylinderGeometry(rT,rB,h,n).rotateX(Math.PI/2);
  const lathe=(pts,n=48,a0=0,a1=Math.PI*2)=>new THREE.LatheGeometry(pts.map(p=>V2(...p)),n,a0,a1);
  const extr=(shape,d,bev=0,cs=24)=>{const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:cs,bevelOffset:-bev});g.translate(0,0,-(d-2*bev)/2);return g};
  const poly=pts=>new THREE.Shape(pts.map(p=>V2(...p)));
  const ring=(ro,ri)=>{const s=new THREE.Shape().absarc(0,0,ro,0,Math.PI*2);s.holes.push(new THREE.Path().absarc(0,0,ri,0,Math.PI*2,true));return s};
  const hull=pts=>{pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
    const h=q=>{const s=[];for(const p of q){while(s.length>1&&c(s.at(-2),s.at(-1),p)<=0)s.pop();s.push(p)}s.pop();return s};return h(pts).concat(h(pts.reverse()))};
  const circ=(x,y,r,n=48)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i/n*2*Math.PI),y+r*Math.sin(i/n*2*Math.PI)]);
  const noIdx=g=>{const h=g.index?g.toNonIndexed():g;for(const k of Object.keys(h.attributes))if(!['position','normal'].includes(k))h.deleteAttribute(k);h.clearGroups?.();return h};
  const merge=a=>mergeGeometries(a.map(noIdx));

  const root=new THREE.Group();scene.add(root);
  const banks=K.BANKS.map(b=>{const g=new THREE.Group();g.rotation.z=-K.ALPHA[b]*RAD;root.add(g);return g});
  const cgrp=c=>c==1?'c1':c==7?'c7':c<7?'restA':'restB';

  // ---------- crankshaft ----------
  const crank=new THREE.Group();root.add(crank);tag='crankshaft';
  const webShape=(()=>{const fan=[];for(let a=200;a<=340;a+=5)fan.push([57*Math.cos(a*RAD),57*Math.sin(a*RAD)]);
    return poly(hull([...circ(0,R,29),...circ(0,0,33),...fan]))})();
  const webG=extr(webShape,11,1.5);
  for(let i=0;i<K.P;i++){const t=new THREE.Group();t.rotation.z=K.PINPH[i]*RAD;t.position.z=K.pinZ(i);crank.add(t);
    const k=i==0?'k1':'kr';
    add(zc(22,22,43),'steel',k,t,[0,R,0]);
    add(webG,'forged',i==0?'k1f':'kr',t,[0,0,26.5]);add(webG,'forged',k,t,[0,0,-26.5]);
    add(zc(28,28,27),'steel',k,t,[0,0,-45]);
  }
  add(zc(28,28,27),'steel','k1f',crank,[0,0,270]);
  add(zc(19,19,70),'steel','k1f',crank,[0,0,316]);
  add(zc(30,30,14),'steel','kr',crank,[0,0,K.B-290]);
  tag='main-bearings';{
    const shell=extr(ring(31.5,28.2),24),cap=extr(poly([[-50,0],[-31.6,0],...Array.from({length:19},(_,i)=>{const a=(180+i*10)*RAD;return[31.6*Math.cos(a),31.6*Math.sin(a)]}),[50,0],[50,-22],[34,-46],[-34,-46],[-50,-22]]),20,1);
    for(const z of[270,...K.PINPH.map((_,i)=>K.pinZ(i)-45)]){add(shell,'cam','kr',root,[0,0,z]);add(cap,'dark','kr',root,[0,0,z]);
      for(const x of[-41,41])add(new THREE.CylinderGeometry(5,5,8,6),'bolt','kr',root,[x,-34,z])}}
  // ---------- pistons + rods ----------
  const ringG=as('piston-rings',merge([28,22.5,16.5].map(y=>lathe([[34.2,y-2],[36.5,y-2],[36.5,y-.2],[34.2,y-.2],[34.2,y-2]],64))));
  const rodBearG=as('rod-bearings',extr(ring(23.4,22.05),21,0,48));
  const pistonG=(()=>{const g=[];
    const pr=[[0,34],[33.5,34],[36.2,32.8]];for(const y of[28,22.5,16.5])pr.push([36.2,y],[34,y],[34,y-2.2],[36.2,y-2.2]);
    pr.push([36.2,7],[31.5,7],[31.5,24],[0,25]);g.push(lathe(pr.reverse(),64));
    for(const s of[0,Math.PI]){const w=1.0;g.push(lathe([[31.5,8],[31.5,-17],[32.5,-18],[36,-18],[36.2,-17],[36.2,8]],20,Math.PI/2+s-w,2*w))}
    for(const s of[-1,1])g.push(zc(14,14,13).translate(0,0,s*20.5));
    const box=new THREE.BoxGeometry(24,22,13);for(const s of[-1,1])g.push(box.clone().translate(0,13,s*20.5));
    return merge(g)})();
  const pinG=zc(9,9,58);
  const rodG=(()=>{const L=K.L,g=[extr(ring(30.5,22.4),19,1,48),extr(ring(14.5,9.2),20,1,36)];g[1].translate(0,L,0);
    g.push(extr(poly([[-15,24],[15,24],[8.5,L-11],[-8.5,L-11]]),7));
    for(const s of[-1,1])g.push(extr(poly([[s*15,24],[s*9.5,24],[s*4.5,L-12],[s*9,L-12]].sort((a,b)=>0)),16,1));
    for(const s of[-1,1]){g.push(new THREE.BoxGeometry(11,24,17).translate(s*31,0,0));g.push(new THREE.CylinderGeometry(4.6,4.6,6,6).translate(s*31,-14,0))}
    return merge(g)})();
  // ---------- valves, springs, cams ----------
  const valveG=r=>lathe([[0,0],[r-1,0],[r,1.2],[r,2.4],[r-3,5.4],[7,14],[3.5,24],[3.5,K.VLEN-4],[0,K.VLEN-4]],36);
  const vI=as('intake-valves',valveG(v12?17:12.5)),vE=as('exhaust-valves',valveG(v12?15:11));as('pistons',pistonG);as('wrist-pin',pinG);as('connecting-rods',rodG);
  const buckG=lathe([[0,K.VLEN],[14.6,K.VLEN],[15.2,K.VLEN-.7],[15.2,K.VLEN-19],[13.4,K.VLEN-19],[13.4,K.VLEN-3],[0,K.VLEN-3]],36);
  const springH=36,springY=49;
  class Helix extends THREE.Curve{getPoint(t){const a=t*Math.PI*2*6;return V3(10.5*Math.cos(a),1.6+t*(springH-3.2),10.5*Math.sin(a))}}
  const springG=new THREE.TubeGeometry(new Helix(),150,1.5,7);
  const retG=lathe([[0,springY+springH],[12.6,springY+springH],[12.6,springY+springH+2.6],[0,springY+springH+2.6]],28);
  const camShape=poly(K.camProfile(180)),lobeG=extr(camShape,14,.6);
  as('tappets',buckG);as('valve-springs',springG);as('valve-springs',retG);as('camshafts',lobeG);
  const cyl={},camShafts=[];
  const plugG=merge([zc(0,0,0),new THREE.CylinderGeometry(5,5,20,20).translate(0,10,0),new THREE.CylinderGeometry(9.5,9.5,9,6).translate(0,24,0),new THREE.CylinderGeometry(5.5,6.5,38,20).translate(0,46,0),new THREE.CylinderGeometry(3,3,8,12).translate(0,69,0),
    new THREE.CylinderGeometry(1.1,1.1,5,8).translate(0,-2,0),new THREE.BoxGeometry(6,1.2,2).translate(2,-6,0),new THREE.BoxGeometry(1.2,7,2).translate(4.6,-3,0)].slice(1));
  as('spark-plugs',plugG);
  const RIDGE=DECK+K.BORE/2*Math.tan(T);
  for(let c=1;c<=K.N;c++){const b=K.bank(c),g=cgrp(c),z=K.cylZ(c),P=banks[b],inn=b?-1:1;  // inn: side of the valley (intake)
    const o={c,z,b,inn};
    o.pist=new THREE.Group();o.pist.position.z=z;P.add(o.pist);add(pistonG,'alu',g,o.pist);add(pinG,'steel',g,o.pist);add(ringG,'dark',g,o.pist);
    o.rod=add(rodG,'rod',g,P,[0,0,z]);add(rodBearG,'cam',g,o.rod);
    o.v=[['I',inn,vI,K.INC],['E',-inn,vE,K.EXC]].flatMap(([n,s,geo,ctr])=>K.VZ.map(dz=>{
      const fr=new THREE.Group(),gv=dz>0&&c===1?'c1w':g+'v';fr.position.set(s*K.SEATU,K.SEATV,z+dz);fr.rotation.z=-s*T;P.add(fr);
      const mv=new THREE.Group();fr.add(mv);add(geo,'valve'+n,gv,mv);add(buckG,'steel',gv,mv);add(retG,'dark',gv,mv);
      const sp=add(springG,'spring',gv,fr,[0,springY,0]);
      const lobe=add(lobeG,'cam',gv,P,[s*K.CAMU,K.CAMV,z+dz]);
      return{n,s,mv,sp,lobe,ctr}}));
    add(plugG,'alu',g+'v',P,[0,RIDGE-1,z]);
    cyl[c]=o;
  }
  tag='camshafts';
  for(const b of K.BANKS)for(const s of[-1,1]){const m=add(zc(11,11,K.LEN+22),'cam',b?'shaftB':'shaftA',banks[b],[s*K.CAMU,K.CAMV,18+K.C]);camShafts.push(m)}
  // ---------- timing chains ----------
  const PIT=8,sprocket=(n,hole)=>{const rp=n*PIT/(2*Math.PI),pts=[];for(let i=0;i<n*10;i++){const a=i/(n*10)*2*Math.PI,r=rp-.6-2.6*Math.cos(n*a);pts.push([r*Math.cos(a),r*Math.sin(a)])}
    const s=poly(pts);if(hole)for(let i=0;i<5;i++){const a=i/5*2*Math.PI+.3;s.holes.push(new THREE.Path().absarc(31*Math.cos(a),31*Math.sin(a),9.5,0,2*Math.PI,true))}return extr(s,6,0,20)};
  const sprocketWheel=()=>{const n=110,pts=[];for(let i=0;i<n*4;i++){const a=i/(n*4)*2*Math.PI,r=i%4<2?143:137;pts.push([r*Math.cos(a),r*Math.sin(a)])}const s=poly(pts);for(let i=0;i<6;i++){const a=i/6*2*Math.PI;s.holes.push(new THREE.Path().absarc(85*Math.cos(a),85*Math.sin(a),16,0,2*Math.PI,true))}return extr(s,20)};
  const spB=sprocket(40,true),spS=sprocket(20,false);
  const chains=K.BANKS.map(b=>{const P=banks[b],g=b?'chB':'chA',z=300+b*16,r0=20*PIT/(2*Math.PI),r1=2*r0;
    const C=[[0,0,r0],[-K.CAMU,K.CAMV,r1],[K.CAMU,K.CAMV,r1]],segs=[],tan=[];
    for(let i=0;i<3;i++){const p=C[i],q=C[(i+1)%3],dx=q[0]-p[0],dy=q[1]-p[1],D=Math.hypot(dx,dy),k=(p[2]-q[2])/D,l=Math.sqrt(1-k*k),nx=dx/D*k-dy/D*l,ny=dy/D*k+dx/D*l;tan.push({nx,ny,len:D*l,p,q})}
    let s=0;const mids=[];
    for(let i=0;i<3;i++){const tin=tan[(i+2)%3],t=tan[i],p=C[i];const a0=Math.atan2(tin.ny,tin.nx),a1=Math.atan2(t.ny,t.nx),w=K.mod(a0-a1,2*Math.PI);
      segs.push({s,len:w*p[2],arc:1,p,a0});mids.push({s:s+w*p[2]/2,a:a0-w/2,i});s+=w*p[2];
      segs.push({s,len:t.len,p,nx:t.nx,ny:t.ny});s+=t.len}
    const total=s,n=Math.round(total/PIT),pit=total/n;
    const at=u=>{u=K.mod(u,total);const e=segs.findLast(e=>e.s<=u+1e-9);const d=u-e.s;if(e.arc){const a=e.a0-d/e.p[2];return[e.p[0]+e.p[2]*Math.cos(a),e.p[1]+e.p[2]*Math.sin(a)]}
      return[e.p[0]+e.nx*e.p[2]+e.ny*d,e.p[1]+e.ny*e.p[2]-e.nx*d]};
    const rol=new THREE.InstancedMesh(zc(2.3,2.3,9,10),M('steel'),n),pl=new THREE.InstancedMesh(merge([extr(poly(hull([...circ(-4,0,3.4,14),...circ(4,0,3.4,14)])),1.3).translate(0,0,4.4),extr(poly(hull([...circ(-4,0,3.4,14),...circ(4,0,3.4,14)])),1.3).translate(0,0,-4.4)]),M('chain'),n);
    for(const m of[rol,pl]){m.frustumCulled=false;P.add(m);m.userData={part:'timing-chain',g};meshes.push(m)}
    tag='timing-sprockets';
    // tooth valley lines up with the roller nearest the middle of each wrap
    const sp=mids.map(({s,a,i})=>{const k=Math.round(s/pit),off=(s-k*pit)/C[i][2];const m=add(i?spB:spS,i?'cam':'steel',g,P,[C[i][0],C[i][1],z]);m.userData.a0=a+off;
      const d=add(zc(3.6,3.6,8,16),'mark',g,m,i?[43*Math.cos(0),0,0]:[17,0,0]);return m});
    return{rol,pl,n,pit,at,sp,z,r0}});

  // chain guide rails, just outside the straight runs
  tag='timing-tensioner';
  chains.forEach((ch,b)=>{for(const[x0,y0,x1,y1]of[[-40,55,-88,205],[40,55,88,205]]){const m=add(new THREE.BoxGeometry(6,Math.hypot(x1-x0,y1-y0),12),'dark','ch',banks[b],[(x0+x1)/2,(y0+y1)/2,ch.z]);m.rotation.z=-Math.atan2(x1-x0,y1-y0)}});
  // ---------- gas, spark, particles ----------
  const gasMat=()=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,opacity:0});
  const gasG=new THREE.CylinderGeometry(35.5,35.5,1,40).translate(0,.5,0);
  const roofG=(()=>{const s=poly([[-35,0],[35,0],[0,35*Math.tan(T)]]);return extr(s,50)})();
  for(let c=1;c<=K.N;c++){const o=cyl[c];o.gm=gasMat();o.gas=new THREE.Mesh(gasG,o.gm);o.roof=new THREE.Mesh(roofG,o.gm);
    o.gas.position.z=o.roof.position.z=o.z;o.roof.position.y=DECK;banks[o.b].add(o.gas,o.roof)}
  // section gas for cylinder 1, with a flame front that grows from the plug
  const secMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{inv:{value:new THREE.Matrix4()},col:{value:new THREE.Color()},hot:{value:new THREE.Color('#ffb347')},rad:{value:0},op:{value:0},heat:{value:0}},
    vertexShader:`varying vec3 p;uniform mat4 inv;void main(){vec4 w=modelMatrix*vec4(position,1.);p=(inv*w).xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying vec3 p;uniform vec3 col,hot;uniform float rad,op,heat;void main(){vec2 q=p.xy;
      float d=distance(vec3(q,p.z),vec3(0.,${(RIDGE-6).toFixed(1)},${K.cylZ(1).toFixed(1)}));float f=(1.-smoothstep(rad-9.,rad,d))*heat;
      gl_FragColor=vec4(mix(col,hot*1.5,f),op*(1.+1.2*f));
      #include <colorspace_fragment>
      }`});
  const halfG=new THREE.CylinderGeometry(36,36,1,48,1,false,Math.PI/2,Math.PI).translate(0,.5,0);
  const secGas=new THREE.Mesh(halfG,secMat),secRoof=new THREE.Mesh(extr(poly([[-36,0],[36,0],[0,36*Math.tan(T)]]),34).translate(0,0,-17),secMat);
  secGas.position.z=secRoof.position.z=cyl[1].z;secRoof.position.y=DECK;banks[0].add(secGas,secRoof);
  const NP=150,partM=new THREE.MeshBasicMaterial({transparent:true}),parts=new THREE.InstancedMesh(new THREE.SphereGeometry(1.25,8,6),partM,NP);parts.frustumCulled=false;banks[0].add(parts);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const PT=Array.from({length:NP},(_,i)=>{const r=31*Math.sqrt(rnd()),a=Math.PI+rnd()*Math.PI;return{x:r*Math.cos(a),z:r*Math.sin(a)*.9-1,h:.05+.9*rnd(),t:(i+.5)/NP,j:rnd()*6.28,w:rnd()-.5}});
  const spark=new THREE.Mesh(new THREE.SphereGeometry(3.2,16,12),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true}));spark.position.set(0,RIDGE-7,cyl[1].z+1);banks[0].add(spark);
  const flash=new THREE.PointLight(0xff8a3c,0,260,1.2);flash.position.set(0,DECK-10,cyl[1].z+30);banks[0].add(flash);

  // ---------- cut-away of cylinder 1 ----------
  const inLine=[[K.SEATU,K.SEATV],[K.SEATU+16*sT,K.SEATV+16*cT],[40,204],[64,207]], exLine=[[-K.SEATU,K.SEATV],[-K.SEATU-14*sT,K.SEATV+14*cT],[-40,199],[-64,199]];
  const ST=48,top=[K.SEATU+ST*sT,K.SEATV+ST*cT],topv=u=>top[1]+(top[0]-Math.abs(u))*Math.tan(T);
  const pc=polygonClipping;
  const tube2=(ln,r)=>{const cv=new THREE.CatmullRomCurve3(ln.map(p=>V3(p[0],p[1],0))),P=cv.getPoints(30),a=[],b=[];P.forEach((p,i)=>{const t=cv.getTangent(i/30),w=r[0]+(r[1]-r[0])*Math.min(1,i/8);a.push([p.x-t.y*w,p.y+t.x*w]);b.push([p.x+t.y*w,p.y-t.x*w])});return[[...a,...b.reverse()]]};
  const headOut=[[[-62,DECK],[62,DECK],[62,topv(62)],[0,topv(0)],[-62,topv(62)]]];
  const chamber=[[[-36.5,DECK-1],[36.5,DECK-1],[36.5,DECK],[0,RIDGE],[-36.5,DECK]]];
  const plugHole=[[[-5.4,DECK],[5.4,DECK],[5.4,300],[-5.4,300]]];
  const headMP=pc.difference(headOut,chamber,plugHole,tube2(inLine,[15.6,12.5]),tube2(exLine,[13.6,11.5]));
  const toShape=pg=>{const s=poly(pg[0].slice(0,-1));for(const h of pg.slice(1))s.holes.push(new THREE.Path(h.slice(0,-1).map(p=>V2(...p))));return s};
  const cutM=()=>[M('cut'),M('inner')];tag='cylinder-head';
  const sect=(shape,d)=>{const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:24}).translate(0,0,-d);add(g,cutM(),'sec',banks[0],[0,0,cyl[1].z])};
  for(const pg of headMP)sect(toShape(pg),38);
  add(new THREE.PlaneGeometry(124,62).translate(0,DECK+31-2,-38.2),'inner','sec',banks[0],[0,0,cyl[1].z]).material=M('dark');tag='engine-block';
  sect(poly([[-62,88],[-52,88],[-52,166],[-42,166],[-42,88],[-40.4,88],[-40.4,DECK-.6],[-62,DECK-.6]]),38);
  sect(poly([[62,88],[52,88],[52,166],[42,166],[42,88],[40.4,88],[40.4,DECK-.6],[62,DECK-.6]]),38);
  tag='cylinder-liner';
  for(const q of[-1,1])add(new THREE.ExtrudeGeometry(poly([[q*36.6,84],[q*40.4,84],[q*40.4,DECK-.6],[q*36.6,DECK-.6]]),{depth:38,bevelEnabled:false}).translate(0,0,-38),'steel','sec',banks[0],[0,0,cyl[1].z]);
  add(new THREE.CylinderGeometry(36.6,36.6,DECK-88.6,64,1,true,Math.PI/2,Math.PI).translate(0,(DECK+87.4)/2,0),'inner','sec',banks[0],[0,0,cyl[1].z]);

  // ---------- exterior ----------
  const S=(c,m,r)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,side:THREE.DoubleSide});
  const paint={cast:S(0x8f959d,.75,.5),red:S(0xb3171c,.25,.42),dark:S(0x2b2f35,.7,.5),pol:S(0xd9dce0,1,.3),ex:S(0x8a6f5c,1,.34),bolt:S(0xc9ced6,1,.25)};
  const shell=(geo,mat,b,p)=>{const o=add(geo,paint[mat],'shell',b==null?root:banks[b],p);o.userData.still=true};
  const w=(b,u,v)=>{const a=K.ALPHA[b]*RAD;return[u*Math.cos(a)+v*Math.sin(a),-u*Math.sin(a)+v*Math.cos(a)]};
  
  tag='engine-block';
  shell(extr(poly([...(v12?[w(0,-60,DECK),w(0,56,DECK),[0,110],w(1,-56,DECK),w(1,60,DECK),w(1,60,92)]:[[-62,DECK],[62,DECK],[62,58]]),[92,10],[92,-34],[-92,-34],[-92,10],v12?w(0,-60,92):[-62,58]]),K.LEN,3),'cast',null,mid);
  for(let i=0;i<=K.P;i++)for(const s of[-1,1])shell(new THREE.BoxGeometry(8,74,9),'cast',null,[s*94,2,270-90*i]);
  // the block's own detail: bores in the two decks, ribs and core plugs down each outer wall
  for(const [b,out]of v12?[[0,-1],[1,1]]:[[0,-1],[0,1]]){
    for(let i=0;i<K.P;i++){const z=K.cylZ(i+1+K.P*b);shell(new THREE.CylinderGeometry(36.5,36.5,.8,48),'dark',b,[0,DECK+.2,z]);
      shell(new THREE.TorusGeometry(37.4,1.5,8,48).rotateX(Math.PI/2),'pol',b,[0,DECK+.4,z]);
      shell(new THREE.CylinderGeometry(15,15,4,28).rotateZ(Math.PI/2),'pol',b,[out*61,122,z]);
      for(const q of[-1,1])shell(new THREE.CylinderGeometry(4,4,1,16),'dark',b,[q*50,DECK+.2,z-43])}
    for(let i=0;i<=K.P;i++)shell(new THREE.BoxGeometry(8,DECK-98,8),'cast',b,[out*62,(DECK+92)/2,v12?K.cylZ(1+6*b)+43-86*i:268-89*i])}
  tag='oil-pan';
  shell(extr(poly([[-98,-34],[98,-34],[98,-44],[84,-52],[72,-104],[-72,-104],[-84,-52],[-98,-44]]),K.LEN+6,3),'cast',null,mid);
  for(let i=0;i<(v12?16:11);i++)shell(new THREE.BoxGeometry(128,14,3.5),'cast',null,[0,-109,240-32*i]);
  for(const b of K.BANKS){
    tag='head-gasket';{const gs=poly([[-285,-65.5],[285-K.B,-65.5],[285-K.B,65.5],[-285,65.5]]);for(let i=0;i<K.P;i++)gs.holes.push(new THREE.Path().absarc(-K.cylZ(i+1+K.P*b),0,37.5,0,2*Math.PI,true));shell(extr(gs,2.4).rotateX(Math.PI/2).rotateY(Math.PI/2),'ex',b,[0,DECK+.4,0])}
    tag='cylinder-head';
    shell(extr(poly([[-64,DECK+1],[64,DECK+1],[64,238],[-64,238]]),K.LEN-2,3),'cast',b,mid);
    shell(extr(poly([[-100,238],[100,238],[100,262],[-100,262]]),K.LEN-2,3),'cast',b,mid);
    tag='valve-cover';
    for(const s of[-1,1]){const cs=new THREE.Shape();cs.moveTo(-31,0);cs.lineTo(31,0);cs.lineTo(31,28);cs.absarc(0,28,31,0,Math.PI,false);cs.lineTo(-31,0);
      shell(extr(cs,K.LEN-8,5),'red',b,[s*K.CAMU,263,K.C]);
      for(let i=0;i<=K.P;i++)for(const q of[-1,1])if(q!=-s)shell(new THREE.CylinderGeometry(3.6,3.6,5,6),'bolt',b,[s*K.CAMU+q*28+q*5,265,258-86*i])}
    tag='ignition-coils';
    for(let i=0;i<K.P;i++)shell(new THREE.CylinderGeometry(8,9,30,20),'dark',b,[0,278,K.cylZ(i+1+K.P*b)]);
    tag='timing-cover';
    const cov=hull([...circ(0,0,46),...circ(-K.CAMU,K.CAMV-6,60),...circ(K.CAMU,K.CAMV-6,60)]);
    shell(extr(poly(cov),44,4),'cast',b,[0,0,307+b*.6]);
    shell(extr(poly(cov.map(([x,y])=>[x*.74,(y-190)*.74+190])),8,3),'cast',b,[0,0,332+b*.6]);
    for(let i=0;i<14;i++){const j=Math.floor(i/14*cov.length);const p=cov[j],l=Math.hypot(...p)||1;shell(zc(3.4,3.4,4,6),'bolt',b,[p[0]*(1-7/l*(p[1]>200?1.6:1)),p[1]*(1-6/Math.max(l,40)),331])}
    for(const s of[-1,1])shell(zc(24,26,6,48),'pol',b,[s*K.CAMU*.8,K.CAMV-22,338]);
    if(v12){
    for(let i=0;i<6;i++){const c=i+1+6*b,z=K.cylZ(c),inn=b?-1:1;
      const p0=w(b,inn*62,207),d0=w(b,inn,0),sx=b?1:-1;
      const cv=new THREE.CatmullRomCurve3([V3(p0[0],p0[1],z),V3(p0[0]+d0[0]*12,p0[1]+d0[1]*12,z),V3(sx*28,p0[1]+44,z),V3(sx*28,p0[1]+80,z)]);
      tag='intake-manifold';shell(new THREE.TubeGeometry(cv,24,16,24),'cast');
      shell(lathe([[17,0],[17.5,16],[16.5,22],[16.5,60],[18,70],[21,77],[25.5,80],[26,78.6],[21.5,75],[18.2,66],[14,40]],36),'pol',null,[sx*28,p0[1]+78,z]);
      tag='exhaust-manifold';const e0=w(b,-inn*62,199),ed=w(b,-inn,0),X=b?1:-1;
      shell(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(e0[0],e0[1],z),V3(e0[0]+ed[0]*24,e0[1]+ed[1]*24,z),V3(X*212,96,z-22),V3(X*206,46,z-62),V3(X*196,22,z-100)]),40,13.5,20),'ex')}
    const X=b?1:-1;shell(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(X*196,22,170),V3(X*196,20,0),V3(X*196,18,-360)]),30,20,24),'ex');
    shell(new THREE.SphereGeometry(20,24,16),'ex',null,[X*196,22,170]);
    }else for(let i=0;i<4;i++){const z=K.cylZ(i+1),P=(...q)=>new THREE.CatmullRomCurve3(q.map(p=>V3(...p)));
      // air in on the side that faces the front of the car, exhaust out at the back
      tag='intake-manifold';shell(new THREE.TubeGeometry(P([60,205,z],[86,212,z],[132,236,z],[172,276,z],[196,300,z]),30,22,24),'cast');shell(new THREE.BoxGeometry(9,58,74),'cast',null,[67,206,z]);
      for(const q of[-1,1])shell(new THREE.CylinderGeometry(5,5,8,6).rotateZ(Math.PI/2),'bolt',null,[74,206+q*20,z+q*29]);
      tag='exhaust-manifold';const m=54,k=z-m;shell(new THREE.TubeGeometry(P([-60,199,z],[-88,199,z],[-136,172,m+k*.72],[-172,112,m+k*.3],[-184,58,m+k*.12]),40,15,20),'ex');shell(new THREE.BoxGeometry(8,48,62),'ex',null,[-67,199,z]);
      for(const q of[-1,1])shell(new THREE.CylinderGeometry(5,5,8,6).rotateZ(Math.PI/2),'bolt',null,[-73,199+q*15,z+q*25]);
      if(!i){shell(new THREE.TubeGeometry(P([-180,72,m],[-188,40,m],[-200,18,m]),20,22,24),'ex');shell(new THREE.SphereGeometry(29,28,20),'ex',null,[-182,66,m]);tag='intake-manifold';shell(zc(46,46,372,44),'cast',null,[205,322,K.C]);for(const e of[-186,186])shell(new THREE.SphereGeometry(46,36,18).scale(1,1,.35),'cast',null,[205,322,K.C+e]);for(let j=0;j<5;j++)shell(zc(48,48,5,44),'cast',null,[205,322,K.C-148+j*74])}}
  }
  tag='flywheel-housing';shell(zc(156,164,66,64),'cast',null,[0,0,K.B-321]);
  tag='flywheel';{const f=sprocketWheel();const m=add(f,'steel','kr',crank,[0,0,K.B-316]);m.userData.g='kr'}
  tag='crank-pulley';
  // front pulley turns with the crank
  shell(zc(64,64,18,64),'dark',null,[0,0,350]);
  const pul=new THREE.Group();pul.position.z=350;root.add(pul);{const fs=ring(57,24);for(let i=0;i<5;i++){const a=i/5*2*Math.PI;fs.holes.push(new THREE.Path().absarc(40*Math.cos(a),40*Math.sin(a),9.5,0,2*Math.PI,true))}
    const s2=new THREE.Shape().absarc(0,0,57,0,Math.PI*2);s2.holes=fs.holes.slice(1);for(const[g,m]of[[extr(s2,6,1,40).translate(0,0,10),'pol'],[zc(20,20,30,6),'bolt'],[new THREE.BoxGeometry(5,14,3).translate(0,47,0).rotateZ(.63).translate(0,0,13.5),'red']]){add(g,paint[m],'shell',pul)}}
  // cylinder liners, open tubes the pistons slide in
  tag='cylinder-liner';const linG=new THREE.CylinderGeometry(37.8,37.8,DECK-88,48,1,true),linM=S(0xb9c0c8,.85,.35);
  for(let c=1;c<=K.N;c++)add(linG,linM,cgrp(c)+'l',banks[K.bank(c)],[0,(DECK+88)/2,K.cylZ(c)]);

  // ---------- pose everything for crank angle th ----------
  const tmp=new THREE.Object3D(),C1=new THREE.Color(),cI=new THREE.Color(COL.intake),cC=new THREE.Color(COL.compression),cP=new THREE.Color(COL.power),cE=new THREE.Color(COL.exhaust);
  const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  const portI=new THREE.CatmullRomCurve3([V3(72,208,0),V3(52,206,0),V3(32,201,0),V3(SEAT(1),K.SEATV+5,0),V3(24,176,0)]),portE=new THREE.CatmullRomCurve3([V3(-22,176,0),V3(SEAT(-1),K.SEATV+4,0),V3(-32,198,0),V3(-52,199,0),V3(-74,199,0)]);
  function SEAT(s){return s*(K.SEATU+3)}
  function pose(th,o){                               // o: {power, section}
    crank.rotation.z=pul.rotation.z=-(th+K.ALPHA[0])*RAD;
    for(let c=1;c<=K.N;c++){const q=cyl[c],s=K.slider(K.rel(th,c)),psi=K.phase(th,c);
      q.pist.position.y=s.pin;q.rod.position.set(s.u,s.v,q.z);q.rod.rotation.z=s.tilt;q.psi=psi;
      for(const v of q.v){const l=K.lift(psi,v.ctr);v.mv.position.y=-l;v.sp.scale.y=(springH-l)/springH;v.lobe.rotation.z=-(v.s*TILT+180)*RAD-(psi-v.ctr)/2*RAD}
      const crown=s.pin+K.COMP,i=psi<180?ss(0,14,psi)*(1-.72*ss(20,150,psi))*(1-ss(150,185,psi)):0;
      const pw=c==1?Math.max(o.power,o.power1||0):o.power;
      q.gm.opacity=i*.8*pw;q.gm.color.set('#ff4a12').lerp(C1.set('#ffb04a'),.6*(1-ss(0,70,psi)));
      q.gas.visible=q.roof.visible=q.gm.opacity>.004;q.gas.position.y=crown;q.gas.scale.y=Math.max(.5,DECK-crown)}
    for(const m of camShafts)m.rotation.z=-th/2*RAD;
    for(const ch of chains){if(!ch.rol.visible)continue;const adv=ch.r0*th*RAD;for(let i=0;i<ch.n;i++){const a=ch.at(i*ch.pit+adv),b=ch.at((i+1)*ch.pit+adv);
        tmp.rotation.set(0,0,0);tmp.scale.set(1,1,1);tmp.position.set(a[0],a[1],ch.z);tmp.updateMatrix();ch.rol.setMatrixAt(i,tmp.matrix);
        tmp.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,ch.z+(i%2?.9:-.0));tmp.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]);tmp.updateMatrix();ch.pl.setMatrixAt(i,tmp.matrix)}
      ch.rol.instanceMatrix.needsUpdate=ch.pl.instanceMatrix.needsUpdate=true;
      ch.sp.forEach((m,i)=>m.rotation.z=m.userData.a0-th*RAD*(i?.5:1))}
    // cylinder 1 section: gas colour by stroke, flame front, particles
    secMat.uniforms.inv.value.copy(banks[0].matrixWorld).invert();
    const sec=o.section,psi=cyl[1].psi,crown=K.slider(K.rel(th,1)).pin+K.COMP;
    secGas.visible=secRoof.visible=parts.visible=sec>.01;spark.visible=false;flash.intensity=0;
    if(sec>.01){
      secGas.position.y=crown+.3;secGas.scale.y=Math.max(.3,DECK-crown-.3);
      if(psi>=360&&psi<540)C1.copy(cE).lerp(cI,ss(360,385,psi));else if(psi>=540)C1.copy(cI).lerp(cC,ss(545,600,psi));else if(psi<180)C1.copy(cC).lerp(cP,ss(4,40,psi));else C1.copy(cP).lerp(cE,ss(180,225,psi));
      const u=secMat.uniforms;u.col.value.copy(C1);u.op.value=sec*(psi>=360&&psi<540?.3:psi>=540?.3+.25*ss(600,715,psi):psi<180?.75-.35*ss(60,180,psi):.4-.1*ss(200,340,psi));
      u.rad.value=psi<180?6+ss(-6,38,psi)*110:0;u.heat.value=psi<180?1-.85*ss(45,150,psi):0;
      const k=psi>712?ss(712,716,psi):psi<9?1-ss(4,9,psi):0;spark.visible=k>.01;spark.material.opacity=k*sec;spark.scale.setScalar(.7+k);
      flash.intensity=sec*(psi<180?ss(0,20,psi)*(1-ss(40,170,psi)):0)*1900;
      partM.opacity=sec*.95;partM.color.copy(C1).lerp(tmp2.set('#ffffff'),.45);
      PT.forEach((p,i)=>{let x,y,z=p.z,s=1;const wob=th*RAD,h0=crown+1.5,roof=X=>DECK+(36-Math.abs(X))*Math.tan(T)-3,hx=p.x+2.2*Math.sin(wob*1.3+p.j);
        const hy=h0+(roof(hx)-h0)*Math.min(.96,Math.max(.03,p.h+.03*Math.sin(wob*1.7+p.j*2)));x=hx;y=hy;
        const fly=(cv,t)=>{const q=cv.getPoint(t);return q};
        if(psi>=360&&psi<575){const a=362+p.t*190,b=a+34;if(psi<a)s=0;else if(psi<b){const t=(psi-a)/34,q=fly(portI,Math.min(1,t*1.35)),m=ss(.7,1,t);x=q.x*(1-m)+hx*m;y=(q.y+p.w*12)*(1-m)+hy*m;z=(p.z*.3-4)*(1-m)+p.z*m;if(y<h0){y=h0}}}
        else if(psi>=180&&psi<360){const a=150+p.t*178,b=a+34;if(psi>=b)s=0;else if(psi>a){const t=(psi-a)/34,q=fly(portE,Math.max(0,(t-.26)/.74)),m=1-ss(0,.35,t);x=q.x*(1-m)+hx*m;y=(q.y+p.w*12)*(1-m)+hy*m;z=(p.z*.3-4)*(1-m)+p.z*m}}
        tmp.rotation.set(0,0,0);tmp.position.set(x,y,cyl[1].z+z);tmp.scale.setScalar(s||1e-4);tmp.updateMatrix();parts.setMatrixAt(i,tmp.matrix)});
      parts.instanceMatrix.needsUpdate=true}
  }
  const tmp2=new THREE.Color();
  return{K,pose,meshes,cyl,banks,crank,pul,chains,w,root,mats,paint,h:{zc,lathe,extr,poly,ring,hull,circ,merge}};
}
