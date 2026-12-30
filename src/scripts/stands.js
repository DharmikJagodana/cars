// Models that stand on their own: parts that are not on the car or engine of this site, such as a turbocharger or a van.
// Each is built the first time somebody picks it, scaled to fit the stage, and shown alone.
import * as THREE from 'three';
import {makeKit} from './kit.js';
import {extend} from './stand-kit.js';
const FILES=[
  [()=>import('./stand-chassis.js'),/^(suspension:types|steering|brakes|abs-and-stability|tyres|wheels|structure|headlights|seats-and-belts|battery|motor)$/],
  [()=>import('./stand-plugs.js'),/^charging$/],
  [()=>import('./stand-drive.js'),/^(gearboxes|clutch-and-gears|driven-wheels|differential|hybrids)$/],
  [()=>import('./stand-engine-parts.js'),/^(cycle|crank|valves|air|fuel|spark|exhaust|cooling|oil|electric|control)$/],
  [()=>import('./stand-engines.js'),/^engine-types$/],
  [()=>import('./stand-lights.js'),/^(headlights|signals)$/],
  [()=>import('./stand-unique.js'),/^unique-cars$/],
  [()=>import('./stand-cars.js'),/^(car-types|roofs|panels-and-glass|doors:types)$/]];
export async function withStands(S,scene,ids,{topic,section,solo=false}){

  const key=section==='types'?topic+':types':section,L=await Promise.all(FILES.filter(f=>f[1].test(key)).map(f=>f[0]())),make=Object.assign({},...L.map(m=>m.default)),mine=ids.filter(i=>make[i]);
  if(!mine.length)return S;
  const built=new Map(),box=new THREE.Box3(),size=V=>box.getSize(V);
  const waits=new Map();
  // some models load a file first: get gives nothing until they are ready, and wait gives the promise
  function get(id){if(built.has(id))return built.get(id);if(waits.has(id))return null;
    const g=new THREE.Group(),kit=extend(makeKit(g)),o=make[id](kit)||{};if(o.then){waits.set(id,o.then(r=>finish(id,g,kit,r||{})));return null}return finish(id,g,kit,o)}
  function finish(id,g,kit,o){scene.add(g);o.pose?.(0,o.control?.value??0,{});g.updateMatrixWorld(true);
    // fit: the longest side becomes a bit over half the stage, and it stands on the floor
    box.makeEmpty();for(const m of kit.meshes)if(!m.userData.noFrame)box.expandByObject(m,true);if(o.box)box.set(new THREE.Vector3(...o.box[0]),new THREE.Vector3(...o.box[1]));
    const d=size(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3()),k=S.size*.62/Math.max(d.x,d.y,d.z),lift=(o.lift||0)*S.size;
    g.scale.setScalar(k);g.position.set(-c.x*k,S.floor-box.min.y*k+lift,-c.z*k);
    for(const m of kit.meshes){m.userData.stand=id;m.userData.ids=[id];m.userData.part=id;S.meshes.push(m)}
    const f=o.frame||[box.min.toArray(),box.max.toArray()],at=p=>p.map((v,i)=>v*k+g.position.getComponent(i));
    const r={o,g,kit,bounds:[at(f[0]),at(f[1])]};for(const w of kit.flows)S.addFlow?.({...w,sys:[],stand:id,parent:g});built.set(id,r);return r}
  const cur=(st,p=st.part)=>p&&make[p]&&mine.includes(p)?p:solo?mine[0]:null,own=(k,f)=>{const old=S[k];S[k]=(...a)=>f(old?.bind(S),...a)};
  S.alsoDrawn=[...(S.alsoDrawn||[]),...mine];S.standOf=st=>cur(st);
  S.wait=st=>{const c=cur(st);return c&&!get(c)?waits.get(c):null};
  own('controlFor',(old,st)=>{const c=cur(st);return c?get(c)?.o.control||null:old?old(st):S.control});
  own('enter',(old,st,p)=>{const c=cur(st);for(const [k,b]of built)b.g.visible=k===c;old?.(st,p)});
  own('look',(old,m,st,p)=>{const c=cur(st),s=m.userData.stand;return c?s===c?m.userData.see||'solid':'hide':s?'hide':old(m,st,p)});
  own('bounds',(old,st,p)=>{const c=cur(st);return c?get(c)?.bounds:old?.(st,p)});
  own('angle',(old,st,p)=>{const c=cur(st);return c?get(c)?.o.angle||[38,18]:old(st,p)});
  own('moves',(old,st)=>{const c=cur(st);return c?!!get(c)?.o.pose&&!get(c).o.still:old(st)});
  own('plainPick',(old,st)=>!!cur(st)||!!old?.(st));
  own('flowOn',(old,d,st,p)=>{const c=cur(st);return c?d.stand===c:d.stand?false:old(d,st,p)});
  own('idOf',(old,m,st)=>m.userData.stand?null:old?old(m,st):m.userData.ids[0]);
  own('labels',(old,st)=>{const c=cur(st);return c?[]:old(st)});
  own('pose',(old,t,st,p)=>{const c=cur(st);if(!c)return old(t,st,p);S.hush?.();const o=get(c)?.o;return o&&o.pose?.(t,o.control?st.value:0,st)});
  // short notes that point at pieces of the model
  S.notes=st=>{const c=cur(st);if(!c)return[];const r=get(c);if(!r)return[];return Object.entries(r.o.notes||{}).map(([text,p])=>({text,at:v=>r.g.localToWorld(typeof p==='function'?v.copy(p()):v.set(...p))}))};
  return S}
// a stage with nothing but such models: the kinds of cars, engines and so on
export const buildStands=(topic,section,ids)=>async({scene})=>withStands({meshes:[],flows:[],anchors:{},size:3600,floor:0,fov:26,ghost:[.55,.42],look:()=>'hide',angle:()=>[38,18],flowOn:()=>false,labels:()=>[],moves:()=>false,pose(){}},scene,ids,{topic,section,solo:true});
