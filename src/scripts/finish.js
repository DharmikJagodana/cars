// One set of finishes for every whole car: lacquered paint, tinted glass, lamps behind clear covers.
// The cars are our own (see tools/car); a piece is recognised by the name of its material, and the plain colours are in the file itself.
import * as THREE from 'three';
const RULES=[
  [/^glass$/,{color:0x11181b,metalness:0,roughness:.04,opacity:.5}],
  [/^paint2?$/,{metalness:.12,roughness:.42,clearcoat:1,deep:true}],
  [/^(gloss|lamp_|lens_red|bowl)/,{clearcoat:1}],
  [/^(chrome|tire_chrome|mirror)$/,{metalness:.95,roughness:.16}]];
const done=new WeakMap();
export function finish(m){if(done.has(m))return done.get(m);const name=m.name.split('@')[0],r=RULES.find(([re])=>re.test(name))?.[1];
  const o=new THREE.MeshPhysicalMaterial();THREE.MeshStandardMaterial.prototype.copy.call(o,m);o.defines={STANDARD:'',PHYSICAL:''};o.name=m.name;
  if(r){const {opacity,color,deep,...set}=r;Object.assign(o,set);if(color!=null)o.color.set(color);if(deep){const h={};o.color.getHSL(h);o.color.setHSL(h.h,Math.min(1,h.s*1.1),h.l*(h.l>.6?1:.72))}
    if(opacity)Object.assign(o,{opacity,transparent:true});o.clearcoatRoughness=.04}
  if(o.transparent){o.opacity=Math.max(.38,o.opacity);o.depthWrite=false}
  done.set(m,o);return o}
