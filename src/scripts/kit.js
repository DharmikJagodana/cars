// Small building kit for the parts drawn in the car. Lengths in mm, y up, +z is the front of the car, +x its left side.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI,H=PI/2;
const S=(color,metalness,roughness,o={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,side:THREE.DoubleSide,...o});
export function makeKit(root){
  const mats={alu:S(0xc4c8cd,.8,.42),dark:S(0x26292d,.35,.6),black:S(0x34383d,.2,.55),rubber:S(0x1d1e20,0,.85),steel:S(0xd2d7de,.92,.32),iron:S(0x8b9096,.85,.5),copper:S(0xc8703f,1,.35),brass:S(0xd0a84e,1,.32),
    white:S(0xe9e9e4,.05,.5),red:S(0xc4161c,.1,.45),blue:S(0x1f5fbf,.1,.45),yellow:S(0xf0b400,.1,.45),green:S(0x2f8f4e,.1,.5),orange:S(0xee6a12,.1,.45),belt:S(0x8f1216,0,.8),bag:S(0xe6e2d6,0,.8),body:S(0xa9afb5,.6,.45),strong:S(0xc4161c,.35,.4),
    clear:S(0xdfe9ee,.05,.2,{transparent:true,opacity:.35,depthWrite:false}),glass:S(0x9ec4d4,.05,.1,{transparent:true,opacity:.4,depthWrite:false}),coolant:S(0x2f86d6,.05,.25,{transparent:true,opacity:.6}),
    beam:new THREE.MeshBasicMaterial({color:0xffd76a,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide}),high:new THREE.MeshBasicMaterial({color:0x8fc0ff,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}),wave:new THREE.MeshBasicMaterial({color:0xff5a4f,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide})};
  const meshes=[],flows=[],anchors={},groups=[];
  // ids: a part id, or several when one piece belongs to more than one part. The first is the one a tap opens.
  const put=(ids,geo,mat,p,rot,parent=root)=>{const o=new THREE.Mesh(geo,typeof mat==='string'?mats[mat]:mat);if(p)o.position.set(...p);if(rot)o.rotation.set(...rot);parent.add(o);const a=[].concat(ids);o.userData={part:a[0],ids:a,built:true};meshes.push(o);return o};
  const box=(w,h,d,r=8)=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2-.1,h/2-.1,d/2-.1));
  const cyl=(r,l,axis='y',n=36,r2=r)=>{const g=new THREE.CylinderGeometry(r2,r,l,n);if(axis==='x')g.rotateZ(-H);if(axis==='z')g.rotateX(H);return g};
  const ring=(r,t,axis='x',n=64,arc=PI*2)=>{const g=new THREE.TorusGeometry(r,t,14,n,arc);if(axis==='x')g.rotateY(H);if(axis==='y')g.rotateX(H);return g};
  const curve=(pts,closed=false)=>new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'centripetal');
  const tube=(ids,pts,r,mat,parent=root,o={})=>{const c=curve(pts,o.closed);const first=!meshes.some(m=>m.userData.part===[].concat(ids)[0]);const m=put(ids,new THREE.TubeGeometry(c,Math.max(20,pts.length*10),r,o.n||12,!!o.closed),mat,null,null,parent);const id=[].concat(ids)[0];if(parent===root&&first)anchors[id]??=c.getPointAt(.5);m.userData.curve=c;return m};
  // a straight bar between two points that can be moved every frame
  const UP=V(0,1,0),q=new THREE.Quaternion(),d=V(0,0,0);
  const aim=(o,a,b)=>{d.subVectors(b,a);const l=d.length();o.position.copy(a).addScaledVector(d,.5);o.quaternion.copy(q.setFromUnitVectors(UP,d.normalize()));o.scale.set(1,l,1);return o};
  const bar=(ids,a,b,r,mat,parent=root)=>aim(put(ids,new THREE.CylinderGeometry(r,r,1,20),mat,null,null,parent),V(...a),V(...b));
  const spring=(ids,r,wire,turns,mat,parent=root)=>{const pts=[];for(let i=0;i<=turns*16;i++){const a=i/16*2*PI;pts.push(V(r*Math.cos(a),i/(turns*16)-.5,r*Math.sin(a)))}
    // unit height: stretched between two points; the wire stays round because only the path is scaled when rebuilt
    const o=put(ids,new THREE.BufferGeometry(),mat,null,null,parent);let L=0;o.userData.stretch=(a,b)=>{d.subVectors(b,a);const l=d.length();o.position.copy(a).addScaledVector(d,.5);o.quaternion.copy(q.setFromUnitVectors(UP,d.normalize()));if(Math.abs(l-L)<1.5)return;L=l;o.geometry.dispose();o.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(p.x,p.y*l,p.z))),turns*16,wire,8)};return o};
  const gear=(r,w,teeth,axis='z',tooth=5)=>{const s=new THREE.Shape();for(let i=0;i<teeth*4;i++){const a=i/(teeth*4)*2*PI,k=i%4<2?r+tooth/2:r-tooth/2;s[i?'lineTo':'moveTo'](k*Math.cos(a),k*Math.sin(a))}const h=new THREE.Path();h.absarc(0,0,Math.max(4,r*.28),0,PI*2,true);s.holes.push(h);
    const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:24}).translate(0,0,-w/2);if(axis==='x')g.rotateY(H);return g};
  // a solid bar with rounded corners whose size changes along the way: every station is [x,y,z,width,height].
  // The height points as close to ref as it can. Used for arms, pillars, rails and handles.
  const loft=(st,{ref=[0,1,0],n=44,e=5}={})=>{const c=curve(st.map(p=>p.slice(0,3))),R=V(...ref),M=28,p=[],ix=[],T=V(0,0,0),A=V(0,0,0),B=V(0,0,0),q=V(0,0,0),k=st.length-1,r=v=>Math.sign(v)*Math.abs(v)**(2/e);
    for(let i=0;i<=n;i++){const t=i/n;c.getPoint(t,q);c.getTangent(t,T);A.crossVectors(T,R).normalize();B.crossVectors(A,T).normalize();const j=Math.min(k-1,Math.floor(t*k)),u=t*k-j,f=u*u*(3-2*u),w=(st[j][3]*(1-f)+st[j+1][3]*f)/2,h=(st[j][4]*(1-f)+st[j+1][4]*f)/2;
      for(let m=0;m<M;m++){const a=(m+.5)/M*2*PI,x=w*r(Math.cos(a)),y=h*r(Math.sin(a));p.push(q.x+A.x*x+B.x*y,q.y+A.y*x+B.y*y,q.z+A.z*x+B.z*y)}
      if(i)for(let m=0;m<M;m++){const a=(i-1)*M+m,b=(i-1)*M+(m+1)%M;ix.push(a,b,a+M,b,b+M,a+M)}}
    for(const i of[0,n]){const o=p.length/3;for(let m=0;m<M;m++)p.push(...p.slice((i*M+m)*3,(i*M+m)*3+3));for(let m=1;m<M-1;m++)i?ix.push(o,o+m,o+m+1):ix.push(o,o+m+1,o+m)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
  const group=(p,parent=root)=>{const g=new THREE.Group();if(p)g.position.set(...p);parent.add(g);groups.push(g);return g};
  const flow=(sys,c,color,o={})=>flows.push({sys:[].concat(sys),c:Array.isArray(c)?curve(c):c,color,gap:130,speed:420,r:15,...o});
  const both=fn=>{for(const s of[1,-1])fn(s)};
  return{root,mats,meshes,flows,anchors,put,box,cyl,ring,curve,tube,bar,aim,loft,spring,gear,group,flow,both,merge:mergeGeometries,THREE,V,PI,H}}
