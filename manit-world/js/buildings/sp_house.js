// Parametric staff houses and quarters. Every type draws into the current frame of a kit: x along the front (width w), z outwards
// (depth d), y=0 at the ground, front wall facing +z. Only three material keys are used so whole lanes merge into a few draw calls.
import {vol,wS,wN,wE,wW,spread} from './sp_util.js';
const PI=Math.PI,F=.45,FH=3.15;
export const SETS=[ // wall, trim, door, window frame, gate
  {w:'plaster#f7f3ea',t:'plaster#e9e0cd',d:'paint#5b3423',f:'paint#4c6b52',g:'paint#2f4a3a'},
  {w:'plaster#f6ecd2',t:'plaster#d9b98a',d:'paint#6d4226',f:'paint#6a4a34',g:'paint#3a3f44'},
  {w:'plaster#f3e6b8',t:'plaster#f7f3e6',d:'paint#5b3423',f:'paint#e7e3d8',g:'paint#5a2f28'},
  {w:'plaster#f4e4d8',t:'plaster#c9886f',d:'paint#4f2f22',f:'paint#5a3f33',g:'paint#2d3136'},
  {w:'plaster#eef0ea',t:'plaster#a9b7b4',d:'paint#3d5f78',f:'paint#3f5f73',g:'paint#2d3136'}];
const GL='glass#3a4a50',PL='plaster#8f867a',RF='plaster#ddd5c5';
const win=(c,x,y,w,h=1.3,o={})=>({x,y,w,h,win:{frame:c.f,glass:GL,mull:w>1.6?3:2,fw:.06,bars:2,hood:{d:.42,t:.07,m:c.t},...o}});
const vent=(c,x,y)=>({x,y,w:.6,h:.55,win:{frame:c.f,glass:GL,mull:1,fw:.05}});
const door=(c,x,y,w=1,o={})=>({x,y,w,h:2.1,door:{m:c.d,frame:c.f,...o}});
const V=(k,c,x0,x1,z0,z1,y0,y1,o,e={})=>vol(k,c.w,x0,x1,z0,z1,y0,y1,o,{par:.7,roof:RF,cap:c.t,...e});
const plinth=(k,x0,x1,z0,z1,o={})=>k.boxAB(PL,x0-.05,-1,z0-.05,x1+.05,F,z1+.05,{skip:'tb',...o});
const rail=(k,p,q,y,c)=>k.rail(p,q,y,{h:.9,m:c.g,style:'rails',n:4,post:2.4});
const step=(k,x,z,w)=>{k.boxAB(PL,x-w/2,-.6,z,x+w/2,F-.02,z+.45,{skip:'bk'});k.boxAB(PL,x-w/2,-.6,z+.45,x+w/2,F*.5,z+.8,{skip:'bk'})};
const tank=(k,x,y,z,s=1)=>k.prop('sp_tank',x,y,z,0,{s});
/** Stair head on a flat roof with its little door and tank. */
const head=(k,c,x,y,z,w=2.4,d=3,h=2.3)=>{vol(k,c.w,x-w/2,x+w/2,z-d/2,z+d/2,y,y+h,{},{par:.12,roof:RF,wall:{solid:false}});k.boxAB(c.t,x-w/2-.15,y+h-.1,z-d/2-.15,x+w/2+.15,y+h,z+d/2+.15);k.in(x-.4,y+.05,z+d/2+.01,0,()=>k.boxAB(c.d,0,0,0,.8,1.9,.04,{skip:'kb'}));tank(k,x,y+h,z-d*.12)};
/** Low boundary wall of a plot that follows the ground. m = margins {l,r,f,b}; gate at gx on the front. T(x,z) = ground height here. */
export function plot(k,c,x0,x1,z0,z1,gx,T){const H=1.15,sg=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)return;const n=Math.max(1,Math.ceil(L/6));for(let i=0;i<n;i++){const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],q=[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n],y=Math.max(T(...p),T(...q));k.onWall(p,q,y,(_,l)=>{k.boxAB(c.w,0,-1.1,-.09,l,H,.09,{skip:'blr'});k.boxAB(c.t,0,H,-.13,l,H+.08,.13,{skip:'blr'});k.collide(0,-.1,l,.1,-.6,H)})}};
  const G=1.7;sg([x0,z1],[gx-G,z1]);sg([gx+G,z1],[x1,z1]);sg([x1,z1],[x1,z0]);sg([x1,z0],[x0,z0]);sg([x0,z0],[x0,z1]);
  const y=T(gx,z1);for(const s of[-1,1]){k.boxAB(c.w,gx+s*G-.22,y-.8,z1-.22,gx+s*G+.22,y+1.65,z1+.22,{skip:'b'});k.boxAB(c.t,gx+s*G-.28,y+1.65,z1-.28,gx+s*G+.28,y+1.77,z1+.28);k.collide(gx+s*G-.22,z1-.22,gx+s*G+.22,z1+.22,y-.5,y+1.7)}
  k.lod('mid',()=>{for(const s of[-1,1])k.in(gx+s*(G-.24),y+.12,z1,s*(s>0?.9:.35),()=>{const e=-s*1.4;const a=Math.min(0,e),b=Math.max(0,e);for(const yy of[.02,.62,1.22])k.boxAB(c.g,a,yy,-.02,b,yy+.05,.02,{skip:'lr'});for(let i=0;i<=6;i++)k.boxAB(c.g,a+(b-a)*i/6-.013,0,-.013,a+(b-a)*i/6+.013,1.35,.013,{skip:'tb'})})});
}
/** Detached bungalow: two-storey block, lower wing with terrace, car porch on columns. */
export function villa(k,c,w,d,r,o={}){const f=r()<.5?-1:1,X=(a,b)=>f>0?[a,b]:[-b,-a],zF=d/2,zB=-d/2,[a0,a1]=X(-w/2,w*.12),[b0,b1]=X(w*.12,w/2),zm=zF-d*.3,zw=zF-d*.12,H2=F+2*FH+.75,H1=F+FH+.75;plinth(k,-w/2,w/2,zB,zm);plinth(k,b0,b1,zm,zw);
  const L=a1-a0,B=b1-b0;const fr=[door(c,L*.12,0,1.1),win(c,L*.12+1.9,.85,2.2,1.45),...(L>12?[win(c,L-3,.85,1.9)]:[]),door(c,L*.42,FH,1),win(c,L*.42+1.4,FH+.85,1.8),win(c,L*.1,FH+.85,1.6)];
  V(k,c,a0,a1,zB,zm,F,H2,{S:fr,N:[...spread(L,3,1.4,{}).flatMap(q=>[win(c,q.x,.95,1.4,1.2),win(c,q.x,FH+.95,1.4,1.2)])],E:[...spread(zm-zB,2,1.5,{}).flatMap(q=>f>0?[win(c,q.x,FH+.95,1.5)]:[win(c,q.x,.95,1.5),win(c,q.x,FH+.95,1.5)])],W:[...spread(zm-zB,2,1.5,{}).flatMap(q=>f<0?[win(c,q.x,FH+.95,1.5)]:[win(c,q.x,.95,1.5),win(c,q.x,FH+.95,1.5)])]});
  V(k,c,b0,b1,zB+d*.1,zw,F,H1,{S:[win(c,B*.5-1.3,.75,2.6,1.55)],N:[win(c,B*.5-.8,.95,1.6)],E:f>0?spread(zw-zB-d*.1,3,1.5,{}).map(q=>win(c,q.x,.95,1.5)):[],W:f<0?spread(zw-zB-d*.1,3,1.5,{}).map(q=>win(c,q.x,.95,1.5)):[]});
  // verandah and porch in front of the tall block, balcony above
  const p0=f>0?a0+L*.05:a1-L*.62,p1=p0+L*.57,yp=F+FH;k.boxAB(PL,Math.min(a0,a1),-1,zm,Math.max(a0,a1),F,zm+2.1,{skip:'bk',top:'plaster#c9b9a4'});k.floor((a0+a1)/2,zm+1.05,L,2.1,F);k.boxAB(c.w,a0,yp-.2,zm,a1,yp,zm+2.25,{skip:'k'});k.boxAB(c.t,a0-.02,yp-.24,zm+2.2,a1+.02,yp+.06,zm+2.3);for(let i=0;i<=3;i++)k.boxAB(c.w,a0+.05+(L-.4)*i/3,F,zm+1.85,a0+.35+(L-.4)*i/3,yp-.2,zm+2.15,{skip:'tb'});rail(k,[a0,zm+2.15],[a1,zm+2.15],yp,c);
  const zc=zm+2.2,zd=Math.min(zF+1.2,zc+4.6);k.boxAB(c.w,p0,yp-.25,zc,p1,yp+.05,zd);k.boxAB(c.t,p0-.03,yp-.3,zd-.02,p1+.03,yp+.12,zd+.06);for(const x of[p0+.3,p1-.3])k.box(c.w,x,-.8,zd-.35,.34,yp+.6,.34,{solid:true});step(k,(a0+a1)/2,zm+2.1,2.4);
  // stair head, trims, terrace rail
  head(k,c,(a0+a1)/2+f*L*.28,H2-.7,zB+d*.22);k.boxAB(c.t,a0-.03,F+2*FH+.02,zm-.02,a1+.03,F+2*FH+.12,zm+.06,{skip:'k'});if(o.sheet){const e=H1+.1;k.quad(o.sheet,[b0-.3,e,zw+.3],[b1+.3,e,zw+.3],[b1+.3,e+1,zB+d*.1-.3],[b0-.3,e+1,zB+d*.1-.3]);k.quad('paint#c9d6da',[b1+.3,e-.04,zw+.3],[b0-.3,e-.04,zw+.3],[b0-.3,e+.96,zB+d*.1-.3],[b1+.3,e+.96,zB+d*.1-.3]);for(const x of[b0,b1])k.beam('paint#c9d6da',[x,H1,zB+d*.1],[x,e+.96,zB+d*.1],.08,.08)}else tank(k,(b0+b1)/2,H1-.7,zB+d*.22,.95);
  return{gate:(p0+p1)/2}}
/** Compact house on a nearly square plan: two storeys at the back, terrace over the front room. */
export function cottage(k,c,w,d,r){const f=r()<.5?-1:1,zF=d/2,zB=-d/2,zs=zB+d*.62,H2=F+2*FH+.7,H1=F+FH+.7,mx=(o,L)=>f>0?o:o.map(q=>({...q,x:L-q.x-q.w}));plinth(k,-w/2,w/2,zB,zF-1.8);
  V(k,c,-w/2,w/2,zB,zs,F,H2,{S:mx([win(c,w*.62,.85,1.8,1.4),door(c,w*.18,FH,1),win(c,w*.18+1.6,FH+.85,1.7),...(w>15?[win(c,w*.72,FH+.85,1.7)]:[])],w),N:spread(w,3,1.3,{}).flatMap((q,i)=>i===1?[door(c,q.x,0,.9),vent(c,q.x+.3,FH+1.6)]:[win(c,q.x,.95,1.3),win(c,q.x,FH+.95,1.3)]),E:spread(zs-zB,2,1.4,{}).flatMap(q=>[win(c,q.x,.95,1.4),win(c,q.x,FH+.95,1.4)]),W:spread(zs-zB,2,1.4,{}).flatMap(q=>[win(c,q.x,.95,1.4),win(c,q.x,FH+.95,1.4)])});
  const [x0,x1]=f>0?[-w/2,w*.08]:[-w*.08,w/2],zr=zF-1.8;V(k,c,x0,x1,zs,zr,F,H1,{S:[win(c,(x1-x0)/2-1.2,.8,2.4,1.5)],N:null,E:f>0?[door(c,(zr-zs)/2-.5,0,1)]:[win(c,(zr-zs)/2-.6,.95,1.2)],W:f>0?[win(c,(zr-zs)/2-.6,.95,1.2)]:[door(c,(zr-zs)/2-.5,0,1)]});
  const[y0,y1]=f>0?[x1,w/2]:[-w/2,x0],yp=F+FH-.25;k.boxAB(PL,y0,-1,zs,y1,F,zr+.6,{skip:'bk',top:'plaster#c9b9a4'});k.floor((y0+y1)/2,(zs+zr+.6)/2,y1-y0,zr-zs+.6,F);k.boxAB(c.w,y0,yp,zs,y1,yp+.22,zr+1.3);k.boxAB(c.t,y0-.02,yp-.04,zr+1.28,y1+.02,yp+.28,zr+1.36);for(const x of[y0+.35,y1-.35])k.box(c.w,x,F,zr+.35,.3,yp-F,.3,{solid:true});step(k,(y0+y1)/2,zr+.6,1.8);
  rail(k,[x0,zr-.08],[x1,zr-.08],H1-.3,c);head(k,c,f*w*.3,H2-.7,zB+d*.2);return{gate:(y0+y1)/2}}
/** Two mirrored homes under one roof, two storeys, balconies over the entrances. */
export function semi(k,c,w,d,r,o={}){const zF=d/2,zB=-d/2,z1=zF-1.9,z0=zB+d*.2,H=F+2*FH+.7,h=w/2;plinth(k,-h,h,z0,z1);const U=w/2,mir=q=>({...q,x:w-q.x-q.w});const one=[win(c,U*.1,.85,Math.min(2,U*.24),1.4),door(c,U*.62,0,1),win(c,U*.1,FH+.85,Math.min(2,U*.24),1.4),door(c,U*.56,FH,1),win(c,U*.56+1.3,FH+.95,1.1,1.2)];
  V(k,c,-h,h,z0,z1,F,H,{S:[...one,...one.map(mir)],N:spread(w,6,1.2,{}).flatMap((q,i)=>i%3===1?[vent(c,q.x+.3,1.6),vent(c,q.x+.3,FH+1.6)]:[win(c,q.x,FH+.95,1.2)]),E:spread(z1-z0,2,1.4,{}).flatMap(q=>[win(c,q.x,.95,1.4),win(c,q.x,FH+.95,1.4)]),W:spread(z1-z0,2,1.4,{}).flatMap(q=>[win(c,q.x,.95,1.4),win(c,q.x,FH+.95,1.4)])});
  for(const s of[-1,1]){// projecting room frame, balcony and porch
    const a=s<0?-h+U*.48:h-U*.95,b=a+U*.47,y=F+FH;k.boxAB(PL,a,-1,z1,b,F,z1+1.9,{skip:'bk',top:'plaster#c9b9a4'});k.floor((a+b)/2,z1+.95,b-a,1.9,F);k.boxAB(c.w,a,y-.2,z1,b,y,z1+1.9,{skip:'k'});k.boxAB(c.t,a-.02,y-.24,z1+1.86,b+.02,y+.1,z1+1.94);rail(k,[a,z1+1.82],[b,z1+1.82],y,c);for(const x of[a+.18,b-.18])k.box(c.w,x,F,z1+1.65,.28,FH-.2,.28,{solid:true});k.boxAB(c.w,a-.1,F+2*FH-.15,z1,b+.1,F+2*FH,z1+1.5,{skip:'k'});step(k,(a+b)/2,z1+1.9,1.6);
    // single-storey kitchen and yard wall behind
    const q0=s<0?-h:h-U*.55,q1=q0+U*.55;V(k,c,q0,q1,zB,z0,F,F+2.9,{S:null,N:[win(c,U*.12,1,1.1,1.1),door(c,U*.36,0,.85)],E:[],W:[]},{par:.3});plinth(k,q0,q1,zB,z0);head(k,c,s*U*.45,H-.7,z0+2.4)}
  k.boxAB(c.t,-.14,F,z1,.14,H+.25,z1+.32,{skip:'k'});k.boxAB(c.t,-h-.03,F+FH-.02,z1,h+.03,F+FH+.1,z1+.05,{skip:'k'});return{gate:-U*.28,gate2:U*.28}}
/** Long two-storey row of four homes with a jagged roof line: raised stair rooms and tanks. */
export function terrace(k,c,w,d,r,o={}){const n=o.n||4,U=w/n,zF=d/2,zB=-d/2,z1=zF-2.2,z0=zB+d*.18,H=F+2*FH+.65;plinth(k,-w/2,w/2,z0,z1);const S=[],N=[];for(let i=0;i<n;i++){const m=i%2,x0=i*U,q=(x,ww)=>m?x0+U-x-ww:x0+x;S.push(win(c,q(U*.08,1.7),.85,1.7,1.4),door(c,q(U*.6,1),0),win(c,q(U*.08,1.7),FH+.85,1.7,1.4),door(c,q(U*.55,.95),FH,.95),win(c,q(U*.55+1.25,1),FH+.95,1,1.2));N.push(win(c,q(U*.14,1.3),FH+.95,1.3,1.2),vent(c,q(U*.62,.6),FH+1.6),win(c,q(U*.14,1.3),.95,1.3,1.2),door(c,q(U*.6,.85),0,.85))}
  V(k,c,-w/2,w/2,z0,z1,F,H,{S,N,E:spread(z1-z0,2,1.3,{}).flatMap(q=>[win(c,q.x,.95,1.3),win(c,q.x,FH+.95,1.3)]),W:spread(z1-z0,2,1.3,{}).flatMap(q=>[win(c,q.x,.95,1.3),win(c,q.x,FH+.95,1.3)])});
  for(let i=0;i<n;i++){const m=i%2,x0=-w/2+i*U,a=m?x0+.12:x0+U*.5,b=a+U*.5-.12,y=F+FH;k.boxAB(PL,a,-1,z1,b,F,z1+1.7,{skip:'bk',top:'plaster#c9b9a4'});k.floor((a+b)/2,z1+.85,b-a,1.7,F);k.boxAB(c.w,a,y-.95+.75,z1,b,y,z1+1.75,{skip:'k'});k.boxAB(c.w,a,y,z1+1.6,b,y+.85,z1+1.75);k.boxAB(c.w,a,y,z1,a+.14,y+.85,z1+1.6,{skip:'kb'});k.boxAB(c.w,b-.14,y,z1,b,y+.85,z1+1.6,{skip:'kb'});k.boxAB(c.t,a-.02,y+.85,z1+1.55,b+.02,y+.93,z1+1.8);for(const x of[a+.15,b-.15])k.box(c.w,x,F,z1+1.55,.26,FH-.2,.26,{solid:true});step(k,(a+b)/2,z1+1.7,1.4);
    // party wall fin and projecting bedroom frame
    k.boxAB(c.w,x0-.1,F,z1-.12,x0+.1,H+.3,z1+.45,{skip:'b'});const p=m?x0+U*.55:x0+U*.04,q=p+U*.4;k.boxAB(c.t,p,F+.7,z1,q,F+.8,z1+.4,{skip:'k'});for(const yy of[F+2.35,F+FH+2.35])k.boxAB(c.t,p,yy,z1,q,yy+.09,z1+.6,{skip:'k'});
    if(i%2===0)head(k,c,x0+U,H-.65,z0+(z1-z0)*.42,4.4,3.4,2.4);else tank(k,x0+U*.25,H-.65,z0+1.6);
    // back yard with a low service room
    const s0=m?x0+.1:x0+U*.45,s1=s0+U*.55-.1;V(k,c,s0,s1,zB,z0,F,F+2.7,{S:null,N:[vent(c,U*.12,1.5)],E:[],W:[]},{par:.25});plinth(k,s0,s1,zB,z0)}
  k.boxAB(c.w,w/2-.1,F,z1-.12,w/2+.1,H+.3,z1+.45,{skip:'b'});k.boxAB(c.t,-w/2-.03,F+FH-.06,z1,w/2+.03,F+FH+.04,z1+.05,{skip:'k'});return{gate:-w*.25,gate2:w*.25}}
/** Quarters: one room deep behind an open verandah, stair tower in the middle, 2 or 3 storeys. */
export function quarters(k,c,w,d,r,o={}){const fl=o.fl||2,n=Math.max(3,Math.round(w/3.7)),b=w/n,zF=d/2,vz=Math.min(1.9,d*.22),z1=zF-vz,zB=-d/2,H=F+fl*FH+.6,mid=n>4?Math.floor(n/2):-1;plinth(k,-w/2,w/2,zB,z1);const S=[],N=[];for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const y=f*FH;if(i===mid)continue;i%2?S.push(win(c,i*b+b*.5-.65,y+.95,1.3,1.2,{hood:false})):S.push(door(c,i*b+b*.28,y,.95),{...vent(c,i*b+b*.28+1.35,y+1.55)});N.push(i%3===1?vent(c,i*b+b/2-.3,y+1.6):win(c,i*b+b/2-.6,y+.95,1.2,1.2))}
  V(k,c,-w/2,w/2,zB,z1,F,H,{S,N,E:Array.from({length:fl},(_,f)=>win(c,(z1-zB)/2-.6,f*FH+.95,1.2)),W:Array.from({length:fl},(_,f)=>win(c,(z1-zB)/2-.6,f*FH+.95,1.2))},{par:.6});
  k.boxAB(PL,-w/2,-1,z1,w/2,F,zF,{skip:'bk',top:'plaster#c4b5a0'});k.floor(0,z1+vz/2,w,vz,F);for(let f=1;f<=fl;f++){const y=F+f*FH;k.boxAB(c.w,-w/2-.05,y-.18,z1,w/2+.05,y+(f===fl?.02:0),zF+(f===fl?.35:.05),{skip:'k'});k.boxAB(c.t,-w/2-.06,y-.26,zF-.02+(f===fl?.3:0),w/2+.06,y+.06,zF+.06+(f===fl?.32:0));if(f<fl)rail(k,[-w/2,zF-.06],[w/2,zF-.06],y,c)}
  for(let i=0;i<=n;i++){if(i===mid||i===mid+1)continue;k.boxAB(c.w,-w/2+i*b-.13,F,zF-.28,-w/2+i*b+.13,F+fl*FH-.18,zF-.02,{skip:'tb'})}
  // stair tower
  if(mid>=0){const x0=-w/2+mid*b,x1=x0+b,zt=zF+.55,ht=H+1.7;const ops=[{x:b/2-.75,y:0,w:1.5,h:2.3,jamb:c.t,door:{m:'paint#23211f',frame:c.t}}];for(let f=1;f<=fl;f++)ops.push({x:b/2-.6,y:f*FH-.45,w:1.2,h:1.5,win:{frame:c.t,glass:'glass#23292c',mull:3,trans:4,fw:.09}});V(k,{...c,w:c.t},x0,x1,z1,zt,F,ht,{S:ops,N:null},{par:.15});k.boxAB(c.w,x0-.25,ht,z1-1.2,x1+.25,ht+.14,zt+.3);k.boxAB(c.w,x0+.0,H-.6,z1-1.1,x1,ht,z1);step(k,(x0+x1)/2,zt,1.8);tank(k,(x0+x1)/2,ht+.14,z1-.2,1.1)}else step(k,-w/2+b*.28+.5,zF,1.4);
  for(let i=0;i<Math.ceil(w/14);i++)tank(k,-w/2+3+i*11,H-.6,zB+1.6);k.lod('mid',()=>{for(let i=1;i<n;i+=2)k.bar('paint#d5d1c6',[-w/2+i*b,-.2,zB-.08],[-w/2+i*b,H-.3,zB-.08],.05,5)});return{gate:mid>=0?-w/2+(mid+.5)*b:0}}
/** Four homes around a central open stair, two storeys, corner balconies. */
export function four(k,c,w,d,r){const zF=d/2,zB=-d/2,H=F+2*FH+.65,sw=2.8,hx=(w-sw)/2;plinth(k,-w/2,w/2,zB,zF);for(const s of[-1,1]){const x0=s<0?-w/2:sw/2,x1=x0+hx,m=q=>s<0?q:{...q,x:hx-q.x-q.w};V(k,c,x0,x1,zB,zF,F,H,{S:[win(c,.7,.9,1.5),win(c,.7,FH+.9,1.5),...(hx>5.4?[door(c,hx-2.4,.0,.9),door(c,hx-2.4,FH,.9)]:[])].map(m),N:[win(c,.7,.95,1.3),win(c,.7,FH+.95,1.3),vent(c,hx-1.6,1.6),vent(c,hx-1.6,FH+1.6)].map(m),E:s>0?spread(d,3,1.4,{}).flatMap(q=>[win(c,q.x,.95,1.4),win(c,q.x,FH+.95,1.4)]):null,W:s<0?spread(d,3,1.4,{}).flatMap(q=>[win(c,q.x,.95,1.4),win(c,q.x,FH+.95,1.4)]):null});
    const bx=s<0?x1-3.1:x0+.2,y=F+FH;if(hx>5.4){k.boxAB(c.w,bx,y-.16,zF,bx+2.9,y,zF+1.2,{skip:'k'});rail(k,[bx,zF+1.12],[bx+2.9,zF+1.12],y,c);k.boxAB(c.w,bx,y+FH-.14,zF,bx+2.9,y+FH,zF+1.1,{skip:'k'});k.boxAB(PL,bx,-1,zF,bx+2.9,F-.02,zF+1.2,{skip:'bk'})}tank(k,x0+hx*.5,H-.65,zB+2)}
  const zt=zF-1.2;wS(k,c.t,-sw/2,sw/2,zt,F,H+1.9,[{x:.65,y:0,w:1.5,h:2.3,door:{m:'paint#23211f',frame:c.t}},{x:.7,y:FH-.3,w:1.4,h:1.6,win:{frame:c.t,glass:'glass#23292c',mull:3,trans:4,fw:.09}},{x:.7,y:2*FH-.1,w:1.4,h:1.3,win:{frame:c.t,glass:'glass#23292c',mull:3,trans:3,fw:.09}}]);wN(k,c.w,-sw/2,sw/2,zB+1,F,H+1.9,[vent(c,1.1,1.6),vent(c,1.1,FH+1.6)]);wE(k,c.t,zB+1,zt,sw/2,H-.7,H+1.9,[],{solid:false});wW(k,c.t,zB+1,zt,-sw/2,H-.7,H+1.9,[],{solid:false});k.boxAB(c.w,-sw/2-.2,H+1.9,zB+.8,sw/2+.2,H+2.05,zt+.25);tank(k,0,H+2.05,-.6,1.15);k.boxAB(PL,-sw/2,-1,zt,sw/2,F-.02,zF+.4,{skip:'bk'});step(k,0,zF+.4,1.6);return{gate:0}}
/** One-storey outhouse, garage or helpers' rooms. */
export function small(k,c,w,d,r){const H=F+2.95,n=Math.max(1,Math.round(w/3.6)),b=w/n;plinth(k,-w/2,w/2,-d/2,d/2);const S=[];for(let i=0;i<n;i++)i%3===2?S.push(win(c,i*b+b/2-.6,.95,1.2,1.1,{hood:false})):S.push(door(c,i*b+b*.2,0,.95),...(b>3.2?[win(c,i*b+b*.2+1.3,1.05,.9,1,{hood:false})]:[]));V(k,c,-w/2,w/2,-d/2,d/2,F,H,{S,N:spread(w,n,.6,{}).map(q=>vent(c,q.x,1.7)),E:d>5?[win(c,d/2-.6,.95,1.2,1.1)]:[],W:d>5?[win(c,d/2-.6,.95,1.2,1.1)]:[]},{par:.3});k.boxAB(c.t,-w/2-.1,F+2.35,d/2,w/2+.1,F+2.45,d/2+.8);k.boxAB(PL,-w/2,-.8,d/2,w/2,F-.1,d/2+.9,{skip:'bk'});tank(k,w*.25,H-.3,-d*.2,.85);return{gate:0}}
