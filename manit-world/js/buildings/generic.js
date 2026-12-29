// Every mapped footprint that no other module has claimed. Small ones become quarters, cottages or outhouses; larger or odd-shaped ones
// get a campus block on their true outline: plinth, bays with sunshades, floor bands, cornice, entrance porch, stair head and tanks.
// Buildings of one 260 m square share a kit, so they cost a handful of draw calls together.
import {Kit} from '../core/kit.js';
import {rng,area,inset,segDist} from '../core/util.js';
import {yardProps} from './sp_util.js';
import {SETS,cottage,semi,quarters,four,small} from './sp_house.js';
import {frameOf} from './housing.js';
const FR='paint#5a4636',GL='glass#3a4a50',WALLS=[['f3e9cf','d8b98c'],['efe6d4','b98a68'],['f4f0e6','c9b79a'],['ecdcbc','9a5a3c'],['e9e4d6','a9a294']];
export default async function build(W){yardProps(W);const cells=new Map(),all=W.data.campus.buildings.filter(b=>!W.claimed.has(b.k)&&b.area>=12&&(b.base??null)!==null);
  for(const b of all){W.claim(b.k);const q=Math.round(b.c[0]/260)+','+Math.round(b.c[1]/260);if(!cells.has(q))cells.set(q,[]);cells.get(q).push(b)}
  for(const[q,list]of cells){const at=[list.reduce((a,b)=>a+b.c[0],0)/list.length,list.reduce((a,b)=>a+b.c[1],0)/list.length],k=new Kit(W,'g:'+q,{at,y:0});for(const b of list){const r=rng(Math.round(b.area*7+Math.abs(b.c[0])));try{(b.p.length<=4&&b.area<620&&!(b.holes||[]).length?house:block)(W,k,b,r,at)}catch(e){console.error('generic',b.k,e)}}k.done()}}
/** Four-cornered small footprints. */
function house(W,k,b,r,at){const e=frameOf(W,b,true),ratio=e.w/e.d,c=SETS[(r()*SETS.length)|0];k.push(e.at[0]-at[0],b.base,e.at[1]-at[1],e.rot);if(e.d<3.6||b.area<22){k.boxAB('plaster#8f867a',-e.w/2,-.8,-e.d/2,e.w/2,.15,e.d/2,{skip:'b'});k.boxAB(c.w,-e.w/2,.15,-e.d/2,e.w/2,2.7,e.d/2,{skip:'b',solid:true});k.boxAB(c.t,-e.w/2-.2,2.7,-e.d/2-.2,e.w/2+.2,2.84,e.d/2+.4);k.in(-.45,.15,e.d/2,0,()=>k.door(.9,2,{m:c.d,frame:c.f}))}
  else if(b.area<150)small(k,c,e.w,e.d,r);else if(ratio>1.75||e.d<10)quarters(k,c,e.w,e.d,r,{fl:2});else if(ratio>1.3&&e.w>20)semi(k,c,e.w,e.d,r);else(r()<.5&&e.d>11?four:cottage)(k,c,e.w,e.d,r);k.pop()}
/** Anything larger, with corners or courts. */
function block(W,k,b,r,at){const P0=b.p.map(p=>[p[0]-at[0],p[1]-at[1]]),P=area(P0)>0?P0:[...P0].reverse(),H=(b.holes||[]).map(h=>h.map(p=>[p[0]-at[0],p[1]-at[1]])),fl=+(b.tags?.['building:levels'])||(b.area<110?1:b.area<900?2:3),fh=3.35,F=.45,top=F+fl*fh,Hh=top+.75,[w,t]=WALLS[(r()*WALLS.length)|0],wall='plaster#'+w,trim='plaster#'+t,roof='plaster#d9d1c0',y=b.base;
  k.push(0,y,0);k.prism('plaster#8f867a',P,-1,F,{cap:false});k.flat(roof,P,top,{holes:H});k.parapet(wall,P,top,.75,.2,{cap:trim});for(const h of H){k.prism('plaster#8f867a',h,-.6,F,{cap:false});for(const[a,c]of k.edges(h,{inner:true}))k.quad(wall,[c[0],top,c[1]],[a[0],top,a[1]],[a[0],Hh,a[1]],[c[0],Hh,c[1]])}
  // the edge that looks at the nearest road carries the entrance
  const E=k.edges(P);let door=0,bs=1e9;E.forEach(([a,c,l],i)=>{if(l<4)return;const n=[-(c[1]-a[1])/l,(c[0]-a[0])/l],m=[(a[0]+c[0])/2+n[0]*5+at[0],(a[1]+c[1])/2+n[1]*5+at[1]];let d=1e9;for(const q of W.data.campus.roads)for(let j=0;j<q.p.length-1;j++)d=Math.min(d,segDist(m[0],m[1],q.p[j],q.p[j+1]).d);d-=l*.25;if(d<bs){bs=d;door=i}});
  const face=(a,c,l,en)=>{const m=Math.max(l>2.6?1:0,Math.floor((l-.5)/3.5)),bw=l/Math.max(1,m),ops=[],mid=en?Math.floor(m/2):-1;for(let f=0;f<fl;f++)for(let i=0;i<m;i++){if(i===mid&&f===0){const dw=Math.min(2,bw-.8);ops.push({x:(i+.5)*bw-dw/2,y:0,w:dw,h:2.4,door:{glass:true,leaves:dw>1.4?2:1,frame:FR}});continue}const ww=Math.min(1.9,bw-.9);if(ww>.5)ops.push({x:(i+.5)*bw-ww/2,y:f*fh+.95,w:ww,h:1.5,win:{frame:FR,glass:GL,mull:ww>1.5?3:2,trans:[.7],bars:3,hood:{d:.5,t:.08,m:trim},sill:{m:trim}}})}
    k.wall(wall,a,c,F,Hh,ops,{});k.onWall(a,c,0,()=>{for(let f=1;f<=fl;f++)k.boxAB(trim,-.04,F+f*fh-.12,0,l+.04,F+f*fh+.06,f===fl?.4:.07,{skip:'k'});if(m>2)for(let i=0;i<=m;i++)k.boxAB(wall,i*bw-.16,F,0,i*bw+.16,top-.1,.14,{skip:'ktb'});if(l>9)k.lod('mid',()=>k.bar('paint#cfcabd',[.35,-.2,.1],[.35,top+.1,.1],.05,5));
      if(en){const x=(mid+.5)*bw,hw=Math.min(2.4,bw*.75);k.boxAB(wall,x-hw,F+2.75,0,x+hw,F+3,2.7);k.boxAB(trim,x-hw-.05,F+2.7,2.64,x+hw+.05,F+3.08,2.74);for(const s of[-1,1])k.box(wall,x+s*(hw-.25),-.6,2.35,.3,F+3.35,.3,{solid:true});k.boxAB('plaster#a89d8c',x-hw,-.6,0,x+hw,F,2.6,{skip:'kb'});k.floor(x,1.3,2*hw,2.6,F);k.boxAB('plaster#a89d8c',x-hw,-.6,2.6,x+hw,F/2,2.95,{skip:'kb'});k.floor(x,2.78,2*hw,.35,F/2)}})};
  E.forEach(([a,c,l],i)=>face(a,c,l,i===door));for(const h of H)for(const[a,c,l]of k.edges(h,{inner:true}))face(a,c,l,false);
  // stair head and tanks well inside the outline
  const I=inset(P,3.2),ok=area(I)>30&&area(P)>120,[a,c,l]=E[door];if(ok){const n=[-(c[1]-a[1])/l,(c[0]-a[0])/l],mx=(a[0]+c[0])/2-n[0]*4,mz=(a[1]+c[1])/2-n[1]*4,ry=Math.atan2(n[0],n[1]);k.in(mx,top,mz,ry,()=>{k.boxAB(wall,-1.6,0,-2,1.6,2.5,2);k.boxAB(trim,-1.8,2.5,-2.2,1.8,2.62,2.2);k.boxAB(FR,-.45,.05,2,.45,2,2.03,{skip:'k'});k.prop('sp_tank',0,2.62,-.5);if(l>14)for(const x of[-3.2,3.2])k.prop('sp_tank',x,0,.4)})}else k.prop('sp_tank',P.reduce((s,p)=>s+p[0],0)/P.length,top,P.reduce((s,p)=>s+p[1],0)/P.length);k.pop()}
