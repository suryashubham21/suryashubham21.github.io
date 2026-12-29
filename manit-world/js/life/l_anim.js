// Procedural animation. Every pose is a set of goals (hips, spine, feet, hands); two-bone inverse kinematics turns the goals into joint angles,
// so feet stay planted while walking and hands really reach cups, bats and handlebars.
import * as THREE from 'three';
import {clamp,lerp,smooth} from '../core/util.js';
import {B,PARENT} from './l_body.js';
const Q=THREE.Quaternion,V=THREE.Vector3,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,PI=Math.PI;
const e=new THREE.Euler(0,0,0,'YXZ'),q0=new Q(),q1=new Q(),v0=new V(),v1=new V(),bx=new V(),by=new V(),bz=new V(),m4=new THREE.Matrix4(),X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1);
const eul=(q,r)=>q.setFromEuler(e.set(r[0],r[1],r[2]));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},seg=(t,a,b)=>clamp((t-a)/(b-a),0,1),pulse=(t,a,b,c,d)=>ease(seg(t,a,b))*(1-ease(seg(t,c,d)));
/** keyed track: key(t,[0,a],[.4,b],[1,c]) with smooth joins; values may be arrays */
const key=(t,...K)=>{if(t<=K[0][0])return K[0][1];for(let i=0;i<K.length-1;i++)if(t<=K[i+1][0]){const u=ease((t-K[i][0])/(K[i+1][0]-K[i][0])),a=K[i][1],b=K[i+1][1];return Array.isArray(a)?a.map((v,k)=>v+(b[k]-v)*u):a+(b-a)*u}return K[K.length-1][1]};
class Goals{constructor(){this.hp=[0,0,0];this.hr=[0,0,0];this.sr=[0,0,0];this.cr=[0,0,0];this.nr=[0,0,0];this.kr=[0,0,0];this.cl=[[0,0,0],[0,0,0]];
    this.legs=[0,1].map(()=>({ik:true,p:[0,0,0],pitch:0,yaw:0,toe:0,pole:[0,0,1],flex:0,abd:0,tw:0,knee:0,ank:0}));this.arms=[0,1].map(()=>({ik:false,p:[0,0,0],space:0,pole:[0,0,-1],rod:null,f:null,pd:null,flex:0,abd:0,tw:0,elb:0,w:[0,0,0]}));this.curl=[.3,.3];this.jaw=0;this.lids=0}}
const S=s=>s?-1:1;
function rest(T,D){T.hp[0]=0;T.hp[1]=.925;T.hp[2]=0;for(const a of[T.hr,T.sr,T.cr,T.nr,T.kr,T.cl[0],T.cl[1]])a[0]=a[1]=a[2]=0;for(let s=0;s<2;s++){const l=T.legs[s];l.ik=true;l.p[0]=S(s)*D.hp*1.12;l.p[1]=.085;l.p[2]=0;l.pitch=0;l.yaw=S(s)*.13;l.toe=0;l.pole[0]=S(s)*.12;l.pole[1]=0;l.pole[2]=1;arm(T,s,.03,D.f?.09:.13,.05,.2);T.curl[s]=.34}T.jaw=0;T.lids=0}
/** arm by angles: flex forward, abd outwards, tw twist, elb elbow */
function arm(T,s,flex,abd,tw,elb,w){const a=T.arms[s];a.mark=true;a.ik=false;a.flex=flex;a.abd=abd;a.tw=tw;a.elb=elb;a.rod=a.f=a.pd=null;a.w[0]=w?w[0]:0;a.w[1]=w?w[1]:0;a.w[2]=w?w[2]:0}
/** hand to a point. x is measured towards that hand's own side. o: root (space of the feet), pole, rod (direction a held thing points), f+pd (fingers, palm) */
function reach(T,s,x,y,z,o){const a=T.arms[s],k=S(s);a.mark=true;a.ik=true;a.p[0]=k*x;a.p[1]=y;a.p[2]=z;a.space=o?.root?1:0;const p=o?.pole;a.pole[0]=k*(p?p[0]:.5);a.pole[1]=p?p[1]:-.75;a.pole[2]=p?p[2]:-.6;const m=u=>u?[k*u[0],u[1],u[2]]:null;a.rod=m(o?.rod);a.f=m(o?.f);a.pd=m(o?.pd);a.w[0]=a.w[1]=a.w[2]=0;T.curl[s]=o?.curl??.75}
const foot=(T,s,x,y,z,pitch=0,yaw)=>{const l=T.legs[s];l.ik=true;l.p[0]=S(s)*x;l.p[1]=y;l.p[2]=z;l.pitch=pitch;if(yaw!==undefined)l.yaw=S(s)*yaw;return l};
const pole=(l,a,b,c)=>{l.pole[0]=a;l.pole[1]=b;l.pole[2]=c};
// ---------------------------------------------------------------- walking and running
const ANK=.085,BALL=.115,HEEL=.058;
function step(p,duty,A,off,run,o){// where one foot is at moment p of the cycle
  if(p<duty){const s=p/duty,zb=A+off-2*A*s;const hs=run?0:-.34*(1-smooth(0,.16,s)),ho=(run?.95:.8)*Math.pow(smooth(run?.45:.5,1,s),1.35);if(hs<-.005){const z=zb-BALL-HEEL;o.y=ANK*cos(hs)-HEEL*sin(hs);o.z=z+ANK*sin(hs)+HEEL*cos(hs);o.pitch=hs;o.toe=0}else{o.y=ANK*cos(ho)+BALL*sin(ho);o.z=zb+ANK*sin(ho)-BALL*cos(ho);o.pitch=ho;o.toe=-ho*.8}return o}
  const s=(p-duty)/(1-duty),a=step(duty*.99999,duty,A,off,run,FA),b=step(0,duty,A,off,run,FB);const u=s*s*(3-2*s),w=lerp(s,u,.75),lift=run?lerp(.2,.36,run):.055+.05*clamp(A,0,.5);
  o.z=lerp(a.z,b.z,w)-(run?.1*run*sin(PI*s):0);o.y=lerp(a.y,b.y,u)+lift*Math.pow(sin(PI*Math.pow(s,run?.72:.62)),run?1.2:1.5);o.pitch=lerp(a.pitch,b.pitch,smooth(run?.35:.1,run?1:.85,s))+(run?.35*sin(PI*s)*run:0);o.toe=a.toe*(1-smooth(0,.3,s));return o}
const F0={},F1={},FA={},FB={};
function loco(T,A){const sc=A.scale,v=Math.max(0,A.speed)/sc,run=smooth(3.1,4.6,v),w=smooth(.05,.75,v),D=A.D;idle(T,A,1-w);if(w<=0)return;
  const f=lerp(.5+.36*v,1.02+.105*v,run),duty=lerp(lerp(.64,.58,smooth(1,2.6,v)),.36,run);A.freq=f*smooth(0,.35,v);const p=A.phase,Am=v*duty/f/2,off=lerp(.075,.03,run),rn=run>.5?run:0;
  step(p%1,duty,Am,off,rn,F0);step((p+.5)%1,duty,Am,off,rn,F1);const c=cos(TAU*p);// left heel strikes at p=0
  let hy=.925;for(let i=0;i<2;i++){const o=i?F1:F0,l=T.legs[i],wd=lerp(D.hp*1.12,lerp(.055,.03,run),w);l.p[0]=S(i)*wd;l.p[1]=lerp(.085,o.y,w);l.p[2]=lerp(l.p[2],o.z,w);l.pitch=o.pitch*w;l.toe=o.toe*w;l.yaw=S(i)*lerp(.13,.07,w);l.pole[0]=S(i)*.05;l.pole[1]=0;l.pole[2]=1;const pp=(p+i*.5)%1;if(pp<duty){const dz=l.p[2]-.02,R=.806;hy=Math.min(hy,l.p[1]+Math.sqrt(Math.max(.2,R*R-dz*dz))+.035)}}
  const bounce=run*(.035*cos(2*TAU*(p-duty*.5-.25))-.03),target=Math.min(hy,lerp(.925,.90,run))+bounce;A.hipY=A.hipY===undefined?target:lerp(A.hipY,target,A.k(16));T.hp[1]=lerp(.925,A.hipY,w);
  T.hp[0]=w*(1-run*.6)*.018*sin(TAU*(p-.05));T.hp[2]=0;const lean=lerp(.03,.05+.022*Math.min(4,v-3),run)*w;
  T.hr[0]=lean*.6;T.hr[1]=-w*lerp(.10,.13,run)*c;T.hr[2]=w*.045*sin(TAU*(p-.02));T.sr[0]=lean*.6;T.sr[1]=w*.08*c;T.sr[2]=-T.hr[2]*.7;T.cr[0]=lean*.5+w*.02*cos(2*TAU*p);T.cr[1]=w*lerp(.13,.2,run)*c;T.cr[2]=-T.hr[2]*.4;T.nr[1]=-T.cr[1]*.5;T.kr[1]=-(T.hr[1]+T.sr[1]+T.cr[1])*.6;T.kr[0]=-lean*1.1-w*.015*cos(2*TAU*p);
  const amp=lerp(clamp(.16+.2*v,.2,.62),.85,run);for(let i=0;i<2;i++){const g=i?c:-c;// each arm swings against the leg on its side
    arm(T,i,lerp(.03,g*amp+lerp(.02,-.12,run),w),lerp(D.f?.09:.13,lerp(.1,.16,run),w),lerp(.05,.1+run*.25,w),lerp(.2,lerp(.32+.22*Math.max(0,g)*clamp(v/2,0,1),1.65+.25*g,run),w));T.curl[i]=lerp(.34,lerp(.42,.85,run),w)}}
function idle(T,A,w=1){const t=A.t+A.seed*50,D=A.D,b=sin(t*1.55),sh=sin(t*.31+A.seed*9)+.35*sin(t*.83),k=w;T.hp[0]=.026*sh*k;T.hp[1]=.922-.006*Math.abs(sh)*k;T.hr[2]=.035*sh*k;T.hr[1]=.03*sin(t*.23)*k;T.sr[2]=-.03*sh*k;T.cr[0]=(-.02+.012*b)*k;T.cr[1]=.04*sin(t*.37)*k;T.cl[0][2]=.02*b*k;T.cl[1][2]=-.02*b*k;
  const lk=sin(t*.43)+sin(t*.97+2);T.kr[1]=.2*lk*Math.abs(sin(t*.17))*k;T.nr[1]=T.kr[1]*.5;T.kr[0]=(.03+.05*sin(t*.29))*k;T.kr[2]=.03*sin(t*.41)*k;foot(T,0,D.hp*1.15,ANK,.012,0,.16);foot(T,1,D.hp*1.15,ANK,-.012,0,.16);for(let s=0;s<2;s++)arm(T,s,.02+.02*sin(t*.7+s),(D.f?.085:.125)+.01*b,.12,.2+.04*sin(t*.5+s*2))}
// ---------------------------------------------------------------- sitting
function sitting(T,A,seat,o={}){const D=A.D,b=sin(A.t*1.4+A.seed*9);T.hp[1]=seat+.118;T.hp[2]=o.z??-.05;T.hp[0]=0;T.hr[0]=o.lean??-.12;T.sr[0]=.1;T.cr[0]=.06+.012*b;T.kr[0]=-.02;const kz=o.fz??.36;for(let s=0;s<2;s++){pole(foot(T,s,D.hp*1.35,o.fy??ANK,kz+(s?-.03:.02),0,.12),S(s)*.16,.5,1);reach(T,s,.125,seat+.175,.2,{root:true,f:[-.25,-.55,.8],pd:[0,-.85,-.5],curl:.22,pole:[.75,-.3,-.5]})}
  const t=A.t+A.seed*40;T.kr[1]=.22*sin(t*.41)*Math.abs(sin(t*.13))}
const BASE={
  idle:loco,walk:loco,run:loco,
  jump(T,A){const u=smooth(0,.16,A.at);T.hp[1]=.93;T.hr[0]=.1;T.sr[0]=.06;foot(T,0,.09,.2+.13*u,.16*u,.25);foot(T,1,.09,.2,-.17*u,.75);arm(T,0,.5*u+.2,.55*u,.2,.7);arm(T,1,-.1+.6*u,.6*u,.2,.8);T.kr[0]=-.08;T.legs[0].toe=T.legs[1].toe=-.2},
  sit:(T,A)=>sitting(T,A,A.seat||.47),ride:(T,A)=>sitting(T,A,A.seat||.45,{fz:.32}),
  sitFloor(T,A){const b=sin(A.t*1.4+A.seed*9);T.hp[1]=.115;T.hr[0]=-.06;T.sr[0]=.16;T.cr[0]=.1+.012*b;pole(foot(T,0,-.13,.075,.24,.9,-1.2),1,.25,.35);pole(foot(T,1,-.1,.085,.33,.9,-1.2),-1,.25,.35);for(let s=0;s<2;s++)reach(T,s,.3,.3,.27,{root:true,f:[-.3,-.35,.85],pd:[0,-1,-.3],curl:.25,pole:[.9,.1,-.5]});T.kr[1]=.2*sin(A.t*.4+A.seed*20)*Math.abs(sin(A.t*.13))},
  sleep(T,A){const b=sin(A.t*1.1);T.hp[1]=.125;T.hp[2]=.06;T.hr[0]=-PI/2;T.cr[0]=.05+.012*b;T.kr[0]=.12;T.kr[1]=.28;for(let s=0;s<2;s++){const l=T.legs[s];l.ik=false;l.flex=s?.05:.24;l.abd=s?.1:.16;l.tw=.25;l.knee=s?.06:.5;l.ank=.35}arm(T,0,.12,.28,.2,.35);reach(T,1,-.01,1.12,.16,{f:[-1,-.1,.1],pd:[0,-.2,-1],curl:.2,pole:[1,-.4,.2]});T.lids=1},
  lean(T,A){const b=sin(A.t*1.5+A.seed*9);T.hp[2]=-.03;T.hp[1]=.9;T.hr[0]=-.17;T.sr[0]=.06;T.cr[0]=.08+.012*b;foot(T,0,.09,ANK,.22,0,.1);foot(T,1,.10,.30,-.12,.75,.1);for(let s=0;s<2;s++)reach(T,s,s?-.06:-.1,1.2+(s?.035:-.01),.185,{f:[-1,.1,s?.1:0],pd:[0,0,-1],curl:.4,pole:[1,-.7,.2]});T.kr[1]=.35*sin(A.t*.4+A.seed*8)},
  fold(T,A){idle(T,A,.7);for(let s=0;s<2;s++)reach(T,s,s?-.06:-.1,1.2+(s?.035:-.01),.185,{f:[-1,.1,s?.1:0],pd:[0,0,-1],curl:.4,pole:[1,-.7,.2]})},
  behind(T,A){idle(T,A,.7);for(let s=0;s<2;s++)reach(T,s,.02,.95+(s?.03:0),-.2,{f:[-.9,-.4,0],pd:[0,0,-1],curl:.5,pole:[1,-.2,-.6]})},
  cycle(T,A){const c=A.crank||0,st=A.steer||0;T.hp[1]=1.02;T.hp[2]=-.235;T.hr[0]=.24;T.sr[0]=.13;T.cr[0]=.14;T.nr[0]=-.14;T.kr[0]=-.28;T.hr[2]=.035*sin(c);T.sr[2]=-.03*sin(c);T.cr[1]=st*.25;T.kr[1]=st*.4;for(let s=0;s<2;s++){const g=c+(s?PI:0);if(A.foot&&s===0){foot(T,0,.17,ANK,-.05,0,.2);continue}const y=.29+.165*cos(g),z=.02+.165*sin(g),pt=.28-.22*sin(g-.4);pole(foot(T,s,.105,y+.012+ANK*cos(pt)+BALL*sin(pt),z+ANK*sin(pt)-BALL*cos(pt),pt,0),S(s)*.05,.2,1)}
    for(let s=0;s<2;s++){const gx=S(s)*.25;reach(T,s,S(s)*gx*cos(st),1.02,.42-gx*sin(st),{root:true,rod:[-.95,.05,.25],curl:.85,pole:[.8,-.55,-.4]})}},
  moto(T,A){const st=A.steer||0,m=A.mo,k=1/(A.scale||1),sy=(m?m.seat[0]:.79)*k,sz=(m?m.seat[1]:-.12)*k,b=m?m.bar:[.33,1.04,.36],pg=m?m.peg:[.18,.32,.05],fz=((m?.fork?.position.z)??.5)*k,ln=clamp((b[2]*k-sz-.40)*.9,.02,.5);T.hp[1]=sy+.105;T.hp[2]=sz;T.hr[0]=ln*.45;T.sr[0]=ln*.45+.03;T.cr[0]=ln*.5+.06;T.nr[0]=-ln*.4;T.kr[0]=-ln*.75-.04;T.kr[1]=st*.7;T.hr[2]=0;T.kr[2]=-(A.lean||0)*.5;
    for(let s=0;s<2;s++){const g=S(s);if(A.foot&&s===0)pole(foot(T,0,pg[0]*k+.10,ANK,(pg[2]-.02)*k,0,.18),.55,.4,1);else pole(foot(T,s,pg[0]*k,pg[1]*k+ANK+.005,pg[2]*k-.05,.04,.06),g*.4,.45,1);const gx=g*b[0]*k,dz=b[2]*k-fz,c=cos(st),n=sin(st);reach(T,s,g*(gx*c+dz*n),b[1]*k+.035,fz+dz*c-gx*n-.05,{root:true,rod:[-.95*c,.05,.2+g*n*.9],curl:.85,pole:[.85,-.5,-.35]})}},
  pillion(T,A){const m=A.mo,k=1/(A.scale||1),y=(m?m.pillion[0]:.84)*k,z=(m?m.pillion[1]:-.5)*k,p=m?m.peg2:[.17,.36,-.4],b=sin(A.t*1.7);T.hp[1]=y+.105;T.hp[2]=z-.03;T.hr[0]=.02;T.sr[0]=.05;T.cr[0]=.05+.01*b;T.kr[1]=.25*sin(A.t*.37)*Math.abs(sin(A.t*.21));for(let s=0;s<2;s++){pole(foot(T,s,p[0]*k,p[1]*k+ANK,p[2]*k-.02,.03,.12),S(s)*.55,.4,1);if(s)reach(T,1,.13,y+.17,z+.24,{root:true,f:[-.2,-.5,.8],pd:[0,-.85,-.5],curl:.25,pole:[.8,-.3,-.5]});else reach(T,0,.17,y+.04,z-.27,{root:true,rod:[-.9,0,.3],curl:.85,pole:[.7,.1,-1]})}},
  pray(T,A){idle(T,A,.3);const b=sin(A.t*1.2);T.kr[0]=.24+.02*b;T.nr[0]=.12;T.kr[1]=T.nr[1]=0;T.lids=.92;for(let s=0;s<2;s++)reach(T,s,.012,1.235,.2,{f:[-.05,.95,.28],pd:[-1,0,0],curl:.02,pole:[.95,-.7,-.1]})},
  salute(T,A){idle(T,A,.1);T.kr[0]=-.05;T.kr[1]=T.nr[1]=0;T.cr[0]=-.06;foot(T,0,.07,ANK,0,0,.3);foot(T,1,.07,ANK,0,0,.3);arm(T,0,0,.05,.05,.04);const u=ease(A.at*3);reach(T,1,lerp(.2,.10,u),lerp(1,1.655,u),lerp(.1,.115,u),{f:[-.78,.5,.12],pd:[.25,-.15,1],curl:.03,pole:[1,-.15,.25]})},
  dance(T,A){const b=A.t*A.bpm/60*PI,B2=b/2,k=Math.abs(sin(b)),side=sin(B2);T.hp[1]=.87+.045*k;T.hp[0]=.05*side;T.hr[2]=.09*side;T.hr[1]=.18*sin(B2);T.sr[2]=-.12*side;T.cr[1]=.2*sin(B2+.5);T.cr[0]=.05;T.kr[0]=-.06+.1*k;T.kr[2]=.14*sin(b);const L=Math.max(0,sin(B2)),R=Math.max(0,-sin(B2));foot(T,0,.15,ANK+.17*L*L,.05+.1*L,.3*L,.3);foot(T,1,.15,ANK+.17*R*R,.05+.1*R,.3*R,.3);// bhangra: both arms high, shoulders pumping
    for(let s=0;s<2;s++){const u=.06*sin(b*2+s);reach(T,s,.3+.07*S(s)*side,1.78+u,.12,{f:[-.15,1,.1],pd:[-.4,0,1],curl:.12+.2*k,pole:[1,-.1,-.1]});T.cl[s][2]=S(s)*(.22+.12*sin(b*2))}T.jaw=.25},
  dance2(T,A){const b=A.t*A.bpm/60*PI,h=b/2,q=sin(h),c=Math.abs(sin(b));T.hp[0]=.11*q;T.hp[1]=.88-.03*c;T.hr[1]=.32*q;T.hr[2]=-.06*q;T.sr[1]=-.2*q;T.cr[1]=-.25*sin(h+.6);T.cr[2]=.1*q;T.kr[1]=.2*q;T.kr[0]=.1*c;foot(T,0,.17+.1*q,ANK+.05*Math.max(0,cos(h)),.02,.1*c,.25);foot(T,1,.17-.1*q,ANK+.05*Math.max(0,-cos(h)),.02,.1*c,.25);
    const up=(Math.floor(h/PI)%4)>1;for(let s=0;s<2;s++){const g=sin(h+s*PI);if(up)arm(T,s,1.2+.5*g,.35,.2,1.5-.5*g);else reach(T,s,.18+.1*g,1.18+.13*g,.3+.1*sin(b+s),{f:[-.6,.5,.6],pd:[-.3,-.6,.5],curl:.45})}},
  push(T,A){const u=A.rep??(.5-.5*cos(A.t*2.4));T.hp[1]=lerp(.27,.47,u);T.hp[2]=-.05;T.hr[0]=PI/2-lerp(.1,.32,u);for(let s=0;s<2;s++){pole(foot(T,s,.08,.09,-.90,1.15),0,-1,.2);T.legs[s].toe=-1;reach(T,s,.22,.07,.42,{root:true,f:[0,0,1],pd:[0,-1,0],curl:.05,pole:[1,.2,-.5]})}T.kr[0]=-.5},
  curl(T,A){idle(T,A,.2);const u=A.rep??(.5-.5*cos(A.t*2.4));T.kr[0]=.1;T.sr[0]=-.04*u;for(let s=0;s<2;s++)arm(T,s,.06+.12*u,.1,-.05,.15+2.1*u);T.curl[0]=T.curl[1]=1},
  bench(T,A){const u=A.rep??(.5-.5*cos(A.t*2));T.hp[1]=.60;T.hp[2]=.12;T.hr[0]=-PI/2;for(let s=0;s<2;s++){pole(foot(T,s,.2,ANK,.52,0,.3),S(s)*.3,1,.3);reach(T,s,.3,lerp(.76,1.10,u),-.38,{root:true,rod:[-1,0,0],curl:1,pole:[1,-.7,.1]})}},
  squatrep(T,A){idle(T,A,.2);const u=1-(A.rep??(.5-.5*cos(A.t*2.2)));T.hp[1]=lerp(.92,.52,u);T.hp[2]=-.16*u;T.hr[0]=.5*u;T.sr[0]=.18*u;T.kr[0]=-.45*u;for(let s=0;s<2;s++){pole(foot(T,s,.18,ANK,0,0,.3),S(s)*.5,.2,1);arm(T,s,.5*u,.12,0,.08)}T.curl[0]=T.curl[1]=1},
  press(T,A){idle(T,A,.2);const u=A.rep??(.5-.5*cos(A.t*2.4));for(let s=0;s<2;s++)reach(T,s,lerp(.27,.17,u),lerp(1.5,1.98,u),.05,{rod:[-1,0,.1],curl:1,pole:[1,-.6,.1]});T.kr[0]=-.05},
  tabla(T,A){BASE.sitFloor(T,A);const b=A.t*A.bpm/60*PI;T.sr[0]=.22;T.kr[0]=.2+.06*sin(b);T.kr[2]=.08*sin(b*.5);for(let s=0;s<2;s++){const h=Math.pow(Math.max(0,sin(b*(s?2:1)+s*1.4)),2);reach(T,s,.15,.36+.09*h,.42,{root:true,f:[-.2,-.25,.95],pd:[0,-1,-.2],curl:.15,pole:[1,.1,-.4]})}},
  // ---- sports, t runs 0..1 over the shot
  batStance(T,A){batPose(T,A,0)},bat(T,A){batPose(T,A,A.u)},
  bowl(T,A){const u=A.u;T.hr[1]=key(u,[0,.2],[.32,1.1],[.6,-.3],[1,-.6]);T.hp[1]=key(u,[0,.9],[.3,.96],[.55,.9],[1,.8]);T.hp[2]=key(u,[0,-.2],[.4,0],[1,.35]);T.hr[0]=key(u,[0,-.05],[.35,-.15],[.6,.35],[1,.7]);T.sr[0]=T.hr[0]*.3;foot(T,0,.06,key(u,[0,ANK],[.28,.35],[.5,ANK],[1,ANK]),key(u,[0,0],[.28,.3],[.5,.55],[1,.5]),key(u,[0,0],[.28,-.3],[.55,0]));foot(T,1,.08,key(u,[0,ANK],[.5,.1],[.75,.45],[1,.2]),key(u,[0,-.15],[.5,-.25],[.75,.2],[1,.7]),key(u,[0,0],[.5,.7],[1,.1]));
    const an=key(u,[0,.9],[.3,2.4],[.56,PI*1.04],[1,PI*1.95]);reach(T,1,.17,1.4-cos(an)*.54,-sin(an)*.54,{curl:u<.58?.6:.15,pole:[1,0,0]});arm(T,0,key(u,[0,.8],[.3,2.6],[.6,.6],[1,-.5]),.2,0,key(u,[0,.9],[.3,.2],[.6,.9],[1,.6]));T.kr[0]=-T.hr[0]*.7},
  throw(T,A){const u=A.u;T.hr[1]=key(u,[0,0],[.35,-.75],[.65,.5],[1,.35]);T.cr[1]=T.hr[1]*.5;T.sr[0]=key(u,[0,0],[.35,-.12],[.65,.25],[1,.15]);foot(T,0,.1,key(u,[0,ANK],[.35,.2],[.55,ANK]),key(u,[0,0],[.35,.1],[.55,.42]),0);foot(T,1,.12,ANK,-.12,key(u,[0,0],[.5,.2],[1,.8]));T.hp[2]=key(u,[0,0],[.4,-.06],[1,.16]);T.hp[1]=.88;reach(T,1,key(u,[0,.2],[.35,.38],[.6,.2],[1,-.1]),key(u,[0,1.2],[.35,1.6],[.6,1.8],[1,1.05]),key(u,[0,.25],[.35,-.32],[.6,.35],[1,.45]),{curl:u<.58?.6:.15,pole:[1,-.1,-.4]});arm(T,0,key(u,[0,.3],[.35,1.4],[.65,.2]),.5,0,.6)},
  kick(T,A){const u=A.u;T.hp[1]=.89;T.hp[2]=key(u,[0,0],[.4,.02],[1,.1]);T.hr[0]=key(u,[0,.04],[.35,.12],[.6,-.18],[1,0]);T.hr[1]=key(u,[0,0],[.35,-.45],[.65,.35],[1,.1]);T.cr[1]=-T.hr[1]*.8;foot(T,0,.12,ANK,.06,0,.15);foot(T,1,.10,key(u,[0,ANK],[.35,.42],[.52,.12],[.7,.55],[1,.12]),key(u,[0,-.05],[.35,-.5],[.52,.16],[.7,.68],[1,.1]),key(u,[0,0],[.35,1.1],[.52,.45],[.7,.1],[1,0]));arm(T,0,key(u,[0,.1],[.35,.9],[.65,-.4]),.7,0,.5);arm(T,1,key(u,[0,.1],[.35,-.7],[.65,.7]),.45,0,.6);T.kr[0]=.25},
  serve(T,A){// toss, trophy pose, hit
    const u=A.u;T.hr[1]=key(u,[0,-.6],[.45,-.9],[.68,.25],[1,.5]);T.sr[0]=key(u,[0,.05],[.45,-.2],[.68,.12],[1,.35]);T.cr[1]=T.hr[1]*.4;T.hp[1]=key(u,[0,.9],[.42,.82],[.62,.97],[1,.88]);foot(T,0,.1,key(u,[0,ANK],[.5,ANK],[.64,.14],[.85,ANK]),.18,key(u,[0,0],[.62,.5],[.9,0]),.4);foot(T,1,.12,key(u,[0,ANK],[.55,ANK],[.9,.12]),key(u,[0,-.2],[.6,-.1],[1,.35]),key(u,[0,0],[.6,.7],[1,.2]),.5);T.kr[0]=key(u,[0,0],[.45,-.55],[.7,-.35],[1,.1]);
    reach(T,0,.12,key(u,[0,1.05],[.38,1.9],[.55,1.85],[.75,1.2]),key(u,[0,.35],[.38,.22],[.75,.2]),{curl:u<.34?.5:.05,f:[0,.9,.3],pd:[0,.3,-1]});
    const p=key(u,[0,[.12,1.05,.35]],[.42,[.33,1.6,-.1]],[.55,[.26,1.62,-.18]],[.68,[.14,1.95,.2]],[1,[-.2,1.0,.4]]),r=key(u,[0,[0,.3,1]],[.42,[.1,.95,-.1]],[.55,[-.2,-.85,-.5]],[.68,[0,.96,.3]],[1,[-.6,-.7,.3]]);reach(T,1,p[0],p[1],p[2],{rod:r,curl:.95,pole:[1,-.1,-.3]})},
  smash(T,A){const u=A.u,j=pulse(u,.12,.42,.55,.85);T.hp[1]=.9;T.hr[1]=key(u,[0,-.3],[.4,-.85],[.6,.35],[1,.3]);T.sr[0]=key(u,[0,0],[.4,-.22],[.62,.25],[1,.2]);foot(T,0,.12,ANK+.12*j,.1+.12*j,.5*j);foot(T,1,.12,ANK+.1*j,-.12-.12*j,.8*j);T.kr[0]=key(u,[0,-.2],[.4,-.5],[.7,.05]);arm(T,0,key(u,[0,.8],[.35,2.5],[.6,.7],[1,.3]),.25,0,.4);const p=key(u,[0,[.25,1.35,.1]],[.38,[.32,1.68,-.16]],[.55,[.13,1.98,.18]],[1,[-.1,1.05,.42]]),r=key(u,[0,[0,.9,.3]],[.38,[-.1,-.3,-.9]],[.55,[0,.93,.42]],[1,[-.3,-.75,.5]]);reach(T,1,p[0],p[1],p[2],{rod:A.bare?null:r,curl:A.bare?.05:.95,pole:[1,-.1,-.3]})},
  spike(T,A){A.bare=true;BASE.smash(T,A);A.bare=false},
  swing(T,A){// low racket stroke; A.back flips to the backhand
    const u=A.u,k=A.back?-1:1;T.hp[1]=.85;foot(T,0,.17,ANK,.12*k,0,.3);foot(T,1,.17,ANK,-.1*k,.1,.3);T.hr[1]=k*key(u,[0,-.1],[.35,-.75],[.65,.35],[1,.4]);T.cr[1]=T.hr[1]*.6;T.sr[0]=.14;arm(T,0,.8,.5,0,.8);const p=k>0?key(u,[0,[.28,1.1,.28]],[.35,[.55,1.05,-.15]],[.58,[.42,1.1,.42]],[1,[-.12,1.45,.35]]):key(u,[0,[.1,1.1,.3]],[.35,[-.3,1.1,.15]],[.58,[.18,1.1,.48]],[1,[.55,1.4,.2]]),r=k>0?key(u,[0,[0,.5,.8]],[.35,[.5,.3,-.8]],[.58,[.9,.1,.45]],[1,[-.8,.6,.1]]):key(u,[0,[-.5,.5,.6]],[.35,[-.8,.2,-.4]],[.58,[-.6,.1,.8]],[1,[.7,.6,-.2]]);reach(T,1,p[0],p[1],p[2],{rod:r,curl:.95});T.kr[0]=.05},
  ready(T,A){const b=sin(A.t*3.2),v=A.speed;if(v>.3){loco(T,A)}else{T.hp[1]=.84+.012*b;foot(T,0,.2,ANK,.03,0,.25);foot(T,1,.2,ANK,-.05,.1,.25)}T.hr[0]+=.12;T.sr[0]+=.14;T.cr[0]+=.1;T.kr[0]=-.26;reach(T,1,.13,1.12,.33,{rod:[-.25,.55,.75],curl:.95});reach(T,0,.13,1.1,.32,{f:[-.4,.2,.8],pd:[-1,.2,0],curl:.5})},
  dribble(T,A){const h=Math.abs(cos((A.ball??(A.t*2.1%1))*PI));loco(T,A);T.sr[0]+=.14;T.hp[1]-=.03;reach(T,1,.27,lerp(.82,1.06,h),.27,{f:[0,.05,1],pd:[0,-1,0],curl:.2,pole:[1,-.2,-.6]});arm(T,0,.5,.35,.2,.9);T.kr[0]+=.05},
  shoot(T,A){const u=A.u;T.hp[1]=key(u,[0,.88],[.45,.80],[.75,.95],[1,.92]);T.sr[0]=key(u,[0,.1],[.45,.12],[.75,-.05]);T.kr[0]=key(u,[0,-.1],[.45,-.18],[.75,-.4],[1,-.3]);const pt=key(u,[0,0],[.45,.05],[.75,.55],[1,.2]);foot(T,0,.13,ANK*cos(pt)+BALL*sin(pt),-.02,pt);foot(T,1,.13,ANK*cos(pt)+BALL*sin(pt),.05,pt);const y=key(u,[0,1.12],[.45,1.42],[.74,1.93],[1,1.9]),z=key(u,[0,.28],[.45,.24],[.74,.3],[1,.36]);reach(T,1,.07,y,z,{f:u<.72?[-.1,.75,-.35]:[0,.15,1],pd:u<.72?[0,.5,1]:[0,-1,.2],curl:.18,pole:[.55,-1,.3]});reach(T,0,.13,y-.03-.12*smooth(.7,.9,u),z-.02,{f:[-.2,.95,0],pd:[-1,0,0],curl:.1,pole:[.7,-1,.2]})},
  block(T,A){const j=ease(A.at*4);loco(T,A);for(let s=0;s<2;s++)reach(T,s,.2,lerp(1.1,1.9,j),.2,{f:[0,1,.1],pd:[0,0,1],curl:.05})},
  set(T,A){const u=A.u,h=key(u,[0,1.2],[.5,1.72],[1,1.5]);T.hp[1]=key(u,[0,.82],[.5,.93],[1,.92]);foot(T,0,.15,ANK,.08,0,.2);foot(T,1,.15,ANK,-.08,.1,.2);for(let s=0;s<2;s++)reach(T,s,.1,h,.22,{f:[-.3,1,.1],pd:[-.2,.3,1],curl:.2});T.kr[0]=-.4},
  keeper(T,A){const d=A.dive||0,u=d?ease(A.at*3.2):0;T.hp[1]=lerp(.8,.62,u);T.hp[0]=d*u*.9;T.hr[2]=-d*u*1.05;T.hr[0]=.2;foot(T,0,.22,ANK+(d<0?.25*u:0),0,.1);foot(T,1,.22,ANK+(d>0?.25*u:0),0,.1);if(d){T.legs[0].p[0]+=d*u*.25;T.legs[1].p[0]+=d*u*.25}for(let s=0;s<2;s++)reach(T,s,.25,lerp(1.15,1.95,u),.25,{f:[0,d?1:.5,.5],pd:[0,0,1],curl:.12});if(!d){const b=sin(A.t*4);T.hp[1]=.82+.015*b;T.hp[0]=.03*sin(A.t*2)}},
  sweep(T,A){const b=sin(A.t*2.2);T.hr[0]=.2;T.sr[0]=.2;T.hr[1]=.25*b;T.cr[1]=.2*b;foot(T,0,.12,ANK,.16,0,.2);foot(T,1,.12,ANK,-.1,.05,.2);T.hp[1]=.89;reach(T,1,-.05+.1*b,1.05,.36,{rod:[-.35*b,-.9,.42],curl:.95});reach(T,0,-.08*b,1.24,.24,{rod:[.35*b,-.9,.42],curl:.95});T.kr[0]=.25},
  water(T,A){idle(T,A,.4);reach(T,1,.16,1.0,.36,{rod:[0,.35+.06*sin(A.t),.94],curl:.9});T.sr[0]=.06;T.kr[0]=.3;T.kr[1]=.25*sin(A.t*.6)},
  serveFood(T,A){const u=.5-.5*cos(A.t*2.6);T.sr[0]=.1+.1*u;T.kr[0]=.2;reach(T,1,.12+.1*u,1.08+.1*sin(A.t*2.6),.34+.12*u,{rod:[-.2,-.5,.8],curl:.9});reach(T,0,.2,1.04,.3,{f:[-.3,0,.9],pd:[0,-1,0],curl:.3})},
  kite(T,A){const b=sin(A.t*1.7),pl=A.pull||0;T.sr[0]=-.12;T.nr[0]=-.2;T.kr[0]=-.38;foot(T,0,.12,ANK,.18,0,.1);foot(T,1,.12,ANK,-.14,0,.2);reach(T,1,.1,1.42+.05*b+.1*pl,.33-.25*pl,{rod:[0,.8,.5],curl:.9});reach(T,0,.08,1.16-.05*b,.24+.05*b,{rod:[0,.3,.9],curl:.85})},
  pet(T,A){const b=sin(A.t*4);T.hp[1]=.42;T.hp[2]=-.12;T.hr[0]=.35;T.sr[0]=.2;pole(foot(T,0,.12,ANK,.16,0,.2),.3,.5,1);pole(foot(T,1,.12,.16,-.16,.9,.15),-.25,0,1);reach(T,1,.02+.03*b,.42+.02*b,.62,{root:true,f:[0,-.2,.95],pd:[0,-1,0],curl:.15});arm(T,0,.9,.2,0,.9);T.kr[0]=.05},
  squat(T,A){T.hp[1]=.40;T.hp[2]=-.14;T.hr[0]=.4;T.sr[0]=.25;T.cr[0]=.1;pole(foot(T,0,.16,ANK,.12,0,.3),.45,.5,1);pole(foot(T,1,.16,.14,-.1,.7,.25),-.45,.2,1);const a=A.t*1.6;reach(T,1,.02+.12*sin(a),.09,.62+.09*cos(a*1.3),{root:true,f:[-.1,-.75,.65],pd:[0,-.7,-.7],curl:.55,pole:[1,.2,-.3]});arm(T,0,.8,.25,0,.8);T.kr[0]=.15},
  skip(T,A){const u=A.u;T.hr[1]=key(u,[0,0],[.45,-.9],[.7,.4],[1,.3]);T.sr[2]=key(u,[0,0],[.45,.2],[.7,.25],[1,0]);T.hp[1]=.8;foot(T,0,.15,ANK,.25,0,.1);foot(T,1,.15,ANK,-.22,.2,.3);const p=key(u,[0,[.25,1.05,.2]],[.45,[.5,1.0,-.3]],[.68,[.42,.95,.38]],[1,[-.05,1.15,.4]]);reach(T,1,p[0],p[1],p[2],{curl:u<.66?.7:.15});arm(T,0,.5,.5,0,.5)},
  drum(T,A){idle(T,A,.4);const b=A.t*A.bpm/60*PI;for(let s=0;s<2;s++)reach(T,s,.2,1.0+.12*Math.max(0,sin(b+s*PI)),.32,{rod:[-.4,-.1,.9],curl:.95});T.kr[0]=.12+.1*Math.abs(sin(b));T.hp[1]=.9-.015*Math.abs(sin(b))},
};
function batPose(T,A,u){// right-handed batter, side on: the bowler is at +z
  const f=A.shotDir||0;T.hr[1]=key(u,[0,-1.25],[.3,-1.35],[.62,-.55+f*.4],[1,-.25+f*.5]);T.hp[1]=key(u,[0,.83],[.3,.84],[.6,.80],[1,.84]);T.hp[2]=key(u,[0,0],[.3,-.06],[.6,.14],[1,.16]);T.sr[0]=.3;T.cr[0]=.12;T.nr[1]=key(u,[0,.55],[.6,.3],[1,.15]);T.kr[1]=key(u,[0,.6],[.6,.35],[1,.2]);T.kr[0]=-.1;T.nr[0]=-.1;
  pole(foot(T,0,-.05,key(u,[0,ANK],[.3,.16],[.5,ANK]),key(u,[0,.17],[.3,.2],[.5,.44]),0,-1.1),-.75,.2,.7);pole(foot(T,1,.05,ANK,-.24,key(u,[0,0],[.5,.2],[1,.55]),1.35),-1,.2,.35);
  // hands and blade in the space of the feet; x of the right hand counts towards -x
  const p=key(u,[0,[.30,.84,.02]],[.3,[.34,1.18,-.42]],[.5,[.30,.86,.22]],[.6,[.26,.92,.42]],[.8,[.02-f*.3,1.35,.5]],[1,[-.16-f*.3,1.58,.22]]),d=key(u,[0,[.12,-.94,-.12]],[.3,[.1,.72,-.62]],[.5,[.0,-.95,-.28]],[.6,[.0,-.86,.5]],[.8,[-.1-f*.5,.4,.9]],[1,[-.25-f*.4,.25,-.85]]),n=Math.hypot(d[0],d[1],d[2])||1;
  reach(T,1,p[0],p[1],p[2],{root:true,rod:d,curl:1,pole:[1,-.3,-.7]});reach(T,0,-p[0]+d[0]/n*.12,p[1]-d[1]/n*.12,p[2]-d[2]/n*.12,{root:true,rod:[-d[0],d[1],d[2]],curl:1,pole:[.2,.1,1]})}
/** things the upper body does on top of any base: 'walk+phone', 'sit+eat' */
const UP={
  listen(T,A){T.kr[0]+=.03*sin(A.t*1.3)},laugh(T,A){T.jaw=.35+.25*Math.abs(sin(A.t*8));T.kr[0]-=.08},shrug(){},
  phone(T,A){reach(T,1,.05,1.24+.004*sin(A.t*2),.27,{f:[-.25,.78,.3],pd:[-.1,.35,-1],curl:.42,pole:[.7,-1,-.1]});if(A.base!=='walk')reach(T,0,.0,1.2+.006*sin(A.t*7),.27,{f:[-.55,.55,.35],pd:[-.2,.1,-1],curl:.45,pole:[.7,-1,-.1]});T.kr[0]=.38;T.nr[0]=.16;T.kr[1]*=.2;T.nr[1]*=.2},
  call(T,A){reach(T,1,.105,1.585,.045,{f:[.1,.92,-.25],pd:[-1,0,0],curl:.45,pole:[1,-.7,.2]});T.kr[2]=-.06;T.jaw=.35*Math.max(0,sin(A.t*9)*sin(A.t*2.3))},
  read(T,A){const s=A.base==='sit';for(let i=0;i<2;i++)reach(T,i,.13,s?1.17:1.18,s?.33:.31,{f:[-.35,.6,.55],pd:[-.4,.75,-.4],curl:.3,pole:[.8,-1,-.1]});T.kr[0]=.36+.03*sin(A.t*.8);T.nr[0]=.16;T.kr[1]=.12*sin(A.t*.9)},
  write(T,A){reach(T,1,.03+.05*sin(A.t*.7),1.06+.004*sin(A.t*13),.33+.008*sin(A.t*9),{f:[-.5,-.35,.75],pd:[-.45,-.8,-.1],curl:.62,pole:[.95,-.6,-.2]});reach(T,0,.13,1.05,.31,{f:[-.55,-.1,.8],pd:[0,-1,0],curl:.15,pole:[1,-.5,-.2]});T.sr[0]=.2;T.cr[0]=.16;T.nr[0]=.22;T.kr[0]=.36;T.kr[1]=.06*sin(A.t*.7)},
  draw(T,A){const x=.12*sin(A.t*1.1),z=.05*sin(A.t*2.3);T.sr[0]=.2;T.cr[0]=.12;T.nr[0]=.2;T.kr[0]=.3;T.kr[1]=-x*1.2;reach(T,1,.06-x,1.05+z*.35,.42+z,{f:[-.35,-.2,.85],pd:[-.4,-.85,-.1],curl:.62,pole:[.95,-.5,-.3]});reach(T,0,.2,1.05,.38,{f:[-.35,0,.9],pd:[0,-1,.1],curl:.12,pole:[1,-.4,-.3]})},
  eat(T,A){const c=(A.t*.32+A.seed)%1,u=pulse(c,.28,.46,.58,.76),ch=Math.max(0,sin(A.t*8.5))*(c>.55||c<.24?1:0);reach(T,1,lerp(.09,.012,u),lerp(1.06,1.51,u),lerp(.33,.15,u),{f:[lerp(-.35,-.55,u),lerp(-.5,.5,u),lerp(.75,-.55,u)],pd:[-.4,lerp(-.8,.4,u),-.5],curl:.6,pole:[.9,-.7,-.1]});reach(T,0,.17,1.05,.3,{f:[-.45,-.15,.85],pd:[0,-1,0],curl:.25});T.sr[0]=.12;T.nr[0]=.1;T.kr[0]=lerp(.3,.08,u);T.jaw=Math.max(ch*.35,u*.9*(c<.52?1:0))},
  drink(T,A){const c=(A.t*.2+A.seed)%1,u=pulse(c,.25,.42,.56,.72);reach(T,1,lerp(.13,.03,u),lerp(1.15,1.505,u),lerp(.27,.13,u),{rod:[0,lerp(1,.8,u),lerp(.05,-.55,u)],curl:.62,pole:[.9,-.75,0]});T.kr[0]=lerp(.03,-.16,u);T.nr[0]=-.05*u},
  hold(T,A){reach(T,1,.13,1.13,.28,{rod:[0,1,.08],curl:.62,pole:[.8,-.8,-.2]})},
  tray(T,A){for(let s=0;s<2;s++)reach(T,s,.17,1.08,.33,{f:[-.25,.05,.95],pd:[-.25,1,0],curl:.35,pole:[.75,-.9,-.3]})},
  talk(T,A){const t=A.t*1.25+A.seed*30,on=smooth(-.1,.4,sin(t*.37)),h=sin(t*2.1),g=sin(t*1.3+1);if(on>.01){const s=sin(t*.11)>0?1:0;arm(T,s,lerp(.05,.5+.22*h,on),lerp(.12,.25+.08*g,on),.3*on,lerp(.2,1.45+.3*g,on),[0,.4*h*on,0]);T.curl[s]=.25+.15*h}T.jaw=on*.55*Math.max(0,sin(A.t*11)*sin(A.t*3.1+A.seed*7));T.kr[0]+=.05*sin(t*1.9)*on;T.kr[2]+=.06*g*on},
  wave(T,A){const u=ease(A.at*4),b=sin(A.t*9);reach(T,1,lerp(.25,.34,u)+.05*b*u,lerp(1,1.72,u),.12,{f:[.18*b,1,.05],pd:[0,0,1],curl:.06,pole:[1,-.6,-.1]});T.kr[2]=-.07},
  clap(T,A){const b=Math.abs(sin(A.t*A.bpm/60*PI));for(let s=0;s<2;s++)reach(T,s,.02+.13*b,1.27,.31,{f:[-.2,.75,.6],pd:[-1,.1,-.1],curl:.08,pole:[1,-.7,-.2]});T.kr[0]-=.04},
  cheer(T,A){const b=Math.abs(sin(A.t*7));for(let s=0;s<2;s++)reach(T,s,.27,1.72+.12*b,.1,{f:[0,1,0],pd:[0,0,1],curl:.9,pole:[1,-.3,0]});T.kr[0]=-.16;T.jaw=.6;T.hp[1]-=.03*b},
  guitar(T,A){const b=A.t*A.bpm/60*TAU;reach(T,1,.12,1.075+.055*sin(b),.215,{f:[-.75,-.45,.2],pd:[-.3,0,-1],curl:.35,pole:[1,.1,-.3]});const n=sin(A.t*.8)>.2?.05:0;reach(T,0,.42-n,1.255-n*.35,.2,{f:[-.35,.55,.55],pd:[-.3,.2,-.8],curl:.55,pole:[.6,-1,-.1]});T.kr[1]=.35;T.kr[0]=.18+.05*sin(b/2);T.kr[2]=.05*sin(b/2);T.hp[0]+=.012*sin(b/2)},
  mic(T,A){reach(T,1,.03,1.45,.16,{rod:[0,.75,-.5],curl:.85,pole:[1,-.6,0]});arm(T,0,.9+.4*sin(A.t*1.3),.5,.2,.9);T.jaw=.6*Math.max(0,sin(A.t*6));T.kr[0]=-.05},
  racket(T,A){reach(T,1,.2,1.02,.24,{rod:[-.3,.35,.85],curl:.95})},
  ball(T,A){for(let s=0;s<2;s++)reach(T,s,.115,1.12,.3,{f:[-.15,.3,.9],pd:[-1,0,-.1],curl:.2})},
  bell(T,A){const u=ease(A.at*3)*(1-ease((A.at-1)*2));reach(T,1,.12,lerp(1,1.98,u),.3,{rod:[0,1,0],curl:.9,pole:[.8,-.3,-.5]});T.kr[0]=-.35*u},
  offer(T,A){for(let s=0;s<2;s++)reach(T,s,.09,1.15+.03*sin(A.t*2),.36,{f:[-.2,.1,.95],pd:[-.3,1,0],curl:.3,pole:[.8,-.9,-.3]});T.kr[0]=.2},
  steer(T,A){const st=A.steer||0;for(let s=0;s<2;s++)reach(T,s,.24,1.16-S(s)*st*.12,.38,{rod:[-.9,.25,.2],curl:.85,pole:[.8,-.7,-.2]})},
  staff(T,A){reach(T,1,.2,1.12,.26,{rod:[0,1,.03],curl:.95,pole:[.9,-.6,-.4]})},
  rail(T,A){reach(T,1,.27,1.42,.18,{rod:[0,1,0],curl:.9,pole:[1,-.6,-.2]})},
  binoc(T,A){for(let s=0;s<2;s++)reach(T,s,.05,1.585,.17,{f:[-.4,.75,-.3],pd:[-.5,0,-1],curl:.6,pole:[1,-.6,.1]});T.kr[0]=-.12},
};
// ---------------------------------------------------------------- recorded movement (data/moves.json, made by motion capture, see CREDITS.md)
let MB=null;const CL={},P1=PARENT.map(()=>new Q()),P2=PARENT.map(()=>new Q()),P3=PARENT.map(()=>new Q()),W0=new Q(),W1=new Q(),W2=new Q(),v2=new V(),pole3=new V(),pole4=new V();
const hash=x=>{const s=sin(x*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export function setMoves(d){const dec=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Int16Array(a.buffer)};for(const[k,c]of Object.entries(d.clips))CL[k]={n:c.n,fps:c.fps,v:c.v,q:dec(c.q),p:dec(c.p)};MB=d.bones}
function sample(c,t,out,pos){t=((t%c.n)+c.n)%c.n;const i=Math.floor(t),j=(i+1)%c.n,w=t-i,m=MB.length;let a=i*m*4,b=j*m*4;const q=c.q;for(let k=0;k<m;k++,a+=4,b+=4){let x=q[b],y=q[b+1],z=q[b+2],u=q[b+3];if(q[a]*x+q[a+1]*y+q[a+2]*z+q[a+3]*u<0){x=-x;y=-y;z=-z;u=-u}out[MB[k]].set(q[a]+(x-q[a])*w,q[a+1]+(y-q[a+1])*w,q[a+2]+(z-q[a+2])*w,q[a+3]+(u-q[a+3])*w).normalize()}
  const p=c.p,e1=i*3,e2=j*3;pos.set(lerp(p[e1],p[e2],w)/8000,lerp(p[e1+1],p[e2+1],w)/8000,lerp(p[e1+2],p[e2+2],w)/8000)}
export const ANIMS=[...Object.keys(BASE),...Object.keys(UP)];
export class Animator{
  constructor(D,bones,seed){this.D=D;this.bones=bones;this.seed=seed;this.scale=1;this.t=seed*20;this.at=0;this.u=0;this.phase=seed;this.freq=0;this.speed=0;this.speedWant=0;this.bpm=112;this.name='idle';this.base='idle';this.up=null;this.G=new Goals();this.q=bones.map(()=>new Q());this.from=bones.map(()=>new Q());this.fromP=new V();this.pos=new V(0,.93,0);this.blend=1;this.bt=.24;this.dt=0;this.lookY=0;this.lookP=0;this.wantY=0;this.wantP=0;this.blinkAt=1+seed*4;this.shot=null;this.ground=null;this.gy=[0,0];this.gh=0}
  k(r){return this.dt>.2?1:1-Math.exp(-r*this.dt)}
  set(name,speed=0){this.speedWant=speed||0;if(this.shot)return;this._set(name||'idle')}
  _set(name){if(name===this.name)return;const[a,b]=name.split('+');let base=a,up=b||null;if(!BASE[a]){base='idle';up=a}const loc=n=>n==='idle'||n==='walk'||n==='run',same=loc(base)&&loc(this.base)&&up===this.up;if(!same){for(let i=0;i<this.q.length;i++)this.from[i].copy(this.q[i]);this.fromP.copy(this.pos);this.blend=0;this.at=0;this.u=0}this.name=name;this.base=base;this.up=up}
  /** play once over the current pose: play('bat',.7,{hit:.5,onHit,then,hold}) */
  play(name,dur=.7,o={}){const back=this.shot?this.shot.back:this.name;this.shot={name,dur,o,back,hit:false};this.name='';this._set(name);this.at=0;this.u=0}
  /** Recorded movement on top of the drawn poses: standing, talking, listening, walking, running, sitting, dancing. Hands that hold or do something keep their own pose. */
  clips(T){const A=this,D=A.D,q=A.q,g=D.f?'f_':'m_',b=A.base,up=A.up,has=k=>CL[g+k],loc=b==='idle'||b==='walk'||b==='run';let key=null,upper=false;const sd=A.seed;
    const vary=(L,len)=>{const i=Math.floor((A.t+sd*97)/len);return L[Math.floor(hash(i*3.7+sd*51)*L.length)]};
    if(b==='dance2')key=has('dance2')?vary(['dance1','dance2'],14):'dance1';else if(b==='sit'){const on=up==='talk'&&(A.speak??(hash(Math.floor((A.t+sd*60)/6.5)*1.3+sd*9)<.4));key=on?vary(['talk1','talk2','talk3','talk4'],8):/^(laugh|wave|clap|cheer|shrug)$/.test(up||'')&&has(up)?up:has('sit2')?vary(['sit1','sit2','sit1','sit3'],11):'sit1';upper=true}
    else if(loc){if(up==='talk'){const on=A.speak??(hash(Math.floor((A.t+sd*60)/6.5)*1.3+sd*9)<.55);if(!on)T.jaw=0;else if(!T.jaw)T.jaw=.42*Math.max(0,sin(A.t*11)*sin(A.t*3.1+sd*7));q[B.jaw].setFromAxisAngle(X,T.jaw*.24);key=on?vary(['talk1','talk2','talk3','talk4'],8):vary(['listen1','listen2','listen1'],7)}
      else if(up==='listen')key=vary(['listen1','listen2'],7);else if(up==='laugh')key='laugh';else if(up==='shrug')key=has('shrug')?'shrug':'talk4';else if(up==='wave'&&has('wave'))key='wave';else if(up==='clap'&&has('clap'))key='clap';else if(up==='cheer'&&has('cheer'))key='cheer';
      else key=A.calm?'idle1':vary(has('idle7')?['idle1','idle2','idle3','idle4','idle1','idle5','idle6','idle2','idle3','idle1','idle6','idle2',sd>.7?'idle7':'idle4']:['idle1','idle2','idle3','idle1','idle4'],9)}
    if(!key||!has(key))return false;key=g+key;
    if(key!==A.ck){if(A.ck&&A.cm>=.4||!A.ck){A.cp=A.ck;A.cpt=A.ct}A.ck=key;A.ct=/wave|shrug/.test(key)?0:sd*CL[key].n;A.cm=A.cp?0:1}
    A.ct+=A.dt*CL[key].fps*(.94+.12*sd);A.cm=Math.min(1,A.cm+A.dt/.55);sample(CL[key],A.ct,P1,v0);
    if(A.cm<1&&CL[A.cp]){A.cpt+=A.dt*CL[A.cp].fps;sample(CL[A.cp],A.cpt,P2,v1);const w=ease(A.cm);for(const i of MB){P1[i].slerpQuaternions(P2[i],P1[i],w)}v0.lerpVectors(v1,v0,w)}
    const v=A.speed/A.scale,wl=loc?smooth(.05,.55,v):0;
    if(wl>0){const L=[g+'walkSlow',g+(sd<.4?'walk':sd<.75?'walk2':'walk3'),g+'walkFast',g+'run'].map(k=>CL[k]).sort((x,y)=>x.v-y.v);let i=0,w=0;const run=L[3],fast=L[2];
      if(v>=fast.v){i=2;w=smooth(2.05,2.75,v)}else if(v>=L[1].v){i=1;w=(v-L[1].v)/(fast.v-L[1].v)}else if(v>L[0].v){w=(v-L[0].v)/(L[1].v-L[0].v)}
      const a=L[i],c=L[i+1],len=lerp(a.v*a.n/a.fps,c.v*c.n/c.fps,w);A.freq=v/len;sample(a,A.phase*a.n,P2,v1);if(w>.01){sample(c,A.phase*c.n,P3,v2);for(const k of MB)P2[k].slerp(P3[k],w);v1.lerp(v2,w)}
      for(const k of MB)P1[k].slerp(P2[k],wl);v0.lerp(v1,wl)}
    const own=up&&!/^(talk|listen|laugh|shrug|wave|clap|cheer)$/.test(up);
    for(const k of MB){if(upper&&(k===0||k>=B.thighL))continue;if((k===B.neck||k===B.head)&&own)continue;if(own){if(k>=B.clavL&&k<=B.tipL&&T.arms[0].mark)continue;if(k>=B.clavR&&k<=B.tipR&&T.arms[1].mark)continue}q[k].copy(P1[k])}
    if(upper){W0.multiplyQuaternions(P1[0],P1[1]).multiply(P1[2]);W1.multiplyQuaternions(q[0],q[1]).invert();q[2].multiplyQuaternions(W1,W0)}
    if(!own){q0.setFromEuler(e.set(A.lookP*.4,A.lookY*.4,0));q[B.neck].multiply(q0);q0.setFromEuler(e.set(A.lookP*.6,A.lookY*.6,0));q[B.head].multiply(q0)}
    if(!upper){A.pos.copy(v0);if(Math.abs(A.gy[0])+Math.abs(A.gy[1])+Math.abs(A.gh)>.004)A.plant()}return true}
  /** feet follow steps and slopes while the recorded walk keeps its style */
  plant(){const A=this,J=A.D.J,q=A.q;A.pos.y+=A.gh;for(let s=0;s<2;s++){const t=s?B.thighR:B.thighL,a=J[t],k=J[t+1],f=J[t+2];const R=wp[t].set(a[0]-J[0][0],a[1]-J[0][1],a[2]-J[0][2]).applyQuaternion(q[0]).add(A.pos);W0.multiplyQuaternions(q[0],q[t]);const K=wp[t+1].set(0,k[1]-a[1],0).applyQuaternion(W0).add(R);W1.multiplyQuaternions(W0,q[t+1]);const F=wp[t+2].set(0,f[1]-k[1],0).applyQuaternion(W1).add(K);W2.multiplyQuaternions(W1,q[t+2]);
      pole3.copy(K).sub(R).add(pole4.copy(K).sub(F)).multiplyScalar(.5);if(pole3.lengthSq()<4e-4)pole3.set(0,0,1).applyQuaternion(q[0]);F.y+=A.gy[s]-A.gh;ik(R,F,a[1]-k[1],k[1]-f[1],pole3,1,W0,W1);q[t].copy(q0.copy(q[0]).invert()).multiply(W0);q[t+1].copy(q0.copy(W0).invert()).multiply(W1);q[t+2].copy(q0.copy(W1).invert()).multiply(W2)}}
  update(dt){this.dt=dt;this.t+=dt;this.at+=dt;const A=this;A.speed=lerp(A.speed,A.speedWant,A.k(14));if(A.speed<.03&&!A.speedWant)A.speed=0;
    if(A.shot){A.u=clamp(A.at/A.shot.dur,0,1);if(!A.shot.hit&&A.u>=(A.shot.o.hit??2)){A.shot.hit=true;A.shot.o.onHit?.()}if(A.shot&&A.at>=A.shot.dur+(A.shot.o.hold||0)){const s=A.shot;A.shot=null;A._set(s.o.then||s.back||'idle');s.o.done?.()}}
    const T=A.G,D=A.D;rest(T,D);A.freq=0;BASE[A.base](T,A);T.arms[0].mark=T.arms[1].mark=false;if(A.up&&UP[A.up])UP[A.up](T,A);
    A.lookY=lerp(A.lookY,A.wantY,A.k(5));A.lookP=lerp(A.lookP,A.wantP,A.k(5));T.nr[1]+=A.lookY*.4;T.kr[1]+=A.lookY*.6;T.kr[0]+=A.lookP;
    A.blinkAt-=dt;if(A.blinkAt<0)A.blinkAt=2+((A.t*7.13)%1)*3.6;const bl=A.blinkAt<.14?1-Math.abs(A.blinkAt-.07)/.07:0;T.lids=Math.max(T.lids,bl);
    A.solve(T);if(MB&&D.real)A.clips(T);A.phase=(A.phase+A.freq*dt)%1;
    if(A.blend<1){A.blend=Math.min(1,A.blend+dt/A.bt);const w=ease(A.blend);for(let i=0;i<A.q.length;i++)A.q[i].slerpQuaternions(A.from[i],q0.copy(A.q[i]),w);A.pos.lerpVectors(A.fromP,v0.copy(A.pos),w)}
    const b=A.bones;b[0].position.copy(A.pos);for(let i=0;i<b.length;i++)b[i].quaternion.copy(A.q[i]);if(A.D.real){b[B.lids].scale.y=1;b[B.lids].quaternion.setFromAxisAngle(X,T.lids*.62)}else b[B.lids].scale.y=lerp(.02,1,T.lids)}
  solve(T){const A=this,J=A.D.J,q=A.q,W=wq;
    // real ground height under each foot (the player and people close by)
    if(A.ground&&/^(idle|walk|run|batStance|ready|dance|dance2|fold|kite|sweep|pray|salute)$/.test(A.base)){for(let s=0;s<2;s++){const l=T.legs[s],g=clamp(A.ground(l.p[0],l.p[2])/A.scale,-.34,.34);A.gy[s]=lerp(A.gy[s],g,A.k(18))}A.gh=lerp(A.gh,Math.min(0,A.gy[0],A.gy[1]),A.k(12));T.legs[0].p[1]+=A.gy[0];T.legs[1].p[1]+=A.gy[1];T.hp[1]+=A.gh}else{A.gy[0]=A.gy[1]=0;A.gh=0}
    A.pos.set(T.hp[0],T.hp[1],T.hp[2]);
    eul(q[0],T.hr);eul(q[1],T.sr);eul(q[2],T.cr);eul(q[3],T.nr);eul(q[4],T.kr);q[B.jaw].setFromAxisAngle(X,T.jaw*.24);q[B.lids].identity();eul(q[B.clavL],T.cl[0]);eul(q[B.clavR],T.cl[1]);
    W[0].copy(q[0]);wp[0].copy(A.pos);for(const i of ORDER){const p=PARENT[i];wp[i].set(J[i][0]-J[p][0],J[i][1]-J[p][1],J[i][2]-J[p][2]).applyQuaternion(W[p]).add(wp[p]);if(i<3||i===B.clavL||i===B.clavR)W[i].multiplyQuaternions(W[p],q[i])}
    for(let s=0;s<2;s++){const g=S(s);
      {const t=s?B.thighR:B.thighL,l=T.legs[s];if(l.ik){v0.set(l.p[0],l.p[1],l.p[2]);ik(wp[t],v0,J[t][1]-J[t+1][1],J[t+1][1]-J[t+2][1],v1.set(l.pole[0],l.pole[1],l.pole[2]),1,W[t],W[t+1]);q[t].copy(inv.copy(W[0]).invert()).multiply(W[t]);q[t+1].copy(inv.copy(W[t]).invert()).multiply(W[t+1]);q1.setFromEuler(e.set(l.pitch,l.yaw,0));q[t+2].copy(inv.copy(W[t+1]).invert()).multiply(q1)}
        else{q[t].setFromAxisAngle(Z,g*l.abd).multiply(q1.setFromAxisAngle(X,-l.flex)).multiply(q1.setFromAxisAngle(Y,g*l.tw));q[t+1].setFromAxisAngle(X,l.knee);q[t+2].setFromAxisAngle(X,l.ank)}q[t+3].setFromAxisAngle(X,l.toe)}
      {const u=s?B.armR:B.armL,a=T.arms[s],p=u-1,L1=J[u][1]-J[u+1][1],L2=J[u+1][1]-J[u+2][1];if(a.ik){v0.set(a.p[0],a.p[1],a.p[2]);v1.set(a.pole[0],a.pole[1],a.pole[2]);if(!a.space){if(A.D.map)v0.y=A.D.map(v0.y);v0.x-=J[2][0];v0.y-=J[2][1];v0.z-=J[2][2];v0.applyQuaternion(W[2]).add(wp[2]);v1.applyQuaternion(W[2])}ik(wp[u],v0,L1,L2,v1,-1,W[u],W[u+1]);q[u].copy(inv.copy(W[p]).invert()).multiply(W[u]);q[u+1].copy(inv.copy(W[u]).invert()).multiply(W[u+1]);
          if(a.rod||a.f){const sp=a.space?null:W[2];if(a.rod){bz.set(a.rod[0],a.rod[1],a.rod[2]);if(sp)bz.applyQuaternion(sp);bz.normalize();by.set(0,1,0).applyQuaternion(W[u+1]);by.addScaledVector(bz,-by.dot(bz));if(by.lengthSq()<1e-3){by.set(0,0,1).applyQuaternion(W[u+1]);by.addScaledVector(bz,-by.dot(bz))}by.normalize();bx.crossVectors(by,bz)}
            else{by.set(-a.f[0],-a.f[1],-a.f[2]);bx.set(a.pd[0],a.pd[1],a.pd[2]).multiplyScalar(s?1:-1);if(sp){by.applyQuaternion(sp);bx.applyQuaternion(sp)}by.normalize();bx.addScaledVector(by,-bx.dot(by)).normalize();bz.crossVectors(bx,by)}
            m4.makeBasis(bx,by,bz);W[u+2].setFromRotationMatrix(m4);q[u+2].copy(inv.copy(W[u+1]).invert()).multiply(W[u+2])}
          else q[u+2].setFromEuler(e.set(a.w[0],a.w[1],g*a.w[2]))}
        else{q[u].setFromAxisAngle(Z,g*a.abd).multiply(q1.setFromAxisAngle(X,-a.flex)).multiply(q1.setFromAxisAngle(Y,-g*a.tw));q[u+1].setFromAxisAngle(X,-a.elb);q[u+2].setFromEuler(e.set(a.w[0],a.w[1],g*a.w[2]))}
        const c=T.curl[s]*-g;q[u+3].setFromAxisAngle(Z,c*1.35);q[u+4].setFromAxisAngle(Z,c*1.5)}}}
}
const ORDER=[1,2,B.clavL,B.clavR,B.armL,B.armR,B.thighL,B.thighR];
const wq=PARENT.map(()=>new Q()),wp=PARENT.map(()=>new V()),inv=new Q(),d=new V(),pp=new V(),E=new V(),up=new V(),lo=new V(),hx=new V();
/** two bones from R to T; rest direction -y; sign 1: joint bends like a knee towards the pole, -1: like an elbow */
function ik(R,T,a,b,pole,sign,QU,QL){d.subVectors(T,R);let l=d.length();if(l<1e-5){d.set(0,-1,0);l=1e-5}else d.divideScalar(l);l=clamp(l,Math.abs(a-b)+.02,(a+b)*.9995);const ca=clamp((a*a+l*l-b*b)/(2*a*l),-1,1),sa=Math.sqrt(1-ca*ca);pp.copy(pole).addScaledVector(d,-pole.dot(d));if(pp.lengthSq()<1e-6)pp.set(1,0,0).addScaledVector(d,-d.x);pp.normalize();
  up.copy(d).multiplyScalar(ca).addScaledVector(pp,sa);E.copy(up).multiplyScalar(a);lo.copy(d).multiplyScalar(l).sub(E).normalize();hx.crossVectors(pp,d).multiplyScalar(sign).normalize();
  by.copy(up).negate();bz.crossVectors(hx,by);m4.makeBasis(hx,by,bz);QU.setFromRotationMatrix(m4);by.copy(lo).negate();bz.crossVectors(hx,by);m4.makeBasis(hx,by,bz);QL.setFromRotationMatrix(m4)}
