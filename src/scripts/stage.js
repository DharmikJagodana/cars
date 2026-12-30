// The 3D stage used by every topic: renderer, lights, see-through looks, flow dots, camera framing, labels, picking and the loop.
// What is drawn comes from a scene builder (scene-engine.js or scene-car.js), so all topics behave the same way.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const RAD=Math.PI/180,FLOW={air:'#4f9fe8',fuel:'#f0a500',vapour:'#c9a96a',exhaust:'#8a5a44',hot:'#e5322d',cold:'#1f7be0',cooldown:['#e5322d','#1f7be0'],warmup:['#1f7be0','#e5322d'],oil:'#e08a00',amp:'#ffcf1a',ampback:'#4a8de0',signal:'#ff3b7f',hv:'#ff7a1a',brake:'#ff3b30'};

export function studio(ren,scene,level=.9){const s=new THREE.Scene();s.background=new THREE.Color(0x53534e);
  const box=(c,i,w,h,p)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);s.add(m)};
  box(0xffffff,6.5,11,3,[0,9,1]);box(0xfff1df,4,3,8,[-9,3,4]);box(0xf0f4ff,4,3,8,[9,3,2]);box(0xffffff,2.6,9,3.5,[0,4,10]);box(0xffffff,2.6,9,3.5,[0,3,-10]);box(0x73716b,1,30,30,[0,-8,0]);
  const g=new THREE.PMREMGenerator(ren);scene.environment=g.fromScene(s,.03).texture;g.dispose();scene.environmentIntensity=level}

const ghost=op=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{col:{value:new THREE.Color()},op:{value:op}},
  vertexShader:`varying vec3 n,e;void main(){mat4 m=modelViewMatrix;
    #ifdef USE_INSTANCING
    m=m*instanceMatrix;
    #endif
    vec4 p=m*vec4(position,1.);n=mat3(m)*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 n,e;uniform vec3 col;uniform float op;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(e))),2.2);gl_FragColor=vec4(col,(.05+.6*f)*op);
    #include <colorspace_fragment>
    }`});

export async function makeStage({host,tags,strip,bar,state,go,nameOf,build,calm,onProgress,label}){
  const ren=new THREE.WebGLRenderer({antialias:true,alpha:true});ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;
  ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.shadowMap.autoUpdate=false;
  const scene=new THREE.Scene();studio(ren,scene);
  const S=await build({scene,ren,onProgress});const size3=S.size;                    // size3: roughly how big the scene is, in mm
  const cam=new THREE.PerspectiveCamera(S.fov||30,1,size3*.02,size3*14);
  const key=new THREE.DirectionalLight(0xfff6ea,2.2);key.position.set(-.45,1.15,.62).multiplyScalar(size3);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-size3,right:size3,top:size3,bottom:-size3,near:size3*.1,far:size3*4});key.shadow.bias=-.0008;key.shadow.normalBias=size3*.002;key.shadow.radius=5;scene.add(key);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(size3*10,size3*10),new THREE.ShadowMaterial({opacity:.24}));floor.rotation.x=-Math.PI/2;floor.position.y=S.floor;floor.receiveShadow=true;scene.add(floor);

  const canvas=ren.domElement;canvas.tabIndex=0;canvas.setAttribute('role','application');canvas.setAttribute('aria-roledescription','3D model');canvas.setAttribute('aria-label',label);host.prepend(canvas);

  const meshes=S.meshes,byPart=new Map();
  let known=0;
  const learn=()=>{for(;known<meshes.length;known++){const m=meshes[known],u=m.userData;u.ids??=[u.part];u.mat=m.material;m.castShadow=m.receiveShadow=!m.material.transparent;for(const k of u.ids)if(k)(byPart.get(k)||byPart.set(k,[]).get(k)).push(m)}};learn();
  const drawn=new Set([...byPart.keys(),...(S.alsoDrawn||[])]);

  // ---------- looks ----------
  const near=ghost(S.ghost?.[0]??.4),far=ghost(S.ghost?.[1]??.24),cover=ghost(.95),lit=new Map(),hov=new Map();
  const RED=new THREE.Color('#d8141a');
  const tint=(map,m,k)=>{if(!m.emissive)return m;if(!map.has(m)){const c=m.clone();c.emissive.set('#e01b1b');c.emissiveIntensity=k;const h={};c.color.getHSL(h);if(map===lit)c.color.lerp(RED,Math.min(1,.2+h.l+h.s*.45));map.set(m,c)}return map.get(m)};
  let dirty=true;const theme=()=>{const c=getComputedStyle(host).color;for(const g of[near,far,cover])g.uniforms.col.value.setStyle(c);dirty=true};
  const scheme=matchMedia('(prefers-color-scheme: dark)');scheme.addEventListener('change',theme);new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});theme();

  // ---------- flow dots ----------
  const dotG=new THREE.SphereGeometry(1,12,8),addFlow=f=>{const len=f.c.getLength(),n=Math.max(2,Math.round(len/f.gap)),two=Array.isArray(FLOW[f.color]);
    const m=new THREE.InstancedMesh(dotG,new THREE.MeshBasicMaterial({color:two?'#fff':FLOW[f.color],toneMapped:false}),n);m.frustumCulled=false;m.visible=false;(f.parent||scene).add(m);
    const pts=f.c.getSpacedPoints(Math.max(60,Math.round(len/12)));const a=two&&new THREE.Color(FLOW[f.color][0]),b=two&&new THREE.Color(FLOW[f.color][1]);if(two)for(let i=0;i<n;i++)m.setColorAt(i,a);dots.push({...f,m,n,len,pts,a,b})},dots=[];S.flows.forEach(addFlow);S.addFlow=addFlow;
  const O=new THREE.Object3D(),C=new THREE.Color();
  function runDots(t){const near=Math.min(1,cam.position.distanceTo(ctl.target)/size3*.75);for(const d of dots){if(!d.m.visible)continue;const off=(t*d.speed/d.len)%(1/d.n);
      for(let i=0;i<d.n;i++){let u=i/d.n+off;const x=u*(d.pts.length-1),j=Math.min(d.pts.length-2,Math.floor(x));O.position.lerpVectors(d.pts[j],d.pts[j+1],x-j);O.scale.setScalar(d.r*(d.stand?1:near)*Math.min(1,u*12,(1-u)*12)+.01);O.updateMatrix();d.m.setMatrixAt(i,O.matrix);if(d.a)d.m.setColorAt(i,C.copy(d.a).lerp(d.b,u))}
      d.m.instanceMatrix.needsUpdate=true;if(d.a)d.m.instanceColor.needsUpdate=true}}

  // ---------- which parts are solid ----------
  let hover=null;
  const pick=()=>state.part&&drawn.has(state.part)?state.part:null,has=(m,id)=>m.userData.ids.includes(id);
  function paint(){const p=pick();S.enter?.(state,p);learn();
    for(const m of meshes){const look=S.look(m,state,p);m.visible=look!=='hide';m.userData.look=look;const mat=m.userData.mat;
      m.material=look==='near'?near:look==='cover'?cover:look==='far'?far:p&&has(m,p)&&!S.plainPick?.(state)?tint(lit,mat,.08):hover&&has(m,hover)?tint(hov,mat,.35):mat;
      m.renderOrder=look==='solid'||look==='room'?(mat.transparent?3:0):2;m.castShadow=look==='solid'&&!mat.transparent}
    for(const d of dots)d.m.visible=S.flowOn(d,state,p);ren.shadowMap.needsUpdate=true;dirty=true}

  // ---------- camera ----------
  const ctl=new OrbitControls(cam,canvas);ctl.enableDamping=!calm;ctl.dampingFactor=.09;ctl.minDistance=size3*.08;ctl.maxDistance=size3*5;ctl.addEventListener('change',()=>dirty=true);
  ctl.enableZoom=false;                                                               // the wheel scrolls the page; buttons, pinch and keys zoom
  const v=new THREE.Vector3(),tb=new THREE.Box3(),from={p:new THREE.Vector3(),t:new THREE.Vector3()},to={p:new THREE.Vector3(),t:new THREE.Vector3()};let fly=1;ctl.addEventListener('start',()=>fly=1);
  const corners=(b,out)=>{for(let i=0;i<8;i++)out.push(new THREE.Vector3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z))};
  function points(){const out=[],p=pick(),fixed=S.bounds?.(state,p);scene.updateMatrixWorld();if(fixed){tb.min.set(...fixed[0]);tb.max.set(...fixed[1]);corners(tb,out);return out}
    for(const m of p?(byPart.get(p)||[]).filter(m=>m.visible):meshes.filter(m=>m.visible&&/solid|cover/.test(m.userData.look)&&!m.userData.noFrame)){tb.setFromObject(m);if(!tb.isEmpty())corners(tb,out)}
    if(p&&out.length){const B=new THREE.Box3().setFromPoints(out),c=B.getCenter(new THREE.Vector3()),z=B.getSize(new THREE.Vector3()),g=Math.max(1.5,size3*(S.pickSize||.4)/Math.max(z.x,z.y,z.z,1));B.setFromCenterAndSize(c,z.multiplyScalar(g).addScalar(size3*.05));out.length=0;corners(B,out)}
    return out}
  const below=()=>bar&&!bar.hidden?bar.offsetHeight:0,above=()=>strip&&!strip.hidden?56:0;
  function frame(now){const P=points();if(!P.length)return;const [az,el]=S.angle(state,pick()),a=az*RAD,e=el*RAD,dir=new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));
    const r=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),dir).normalize(),u=new THREE.Vector3().crossVectors(dir,r),c=new THREE.Box3().setFromPoints(P).getCenter(new THREE.Vector3());
    const W=host.clientWidth,H=host.clientHeight,t=Math.tan(cam.fov/2*RAD),ty=t*(H-below()-above())/H*.9,tx=t*W/H*.9;let dist=size3*4;
    for(let k=0;k<12;k++){let x0=9,x1=-9,y0=9,y1=-9;for(const p of P){v.copy(p).sub(c);const z=Math.max(size3*.05,dist-v.dot(dir)),x=v.dot(r)/z,y=v.dot(u)/z;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
      c.addScaledVector(r,(x0+x1)/2*dist).addScaledVector(u,(y0+y1)/2*dist);dist*=Math.max((x1-x0)/2/tx,(y1-y0)/2/ty)**.8}
    from.p.copy(cam.position);from.t.copy(ctl.target);to.t.copy(c);to.p.copy(c).addScaledVector(dir,dist);fly=now||calm?1:0;if(fly===1){cam.position.copy(to.p);ctl.target.copy(to.t)}ctl.update();dirty=true;spot()}
  const zoom=k=>{fly=1;cam.position.sub(ctl.target).multiplyScalar(k).clampLength(ctl.minDistance,ctl.maxDistance).add(ctl.target);ctl.update();dirty=true};

  // ---------- labels ----------
  const ray=new THREE.Raycaster(),pt=new THREE.Vector2();
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('aria-hidden','true');tags.append(svg);let labels=[];
  const anchorOf=id=>{const m=byPart.get(id).find(m=>m.visible&&m.userData.look!=='far')||byPart.get(id)[0];if(S.anchors[id])return()=>v.copy(S.anchors[id]);
    if(!m.geometry.attributes.position)return()=>v.set(0,-1e6,0);m.geometry.computeBoundingBox();const c=m.geometry.boundingBox.getCenter(new THREE.Vector3()),p=m.geometry.attributes.position;
    // a part can be hollow or in several pieces, so point at the bit of it nearest the middle
    if(p.count>200||m.userData.many>1){let best=1e15,k=0;const step=Math.max(1,Math.floor(p.count/1500));for(let i=0;i<p.count;i+=step){v.fromBufferAttribute(p,i);const d=v.distanceToSquared(c);if(d<best){best=d;k=i}}c.fromBufferAttribute(p,k)}
    return()=>v.copy(c).applyMatrix4(m.matrixWorld)};
  function makeLabels(){for(const l of labels){l.b.remove();l.l.remove();l.c.remove()}
    const ids=(S.standOf?.(state)||S.quiet?.(state)?[]:pick()?[pick()]:S.labels(state)).filter(id=>byPart.has(id)&&byPart.get(id).some(m=>m.visible));
    labels=ids.map(id=>{const b=document.createElement('button');b.type='button';b.textContent=nameOf(id);if(state.part)b.className='on';b.onclick=()=>go(id);tags.append(b);const l=document.createElementNS(NS,'line'),c=document.createElementNS(NS,'circle');c.setAttribute('r',4);svg.append(l,c);return{id,b,l,c,at:anchorOf(id),w:b.offsetWidth,h:b.offsetHeight}});
    for(const n of S.notes?.(state)||[]){const b=document.createElement('span');b.textContent=n.text;tags.append(b);const l=document.createElementNS(NS,'line'),c=document.createElementNS(NS,'circle');c.setAttribute('r',4);svg.append(l,c);labels.push({b,l,c,at:()=>n.at(v),w:b.offsetWidth,h:b.offsetHeight})}}
  // Put each label's dot on a spot of its part that can really be seen from here. The scene is drawn once, very small,
  // with a number per mesh instead of a colour; a part that is fully hidden behind another gets no label.
  const mark=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{n:{value:new THREE.Vector2()}},vertexShader:`void main(){vec4 p=vec4(position,1.);
    #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    #endif
    gl_Position=projectionMatrix*modelViewMatrix*p;}`,fragmentShader:'uniform vec2 n;void main(){gl_FragColor=vec4(n,0.,1.);}'}),SW=280;let tiny=null;
  function numbers(list){const h=tiny.height,out=new Uint8Array(SW*h*4),was=new Map(),stage=scene.children.map(o=>[o,o.visible]),keep=new Set(list);
    for(const [o]of stage)if(o===floor)o.visible=false;for(const d of dots){was.set(d.m,[d.m.material,d.m.visible]);d.m.visible=false}
    meshes.forEach((m,i)=>{was.set(m,[m.material,m.visible,m.onBeforeRender]);if(!keep.has(m)){m.visible=false;return}m.material=mark;m.onBeforeRender=()=>{mark.uniforms.n.value.set((i+1)%256/255,Math.floor((i+1)/256)/255);mark.uniformsNeedUpdate=true}});
    const c=new THREE.Color(),a=ren.getClearAlpha();ren.getClearColor(c);ren.setClearColor(0,0);ren.setRenderTarget(tiny);ren.clear();ren.render(scene,cam);ren.readRenderTargetPixels(tiny,0,0,SW,h,out);ren.setRenderTarget(null);ren.setClearColor(c,a);
    for(const [m,w]of was){m.material=w[0];m.visible=w[1];if(w[2])m.onBeforeRender=w[2]}for(const [o,w]of stage)o.visible=w;
    const id=new Int32Array(SW*h);for(let i=0;i<id.length;i++)id[i]=out[i*4]+out[i*4+1]*256-1;return id}
  function middle(ok,h){let n=0,sx=0,sy=0;const d=new Uint16Array(SW*h);for(let y=1;y<h-1;y++)for(let x=1;x<SW-1;x++){const i=y*SW+x;if(ok[i]){n++;sx+=x;sy+=y;d[i]=1+Math.min(d[i-1],d[i-SW])}}
    if(n<5)return null;for(let y=h-2;y>0;y--)for(let x=SW-2;x>0;x--){const i=y*SW+x;if(d[i])d[i]=Math.min(d[i],1+d[i+1],1+d[i+SW])}
    sx/=n;sy/=n;let deep=0;for(const q of d)if(q>deep)deep=q;deep=Math.min(deep,4);let best=1e9,at=null;for(let y=1;y<h-1;y++)for(let x=1;x<SW-1;x++)if(d[y*SW+x]>=deep){const e=(x-sx)**2+(y-sy)**2;if(e<best){best=e;at=[x,y]}}return at}
  function spot(){const L=labels.filter(l=>l.id&&!S.placed?.includes(l.id));if(!L.length||!host.clientWidth||!host.clientHeight)return;const h=Math.max(40,Math.round(SW*host.clientHeight/host.clientWidth));if(!tiny||tiny.height!==h){tiny?.dispose();tiny=new THREE.WebGLRenderTarget(SW,h)}
    const P=cam.position.clone(),Q=cam.quaternion.clone();ren.shadowMap.needsUpdate=false;cam.position.copy(to.p);cam.lookAt(to.t);cam.updateMatrixWorld();S.eye?.(v.copy(to.p).sub(to.t).normalize());S.settled=true;S.pose(time,state,pick());scene.updateMatrixWorld();
    const solid=meshes.filter(m=>m.visible&&/solid|room/.test(m.userData.look)&&!m.material.transparent),front=numbers(solid);
    for(const l of L){const all=byPart.get(l.id).filter(m=>m.visible&&/solid|cover|near/.test(m.userData.look)),own=all.filter(m=>m.userData.ids[0]===l.id);let at=null,set;
      for(const [ms,over]of[[own,0],[all,0],[own,1],[all,1]]){set=new Set(ms.filter(m=>!!over!==solid.includes(m)));if(!set.size)continue;const id=over?numbers([...set]):front;const ok=i=>id[i]>=0&&set.has(meshes[id[i]]);
        at=middle(Uint8Array.from(id,(q,i)=>ok(i)&&(!over||front[i]<0)?1:0),h)||(over&&middle(Uint8Array.from(id,(q,i)=>ok(i)?1:0),h));if(at)break}
      l.gone=!at&&L.length>1;if(!at)continue;ray.setFromCamera(pt.set((at[0]+.5)/SW*2-1,(at[1]+.5)/h*2-1),cam);const hit=ray.intersectObjects([...set],false)[0];if(!hit)continue;
      // follow the part when it slides, but do not go round with it when it spins
      const m=hit.object,o=new THREE.Vector3().setFromMatrixPosition(m.matrixWorld),q=hit.point.clone().sub(o);l.at=()=>v.setFromMatrixPosition(m.matrixWorld).add(q)}
    cam.position.copy(P);cam.quaternion.copy(Q);cam.updateMatrixWorld();S.settled=false;S.pose(time,state,pick());ren.shadowMap.needsUpdate=true;dirty=true}
  const SA=(e,o)=>{for(const k in o)e.setAttribute(k,o[k].toFixed(1))};
  function placeLabels(){const W=host.clientWidth,H=host.clientHeight-below(),topY=above()+8;
    const L=labels.map(l=>{const p=l.at().project(cam);return{l,x:(p.x+1)*W/2,y:(1-p.y)*host.clientHeight/2,on:!l.gone&&p.z<1&&Math.abs(p.x)<1.02&&Math.abs(p.y)<1.02}});
    for(const q of L)q.l.b.style.visibility=q.l.l.style.visibility=q.l.c.style.visibility=q.on?'visible':'hidden';
    const mid=L.length>1?L.reduce((s,q)=>s+q.x,0)/L.length:0;
    for(const side of[-1,1]){const col=L.filter(q=>q.on&&(q.x<mid?-1:1)===side).sort((a,b)=>a.y-b.y);let y=topY;
      for(const q of col){q.ly=Math.max(y,q.y-46);y=q.ly+q.l.h+6}
      let lim=H-6;for(const q of col.slice().reverse()){q.ly=Math.min(q.ly,lim-q.l.h);lim=q.ly-6}
      for(const q of col){const lx=Math.min(W-q.l.w-6,Math.max(6,side<0?q.x-q.l.w-34:q.x+34));q.l.b.style.transform=`translate(${lx.toFixed(1)}px,${q.ly.toFixed(1)}px)`;
        SA(q.l.l,{x1:q.x,y1:q.y,x2:q.x<lx?lx:q.x>lx+q.l.w?lx+q.l.w:q.x,y2:q.ly+q.l.h/2});SA(q.l.c,{cx:q.x,cy:q.y})}}}

  // ---------- picking ----------
  function pickAt(e,ghosts){const r=canvas.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pt,cam);
    const hit=ms=>{const m=ray.intersectObjects(ms,false)[0]?.object;return m&&S.idOf?S.idOf(m,state):m?.userData.ids[0]};
    return hit(meshes.filter(m=>m.visible&&m.userData.look==='solid'&&m.userData.ids[0]))||(ghosts&&hit(meshes.filter(m=>m.visible&&/near|cover/.test(m.userData.look)&&m.userData.ids[0])))||null}
  let down=null;canvas.addEventListener('pointerdown',e=>down={x:e.clientX,y:e.clientY,t:performance.now()});
  canvas.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<7&&performance.now()-down.t<600){const id=pickAt(e,true);if(id&&nameOf(id))go(id)}down=null});
  let wantHover=null;if(matchMedia('(hover: hover)').matches){canvas.addEventListener('pointermove',e=>{if(!e.buttons)wantHover=e});canvas.addEventListener('pointerleave',()=>{wantHover=null;setHover(null)})}
  function setHover(id){if(id===hover)return;const old=hover;hover=id;canvas.style.cursor=id?'pointer':'';for(const k of[old,id])for(const m of byPart.get(k)||[])if(m.userData.look==='solid'&&pick()!==k)m.material=k===hover?tint(hov,m.userData.mat,.35):m.userData.mat;dirty=true}
  canvas.addEventListener('keydown',e=>{const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[e.key],z={'+':.88,'=':.88,'-':1.14}[e.key];if(!d&&!z)return;e.preventDefault();if(z)return zoom(z);fly=1;const s=new THREE.Spherical().setFromVector3(v.copy(cam.position).sub(ctl.target));s.theta+=d[0];s.phi=Math.min(3,Math.max(.1,s.phi+d[1]));cam.position.setFromSpherical(s).add(ctl.target);ctl.update();dirty=true});
  // one finger scrolls the page up and down and turns the model sideways; two fingers turn and zoom it
  canvas.style.touchAction='pan-y';canvas.addEventListener('touchstart',e=>{ctl.enableZoom=e.touches.length>1},{passive:true});canvas.addEventListener('touchend',()=>ctl.enableZoom=false);

  // ---------- run ----------
  let time=0,last=0,live=true,awake=true;
  function size(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;ren.setPixelRatio(Math.min(devicePixelRatio||1,w<600?1.75:2));ren.setSize(w,h);cam.aspect=w/h;cam.setViewOffset(w,h,0,(below()-above())/2,w,h);cam.updateProjectionMatrix();dirty=true}
  function step(dt){if(state.play&&S.moves(state)){time+=dt;S.tick?.(dt,state);dirty=true}
    if(fly<1){fly=Math.min(1,fly+dt/.8);const k=fly*fly*(3-2*fly);cam.position.lerpVectors(from.p,to.p,k);ctl.target.lerpVectors(from.t,to.t,k);dirty=true}
    ctl.update();if(wantHover&&fly===1){setHover(pickAt(wantHover,false));wantHover=null}
    if(!dirty)return;dirty=false;S.eye?.(v.copy(cam.position).sub(ctl.target).normalize());if(S.pose(time,state,pick()))ren.shadowMap.needsUpdate=true;runDots(S.flowTime?S.flowTime():time);ren.render(scene,cam);placeLabels()}
  let first=true,w0=0;
  const api={drawn,S,ren,cam,frame:()=>frame(false),zoom,step,seek(t){time=t;S.seek?.(t);dirty=true},poke(){dirty=true},stop(){live=false},
    dispose(){live=false;ro.disconnect();scheme.removeEventListener('change',theme);ren.dispose();ren.forceContextLoss();canvas.remove();tags.replaceChildren()},
    show(now){const w=S.wait?.(state);if(w){const id=state.part;state.onWait?.(true);w.then(()=>{state.onWait?.(false);if(state.part===id){state.onReady?.();api.show(now)}},e=>{console.error(e);state.onWait?.(false)});return}paint();size();S.pose(time,state,pick());makeLabels();frame(first||now);first=false}};
  const ro=new ResizeObserver(()=>{size();if(Math.abs(host.clientWidth-w0)>40){w0=host.clientWidth;frame(true)}});ro.observe(host);
  new IntersectionObserver(e=>{awake=e[0].isIntersecting;dirty=true}).observe(host);
  document.fonts?.ready.then(()=>{makeLabels();spot()});
  const loop=t=>{if(!live)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(awake)step(dt)};requestAnimationFrame(loop);
  return api}
