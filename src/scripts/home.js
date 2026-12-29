// Home page: loads the see-through car and wires its slider.
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,car=$('#car'),wait=car.querySelector('.wait'),clear=$('#clear'),start=$('.slide .start'),tag=$('.tag');
let hero=null,loading=null;
clear.oninput=()=>{hero?.set(clear.value/100);clear.setAttribute('aria-valuetext',clear.value+'% see-through')};
const load=()=>loading??=(async()=>{start.hidden=true;wait.textContent='Loading the car…';
  try{const {makeHero}=await import('./hero.js');hero=await makeHero({stage:car,go:()=>location.href='/engine/',calm,onProgress:n=>wait.textContent=`Loading the car, ${(n/1048576).toFixed(1)} MB`});
    hero.run(false);hero.set(clear.value/100);$('#hero-still').hidden=true;tag.hidden=false;for(const e of document.querySelectorAll('.slide [hidden]:not(.start)'))e.hidden=false;wait.textContent='';car.classList.add('live');window.hero=hero}
  catch(e){console.error(e);wait.textContent='The 3D car could not load in this browser. Every topic below still works.'}})();
if(matchMedia('(max-width: 899px)').matches||navigator.connection?.saveData)start.hidden=false;else{const idle=window.requestIdleCallback||(f=>setTimeout(f,300));document.readyState==='complete'?idle(load):addEventListener('load',()=>idle(load))}
start.onclick=load;
