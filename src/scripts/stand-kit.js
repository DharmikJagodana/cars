// More shapes for the models that stand on their own: turned and cut shapes, bolts, bearings, wheels.
import * as THREE from 'three';
export function extend(kit){const {put,cyl,ring,group,V,PI,mats}=kit;
  const face=(g,axis)=>{if(axis==='x')g.rotateZ(-PI/2);if(axis==='z')g.rotateX(PI/2);return g};
  // a turned part: points are [radius, position along the axis]
  const lathe=(pts,axis='y',n=64,a0=0,a1=PI*2)=>face(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n,a0,a1),axis);
  const shape=(pts,holes=[])=>{const s=Array.isArray(pts)?new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))):pts;for(const [x,y,r]of holes){const h=new THREE.Path();h.absarc(x,y,r,0,PI*2,true);s.holes.push(h)}return s};
  // a cut plate: the outline lies in x and y, the thickness runs along z and is centred
  const cut=(pts,depth,holes,bevel=0)=>new THREE.ExtrudeGeometry(shape(pts,holes),{depth:depth-bevel*2,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:3,curveSegments:28}).translate(0,0,-depth/2+bevel);
  const round=(w,h,r)=>{const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s};
  const disc=(r,hole=0)=>{const s=new THREE.Shape();s.absarc(0,0,r,0,PI*2);if(hole){const h=new THREE.Path();h.absarc(0,0,hole,0,PI*2,true);s.holes.push(h)}return s};
  const pipe=(r,R,l,axis='y',n=48,a0=0,a1=PI*2)=>lathe([[r,-l/2],[R,-l/2],[R,l/2],[r,l/2],[r,-l/2]],axis,n,a0,a1);
  const bolt=(p,r=8,axis='y',mat='steel',parent)=>{put('x',cyl(r,r*1.1,axis,6),mat,p,null,parent);return put('x',cyl(r*1.35,r*.3,axis,24),mat,p.map((v,i)=>v-(axis==='xyz'[i]?r*.6:0)),null,parent)};
  const bolts=(n,R,p,r=8,axis='z',mat='steel',parent,a0=0)=>{for(let i=0;i<n;i++){const a=a0+i/n*PI*2,c=R*Math.cos(a),s=R*Math.sin(a);bolt(axis==='z'?[p[0]+c,p[1]+s,p[2]]:axis==='x'?[p[0],p[1]+c,p[2]+s]:[p[0]+c,p[1],p[2]+s],r,axis,mat,parent)}};
  const bearing=(R,r,w,p,axis='z',parent)=>{const g=group(p,parent);put('x',pipe(R-(R-r)*.22,R,w,axis),'steel',null,null,g);put('x',pipe(r,r+(R-r)*.22,w,axis),'steel',null,null,g);const m=(R+r)/2,b=(R-r)*.27;for(let i=0;i<10;i++){const a=i/10*PI*2,c=m*Math.cos(a),s=m*Math.sin(a);put('x',new THREE.SphereGeometry(b,16,12),'alu',axis==='z'?[c,s,0]:axis==='x'?[0,c,s]:[c,0,s],null,g)}return g};
  // see-through casing: drawn like glass so the inside can be seen
  const see=(m,look='near')=>{m.userData.see=look;return m};
  const mat=(color,metalness=.1,roughness=.45,o={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,side:THREE.DoubleSide,...o});
  const glow=(color,opacity=1)=>new THREE.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity>=1,side:THREE.DoubleSide,toneMapped:false});
  const ball=(r,n=28)=>new THREE.SphereGeometry(r,n,Math.round(n*.7));
  mats.rim=mat(0xc9cdd2,.85,.3);mats.tyre=mat(0x232426,0,.88);mats.cast=mat(0xa4a9ae,.7,.55);mats.gold=mat(0xd9b04a,.9,.35);mats.ink=mat(0x111214,.1,.4);
  // a road wheel with its axle along x; o.rim picks the style, o.tread the tyre
  function wheel(R,W,parent,o={}){const g=group([0,0,0],parent),r=o.r||R*.68,h=W/2,b=(R-r)*.16;
    put('x',lathe([[r,-h*.86],[r+b,-h*.94],[r+(R-r)*.45,-h],[R-b*1.2,-h*.93],[R,-h*.74],[R,h*.74],[R-b*1.2,h*.93],[r+(R-r)*.45,h],[r+b,h*.94],[r,h*.86]],'x',72),'tyre',null,null,g);
    if(o.plain!==true)for(const q of[-.36,0,.36])put('x',ring(R*1.0008,W*.018,'x',72),'ink',[q*W,0,0],null,g);
    put('x',lathe([[r*.99,-h*.9],[r*.93,-h*.86],[r*.9,-h*.3],[r*.86,h*.3],[r*.93,h*.86],[r*.99,h*.9]],'x',72),o.mat||'rim',null,null,g);
    const s=o.side??1,x=s*h*.62;(o.face||spokes)(g,r*.93,x,s,o);return g}
  function spokes(g,r,x,s,o){const n=o.n||5;for(let i=0;i<n;i++){const a=i/n*PI*2,q=group([0,0,0],g);q.rotation.x=a;const w=r*(1.5/n),geo=cut([[-w*.75,r*.12],[w*.75,r*.12],[w*.5,r*.6],[w*.85,r*.99],[-w*.85,r*.99],[-w*.5,r*.6]],r*.1,[],r*.02);geo.rotateY(PI/2);put('x',geo,o.mat||'rim',[x,0,0],null,q)}
    put('x',cyl(r*.24,r*.16,'x',32),o.mat||'rim',[x,0,0],null,g);put('x',cyl(r*.11,r*.2,'x',24),'dark',[x+s*r*.02,0,0],null,g);for(let i=0;i<5;i++){const a=(i+.5)/5*PI*2;put('x',cyl(r*.03,r*.19,'x',6),'steel',[x,r*.175*Math.cos(a),r*.175*Math.sin(a)],null,g)}}
  return Object.assign(kit,{lathe,shape,cut,round,disc,pipe,bolt,bolts,bearing,see,mat,glow,ball,wheel})}
