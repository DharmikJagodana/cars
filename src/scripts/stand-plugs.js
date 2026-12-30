// The charging plugs of each region, as you see them when you hold one: AC pins, DC pins, signal pins. Sizes are close to the standards, in mm.
import * as THREE from 'three';
const TYPES={
 'Type 2':{at:[-150,64],w:70,h:62,r:30,flat:14,pins:[[-9.5,16,4,'s'],[9.5,16,4,'s'],[-19,3,7,'a'],[0,1,7,'g'],[19,3,7,'a'],[-10,-14,7,'a'],[10,-14,7,'a']]},
 CCS2:{at:[0,64],w:70,h:62,r:30,flat:14,pins:[[-9.5,16,4,'s'],[9.5,16,4,'s'],[0,1,7,'g']],dc:1},
 CCS1:{at:[150,64],w:50,h:50,r:24.9,pins:[[-7,10,5.5,'a'],[7,10,5.5,'a'],[-11,-3.5,3,'s'],[11,-3.5,3,'s'],[0,-11,5,'g']],dc:1},
 'NACS (J3400)':{at:[-150,-64],w:58,h:48,r:17,pins:[[-11,7,9,'d'],[11,7,9,'d'],[-9,-12,4,'s'],[9,-12,4,'s'],[0,-9,6,'g']]},
 CHAdeMO:{at:[0,-64],w:72,h:72,r:35.9,pins:[[-19,0,9.5,'d'],[19,0,9.5,'d'],[0,19,8.5,'t'],[0,-19,8.5,'t']]},
 'GB/T (DC)':{at:[150,-64],w:76,h:68,r:33,flat:12,pins:[[-14,3,9,'d'],[14,3,9,'d'],[-9,20,3.5,'s'],[9,20,3.5,'s'],[-24,-13,4,'s'],[24,-13,4,'s'],[0,-17,7,'g'],[-10,-25,3,'s'],[10,-25,3,'s']]}};
const RING={s:'white',a:'blue',g:'green',d:'red',t:'white'};
export default{'charge-plugs':k=>{const {put,cut,round,group,cyl,pipe,shape,loft}=k,notes={};
  for(const [name,t]of Object.entries(TYPES)){const [x,y]=t.at,g=group([x,y+110,0]),w=t.w,h=t.h;
    // outline of the face: round, with a flat top on Type 2 and GB/T
    const face=(m)=>{if(!t.flat)return round(w-m*2,h-m*2,Math.max(2,t.r-m));const s=new THREE.Shape(),R=w/2-m,a=Math.asin((h/2-t.flat*.35-m*.5)/(w/2)),y0=R*Math.sin(a);s.absarc(0,0,R,Math.PI-a,a+Math.PI*2);s.lineTo(R*Math.cos(a),y0);s.closePath();return s};
    put('x',cut(face(-4),46,[],4),'black',[0,0,-34],null,g);const rim=face(0);rim.holes.push(new THREE.Path(face(4).getPoints(40)));put('x',cut(rim,22,[],1.5),'dark',[0,0,0],null,g);put('x',cut(face(4),6,[],0),'dark',[0,0,-9],null,g);
    if(t.dc){const s=round(72,30,14);put('x',cut(round(80,38,18),46,[],4),'black',[0,-46,-34],null,g);s.holes.push(new THREE.Path(round(64,22,10).getPoints(20)));put('x',cut(s,22,[],1.5),'dark',[0,-46,0],null,g);put('x',cut(round(64,22,10),6),'dark',[0,-46,-9],null,g);for(const q of[-16,16])pin(q,-46,9,'d')}
    function pin(px,py,r,c){put('x',pipe(r*.6,r,20,'z',28),'black',[px,py,0],null,g);put('x',pipe(r*.72,r*1.02,1.6,'z',28),RING[c],[px,py,10.4],null,g);put('x',cyl(r*.55,16,'z',24),c==='s'||c==='t'?'steel':'brass',[px,py,-1],null,g)}
    for(const [px,py,r,c]of t.pins)pin(px,py,r,c);
    put('x',loft([[0,0,-52,w*.8,h*.72],[0,-4,-92,w*.62,h*.6],[0,-26,-132,40,40],[0,-60,-158,30,30],[0,-92,-168,26,26]],{ref:[1,0,.2],e:3}),'black',null,null,g);notes[name]=[x,y+110+h/2+3,4]}
  return{notes,angle:[14,8]}}};
