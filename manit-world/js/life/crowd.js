// The campus crowd: students on their way to class, friends chatting, people on benches, guards, gardeners, faculty.
// How many are about depends on the hour. They keep to roads and paths, walk around the player and each other, and only exist near the player.
import * as THREE from 'three';
import {cast,onReady,spots,ahead,angle} from './l_cast.js';
import {clamp,lerp,rng,smooth} from '../core/util.js';
const HOURS=[[0,.05],[5,.08],[6,.35],[7.5,.55],[8.6,1],[9.4,.6],[11,.75],[12.8,1],[14,.8],[15.5,.7],[16.8,1],[18.5,1],[20.5,.75],[22.2,.4],[23.4,.12],[24,.05]];
export const busy=h=>{for(let i=0;i<HOURS.length-1;i++)if(h<=HOURS[i+1][0])return lerp(HOURS[i][1],HOURS[i+1][1],(h-HOURS[i][0])/(HOURS[i+1][0]-HOURS[i][0]));return .05};
export default async function build(W){
  const C=cast(W),R=W.roads,rnd=rng(4242),walkers=[],N=()=>({low:14,med:34,high:52}[W.quality]||52);
  const offs=e=>e.cls==='footway'||e.cls==='path'?.55:Math.max(1.4,e.w/2+.7);
  // ---- people who walk from place to place
  function aim(a){// pick the next bit of road
    const n=R.nodes[a.to],nx=R.wander(a.to,a.from,rnd);if(nx===undefined||nx===a.to){const t=a.from;a.from=a.to;a.to=t;return}a.from=a.to;a.to=nx;a.slim=0}
  const edgeOf=a=>{const n=R.nodes[a.from];for(const e of n.e){const E=R.edges[e];if((E.a===a.from?E.b:E.a)===a.to)return E}return null};
  function place(a,far){// put a walker on a road 35-110 m from the player, out of sight when possible
    const P=W.player.pos,cam=W.camera;let ok=null;const f=new THREE.Vector3();cam.getWorldDirection(f);
    for(let i=0;i<26;i++){const E=R.edges[rnd()*R.edges.length|0];if(!R.main(E.a))continue;const A=R.nodes[E.a],B=R.nodes[E.b],t=rnd(),x=lerp(A.x,B.x,t),z=lerp(A.z,B.z,t),d=Math.hypot(x-P.x,z-P.z);if(d>125||d<(far?45:8))continue;const s=((x-cam.position.x)*f.x+(z-cam.position.z)*f.z)/d;if(far&&s>.4&&d<85&&i<20)continue;ok=[E,x,z];break}
    if(!ok)return false;const[E,x,z]=ok,fl=rnd()<.5;a.from=fl?E.b:E.a;a.to=fl?E.a:E.b;a.x=x;a.z=z;a.y=W.terrain.height(x,z);a.side=(rnd()<.7?1:-1);a.wob=rnd()*9;return true}
  function walker(o={}){const seed=rnd(),a=C.add({pos:[0,0,0],near:130,seed,role:o.role||(seed<.1?'faculty':undefined),anim:'walk',speed:1.2+rnd()*.35,...o});a.v0=a.speed;a.wait=0;a.lane=.2+rnd()*.7;a.update=stroll;a.always=true;a.on=false;walkers.push(a);return a}
  function stroll(a,dt){
    if(!a.on){a.d=1e9;return}
    if(a.d>150){a.on=false;return}
    if(a.lead){// second and third of a group keep beside the first
      const L=a.lead;if(!L.on){a.lead=null;return}const t=ahead([L.x,0,L.z],L.face,a.gapF,a.gapL);const dx=t[0]-a.x,dz=t[2]-a.z,d=Math.hypot(dx,dz);if(d>25){a.x=t[0];a.z=t[2]}const v=L.speed>.1?clamp(L.speed+(d-.15)*1.1*Math.sign(dx*Math.sin(L.face)+dz*Math.cos(L.face)),.2,2.4):d>.35?1:0;a.speed=lerp(a.speed,v,Math.min(1,dt*4));if(d>.08&&a.speed>.05){const k=Math.min(1,a.speed*dt/d);a.x+=dx*k;a.z+=dz*k}a.face+=angle(a.face,L.speed>.1?L.face:Math.atan2(L.x-a.x,L.z-a.z))*Math.min(1,dt*5);a.anim=a.speed>.12?(a.upper?'walk+'+a.upper:'walk'):'idle+talk';step(a);return}
    if(a.wait>0){a.wait-=dt;a.speed=lerp(a.speed,0,Math.min(1,dt*6));a.anim=a.speed>.15?'walk':a.greet?'idle+wave':'idle';if(a.wait<=0)a.greet=false;step(a);return}
    const E=edgeOf(a);if(!E){aim(a);return}const A=R.nodes[a.from],B=R.nodes[a.to],l=E.l||1,ux=(B.x-A.x)/l,uz=(B.z-A.z)/l;const t=(a.x-A.x)*ux+(a.z-A.z)*uz;if(t>l-1.2){aim(a);return}
    const gd=Math.hypot(a.x+156,a.z+522);const off=(gd<30?Math.min(1.1,offs(E)):a.slim?Math.min(.9,offs(E)):offs(E)+(/footway|path/.test(E.cls)?0:a.lane))*(a.side),tx=A.x+ux*Math.min(l,t+3.2)-uz*off,tz=A.z+uz*Math.min(l,t+3.2)+ux*off;let dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;
    // keep a polite distance from the player and from people coming the other way
    const P=W.player.pos;const push=(px,pz,r,k)=>{const ex=a.x-px,ez=a.z-pz,q=Math.hypot(ex,ez);if(q<r&&q>.01){const w=(1-q/r)*k;const sd=(ex*-dz+ez*dx)>=0?1:-1;dx+=ex/q*w+-dz*sd*w*.9;dz+=ez/q*w+dx*sd*w*.9}};
    push(P.x,P.z,1.7,1.5);if(a.d<45)for(const b of walkers)if(b!==a&&b.on&&b.lead!==a&&Math.abs(b.x-a.x)<1.3&&Math.abs(b.z-a.z)<1.3)push(b.x,b.z,1.1,.9);
    const f=Math.atan2(dx,dz);a.face+=angle(a.face,f)*Math.min(1,dt*4.5);const near=Math.hypot(P.x-a.x,P.z-a.z);let v=a.v0;if(near<.75)v=0;a.speed=lerp(a.speed,v,Math.min(1,dt*4));a.x+=Math.sin(a.face)*a.speed*dt;a.z+=Math.cos(a.face)*a.speed*dt;a.anim=a.speed<.12?'idle':a.upper?'walk+'+a.upper:'walk';
    if(a.person){const yaw=near<5?angle(a.face,Math.atan2(P.x-a.x,P.z-a.z)):0;a.person.lookAt(near<5&&Math.abs(yaw)<1.4&&!a.upper?yaw*.8:0)}
    if(a.d<30&&a.person&&(a.chk=(a.chk||0)+dt)>.12){a.chk=0;const q={x:a.x,z:a.z};const hx=a.x,hz=a.z;if(W.physics.resolve(q,a.y,.28)){a.x=q.x;a.z=q.z;a.jam=(a.jam||0)+1}else a.jam=Math.max(0,(a.jam||0)-1);if(a.jam>5){a.jam=0;a.tries=(a.tries||0)+1;if(a.tries%3===0){const t=a.from;a.from=a.to;a.to=t;a.side*=-1;a.slim=0}else a.slim=1}if((a.trk=(a.trk||0)+1)%12===0){if(a.speed>.5&&a.ox!==undefined&&Math.hypot(a.x-a.ox,a.z-a.oz)<.35){a.slim=1;const t=a.from;a.from=a.to;a.to=t;a.side*=-1}a.ox=a.x;a.oz=a.z}}
    step(a)}
  const step=a=>{const y=a.d<90?W.physics.ground(a.x,a.z,Math.max(a.y,W.terrain.height(a.x,a.z))+.1,.5):W.terrain.height(a.x,a.z);a.y=Math.max(lerp(a.y,y,.5),y-.02)};
  // ---- fill up or thin out
  W.onUpdate(()=>{if(!W.ready)return;const rain=W.weather.rain>.3?.5:1,want=Math.round(N()*busy(W.time.h)*rain);let live=0;for(const a of walkers)if(a.on)live++;
    if(live<want){let a=walkers.find(q=>!q.on&&!q.lead);if(!a){a=walker();if(rnd()<.2){a.upper='phone';a.hold='phone'}else if(rnd()<.12){a.upper='call';a.hold='phone'}}
      if(place(a,W.elapsed>3)){a.on=true;a.d=Math.hypot(a.x-W.player.pos.x,a.z-W.player.pos.z);if(!a.group&&a.group!==0){const r=rnd();a.group=r<.24?1:r<.32?2:0;for(let i=0;i<a.group;i++){const b=walker({speed:a.v0});b.lead=a;b.gapF=-.1-i*.35;b.gapL=(i?-1:1)*.78;b.mate=true;a.mates=(a.mates||[]).concat(b)}}for(const b of a.mates||[]){b.lead=a;b.on=true;const t=ahead([a.x,0,a.z],a.face,b.gapF,b.gapL);b.x=t[0];b.z=t[2];b.y=a.y}}}
    else if(live>want+3){const a=walkers.find(q=>q.on&&!q.lead&&q.d>60);if(a){a.on=false;for(const b of a.mates||[])b.on=false}}},{every:.12});
  for(const a of walkers)a.when=()=>a.on;
  const add0=C.add;const wrap=a=>{a.when=()=>a.on;return a};const w0=walkers.push.bind(walkers);walkers.push=a=>w0(wrap(a));
  // ---- people with a fixed place
  onReady(W,()=>{
    const y=(x,z)=>W.terrain.height(x,z),day=(a,b)=>()=>W.time.h>=a&&W.time.h<b&&W.weather.rain<.5;
    const group=(x,z,n,o={})=>{const r=.62+n*.09,f0=rnd()*6.28;for(let i=0;i<n;i++){const f=f0+i/n*Math.PI*2,px=x+Math.sin(f)*r,pz=z+Math.cos(f)*r;C.add({pos:[px,y(px,pz),pz],face:f+Math.PI,anim:rnd()<.3?'fold+talk':'idle+talk',near:85,when:o.when||day(8,22),...o})}};
    // friends chatting where people really meet
    group(-352,150,4,{when:day(16.5,21)});group(60,30,3);group(96,46,4);group(52,-166,3);group(-18,60,3,{when:day(11,20)});group(118,-150,3);group(226,60,4,{when:day(9,18)});group(330,-60,3);group(228,232,4,{when:day(9,18)});group(356,372,3,{when:day(16,23)});group(520,640,4,{when:day(16,23)});group(700,690,3,{when:day(16,23)});group(300,930,3,{when:day(16,23)});group(-470,150,3,{when:day(16,21.5)});group(60,430,3,{when:day(6,20)});
    // guards at the gates, day and night
    for(const[x,z,f,an,ho]of[[-158,-512,2.6,'idle',null],[-146,-524,2.4,'behind',null],[18.5,-96,-1.6,'behind',null],[-15,-2,-1.57,'idle',null]]){const a=C.add({pos:[x,y(x,z),z],face:f,role:'guard',anim:an,hold:ho,near:110,pri:1});a.update=(q,dt)=>{const P=W.player.pos,d=Math.hypot(P.x-q.x,P.z-q.z);q.person?.lookAt(d<9?angle(q.face,Math.atan2(P.x-q.x,P.z-q.z)):0)}}
    // one guard in or beside every cabin at the gates of hostels and departments
    for(const s of W.anchors.guards||[]){const a=C.add({pos:s.pos,face:s.face,role:'guard',anim:'idle',near:80});a.update=q=>{const P=W.player.pos,d=Math.hypot(P.x-q.x,P.z-q.z);q.person?.lookAt(d<7?angle(q.face,Math.atan2(P.x-q.x,P.z-q.z)):0)}}
    // gardeners in the front garden and by the lawns
    for(const[x,z,f,an,ho]of[[-70,-62,.6,'water','hose'],[-98,-78,2.4,'squat',null],[-36,-30,3.6,'sweep','broom'],[70,24,1.2,'water','hose'],[290,-100,2,'sweep','broom'],[-430,120,.4,'sweep','broom']])C.add({pos:[x,y(x,z),z],face:f,role:'gardener',anim:an,hold:ho,when:day(6.5,17.5),near:90});
    // children of the staff quarters: catch with a parent watching, evenings and holidays
    for(const[x,z,n]of[[-446,22,4],[-346,176,4],[338,938,3],[20,-128,3],[-470,136,3]]){const m={x,z,t:0,who:0,b:null},K=[];for(let i=0;i<n;i++){const f=i/n*6.283,a=C.add({pos:[x+Math.sin(f)*3,y(x,z),z+Math.cos(f)*3],face:f+Math.PI,role:'child',anim:'idle',near:85,when:day(15.5,19.4)});a.f0=f;a.sp=.6+rnd()*.5;a.lap=rnd()*9;K.push(a);
        a.update=(q,dt)=>{if(q.talking)return;q.lap-=dt;if(q.lap<0){q.lap=2.2+rnd()*5;q.go=rnd()<.62;q.tf=rnd()*6.283;q.tr=1.2+rnd()*3.6;q.act=['idle+cheer','idle+clap','idle+laugh','idle+wave','idle'][rnd()*5|0]}const tx=x+Math.sin(q.tf||q.f0)*(q.tr||3),tz=z+Math.cos(q.tf||q.f0)*(q.tr||3),dx=tx-q.x,dz=tz-q.z,d=Math.hypot(dx,dz);if(q.go&&d>.35){const v=2.6*q.sp+.9,w=q.face+angle(q.face,Math.atan2(dx,dz))*Math.min(1,dt*6);q.face=w;q.speed=v;q.anim=v>2.4?'run':'walk';const o={x:q.x+Math.sin(w)*v*dt,z:q.z+Math.cos(w)*v*dt};W.physics.resolve(o,q.y,.24);q.x=o.x;q.z=o.z}else{q.speed=0;q.anim=q.act||'idle';q.face+=angle(q.face,Math.atan2(x-q.x,z-q.z))*Math.min(1,dt*4)}q.y=lerp(q.y,W.physics.ground(q.x,q.z,q.y+.1,.5),.4)}}
      C.add({pos:[x+5,y(x+5,z+2),z+2],face:-1.9,role:'elder',anim:'fold',near:85,when:day(15.5,19.4)});C.add({pos:[x+5.6,y(x+5.6,z+2.9),z+2.9],face:-2.2,look:()=>({model:'f8',topTint:['#7b1f2b','#1f8a8a','#d8922f','#5b3f7a'][rnd()*4|0],height:1.58,skinTone:'#a8714b'}),anim:'idle+talk',near:85,when:day(15.5,19.4)})}
    // benches and steps near the canteen, LRC and hostels
    sitters(W,C,rnd,day)});
  W.crowd={walkers,busy}}
/** Students on seats that builders gave us, a few of them, never where the player wants to sit first. */
function sitters(W,C,rnd,day){const put=(name,share,anims,o={})=>{const l=spots(W,name);l.forEach((s,i)=>{if(i%7===0||rnd()>share)return;const[an,ho]=anims[rnd()*anims.length|0];const a=C.add({pos:s.pos,face:s.face,anim:an,hold:ho,near:45,seat:s.seat,when:o.when,spot:s,quiet:o.quiet});s.taken=a})};
  put('library.seats',.38,[['sit+read','book'],['sit+write',['notebook','pen']],['sit+phone','phone'],['sit+read','book']],{when:day(9,22)});
  put('classroom.seats',.45,[['sit+write',['notebook','pen']],['sit',null],['sit+write',['notebook','pen']]],{when:day(9,17.2)});
  put('lhc.seats',.4,[['sit+write',['notebook','pen']],['sit',null],['sit+write',['notebook','pen']],['sit+phone','phone']],{when:day(8.5,18)});
  put('amul.seats',.4,[['sit+drink','chai'],['sit+talk',null],['sit+phone','phone']],{when:day(9,22.5)});
  put('steps.seats',.09,[['sit+talk',null],['sit',null],['sit+phone','phone']],{when:day(6.5,19.5)});
  put('canteen.seats',.42,[['sit+eat',['samosas','bite']],['sit+talk',null],['sit+drink','chai'],['sit+eat',['poha','bite']]],{when:day(8.5,21)});
  put('mess.seats',.34,[['sit+eat','bite'],['sit+eat','bite'],['sit+talk',null]],{when:()=>{const h=W.time.h;return h>7.4&&h<9.6||h>12&&h<14.4||h>19.2&&h<21.6}});
  put('oat.seats',.2,[['sit+talk',null],['sit+phone','phone']],{when:day(16.5,19)});
  put('auditorium.seats',.12,[['sit',null],['sit+clap',null]],{when:day(17,21)});
  put('bench',.4,[['sit+phone','phone'],['sit+talk',null],['sit+read','book']],{when:day(7,21.5)})}
