// Loads one model file from /models/parts. Files are small, plain and already in millimetres with the front towards +z.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const base=document.documentElement.dataset.models||'/models/parts/',seen=new Map();
export const loadGlb=name=>{if(!seen.has(name))seen.set(name,new GLTFLoader().loadAsync(base+name+'.glb').then(g=>{g.scene.updateMatrixWorld(true);return g.scene}));return seen.get(name)};
