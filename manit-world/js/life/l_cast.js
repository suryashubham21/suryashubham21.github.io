// Shared by all life modules: the cast (every person apart from the player), activity log helpers, spots from the builders, speech bubbles.
import * as THREE from 'three';
import {clamp,lerp,rng} from '../core/util.js';
export const onReady=(W,fn)=>W.ready?fn():W.on('ready',fn);
/** Spots given by the builders as [{pos:[x,y,z],face,...}], or the fallback list ([x,z] or [x,y,z] positions). */
export function spots(W,name,fb=[]){const a=W.anchors[name];let l=a?(Array.isArray(a)?a:a.pos||a.pts?[a]:Object.values(a)):fb;l=l.filter(s=>s&&(s.pos||s.pts));if(!l.length)l=fb;return l.map(s=>{if(!s.pos)return s;const p=s.pos.length===2?[s.pos[0],W.terrain.height(s.pos[0],s.pos[1]),s.pos[1]]:[...s.pos];return{...s,pos:p,face:s.face||0}})}
export const hasAnchor=(W,n)=>{const a=W.anchors[n];return !!a&&(!Array.isArray(a)||a.length>0)};
/** Move along a facing: ahead(pos,face,forward,left) */
export const ahead=(p,f,d,l=0)=>[p[0]+Math.sin(f)*d+Math.cos(f)*l,p[1],p[2]+Math.cos(f)*d-Math.sin(f)*l];
export const faceTo=(a,b)=>Math.atan2((b[0]??b.x)-(a[0]??a.x),(b[2]??b.z)-(a[2]??a.z));
export const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const doneSet=new Set();try{for(const k of JSON.parse(localStorage.getItem('manit.did')||'[]'))doneSet.add(k)}catch{}
/** Say an activity has begun. */
export const started=(W,id)=>W.emit('activity',{id});
/** Say it is done. The first time ever it is also announced as 'did'. */
export function did(W,id,title){if(doneSet.has(id))return false;doneSet.add(id);try{localStorage.setItem('manit.did',JSON.stringify([...doneSet]))}catch{}W.emit('did',{id,title});return true}
export const best=(k,v,lower)=>{let b=null;try{b=JSON.parse(localStorage.getItem('manit.best.'+k)||'null')}catch{}if(v===undefined)return b;if(b===null||(lower?v<b:v>b)){try{localStorage.setItem('manit.best.'+k,JSON.stringify(v))}catch{}return true}return false};
export const clock=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};
/** Did the player press this key now? Works for keys, the E button and touch. */
export const pressed=(I,...k)=>k.some(c=>I.hit(c));
// ---------------------------------------------------------------- the cast
export function cast(W){if(W._cast)return W._cast;const list=[],q=()=>W.quality==='low'?0:W.quality==='med'?1:2,CAP=[16,34,56],v=new THREE.Vector3(),fw=new THREE.Vector3();let on=0,tick=0,queue=[];
  const C={list,
    /** {pos:[x,y,z],face,look|role,seed,anim,speed,hold,near (75),when(),update(a,dt),seat} -> actor. a.person exists only while the player is near. */
    add(o){const a={near:75,pri:0,anim:'idle',speed:0,face:0,...o,person:null,x:o.pos[0],y:o.pos[1],z:o.pos[2],acc:0,d:1e9,alive:true};a.seed=o.seed??((list.length*.6180339+.137)%1);list.push(a);return a},
    remove(a){a.alive=false;drop(a);const i=list.indexOf(a);if(i>=0)list.splice(i,1)},
    lookOf(a){if(typeof a.look==='function')a.look=a.look();if(!a.look){const near=list.filter(b=>b!==a&&b.look?.model&&Math.hypot(b.x-a.x,b.z-a.z)<16),key=l=>l.model+(l.topTint||'');for(let k=0;k<7;k++){const l=W.people.random(rng((a.seed*1e6+7|0)+k*7919),a.role);a.look=l;if(!near.some(b=>k<5?b.look.model===l.model:key(b.look)===key(l)))break}}return a.look},
    make(a){if(!a.person)spawn(a);return a.person},count:()=>on};
  function spawn(a,lod){const p=a.person=W.people.create({...C.lookOf(a),seed:a.seed,lod:lod??(a.d<9?0:a.d<38?1:2)});if(a.seat)p.anim.seat=a.seat;if(!a.seat&&!/sit|sleep|ride|moto|cycle/.test(a.anim)&&!a.fixY){const g=W.physics.ground(a.x,a.z,a.y+.25,.5);if(Math.abs(g-a.y)<.75)a.y=g}p.anim.ground=(x,z)=>{if(a.d>24||a.seat||a.noGround)return 0;const f=a.face,c=Math.cos(f),s=Math.sin(f),k=p.anim.scale,g=W.physics.ground(a.x+(x*c+z*s)*k,a.z+(-x*s+z*c)*k,a.y+.1,.3)-a.y;return Math.abs(g)<.3?g:0};p.object.position.set(a.x,a.y,a.z);p.object.rotation.y=a.face;p.setAnim(a.anim,a.speed);if(a.hold)p.hold(...[].concat(a.hold));p.update(.02);p.anim.blend=1;W.scene.add(p.object);on++;a.onSpawn?.(a);return p}
  function drop(a){if(a.person){a.person.dispose();a.person=null;on--;a.onDrop?.(a)}}
  W.onUpdate(dt=>{const P=W.player.pos,cam=W.camera;cam.getWorldDirection(fw);
    if((tick+=dt)>.25){tick=0;const cap=CAP[q()];for(const a of list){a.d=Math.hypot(a.x-P.x,a.z-P.z)}const want=list.filter(a=>a.d<a.near*(q()?1:.7)&&(!a.when||a.when())).sort((a,b)=>a.d-b.d-(a.pri-b.pri)*40);const keep=new Set(want.slice(0,cap));for(const a of list)if(a.person&&!keep.has(a)&&(a.d>a.near+12||!keep.has(a)))drop(a);queue=want.slice(0,cap).filter(a=>!a.person)}
    if(queue.length){const a=queue.shift();if(a.alive&&!a.person)spawn(a)}
    for(let i=0;i<list.length;i++){const a=list[i];const p=a.person;if(!p){if(a.always)a.update?.(a,dt);continue}
      a.d=Math.hypot(a.x-P.x,a.z-P.z);a.update?.(a,dt);if(!a.person)continue;const o=p.object;o.position.set(a.x,a.y,a.z);o.rotation.y=a.face;p.setAnim(a.anim,a.speed);
      v.set(a.x-cam.position.x,0,a.z-cam.position.z);const l=v.length()||1,seen=l<4||(v.x*fw.x+v.z*fw.z)/l>.25;
      const low=q()===0,L=a.d<(low?4.5:9)?0:a.d<(low?22:40)?1:2;if(L!==p.lod&&(L>p.lod||W.frame%3===i%3))p.setLod(L);
      a.acc+=dt;const ev=!seen?.35:a.d<14?0:a.d<30?1/30:a.d<55?1/14:1/7;if(a.acc>=ev){p.update(a.acc);a.acc=0}}});
  W.on('quality',()=>{});
  return W._cast=C}
// ---------------------------------------------------------------- speech bubbles
export function say(W,who,text,ms=3600){// who: person or actor
  const p=who.person||who;if(!p?.object)return;p.bubble?.remove();const f=30,c=document.createElement('canvas'),g=c.getContext('2d'),font=`600 ${f}px 'Hanken Grotesk','Mukta',Arial,sans-serif`;g.font=font;const words=String(text).split(' '),lines=[];let l='';for(const w of words){if(g.measureText(l+' '+w).width>330&&l){lines.push(l);l=w}else l=l?l+' '+w:w}lines.push(l);const w=Math.max(...lines.map(t=>g.measureText(t).width))+44,h=lines.length*38+26;c.width=w;c.height=h+16;
  g.fillStyle='rgba(20,32,28,.9)';g.beginPath();g.roundRect(0,0,w,h,16);g.fill();g.beginPath();g.moveTo(w/2-12,h-1);g.lineTo(w/2+12,h-1);g.lineTo(w/2,h+15);g.fill();g.fillStyle='#f6eed8';g.font=font;g.textAlign='center';g.textBaseline='middle';lines.forEach((t,i)=>g.fillText(t,w/2,13+38*(i+.5)));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));const k=.0032;s.scale.set(w*k,(h+16)*k,1);s.center.set(.5,0);s.position.set(0,(p.look?.height||1.7)+.22-(p.anim.base==='sit'?.42:p.anim.base==='sitFloor'?.8:0),0);s.renderOrder=9;p.object.add(s);
  let dead=false;const b={remove(){if(dead)return;dead=true;s.removeFromParent();t.dispose();s.material.dispose();if(p.bubble===b)p.bubble=null}};p.bubble=b;const t0=W.elapsed;const off=W.onUpdate(()=>{if(W.elapsed-t0>ms/1000||dead){off();b.remove()}},{every:.1});return b}
/** Turn a list of answers from ui.choose into the option object, whatever form comes back. */
export async function pick(W,title,opts,o){const r=await W.ui.choose(title,opts,o);if(r===null||r===undefined)return null;if(typeof r==='number')return opts[r];return typeof r==='object'?r:opts.find(q=>q.label===r||q===r)||null}
/** Tiny helper for things that fly: gravity, bounce, walls. */
export class Ball{
  constructor(W,mesh,r,o={}){this.W=W;this.m=mesh;this.r=r;this.p=mesh.position;this.v=new THREE.Vector3();this.g=o.g??9.8;this.e=o.e??.6;this.drag=o.drag??.02;this.roll=o.roll??.8;this.spin=new THREE.Vector3();this.live=true;this.sound=o.sound||'bounce';this.o=o;this.rest=false}
  floor(){return this.o.floor??this.W.physics.ground(this.p.x,this.p.z,this.p.y,.1)}
  step(dt){if(!this.live)return;const n=Math.max(1,Math.ceil(this.v.length()*dt/.18));const h=dt/n;for(let i=0;i<n;i++){this.v.y-=this.g*h;const d=1-this.drag*this.v.length()*h;this.v.multiplyScalar(Math.max(.5,d));this.p.addScaledVector(this.v,h);const y=this.floor()+this.r;if(this.p.y<y){this.p.y=y;if(this.v.y<-.6){if(this.v.y<-1.4)this.W.audio.play(this.sound,{pos:[this.p.x,this.p.y,this.p.z],vol:Math.min(1,-this.v.y/8)});this.v.y*=-this.e;this.v.x*=.86;this.v.z*=.86;this.o.onBounce?.(this)}else{this.v.y=0;const k=Math.max(0,1-this.roll*h);this.v.x*=k;this.v.z*=k}}
      if(this.o.walls!==false&&this.W.physics.solidAt(this.p.x,this.p.y,this.p.z,this.r*.5)){const q=this.p;q.addScaledVector(this.v,-h);const c={x:q.x+this.v.x*h,z:q.z+this.v.z*h},b={...c};this.W.physics.resolve(c,q.y-.1,this.r,.2,0);const nx=c.x-b.x,nz=c.z-b.z,l=Math.hypot(nx,nz);if(l>1e-4){const k=(this.v.x*nx+this.v.z*nz)/l;this.v.x-=1.55*k*nx/l;this.v.z-=1.55*k*nz/l}else{this.v.x*=-.5;this.v.z*=-.5}}}
    const s=Math.hypot(this.v.x,this.v.z);if(s>.05){AX.set(this.v.z/s,0,-this.v.x/s);QT.setFromAxisAngle(AX,s*dt/this.r*.8);this.m.quaternion.premultiply(QT)}}
}
const AX=new THREE.Vector3(),QT=new THREE.Quaternion();
/** velocity that carries a ball from a to b in t seconds */
export const lob=(a,b,t,g=9.8)=>new THREE.Vector3((b.x-a.x)/t,(b.y-a.y)/t+g*t/2,(b.z-a.z)/t);
/** Smooth camera used by games: place(dt, eye, look) */
export function gameCam(W){const E=new THREE.Vector3(),L=new THREE.Vector3();let first=true;return(dt,e,l,k=5)=>{if(first){E.copy(W.camera.position);W.camera.getWorldDirection(L);L.multiplyScalar(5).add(E);first=false}const t=1-Math.exp(-k*dt);E.lerp(e,t);L.lerp(l,t);const y=W.terrain.height(E.x,E.z)+.25;if(E.y<y)E.y=y;W.camera.position.copy(E);W.camera.lookAt(L)}}
export const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
export {clamp,lerp,rng};
