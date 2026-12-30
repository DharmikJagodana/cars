// The engines on the shared stage, the everyday four and the special V12: which parts are solid, see-through or hidden in each system, and how it runs.
import {RAD} from './kin.js';
import {build} from './engine.js';
import {buildSystems,mergeStill} from './systems.js';
import {systems,extra} from '../data/engine-parts.mjs';
const OWN=new Set(['pistons','crankshaft','engine-block','cylinder-head','camshafts','timing-chain','spark-plugs','exhaust-manifold'].map(i=>'v12-'+i));
// the four has its radiator beside it and its exhaust behind it, so some views come from another side
const FOUR={engine:[-50,26],exhaust:[-128,20],electric:[-150,34],fuel:[-150,24],cooling:[-62,24]},
  CLUTTER=new Set(['engine-harness','accelerator-pedal','obd-port','ignition-switch','ecu','fuel-tank','fuel-filter','fuel-lines','fuel-pump','fuel-level-sender','filler-neck','charcoal-canister','purge-valve','catalytic-converter','heat-shields','exhaust-pipe','flex-joint','resonator','muffler','tailpipe','exhaust-hangers','downpipe','oxygen-sensors']),
  ANGLE={engine:[-52,22],crank:[40,8],valves:[38,20],timing:[22,8],air:[-34,20],fuel:[-140,22],spark:[32,30],exhaust:[128,14],cooling:[-58,20],oil:[-38,-4],electric:[104,36],control:[60,28],cycle:[9,3]};
const INSIDE=new Set(['crankshaft','pistons','piston-rings','wrist-pin','connecting-rods','rod-bearings','main-bearings','cylinder-liner','water-jacket','intake-valves','exhaust-valves','tappets','valve-springs','camshafts','timing-chain','timing-sprockets','timing-tensioner','engine-oil','oil-pump','oil-pickup','oil-galleries','flywheel','fuel-injectors','fuel-rail','battery-cells','spark-plugs']);
const SKIN=new Set(['engine-block','cylinder-head','oil-pan','valve-cover','timing-cover','flywheel-housing','intake-manifold','head-gasket']);
// Systems deep in the engine: only the castings stay as a ghost, so belts, pipes and wires do not cross the view.
const DENSE=new Set(['crank','valves','timing','spark','oil']);
const CYCLE=new Set(['c1','c1v','k1','k1f','sec']);
const COVER={exhaust:['exhaust-pipe','downpipe'],valves:['cylinder-head','valve-cover'],timing:['timing-cover'],crank:['engine-block','cylinder-liner','flywheel-housing'],oil:['oil-pan','engine-block','valve-cover'],electric:['flywheel'],air:['intake-manifold','intake-duct'],fuel:['fuel-tank'],cooling:['expansion-tank','radiator-hoses']};

export async function buildScene({scene},kind='i4'){
  const E=build(scene,kind),K=E.K,v12=kind==='v12',X=buildSystems(E),meshes=mergeStill(E);let th=0,flow=0,strokes=null;
  const sets=Object.fromEntries(systems.map(s=>[s.id,new Set([...s.parts.map(p=>p.id),...(extra[s.id]||[])])])),mode=st=>v12?'engine':st.section||'engine',plain=id=>id?.replace(/^v12-/,'');
  // on the V12's own page only a few parts can be picked, and each has an id of its own
  if(v12)for(const m of meshes){const id='v12-'+m.userData.part;m.userData.ids=[m.userData.part];if(OWN.has(id)){m.userData.ids=[id];if(X.anchors[m.userData.part])X.anchors[id]=X.anchors[m.userData.part]}}
  return{meshes,flows:X.flows,anchors:X.anchors,size:900,floor:-190,ghost:[.4,.24],pickSize:.33,
    control:{label:'Engine speed',min:2,max:120,value:30,text:v=>`${v} rpm`,note:'A real engine idles at around 800 rpm'},
    look(m,st,pick){pick=plain(pick);const {part:id,g}=m.userData,md=mode(st),set=sets[md];let look;if(pick&&set)set.add(pick);
      if(md==='cycle')look=CYCLE.has(g)?(pick&&id!==pick?'near':'solid'):'hide';
      else if(g==='sec')return'hide';
      else if(pick)look=id===pick?'solid':set?.has(id)?'near':'far';
      else if(set)look=set.has(id)?'solid':SKIN.has(id)||!INSIDE.has(id)?'far':'hide';
      else if(st.inside||v12)look=INSIDE.has(id)&&id!=='water-jacket'&&id!=='battery-cells'?'solid':SKIN.has(id)?'near':'far';
      else look=INSIDE.has(id)||!v12&&CLUTTER.has(id)?'hide':'solid';
      if(look==='far'&&!st.inside&&INSIDE.has(id)&&id!=='crankshaft')look='hide';
      if(v12&&(look==='far'||!pick)&&!SKIN.has(id)&&(look==='far'?id!=='exhaust-manifold':/^(engine-oil|oil-|fuel-|main-)/.test(id)))look='hide';
      if(look==='far'&&DENSE.has(md)&&!SKIN.has(id))look='hide';
      if(look==='solid'&&!pick&&COVER[md]?.includes(id))look='cover';
      if((id==='radiator'&&m.userData.many>20||id==='battery-cells')&&(look==='far'||look==='near'))look='hide';
      return look},
    plainPick:st=>mode(st)==='cycle',
    flowOn:(d,st,pick)=>d.sys===mode(st)&&(!st.part||!!pick),flowTime:()=>flow,
    bounds(st,pick){if(mode(st)==='engine'&&!pick)return st.inside||v12?v12?[[-230,-110,-330],[230,400,350]]:[[-190,-110,-160],[250,370,360]]:v12?[[-400,-120,-420],[400,460,680]]:[[-260,-130,-380],[480,430,400]]},
    angle:st=>v12?[34,18]:FOUR[mode(st)]||ANGLE[mode(st)],
    labels:st=>st.inside&&!st.section?['pistons','crankshaft','camshafts','timing-chain']:st.keys,
    moves:()=>true,tick(dt,st){th+=st.value*6*dt;flow+=dt*(.35+st.value/45)},seek(t){th=t*180;flow=t},
    strokes:()=>['Intake','Compression','Power','Exhaust'],
    hush(){E.pose(th,{power:0,section:0})},
    pose(t,st,pick){pick=plain(pick);const md=mode(st);E.root.rotation.z=md==='cycle'?K.ALPHA[0]*RAD:0;E.root.updateMatrixWorld(true);
      E.pose(th,{power:pick&&pick!=='pistons'&&pick!=='spark-plugs'?0:md==='crank'||md==='spark'||(md==='engine'&&(st.inside||v12)&&!st.part)?1:0,section:md==='cycle'?1:0});
      for(const s of X.spin)s.o.rotation.z=s.ratio?-th*RAD*s.ratio:-flow*s.speed;X.plate.rotation.x=.25+.9*(st.value-2)/118;
      if(md==='cycle'){const psi=K.phase(th,1);strokes=psi>=540?1:psi>=360?0:psi>=180?3:2;st.onStroke?.(strokes)}}}
}
