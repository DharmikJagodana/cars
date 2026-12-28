// Connects the 3D stage to the words on the page: which part is chosen, the control bar, and when to load the model.
const $=id=>document.getElementById(id),fig=$('stage'),d=JSON.parse(fig.dataset.stage),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const state={topic:d.topic,section:d.section,part:null,ids:d.ids,set:new Set(d.ids),keys:d.keys,inside:false,play:!calm,value:0};
let view=null,loading=null,control;
const buttons=[...document.querySelectorAll('[data-show]')],blocks=id=>document.getElementById(id);
for(const b of buttons)if(d.drawn.includes(b.dataset.show))b.hidden=false;

function mark(){for(const b of buttons){const on=b.dataset.show===state.part;b.setAttribute('aria-pressed',on);b.closest('.part')?.classList.toggle('on',on)}}
function choose(id,{scroll=false,write=true}={}){state.part=id;mark();
  if(write)history.replaceState(null,'',id?'#'+id:location.pathname+location.search);
  if(scroll&&id)blocks(id)?.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});
  if(view){setControl();view.show();sync()}else if(id)start()}
// a tap on the model: read about the part here, or go to the page that explains it
function go(id){if(d.urls[id])location.href=d.urls[id];else choose(state.part===id?null:id,{scroll:true})}
for(const b of buttons)b.onclick=()=>choose(b.dataset.show===state.part?null:b.dataset.show);

function setControl(){const S=view.S,c=S.controlFor?S.controlFor(state):S.control;if(c===control)return;control=c;$('dial').hidden=!c;if(!c)return;const r=$('range');r.min=c.min;r.max=c.max;r.value=state.value=c.value;$('dial-name').textContent=c.label;$('dial').title=c.note||'';if(c.max-c.min<10)r.step=1}
function sync(){const moves=view.S.moves(state);$('play').hidden=!moves;$('play').textContent=state.play?'Pause':'Play';
  if(control){const t=control.text(state.value);$('dial-out').textContent=t;$('range').setAttribute('aria-valuetext',t)}const x=$('xray');if(x){x.setAttribute('aria-pressed',state.inside);x.hidden=!!state.part}}
state.onAuto=v=>{if(v!==state.value){state.value=v;$('range').value=v;$('dial-out').textContent=control.text(v)}};
$('play').onclick=()=>{state.play=!state.play;sync();view.poke()};
$('range').oninput=e=>{state.value=+e.target.value;if(control.auto)state.play=false;sync();view.poke()};
$('zin').onclick=()=>view.zoom(.8);$('zout').onclick=()=>view.zoom(1.25);
$('reset').onclick=()=>{if(state.part)choose(null);else view.frame()};
if($('xray'))$('xray').onclick=()=>{state.inside=!state.inside;view.show();sync()};

function start(){return loading??=(async()=>{const wait=$('wait');$('start').hidden=true;wait.textContent='Loading the 3D model…';
  try{const [{makeStage},scene]=await Promise.all([import('./stage.js'),d.topic==='engine'?import('./scene-engine.js'):import('./scene-car.js')]);await new Promise(r=>setTimeout(r));
    const strip=$('strokes');
    view=await makeStage({host:$('view'),tags:$('tags'),strip,bar:null,state,go,nameOf:id=>d.names[id],calm,
      build:d.topic==='engine'?scene.buildScene:scene.buildScene(d.topic),onProgress:n=>wait.textContent=`Loading the 3D model, ${(n/1048576).toFixed(1)} MB`,
      label:'3D model. Arrow keys turn it, plus and minus zoom. Every part is also described in the text.'});
    if(d.section==='cycle'){const spans=view.S.strokes().map(n=>{const s=document.createElement('span');s.textContent=n;strip.append(s);return s});let cur=-1;state.onStroke=i=>{if(i!==cur){spans[cur]?.classList.remove('on');spans[cur=i].classList.add('on')}};strip.hidden=false}
    setControl();$('bar').hidden=false;$('still').hidden=true;fig.classList.add('live');wait.textContent='';sync();view.show();window.carStage={view,state,choose,sync}
  }catch(e){console.error(e);wait.textContent='The 3D model could not load in this browser. The picture and the text still tell the whole story.';fig.classList.add('failed')}})()}

const hash=()=>{const id=decodeURIComponent(location.hash.slice(1));if(d.ids.includes(id)&&!d.urls[id]&&d.drawn.includes(id))choose(id,{write:false})};
// large screens load the model by themselves once the page is idle; phones and data-saving visitors ask for it
const small=matchMedia('(max-width: 899px)').matches,saving=navigator.connection?.saveData;
if(small||saving)$('start').hidden=false;else{const idle=window.requestIdleCallback||(f=>setTimeout(f,300));document.readyState==='complete'?idle(start):addEventListener('load',()=>idle(start))}
$('start').onclick=start;
if(!small)hash();else{const id=location.hash.slice(1);if(d.ids.includes(id)){state.part=d.drawn.includes(id)?id:null;mark()}}
addEventListener('hashchange',hash);
