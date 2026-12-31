import {emblem} from './core/util.js';
import * as THREE from 'three';
import {W,tickLod} from './core/world.js';
import {makeTerrain} from './core/terrain.js';
import {makePhysics} from './core/physics.js';
import {makeMats} from './core/mats.js';
import {makeProps} from './core/props.js';
import {makeInput} from './core/input.js';
import {makeInteract} from './core/interact.js';
import {makePlayer} from './core/player.js';
import {makeRoads} from './core/roads.js';
import {stubs} from './core/stubs.js';
import {MODULES} from './manifest.js';
const T=W.test,$=s=>document.querySelector(s);
const bar=(f,t)=>W.emit('progress',{f,t});
const frame=()=>new Promise(r=>{let d=false;const go=()=>{if(!d){d=true;r()}};requestAnimationFrame(go);setTimeout(go,60)});
async function json(u,opt){const r=await fetch(u);if(!r.ok){if(opt)return null;throw new Error(u+' '+r.status)}return r.json()}
function pickQuality(){let s=null;try{s=localStorage.getItem('manit.quality')}catch{}if(T?.q)return T.q;if(/^(low|med|high|ultra)$/.test(s))return s;const g=W.renderer.getContext(),e=g.getExtension('WEBGL_debug_renderer_info'),n=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'';const m=matchMedia('(pointer:coarse)').matches;return /swiftshader|llvmpipe|software/i.test(n)?'low':m?'low':/(rtx|gtx|radeon (rx|pro)|apple m|arc)/i.test(n)?'high':'med'}
export async function boot(){
  const cv=$('#view');W.renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!T});
  const R=W.renderer;W.quality=pickQuality();R.setPixelRatio(Math.min(devicePixelRatio||1,{ultra:1.75,high:1.5,med:1.15}[W.quality]||.9));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.AgXToneMapping;R.toneMappingExposure=1.25;
  W.scene=new THREE.Scene();W.camera=new THREE.PerspectiveCamera(58,1,.12,5200);W.claimed=new Set();W.claim=(...k)=>k.forEach(q=>W.claimed.add(q));
  const mark=new Promise(r=>{const i=new Image();i.onload=()=>{emblem.img=i;emblem.ratio=i.width/i.height;r()};i.onerror=()=>r();i.src='tex/emblem.webp'});
  W.json=json;stubs(W);bar(.02,'Reading the campus map');
  const[campus,terrain,city,tex,walls]=await Promise.all([json('data/campus.json'),json('data/terrain.json'),json('data/city.json',true),json('tex/manifest.json',true),json('data/walls.json',true)]);
  await Promise.race([mark,new Promise(r=>setTimeout(r,6000))]);W.data={campus,city,walls,tex:tex||[]};W.terrain=makeTerrain(terrain);W.physics=makePhysics(W.terrain);W.roads=makeRoads(campus);W.mats=makeMats(W);W.props=makeProps(W);W.input=makeInput(W,cv);W.interact=makeInteract(W);W.player=makePlayer(W);
  const size=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);W.camera.aspect=w/h;W.camera.fov=w<h?70:58;W.camera.updateProjectionMatrix();W.post?.setSize(w,h)};W.resize=size;addEventListener('resize',size);size();
  const want=T?.only,skip=T?.skip||[],list=MODULES.filter(([f])=>{const n=f.split('/')[1];return want?want.includes(n)||want.includes(f.split('/')[0]):!skip.includes(n)&&!skip.includes(f.split('/')[0])});
  W.timing={};let i=0;
  for(const[f,label]of list){bar(.08+.9*i++/list.length,label);await frame();const t=performance.now();try{const m=await import('./'+f+'.js');await m.default(W)}catch(e){console.error('module '+f+' failed:',e.message||e,T?e.stack:'')}W.timing[f]=Math.round(performance.now()-t)}
  W.props.flush();await W.mats.loaded?.();W.ready=true;
  if(!W.player.avatar)W.player.setAvatar(W.people.create({}));
  // rooms are lit after dark by one soft light that stays near the player while there is a roof overhead
  const indoorLight=new THREE.PointLight('#ffeccd',0,15,1.1);W.scene.add(indoorLight);let roof=null;W.onUpdate(()=>{const p=W.player.pos;roof=W.roofAt(p.x,p.y,p.z)},{every:.2});
  const lampC=new THREE.Color();W.indoor=null;/* a room with its own lamps sets W.indoor={k,c,pos} while the player is in it */W.onUpdate(dt=>{const p=W.player.pos,o=W.indoor,on=roof!==null&&W.player.floor||o?W.night:0,q=Math.min(1,dt*4);indoorLight.intensity+=(on*(o?o.k:5.5)-indoorLight.intensity)*q;indoorLight.color.lerp(lampC.set(o?.c||'#ffeccd'),q);if(o?.pos)indoorLight.position.set(...o.pos);else indoorLight.position.set(p.x,p.y+Math.min(2,(roof??9)-p.y-1),p.z)});
  const s=T?.start||W.start||[-10,-40,Math.PI/2];W.player.teleport(...s);
  bar(1,'Ready');W.emit('ready');loop();
  if(T){W.renderer.setAnimationLoop(null);globalThis.W=W;globalThis.THREE=THREE;globalThis.__step=step;globalThis.__READY=true}else W.renderer.setAnimationLoop(loop)}
let last=0;
function step(dt){W.elapsed+=dt;W.frame++;const I=W.input.poll();W.player.update(dt,I);W.interact.tick();const p=W.player.pos;for(const u of[...W._upd]){if(u.near&&Math.hypot(p.x-u.near[0],p.z-u.near[1])>u.near[2])continue;u.acc+=dt;if(u.acc<u.every)continue;const d=u.acc;u.acc=0;try{u.fn(d,W.elapsed)}catch(e){if(!u.err){u.err=1;console.error('update failed',e)}}}I.endFrame()}
function draw(){tickLod();if(W.post)W.post.render();else W.renderer.render(W.scene,W.camera)}
W.draw=draw;W.step=step;
function loop(t=performance.now()){const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(!W.paused)step(dt);draw();W.emit('frame',dt)}
