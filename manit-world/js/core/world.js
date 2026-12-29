// The one shared object. Every module receives it as W.
import * as THREE from 'three';
export const W={
  THREE,scene:null,camera:null,renderer:null,
  quality:'high',                       // 'low' | 'med' | 'high' | 'ultra'
  time:{h:16.4,day:0,auto:false,rate:60},  // h = local hour 0..24
  weather:{kind:'clear',rain:0,mist:0,wet:0},// kind: clear | cloudy | mist | rain
  night:0,                              // 0 day .. 1 night, set by env/sky.js each frame
  data:{},terrain:null,mats:null,physics:null,interact:null,props:null,people:null,player:null,ui:null,audio:null,net:null,
  places:[],acts:[],                    // see ARCHITECTURE.md
  movers:new Set(),                     // Object3D roots that move by themselves (cycles, buses, cars): motion blur on 'ultra' follows them
  test:globalThis.__TEST||null,
  _upd:[],_ev:{},_lod:[],elapsed:0,frame:0,
  /** fn(dt, elapsed) every frame. opts.every = seconds between calls. opts.near=[x,z,r] only runs while the player is within r. Returns an unsubscribe. */
  onUpdate(fn,opts={}){const u={fn,every:opts.every||0,near:opts.near||null,acc:0};W._upd.push(u);return()=>{const i=W._upd.indexOf(u);if(i>=0)W._upd.splice(i,1)}},
  on(e,fn){(W._ev[e]||(W._ev[e]=[])).push(fn);return()=>{W._ev[e]=W._ev[e].filter(f=>f!==fn)}},
  emit(e,d){for(const f of W._ev[e]||[]){try{f(d)}catch(err){console.error('event',e,err)}}},
  /** Show obj only when the camera is within `far` metres of (x,z) and at least `near` metres away. */
  lod(obj,x,z,r,far,near=0){W._lod.push({obj,x,z,r,far,near});return obj},
  addPlace(p){W.places.push(p);return p},
  /** Spots other modules need, e.g. anchor('mess.seats',[{pos:[x,y,z],face}]). See ARCHITECTURE.md. */
  anchors:{},anchor(n,v){W.anchors[n]=v;return v},
  addAct(a){W.acts.push(a);return a},
  /** World ground height including floors of buildings when y is given. */
  ground(x,z,y){return y===undefined?W.terrain.height(x,z):W.physics.ground(x,z,y)},
};
export function tickLod(){const c=W.camera.position,k=W.quality==='low'?.62:W.quality==='med'?.82:1;for(const l of W._lod){const d=Math.hypot(c.x-l.x,c.z-l.z)-l.r;l.obj.visible=d<l.far*k&&(!l.near||d>=l.near*k)}}
