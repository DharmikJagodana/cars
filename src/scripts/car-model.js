// Loads the car and sorts it into named pieces: a small five-door hatchback with the steering wheel on the right.
// Lengths in mm, y up, +z is the front, +x the car's left. A piece is called area__material.
import * as THREE from 'three';
import site from '../site.config.mjs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export const WHEEL_Y=363,WHEELS=[[814,-1316,0],[-814,-1316,1],[814,1484,0],[-814,1484,1]];       // x, z, right-hand side
const PAINT={paint:[0xf3f1ea,.05,.34,1],black:[0x1b1c1f,.15,.45],gloss:[0x121315,.2,.2,1],under:[0x1d1e20,.2,.7],dark:[0x2a2c30,.05,.7],trim:[0x303237,.05,.75],trim2:[0x85868a,0,.9],seat:[0xd6cab4,0,.85],seat2:[0x6f6a63,0,.9],wood:[0xa9784a,.05,.5],floor:[0x3a3c40,0,.95],screen:[0x0b1016,.3,.12,1],metal:[0xc9ccd0,.95,.28],signal:[0xd3121a,.1,.3],tail:[0xd3121a,.1,.25],headlight:[0xffffff,.1,.15],rim:[0xb9bdc3,.9,.32],tyre:[0x1b1c1e,0,.88]};
const OUT=/^(door..|bonnet|wings|bumper.|quarter|tailgate|spoiler|roof|windscreen|sills|diffuser|under|lamp.|mirror.|cowl|frame)$/;
// the outer skin turns to glass in the see-through views; the cabin does not
export const isSkin=(area,mat)=>OUT.test(area)&&!/^(trim2?|seat)$/.test(mat);
export async function loadCar(onProgress){
  // the address is set by the page, because the preview build stores the model in another form
  const url=document.documentElement.dataset.car||`/models/${site.files}/hatch-car.glb`,r=await fetch(url);if(!r.ok)throw Error('car model: '+r.status);const read=r.body.getReader(),bits=[];let loaded=0;for(;;){const {done,value}=await read.read();if(done)break;bits.push(value);loaded+=value.length;onProgress?.(loaded)}
  let raw;if(url.endsWith('.json')){const bin=atob(JSON.parse(await new Blob(bits).text()).glb);raw=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)raw[i]=bin.charCodeAt(i);raw=raw.buffer}else raw=await new Blob(bits).arrayBuffer();
  const gltf=await new GLTFLoader().parseAsync(raw,'');gltf.scene.updateMatrixWorld(true);const car=new THREE.Group(),list=[],wheels=[];
  gltf.scene.traverse(o=>{if(!o.isMesh)return;const [area,mat]=o.name.split('__'),geo=o.geometry;
    if(area==='wheel')WHEELS.forEach(([x,z,r],i)=>{if(!wheels[i]){const g=new THREE.Group();g.position.set(x,WHEEL_Y,z);const spin=new THREE.Group();if(r)spin.rotation.y=Math.PI;g.add(spin);car.add(g);wheels[i]={g,spin}}
      const m=new THREE.Mesh(geo,null);m.applyMatrix4(o.matrixWorld);wheels[i].spin.add(m);list.push({area,mat,m,wheel:i})});
    else{const m=new THREE.Mesh(geo,null);m.applyMatrix4(o.matrixWorld);car.add(m);list.push({area,mat,m})}});
  const mats={};for(const k in PAINT){const [color,metalness,roughness,coat]=PAINT[k];mats[k]=new THREE.MeshPhysicalMaterial({color,metalness,roughness,clearcoat:coat||0,clearcoatRoughness:.08,side:THREE.DoubleSide})}
  mats.glass=new THREE.MeshPhysicalMaterial({color:0x0c1114,metalness:0,roughness:.05,transparent:true,opacity:.72,side:THREE.DoubleSide,depthWrite:false});
  mats.amber=new THREE.MeshPhysicalMaterial({color:0xf08a1c,roughness:.3,side:THREE.DoubleSide});
  mats.lens=new THREE.MeshPhysicalMaterial({color:0xe6ebee,metalness:0,roughness:.12,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false});
  return{car,list,mats,wheels}}
// cut one piece of the body into several: name(x,y,z) says which part a point belongs to.
// Triangles that cross a border are halved until they are small, so the border comes out smooth.
export function splitPiece(e,name){const {m}=e,g=m.geometry.index?m.geometry.toNonIndexed():m.geometry,P=g.attributes.position,N=g.attributes.normal,by=new Map(),nm=new THREE.Matrix3().getNormalMatrix(m.matrix);
  const at=q=>name(q.p.x,q.p.y,q.p.z),half=(a,b)=>({p:a.p.clone().add(b.p).multiplyScalar(.5),n:a.n.clone().add(b.n).normalize()});
  const add=(a,b,c)=>{const k=name((a.p.x+b.p.x+c.p.x)/3,(a.p.y+b.p.y+c.p.y)/3,(a.p.z+b.p.z+c.p.z)/3);
    if(at(a)!==k||at(b)!==k||at(c)!==k){const ab=a.p.distanceTo(b.p),bc=b.p.distanceTo(c.p),ca=c.p.distanceTo(a.p),L=Math.max(ab,bc,ca);
      if(L>9){if(L===ab){const h=half(a,b);add(a,h,c);add(h,b,c)}else if(L===bc){const h=half(b,c);add(a,b,h);add(a,h,c)}else{const h=half(c,a);add(a,b,h);add(h,b,c)}return}}
    const o=by.get(k)||by.set(k,{p:[],n:[]}).get(k);for(const q of[a,b,c]){o.p.push(q.p.x,q.p.y,q.p.z);o.n.push(q.n.x,q.n.y,q.n.z)}};
  const corner=i=>({p:new THREE.Vector3().fromBufferAttribute(P,i).applyMatrix4(m.matrix),n:new THREE.Vector3().fromBufferAttribute(N,i).applyMatrix3(nm).normalize()});
  for(let i=0;i<P.count;i+=3)add(corner(i),corner(i+1),corner(i+2));
  const parent=m.parent;parent.remove(m);const out=[];for(const [k,b] of by){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));const n=new THREE.Mesh(G,null);parent.add(n);out.push({...e,m:n,key:k})}return out}
