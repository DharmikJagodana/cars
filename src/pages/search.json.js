import {topics,parts} from '../data/topics.mjs';
export const GET=()=>new Response(JSON.stringify([...topics.map(t=>({n:t.name,d:t.title,u:t.url,k:1,t:1})),...topics.flatMap(t=>t.sections.map(s=>({n:s.name,d:t.name+' page',u:s.url,k:1,t:1}))),...[...parts.values()].map(p=>({n:p.name,d:p.does,u:p.url,...(p.section.key.includes(p.id)?{k:1}:{})}))]),{headers:{'content-type':'application/json'}});
