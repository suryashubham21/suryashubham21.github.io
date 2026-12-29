// The frame every sport and activity runs in: enters a player mode, brings its own people and objects, cleans up after itself.
import * as THREE from 'three';
import {cast,started,V3} from './l_cast.js';
import {thing} from './l_hold.js';
const UP=new THREE.Vector3(0,1,0);
/** Local frame of a court or pitch: L(x,y,z) -> world Vector3; back(v) -> local. face looks along local +z. */
export function frame(pos,face){const c=Math.cos(face),s=Math.sin(face);return{pos,face,L:(x,y,z,o=new THREE.Vector3())=>o.set(pos[0]+x*c+z*s,pos[1]+y,pos[2]-x*s+z*c),back:(p,o=new THREE.Vector3())=>{const dx=p.x-pos[0],dz=p.z-pos[2];return o.set(dx*c-dz*s,p.y-pos[1],dx*s+dz*c)},yaw:f=>f+face}}
let ringG=null;
/** flat ring on the ground that marks a spot */
export function ring(W,r=.5,color='#ffb43a'){ringG=ringG||new THREE.RingGeometry(.86,1,36).rotateX(-Math.PI/2);const m=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.85,depthWrite:false,toneMapped:false}));m.scale.setScalar(r);m.renderOrder=4;m.visible=false;return m}
/** def:{id,title,hint,touch,setup(g),update(g,dt,I),end(g),free:true (walks freely, leaves when far),center,radius,camH,keepBack:true}. */
export function play(W,def){const P=W.player,C=cast(W);P.leave();const g={W,P,C,def,t:0,npc:[],obj:[],off:[],hold:0,charge:0,tap:false,over:false,back:P.pos.clone(),backF:P.facing,want:P.cam.want};
  g.person=o=>{const a=C.add({near:260,pri:9,quiet:true,role:'sports',...o});C.make(a);g.npc.push(a);return a};
  g.add=m=>{W.scene.add(m);g.obj.push(m);return m};g.ball=n=>g.add(thing(n));g.ring=(r,c)=>g.add(ring(W,r,c));
  g.score=W.ui.score({title:def.title,text:def.start||''});
  let down=0,moved=0;g.off.push(W.on('pointer',e=>{if(e.type==='down'){down=performance.now();moved=[e.x,e.y]}else if(e.type==='up'&&down&&performance.now()-down<280&&Math.hypot(e.x-moved[0],e.y-moved[1])<10)g.tap=true}));
  /** main button pressed this frame (Space, click or touch button) */
  g.act=I=>{const r=I.hit('Space')||g.tap;g.tap=false;return r};
  /** hold and let go: calls fn(power 0..1) on release. Shows the bar. */
  g.power=(I,dt,fn,sp=1.1)=>{const h=I.down('Space')||I.btn.jump;if(h){if(!g.holding){g.holding=true;g.charge=0;g.dir=1}g.charge+=g.dir*dt*sp;if(g.charge>1){g.charge=1;g.dir=-1}if(g.charge<0){g.charge=0;g.dir=1}g.score.set({bar:g.charge})}else if(g.holding){g.holding=false;const c=g.charge;g.score.set({bar:null});fn(c)}return g.holding};
  g.say=(t,s)=>g.score.set(s===undefined?{text:t}:{text:t,sub:s});
  g.sound=(n,p,v=1)=>W.audio.play(n,{pos:p?(p.toArray?p.toArray():p):[P.pos.x,P.pos.y+1,P.pos.z],vol:v});
  started(W,def.id);
  const mode={name:def.id,hint:def.hint,touch:def.touch||[{label:def.button||'Play',key:'Space'}],camH:def.camH,maxZoom:def.maxZoom||12,keepWalk:!!def.free,camera:def.camera?(dt,I)=>def.camera(g,dt,I):undefined,
    update(dt,I){g.t+=dt;if(I.hit('Escape')||(def.eExit!==false&&I.hit('KeyE'))){P.leave();return}if(def.free&&def.center&&Math.hypot(P.pos.x-def.center[0],P.pos.z-def.center[2])>def.radius){P.leave();return}def.update(g,dt,I);if(def.free)I.jump=false},
    exit(){g.over=true;try{def.end?.(g)}finally{for(const f of g.off)f();for(const a of g.npc)C.remove(a);for(const m of g.obj){m.removeFromParent()}g.score.remove();const A=P.avatar;A?.hold?.(null);if(A?.anim){A.anim.shot=null;A.anim.ball=undefined;A.anim.rep=undefined}if(A?.mesh)A.mesh.rotation.set(0,0,0);P.hidden=false;P.boost=1;P.cam.want=g.want;if(!def.free&&def.keepBack!==false){P.pos.copy(g.back);P.facing=g.backF}if(def.free&&P.pos.y-W.physics.ground(P.pos.x,P.pos.z,P.pos.y)>.7)P.pos.y=W.physics.ground(P.pos.x,P.pos.z,P.pos.y);P.anim='idle';P.speed=0}}};
  P.enter(mode);def.setup(g);return g}
/** turn towards */
export const turn=(P,f,dt,k=8)=>{const d=Math.atan2(Math.sin(f-P.facing),Math.cos(f-P.facing));P.facing+=d*Math.min(1,dt*k)};
/** move an actor to a point; returns true when there */
export function go(a,x,z,sp,dt,y){const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz);if(d<.08){a.speed=0;return true}const s=Math.min(sp,d/dt);a.x+=dx/d*s*dt;a.z+=dz/d*s*dt;if(y!==undefined)a.y=y;a.speed=s;return d<.15}
export {V3,UP};
