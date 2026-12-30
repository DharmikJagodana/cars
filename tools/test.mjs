// Checks every built page: links, titles, structured data, layout at six widths, accessibility in both colour schemes, and the main controls.
import {chromium} from 'playwright';import {AxeBuilder} from '@axe-core/playwright';import {readdir,readFile,stat} from 'node:fs/promises';import {join} from 'node:path';import {serve,FLAGS} from './serve.mjs';
const bad=[],fail=(p,m)=>bad.push(`${p}  ${m}`),only=process.argv[2]?.split(',')||['static','layout','axe','use'];
const walk=async d=>(await Promise.all((await readdir(d,{withFileTypes:true})).map(e=>e.isDirectory()?walk(join(d,e.name)):[join(d,e.name)]))).flat();
const html=(await walk('dist')).filter(f=>f.endsWith('.html')),pages=html.map(f=>'/'+f.slice(5).replace(/index\.html$/,'')).sort();
const s=await serve(),b=await chromium.launch({args:FLAGS,executablePath:process.env.CHROMIUM||undefined});
const pool=async(list,n,fn)=>{const q=[...list];await Promise.all(Array.from({length:n},async()=>{while(q.length)await fn(q.shift())}))};
if(only.includes('static')){const text=new Map(),ids=new Map(),titles=new Map(),descs=new Map();
  for(const p of pages){const h=await readFile(join('dist',p.endsWith('.html')?p:p+'index.html'),'utf8');text.set(p,h);const I=[...h.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);ids.set(p,new Set(I));if(new Set(I).size<I.length)fail(p,'repeated id: '+I.filter((x,i)=>I.indexOf(x)!==i))}
  const map=await readFile('dist/sitemap-0.xml','utf8');
  for(const [p,h]of text){const one=(re,n)=>{const m=[...h.matchAll(re)];if(m.length!==1)fail(p,`${m.length} of ${n}`);return m[0]?.[1]||''};
    const t=one(/<title>([^<]*)/g,'title'),d=one(/<meta name="description" content="([^"]*)/g,'description');one(/<h1[^>]*>/g,'h1');
    for(const [m,v,n]of[[titles,t,'title'],[descs,d,'description']]){if(m.has(v))fail(p,`same ${n} as ${m.get(v)}`);m.set(v,p)}if(t.length>75)fail(p,'long title '+t.length);if(d.length>165)fail(p,'long description '+d.length);
    const L=[...h.matchAll(/<h([1-6])/g)].map(m=>+m[1]);L.forEach((l,i)=>i&&l>L[i-1]+1&&fail(p,`heading jumps from h${L[i-1]} to h${l}`));
    if(p!=='/404.html'){const c=one(/<link rel="canonical" href="([^"]*)/g,'canonical');if(new URL(c).pathname!==p)fail(p,'canonical '+c);if(!map.includes(`<loc>${c}</loc>`))fail(p,'not in sitemap')}
    for(const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(m[1]);
    const og=h.match(/og:image" content="([^"]+)/)[1];await stat(join('dist',new URL(og).pathname)).catch(()=>fail(p,'missing '+og));
    for(const m of h.matchAll(/<(?:a|link|img|source|script)\b[^>]*?\s(?:href|src|srcset)="([^"]+)"/g)){const u=new URL(m[1].replace(/&amp;/g,'&'),'http://x'+p);if(u.host!=='x')continue;const f=decodeURIComponent(u.pathname);
      if(text.has(f)){if(u.hash&&!ids.get(f).has(decodeURIComponent(u.hash.slice(1))))fail(p,'no such place '+m[1])}else await stat(join('dist',f)).then(x=>x.isDirectory()&&fail(p,'link needs a slash '+m[1]),()=>fail(p,'broken link '+m[1]))}
    for(const m of h.matchAll(/<img\b[^>]*>/g))if(!/\salt(=|\s|>)/.test(m[0]))fail(p,'image without alt')}
  const search=JSON.parse(await readFile('dist/search.json','utf8'));for(const e of search){const [f,i]=e.u.split('#');if(!ids.get(f)||i&&!ids.get(f).has(i))fail('search','bad link '+e.u)}
  console.log('static:',pages.length,'pages,',search.length,'search entries')}
if(only.includes('layout')){await pool(pages,4,async p=>{const c=await b.newContext({viewport:{width:320,height:800},reducedMotion:'reduce'}),g=await c.newPage();await g.route(/\.glbz$|three/,r=>r.abort());await g.goto(s.url+p);
    for(const w of[320,390,768,1024,1440,1920]){await g.setViewportSize({width:w,height:800});const r=await g.evaluate(()=>{const W=document.documentElement.clientWidth,o=[];if(document.documentElement.scrollWidth>W)o.push('page scrolls sideways');
        const clip=e=>{for(let q=e.parentElement;q;q=q.parentElement)if(/auto|scroll|hidden/.test(getComputedStyle(q).overflowX))return true};
        for(const e of document.querySelectorAll('h1,h2,h3,p,a,button,li,input,img')){const b=e.getBoundingClientRect();if(b.width&&(b.right>W+1||b.left<-1)&&!clip(e)&&!e.matches('.skip'))o.push('sticks out: '+e.tagName+' '+e.textContent.trim().slice(0,30));if(e.matches('h1,h2,h3,p,a,button')&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&!e.matches('.vh'))o.push('text cut: '+e.textContent.trim().slice(0,30))}
        const top=[...document.querySelectorAll('#top>*')].filter(e=>e.offsetWidth&&getComputedStyle(e).position!=='absolute').map(e=>e.getBoundingClientRect()).sort((a,b)=>a.left-b.left);for(let i=1;i<top.length;i++)if(top[i].left<top[i-1].right-1)o.push('header items overlap');
        return[...new Set(o)].slice(0,4)});for(const x of r)fail(p,`${w}px ${x}`)}await c.close()});console.log('layout: 6 widths')}
if(only.includes('axe')){await pool(pages.flatMap(p=>[[p,'light',1440],[p,'dark',390]]),4,async([p,m,w])=>{const c=await b.newContext({viewport:{width:w,height:900},colorScheme:m,reducedMotion:'reduce'}),g=await c.newPage();await g.route(/\.glbz$/,r=>r.abort());await g.goto(s.url+p);await g.waitForTimeout(150);
    const r=await new AxeBuilder({page:g}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']).analyze();for(const v of r.violations)fail(p,`${m} ${v.id} x${v.nodes.length}: ${v.nodes[0].html.slice(0,110)} ${v.nodes[0].any[0]?.message?.slice(0,140)||''}`);await c.close()});console.log('axe: light at 1440, dark at 390')}
if(only.includes('use')){const open=async(p,o={})=>{const c=await b.newContext({viewport:{width:1300,height:850},...o}),g=await c.newPage();g.on('pageerror',e=>fail(p,e.message));g.on('console',m=>m.type()==='error'&&fail(p,m.text()));await g.goto(s.url+p);return g},ok=(c,m)=>c||fail('use',m);
  let g=await open('/suspension/springs-and-dampers/#damper');await g.waitForFunction(()=>window.carStage,null,{timeout:60000});ok(await g.evaluate(()=>carStage.state.part)==='damper','link to a part does not pick it');
  await g.click('#coil-spring summary');ok(await g.evaluate(()=>carStage.state.part+location.hash)==='coil-spring#coil-spring','opening a row picks the part');ok(await g.locator('.part[open]').count()===1,'one row open at a time');
  await g.click('#reset');ok(await g.evaluate(()=>carStage.state.part)===null&&!await g.locator('.part[open]').count()&&await g.isHidden('#reset'),'Show all');
  await g.click('#tags button');ok(await g.evaluate(()=>document.querySelector('.part[open]')?.id===carStage.state.part&&!!carStage.state.part),'a label on the model opens its row');
  await g.click('#play');ok(await g.textContent('#play')==='Play','Pause');await g.focus('canvas');const a=await g.evaluate(()=>carStage.view.cam.position.x);await g.keyboard.press('ArrowRight');ok(await g.evaluate(()=>carStage.view.cam.position.x)!==a,'arrow keys');
  ok((await new AxeBuilder({page:g}).analyze()).violations.map(v=>(fail('live stage',v.id+' '+v.nodes[0].html.slice(0,120)),v)).length===0,'axe on live stage');
  await g.fill('#q','brake');await g.waitForSelector('#hits a');await g.keyboard.press('ArrowDown');await g.keyboard.press('Enter');await g.waitForURL(/brake/);await g.close();
  g=await open('/parts/?q=battery');ok(await g.locator('.letter li:visible').count()>2,'filter');await g.fill('#f','zzzz');ok(/Nothing/.test(await g.textContent('#n')),'empty filter');await g.close();
  g=await open('/doors/types/',{viewport:{width:390,height:800},hasTouch:true,isMobile:true});ok(!await g.evaluate(()=>window.carStage),'phone should wait for a tap');await g.click('#gullwing summary');await g.waitForFunction(()=>window.carStage,null,{timeout:60000});ok(await g.evaluate(()=>carStage.state.part)==='gullwing','phone pick');
  await g.evaluate(()=>scrollTo(0,0));await g.click('#menu');ok(await g.isVisible('#topics a'),'menu');await g.keyboard.press('Escape');ok(!await g.isVisible('#topics a'),'menu closes');await g.close();
  g=await open('/engine/cooling/',{javaScriptEnabled:false});ok(await g.isVisible('#still img')&&/#topic$/.test(await g.getAttribute('#menu','href')),'without scripts');await g.click('#thermostat summary');ok(await g.isVisible('#thermostat .does'),'rows open without scripts');await g.close();
  g=await open('/body/car-types/#coupe');ok(await g.isVisible('#coupe .does'),'a link opens a type');await g.close();
  // models that come from their own file: each must load, show and be the one that was picked
  for(const [u,id]of[['/body/car-types/','van'],['/lights/signals/','brake-lights'],['/interior/seats-and-belts/','child-seat'],['/wheels-and-brakes/wheels/','wire-wheel']]){g=await open(u+'#'+id);await g.waitForFunction(async i=>{const c=window.carStage;if(!c||c.state.part!==i)return false;await c.view.S.wait?.(c.state);return c.view.S.meshes.some(m=>m.visible&&(m.userData.stand||m.userData.part)===i&&!/hide/.test(m.userData.look))},id,{timeout:60000}).catch(()=>fail('use','model does not show: '+id));await g.close()}
  // what a newcomer would try, on a computer and on a phone: only visible words are used, never the address bar
  for(const o of[{},{viewport:{width:390,height:844},hasTouch:true,isMobile:true}]){const n=o.isMobile?'phone: ':'computer: ',tap=t=>g.locator('main,header').getByRole('link',{name:t,exact:true}).first().click();
    g=await open('/',o);await g.click('.cta');await tap('Doors');await g.waitForURL('**/doors/');await tap('Types of doors');await g.waitForURL('**/doors/types/');await g.click('#scissor summary');ok(await g.isVisible('#scissor .does'),n+'read about a type of door');
    await g.waitForFunction(()=>window.carStage?.state.part==='scissor',null,{timeout:60000});await g.waitForTimeout(700);ok(await g.evaluate(()=>{const r=document.querySelector('#scissor .does').getBoundingClientRect(),s=document.getElementById('stage').getBoundingClientRect();return r.top>=(innerWidth<900?s.bottom-1:0)&&r.bottom<=innerHeight}),n+'words and model are in view together');
    await tap('Doors');await g.waitForURL('**/doors/');await tap('Home');await g.waitForURL(s.url+'/');
    await tap('Engine');await g.waitForURL('**/engine/');await tap('Battery and power lines');await g.waitForURL('**/engine/battery-and-starting/');await g.click('#battery summary');ok(await g.isVisible('#battery .does'),n+'find what the battery does');
    await g.fill('#q','battery');await g.waitForSelector('#hits a');ok(/^Car battery/.test(await g.locator('#hits b').first().textContent()),n+'search puts the ordinary thing first');
    await g.fill('#q','airbag');await g.locator('#hits a').first().click();await g.waitForURL(/airbag/);await g.click('.next a');await g.waitForURL(/dashboard/);
    await g.click('#menu');await g.locator('#topics').getByText('Lights and visibility').click();await g.waitForURL('**/lights/');await g.close()}
  g=await open('/');await g.waitForFunction(()=>window.hero,null,{timeout:60000});await g.close();console.log('use: controls, search, menu, no scripts, newcomer tasks')}
await b.close();s.close();console.log(bad.length?bad.length+' problems\n'+bad.slice(0,70).join('\n'):'All checks passed');process.exitCode=bad.length?1:0;
