// The V12 on the shared stage: which parts are solid, see-through or hidden in each system, and how it runs.
import * as K from './kin.js';
import {build} from './engine.js';
import {buildSystems,mergeStill} from './systems.js';
import {systems,extra} from '../data/engine-parts.mjs';
const ANGLE={engine:[-52,22],crank:[40,8],valves:[38,20],timing:[22,8],air:[-34,20],fuel:[-140,22],spark:[32,30],exhaust:[128,14],cooling:[-58,20],oil:[-38,-4],electric:[104,36],control:[60,28],cycle:[9,3]};
const INSIDE=new Set(['crankshaft','pistons','piston-rings','wrist-pin','connecting-rods','rod-bearings','main-bearings','cylinder-liner','water-jacket','intake-valves','exhaust-valves','tappets','valve-springs','camshafts','timing-chain','timing-sprockets','timing-tensioner','engine-oil','oil-pump','oil-pickup','oil-galleries','flywheel','fuel-injectors','fuel-rail','battery-cells','spark-plugs']);
const SKIN=new Set(['engine-block','cylinder-head','oil-pan','valve-cover','timing-cover','flywheel-housing','intake-manifold','head-gasket']);
// Systems deep in the engine: only the castings stay as a ghost, so belts, pipes and wires do not cross the view.
const DENSE=new Set(['crank','valves','timing','spark','oil']);
const CYCLE=new Set(['c1','c1v','k1','k1f','sec']);
const COVER={exhaust:['exhaust-pipe','downpipe'],valves:['cylinder-head','valve-cover'],timing:['timing-cover'],crank:['engine-block','cylinder-liner','flywheel-housing'],oil:['oil-pan','engine-block','valve-cover'],electric:['flywheel'],air:['intake-manifold','intake-duct'],fuel:['fuel-tank'],cooling:['expansion-tank','radiator-hoses']};

export async function buildScene({scene}){
  const E=build(scene),X=buildSystems(E),meshes=mergeStill(E);let th=0,flow=0,strokes=null;
  const sets=Object.fromEntries(systems.map(s=>[s.id,new Set([...s.parts.map(p=>p.id),...(extra[s.id]||[])])])),mode=st=>st.section||'engine';
  return{meshes,flows:X.flows,anchors:X.anchors,size:900,floor:-190,ghost:[.4,.24],pickSize:.33,
    control:{label:'Engine speed',min:2,max:120,value:30,text:v=>`${v} rpm`,note:'A real engine idles at around 800 rpm'},
    look(m,st,pick){const {part:id,g}=m.userData,md=mode(st),set=sets[md];let look;if(pick&&set)set.add(pick);
      if(md==='cycle')look=CYCLE.has(g)?(pick&&id!==pick?'near':'solid'):'hide';
      else if(g==='sec')return'hide';
      else if(pick)look=id===pick?'solid':set?.has(id)?'near':'far';
      else if(set)look=set.has(id)?'solid':SKIN.has(id)||!INSIDE.has(id)?'far':'hide';
      else if(st.inside)look=INSIDE.has(id)&&id!=='water-jacket'&&id!=='battery-cells'?'solid':SKIN.has(id)?'near':'far';
      else look=INSIDE.has(id)?'hide':'solid';
      if(look==='far'&&!st.inside&&INSIDE.has(id)&&id!=='crankshaft')look='hide';
      if(look==='far'&&DENSE.has(md)&&!SKIN.has(id))look='hide';
      if(look==='solid'&&!pick&&COVER[md]?.includes(id))look='cover';
      if((id==='radiator'&&m.userData.many>20||id==='battery-cells')&&(look==='far'||look==='near'))look='hide';
      return look},
    plainPick:st=>mode(st)==='cycle',
    flowOn:(d,st,pick)=>d.sys===mode(st)&&(!st.part||!!pick),flowTime:()=>flow,
    bounds(st,pick){if(mode(st)==='engine'&&!pick)return st.inside?[[-230,-110,-340],[230,430,360]]:[[-400,-120,-420],[400,460,680]]},
    angle:st=>ANGLE[mode(st)],
    labels:st=>st.inside&&!st.section?['pistons','crankshaft','camshafts','timing-chain']:st.keys,
    moves:()=>true,tick(dt,st){th+=st.value*6*dt;flow+=dt*(.35+st.value/45)},seek(t){th=t*180;flow=t},
    strokes:()=>['Intake','Compression','Power','Exhaust'],
    hush(){E.pose(th,{power:0,section:0})},
    pose(t,st,pick){const md=mode(st);E.root.rotation.z=md==='cycle'?-30*K.RAD:0;E.root.updateMatrixWorld(true);
      E.pose(th,{power:pick&&pick!=='pistons'&&pick!=='spark-plugs'?0:md==='crank'||md==='spark'||(md==='engine'&&st.inside&&!st.part)?1:0,section:md==='cycle'?1:0});
      for(const s of X.spin)s.o.rotation.z=s.ratio?-th*K.RAD*s.ratio:-flow*s.speed;X.plate.rotation.x=.25+.9*(st.value-2)/118;
      if(md==='cycle'){const psi=K.phase(th,1);strokes=psi>=540?1:psi>=360?0:psi>=180?3:2;st.onStroke?.(strokes)}}}
}
