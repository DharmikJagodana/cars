// Google Lighthouse on a few typical pages, phone settings. The build must be fresh.
import lighthouse from 'lighthouse';import {chromium} from 'playwright';import {serve,FLAGS} from './serve.mjs';
const s=await serve(),port=9333,b=await chromium.launch({args:[...FLAGS,'--remote-debugging-port='+port],executablePath:process.env.CHROMIUM||undefined});
const desktop=process.argv[2]==='desktop';
for(const p of['/','/engine/','/engine/cooling/','/body/car-types/','/parts/']){const r=await lighthouse(s.url+p,{port,output:'json',logLevel:'silent',...(desktop?{formFactor:'desktop',screenEmulation:{mobile:false,width:1350,height:940,deviceScaleFactor:1,disabled:false},throttling:{rttMs:40,throughputKbps:10240,cpuSlowdownMultiplier:1}}:{})}),c=r.lhr.categories,a=r.lhr.audits;
  console.log(p.padEnd(20),Object.values(c).map(x=>`${x.title} ${Math.round(x.score*100)}`).join(', '),`| LCP ${a['largest-contentful-paint'].displayValue}, CLS ${a['cumulative-layout-shift'].displayValue}, TBT ${a['total-blocking-time'].displayValue}`);
  for(const x of Object.values(c))for(const f of x.auditRefs)if(f.weight&&a[f.id].score!==null&&a[f.id].score<.9)console.log('   ',f.id,a[f.id].displayValue||'',JSON.stringify(a[f.id].details?.items?.[0]||'').slice(0,160))}
await b.close();s.close();
