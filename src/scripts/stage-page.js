// Connects the 3D stage to the words on the page: which part is chosen, the control bar, and when to load the model.
const $=id=>document.getElementById(id),fig=$('stage'),d=JSON.parse(fig.dataset.stage),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const state={topic:d.topic,section:d.section,part:null,ids:d.ids,set:new Set(d.ids),keys:d.keys,inside:false,play:!calm,value:0};
let view=null,loading=null,control;
const hub=new Map();
const rows=new Map([...document.querySelectorAll('details.part')].map(e=>[e.id,e])),small=matchMedia('(max-width: 899px)').matches;
if(small)state.keys=state.keys.slice(0,3);

// a part is picked by opening its row in the list or by tapping it on the model; both do the same
function choose(id,{scroll=false}={}){if(state.part===id)return;state.part=id;
  for(const [k,e]of rows)e.open=k===id;const row=rows.get(id);
  if(row){const box=row.closest('.rest');if(box)box.open=true;
    // wait until the row that was open has closed, then keep the new one in view
    if(scroll||small)requestAnimationFrame(()=>row.scrollIntoView({behavior:calm?'auto':'smooth',block:small?'start':'nearest'}))}
  history.replaceState(null,'',id?'#'+id:location.pathname+location.search);
  if(view){setControl();view.show();sync()}else if(id&&d.drawn.includes(id))start()}
// on a topic's first page a tap opens the page about that part
function go(id){if(hub.has(id))location.href=hub.get(id).u;else if(d.urls[id])location.href=d.urls[id];else if(d.own.includes(id))choose(state.part===id?null:id,{scroll:true})}
for(const [id,e]of rows)e.addEventListener('toggle',()=>{if(e.open)choose(id);else if(state.part===id)choose(null)});

function setControl(){const S=view.S,c=S.controlFor?S.controlFor(state):S.control;if(c===control)return;control=c;$('dial').hidden=!c;if(!c)return;const r=$('range');r.min=c.min;r.max=c.max;r.value=state.value=c.value;$('dial-name').textContent=c.label;$('dial').title=c.note||'';if(c.max-c.min<10)r.step=1}
function sync(){const moves=view.S.moves(state);$('play').hidden=!moves;$('play').textContent=state.play?'Pause':'Play';
  if(control){const t=control.text(state.value);$('dial-out').textContent=t;$('range').setAttribute('aria-valuetext',t)}const x=$('xray');if(x){x.setAttribute('aria-pressed',state.inside);x.hidden=!!state.part}reset()}
let moved=false;const reset=()=>$('reset').hidden=!moved&&!(state.part&&d.drawn.includes(state.part))
state.onAuto=v=>{if(control&&v!==state.value){state.value=v;$('range').value=v;$('dial-out').textContent=control.text(v)}};
$('play').onclick=()=>{state.play=!state.play;sync();view.poke()};
$('range').oninput=e=>{state.value=+e.target.value;if(control.auto)state.play=false;sync();view.poke()};
const touched=()=>{moved=true;reset()};$('zin').onclick=()=>{view.zoom(.8);touched()};$('zout').onclick=()=>{view.zoom(1.25);touched()};
$('view').addEventListener('pointermove',e=>{if(view&&e.buttons)touched()});$('view').addEventListener('keydown',touched);
$('reset').onclick=()=>{moved=false;if(state.part)choose(null);else{view.frame();reset()}$('zout').focus({preventScroll:true})};
if($('xray'))$('xray').onclick=()=>{state.inside=!state.inside;view.show();sync()};

state.onWait=on=>{$('wait').textContent=on?'Loading this model…':''};state.onReady=()=>{setControl();sync()};
function start(){return loading??=(async()=>{const wait=$('wait');$('start').hidden=true;wait.textContent='Loading the 3D model…';
  try{const only=d.alone,[{makeStage},scene,stands]=await Promise.all([import('./stage.js'),only?null:d.topic==='engine'?import('./scene-engine.js'):d.topic==='interior'?import('./scene-cabin.js'):import('./scene-car.js'),d.section?import('./stands.js'):null]);await new Promise(r=>setTimeout(r));
    const base=only?null:d.topic==='engine'?o=>scene.buildScene(o,d.section==='v12-engine'?'v12':'i4'):d.topic==='interior'?scene.buildScene:scene.buildScene(d.topic),build=only?stands.buildStands(d.topic,d.section,d.own):stands?async o=>stands.withStands(await base(o),o.scene,d.own,{topic:d.topic,section:d.section}):base;
    const strip=$('strokes');
    view=await makeStage({host:$('view'),tags:$('tags'),strip,bar:null,state,go,nameOf:id=>hub.get(id)?.n||(d.own.includes(id)?d.names[id]:null),calm,
      build,onProgress:n=>wait.textContent=`Loading the 3D model, ${(n/1048576).toFixed(1)} MB`,
      label:'3D model. Arrow keys turn it, plus and minus zoom. Every part is also in the list.'});
    if(d.section==='cycle'){const spans=view.S.strokes().map(n=>{const s=document.createElement('span');s.textContent=n;strip.append(s);return s});let cur=-1;state.onStroke=i=>{if(i!==cur){spans[cur]?.classList.remove('on');spans[cur=i].classList.add('on')}};strip.hidden=false}
    setControl();$('bar').hidden=false;$('still').hidden=true;fig.classList.add('live');wait.textContent='';sync();view.show();
    // a topic's first page is labelled with its pages, each pointing at one part that can be seen
    if(d.pages){const seen=new Set(view.S.meshes.filter(m=>m.visible&&!/far|near/.test(m.userData.look)).flatMap(m=>m.userData.ids));for(const p of d.pages){const id=p.k.find(i=>seen.has(i)&&!hub.has(i));if(id&&hub.size<(small?3:5))hub.set(id,p)}state.keys=[...hub.keys()];view.show()}
    window.carStage={view,state,choose,sync}
  }catch(e){console.error(e);wait.textContent='The 3D model could not load in this browser. The picture and the text still tell the whole story.';fig.classList.add('failed')}})()}

const hash=()=>{const id=decodeURIComponent(location.hash.slice(1));if(rows.has(id))choose(id,{scroll:true})};
// large screens load the model by themselves once the page is idle; phones and data-saving visitors ask for it
const saving=navigator.connection?.saveData;
if(small||saving)$('start').hidden=false;else{const idle=window.requestIdleCallback||(f=>setTimeout(f,300));document.readyState==='complete'?idle(start):addEventListener('load',()=>idle(start))}
$('start').onclick=start;hash();
addEventListener('hashchange',hash);
