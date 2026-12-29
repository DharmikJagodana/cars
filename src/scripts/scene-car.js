// The see-through car on the shared stage. Each topic adds its own parts from parts-*.js and says how its sections look.
import * as THREE from 'three';
import {loadCar,splitPiece,isSkin} from './car-model.js';
import {makeKit} from './kit.js';
const TOPICS={doors:()=>import('./parts-doors.js'),body:()=>import('./parts-body.js'),drivetrain:()=>import('./parts-drivetrain.js'),suspension:()=>import('./parts-suspension.js'),'wheels-and-brakes':()=>import('./parts-wheels.js'),lights:()=>import('./parts-lights.js'),'electric-cars':()=>import('./parts-electric.js')};
export const buildScene=topic=>async({scene,onProgress})=>{
  const [{default:make},model]=await Promise.all([TOPICS[topic](),loadCar(onProgress)]),{car}=model;let {list}=model;scene.add(car);
  const root=new THREE.Group();scene.add(root);const kit=makeKit(root),fits=(k,v)=>k instanceof RegExp?k.test(v):k===v,pieces=(a,m)=>list.filter(e=>fits(a,e.area)&&(!m||fits(m,e.mat)));
  // tell a piece of the body which parts it stands for
  const name=(a,m,ids)=>{for(const e of pieces(a,m))e.ids=[].concat(ids)};
  const split=(a,m,fn)=>{for(const e of pieces(a,m)){const out=splitPiece(e,fn);for(const o of out)o.ids=o.key?[].concat(o.key.split(',')):undefined;list=list.filter(x=>x!==e).concat(out)}};
  const T=make({kit,model,name,split,pieces,car});
  for(const e of list){const {area,mat,m,wheel}=e;m.material=model.mats[mat];m.userData={part:e.ids?.[0],ids:e.ids||[],area,mat,mat0:mat,wheel,ghost:!e.hide&&(area==='wheel'||area==='seats'||area==='steer'||isSkin(area,mat)&&(mat==='paint'||/^(roof|spoiler)$/.test(area)||/^(bumperF|tailgate)__gloss|^windscreen__glass/.test(area+'__'+mat))),noFrame:true};if(/glass|lens/.test(mat))m.renderOrder=3}
  const meshes=[...list.map(e=>e.m),...kit.meshes],sec=st=>T.sections[st.section||'overview']||T.sections.overview,ids=st=>st.ids||[];
  let sway=0;
  return{meshes,flows:kit.flows,anchors:kit.anchors,size:3600,floor:0,fov:26,ghost:[.55,.42],pickSize:T.pickSize||.24,alsoDrawn:T.alsoDrawn,placed:T.placed,
    controlFor:st=>sec(st).control||null,
    enter:(st,p)=>T.enter?.(st,p),
    look(m,st,p){const u=m.userData,c=sec(st),shown=c.show?!!p&&u.ids.includes(p)||c.show.some(i=>u.ids.includes(i)):u.ids.some(i=>st.set.has(i)),cov=c.cover?.some(i=>u.ids.includes(i));
      if(c.paint){if(u.built)return shown?(p&&!u.ids.includes(p)&&!c.keep?'near':'solid'):'hide';return'solid'}
      if(p){if(u.ids.includes(p))return'solid';if(shown)return u.built||c.bodySolid?(cov||c.far?.some(i=>u.ids.includes(i))?'far':'near'):u.ghost?'far':'hide'}
      else if(shown&&!c.context?.some(i=>u.ids.includes(i)))return cov?'cover':'solid';
      if(u.built)return c.context?.some(i=>u.ids.includes(i))?'far':'hide';
      if(u.area==='wheel'&&c.wheels)return c.wheels(u.wheel,u)||'far';
      return c.car===false?'hide':u.ghost?'far':'hide'},
    idOf(m,st){const a=m.userData.ids;return a.find(i=>st.set.has(i))||(T.link?.(a)??a[0])},
    plainPick:st=>!!sec(st).plain,
    flowOn:(d,st,p)=>d.sys.includes(st.section||'overview')&&(!d.only||!p||d.only.includes(p)),
    bounds(st,p){const c=sec(st);if(p&&c.wideOpen)return[[-1700,0,-1900],[1700,/falcon/.test(p)?2400:1720,2300]];if(!p&&c.frame)return c.frame;if(p&&c.bounds?.[p])return c.bounds[p];if((!p||c.wide)&&(c.paint||c.whole))return[[-1150,0,-1900],[1150,1720,2300]];if(p&&c.paint&&!c.near)return[[-1150,0,-1900],[1150,1720,2300]]},
    angle(st,p){const c=sec(st);return(p&&c.angles?.[p])||c.angle},labels:st=>sec(st).noLabels?[]:st.keys||[],
    quiet:st=>!!sec(st).noLabels,
    moves:st=>sec(st).still!==true,
    tick(dt){sway+=dt},seek(t){sway=t},
    pose(t,st,p){return T.pose?.(sway,st,p,sec(st))}}}
