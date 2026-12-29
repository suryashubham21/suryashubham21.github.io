// Safe defaults so any part of the world runs before the full modules replace them.
// The real ones live in js/ui/ui.js and js/ui/audio.js. They are merged INTO these same objects, so keeping a reference is fine. Signatures:
//  ui.prompt(text|null,obj)                 line with the E key (interact.js calls it)
//  ui.modeHint(text|null)                   controls of the running mode, e.g. 'Space to swing, Esc to stop'. "Key: what" pairs separated by commas also work
//                                           (on phones key names are replaced or left out: give the mode touch:[{label:'Swing',key:'Space'}] for its own buttons)
//  ui.toast(text,{ms,kind:'good'|'info'|'warn'})
//  ui.hud({title,text,rows:[[label,value]],bar:0..1}) -> {set(patchOrText),remove()}   small box on the left
//  ui.score({title,text,sub,bar:0..1}) -> {set(patchOrText),remove()}                  scoreboard at the top centre
//  ui.panel({title,sub,html|text|el,width,onClose}) -> {el,close()}                    dialog; el is its empty body, fill it yourself (escape names)
//  ui.card({title,hi,text,facts:[[label,value]],src:[url],ms})                         card that slides in at the side
//  await ui.choose(title,[ 'text' | {label,sub,disabled,...} ],{text})                 gives back the very option you passed, or null when closed
//  await ui.fade(async()=>{...})                                                       dark blink around a jump
//  audio.play(name,{pos:[x,y,z],vol,rate})   audio.loop(name,{pos,vol,r}) -> {stop(),vol(v),move(x,y,z)}   loops started before the sound module is ready are picked up later
import * as THREE from 'three';
export function stubs(W){
  const no=()=>{};
  const q=[];W.audio={_queue:q,play:no,loop(name,o={}){const h={real:null,dead:false,v:undefined,p:null,stop(){h.dead=true;h.real?.stop()},vol(v){h.v=v;h.real?.vol(v)},move(x,y,z){h.p=[x,y,z];h.real?.move(x,y,z)}};q.push([name,o,h]);return h},ambient:no,unlock:no,muted:false};
  W.ui={prompt:no,modeHint:no,toast:t=>console.log('toast:',t),hud:()=>({set:no,remove:no}),panel:()=>({el:document.createElement('div'),close:no}),card:no,choose:async(t,o)=>o[0],fade:async f=>{await f?.()},score:()=>({set:no,remove:no})};
  W.people={create(){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CapsuleGeometry(.24,1.1,6,12),new THREE.MeshStandardMaterial({color:0x35506e}));m.position.y=.8;m.castShadow=true;const h=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),new THREE.MeshStandardMaterial({color:0x9a6a48}));h.position.y=1.62;h.castShadow=true;g.add(m,h);return{object:g,setAnim:no,update:no,setLook:no}}};
}
