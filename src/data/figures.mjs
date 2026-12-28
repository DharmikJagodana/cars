// Line drawings for the kinds of cars, roofs, engines, drive layouts and hybrids. Each returns an SVG with a text alternative.
const wrap=(vb,label,body)=>`<svg viewBox="${vb}" role="img" aria-label="${label}">${body}</svg>`;
// ---------- side views: the nose points left ----------
const round=(P,r=9)=>{let d='';const n=P.length;for(let i=0;i<n;i++){const [x,y,R]=P[i],a=P[(i-1+n)%n],b=P[(i+1)%n],k=R??r,la=Math.hypot(a[0]-x,a[1]-y),lb=Math.hypot(b[0]-x,b[1]-y),t=Math.min(k,la/2,lb/2);
  d+=`${i?'L':'M'}${(x+(a[0]-x)/la*t).toFixed(1)} ${(y+(a[1]-y)/la*t).toFixed(1)}Q${x} ${y} ${(x+(b[0]-x)/lb*t).toFixed(1)} ${(y+(b[1]-y)/lb*t).toFixed(1)}`}return d+'Z'};
// o: x0,x1 ends; hood,belt,roof heights; wb,rs = windscreen foot and top; re,tb = roof end and tail foot; tail height; w = wheels [x,x], r radius
const side=o=>{const {x0,x1,hood,roof,wb,rs,re,tb,tail,sill=112,w,r=19,belt=Math.max(hood,tail)-1,pillars=[],open,nose=14}=o;
  const body=round([[x0,sill],[x0,hood+nose,16],[x0+16,hood+4,14],[wb,hood,20],...(open?[[rs,belt]]:[[rs,roof,o.rr||16],[re,o.roof2??roof,o.rr||18]]),[tb,tail,o.rt||12],[x1,tail+3,10],[x1,sill]],9);
  let glass='';if(!open){const t=roof+8,g=[[wb+9+(belt-hood)*-.4,belt-2],[rs+4,t],[Math.min(re,o.glassEnd||re)-3,(o.roof2??roof)+8],[Math.min(tb-8,o.glassEnd||tb-8),belt-2]];glass=`<path class="gl" d="${round(g,6)}"/>`+pillars.map(x=>`<path class="ln" d="M${x} ${t-1}L${x} ${belt}"/>`).join('')}
  const doors=(o.doors||[]).map(x=>`<path class="ln" d="M${x} ${belt}L${x} ${sill-8}"/>`).join('');
  return `<path class="bd" d="${body}"/>${glass}${doors}${(o.extra||'')}`+w.map(x=>`<circle class="wa" cx="${x}" cy="${sill}" r="${r+4}"/><circle class="ty" cx="${x}" cy="${sill+1}" r="${r}"/><circle class="hu" cx="${x}" cy="${sill+1}" r="${r*.55}"/>`).join('')+`<path class="gr" d="M10 ${sill+1+r}H390"/>`};
const CARS={
 saloon:{x0:38,x1:362,hood:74,roof:42,wb:128,rs:166,re:246,tb:292,tail:71,w:[92,304],pillars:[206],doors:[142,206,262]},
 hatchback:{x0:70,x1:328,hood:74,roof:38,wb:140,rs:172,re:286,tb:318,tail:70,w:[116,284],pillars:[214,268],doors:[150,214,262]},
 liftback:{x0:38,x1:364,hood:76,roof:44,wb:128,rs:172,re:232,tb:338,tail:68,w:[92,304],pillars:[208],doors:[142,208,260],rr:26},
 estate:{x0:36,x1:362,hood:74,roof:42,wb:126,rs:164,re:334,tb:354,tail:70,w:[90,300],pillars:[206,264],doors:[140,206,262]},
 coupe:{x0:42,x1:360,hood:79,roof:49,wb:140,rs:180,re:236,tb:308,tail:74,w:[96,304],doors:[152,238],rr:26},
 convertible:{x0:40,x1:360,hood:77,belt:75,tail:75,roof:0,wb:150,rs:170,re:0,tb:300,w:[94,302],open:true,doors:[158,238],extra:'<path class="gx" d="M150 75L182 46"/><path class="bd" d="M196 75q2-20 12-20t10 20zM240 75q2-18 12-18t10 18z"/><path class="rd" d="M268 74q14-12 34 0"/>'},
 roadster:{x0:64,x1:336,hood:80,belt:78,tail:78,roof:0,wb:176,rs:190,re:0,tb:290,w:[112,290],open:true,doors:[182,244],extra:'<path class="gx" d="M174 78L202 52"/><path class="bd" d="M224 78q2-20 12-20t10 20z"/>'},
 'shooting-brake':{x0:38,x1:362,hood:79,roof:48,wb:142,rs:184,re:316,tb:350,tail:72,w:[94,304],doors:[154,246],pillars:[250],rr:24},
 crossover:{x0:58,x1:340,hood:66,roof:28,wb:136,rs:170,re:290,tb:328,tail:62,sill:106,w:[108,292],r:24,pillars:[214,272],doors:[148,214,264]},
 suv:{x0:42,x1:356,hood:60,roof:20,wb:122,rs:154,re:330,tb:350,tail:58,sill:103,w:[96,304],r:27,pillars:[204,268],doors:[134,204,264]},
 'off-roader':{x0:64,x1:326,hood:58,roof:18,wb:142,rs:152,re:314,tb:322,tail:56,sill:98,w:[104,282],r:31,rr:6,rt:4,nose:4,pillars:[208,256],doors:[146,208],extra:'<rect class="ty" x="327" y="40" width="13" height="50" rx="5"/>'},
 pickup:{x0:26,x1:374,hood:60,roof:24,wb:112,rs:142,re:224,tb:234,tail:62,sill:103,w:[80,310],r:27,pillars:[184],doors:[122,184,236],rr:12,rt:3,extra:'<path class="ln" d="M242 72H366M242 62V95"/>'},
 mpv:{x0:44,x1:356,hood:64,roof:24,wb:104,rs:158,re:328,tb:350,tail:60,w:[92,302],r:20,pillars:[196,268],doors:[132,196,274],extra:'<path class="ln" d="M274 78H340"/>'},
 van:{x0:36,x1:366,hood:62,roof:8,wb:84,rs:126,re:356,tb:364,tail:50,w:[84,308],r:21,glassEnd:172,belt:60,rr:10,doors:[108,176,256]},
 'city-car':{x0:104,x1:300,hood:72,roof:32,wb:140,rs:174,re:264,tb:292,tail:68,w:[136,268],r:18,pillars:[226],doors:[148,230],rr:22},
 microcar:{x0:142,x1:266,hood:78,roof:36,wb:150,rs:176,re:226,tb:258,tail:76,w:[164,244],r:14,rr:30,doors:[]},
 limousine:{x0:14,x1:386,hood:76,roof:44,wb:92,rs:124,re:296,tb:330,tail:73,w:[60,336],r:17,pillars:[156,236],doors:[104,156,236,300]},
 supercar:{x0:36,x1:362,hood:88,roof:58,wb:120,rs:186,re:226,tb:330,tail:76,sill:114,w:[92,302],r:20,glassEnd:252,doors:[140,238],rr:30,nose:8},
};
export const carFigure=(id,label)=>wrap('0 0 400 140',label,side(CARS[id]));
const R0={x0:46,x1:356,hood:74,roof:40,wb:130,rs:170,re:260,tb:314,tail:70,w:[96,300],pillars:[],doors:[144,234]};
const ROOFS={'fixed-roof':'<path class="rd" d="M172 40H262"/>',sunroof:'<path class="rd" d="M188 40H222"/><path class="ln" d="M224 40l26-9"/>','panoramic-roof':'<path class="rg" d="M170 40H262"/>','soft-top':'<path class="rd" d="M168 42Q214 30 262 40L310 68"/><path class="ln" d="M190 38L250 72M226 36L260 72"/>',
 'folding-hardtop':'<path class="rd" d="M196 24L244 14M250 16L300 38"/><path class="ln" d="M178 38L196 24M300 38L316 64"/>',hardtop:'<path class="rd" d="M166 26Q214 14 258 22L306 50"/><path class="ln" d="M206 34v-12M262 40v-12"/>',targa:'<path class="rd" d="M178 24H226"/><path class="tk" d="M236 40L250 70"/>','t-top':'<path class="rd" d="M176 26H202M210 26H236"/><path class="tk" d="M206 38V70"/>','canvas-roof':'<path class="rd" d="M180 40H228"/><path class="rd" d="M232 40q0-12 9-12t9 12"/>'};
export const roofFigure=(id,label)=>id==='pop-up-roof'?wrap('0 -34 400 174',label,side(CARS.van)+'<path class="rd" d="M134 -26L346 -4"/><path class="ln" d="M134 -26V8M346 -4V8M176 -20V8M230 -15V8M286 -9V8"/>'):wrap('0 0 400 140',label,side({...R0,...(id==='folding-hardtop'||id==='hardtop'?{open:true,belt:72,extra:'<path class="gx" d="M132 73L168 42"/>'}:{})})+ROOFS[id]);
// ---------- engines: seen from the front (left) and from above (right) ----------
const ENG={'inline-3':[3,[0]],'inline-4':[4,[0]],'inline-5':[5,[0]],'inline-6':[6,[0]],v6:[3,[-30,30]],v8:[4,[-45,45]],v10:[5,[-45,45]],v12:[6,[-30,30]],w16:[4,[-52,-38,38,52]],vr6:[3,[-7,7]],boxer:[2,[-90,90]]};
export const engineFigure=(id,label)=>{if(id==='rotary')return wrap('0 0 400 150',label,'<path class="bd" d="M120 75c0-42 40-52 80-38 40-14 80-4 80 38s-40 52-80 38c-40 14-80 4-80-38z"/><path class="rf" d="M146 48Q210 38 262 72Q214 112 150 106Q134 78 146 48Z"/><circle class="hu" cx="194" cy="76" r="20"/><circle class="ty" cx="200" cy="75" r="9"/>');
  const [n,banks]=ENG[id];let s='';const cx=88,cy=id==='boxer'?78:112;
  for(const a of banks)s+=`<g transform="rotate(${a} ${cx} ${cy})"><rect class="bd" x="${cx-15}" y="${cy-88}" width="30" height="64" rx="3"/><rect class="rf" x="${cx-11}" y="${cy-70}" width="22" height="16"/><path class="tk" d="M${cx} ${cy-54}V${cy-6}"/></g>`;
  s+=`<circle class="hu" cx="${cx}" cy="${cy}" r="17"/><circle class="ty" cx="${cx}" cy="${cy}" r="6"/>`;
  const rows=banks.length,p=id==='w16'||id==='vr6'?27:n>4?30:34,L=n*p,x0=(n>4?284:290)-L/2,h=rows*31+8,y0=75-h/2;s+=`<rect class="bd" x="${x0-10}" y="${y0-4}" width="${L+20+(id==='vr6'?14:0)}" height="${h+8}" rx="5"/>`;
  banks.forEach((_,r)=>{for(let i=0;i<n;i++)s+=`<circle class="rf" cx="${x0+p/2+i*p+(rows>1?(r%2)*(id==='vr6'?14:6):0)}" cy="${y0+4+15.5+r*31}" r="${id==='w16'||id==='vr6'?10:12}"/>`});
  return wrap('0 0 400 150',label,s)};
// ---------- layouts seen from above, nose left ----------
const TOP='<path class="bd" d="M44 46Q30 80 44 114Q60 124 110 122H300Q352 124 360 108Q368 80 360 52Q352 36 300 38H110Q60 36 44 46Z"/><path class="ln" d="M142 50Q130 80 142 110M268 50Q280 80 268 110M142 50H268M142 110H268"/>';
const wh=(x,y,on)=>`<rect class="${on?'rf':'ty'}" x="${x-20}" y="${y-8}" width="40" height="16" rx="4"/>`;
const eng=(x,w=44)=>`<rect class="hu" x="${x-w/2}" y="60" width="${w}" height="40" rx="3"/>`;
const LAY={fwd:[84,1,0,''],rwd:[84,0,1,'M106 80H306'],awd:[84,1,1,'M106 80H306'],'four-by-four':[84,1,1,'M106 80H306M180 80V96H92'],'front-engine':[84,0,0,''],'mid-engine':[248,0,0,''],'rear-engine':[334,0,0,''],'prop-shaft':[84,0,1,'M106 80H306'],'drive-shafts':[84,1,0,''],'cv-joint':[84,1,0,''],'transfer-case':[84,1,1,'M106 80H306']};
export const layoutFigure=(id,label)=>{const [e,f,r,s]=LAY[id],ax=(x,on)=>on?`<path class="rd" d="M${x} 46V114"/>`:'';let x='';if(id==='cv-joint')x='<circle class="mk" cx="92" cy="54" r="12"/><circle class="mk" cx="92" cy="106" r="12"/>';if(id==='transfer-case')x='<rect class="rf" x="158" y="66" width="34" height="28" rx="3"/>';
  const hi=/engine$/.test(id);return wrap('0 0 400 160',label,TOP+(s?`<path class="rd" d="${s}"/>`:'')+ax(92,f)+ax(306,r)+(hi?eng(e).replace('hu','rf'):eng(e))+x+wh(92,38,f)+wh(92,122,f)+wh(306,38,r)+wh(306,122,r))};
const HY={'mild-hybrid':['engine','small'],'full-hybrid':['engine','mid','mid motor'],'plug-in-hybrid':['engine','big','mid motor','plug'],'range-extender':['small engine','big','motor','plug'],'fuel-cell':['cell','mid','motor']};
export const hybridFigure=(id,label)=>{const t=(x,y,s)=>`<text x="${x}" y="${y}">${s}</text>`,b=(x,y,w,h,c)=>`<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;let s=TOP;const bat={'mild-hybrid':[230,28],'full-hybrid':[214,50],'plug-in-hybrid':[176,96],'range-extender':[150,124],'fuel-cell':[226,44]}[id];
  s+=b(bat[0],58,bat[1],44,'rf');
  if(id==='range-extender')s+=b(296,62,34,36,'hu')+`<path class="dk" d="M296 80H276"/>`+b(68,64,48,32,'mt')+`<path class="rd" d="M150 80H116M92 46V114"/>`;
  else if(id==='fuel-cell')s+=b(66,60,50,40,'mt')+b(132,62,60,36,'hu')+`<path class="rd" d="M226 80H192M132 80H116M92 46V114"/>`+b(286,56,50,48,'tk2');
  else s+=b(60,58,40,44,'hu')+b(102,64,id==='mild-hybrid'?12:28,32,'mt')+`<path class="rd" d="M${bat[0]} 80H${id==='mild-hybrid'?114:130}M92 46V60M92 100V114"/>`;
  if(/plug|range/.test(id))s+='<path class="rd" d="M300 126V146H336"/><rect class="rf" x="336" y="137" width="20" height="18" rx="3"/>';
  const dr=[wh(92,38,1),wh(92,122,1),wh(306,38,0),wh(306,122,0)].join('');return wrap('0 0 400 160',label,s+dr)};
export const figureFor=(section,p)=>{const l=(p.name+': '+p.does).replace(/"/g,'');return section==='car-types'?carFigure(p.id,`Side view. ${l}`):section==='roofs'?roofFigure(p.id,`Side view. ${l}`):section==='engine-types'?engineFigure(p.id,`Cylinders from the front and from above. ${l}`):section==='driven-wheels'?layoutFigure(p.id,`Seen from above, nose to the left. ${l}`):hybridFigure(p.id,`Seen from above, nose to the left. ${l}`)};
export const figureKey={'car-types':'Side views, nose to the left. Drawn to show the outline, not to scale with each other.',roofs:'The part of the roof that moves or changes is shown in red.','engine-types':'Left: the engine from the front, with its cylinders and crankshaft. Right: the cylinders from above.','driven-wheels':'Seen from above, nose to the left. Driven wheels and shafts are red, and the engine is grey.',hybrids:'Seen from above, nose to the left. The battery and power lines are red, the engine grey and the motor blue.'};
