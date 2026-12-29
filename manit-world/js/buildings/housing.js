// Staff houses and quarters west of the academic area. Types follow the drone film and the site plan: large white bungalows along the
// main road and in the north, rows of four-home terraces around the park, twin houses west of Hostel 7, long quarters at the edge.
import {Kit,site} from '../core/kit.js';
import {rng,inPoly,segDist} from '../core/util.js';
import {yardProps} from './sp_util.js';
import {gardenProps} from './sp_guest.js';
import {SETS,plot,villa,cottage,semi,terrace,quarters,four,small} from './sp_house.js';
const PI=Math.PI,NOT=new Set(['b124','b44','b17','b151','b15','b147','b148','b114','b87','b42','b51']);
/** Oriented box of a footprint with its front turned to the nearest lane. long: the front must be a long side. */
export function frameOf(W,b,long){const p=b.p;let L=0,a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length],l=Math.hypot(q[0]-p[i][0],q[1]-p[i][1]);if(l>L){L=l;a=Math.atan2(-(q[1]-p[i][1]),q[0]-p[i][0])}}
  const ext=r=>{const c=Math.cos(r),s=Math.sin(r);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[X,Z]of p){const x=X*c-Z*s,z=X*s+Z*c;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const cx=(x0+x1)/2,cz=(z0+z1)/2;return{w:x1-x0,d:z1-z0,at:[cx*c+cz*s,-cx*s+cz*c],rot:r}};
  let best=null,bs=1e9;for(let i=0;i<4;i++){const e=ext(a+i*PI/2);if(long&&e.w<e.d*.98)continue;const n=[Math.sin(e.rot),Math.cos(e.rot)],f=[e.at[0]+n[0]*(e.d/2+4),e.at[1]+n[1]*(e.d/2+4)];let m=1e9;for(const r of W.data.campus.roads)for(let j=0;j<r.p.length-1;j++){const a0=r.p[j],b0=r.p[j+1];if(Math.min(a0[0],b0[0])>f[0]+90||Math.max(a0[0],b0[0])<f[0]-90)continue;m=Math.min(m,segDist(f[0],f[1],a0,b0).d)}if(m<bs-.5){bs=m;best=e}}return best}
/** How far a plot may reach beyond the house on each side without touching lanes or neighbours. */
function margins(W,b,e,near){const c=Math.cos(e.rot),s=Math.sin(e.rot),w=(x,z)=>[e.at[0]+x*c+z*s,e.at[1]-x*s+z*c],free=(x,z)=>{const q=w(x,z);for(const n of near)if(n!==b&&inPoly(q[0],q[1],n.grown))return false;for(const r of W.data.campus.roads)for(let j=0;j<r.p.length-1;j++)if(segDist(q[0],q[1],r.p[j],r.p[j+1]).d<r.w/2+1.6)return false;return true};
  const side=(max,f)=>{for(let m=max;m>1;m-=.8){let ok=true;for(let t=-1;t<=1.001&&ok;t+=.25)for(const q of[m,m-1.5])if(!free(...f(q,t))){ok=false;break}if(ok)return m}return 0};const X=e.w/2,Z=e.d/2;const r={f:side(8,(m,t)=>[t*X,Z+m]),b:side(6,(m,t)=>[t*X,-Z-m]),l:side(5,(m,t)=>[-X-m,t*Z]),r:side(5,(m,t)=>[X+m,t*Z])};if(!free(-X-r.l,Z+r.f)||!free(X+r.r,Z+r.f))r.f=Math.max(1.4,r.f*.5);return r}
const grow=(p,c,g)=>p.map(([x,z])=>{const dx=x-c[0],dz=z-c[1],l=Math.hypot(dx,dz)||1;return[x+dx/l*g,z+dz/l*g]});
const LONG=new Set(['b46','b64','b21','b101','b73','b33']),VILLA=new Set(['b83','b35','b24','b68','b62','b29','b53','b74','b77','b82','b38','b78','b122','b118','b123','b18']);
export default async function build(W){yardProps(W);gardenProps(W);const all=W.data.campus.buildings,own=all.filter(b=>/^b\d/.test(b.k)&&!NOT.has(b.k)&&(b.c[0]<-230||['b118','b122','b123','b18'].includes(b.k)));W.claim(...own.map(b=>b.k));
  for(const b of all)b.grown=grow(b.p,b.c,2.2);
  // seven groups, one kit each
  const zone=b=>{const[x,z]=b.c;return x<-690?'w':x<-590&&z>220||z>280?'s':x<-585&&z<-60?'n':x<-505&&z>40||x<-590?'twin':z<-130?'north':x<-370&&x>-540&&z<60?'park':'road'},Z={};for(const b of own)(Z[zone(b)]||(Z[zone(b)]=[])).push(b);
  for(const[z,list]of Object.entries(Z)){const cx=list.reduce((a,b)=>a+b.c[0],0)/list.length,cz=list.reduce((a,b)=>a+b.c[1],0)/list.length,k=new Kit(W,'housing:'+z,{at:[cx,cz],y:0});
    for(const b of list){const id=+b.k.slice(1),r=rng(id*97+5),a=b.area,o=b;let type,opt={},walls=true,longF=true,set=SETS[[0,1,0,2,0,3][(r()*6)|0]];const e0=frameOf(W,o,true),ratio=e0.w/e0.d;
      if(b.k==='b152'){type=canteen;walls=false}else if(LONG.has(b.k)){type=terrace;set=SETS[3];opt.n=4}else if(VILLA.has(b.k)){type=villa;longF=false;if(b.k==='b78')opt.sheet='paint#57b7dc';if(b.k==='b38'||b.k==='b78')longF=true}
      else if(a<145&&e0.d<10){type=small;walls=false}else if(ratio>1.95||e0.d<10.5){type=e0.w>24?quarters:a>200?quarters:small;opt.fl=['b94','b139','b140','b67'].includes(b.k)?3:2;walls=false;set=SETS[[1,2,4,1][(r()*4)|0]]}
      else if(z==='w'){type=four;set=SETS[[1,2,0][(r()*3)|0]];walls=false}else if(ratio>1.3&&e0.w>21)type=semi;else{type=cottage;longF=false}
      const e=longF?e0:frameOf(W,o,false);k.push(e.at[0]-cx,b.base,e.at[1]-cz,e.rot);const T=(x,zz)=>{const q=k.world(x,0,zz);return W.terrain.height(q[0],q[2])-b.base},g=type(k,set,e.w,e.d,r,opt);
      if(walls){const m=margins(W,b,e,all.filter(n=>Math.hypot(n.c[0]-b.c[0],n.c[1]-b.c[1])<60)),x0=-e.w/2-m.l,x1=e.w/2+m.r,z1=e.d/2+Math.max(1.6,m.f),z0=-e.d/2-m.b;const gx=Math.min(x1-2.4,Math.max(x0+2.4,g.gate));plot(k,set,x0,x1,z0,z1,gx,T);
        // path from the gate, a few pots, a bench and a scooter shed line of shrubs
        for(let i=0;i<4;i++)k.quad('plaster#b7aa98',...(()=>{const za=e.d/2-1+(z1-e.d/2+1)*i/4,zb=e.d/2-1+(z1-e.d/2+1)*(i+1)/4,w2=1.25;return[[gx-w2,T(gx,zb)+.05,zb],[gx+w2,T(gx,zb)+.05,zb],[gx+w2,T(gx,za)+.05,za],[gx-w2,T(gx,za)+.05,za]]})());
        for(let i=0;i<3+(r()*4|0);i++){const s=r()<.5?-1:1,px=s<0?x0+.7:x1-.7,pz=z0+1+r()*(z1-z0-2);k.prop('sp_bush',px,T(px,pz)-.03,pz,r()*6,{s:1+r()*.8})}if(r()<.7)k.prop('flowerpot',gx-1.9,T(gx-1.9,e.d/2+.3),e.d/2+.3,0,{s:1.2})}
      k.pop()}k.done()}
  for(const b of all)delete b.grown;
  W.addPlace({id:'staff-colony',name:'Staff colony',cat:'landmark',pos:[-452,-60],face:.55,r:35,text:'Faculty and staff homes: rows of white two-storey terraces round a park, with bungalows along the main road.'})}
/** The two-storey colony canteen (b152). */
function canteen(k,c,w,d,r){const s=SETS[1];quartersLike(k,s,w,d);return{gate:0}}
function quartersLike(k,c,w,d){four(k,c,w,d-2,()=>.5);const z=d/2-1;k.boxAB(c.w,-w/2,3.45,z,w/2,3.65,z+2.6);k.boxAB(c.t,-w/2-.05,3.35,z+2.55,w/2+.05,3.85,z+2.65);for(let i=0;i<=4;i++)k.box(c.w,-w/2+.25+(w-.5)*i/4,-.5,z+2.3,.3,3.95,.3,{solid:true});k.boxAB('paint#7c1f18',-3.2,3.85,z+2.5,3.2,4.75,z+2.6);k.sign(['CANTEEN','कैंटीन'],0,4.3,z+2.62,6.2,.85,{bg:'#7c1f18',size:.7})}
