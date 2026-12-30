// A tiny server for the built site, used by the tests and the picture tool. Behaves like Cloudflare's static hosting.
import http from 'node:http';import {readFile,stat} from 'node:fs/promises';import {join,extname,normalize} from 'node:path';import {gzipSync} from 'node:zlib';
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.avif':'image/avif','.jpg':'image/jpeg','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.webmanifest':'application/manifest+json','.glbz':'application/octet-stream'};
export async function serve(dir='dist',port=0){
  const security=(await readFile(join(dir,'_headers'),'utf8').catch(()=>'')).split(/\n(?=\S)/)[0].split('\n').slice(1).map(l=>l.trim()).filter(Boolean).map(l=>[l.slice(0,l.indexOf(':')),l.slice(l.indexOf(':')+1).trim()]);
  const s=http.createServer(async(q,r)=>{let p=normalize(decodeURIComponent(new URL(q.url,'http://x').pathname)),code=200;let f=join(dir,p);
    try{if((await stat(f)).isDirectory()){if(!p.endsWith('/')){r.writeHead(307,{location:p+'/'});return r.end()}f=join(f,'index.html');await stat(f)}}catch{f=join(dir,'404.html');code=404}
    let b=await readFile(f);const t=TYPES[extname(f)]||'application/octet-stream',h={...Object.fromEntries(security),'content-type':t,'cache-control':p.startsWith('/_astro/')?'public, max-age=31536000, immutable':p.match(/^\/(img|og|models)\//)?'public, max-age=604800':'no-cache'};
    if(/text|javascript|json|svg|xml/.test(t)&&/gzip/.test(q.headers['accept-encoding']||'')){b=gzipSync(b);h['content-encoding']='gzip'}r.writeHead(code,h);r.end(b)});
  await new Promise(k=>s.listen(port,'127.0.0.1',k));return{url:`http://127.0.0.1:${s.address().port}`,close:()=>s.close()}}
export const FLAGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
if(process.argv[1]?.endsWith('serve.mjs'))console.log((await serve('dist',+process.argv[2]||4321)).url);
