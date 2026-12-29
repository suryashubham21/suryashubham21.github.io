// Racket sports against one opponent: badminton, table tennis and tennis share this rally engine.
import * as THREE from 'three';
import {play,frame,turn} from './l_game.js';
import {V3,did,best,clamp,lerp,gameCam} from './l_cast.js';
const KIND={
  badminton:{title:'Badminton',hw:2.55,hl:6.5,net:1.55,ball:'shuttle',hold:'shuttler',reach:1.75,sp:4.4,to:7,far:.72,near:.25,v:9,apex:2.1,back:4.1,snd:'racket',cam:[0,2.9,4.2]},
  tennis:{title:'Tennis',hw:3.9,hl:11.6,net:.95,ball:'tennisball',hold:'racket',reach:2.1,sp:6.4,to:4,far:.72,near:.38,v:15,apex:1.1,back:12.4,bounce:.34,snd:'racket',cam:[0,3.1,5.2]},
  tt:{title:'Table tennis',hw:.7,hl:1.3,net:.93,floor:.76,ball:'ttball',hold:'paddle',reach:.95,sp:2.8,to:7,far:.8,near:.45,v:4.6,apex:.22,back:1.95,bounce:.3,snd:'ttball',cam:[0,1.95,1.7],fixZ:true}};
export function rally(W,kind,site){const K=KIND[kind],P=W.player,F=frame(site.pos,site.face||0),q0=F.back(P.pos),sd=q0.z>=0?1:-1,FL=K.floor||0,cam=gameCam(W),e=V3(0,0,0),l=V3(0,0,0),b=V3(0,0,0),tmp=V3(0,0,0);let S;
  const T15=['0','15','30','40','Game'],txt=()=>kind==='tennis'?T15[S.me]+' : '+T15[S.op]:S.me+' : '+S.op;
  const at=(s,t,o)=>{if(t<s.T||!s.c){const u=clamp(t/s.T,0,1),h=kind==='badminton'?1-Math.pow(1-u,1.55):u;return o.set(lerp(s.a.x,s.b.x,h),lerp(s.a.y,s.b.y,u)+4*s.h*u*(1-u),lerp(s.a.z,s.b.z,h))}const u=(t-s.T)/s.T2;return o.set(lerp(s.b.x,s.c.x,u),s.b.y+4*s.h2*u*(1-u)*(1-u*.12),lerp(s.b.z,s.c.z,u))};
  function shot(by,a,q,aim,power=0){// q quality 0..1
    const dir=by==='me'?-sd:sd,r=Math.random;let z=dir*K.hl*lerp(K.far,K.near,by==='me'?clamp(.3-aim.z*.7,0,1):r()*.8),x=by==='me'?aim.x*dir*-1*K.hw*.82+(r()-.5)*.5*K.hw*(1-q*.6):clamp((r()-.5)*2*K.hw*.86,-K.hw,K.hw);
    const out=q<.12&&r()<.7;if(out){if(r()<.5)z=dir*(K.hl+.5+r());else x=(x<0?-1:1)*(K.hw+.4+r()*.5)}const s={by,a:a.clone(),b:V3(x,FL+.02,z),t:0,out,hit:false};const d=Math.hypot(s.b.x-a.x,s.b.z-a.z);s.T=Math.max(.42,d/(K.v*(1+power*.75)));s.h=Math.max(.05,K.apex*(1-power*.92)*(d/(2*K.hl)));
    for(let i=0;i<24;i++){const u=clamp((0-a.z)/(s.b.z-a.z),0,1);let uu=u;if(kind==='badminton')uu=1-Math.pow(1-u,1/1.55);at(s,uu*s.T,tmp);if(tmp.y>K.net+(kind==='tt'?.07:.16)||q<.05)break;s.h+=kind==='tt'?.03:.12}
    s.net=q<.05&&r()<.6;
    if(K.bounce){const k=kind==='tt'?.62:.55,v=V3(s.b.x-a.x,0,s.b.z-a.z).multiplyScalar(k);s.c=s.b.clone().add(v);s.c.y=kind==='tt'?0:.02;s.T2=s.T*k*1.5;s.h2=kind==='tt'?.2:.95+power*.25;s.ts=s.T+s.T2*(kind==='tt'?.42:.45)}
    else{s.T2=0;s.ts=s.T*.8;for(let t=s.T;t>0;t-=.03){if(at(s,t,tmp).y>(power>.4?1.1:1.75)){s.ts=t;break}}}
    s.p=at(s,s.ts,V3(0,0,0));S.s=s;S.n++;S.swung=0;S.contact=0;W.audio.play(kind==='tt'?'bat':'racket',{pos:F.L(a.x,a.y,a.z,tmp).toArray(),vol:kind==='tt'?.35:.7,rate:kind==='tt'?2:1});return s}
  function point(g,who,why){if(S.dead)return;S.dead=1.5;S[who]++;S.serve=who;g.say(txt(),why);if(who==='me')g.sound('clap',null,.5);const need=K.to;if(S[who]>=need){S.over=true;if(who==='me'){g.sound('cheer',null,.8);P.avatar.play?.('cheer',1.6)}did(W,kind,'Played '+K.title.toLowerCase());const r=best('rally.'+kind,S.long);g.say(txt(),(who==='me'?'You win. ':'Good fight. ')+'Longest rally '+S.long+(r?', your best':'')+'. Space to play again')}}
  const G=play(W,{id:kind,title:K.title,start:'0 : 0',button:'Hit',hint:'A D W S: move, Space: hit when the '+(kind==='badminton'?'shuttle':'ball')+' reaches you, hold A or D to aim, Esc: stop',
    setup(g){S={me:0,op:0,x:0,z:sd*K.back*(K.fixZ?1:.8),ox:0,oz:-sd*K.back*(K.fixZ?1:.8),serve:'me',s:null,n:0,long:0,dead:0,wait:.6,sv:0};P.avatar.hold?.(K.hold);g.op=g.person({pos:F.L(0,0,S.oz).toArray(),face:F.face+(sd>0?0:Math.PI),anim:'ready',hold:K.hold,seed:.47});g.m=g.ball(K.ball);g.r=g.ring(kind==='tt'?.3:.55);g.say('0 : 0','Space to serve')},
    camera(g,dt){F.L(S.x*.55,K.cam[1],S.z+sd*K.cam[2],e);F.L(S.x*.12,kind==='tt'?.75:1.1,-sd*K.hl*.35,l);cam(dt,e,l,7)},
    update(g,dt,I){const mv=Math.hypot(I.mx,I.my),s=S.s,inc=s&&s.by==='op'&&!S.dead;let vx=I.mx*sd,vz=K.fixZ?0:-I.my*sd;
      if(inc){const dx=s.p.x+sd*.38-S.x,dz=s.p.z+sd*.25-S.z,d=Math.hypot(dx,dz);if(d>.12){const k=mv>.1?.25:.62;vx+=dx/d*k;if(!K.fixZ)vz+=dz/d*k}}const vl=Math.hypot(vx,vz),lim=vl>1?1/vl:1;vx*=lim*K.sp;vz*=lim*K.sp;S.x=clamp(S.x+vx*dt,-K.hw-(K.fixZ?.7:1.2),K.hw+(K.fixZ?.7:1.2));S.z=K.fixZ?sd*K.back:sd*clamp(sd*(S.z+vz*dt),.7,K.hl+2);
      F.L(S.x,0,S.z,P.pos);P.facing=F.face+(sd>0?Math.PI:0);P.anim='ready';P.speed=lerp(P.speed,Math.hypot(vx,vz)*.8,Math.min(1,dt*10));
      const act=g.act(I),A=P.avatar;
      // opponent
      const o=g.op;let tx=0,tz=-sd*K.back*(K.fixZ?1:.72);if(s&&s.by==='me'&&!S.dead){tx=s.p.x-sd*.38;tz=K.fixZ?tz:s.p.z-sd*.25}const dx=tx-S.ox,dz=tz-S.oz,d=Math.hypot(dx,dz),os=Math.min(d/dt,K.sp*.86);if(d>.03){S.ox+=dx/d*os*dt;S.oz+=dz/d*os*dt}const w=F.L(S.ox,0,S.oz,tmp);o.x=w.x;o.y=w.y;o.z=w.z;o.speed=os*.7;o.anim='ready';o.face=F.face+(sd>0?0:Math.PI);
      if(S.over){if(act){Object.assign(S,{me:0,op:0,over:false,dead:0,s:null,wait:.5,serve:'me',long:0});g.say('0 : 0','Space to serve')}hold(g);return}
      if(S.dead){S.dead-=dt;if(s){s.t+=dt;if(s.t<s.T+s.T2)at(s,s.t,b);else b.y=Math.max(kind==='tt'?0:.03,b.y-dt*3);show(g)}g.r.visible=false;if(S.dead<=0){S.dead=0;S.s=null;S.n=0;S.wait=.5;g.say(txt(),S.serve==='me'?'Space to serve':'')}return}
      if(!s){S.wait-=dt;hold(g);if(S.serve==='me'){if(act&&S.wait<=0&&!S.sv){S.sv=kind==='tennis'?.52:.22;A.play?.(kind==='tennis'?'serve':'swing',kind==='tennis'?.78:.4,{then:'ready'})}if(S.sv){S.sv-=dt;if(S.sv<=0){S.sv=0;shot('me',V3(S.x-sd*.25,kind==='tennis'?2.3:FL+.35,S.z-sd*.3),.8,{x:I.mx*.6,z:.2})}}}else if(S.wait<-.8){S.wait=9;o.person?.play(kind==='tennis'?'serve':'swing',kind==='tennis'?.78:.4,{hit:.6,then:'ready',onHit(){if(!g.over&&!S.s)shot('op',V3(S.ox+sd*.25,kind==='tennis'?2.2:FL+.35,S.oz+sd*.3),.9,{x:0,z:0})}})}return}
      s.t+=dt;at(s,Math.min(s.t,s.T+s.T2),b);if(K.bounce&&!s.bn&&s.t>=s.T){s.bn=true;if(s.out)return point(g,s.by==='me'?'op':'me',s.by==='me'?'Out':'Their shot is out');g.sound(kind==='tt'?'bat':'bounce',F.L(b.x,b.y,b.z,tmp),.4)}
      if(s.net&&b.z*s.a.z<=0){b.z=s.a.z*.02;s.T=.01;return point(g,s.by==='me'?'op':'me','Into the net')}show(g);
      if(inc){g.r.visible=true;F.L(s.p.x+sd*.3,.03,s.p.z+sd*.2,g.r.position);const k=clamp(Math.abs(s.ts-s.t)/1.1,0,1);g.r.scale.setScalar((kind==='tt'?.22:.42)+k*.9);g.r.material.color.set(Math.abs(s.ts-s.t-.13)<.12?'#7be08a':'#ffb43a');
        if(act&&!S.contact&&W.elapsed-S.swung>.35){S.swung=W.elapsed;const back=(b.x-S.x)*sd<-.05;if(A.anim)A.anim.back=back&&s.p.y<1.9;const hi=s.p.y>1.85&&kind==='badminton';A.play?.(hi?'smash':'swing',.34,{then:'ready'});const er=Math.abs(s.ts-(s.t+.13)),d=Math.hypot(s.p.x-S.x,s.p.z-S.z);if(er<.3&&d<K.reach)S.contact={t:.13,q:clamp(1-er/.3,0,1)*clamp(1.25-d/K.reach*.6,0,1),x:I.mx,z:I.my};else g.say(txt(),er>=.3?(s.ts>s.t+.13?'Too early':'Too late'):'Too far away')}
        if(S.contact){S.contact.t-=dt;if(S.contact.t<=0){const c=S.contact;const smash=kind==='badminton'&&b.y>1.6&&c.q>.6&&c.z<=.2;g.say(txt(),smash?'Smash!':c.q>.75?'Clean hit':'');shot('me',b,c.q,{x:c.x,z:c.z},smash?.75:c.q>.8?.35:0);S.long=Math.max(S.long,S.n)}}}
      else{g.r.visible=false;if(!s.dec&&s.t>=s.ts-.14){s.dec=1;const d=Math.hypot(s.p.x-S.ox,s.p.z-S.oz),fast=s.T<.62?.2:0,p=clamp(.94-S.n*.012-Math.max(0,d-K.reach*.6)*.5-fast,.12,.96);s.ok=!s.out&&d<K.reach*1.15&&Math.random()<p;if(d<K.reach*1.6)o.person?.play(s.p.y>1.85&&kind==='badminton'?'smash':'swing',.36,{then:'ready'})}
        if(s.ok&&s.t>=s.ts){shot('op',b,.4+Math.random()*.6,{x:0,z:0},Math.random()<.18?.4:0);S.long=Math.max(S.long,S.n);return}}
      if(S.s===s&&s.t>=(K.bounce?s.T+s.T2*(kind==='tt'?1:.98):s.T)){if(s.by==='op')point(g,s.out?'me':'op',s.out?'Out':'Missed');else point(g,s.out?'op':'me',s.out?'Out':'Point!')}},
    end(){}});
  function show(g){F.L(b.x,b.y,b.z,g.m.position);g.m.visible=true;if(kind==='badminton'&&S.s){const s=S.s,z=s.b.z-s.a.z;g.m.rotation.set(z>0?-Math.PI/2:Math.PI/2,0,0)}}
  function hold(g){const w=S.serve==='me'&&P.avatar.where?P.avatar.where('handL',tmp):S.serve==='op'&&g.op.person?g.op.person.where('handL',tmp):null;if(w){g.m.position.copy(w);g.m.position.y+=.06;g.m.visible=true}g.r.visible=false}
  G.S=()=>S;return G}
