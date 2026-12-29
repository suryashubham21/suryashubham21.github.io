// MANIT-ROLTA Incubation Centre (b148): white hall under one bright teal barrel vault, inside a round white ring beam with red paved crescents.
// Local frame: +z looks north-east to the entrance path, x to the right (north-west). Origin = centre of the ring (radius from the map).
import * as THREE from 'three';
import {Kit,site} from '../core/kit.js';
import {rng} from '../core/util.js';
import {reserve} from './mb_util.js';
const WH='plaster#fbfaf5',W2='plaster#efeee8',TEAL='sheet#35b9bd',TEAL2='sheet#2aa2a8',BLUE='glass#1d4f86',RED='paver#c4564a',GL='glass#26343c',FR='paint#eef0ee',R=24;
export default async function build(W){const b=site('b148');W.claim('b148');const k=new Kit(W,'incubation',{at:[-140.6,18.1],rot:2.275,y:b.base}),r=rng(9),X0=-14.3,X1=12.4,ZF=17.9,ZB=-12,V0=-10.3,V1=8.2,VC=(V0+V1)/2,VW=(V1-V0)/2,VF=12.4,VB=-20;
  const box=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],S=(z,a,c)=>[[a,z],[c,z]],N=(z,a,c)=>[[c,z],[a,z]],E=(x,a,c)=>[[x,c],[x,a]],Wt=(x,a,c)=>[[x,a],[x,c]];
  const row=(L,w,h,y,n,o={})=>Array.from({length:n},(_,i)=>({x:(i+.5)*L/n-w/2,y,w,h,win:{frame:FR,mull:o.mull||3,trans:o.trans,fw:.06}}));
  // ---- low white block around the hall: front range, two aisles, all with white terrace roofs
  const h0=4.7,wall=(p,ops,y1=h0,o={})=>k.wall(WH,p[0],p[1],-.1,y1,ops.map(q=>({...q,y:q.y+.1})),o);
  wall(S(ZF,X0,-8),[{x:1.2,y:1.1,w:3.9,h:1.7,win:{frame:FR,mull:4}}]);wall(S(ZF,2.4,X1),[{x:1.6,y:1.1,w:2.8,h:1.7,win:{frame:FR,mull:3}},{x:5.8,y:1.1,w:2.8,h:1.7,win:{frame:FR,mull:3}}]);
  wall(E(X1,ZB,ZF),row(29.9,2.5,1.7,1.1,7));wall(Wt(X0,ZB,ZF),row(29.9,2.5,1.7,1.1,7));wall(N(ZB,X0,V0),[]);wall(N(ZB,V1,X1),[]);
  k.flat('concrete#f2f1ec',box(X0,ZB,X1,ZF),h0-.7,{});k.parapet(WH,box(X0,ZB,X1,ZF),h0-.7,.72,.22);
  k.lod('mid',()=>{for(const p of[S(ZF,X0,-8),S(ZF,2.4,X1),E(X1,ZB,ZF),Wt(X0,ZB,ZF)])k.onWall(...p,0,(k,L)=>{k.boxAB(W2,0,2.98,0,L,3.1,.45,{skip:'k'});k.boxAB(W2,0,.82,0,L,.94,.1,{skip:'k'})})});
  // ---- hall walls under the vault, ribbon of dark windows below the eaves
  const HE=8.3,rib=(L,n)=>row(L,L/n-.5,1.05,6.4,n,{mull:4});
  k.wall(WH,...S(VF,V0,V1),h0-.8,HE,rib(18.5,4).map(q=>({...q,y:q.y-h0+.8})),{});k.wall(WH,...E(V1,VB,VF),-.1,HE,rib(32.4,7).map(q=>({...q,y:q.y+.1})),{});k.wall(WH,...Wt(V0,VB,VF),-.1,HE,rib(32.4,7).map(q=>({...q,y:q.y+.1})),{});k.wall(WH,...N(VB,V0,V1),-.1,HE,[...rib(18.5,4),{x:7.6,y:0,w:2.2,h:2.4,door:{m:'paint#5d7276',frame:FR}}].map(q=>({...q,y:q.y+.1})),{});
  k.lod('mid',()=>{for(const p of[S(VF,V0,V1),E(V1,VB,VF),Wt(V0,VB,VF),N(VB,V0,V1)])k.onWall(...p,0,(k,L)=>{k.boxAB(W2,0,7.6,0,L,7.74,.5,{skip:'k'});k.boxAB(W2,0,6.12,0,L,6.24,.14,{skip:'k'})})});
  // ---- the vault: circular arc, standing seams, blue glazed end
  const rise=3.9,Ra=(VW*VW+rise*rise)/(2*rise),am=Math.asin(VW/Ra),n=18,P=(i,q=0)=>{const a=-am+2*am*i/n;return[VC+Math.sin(a)*(Ra+q),HE+rise-Ra+Math.cos(a)*(Ra+q)]},f=VF+.75,bk=VB-.75;
  for(let i=0;i<n;i++){const a=P(i,.12),c=P(i+1,.12),a2=P(i),c2=P(i+1),nm=p=>{const x=p[0]-VC,y=p[1]-(HE+rise-Ra),l=Math.hypot(x,y);return[x/l,y/l,0]},m=i%2?TEAL:TEAL2;k.quad(m,[a[0],a[1],f],[c[0],c[1],f],[c[0],c[1],bk],[a[0],a[1],bk]);k.quad('sheet#dfe9e8',[c2[0],c2[1],f],[a2[0],a2[1],f],[a2[0],a2[1],bk],[c2[0],c2[1],bk]);
    for(const[z,s]of[[f,1],[bk,-1]]){const q=[[a2[0],a2[1],z],[c2[0],c2[1],z],[c[0],c[1],z],[a[0],a[1],z]];k.quad(WH,...(s>0?q:q.reverse()))}
    for(const[z,s,g]of[[VF,1,BLUE],[VB,-1,WH]]){const q=[[a2[0],HE,z],[c2[0],HE,z],[c2[0],c2[1],z],[a2[0],a2[1],z]];k.quad(g,...(s>0?q:q.reverse()))}
    if(i&&i<n)k.lod('mid',()=>{const p=P(i);k.boxAB(FR,p[0]-.035,HE,VF,p[0]+.035,p[1],VF+.07,{skip:'kb'})});
    k.lod('mid',()=>{const p=P(i,.12),u=nm(p);k.beam('paint#2c9ea4',[p[0]+u[0]*.03,p[1]+u[1]*.03,f],[p[0]+u[0]*.03,p[1]+u[1]*.03,bk],.05,.06)})}
  k.lod('mid',()=>{for(const y of[HE+1.3,HE+2.6]){const w=Math.sqrt(Ra*Ra-(y-HE-rise+Ra)**2);k.boxAB(FR,VC-w,y-.03,VF,VC+w,y+.03,VF+.06,{skip:'k'})}});
  k.boxAB(WH,V0-.5,HE-.18,VB-.4,V0+.05,HE+.16,f,{});k.boxAB(WH,V1-.05,HE-.18,VB-.4,V1+.5,HE+.16,f,{});
  // white pylons at the corners of the hall, taller than the eaves
  for(const x of[V0-.35,V1+.35])for(const z of[VF+.2,VB-.1]){k.boxAB(WH,x-.35,0,z-.35,x+.35,HE+1.9,z+.35,{skip:'b',solid:true});k.lod('mid',()=>k.bar('paint#c9ccca',[x,HE+1.9,z],[x,HE+3.6,z],.03,5))}
  // ---- porch: dark recess, dark flat canopy, steps, ramp with white rails, name
  k.boxAB('concrete#75706d',-8.6,3.75,ZF-.2,3,4.15,22.6,{});k.boxAB(WH,-8.7,3.65,22.5,3.1,4.25,22.75,{});for(const x of[-8.2,-2.8,2.6])k.boxAB(WH,x-.25,0,21.6,x+.25,3.75,22.1,{skip:'tb',solid:true});
  k.boxAB(WH,-8.2,0,ZF-3,-8,3.75,ZF,{skip:'tb',solid:true});k.boxAB(WH,2.2,0,ZF-3,2.4,3.75,ZF,{skip:'tb',solid:true});k.wall('plaster#8f8d88',[-8,ZF-3],[2.2,ZF-3],0,3.75,[{x:.8,y:.45,w:2.2,h:2.5,win:{frame:FR,mull:3}},{x:3.7,y:.3,w:2.8,h:2.45,door:{glass:true,leaves:2,frame:FR}},{x:7.2,y:.45,w:2.2,h:2.5,win:{frame:FR,mull:3}}]);
  k.quad('concrete#d9d6cf',[-8,3.74,ZF-3],[2.2,3.74,ZF-3],[2.2,3.74,ZF],[-8,3.74,ZF]);k.boxAB('granite#8b7f77',-8.4,0,ZF-3,2.8,.3,22.4,{skip:'bk'});k.floor(-2.8,19,11.2,7,.3);k.boxAB('granite#988c83',-7,0,22.4,1.4,.15,22.85,{skip:'bk'});k.floor(-2.8,22.6,8.4,.45,.15);
  k.lod('mid',()=>{for(const x of[-6,-2.8,.4])k.boxAB('lamp#fff3da',x-.5,3.68,19.4,x+.5,3.74,19.6,{skip:'t'})});
  k.sign(['मैनिट-रोल्टा इन्क्यूबेशन सेंटर','MANIT-ROLTA INCUBATION CENTRE'],-2.8,3.95,22.765,9.6,.56,{fg:'#1c4f86',size:.8,far:260});
  for(const z of[19,21]){k.quad('concrete#c9c5bc',[2.8,.3,z],[2.8,.3,z],[10.5,.02,z],[10.5,.02,z])}k.quad('concrete#d2cec5',[2.8,.3,21.2],[10.2,.01,21.2],[10.2,.01,19.4],[2.8,.3,19.4]);k.in(6.5,0,20.3,-Math.PI/2,()=>k.ramp(0,0,1.8,7.4,.02,.3));k.lod('mid',()=>{for(const z of[19.3,21.3]){for(const y of[.5,.95])k.bar(FR,[2.8,.3+y,z],[10.2,y,z],.03,5);for(let i=0;i<5;i++){const t=i/4;k.bar(FR,[2.8+7.4*t,.3*(1-t),z],[2.8+7.4*t,.95+.3*(1-t),z],.025,5)}}});
  // ---- ring: base wall, slim posts, beam; open where the path comes in
  const A=t=>[Math.sin(t)*R,Math.cos(t)*R],gap=.42,m=60,ins=(p,d)=>[p[0]*(1-d/R),p[1]*(1-d/R)];
  for(let i=0;i<m;i++){const t0=-.12+gap+(2*Math.PI-2*gap)*i/m,t1=-.12+gap+(2*Math.PI-2*gap)*(i+1)/m,p=A(t0),q=A(t1),p1=ins(p,.42),q1=ins(q,.42),y0=3.3,y1=3.72;
    k.quad(WH,[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]);k.quad(WH,[q1[0],y0,q1[1]],[p1[0],y0,p1[1]],[p1[0],y1,p1[1]],[q1[0],y1,q1[1]]);k.quad(WH,[p[0],y1,p[1]],[q[0],y1,q[1]],[q1[0],y1,q1[1]],[p1[0],y1,p1[1]]);k.quad(W2,[p1[0],y0,p1[1]],[q1[0],y0,q1[1]],[q[0],y0,q[1]],[p[0],y0,p[1]]);
    // the beam meets the ground on low walls beside the red crescents
    const mid=(t0+t1)/2,side=Math.sin(mid),right=side>.35,left=side<-.45&&Math.cos(mid)<.1;if(right||left){k.quad(WH,[p[0],0,p[1]],[q[0],0,q[1]],[q[0],.85,q[1]],[p[0],.85,p[1]]);k.quad(WH,[q1[0],0,q1[1]],[p1[0],0,p1[1]],[p1[0],.85,p1[1]],[q1[0],.85,q1[1]]);k.quad(W2,[p[0],.85,p[1]],[q[0],.85,q[1]],[q1[0],.85,q1[1]],[p1[0],.85,p1[1]]);k.collideSeg(p,q,.42,0,.85)}
    if(i%4===0||i===m-1){const c=ins(i===m-1?q:p,.21);k.boxAB(WH,c[0]-.16,0,c[1]-.16,c[0]+.16,y0,c[1]+.16,{skip:'tb',solid:true})}}
  k.lod('mid',()=>{for(const t of[.75,1.15,1.6,2.05,2.5,3.6,4.1]){const p=ins(A(t),.21),d=Math.abs(p[0])>Math.abs(p[1])?[p[0]>0?X1:X0,p[1]*.8]:[p[0]*.7,p[1]>0?ZF:VB];if(Math.hypot(d[0]-p[0],d[1]-p[1])<16&&d[1]<ZF+.1&&d[1]>ZB)k.beam(WH,[p[0],3.5,p[1]],[d[0],3.5,d[1]],.18,.3)}});
  // red crescents and the white apron
  const cres=(m2,t0,t1,xe,y)=>{const q=[];for(let i=0;i<=20;i++)q.push(ins(A(t0+(t1-t0)*i/20),.4));k.flat(m2,[...q,[xe,q[20][1]],[xe,q[0][1]]],y)};cres(RED,.72,2.62,X1,.1);cres(RED,Math.PI+.68,Math.PI+1.45,X0,.1);
  k.flat('concrete#ece9e2',[[X0-3,ZF+3.4],[-8.6,ZF+3.4],[-8.6,ZF],[X0,ZF],[X0,2],[X0-3,2]],.08);k.flat('concrete#ece9e2',[[2.8,ZF+3.4],[13,ZF+3.4],[13,ZF],[2.8,ZF]],.075);
  k.lod('mid',()=>{for(let i=0;i<26;i++){const t=i%2?.9+r()*1.6:4+r()*.8,d=1.2+r()*.5,p=ins(A(t),d);const w=k.world(p[0],.08,p[1]),u=r();(W.plantings||(W.plantings=[])).push([u<.7?'shrub':'boug',w[0],w[2],.40+r()*.18,.9+r()*.3,0,undefined,i,w[1]])}for(const[x,z]of[[16.8,3],[17.5,-4],[16,9]])k.prop('stonebench',x,.1,z,-Math.PI/2)});
  for(const x of[-9.6,3.9])k.prop('flowerpot',x,.08,22.8,0,{s:1.5});for(let i=0;i<3;i++)k.boxAB('paint#dcdad3',-13.4,4.02,-8+i*3,-12.5,4.8,-7.6+i*3,{skip:'b'});
  // red path towards the garden road, laid on the terrain
  const H=(x,z)=>W.terrain.height(x,z),a=k.world(-2.8,0,22.9),e=[-93.5,0,-20.6],L=Math.hypot(e[0]-a[0],e[2]-a[2]),ux=(e[0]-a[0])/L,uz=(e[2]-a[2])/L,n2=Math.ceil(L/3),kp=new Kit(W,'incubation:path',{at:[0,0],y:0});for(let i=0;i<n2;i++)for(const[v0,v1,mm]of[[-5,-2.5,RED],[-2.5,0,RED],[0,2.4,RED]]){const q=[[i,v0],[i+1,v0],[i+1,v1],[i,v1]].map(([t,v])=>{const x=a[0]+ux*L*t/n2-uz*v,z=a[2]+uz*L*t/n2+ux*v;return[x,H(x,z)+.06,z]});const o=(q[1][0]-q[0][0])*(q[2][2]-q[0][2])-(q[1][2]-q[0][2])*(q[2][0]-q[0][0])<0?q:q.reverse();kp.poly(mm,o,o.map(p=>[p[0],p[2]]),[0,1,0])}kp.done();
  reserve(W,Array.from({length:28},(_,i)=>{const p=k.world(Math.sin(i/28*6.283)*26,0,Math.cos(i/28*6.283)*26);return[p[0],p[2]]}));
  k.done();const p=k.world(-3,0,38);
  W.addPlace({id:'incubation',name:'Rolta Incubation Centre',cat:'academic',pos:[+p[0].toFixed(1),+p[2].toFixed(1)],face:k.rot+Math.PI,r:42,text:'A white hall under a single teal barrel vault. A thin white ring beam runs around it and holds two crescents of red paving.',facts:[['Also called','MANIT-ROLTA Incubation Centre'],['Look for','the blue glazed end of the vault']]})}
