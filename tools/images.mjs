// Makes the still pictures: one per 3D page in light and dark, the home picture, the sharing pictures and the icons.
// Run "npm run build", then "npm run images", then build again. Add a pattern to redo some pages: npm run images -- doors
import {chromium} from 'playwright';import sharp from 'sharp';import {writeFile,readFile,mkdir} from 'node:fs/promises';
import {serve,FLAGS} from './serve.mjs';import {topics} from '../src/data/topics.mjs';import site from '../src/site.config.mjs';
const IMG='public/img/'+site.files,OG='public/og/'+site.files;
const re=new RegExp(process.argv[2]||'.'),s=await serve(),b=await chromium.launch({args:FLAGS,executablePath:process.env.CHROMIUM||undefined});
for(const d of[IMG+'/stage',IMG+'/thumb',OG])await mkdir(d,{recursive:true});
const drawn=JSON.parse(await readFile('src/data/drawn.json','utf8'));
// a good moment to show for scenes that move: seconds into the movement
const AT={doors:2,'doors-types':2,'interior-airbags':1.6,'suspension-steering':1.2,'engine-four-strokes':1.1,'lights-signals':.3};
const pages=[...topics.flatMap(t=>[{n:t.id,u:t.url,title:t.title,topic:t.name},...t.sections.map(x=>({n:`${t.id}-${x.slug}`,u:x.url,title:x.title,topic:t.name,s:x}))]),{n:'home',u:'/',title:site.tagline,topic:site.name,home:true},{n:'parts',u:'/parts/',title:'Car parts A to Z',topic:site.name,like:'engine'}].filter(x=>re.test(x.n));
const css=await readFile('dist/index.html','utf8').then(h=>h.match(/href="([^"]+\.css)"/)[1]);
const card=async(p,x,pic)=>{await p.setViewportSize({width:1200,height:630});await p.goto(s.url+'/about/');await p.setContent(`<html><head><base href="${s.url}/"><link rel="stylesheet" href="${css}"><style>${x.home?'.r{background:#c4161c}':''}body{width:1200px;height:630px;display:grid;grid-template-columns:500px 700px;background:#d9d9d4;color:#141414;overflow:hidden}.l{background:#c4161c;color:#fff;padding:52px 46px;display:flex;flex-direction:column}.l b{font:700 34px/1 var(--cond)}h1{font-size:${x.title.length>42?64:76}px;margin:auto 0;line-height:1}.l span{font-size:24px;font-weight:600}.r{position:relative;overflow:hidden}.r img{position:absolute;inset:0;width:100%;height:100%;object-fit:${x.home?'cover':'contain'}}</style></head><body><div class="l"><b>${x.home?'':x.topic}</b><h1>${x.title}</h1><span>${site.name}</span></div><div class="r">${pic}</div></body></html>`,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
  await sharp(await p.screenshot()).jpeg({quality:82,mozjpeg:true}).toFile(`${OG}/${x.n}.jpg`)};
// small pictures for lists: see-through, so one file suits light and dark
const small=async(url,f,trim)=>{let i=sharp(Buffer.from(url.split(',')[1],'base64'));if(trim)i=sharp(await i.trim({threshold:40}).toBuffer());await i.resize(192,120,{fit:trim?'contain':'cover',background:'#0000'}).webp({quality:78,alphaQuality:80}).toFile(`${IMG}/thumb/${f}.webp`)};
const data=buf=>'data:image/png;base64,'+buf.toString('base64');
// home-page pictures come as AVIF, with WebP for older browsers
const both=(buf,f,q)=>Promise.all([sharp(buf).webp({quality:q,alphaQuality:90}).toFile(`${IMG}/${f}.webp`),sharp(buf).avif({quality:56,effort:6}).toFile(`${IMG}/${f}.avif`)]);
async function one(x){const p=await b.newPage({viewport:{width:1200,height:900},colorScheme:'light'});p.on('pageerror',e=>console.log(x.n,e.message));let pic='';
  if(x.like)pic=`<img src="/img/${site.files}/stage/${x.like}.webp">`;
  else if(x.home){for(const [w,h,f]of[[1600,900,'hero'],[780,1240,'hero-small']]){const small=w<1000;await p.setViewportSize(small?{width:390,height:700}:{width:w,height:h});await p.goto(s.url+x.u);if(small)await p.click('.start');await p.waitForFunction(()=>window.hero,null,{timeout:60000});
      await p.addStyleTag({content:`.hero{position:fixed!important;inset:0;z-index:99;height:${small?620:h}px!important;max-height:none!important;min-height:0!important}.say,.slide,.tag,.hero svg{visibility:hidden}`});await p.waitForTimeout(300);
      await p.evaluate(()=>{hero.stop();for(let i=0;i<3;i++)hero.step(2)});const buf=await p.evaluate(()=>{hero.ren.setPixelRatio(2);dispatchEvent(new Event('resize'));hero.run(true);hero.step(.01);return hero.ren.domElement.toDataURL('image/png')});
      await sharp(Buffer.from(buf.split(',')[1],'base64')).resize(w,h,{fit:'cover'}).toBuffer().then(b=>both(b,f,80))}
    pic=`<img src="${data(await readFile(IMG+'/hero.webp'))}" style="inset:auto;width:1060px;height:auto;left:-370px;top:10px">`.replace('image/png','image/webp')}
  else{await p.goto(s.url+x.u);await p.addStyleTag({content:'.stage{position:fixed!important;inset:0;width:1200px;height:900px!important;z-index:99}.bar,.tags,.strokes,.wait{display:none!important}'});await p.waitForFunction(()=>window.carStage||document.querySelector('.stage.failed'),null,{timeout:60000});await p.evaluate(async()=>{const {view,state}=carStage;await view.S.wait?.(state);state.onReady()});await p.waitForTimeout(100);
    const shot=()=>p.evaluate(T=>{const {view,state}=carStage;view.stop();state.play=true;view.seek(0);view.show(true);for(let i=0;i<4;i++)view.step(T/4);return view.ren.domElement.toDataURL('image/png')},AT[x.n]??1.2);
    await small(await shot(),x.n,x.s?.alone);
    if(x.s?.pictured)for(const q of x.s.parts){await p.evaluate(async id=>{const {view,state}=carStage;state.part=id;view.show(true);for(let i=0;i<80&&!view.S.standOf(state);i++)await new Promise(r=>setTimeout(r,50));const w=view.S.wait?.(state);if(w){await w;view.show(true)}},q.id);await small(await shot(),q.id,true)}
    if(x.s?.pictured)await p.evaluate(()=>{carStage.state.part=null;carStage.view.show(true)});
    drawn[x.n]=await p.evaluate(()=>{const d=JSON.parse(document.getElementById('stage').dataset.stage);return d.ids.filter(i=>carStage.view.drawn.has(i))});
    for(const [m,bg]of[['','#d9d9d4'],['-dark','#1c1c1b']]){if(m){await p.emulateMedia({colorScheme:'dark'});await p.waitForTimeout(50)}const buf=Buffer.from((await shot()).split(',')[1],'base64');const im=await sharp(buf).flatten({background:bg}).resize(1200,900).toBuffer();await sharp(im).webp({quality:76}).toFile(`${IMG}/stage/${x.n}${m}.webp`);if(!m)pic=`<img src="data:image/webp;base64,${(await readFile(`${IMG}/stage/${x.n}.webp`)).toString('base64')}">`}
    await p.emulateMedia({colorScheme:'light'})}
  await card(p,x,pic);await p.close()}
// the topic pictures on the home page: the same see-through car each time, with the pieces of that topic in red
const TILE={drivetrain:['/drivetrain/','m.built&&!m.ids.includes("engine-block")&&!m.ids.includes("gear-lever")'],suspension:['/suspension/','m.built&&!/steering-(rack|assist)/.test(m.ids[0])'],wheels:['/wheels-and-brakes/','m.area==="wheel"'],body:['/suspension/','m.area&&!/^(wheel|seats|dash|steer|pedals|floor|imirror|under|cowl)$/.test(m.area)&&!/glass|lens|trim|seat/.test(m.mat0)'],doors:['/doors/','/^(door|mirror)/.test(m.area)&&m.mat0!=="glass"'],
  lights:['/lights/','/^lamp/.test(m.area)||m.built&&/drl|third-brake|indicators/.test(m.all0)'],interior:['/suspension/','/^(seats|dash|steer)$/.test(m.area)'],'electric-cars':['/electric-cars/','m.built&&/battery-(pack|modules)|drive-motor|stator|inverter|hv-|charge-port|onboard|reduction|^$/.test(m.ids[0])']};
async function tile(n){const [u,rule]=TILE[n],p=await b.newPage({viewport:{width:1200,height:900}});p.on('pageerror',e=>console.log(n,e.message));await p.goto(s.url+u);await p.waitForFunction(()=>window.carStage,null,{timeout:60000});await p.waitForTimeout(500);
  const url=await p.evaluate(([n,rule])=>{const {view,state}=carStage,{S,ren,cam}=view;view.stop();view.show(true);view.step(.1);let scene=S.meshes[0];while(scene.parent)scene=scene.parent;const M=S.meshes,test=new Function('m','return '+rule),G=M.map(m=>m.material).find(m=>m.type==='ShaderMaterial'),base=M.map(m=>m.userData.mat).find(m=>m&&m.isMeshPhysicalMaterial&&!m.transparent).clone();base.color.set('#c4161c');base.roughness=.5;base.metalness=.1;base.clearcoat=0;base.side=2;base.clippingPlanes=null;
    const ghost=G?G.clone():null;if(ghost){ghost.uniforms.col.value.setStyle('#77776f');ghost.uniforms.op.value=1}else{base.envMapIntensity=1}
    const keep=new Set(M);scene.traverse(o=>{if(o.isInstancedMesh||o.isMesh&&!keep.has(o))o.visible=false});
    for(const m of M){const u=m.userData,on=test({...u,ids:u.ids||[],all0:(u.all||u.ids||[])[0]||'',mat0:u.mat0||''});m.visible=!!on||!!u.ghost;m.material=on?base:ghost||base.clone();if(!on&&!ghost){m.material.transparent=true;m.material.opacity=.14;m.material.depthWrite=false;m.material.color.set('#77776f')}}
    ren.setPixelRatio(1);ren.setSize(1440,720,false);cam.clearViewOffset();cam.aspect=2;cam.fov=18;const a=.72,e=.27,d=9500;cam.position.set(Math.sin(a)*Math.cos(e)*d,780+Math.sin(e)*d,Math.cos(a)*Math.cos(e)*d);cam.lookAt(0,720,60);cam.updateProjectionMatrix();cam.updateMatrixWorld();ren.render(scene,cam);return ren.domElement.toDataURL('image/png')},[n,rule]);
  await sharp(Buffer.from(url.split(',')[1],'base64')).resize(720,360).png().toBuffer().then(b=>both(b,n,82));await p.close()}
if(re.test('tiles'))for(const n in TILE)await tile(n);
const q=pages.filter(x=>!x.like);await Promise.all([0,1,2].map(async()=>{while(q.length){const x=q.shift();try{await one(x)}catch(e){console.log(x.n,e.message.slice(0,300));process.exitCode=1}}}));for(const x of pages.filter(x=>x.like)){x.pic=await readFile(`${IMG}/stage/${x.like}.webp`);const p=await b.newPage();await card(p,x,`<img src="data:image/webp;base64,${x.pic.toString('base64')}">`)}
Object.assign(drawn,{...JSON.parse(await readFile('src/data/drawn.json','utf8')),...Object.fromEntries(pages.filter(x=>drawn[x.n]).map(x=>[x.n,drawn[x.n]]))});
await writeFile('src/data/drawn.json',JSON.stringify(Object.fromEntries(Object.entries(drawn).sort()),null,1)+'\n');
if(re.test('home')){const svg=await readFile('public/favicon.svg');for(const [n,f]of[[192,'icon-192.png'],[512,'icon-512.png'],[180,'apple-touch-icon.png']])await sharp(svg,{density:600}).resize(n,n).png().toFile('public/'+f);
  const png=await sharp(svg,{density:600}).resize(32,32).png().toBuffer(),h=Buffer.alloc(22);h.writeUInt16LE(1,2);h.writeUInt16LE(1,4);h[6]=32;h[7]=32;h.writeUInt16LE(1,10);h.writeUInt16LE(32,12);h.writeUInt32LE(png.length,14);h.writeUInt32LE(22,18);await writeFile('public/favicon.ico',Buffer.concat([h,png]))}
await b.close();s.close();console.log('made pictures for',pages.length,'pages');
