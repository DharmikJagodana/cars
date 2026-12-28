// Makes the still pictures: one per 3D page in light and dark, the home picture, the sharing pictures and the icons.
// Run "npm run build", then "npm run images", then build again. Add a pattern to redo some pages: npm run images -- doors
import {chromium} from 'playwright';import sharp from 'sharp';import {writeFile,readFile,mkdir} from 'node:fs/promises';
import {serve,FLAGS} from './serve.mjs';import {topics} from '../src/data/topics.mjs';import {figureFor} from '../src/data/figures.mjs';import site from '../src/site.config.mjs';
const re=new RegExp(process.argv[2]||'.'),s=await serve(),b=await chromium.launch({args:FLAGS,executablePath:process.env.CHROMIUM||undefined});
for(const d of['public/img/stage','public/og'])await mkdir(d,{recursive:true});
const drawn=JSON.parse(await readFile('src/data/drawn.json','utf8'));
// a good moment to show for scenes that move: seconds into the movement
const AT={doors:2,'doors-types':2,'interior-airbags':1.6,'suspension-steering':1.2,'engine-four-strokes':1.1,'lights-signals':.3};
const pages=[...topics.flatMap(t=>[{n:t.id,u:t.url,title:t.title,topic:t.name},...t.sections.map(x=>({n:`${t.id}-${x.slug}`,u:x.url,title:x.title,topic:t.name,s:x}))]),{n:'home',u:'/',title:site.tagline,topic:site.name,home:true},{n:'parts',u:'/parts/',title:'Car parts A to Z',topic:site.name,like:'engine'}].filter(x=>re.test(x.n));
const css=await readFile('dist/index.html','utf8').then(h=>h.match(/href="([^"]+\.css)"/)[1]);
const card=async(p,x,pic)=>{await p.setViewportSize({width:1200,height:630});await p.goto(s.url+'/about/');await p.setContent(`<html><head><base href="${s.url}/"><link rel="stylesheet" href="${css}"><style>${x.home?'.r{background:#c4161c}':''}body{width:1200px;height:630px;display:grid;grid-template-columns:500px 700px;background:#d9d9d4;color:#141414;overflow:hidden}.l{background:#c4161c;color:#fff;padding:52px 46px;display:flex;flex-direction:column}.l b{font:700 34px/1 var(--cond)}h1{font-size:${x.title.length>42?64:76}px;margin:auto 0;line-height:1}.l span{font-size:24px;font-weight:600}.r{position:relative;overflow:hidden}.r img{position:absolute;inset:0;width:100%;height:100%;object-fit:${x.home?'cover':'contain'}}.g{display:grid;grid-template-columns:1fr 1fr;gap:26px;padding:34px;height:100%;align-content:center}.g .fig{background:none}</style></head><body><div class="l"><b>${x.home?'':x.topic}</b><h1>${x.title}</h1><span>${site.name}</span></div><div class="r">${pic}</div></body></html>`,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
  await sharp(await p.screenshot()).jpeg({quality:82,mozjpeg:true}).toFile(`public/og/${x.n}.jpg`)};
const data=buf=>'data:image/png;base64,'+buf.toString('base64');
async function one(x){const p=await b.newPage({viewport:{width:1200,height:900},colorScheme:'light'});p.on('pageerror',e=>console.log(x.n,e.message));let pic='';
  if(x.s?.drawings)pic=`<div class="g">${x.s.parts.slice(0,6).map(q=>`<div class="fig">${figureFor(x.s.id,q)}</div>`).join('')}</div>`;
  else if(x.like)pic=`<img src="/img/stage/${x.like}.webp">`;
  else if(x.home){for(const [w,h,f]of[[1600,900,'hero'],[780,1240,'hero-small']]){const small=w<1000;await p.setViewportSize(small?{width:390,height:700}:{width:w,height:h});await p.goto(s.url+x.u);if(small)await p.click('.start');await p.waitForFunction(()=>window.hero,null,{timeout:60000});
      await p.addStyleTag({content:`.hero{position:fixed!important;inset:0;z-index:99;height:${small?620:h}px!important;max-height:none!important;min-height:0!important}.say,.slide,.tag,.hero svg{visibility:hidden}`});await p.waitForTimeout(300);
      await p.evaluate(()=>{hero.stop();for(let i=0;i<3;i++)hero.step(2)});const buf=await p.evaluate(()=>{hero.ren.setPixelRatio(2);dispatchEvent(new Event('resize'));hero.run(true);hero.step(.01);return hero.ren.domElement.toDataURL('image/png')});
      await sharp(Buffer.from(buf.split(',')[1],'base64')).resize(w,h,{fit:'cover'}).webp({quality:80}).toFile(`public/img/${f}.webp`)}
    pic=`<img src="${data(await readFile('public/img/hero.webp'))}" style="inset:auto;width:1060px;height:auto;left:-355px;top:10px">`.replace('image/png','image/webp')}
  else{await p.goto(s.url+x.u);await p.addStyleTag({content:'.stage{position:fixed!important;inset:0;width:1200px;height:900px!important;z-index:99}.bar,.tags,.strokes,.wait{display:none!important}'});await p.waitForFunction(()=>window.carStage||document.querySelector('.stage.failed'),null,{timeout:60000});await p.waitForTimeout(100);
    const shot=()=>p.evaluate(T=>{const {view,state}=carStage;view.stop();state.play=true;view.seek(0);view.show(true);for(let i=0;i<4;i++)view.step(T/4);return view.ren.domElement.toDataURL('image/png')},AT[x.n]??1.2);
    drawn[x.n]=await p.evaluate(()=>{const d=JSON.parse(document.getElementById('stage').dataset.stage);return d.ids.filter(i=>carStage.view.drawn.has(i))});
    for(const [m,bg]of[['','#d9d9d4'],['-dark','#1c1c1b']]){if(m){await p.emulateMedia({colorScheme:'dark'});await p.waitForTimeout(50)}const buf=Buffer.from((await shot()).split(',')[1],'base64');const im=await sharp(buf).flatten({background:bg}).resize(1200,900).toBuffer();await sharp(im).webp({quality:76}).toFile(`public/img/stage/${x.n}${m}.webp`);if(!m)pic=`<img src="data:image/webp;base64,${(await readFile(`public/img/stage/${x.n}.webp`)).toString('base64')}">`}
    await p.emulateMedia({colorScheme:'light'})}
  await card(p,x,pic);await p.close()}
const q=pages.filter(x=>!x.like);await Promise.all([0,1,2].map(async()=>{while(q.length){const x=q.shift();try{await one(x)}catch(e){console.log(x.n,e.message.slice(0,300));process.exitCode=1}}}));for(const x of pages.filter(x=>x.like)){x.pic=await readFile(`public/img/stage/${x.like}.webp`);const p=await b.newPage();await card(p,x,`<img src="data:image/webp;base64,${x.pic.toString('base64')}">`)}
Object.assign(drawn,{...JSON.parse(await readFile('src/data/drawn.json','utf8')),...Object.fromEntries(pages.filter(x=>drawn[x.n]).map(x=>[x.n,drawn[x.n]]))});
await writeFile('src/data/drawn.json',JSON.stringify(Object.fromEntries(Object.entries(drawn).sort()),null,1)+'\n');
if(re.test('home')){const svg=await readFile('public/favicon.svg');for(const [n,f]of[[192,'icon-192.png'],[512,'icon-512.png'],[180,'apple-touch-icon.png']])await sharp(svg,{density:600}).resize(n,n).png().toFile('public/'+f);
  const png=await sharp(svg,{density:600}).resize(32,32).png().toBuffer(),h=Buffer.alloc(22);h.writeUInt16LE(1,2);h.writeUInt16LE(1,4);h[6]=32;h[7]=32;h.writeUInt16LE(1,10);h.writeUInt16LE(32,12);h.writeUInt32LE(png.length,14);h.writeUInt32LE(22,18);await writeFile('public/favicon.ico',Buffer.concat([h,png]))}
await b.close();s.close();console.log('made pictures for',pages.length,'pages');
