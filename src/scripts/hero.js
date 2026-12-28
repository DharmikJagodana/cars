// The see-through car on the home page. A cutting plane slides along it: painted ahead of the plane, glass-clear behind it.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {build} from './engine.js';
import {buildSystems,mergeStill} from './systems.js';
import {loadCar,GHOST} from './car-model.js';
import {studio} from './stage.js';

const ghostMaterial=(color,op,plane)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,clipping:!!plane,clippingPlanes:plane?[plane]:null,uniforms:{col:{value:new THREE.Color(color)},op:{value:op},cut:{value:1e6}},
  vertexShader:`#include <clipping_planes_pars_vertex>
  varying vec3 n,e;varying float z;void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);z=(modelMatrix*vec4(position,1.)).z;n=normalMatrix*normal;e=-mvPosition.xyz;
  #include <clipping_planes_vertex>
  gl_Position=projectionMatrix*mvPosition;}`,
  fragmentShader:`#include <clipping_planes_pars_fragment>
  varying vec3 n,e;varying float z;uniform vec3 col;uniform float op,cut;void main(){
  #include <clipping_planes_fragment>
  float f=pow(1.-abs(dot(normalize(n),normalize(e))),2.4);float edge=1.-smoothstep(0.,16.,cut-z);gl_FragColor=vec4(col,min(1.,(.035+.5*f)*op+edge));
  #include <colorspace_fragment>
  }`});

// the V12 from the engine page, without the parts that would not fit behind the seats
function carEngine(){const holder=new THREE.Group(),E=build(holder);buildSystems(E);const b=new THREE.Box3();mergeStill(E);
  const keep=[];for(const m of E.meshes){const u=m.userData;let ok=u.g!=='sec';if(u.g==='sys'){ok=/^(intake-manifold|throttle-body|accessory-belt|alternator|water-pump|belt-tensioner|oil-filter|starter-motor|starter-solenoid|thermostat|pcv-valve|fuel-rail|downpipe|flex-joint)$/.test(u.part)}
    if(/^(water-jacket|cylinder-liner|engine-oil|oil-galleries)$/.test(u.part)||(/^(pistons|piston-rings|wrist-pin|connecting-rods|rod-bearings|main-bearings|crankshaft|intake-valves|exhaust-valves|tappets|valve-springs|timing-chain|timing-sprockets|timing-tensioner|flywheel|camshafts|spark-plugs)$/.test(u.part)))ok=false;
    m.visible=ok;if(ok)keep.push(m)}
  return{holder,E,meshes:keep}}

export async function makeHero({stage,go,calm,onProgress}){
  const ren=new THREE.WebGLRenderer({antialias:true,alpha:true});ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.08;ren.localClippingEnabled=true;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.shadowMap.autoUpdate=false;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,200,40000);studio(ren,scene);scene.environmentIntensity=.95;
  const key=new THREE.DirectionalLight(0xffffff,2);key.position.set(1800,5200,1500);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-3200,right:3200,top:3200,bottom:-3200,near:500,far:9000});key.shadow.bias=-.0006;key.shadow.normalBias=6;key.shadow.radius=5;scene.add(key);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(40000,40000),new THREE.ShadowMaterial({opacity:.3}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const {car,list,mats}=await loadCar(onProgress);scene.add(car);
  const ahead=new THREE.Plane(new THREE.Vector3(0,0,1),0),behind=new THREE.Plane(new THREE.Vector3(0,0,-1),0);
  const clipped={};for(const k in mats){clipped[k]=mats[k].clone();clipped[k].clippingPlanes=[ahead]}
  const ghost=ghostMaterial('#ffffff',1,behind);
  for(const {area,mat,m} of list){const g=GHOST.test(area+'__'+mat);m.material=g?clipped[mat]:mats[mat];m.castShadow=mat!=='glass';m.receiveShadow=true;if(mat==='glass')m.renderOrder=3;
    if(g&&!(area==='cabin'&&mat!=='trim')){const h=new THREE.Mesh(m.geometry,ghost);h.renderOrder=4;m.add(h)}}
  const {holder,E,meshes}=carEngine();holder.position.set(0,330,-1010);scene.add(holder);for(const m of meshes)m.castShadow=false;

  const canvas=ren.domElement;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','A 3D car, painted at the front and see-through at the back, with its engine running. Drag to turn it.');stage.prepend(canvas);
  const ctl=new OrbitControls(cam,canvas);ctl.enableZoom=ctl.enablePan=false;ctl.enableDamping=!calm;ctl.minPolarAngle=.7;ctl.maxPolarAngle=1.52;ctl.rotateSpeed=.6;canvas.style.touchAction='pan-y';
  const EDGE=[-1,1].flatMap(s=>[[s*1000,150,2350],[s*900,650,2100],[s*1100,0,1484],[s*1100,0,-1316],[s*1000,250,-1850],[s*950,900,-1800],[s*600,1150,-300],[s*600,1130,300]]);
  const tag=stage.querySelector('.tag'),line=stage.querySelector('line'),dot=stage.querySelector('circle'),v=new THREE.Vector3();
  let cut=calm?.5:0,goal=.5,th=0,last=0,live=true,seen=true,dirty=true,running=!calm;ctl.addEventListener('change',()=>dirty=true);
  const place=()=>{const z=-2000+cut*4500;ahead.constant=-z;behind.constant=z;ghost.uniforms.cut.value=z};
  function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;ren.setPixelRatio(Math.min(devicePixelRatio||1,w<600?1.75:2));ren.setSize(w,h);cam.aspect=w/h;
    // side view on wide screens, more from behind on narrow ones; the car fills the space the title leaves free
    const wide=Math.min(1,Math.max(0,(w/h-.6)/1)),az=(143-29*wide)*Math.PI/180,el=(19-3*wide)*Math.PI/180,dir=new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
    const box=w>700?[w*(w>1000?.31:.12),h*.3,w*.975,h-78]:[8,h*.36,w-8,h-130],t=Math.tan(cam.fov/2*Math.PI/180);let dist=12000,X0,X1,Y0,Y1;ctl.target.set(0,520,200);cam.clearViewOffset();
    for(let k=0;k<8;k++){cam.position.copy(ctl.target).addScaledVector(dir,dist);cam.lookAt(ctl.target);cam.updateMatrixWorld();cam.updateProjectionMatrix();X0=Y0=1e9;X1=Y1=-1e9;for(const q of EDGE){v.set(...q).project(cam);const x=(v.x+1)*w/2,y=(1-v.y)*h/2;X0=Math.min(X0,x);X1=Math.max(X1,x);Y0=Math.min(Y0,y);Y1=Math.max(Y1,y)}
      dist*=Math.max((X1-X0)/(box[2]-box[0]),(Y1-Y0)/(box[3]-box[1]))}
    cam.setViewOffset(w,h,(X0+X1)/2-(box[0]+box[2])/2,(Y0+Y1)/2-(box[1]+box[3])/2,w,h);cam.updateProjectionMatrix();ctl.update();dirty=true}
  const at=new THREE.Vector3(120,760,-1010);
  function label(){v.copy(at).project(cam);const W=stage.clientWidth,H=stage.clientHeight,x=(v.x+1)*W/2,y=(1-v.y)*H/2,tw=tag.offsetWidth,lx=Math.max(16,Math.min(W-tw-16,x-tw/2+(W>700?90:30))),ly=y-(W>700?150:150);
    tag.style.transform=`translate(${lx}px,${ly}px)`;const s=(e,o)=>{for(const k in o)e.setAttribute(k,o[k].toFixed(1))};s(line,{x1:x,y1:y,x2:Math.max(lx+12,Math.min(lx+tw-12,x)),y2:ly+tag.offsetHeight});s(dot,{cx:x,cy:y});const on=cut>.24;for(const e of[tag,line,dot])e.style.opacity=on?1:0;tag.style.pointerEvents=on?'':'none'}
  function step(dt){if(Math.abs(goal-cut)>.0005){cut+=(goal-cut)*Math.min(1,dt*(dt>1?1:3.2));dirty=true}if(running){th+=30*6*dt;dirty=true}ctl.update();if(!dirty)return;dirty=false;place();
    if(!step.n){ren.shadowMap.needsUpdate=true;step.n=1}
    E.pose(th,{power:0,section:0});for(const m of E.meshes)if(m.userData.g==='sec')m.visible=false;ren.render(scene,cam);label()}
  const ray=new THREE.Raycaster();let down=null;canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);canvas.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>7)return;const r=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);if(cut>.24&&ray.intersectObjects(meshes,false).length)go('engine')});
  new ResizeObserver(size).observe(stage);new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(stage);
  size();const loop=t=>{if(!live)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(seen&&stage.offsetParent)step(dt)};
  requestAnimationFrame(loop);
  return{set(x){goal=x;if(calm)cut=x;dirty=true},step,stop(){live=false},ren,run(on){running=on;dirty=true}}}
