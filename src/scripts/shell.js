// Header: the topic menu on small screens, and search over every part, type and page.
const $=id=>document.getElementById(id),menu=$('menu'),nav=$('topics'),q=$('q'),hits=$('hits'),said=$('hits-said');
document.documentElement.classList.add('js');
// without scripts "Topics" is a plain link to the list on the home page; here it opens a menu
menu.setAttribute('role','button');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-controls','topics');
const setMenu=on=>{menu.setAttribute('aria-expanded',on);nav.hidden=!on};
menu.onclick=e=>{e.preventDefault();setMenu(nav.hidden)};menu.onkeydown=e=>{if(e.key===' '){e.preventDefault();setMenu(nav.hidden)}};
let index=null,loading=null,sel=-1;const load=()=>loading??=fetch('/search.json').then(r=>r.json()).then(d=>index=d).catch(()=>{loading=null});
q.addEventListener('focus',load);
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
// a name without its extras, so that “battery” finds “Car battery (12 V)” first
const bare=n=>fold(n).replace(/\(.*?\)|^car /g,'').trim().replace(/s$/,'');
// everyday and American words, and what this site calls them
const same={tire:'tyre',tires:'tyre',trunk:'boot',hood:'bonnet',windshield:'windscreen',gas:'fuel',gasoline:'petrol',ac:'air con',transmission:'gearbox',blinker:'signal',indicator:'signal',indicators:'signal',silencer:'muffler',stick:'manual',shock:'damper',shocks:'damper',sedan:'saloon',wagon:'estate',ev:'electric',coolant:'cool',lamp:'light'};
function find(text){const raw=fold(text).split(/\s+/).filter(Boolean),w=fold(text).split(/\s+/).filter(Boolean).flatMap(x=>(same[x]||x.replace(/(..[^s])s$/,'$1')).split(' '));const out=[];for(const e of index){const n=fold(e.n),also=fold(e.a||''),all=n+' '+fold(e.d)+' '+also;if(!raw.every(x=>all.includes(x))&&!w.every(x=>all.includes(x)))continue;let s=w.every(x=>n.includes(x))?10:0;if(also){const t=raw.join(' '),a=also.split(', ');s+=a.includes(t)?22:a.some(x=>x.startsWith(t))?4:0}if(bare(e.n)===bare(w.join(' ')))s+=20;if(n.startsWith(w[0]))s+=2;if(n.split(/[\s(-]+/).some(x=>x===w[0]))s+=5;if(e.k)s+=4;if(e.t)s+=2;out.push([s-n.length/200,e])}const names=new Set();return out.sort((a,b)=>b[0]-a[0]).map(x=>x[1]).filter(e=>!names.has(e.n)&&names.add(e.n))}
function close(){hits.hidden=true;sel=-1}
async function show(){const t=q.value.trim();if(!t)return close();await load();if(!index||q.value.trim()!==t)return;const all=find(t),r=all.slice(0,6);hits.replaceChildren();sel=-1;
  if(!r.length){const p=document.createElement('p');p.textContent=`Nothing found for “${t}”. Try a simpler word, such as “brake” or “battery”.`;hits.append(p)}
  for(const e of r){const a=document.createElement('a'),b=document.createElement('b'),s=document.createElement('span');a.href=e.u;a.className='row';b.textContent=e.n;s.textContent=e.d;a.append(b,s);a.onclick=()=>close();hits.append(a)}
  if(all.length>6){const a=document.createElement('a');a.href='/parts/?q='+encodeURIComponent(t);a.className='row more';a.textContent=`See all ${all.length} results`;hits.append(a)}
  hits.hidden=false;said.textContent=r.length?`${all.length} result${all.length>1?'s':''}`:'No results'}
q.addEventListener('input',show);
$('search').addEventListener('submit',e=>{const a=hits.querySelectorAll('a')[sel<0?0:sel];if(!hits.hidden&&a){e.preventDefault();a.click()}});
$('search').addEventListener('keydown',e=>{const L=[...hits.querySelectorAll('a')];if(e.key==='Escape'){close();q.focus();return}if(hits.hidden||!L.length||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();sel=L.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);sel<0?q.focus():L[Math.min(sel,L.length-1)].focus()});
document.addEventListener('click',e=>{if(!e.target.closest('#search'))close();if(!e.target.closest('#top'))setMenu(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('#search'))close();if(!e.target.closest('#top'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){setMenu(false);menu.focus()}});
// a link to one part opens it (pages with a 3D model do this themselves)
const open=()=>{const e=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(e?.matches('details')&&!document.getElementById('stage')){for(let q=e;q;q=q.parentElement?.closest('details'))q.open=true;e.scrollIntoView()}};
open();addEventListener('hashchange',open);
