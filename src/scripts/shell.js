// Header: the topic menu on small screens, and search over every part, type and page.
const $=id=>document.getElementById(id),menu=$('menu'),nav=$('topics'),q=$('q'),hits=$('hits'),said=$('hits-said');
document.documentElement.classList.add('js');
const setMenu=on=>{menu.setAttribute('aria-expanded',on);nav.classList.toggle('open',on)};
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
let index=null,loading=null,sel=-1;const load=()=>loading??=fetch('/search.json').then(r=>r.json()).then(d=>index=d).catch(()=>{loading=null});
q.addEventListener('focus',load);
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function find(text){const w=fold(text).split(/\s+/).filter(Boolean);const out=[];for(const e of index){const n=fold(e.n),all=n+' '+fold(e.d);if(!w.every(x=>all.includes(x)))continue;let s=w.every(x=>n.includes(x))?10:0;if(n.startsWith(w[0]))s+=6;if(n.split(/[\s(-]+/).some(x=>x===w[0]))s+=5;if(e.t)s+=2;out.push([s-n.length/200,e])}return out.sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
function close(){hits.hidden=true;sel=-1}
async function show(){const t=q.value.trim();if(!t)return close();await load();if(!index||q.value.trim()!==t)return;const all=find(t),r=all.slice(0,8);hits.replaceChildren();sel=-1;
  if(!r.length){const p=document.createElement('p');p.textContent=`Nothing found for “${t}”. Try a simpler word, such as “brake” or “battery”.`;hits.append(p)}
  for(const e of r){const a=document.createElement('a'),b=document.createElement('b'),s=document.createElement('span');a.href=e.u;a.className='row';b.textContent=e.n;s.textContent=e.d;a.append(b,s);a.onclick=()=>close();hits.append(a)}
  if(all.length>8){const a=document.createElement('a');a.href='/parts/?q='+encodeURIComponent(t);a.className='row more';a.textContent=`See all ${all.length} results`;hits.append(a)}
  hits.hidden=false;said.textContent=r.length?`${all.length} result${all.length>1?'s':''}`:'No results'}
q.addEventListener('input',show);
$('search').addEventListener('submit',e=>{const a=hits.querySelectorAll('a')[sel<0?0:sel];if(!hits.hidden&&a){e.preventDefault();a.click()}});
$('search').addEventListener('keydown',e=>{const L=[...hits.querySelectorAll('a')];if(e.key==='Escape'){close();q.focus();return}if(hits.hidden||!L.length||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();sel=L.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);sel<0?q.focus():L[Math.min(sel,L.length-1)].focus()});
document.addEventListener('click',e=>{if(!e.target.closest('#search'))close();if(!e.target.closest('#top'))setMenu(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('#search'))close();if(!e.target.closest('#top'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
// bring the current page into view in lists that scroll sideways
for(const n of document.querySelectorAll('#topics ul,.sections ul')){const a=n.querySelector('[aria-current]');if(a&&n.scrollWidth>n.clientWidth)n.scrollLeft=a.offsetLeft-n.clientWidth/2+a.offsetWidth/2}
