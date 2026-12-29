// Cricket: face one over. Watch the ball, press Space just before it arrives.
import * as THREE from 'three';
import {play,frame,go,turn} from './l_game.js';
import {V3,did,best,clamp,lerp,rng,angle,gameCam,Ball} from './l_cast.js';
export function cricket(W,site){// site:{title,id,a:[batting stumps],b:[bowling stumps],R boundary}
  const F=frame(site.a,Math.atan2(site.b[0]-site.a[0],site.b[2]-site.a[2])),Z=Math.hypot(site.b[0]-site.a[0],site.b[2]-site.a[2]),R=site.R,h=(x,z,o)=>{const p=F.L(x,0,z,o);p.y=W.physics.ground(p.x,p.z,site.a[1]+1,1);return p};
  const P=W.player,mid=F.L(0,0,Z/2),STAND=[.46,1.25],HITZ=1.95,cam=gameCam(W),eye=V3(0,0,0),look=V3(0,0,0);let ball,S;
  const FIELD=[[-24,34],[22,40],[34,12],[-32,4],[-13,-16],[12,58]].map(p=>[p[0]*Math.min(1,R/62),p[1]*Math.min(1,R/62)]);
  const G=play(W,{id:site.id,title:site.title,start:'0 runs',button:'Swing',hint:'Space: swing just before the ball reaches you, A D: aim, W: loft it, S: play safe, Esc: stop',
    setup(g){const p=h(STAND[0],STAND[1]);P.pos.copy(p);P.facing=F.face;P.anim='batStance';P.avatar.hold?.('bat');const N=(x,z,o)=>{const q=h(x,z);return g.person({pos:[q.x,q.y,q.z],face:F.face+Math.PI,...o})};
      g.bowler=N(-.9,Z+13,{anim:'idle',hold:'cricketball',seed:.21});g.keeper=N(0,-7,{face:F.face,anim:'keeper',seed:.53});g.non=N(1.6,Z-1.6,{hold:'bat',anim:'idle',seed:.77});g.ump=N(1.2,Z+2,{role:'faculty',anim:'behind',seed:.4});g.f=FIELD.map((q,i)=>{const a=N(q[0],q[1],{anim:'ready',seed:.1+i*.147});a.home=[a.x,a.z];a.face=Math.atan2(p.x-a.x,p.z-a.z);return a});
      ball=g.add(W.people.thing('cricketball'));ball.visible=false;g.b=new Ball(W,ball,.037,{e:.52,roll:.28,drag:.0035,walls:false,sound:'bat'});g.b.sound='land';S={runs:0,n:0,out:0,state:'wait',t:1.4,log:[]};P.cam.pitch=.1},
    camera(g,dt){const p=P.pos;if(S.state==='hit'||S.state==='done'&&S.follow){F.L(STAND[0]*.2,3.2,-3.4,eye);eye.y+=.0;look.copy(ball.position);if(S.state==='done')look.y+=0;cam(dt,eye,look,4);return}F.L(-1.05,2.02,-2.7,eye);const q=F.L(-.15,1.15,Z*.7,look);cam(dt,eye,q,6)},
    update(g,dt,I){const A=P.avatar;P.speed=0;P.anim='batStance';S.t-=dt;const b=g.bowler,rel=h(-.55,Z-.6);
      for(const a of g.f)if(S.state!=='hit'){if(go(a,a.home[0],a.home[1],3,dt)){a.anim='ready';a.speed=0;a.face+=angle(a.face,Math.atan2(P.pos.x-a.x,P.pos.z-a.z))*Math.min(1,dt*4)}else{a.anim='run';a.face=Math.atan2(a.home[0]-a.x,a.home[1]-a.z)}a.y=W.physics.ground(a.x,a.z,a.y+.5)}
      if(S.state==='wait'){if(S.n>=6&&S.t<=0)return finish(g);const s=h(-.9,Z+13);b.anim=go(b,s.x,s.z,3.4,dt)?'idle':'walk';b.face=b.anim==='idle'?F.face+Math.PI:Math.atan2(s.x-b.x,s.z-b.z);if(S.t<=0&&b.anim==='idle'){S.state='run';b.person?.hold('cricketball')}}
      else if(S.state==='run'){b.face=F.face+Math.PI;b.anim='run';if(go(b,rel.x+Math.sin(F.face)*1.0,rel.z+Math.cos(F.face)*1.0,5.6,dt)){S.state='bowl';b.anim='idle';b.speed=0;b.person?b.person.play('bowl',.72,{hit:.56,onHit:()=>release(g),then:'idle'}):release(g)}}
      else if(S.state==='fly'||S.state==='missed')fly(g,dt,I);else if(S.state==='hit')field(g,dt);else if(S.state==='done'){g.b.step(dt);if(S.t<=0){S.state='wait';S.follow=false;S.t=.5;ball.visible=false}}
      if(S.state==='over'&&(g.act(I))){S.runs=S.n=S.out=0;S.log=[];S.state='wait';S.t=.6;g.say('0 runs','New over')}
      if((S.state==='fly')&&S.swing===undefined&&g.act(I))swing(g,I);g.tap=false},
    end(){}});
  const line=()=>S.log.join('  ');
  function release(g){if(g.over)return;const r=Math.random,b=g.bowler;b.person?.hold(null);const p=b.person?b.person.where('handR',V3(0,0,0)):h(-.55,Z-.6);if(!b.person)p.y+=2;ball.position.copy(p);ball.visible=true;S.n++;S.swing=undefined;S.state='fly';const sp=lerp(14.5,19,r()),lx=-.12+(r()-.5)*.34,len=lerp(4.6,8.2,r());S.line=lx;const land=h(lx*.6-.1,HITZ+len);const d=Math.hypot(land.x-p.x,land.z-p.z),t=d/sp;g.b.v.set((land.x-p.x)/t,(land.y+.037-p.y)/t+4.9*t,(land.z-p.z)/t);g.b.o.floor=undefined;S.bounced=false;S.turn=(r()-.5)*.9;g.sound('whoosh',p,.4)}
  const local=V3(0,0,0);
  function fly(g,dt){const b=g.b;b.step(dt);F.back(ball.position,local);if(!S.bounced&&local.z<HITZ+9&&b.v.y>0){S.bounced=true;const q=F.L(1,0,0).sub(F.L(0,0,0));b.v.addScaledVector(q,S.turn);b.v.multiplyScalar(.93)}
    const vz=-(b.v.x*Math.sin(F.face)+b.v.z*Math.cos(F.face));S.arr=(local.z-HITZ)/Math.max(4,vz);
    if(S.swing!==undefined){S.swing-=dt;if(S.swing<=0&&!S.used){S.used=true;contact(g)}}
    if(S.state==='hit')return;
    if(local.z<.06&&!S.past){S.past=true;const bold=Math.abs(local.x)<.17&&local.y<.78;if(bold){S.out++;S.log.push('W');g.sound('bat',null,.8);g.b.v.multiplyScalar(-.18);end(g,'Bowled!',2.2)}else{S.log.push('0');end(g,S.swing===undefined?'Left alone':'Missed it',1.6)}}}
  function swing(g,I){const t=S.arr,want=.17,err=t-want;S.err=err;S.aim=I.mx||0;S.loft=I.my>.3;S.safe=I.my<-.3;S.past=false;S.used=false;const hit=Math.abs(err)<(S.safe?.2:.155)&&t>-.02;S.swing=hit?Math.max(.02,t):.2;S.hitting=hit;const A=P.avatar;if(A.anim){A.anim.shotDir=S.aim?-S.aim*.8:clamp(-err*4,-.8,.8)}A.play?.('bat',clamp(S.swing/.56,.24,.7),{hold:.35,then:'batStance'})}
  function contact(g){if(!S.hitting)return;const e=Math.abs(S.err),q=clamp(1-e/(S.safe?.22:.155),0,1),r=Math.random;S.q=q;const early=S.err>0;/* early: to the leg side (left as seen by the batter) */let dir=-(S.aim*.95)+(S.aim?0:clamp(S.err*7,-1,1)*(early?1:1))+(r()-.5)*.35;let pw=S.safe?lerp(3,8,q):lerp(9,33,Math.pow(q,.85))*(.92+r()*.16),el=S.safe?-.02:S.loft?lerp(.38,.62,r()):lerp(.02,.16,r());if(q<.3&&!S.safe){pw=6+r()*6;el=r()<.5?.55:.05;dir=(r()<.5?-1:1)*(1.9+r()*.7)}
    F.L(-.0,.72,HITZ,ball.position);ball.position.x+=0;const a=F.face+dir;g.b.v.set(Math.sin(a)*Math.cos(el)*pw,Math.sin(el)*pw+.6,Math.cos(a)*Math.cos(el)*pw);g.sound('bat',ball.position,lerp(.4,1,q));S.state='hit';S.ht=0;S.air=true;S.follow=true;S.nd=undefined;for(const a of g.f)a.d0=0}
  function field(g,dt){const b=g.b,p=ball.position;S.ht+=dt;const y0=b.v.y;b.step(dt);if(y0<0&&b.v.y>0||b.v.y===0)S.air=false;const d=Math.hypot(p.x-mid.x,p.z-mid.z);
    if(d>R){const n=S.air?6:4;S.runs+=n;S.log.push(n);g.sound('cheer',null,n===6?1:.7);for(const a of [...g.f,g.non])a.person?.play('cheer',1.4);return end(g,n===6?'Six!':'Four!',2.6)}
    let bst=null,bt=1e9;for(const a of g.f){// who gets there first
      let t=0;for(t=.2;t<5;t+=.35){const fx=p.x+b.v.x*t*(1-.09*t*(S.air?0:1.2)),fz=p.z+b.v.z*t*(1-.09*t*(S.air?0:1.2));if(Math.hypot(fx-a.x,fz-a.z)<5.6*t+.6){a.tx=fx;a.tz=fz;break}}a.t=t;if(t<bt){bt=t;bst=a}}
    for(const a of g.f){if(a===bst){go(a,a.tx,a.tz,6,dt);a.anim='run';a.face+=angle(a.face,Math.atan2(p.x-a.x,p.z-a.z))*Math.min(1,dt*8);a.y=W.physics.ground(a.x,a.z,a.y+.5);const q=Math.hypot(p.x-a.x,p.z-a.z);if(q<1.15&&p.y-a.y<2.2){a.speed=0;if(S.air&&S.ht>.35){if(Math.random()<.72){S.out++;S.log.push('W');ball.visible=false;a.person?.play('cheer',1.5);g.sound('cheer',null,.5);return end(g,'Caught!',2.4)}S.air=false;b.v.multiplyScalar(.15)}else{const n=S.ht<1.5?0:S.ht<3.1?1:S.ht<4.8?2:3;S.runs+=n;S.log.push(n);a.person?.play('throw',.7);b.v.copy(V3(P.pos.x-p.x,0,P.pos.z-p.z).setLength(13));b.v.y=5;return end(g,n?n+(n>1?' runs':' run'):'Straight to a fielder',1.8)}}}else{a.anim='ready';a.speed=0;a.face+=angle(a.face,Math.atan2(p.x-a.x,p.z-a.z))*Math.min(1,dt*5)}}
    if(S.ht>9||b.v.length()<.25&&S.ht>1){const n=S.ht>5?3:S.ht>3?2:1;S.runs+=n;S.log.push(n);end(g,n+' runs',1.6)}}
  function end(g,txt,t){S.state='done';S.t=t;g.say(txt,'Runs '+S.runs+(S.out?', wickets '+S.out:'')+' · Ball '+S.n+' of 6 · '+line())}
  function finish(g){S.state='over';const rec=best(site.id,S.runs);if(S.runs>0||S.n)did(W,site.id,'Batted an over of cricket');g.say(S.runs+(S.out?' for '+S.out:' runs'),(rec?'Your best over. ':'Best '+best(site.id)+'. ')+'Space for another over, Esc to stop');W.audio.play('whistle',{vol:.4})}
  G.S=()=>S;return G}
