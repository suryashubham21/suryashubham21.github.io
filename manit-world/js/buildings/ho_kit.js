// Shared drawing tools of the hostel modules: a massing solver (which wall of which wing is really visible),
// facade painters for the white-and-ochre hostels, instanced facade parts, porches, gates, sheds and tanks.
import * as THREE from 'three';
import {Kit,site} from '../core/kit.js';
import {rng,area,inPoly} from '../core/util.js';
export {Kit,site,rng};
/** A wing as a box in plan. o: f = facade style per side {N,E,S,W,'*'}, par = parapet height, roof, S = settings for the painters. */
export const rect=(x0,z0,x1,z1,h,o={})=>({p:[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],h,box:true,...o});
export const poly=(p,h,o={})=>({p:area(p)>0?p:[...p].reverse(),h,...o});
/** Outer wall pieces of a group of wings: {A,i,side,p0,p1,L,y0,y1}. Walls hidden behind an equally high neighbour vanish, lower neighbours cut the bottom. */
export function faces(parts){
  const out=[];
  for(const A of parts){if(A.ghost)continue;const P=A.p,n=P.length;
    for(let i=0;i<n;i++){const r=P[i],l=P[(i+1)%n],dx=r[0]-l[0],dz=r[1]-l[1],L=Math.hypot(dx,dz);if(L<.08)continue;
      const ux=dx/L,uz=dz/L,ox=l[0]-uz*.08,oz=l[1]+ux*.08,cuts=[0,L],near=parts.filter(Q=>Q!==A&&!Q.ghost);
      for(const Q of near)for(let j=0;j<Q.p.length;j++){const a=Q.p[j],b=Q.p[(j+1)%Q.p.length],ex=b[0]-a[0],ez=b[1]-a[1],den=ux*ez-uz*ex;if(Math.abs(den)<1e-6)continue;const t=((a[0]-ox)*ez-(a[1]-oz)*ex)/den,s=((a[0]-ox)*uz-(a[1]-oz)*ux)/den;if(t>.04&&t<L-.04&&s>-1e-6&&s<1+1e-6)cuts.push(t)}
      cuts.sort((a,b)=>a-b);let cur=null;
      const put=()=>{if(cur&&cur.y0<A.h-.02&&cur.t1-cur.t0>.05)out.push({A,i,side:A.box?'NESW'[i]:String(i),p0:[l[0]+ux*cur.t0,l[1]+uz*cur.t0],p1:[l[0]+ux*cur.t1,l[1]+uz*cur.t1],L:cur.t1-cur.t0,y0:cur.y0,y1:A.h,low:cur.y0<0})};
      for(let c=0;c<cuts.length-1;c++){const t0=cuts[c],t1=cuts[c+1];if(t1-t0<.03)continue;const m=(t0+t1)/2,x=ox+ux*m,z=oz+uz*m;let y0=A.y0??-.5;for(const Q of near)if(inPoly(x,z,Q.p)&&Q.h>y0)y0=Q.h;if(cur&&Math.abs(cur.y0-y0)<.01)cur.t1=t1;else{put();cur={t0,t1,y0}}}put()}}
  return out}
/** Draws roofs, parapets, walls (through the painters) and colliders of a group of wings. A painter that returns true looks after its own collider. */
export function mass(k,parts,paint,o={}){
  for(const A of parts)if(A.roof!==false)k.flat(A.roof||'concrete#a39c8f',A.p,A.h);
  for(const f of faces(parts)){const A=f.A,st=(typeof A.f==='string'?A.f:A.f?.[f.side]??A.f?.['*'])||'plain',fn=paint[st];
    if(!fn){console.warn('hostel style?',st);continue}
    k.onWall(f.p0,f.p1,0,()=>{const own=fn(k,f,A);const pr=A.par||0,h=A.h;if(pr>0){const t=A.pt||.18,c=A.cap||A.wall||'plaster:hostelWhite';k.quad(c,[0,h+pr,0],[f.L,h+pr,0],[f.L,h+pr,-t],[0,h+pr,-t]);k.quad(A.wall||c,[f.L,h,-t],[0,h,-t],[0,h+pr,-t],[f.L,h+pr,-t])}
      if(!own&&A.solid!==false&&f.y0<2.5)k.collide(0,-.3,f.L,0,f.y0,A.h+pr)})}
}
/** Wall skin of one face piece; openings are given with y from the building datum. */
export function skin(k,ref,f,ops=[],o={}){const y0=o.y0??f.y0,y1=o.y1??f.y1+(f.A.par||0),l=ops.filter(q=>q.y>=y0+.05&&q.y+q.h<=y1&&q.x>.04&&q.x+q.w<f.L-.04).map(q=>({...q,y:q.y-y0}));k.wall(ref,[0,0],[f.L,0],y0,y1,l,{solid:false,v0:y0,...o});return l}
export const spread=(L,n,w,o)=>Array.from({length:n},(_,i)=>({x:L*(i+.5)/n-w/2,w,...o}));
const S0={pl:.6,fh:3.2,n:4,white:'plaster:hostelWhite',och:'plaster#e1ab4c',door:'#d9601f',shade:'plaster#cfc8b6'};
export const setting=o=>({...S0,...o});
export const fl=(S,i)=>S.pl+i*S.fh;

// ------------------------------------------------------------------ instanced parts
let done=false;
export function parts(W){if(done)return;done=true;const D=W.props.define.bind(W.props);
  const dark='glass#2a363d',fr='paint#ded9cc';
  /** Window or door frame drawn on a wall plane. */
  const frame=(k,x0,y0,x1,y1,z=.03,m=fr,cross=.62)=>{const t=.045,b=(a,c,d,e)=>k.boxAB(m,a,c,.005,d,e,z,{skip:'k'});b(x0,y0,x0+t,y1);b(x1-t,y0,x1,y1);b(x0,y0,x1,y0+t);b(x0,y1-t,x1,y1);if(cross){b(x0,y0+(y1-y0)*cross-t/2,x1,y0+(y1-y0)*cross+t/2);b((x0+x1)/2-t/2,y0,(x0+x1)/2+t/2,y0+(y1-y0)*cross)}};
  const bay=(name,och,door)=>{
    // origin: middle of the bay on the wall face at floor level
    D(name,k=>{k.quad(dark,[-1.7,.95,.012],[-.95,.95,.012],[-.95,2.35,.012],[-1.7,2.35,.012]);k.quad('paint'+door,[-.55,.02,.012],[.3,.02,.012],[.3,2.12,.012],[-.55,2.12,.012]);k.quad(dark,[.66,.95,.012],[1.41,.95,.012],[1.41,2.35,.012],[.66,2.35,.012]);
      k.boxAB(och,-.72,-.22,0,1.82,.3,1.15,{skip:'k'});k.boxAB(och,.78,.3,1.05,1.82,1.05,1.15,{skip:'b'});k.boxAB(och,1.68,.3,0,1.82,2.99,1.05,{skip:'kbt'});
      k.poly('plaster#efeadd',[[-1.82,2.42,.42],[-.86,2.42,.42],[-.86,2.72,0],[-1.82,2.72,0]],[[0,0],[1,0],[1,.5],[0,.5]]);k.quad('plaster#cfc8b6',[-1.82,2.42,0],[-.86,2.42,0],[-.86,2.42,.42],[-1.82,2.42,.42])},{far:1400});
    D(name+'d',k=>{frame(k,-1.7,.95,-.95,2.35);frame(k,.66,.95,1.41,2.35);k.boxAB('paint#5b2f1a',-.6,0,.005,-.55,2.17,.05,{skip:'kb'});k.boxAB('paint#5b2f1a',.3,0,.005,.35,2.17,.05,{skip:'kb'});k.boxAB('paint#5b2f1a',-.6,2.12,.005,.35,2.17,.05,{skip:'k'});
      k.boxAB('paint'+door,-.45,.2,.012,.2,.95,.03,{skip:'k'});k.boxAB('paint'+door,-.45,1.1,.012,.2,1.95,.03,{skip:'k'});
      const m='paint#3a3532';for(let i=1;i<=5;i++)k.boxAB(m,-.72,.3+i*.15-.012,1.09,.78,.3+i*.15+.012,1.114,{skip:'lr'});for(const x of[-.7,0,.74])k.boxAB(m,x,.3,1.085,x+.03,1.05,1.12,{skip:'b'});for(let i=1;i<=5;i++)k.boxAB(m,-.715,.3+i*.15-.012,0,-.69,.3+i*.15+.012,1.1,{skip:'fk'});
      k.boxAB('plaster#efeadd',-1.75,.88,0,-.9,.95,.1,{skip:'k'})},{far:170});
    D(name+'h',k=>{k.boxAB(och,-.74,2.72,0,1.84,3.02,1.2,{skip:'k'})},{far:1400})};
  bay('ho_bay8','plaster#e1ab4c','#d9601f');bay('ho_bay10','plaster#e29f48','#6f8486');
  const wash=['#c8463d','#3f63a0','#e9e4d8','#d9b13f','#3d6f58','#8d8f96','#d98fa0','#2b2d33'];
  for(let v=0;v<4;v++)D('ho_wash'+v,k=>{const r=rng(31+v*7);let x=-.6;while(x<.55){const w=.22+r()*.28,h=.35+r()*.4,c='fabric'+wash[r()*8|0];k.quad(c,[x,1.02-h,1.13],[x+w,1.02-h,1.135],[x+w,1.06,1.13],[x,1.06,1.13]);k.quad(c,[x+w,1.02-h*.8,1.08],[x,1.02-h*.8,1.08],[x,1.06,1.1],[x+w,1.06,1.1]);x+=w+.06+r()*.3}},{far:150});
  // round-arched ochre surround of the head block; origin = bottom left corner of the glass
  const arch=(name,w,h,och)=>D(name,k=>{const s=.075,d=.045;k.boxAB(och,-s,-s,0,w+s,0,d,{skip:'k'});k.boxAB(och,-s,0,0,0,h,d,{skip:'ktb'});k.boxAB(och,w,0,0,w+s,h,d,{skip:'ktb'});const n=10,q=(R,a)=>[w/2+Math.cos(a)*R,h+Math.sin(a)*R];for(let i=0;i<n;i++){const a=i/n*Math.PI,b=(i+1)/n*Math.PI,i1=q(w/2,a),i2=q(w/2,b),o1=q(w/2+s,a),o2=q(w/2+s,b);k.quad(och,[...i1,d],[...o1,d],[...o2,d],[...i2,d]);k.quad(och,[...o1,d],[...o1,0],[...o2,0],[...o2,d]);k.quad(och,[...i2,d],[...i2,0],[...i1,0],[...i1,d])}},{far:520});
  arch('ho_arch8',.78,1.4,'paint#dcab55');arch('ho_archs8',.52,1.5,'paint#dcab55');arch('ho_arch10',.78,1.4,'paint#dc8f34');arch('ho_archs10',.52,1.5,'paint#dc8f34');
  // plain window of side walls; origin = middle bottom of the glass
  D('ho_win',k=>{k.quad(dark,[-.6,0,.012],[.6,0,.012],[.6,1.35,.012],[-.6,1.35,.012]);k.boxAB('plaster#efeadd',-.72,1.42,0,.72,1.5,.45,{skip:'k'})},{far:1400});
  D('ho_wind',k=>{frame(k,-.6,0,0,1.35);frame(k,0,0,.6,1.35);k.boxAB('plaster#efeadd',-.68,-.07,0,.68,0,.09,{skip:'k'})},{far:170});
  D('ho_vent',k=>{k.quad('glass#39444a',[-.21,0,.012],[.21,0,.012],[.21,.5,.012],[-.21,.5,.012])},{far:1000});
  D('ho_ventd',k=>{for(const[a,b,c,d]of[[-.25,-.04,-.21,.54],[.21,-.04,.25,.54],[-.21,-.04,.21,0],[-.21,.5,.21,.54]])k.boxAB('paint#e9e6dc',a,b,0,c,d,.04,{skip:'k'});for(const y of[.13,.25,.37])k.boxAB('paint#7e878a',-.21,y,.012,.21,y+.03,.03,{skip:'klr'})},{far:150});
  D('ho_door',k=>{k.quad('paint#7a4a2b',[-.48,0,.012],[.48,0,.012],[.48,2.1,.012],[-.48,2.1,.012]);k.quad('glass#3a474c',[.75,1,.012],[1.45,1,.012],[1.45,2.1,.012],[.75,2.1,.012])},{far:240});
  // roof things
  D('ho_tank',k=>{const c='paint#e9e9e4';k.cyl(c,0,0,0,.75,1.25,{seg:14});for(const y of[.3,.62,.94])k.cyl('paint#d6d8d5',0,y,0,.77,.05,{seg:14,cap:false});k.cyl(c,0,1.25,0,.75,.22,{r2:.25,seg:14});k.cyl('paint#c9cbc8',0,1.47,0,.25,.08,{seg:10})},{far:1200});
  D('ho_pipes',k=>{for(const[x,z,h]of[[0,.07,2.1],[.2,.07,1.7],[.38,.08,2.3]])k.cyl('paint#ebe9e2',x,0,z,.05,h,{seg:6})},{far:500});
  // simple parked two-wheelers
  const wheel=(k,x,r,t,m)=>{const n=12;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(R,q,z)=>[x+Math.cos(q)*R,r+Math.sin(q)*R,z];k.quad(m,p(r,a,-t),p(r,a,t),p(r,b,t),p(r,b,-t));k.quad(m,p(r*.78,a,t),p(r,a,t),p(r,b,t),p(r*.78,b,t));k.quad(m,p(r,a,-t),p(r*.78,a,-t),p(r*.78,b,-t),p(r,b,-t))}};
  for(const[i,c]of['#8f1f27','#1d1f24','#3a3d44'].entries())D('ho_bike'+i,k=>{const bk='paint#1b1c1e',st='steel#b9bcbd',cc='paint'+c;for(const x of[-.63,.63])wheel(k,x,.3,.045,bk);
    k.boxAB('paint#3a3d40',-.2,.2,-.13,.22,.5,.13);k.beam('paint#2a2c2e',[-.55,.3,-.1],[-.15,.42,-.1],.05,.05);k.beam('paint#2a2c2e',[-.55,.3,.1],[-.15,.42,.1],.05,.05);
    k.quad(cc,[-.12,.62,.12],[.36,.66,.12],[.3,.86,.08],[-.08,.8,.08]);k.quad(cc,[.36,.66,-.12],[-.12,.62,-.12],[-.08,.8,-.08],[.3,.86,-.08]);k.quad(cc,[-.08,.8,.08],[.3,.86,.08],[.3,.86,-.08],[-.08,.8,-.08]);k.quad(cc,[.36,.66,.12],[.36,.66,-.12],[.3,.86,-.08],[.3,.86,.08]);
    k.boxAB(bk,-.72,.7,-.11,-.1,.78,.11);k.boxAB(cc,-.82,.55,-.08,-.3,.7,.08);k.boxAB('paint#c8402c',-.86,.62,-.05,-.82,.69,.05);k.boxAB('paint#e8e6dd',-.87,.44,-.09,-.85,.56,.09);k.boxAB(cc,.45,.56,-.06,.82,.62,.06);
    for(const z of[-.07,.07])k.beam(st,[.63,.3,z],[.4,.98,z],.03,.03);k.boxAB(bk,.35,.95,-.26,.38,.98,.26);k.boxAB('steel#dcdcd8',.45,.78,-.08,.55,.94,.08);for(const z of[-.24,.24])k.boxAB(bk,.36,.98,z-.04,.39,1.08,z+.04);k.beam('steel#c9c9c5',[-.1,.22,.16],[-.75,.32,.17],.07,.07)},{far:150,solid:[1.7,.5,1]});
  D('ho_cycle',k=>{const bk='paint#202224',c='paint#33506e';for(const x of[-.52,.52])wheel(k,x,.33,.018,bk);const T=(a,b,m=c)=>k.beam(m,a,b,.03,.03);T([-.52,.33,0],[-.05,.3,0]);T([-.05,.3,0],[-.18,.85,0]);T([-.52,.33,0],[-.15,.72,0]);T([-.05,.3,0],[.38,.72,0]);T([-.16,.76,0],[.38,.8,0]);T([.52,.33,0],[.36,.95,0]);k.boxAB(bk,-.3,.86,-.07,-.06,.91,.07);k.boxAB(bk,.3,.96,-.28,.34,.99,.28);k.boxAB('paint#3a3c3e',-.8,.68,-.07,-.35,.7,.07)},{far:110,solid:[1.5,.4,1]});
}

// ------------------------------------------------------------------ painters of the white and ochre hostels
export const W8={
  plain(k,f,A){skin(k,A.wall||A.S?.white||'plaster:hostelWhite',f,[],A.inner?{inner:A.inner}:{})},
  /** Rooms with their ochre balconies. A.hole = {side,x} (x = middle of a bay) leaves real openings on the first floor for the room one can enter. */
  bal(k,f,A){const S=A.S,n=Math.max(1,Math.round(f.L/4)),p=f.L/n,r=rng(Math.round(f.L*97+f.p0[0]*13+f.p0[1]*7+A.h)+9999),h=A.hole&&f.side===A.hole.side?A.hole:null,y1=fl(S,1);
    const wn={frame:'paint#ded9cc',trans:[.62],open:true},ops=h?[{x:h.x-1.7,y:y1+.95,w:.75,h:1.4,win:wn},{x:h.x-.55,y:y1+.02,w:.95,h:2.1,void:true},{x:h.x+.66,y:y1+.95,w:.75,h:1.4,win:wn}]:[];
    if(f.y0>6)return W8.win(k,f,A);const gt=A.gate&&f.side===A.gate.side?A.gate:null;if(gt)ops.push({x:gt.x-gt.w/2,y:fl(S,0)+.01,w:gt.w,h:2.25,void:true});skin(k,S.white,f,ops);
    for(let i=0;i<n;i++){const x=p*(i+.5);
      if(f.y0<.5&&!(gt&&Math.abs(gt.x-x)<p/2+gt.w/2-.3)){k.quad('rubble#ffffff',[x-p/2+.2,-.3,.025],[x+p/2-.2,-.3,.025],[x+p/2-.2,y1-.45,.025],[x-p/2+.2,y1-.45,.025]);for(const q of[-1,.95])k.in(x+q,fl(S,0)+.95,.03,0,()=>{k.quad('glass#2a363d',[-.38,0,0],[.38,0,0],[.38,1.4,0],[-.38,1.4,0]);k.lod('mid',()=>{const m='paint#ded9cc';k.boxAB(m,-.42,-.04,0,.42,0,.03);k.boxAB(m,-.42,1.4,0,.42,1.44,.03);for(const a of[-.42,-.02,.38])k.boxAB(m,a,0,0,a+.04,1.4,.03,{skip:'tbk'});k.boxAB(m,-.38,.86,0,.38,.9,.03,{skip:'klr'})})})}
      for(let q=1;q<S.n;q++){const y=fl(S,q);if(y<f.y0-.3)continue;if(h&&q===1&&Math.abs(x-h.x)<.6)openBay(k,S,h.x,y);else{k.prop(S.bay,x,y,0);k.prop(S.bay+'d',x,y,0);if(r()<.4)k.prop('ho_wash'+(r()*4|0),x,y,0)}if(q===S.n-1)k.prop(S.bay+'h',x,y,0)}}
    const y=A.h;if(S.stoneBand)k.quad('rubble#ffffff',[0,y+.12,.02],[f.L,y+.12,.02],[f.L,y+A.par-.12,.02],[0,y+A.par-.12,.02]);k.boxAB(S.och,0,y+A.par-.1,-.2,f.L,y+A.par+.02,.07,{skip:'b'});
    if(gt){const a=gt.x-gt.w/2,b=gt.x+gt.w/2;k.boxAB(S.och,a-.3,fl(S,0)+2.3,0,b+.3,fl(S,0)+2.45,.9,{skip:'k'});k.collide(0,-.23,a,0,-.5,A.h);k.collide(b,-.23,f.L,0,-.5,A.h);k.collide(a,-.23,b,0,fl(S,0)+2.3,A.h);return true}
    if(h){const g=[h.x-.55,h.x+.4];k.collide(0,-.23,f.L,0,-.5,y1-.05);k.collide(0,-.23,g[0],0,y1,A.h+1);k.collide(g[1],-.23,f.L,0,y1,A.h+1);k.collide(g[0],-.23,g[1],0,y1+2.12,A.h+1);return true}},
  /** Open corridor: white parapet bands, columns, doors behind. A.walk = {side,levels,gap:[x0,x1] on the ground floor,doors:{level:[[x,w]..]},cheeks:{l,r: levels whose end is closed}} makes levels walkable. */
  corr(k,f,A){const S=A.S,D=2,V=A.walk&&A.walk.side===f.side?A.walk:null,wh=S.white,bk='plaster#e4dcc6',top=fl(S,S.n);
    const n=Math.max(1,Math.round(f.L/4)),p=f.L/n,first=f.y0<0?0:Math.max(0,Math.ceil((f.y0-S.pl)/S.fh-.05)),ya=fl(S,first);
    if(ya-.3>f.y0+.02)k.quad(wh,[0,f.y0,0],[f.L,f.y0,0],[f.L,ya-.3,0],[0,ya-.3,0]);
    const ck=V?.cheeks,cheek=(l,r,y,t)=>{if(l)k.quad(bk,[0,y,0],[0,y,-D],[0,t,-D],[0,t,0]);if(r)k.quad(bk,[f.L,y,-D],[f.L,y,0],[f.L,t,0],[f.L,t,-D])};if(!ck)cheek(1,1,ya,top);else for(let q=first;q<S.n;q++)cheek(!ck.l||ck.l.includes(q),!ck.r||ck.r.includes(q),fl(S,q),fl(S,q+1));
    for(let q=first;q<S.n;q++){const y=fl(S,q),g=V&&q===0?V.gap:null,doors=V?.doors?.[q]||[],on=V&&V.levels.includes(q);
      const band=(a,b)=>{if(b-a>.05)k.boxAB(wh,a,y-.3,-.15,b,y+1,0,{skip:'b'})};if(g){band(0,g[0]);band(g[1],f.L);k.boxAB(wh,g[0],y-.3,-.15,g[1],y,0,{skip:'b'})}else band(0,f.L);
      k.quad('concrete#d6cfbf',[0,y,-.1],[f.L,y,-.1],[f.L,y,-D],[0,y,-D]);k.quad('plaster#d9d2c0',[0,y+S.fh-.3,-D],[f.L,y+S.fh-.3,-D],[f.L,y+S.fh-.3,0],[0,y+S.fh-.3,0]);
      if(doors.length)k.wall(bk,[0,-D],[f.L,-D],y,y+S.fh-.3,doors.map(d=>({x:d[0],y:0,w:d[1],h:d[2]||2.15,void:true})),{t:.15,inner:bk,solid:on});else{k.quad(bk,[0,y,-D],[f.L,y,-D],[f.L,y+S.fh-.3,-D],[0,y+S.fh-.3,-D]);if(on)k.collide(0,-D-.15,f.L,-D,y,y+S.fh)}
      for(let i=0;i<n;i++){const x=p*(i+.5)-.3;if(!doors.some(d=>x>d[0]-1.6&&x<d[0]+d[1]+.6))k.prop('ho_door',x,y,-D)}
      if(on){k.floor(f.L/2,-D/2,f.L+.1,D+.3,y);if(g){k.collide(0,-.15,g[0],0,y-.6,y+1.05);k.collide(g[1],-.15,f.L,0,y-.6,y+1.05)}else k.collide(0,-.15,f.L,0,y-.3,y+1.05)}}
    for(let i=0;i<=n;i++){const x=Math.min(f.L-.3,Math.max(0,p*i-.15));k.boxAB(wh,x,ya+1,-.28,x+.3,top,.02,{skip:'tb'})}
    k.quad(wh,[0,top-.3,0],[f.L,top-.3,0],[f.L,A.h+(A.par||0),0],[0,A.h+(A.par||0),0]);
    return !!V},
  /** Projecting white lounge bay with one wide opening a storey. */
  lounge(k,f,A){const S=A.S,L=f.L,a=Math.min(.75,L*.14),ops=[];for(let q=0;q<S.n;q++)ops.push({x:a,y:fl(S,q)+.95,w:L-2*a,h:1.65});skin(k,S.white,f,ops,{t:.25,reveal:.23});
    for(let q=0;q<S.n;q++){const y=fl(S,q);if(y+.95<f.y0)continue;const D=2.6,c='plaster#8f8979',d='plaster#6f6a5e',t=y+2.85;k.quad(c,[.1,y,-D],[L-.1,y,-D],[L-.1,t,-D],[.1,t,-D]);k.quad(d,[.1,y,-.25],[L-.1,y,-.25],[L-.1,y,-D],[.1,y,-D]);k.quad(d,[.1,t,-D],[L-.1,t,-D],[L-.1,t,-.25],[.1,t,-.25]);k.quad(c,[.1,y,-.25],[.1,y,-D],[.1,t,-D],[.1,t,-.25]);k.quad(c,[L-.1,y,-D],[L-.1,y,-.25],[L-.1,t,-.25],[L-.1,t,-D]);
      k.quad('glass#20282c',[L*.3,y+.95,-D+.02],[L*.95,y+.95,-D+.02],[L*.95,y+2.2,-D+.02],[L*.3,y+2.2,-D+.02]);k.lod('mid',()=>{k.boxAB('paint#cfcdc4',a,y+1.12,-.14,L-a,y+1.16,-.1);for(let i=1;i<4;i++)k.boxAB('paint#cfcdc4',a+(L-2*a)*i/4-.02,y+.95,-.14,a+(L-2*a)*i/4+.02,y+1.12,-.1)})}},
  /** Ochre end block with rows of small ventilators. */
  vent(k,f,A){const S=A.S;skin(k,S.och,f);const n=Math.max(1,Math.round((f.L-1)/1.35));for(let q=0;q<S.n;q++)for(let i=0;i<n;i++){const y=fl(S,q)+1.75;if(y<f.y0+.2)continue;const x=.5+(f.L-1)*(i+.5)/n;k.prop('ho_vent',x,y,0);k.prop('ho_ventd',x,y,0)}
    if(A.back&&f.side===A.back)k.quad('paint#17181a',[.35,-.1,.02],[1.35,-.1,.02],[1.35,2.4,.02],[.35,2.4,.02])},
  ochre(k,f,A){skin(k,A.S.och,f)},
  /** Side wall with ordinary windows. */
  win(k,f,A){const S=A.S,n=Math.floor((f.L-.6)/2.9);if(A.inner&&n){const ops=[];for(let q=0;q<(A.floors||S.n);q++)for(let i=0;i<n;i++)ops.push({x:f.L*(i+.5)/n-.6,y:fl(S,q)+.95,w:1.2,h:1.35,win:{frame:'paint#ded9cc',trans:[.62],hood:{d:.45,m:'plaster#efeadd'}}});skin(k,S.white,f,ops,{inner:A.inner});return}skin(k,S.white,f,[],A.inner?{inner:A.inner}:{});for(let q=0;q<(A.floors||S.n);q++)for(let i=0;i<n;i++){const y=fl(S,q)+.95;if(y<f.y0+.15)continue;const x=f.L*(i+.5)/n;k.prop('ho_win',x,y,0);k.prop('ho_wind',x,y,0)}},
  /** Wall with real, unglazed openings (link passages). */
  slots(k,f,A){const S=A.S,ops=[],n=Math.max(1,Math.round(f.L/3)),pr=A.par||0;for(let q=0;q<(A.floors||3);q++)for(let i=0;i<n;i++)ops.push({x:f.L*(i+.5)/n-1,y:fl(S,q)+.95,w:2,h:1.45});skin(k,S.white,f,ops,{t:.22,inner:'plaster#ece6d6',reveal:.2});k.boxAB(S.och,0,A.h+pr-.12,-.18,f.L,A.h+pr+.02,.05,{skip:'b'})},
  /** Pair of round-arched windows on each floor. */
  pair(k,f,A){const S=A.S,L=f.L,n=L<3?1:2,g=Math.min(1.55,L*.42),ops=[];for(let q=0;q<3;q++)for(let i=0;i<n;i++)ops.push({x:L/2+(n>1?(i-.5)*g:0)-.39,y:fl(S,q)+1.05,w:.78,h:1.4,win:{frame:'paint#eceae2',trans:[.66],bars:3}});
    for(const o of skin(k,S.white,f,ops,{reveal:.1,...(A.inner?{inner:A.inner}:{})}))k.prop(S.arch,o.x,o.y+f.y0,0)},
  /** Stair block: narrow pairs at half-landing level. */
  stairw(k,f,A){const S=A.S,L=f.L,ops=[];for(let q=0;q<3;q++)for(const x of[L/2-1.05,L/2+1.05])ops.push({x:x-.26,y:fl(S,q)+2.2,w:.52,h:1.5,win:{frame:'paint#eceae2',mull:1,trans:[.6],bars:4}});for(const o of skin(k,S.white,f,ops,{reveal:.1,...(A.inner?{inner:A.inner}:{})}))k.prop(S.archs,o.x,o.y+f.y0,0)},
  /** Recessed service shaft: ochre mast and storey bands, rain pipes, toilet ventilators. */
  shaft(k,f,A){const S=A.S,L=f.L,d=.55,ops=[],c=L/2-.82;for(let q=0;q<3;q++)for(const s of[-1,1])ops.push({x:L/2+s*c-.29,y:fl(S,q)+1.6,w:.58,h:.72,win:{glass:'glass#1c2326',frame:'paint#e6e3da',mull:1,bars:5}});skin(k,S.white,f,ops,{reveal:.12});
    for(let q=1;q<=3;q++){const y=fl(S,q);k.boxAB(S.och,0,y-.38,0,L,y+.12,d,{skip:'klr'})}k.boxAB(S.och,L/2-.2,-.4,0,L/2+.2,fl(S,3)-.38,d,{skip:'ktb'});k.boxAB(S.och,L/2-.95,-.4,0,L/2+.95,.35,d+.1,{skip:'kb'});
    for(const x of[-.98,-.78,-.58,.48,.68,.92])k.cyl(S.pipe||'paint#efede6',L/2+x,-.2,.12+(x>0?.03:0),.05,A.h+2.4-Math.abs(x)*.4,{seg:6});
    k.lod('mid',()=>{for(let q=0;q<3;q++)for(const s of[-1,1])k.boxAB('plaster#f4f1e8',L/2+s*c-.36,fl(S,q)+2.36,0,L/2+s*c+.36,fl(S,q)+2.43,.22,{skip:'k'})})},
  /** Entrance block above the porch: central door with a small balcony between two slim arched windows. */
  entr(k,f,A){const S=A.S,L=f.L,c=L/2,y=fl(S,2),y1=fl(S,1),y0=fl(S,0),sl={frame:'paint#eceae2',mull:1,trans:[.4,.7],bars:4},ops=[{x:c-2,y:y+.95,w:.52,h:1.5,win:sl},{x:c+1.48,y:y+.95,w:.52,h:1.5,win:sl},{x:c-.42,y:y+.02,w:.84,h:2.35,win:{frame:'paint#eceae2',mull:1,trans:[.83]}},
      {x:c-.8,y:y0+.02,w:1.6,h:2.2,void:true},{x:c-2.15,y:y0+.85,w:1.25,h:1.37,win:{frame:'paint#d8d6ce',mull:1}},{x:c+.9,y:y0+.85,w:1.25,h:1.37,win:{frame:'paint#d8d6ce',mull:1}},{x:c-1.9,y:y1+1.62,w:1.1,h:1.1,win:{frame:'paint#eceae2'}},{x:c+.8,y:y1+1.62,w:1.1,h:1.1,win:{frame:'paint#eceae2'}}];
    for(const q of skin(k,S.white,f,A.open?ops:ops.map(q=>q.void?{...q,void:false,win:{glass:'glass#1d2224',frame:'paint#d8d6ce',mull:2}}:q),{reveal:.12,...(A.inner?{inner:A.inner}:{})}))if(q.w===.52)k.prop(S.archs,q.x,q.y+f.y0,0);
    k.boxAB('paint#d8d6ce',c-2.2,y0+2.22,-.04,c+2.2,y0+2.62,.03);k.lod('mid',()=>{for(let i=0;i<4;i++){const a=c-2.12+i*1.07;k.quad('glass#4b5a60',[a,y0+2.29,.035],[a+1,y0+2.29,.035],[a+1,y0+2.55,.035],[a,y0+2.55,.035])}});
    balconette(k,S,c,y);
    if(A.open){const g=[c-.8,c+.8];k.collide(0,-.23,g[0],0,-.5,A.h+1);k.collide(g[1],-.23,L,0,-.5,A.h+1);k.collide(g[0],-.23,g[1],0,y0+2.2,A.h+1);return true}},
  /** Side of the entrance block: one balcony door and a slim window on the top floor. */
  entrs(k,f,A){const S=A.S,L=f.L,y=fl(S,2);for(const q of skin(k,S.white,f,[{x:L*.64-.42,y:y+.02,w:.84,h:2.35,win:{frame:'paint#eceae2',mull:1,trans:[.83]}},{x:L*.22-.26,y:y+.95,w:.52,h:1.5,win:{frame:'paint#eceae2',mull:1,trans:[.4,.7],bars:4}}],{reveal:.12,...(A.inner?{inner:A.inner}:{})}))if(q.w===.52)k.prop(S.archs,q.x,q.y+f.y0,0);if(f.y0<y&&L>3)balconette(k,S,L*.64,y)},
  /** One storey rubble panels in white frames. */
  stone(k,f,A){const S=A.S,L=f.L,n=Math.max(1,Math.round(L/4)),c=.46,w=S.panel&&n>1?S.panel:(L-c*(n+1))/n;skin(k,S.white,f);for(let i=0;i<n;i++){const x=c+i*(w+c);k.quad('rubble#ffffff',[x,.35,.02],[x+w,.35,.02],[x+w,A.h-.85,.02],[x,A.h-.85,.02]);k.boxAB(S.och,x-.03,A.h-.85,0,x+w+.03,A.h-.73,.1,{skip:'k'})}for(let i=0;i<=n;i++)k.boxAB(S.white,i*(w+c),-.4,0,i*(w+c)+c,A.h-.73,.12,{skip:'kt'});
    k.boxAB(S.white,0,A.h-.73,0,L,A.h+A.par,.12,{skip:'kb'});k.lod('mid',()=>{if(f.low)k.rail([.05,-.1],[L-.05,-.1],A.h+A.par,{h:.35,m:'paint#cfd0cb',style:'rails',n:0,solid:false})})},
  /** Low service building. */
  low(k,f,A){const S=A.S;skin(k,A.wall||S.white,f);const n=Math.max(0,Math.floor((f.L-.5)/3));if(f.y0<1.2)for(let i=0;i<n;i++){const x=f.L*(i+.5)/n;k.prop('ho_win',x,1.35,0);k.prop('ho_wind',x,1.35,0)}},
};
function balconette(k,S,x,y){k.boxAB(S.och,x-.76,y-.32,0,x+.76,y+.06,.85,{skip:'k'});k.boxAB(S.och,x-.76,y+2.95,0,x+.76,y+3.15,.6,{skip:'k'});k.lod('mid',()=>{const m='paint#242426';for(const h of[.16,.4,.64,.88]){k.boxAB(m,x-.74,y+h,.8,x+.74,y+h+.03,.83);for(const a of[-.74,.71])k.boxAB(m,x+a,y+h,0,x+a+.03,y+h+.03,.83)}for(let i=0;i<=4;i++)k.boxAB(m,x-.74+i*.3625,y+.06,.8,x-.71+i*.3625,y+.9,.83)})}
/** The balcony of the room one can enter: same look as the instanced bay but with a real floor and an open door. */
function openBay(k,S,x,y){const o=S.och;k.boxAB(o,x-.72,y-.22,0,x+1.82,y-.02,1.15);k.boxAB(o,x-.72,y-.02,1.05,x+1.82,y+.3,1.15,{skip:'b'});k.boxAB(o,x+.78,y+.3,1.05,x+1.82,y+1.05,1.15,{skip:'b'});k.boxAB(o,x+1.68,y,0,x+1.82,y+2.99,1.05,{skip:'kbt'});k.boxAB(o,x-.72,y-.02,0,x-.62,y+.3,1.05,{skip:'kb'});k.quad('concrete#c9bfae',[x-.62,y,1.05],[x+1.68,y,1.05],[x+1.68,y,-.24],[x-.62,y,-.24]);
  k.lod('mid',()=>{const m='paint#3a3532';for(let i=1;i<=5;i++){k.boxAB(m,x-.72,y+.3+i*.15-.012,1.09,x+.78,y+.3+i*.15+.012,1.114);k.boxAB(m,x-.7,y+.3+i*.15-.012,0,x-.675,y+.3+i*.15+.012,1.1)}for(const a of[-.7,0,.74])k.boxAB(m,x+a,y+.3,1.085,x+a+.03,y+1.05,1.12);k.poly('plaster#efeadd',[[x-1.82,y+2.42,.42],[x-.86,y+2.42,.42],[x-.86,y+2.72,0],[x-1.82,y+2.72,0]],[[0,0],[1,0],[1,.5],[0,.5]]);
    k.in(x-.55,y+.02,-.1,-1.15,()=>{k.boxAB('paint'+S.door,0,0,-.02,.86,2.08,.02);k.boxAB('steel#c9c7bf',.74,.95,-.05,.78,1.1,.05)})});
  k.floor(x+.55,.4,2.6,1.5,y);k.collide(x-.72,1.03,x+1.82,1.15,y-.2,y+1.1);k.collide(x-.74,0,x-.62,1.15,y-.2,y+1.1);k.collide(x+1.68,0,x+1.82,1.15,y-.2,y+3)}
/** The ochre portal in front of the entrance; origin = middle of the entrance wall on the ground, z out. o: name, sub, d depth, closed (0, or +1/-1 = side of the steps when the front has an upstand). */
export function porch(k,S,o){const w=3.5,D=o.d||6.4,t=.56,H=5.25,oc=S.och,p0=S.pl,s=o.closed||0,ze=s?D-.1:D-1.25;
  k.boxAB('concrete#8d8a84',-w+.28,-.4,0,w-.28,p0-.02,ze,{skip:'kb'});k.quad('granite#3a3a3c',[-w+.28,p0,ze],[w-.28,p0,ze],[w-.28,p0,0],[-w+.28,p0,0]);k.floor(0,ze/2,2*w-.6,ze,p0);
  for(const e of[-1,1]){const a=e<0?-w+.28:w-.28-t;k.boxAB(S.white,a+(e<0?0:t-.4),-.4,0,a+(e<0?.4:t),H-1.1,.5,{skip:'kbt'});k.boxAB(oc,a,-.4,D-t,a+t,H-1.1,D,{skip:'tb'});k.collide(a,D-t,a+t,D,-.4,H-1.1)}
  k.boxAB(oc,-w+.28,H-1.1,.02,w-.28,H-.8,D);k.boxAB(oc,-w,H-.8,0,w,H,D+.3,{top:'concrete#a39c8f'});k.quad('plaster#efeadd',[-w+.8,H-1.12,.1],[w-.8,H-1.12,.1],[w-.8,H-1.12,D-t],[-w+.8,H-1.12,D-t]);
  if(s){k.boxAB(oc,-w+.28,-.4,D-t+.08,w-.28,p0+.42,D-.02,{skip:'b'});k.collide(-w+.28,D-t,w-.28,D,-.4,p0+.45);const b0=s>0?-w+.28:w-.68;k.boxAB(oc,b0,-.4,.5,b0+.4,p0+.42,D-t,{skip:'bk'});k.collide(b0,.3,b0+.4,D-t,-.4,p0+.45);
    const x=s*(w-.28);for(let i=0;i<4;i++){const a=x+s*i*.34,b=x+s*(i+1)*.34;k.boxAB('granite#3d3c3d',Math.min(a,b),-.4,.9,Math.max(a,b),p0-i*.15,D-t-.2,{skip:'b'})}k.in(x+s*.68,0,(.9+D-t-.2)/2,s>0?Math.PI/2:-Math.PI/2,()=>k.ramp(0,0,D-t-1.1,1.36,0,p0))}
  else{for(let i=0;i<4;i++)k.boxAB('granite#2b2b2d',-w+.28+t,-.4,D-1.25+i*.3,w-.28-t,p0-i*.15,D-1.25+(i+1)*.3,{skip:'kb'});k.ramp(0,D-.6,2*w-1.7,1.3,0,p0);for(const e of[-1,1])k.collide(e*(w-.4)-.12,.4,e*(w-.4)+.12,D-t,-.4,p0+.3)}
  k.lod('mid',()=>k.rail([-w+.1,D+.1],[w-.1,D+.1],H,{h:.28,m:'paint#cfd0cb',style:'rails',n:0,solid:false}));
  const F="'Hanken Grotesk','Arial Narrow',Arial,sans-serif";
  k.sign(o.name,o.sx||0,H-.4,D+.33,o.sw||3.75,.62,{bg:o.bg||'#23357f',fg:'#ffffff',border:'#f3f1ea',size:.72,weight:800,font:F,far:420});
  k.sign(o.sub,o.sx||0,H-.96,D+.03,2.5,.3,{bg:o.subBg||'#22222c',fg:'#f4f2ec',border:'#d9d7cf',size:.72,weight:800,font:F,far:260});
  k.lod('fine',()=>{k.cyl('paint#e9e7e0',-1.9,H-1.3,D-1.2,.12,.16,{seg:10});for(const x of[-1.4,1.4])k.quad('lamp#fff3d6',[x-.3,H-1.13,2],[x+.3,H-1.13,2],[x+.3,H-1.13,2.6],[x-.3,H-1.13,2.6])})}
/** Covered walk along a polyline of kit points: flat slab on posts over a paved strip. */
export function walk(k,pts,w=3.2,o={}){const h=o.h||3,m=o.m||'plaster:hostelWhite',y=o.y??.12,bd=o.band||'plaster#e1ab4c';for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);k.onWall(a,b,0,()=>{const e=i<pts.length-2?w*.21:0,s=i?-w*.21:0,j2=i*.006;k.boxAB(m,s,h+j2,-w/2,L+e,h+.22+j2,w/2,{top:'concrete#b5aea1'});k.boxAB(bd,s,h+.02,w/2,L+e,h+.2,w/2+.03,{skip:'k'});k.boxAB(bd,s,h+.02,-w/2-.03,L+e,h+.2,-w/2,{skip:'f'});k.boxAB('concrete#b9b2a4',s,-.4,-w/2+.1,L+e,y+j2,w/2-.1,{skip:'b',top:o.floor||'paver#b9ada0'});k.floor(L/2,0,L+w*.4,w-.2,y+j2);const n=Math.max(1,Math.round(L/3.6));for(let j=0;j<=n;j++)for(const z of[-w/2+.12,w/2-.36]){if(o.skip?.(j,i,z,n))continue;const x=Math.min(L-.24,L*j/n);k.boxAB(m,x,y,z,x+.24,h,z+.24,{skip:'tb'});k.collide(x,z,x+.24,z+.24,y,h)}})}}
/** The black square-spiral gate leaf, w wide and h tall, origin bottom left. */
export function spiralGate(k,w,h=1.75,flip=false){const m='paint#1a1a1c',t=.05,X=x=>flip?w-x:x,V=(x,a,b)=>k.boxAB(m,X(x)-t/2,a,-t/2,X(x)+t/2,b,t/2,{skip:'tb'}),H=(y,a,b)=>k.boxAB(m,Math.min(X(a),X(b)),y-t/2,-t/2,Math.max(X(a),X(b)),y+t/2,t/2);
  V(.04,0,h);V(w-.04,0,h);H(h-.03,0,w);H(.05,0,w);const n=6,s=Math.min(.16,w*.055);for(let i=1;i<=n;i++){const y=h-.03-i*s*.95;H(y,.04,w-i*s);V(w-i*s,.05,y)}const px=w-(n+.6)*s,py=h-(n+.7)*s,a=Math.min(X(.2),X(px)),b=Math.max(X(.2),X(px));H(py,.2,px);V(px,.05,py);V(.2,.05,py);H(.16,.2,px);k.quad('mesh#8e9296',[a,.16,0],[b,.16,0],[b,py,0],[a,py,0]);V((.2+px)/2,.16,py)}
/** Long open shed: sheet roof on posts, origin middle, ridge along x. */
export function shed(k,L,w,o={}){const h0=o.h||2.3,h1=h0+(o.rise??.55),m=o.m||'sheet#2f8fd0',mono=o.mono,ps=o.post||'paint#6e7275',q=(a,b,c,d)=>{k.quad(m,a,b,c,d);k.quad(m,d,c,b,a)};if(mono){q([-L/2,h0,w/2],[L/2,h0,w/2],[L/2,h1,-w/2],[-L/2,h1,-w/2]);k.boxAB(m,-L/2,h0-.07,w/2-.02,L/2,h0+.02,w/2+.03)}else{q([-L/2,h0,w/2],[L/2,h0,w/2],[L/2,h1,0],[-L/2,h1,0]);q([L/2,h0,-w/2],[-L/2,h0,-w/2],[-L/2,h1,0],[L/2,h1,0])}
  const n=Math.max(1,Math.round(L/(o.bay||4)));for(let i=0;i<=n;i++){const x=-L/2+.15+(L-.3)*i/n;for(const z of[-w/2+.25,w/2-.25]){const top=mono?h0+(h1-h0)*(w/2-z)/w:h0+(h1-h0)*(1-Math.abs(z)/(w/2));k.boxAB(ps,x-.05,-.3,z-.05,x+.05,top,z+.05,{skip:'tb'});k.collide(x-.06,z-.06,x+.06,z+.06,-.3,2.2)}}
  k.lod('mid',()=>{for(let i=0;i<=n;i++){const x=-L/2+.15+(L-.3)*i/n;k.beam(ps,[x,h0-.06,w/2],[x,mono?h1-.06:h0-.06,-w/2],.06,.08)}})}
/** Many flat pictures that share one texture: list of [x,y,z,ry,w,h,repeatU,repeatV] in the current frame, x = middle, y = bottom. */
export function panels(k,canvas,list,o={}){const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=THREE.RepeatWrapping;const p=[],u=[],n=[],ix=[],v=new THREE.Vector3();for(const[x,y,z,ry,w,h,ru=1,rv=1]of list){const i=p.length/3;k.push(x,y,z,ry);for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){v.set((a-.5)*w,b*h,0).applyMatrix4(k.M);p.push(v.x,v.y,v.z);v.set(0,0,1).transformDirection(k.M);n.push(v.x,v.y,v.z);u.push(a*ru,b*rv)}k.pop();ix.push(i,i+1,i+2,i,i+2,i+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeBoundingSphere();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:o.rough??.85,side:o.single?0:2,emissive:o.glow?0xffffff:0,emissiveMap:o.glow?t:null,emissiveIntensity:o.glow||0}));m.receiveShadow=true;m.matrixAutoUpdate=false;const c=g.boundingSphere.center;k.extra.push([m,o.far||60,c.x,c.z]);return m}
export function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
