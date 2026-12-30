// One set of finishes for every whole car: lacquered paint, tinted glass, bright metal, matt rubber and plastic.
// The cars come from many makers, each with its own idea of these; here a piece is recognised by the name of its material.
import * as THREE from 'three';
const RULES=[
  [/glass_rim|Material_574|glass_secondary/i,{metalness:0,roughness:.12,clearcoat:1}],
  [/^glass(_\d)?$/,{color:0x1a2226,metalness:0,roughness:.04,opacity:.4,plain:true}],   // on these cars the same glass covers the lamps
  [/^(solar_|corr_|dust_|w451_)?glass|^UCB_GLASS|^GLASS|^Window$|^acmat_2$/i,{color:0x11181b,metalness:0,roughness:.04,opacity:.58,plain:true}],
  [/^(solar_body|corr_body|dust_body|w451_body|Body|body|Bodycolor|prototipos95_bodycolour|varnish|acmat_18|Default|Material_1[78]\d\d|MODERNHATCH_body|vehicle|Set1\.001)$/,{metalness:.12,roughness:.42,clearcoat:1,deep:true}],
  [/chrome|^inox$|^acmat_(0|3|14)$/i,{metalness:.95,roughness:.16,floor:.62}],
  [/^(metal|wheels|Rims|RIMSTOCK|RIMSPORT|RM4_|RO2_|RB4_|Material_1016|acmat_1$)/i,{metalness:.55,roughness:.36,lift:1.5}],
  [/tier|tire|rubber/i,{metalness:0,roughness:.8,lift:.9}],
  [/head_?lights?|_lights$|front_lamps|lights_glass|LIGHT_GLASS/i,{metalness:.1,roughness:.08,clearcoat:1}],
  [/brakelights|tai?l?ights|back_blinkers|blinker|HL_rear|rearlights|ReverseLights/i,{metalness:0,roughness:.14,clearcoat:1}],
  [/bottom/i,{metalness:.45,roughness:.42,lift:.4}],   // one picture holds the rims, grilles and trim
  [/void|plastic|Material_31|black/i,{metalness:0,roughness:.62,lift:1.2}],
  [/interior|cabin|leather|panel/i,{metalness:0,roughness:.85,lift:1.35}]];
const done=new WeakMap();
export function finish(m){if(done.has(m))return done.get(m);const name=m.name.split('@')[0],r=RULES.find(([re])=>re.test(name))?.[1];
  const o=new THREE.MeshPhysicalMaterial();THREE.MeshStandardMaterial.prototype.copy.call(o,m);o.defines={STANDARD:'',PHYSICAL:''};o.name=m.name;
  if(r){const {plain,lift,floor,opacity,color,deep,...set}=r;Object.assign(o,set);if(color!=null)o.color.set(color);if(plain)o.map=null;if(deep&&!o.map){const h={};o.color.getHSL(h);o.color.setHSL(h.h,Math.min(1,h.s*1.1),h.l*(h.l>.6?1:.72))}if(lift&&o.map)o.color.multiplyScalar(lift);if(floor&&!o.map){const h={};o.color.getHSL(h);o.color.setHSL(h.h,h.s,Math.max(floor,h.l))}
    if(opacity)Object.assign(o,{opacity,transparent:true});o.clearcoatRoughness=.04}
  if(o.transparent){o.opacity=Math.max(.38,o.opacity);o.depthWrite=false}
  done.set(m,o);return o}
