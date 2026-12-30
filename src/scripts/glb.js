// Loads the 3D models. A .glbz file is an ordinary glb with meshopt compression, gzipped, which makes it about a third of the size.
// The sizes inside are plain millimetres with the front towards +z. The decoder is plain JavaScript, so the page needs no extra permissions.
import site from '../site.config.mjs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../../node_modules/meshoptimizer/meshopt_decoder_reference.js';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),base=`/models/${site.files}/`,seen=new Map();
export async function readGlb(name,onProgress){const r=await fetch(base+name+'.glbz');if(!r.ok)throw Error(name+': '+r.status);let n=0;
  const count=new TransformStream({transform(b,c){n+=b.length;onProgress?.(n);c.enqueue(b)}});
  const g=await loader.parseAsync(await new Response(r.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),'');g.scene.updateMatrixWorld(true);return g.scene}
export const loadGlb=name=>{if(!seen.has(name))seen.set(name,readGlb('parts/'+name));return seen.get(name)};
