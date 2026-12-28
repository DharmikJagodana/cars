// All topics in reading order, plus an index of every part and type on the site.
import engine from './engine.mjs';import doors from './doors.mjs';import body from './body.mjs';import drivetrain from './drivetrain.mjs';import suspension from './suspension.mjs';import wheels from './wheels.mjs';import lights from './lights.mjs';import interior from './interior.mjs';import electric from './electric.mjs';
export const topics=[engine,drivetrain,suspension,wheels,body,doors,lights,interior,electric];
export const parts=new Map();
// sections shown as drawings, not on the 3D stage
const DRAWN=new Set(['engine-types','car-types','roofs','driven-wheels','hybrids']);
for(const t of topics){t.url=`/${t.id}/`;for(const s of t.sections){s.slug??=s.id;s.url=t.url+s.slug+'/';s.topic=t;s.drawings=DRAWN.has(s.id);
  s.parts=s.parts.map(([id,name,does,more,links,example])=>{const p={id,name,does,more,links,example,section:s,topic:t,url:s.url+'#'+id};if(parts.has(id))throw Error('part id used twice: '+id);parts.set(id,p);return p})}}
for(const p of parts.values())for(const l of p.links)if(!parts.has(l))throw Error(`${p.id} links to unknown part ${l}`);
export const sectionCount=topics.reduce((n,t)=>n+t.sections.length,0);
