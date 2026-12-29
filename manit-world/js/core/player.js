// Third person controller. pos is at the feet. facing is a yaw: 0 looks towards +z (south).
import * as THREE from 'three';
import {clamp,lerp} from './util.js';
export function makePlayer(W){
  const v=new THREE.Vector3(),cam={yaw:Math.PI,pitch:.16,dist:4.6,want:4.6,h:1.55,shake:0};
  const P={pos:new THREE.Vector3(0,0,0),vel:new THREE.Vector3(),facing:Math.PI,onGround:true,speed:0,cam,mode:null,avatar:null,anim:'idle',indoors:false,frozen:false,
    setAvatar(a){if(P.avatar)W.scene.remove(P.avatar.object);P.avatar=a;W.scene.add(a.object);W.emit('avatar',a)},
    /** Jump to a spot. facing/yaw optional; the camera ends up behind. y optional for upper floors. */
    teleport(x,z,facing,y){P.leave();P.pos.set(x,0,z);P.pos.y=W.physics.ground(x,z,y??W.terrain.height(x,z)+.4);P.vel.set(0,0,0);if(facing!==undefined){P.facing=facing;cam.yaw=facing+Math.PI}W.emit('teleport',P.pos)},
    /** A mode takes over movement: {name, update(dt,input), exit(), hint, camera(dt)?, keepWalk?}. Only one at a time. */
    enter(m){P.leave();P.mode=m;W.emit('mode',m);W.ui.modeHint(m.hint||null);return m},
    leave(){const m=P.mode;if(!m)return;P.mode=null;try{m.exit?.()}catch(e){console.error(e)}W.ui.modeHint(null);W.emit('mode',null)},
    /** Sit or lie somewhere. pos = where the feet/hips root goes, facing yaw, anim 'sit'|'sitFloor'|'sleep'|'lean'. Any move key, E or Esc gets up. */
    sit(o){const back=P.pos.clone();let t=0;P.enter({name:o.name||'sit',hint:o.hint||'Move or press E to get up',update(dt,i){t+=dt;P.pos.set(...o.pos);P.facing=o.facing;P.anim=o.anim||'sit';P.speed=0;o.update?.(dt);if(t>.5&&(i.mx||i.my||i.jump||i.hit('KeyE')||i.hit('Escape')))P.leave()},exit(){P.pos.copy(back);P.anim='idle';o.onLeave?.()}})},
    update(dt,I){
      if(P.mode){P.mode.update(dt,I);if(P.mode&&!P.mode.keepWalk){camera(dt,I);pose(dt);return}}
      const f=cam.yaw+Math.PI,mv=P.frozen?0:Math.hypot(I.mx,I.my);let tx=0,tz=0,sp=0;
      if(mv>.05){const a=f-Math.atan2(I.mx,I.my);sp=(I.run?6.2:2.6)*clamp(mv,.35,1)*(P.boost||1);tx=Math.sin(a)*sp;tz=Math.cos(a)*sp;let d=a-P.facing;d=Math.atan2(Math.sin(d),Math.cos(d));P.facing+=d*Math.min(1,dt*11)}
      const ac=P.onGround?12:3;P.vel.x=lerp(P.vel.x,tx,Math.min(1,dt*ac));P.vel.z=lerp(P.vel.z,tz,Math.min(1,dt*ac));
      if(P.onGround&&I.jump&&!P.frozen){P.vel.y=4.9;P.onGround=false;W.audio.play('jump')}
      const n=Math.max(1,Math.ceil(Math.hypot(P.vel.x,P.vel.z)*dt/.16));for(let i=0;i<n;i++){const o={x:P.pos.x,z:P.pos.z};P.pos.x+=P.vel.x*dt/n;P.pos.z+=P.vel.z*dt/n;W.physics.resolve(P.pos,P.pos.y);const g=W.physics.ground(P.pos.x,P.pos.z,P.pos.y);if(g>P.pos.y+.6){P.pos.x=o.x;P.pos.z=o.z}}
      const b=W.bounds;if(b){P.pos.x=clamp(P.pos.x,b[0],b[2]);P.pos.z=clamp(P.pos.z,b[1],b[3])}
      const g=W.physics.ground(P.pos.x,P.pos.z,P.pos.y);P.floor=W.physics.lastFloor;
      if(P.onGround){if(P.pos.y-g>.6)P.onGround=false;else P.pos.y=lerp(P.pos.y,g,Math.min(1,dt*18))}
      if(!P.onGround){P.vel.y-=13.5*dt;P.pos.y+=P.vel.y*dt;if(P.pos.y<=g&&P.vel.y<=0){P.pos.y=g;P.vel.y=0;P.onGround=true;W.audio.play('land')}}
      const h=Math.hypot(P.vel.x,P.vel.z);P.speed=h;if(!P.mode)P.anim=!P.onGround?'jump':h>4.2?'run':h>.25?'walk':'idle';camera(dt,I);pose(dt)}};
  function pose(dt){const a=P.avatar;if(!a)return;a.object.position.copy(P.pos);a.object.rotation.y=P.facing;a.setAnim(P.anim,P.speed);a.update(dt);a.object.visible=!(cam.dist<.9)&&!P.hidden}
  function camera(dt,I){
    if(P.mode?.camera){P.mode.camera(dt,I);return}
    cam.yaw-=I.lx;cam.pitch=clamp(cam.pitch+I.ly,-.62,1.25);cam.want=clamp(cam.want+I.zoom,1.6,P.mode?.maxZoom||14);
    const hh=P.mode?.camH||cam.h;v.set(P.pos.x,P.pos.y+hh,P.pos.z);const cp=Math.cos(cam.pitch),dx=Math.sin(cam.yaw)*cp,dy=Math.sin(cam.pitch),dz=Math.cos(cam.yaw)*cp;let d=cam.want,free=d;
    for(let s=.3;s<=d;s+=.2){const x=v.x+dx*s,y=v.y+dy*s,z=v.z+dz*s;if(W.physics.solidAt(x,y,z,.14)||y<W.terrain.height(x,z)+.18&&y<v.y-.2){free=Math.max(.35,s-.3);break}}
    P.indoors=free<d-.4||!!P.floor;cam.dist=free<cam.dist?lerp(cam.dist,free,Math.min(1,dt*20)):lerp(cam.dist,free,Math.min(1,dt*4));
    const c=W.camera;c.position.set(v.x+dx*cam.dist,v.y+dy*cam.dist,v.z+dz*cam.dist);const mg=W.terrain.height(c.position.x,c.position.z)+.2;if(c.position.y<mg&&!P.floor)c.position.y=mg;c.lookAt(v.x-dx*.3,v.y+.02-dy*.3,v.z-dz*.3)}
  return P}
