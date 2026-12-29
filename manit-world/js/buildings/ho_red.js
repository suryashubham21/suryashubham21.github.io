// The red family of 1964-67 (Hostels 1 to 6): rough red stone piers, cream box balconies with sunshade hoods, cream parapets and stair towers with slit windows.
import {Kit,rect,mass,W8,fl,skin,shed,rng} from './ho_kit.js';
const CR='plaster#e9ddb8',RED='stone#c65a47',CP='plasterOld#d9d3c4',dark='glass#2a363d';
export const R={pl:.45,fh:3.2,n:3,white:CR,och:CR};
export const RH=fl(R,3);let done=false;
export function redParts(W){if(done)return;done=true;const D=W.props.define.bind(W.props);
  // one bay, 3.25 m: origin = left end of the balcony on the wall face at floor level
  D('ho_r5',k=>{k.quad(CR,[.5,-.12,.01],[2.05,-.12,.01],[2.05,3.1,.01],[.5,3.1,.01]);k.quad('paint#6b4427',[.55,.02,.02],[1.45,.02,.02],[1.45,2.05,.02],[.55,2.05,.02]);k.quad(dark,[.55,2.1,.02],[1.45,2.1,.02],[1.45,2.5,.02],[.55,2.5,.02]);
    k.boxAB(CR,2,-.12,0,2.6,3.1,.72,{skip:'kbt'});k.quad(dark,[2.66,.3,.02],[2.9,.3,.02],[2.9,2.6,.02],[2.66,2.6,.02]);k.boxAB(CR,2.6,-.3,0,3.08,-.14,.4,{skip:'k'});
    k.boxAB(CR,.02,-.2,0,2.75,-.03,1.25,{skip:'k'});k.boxAB(CR,.8,-.03,1.13,2.75,.92,1.25,{skip:'b'});k.boxAB(CR,2.65,-.03,0,2.75,.92,1.13,{skip:'bf'});k.boxAB(CR,-.02,.92,1.1,2.8,1,1.3);k.boxAB(CR,-.02,.92,0,.08,1,1.1,{skip:'k'})},{far:1500});
  D('ho_r5d',k=>{const m='paint#6e231c',w='paint#4a2c18';for(let i=0;i<=6;i++)k.boxAB(m,.05+i*.12,-.03,1.17,.075+i*.12,.92,1.195,{skip:'tb'});for(let i=0;i<=8;i++)k.boxAB(m,.03,-.03,.06+i*.13,.055,.92,.085+i*.13,{skip:'tb'});for(const y of[.22,.7]){k.boxAB(m,.03,y,1.165,.8,y+.03,1.2);k.boxAB(m,.025,y,0,.06,y+.03,1.17)}for(const[a,b,c,d]of[[.5,0,.55,2.55],[1.45,0,1.5,2.55],[.55,2.05,1.45,2.1],[.55,2.5,1.45,2.55],[.98,.02,1.02,2.5]])k.boxAB(w,a,b,.02,c,d,.06,{skip:'k'});for(const y of[.25,1.15])for(const x of[.62,1.08])k.boxAB('paint#5c3820',x,y,.02,x+.3,y+.75,.035,{skip:'k'})},{far:170});
  D('ho_r5h',k=>{const a=-.02,b=.42,z=1.35;k.boxAB(CR,.62,a,0,2.72,b,z,{skip:'kl'});k.tri(CR,[.3,a,z],[.62,a,z],[.62,b,z]);k.quad(CR,[.3,a,0],[.3,a,z],[.62,b,z],[.62,b,0]);k.quad(CR,[.3,a,0],[.62,a,0],[.62,a,z],[.3,a,z])},{far:1500})}
const band=(k,f,A,d=.32)=>k.boxAB(CR,0,A.h-.16,-.2,f.L,A.h+(A.par||0)+.02,d,{skip:'k'});
export const RED5={...W8,
  rbal(k,f,A){const n=Math.max(1,Math.floor(f.L/3.12)),p=f.L/n,r=rng(Math.round(f.L*53+f.p0[0]*11+f.p0[1]*5)+7777);skin(k,RED,f);for(let i=0;i<n;i++){const x=i*p+(p-3)/2+.15;for(let q=0;q<R.n;q++){const y=fl(R,q);if(y<f.y0-.3)continue;k.prop('ho_r5',x,y,0);k.prop('ho_r5d',x,y,0);if(r()<.28)k.prop('ho_wash'+(r()*4|0),x+1.75,y-.1,.14)}k.prop('ho_r5h',x,RH-.1,0)}band(k,f,A)},
  rcorr(k,f,A){W8.corr(k,f,A);const n=Math.max(1,Math.round(f.L/4)),p=f.L/n,y=Math.max(f.y0,-.4);for(let i=0;i<=n;i++){const x=Math.min(f.L-.24,Math.max(0,p*i-.12));k.boxAB(CR,x,y,0,x+.24,A.h-.16,.85,{skip:'kbt'})}band(k,f,A,1)},
  rblank(k,f,A){skin(k,RED,f);band(k,f,A)},
  rtower(k,f,A){const L=f.L,xs=L>4?[.4,L-1]:[L/2-.3];skin(k,RED,f);for(const x of xs){k.quad(CR,[x,Math.max(-.3,f.y0),.03],[x+.6,Math.max(-.3,f.y0),.03],[x+.6,A.h,.03],[x,A.h,.03]);for(let q=0;q<=R.n;q++){const y=fl(R,q);if(y<f.y0-1)continue;if(y+1.6<A.h){k.quad(dark,[x+.04,y+.3,.045],[x+.3,y+.3,.045],[x+.3,Math.min(A.h-.1,y+1.9),.045],[x+.04,Math.min(A.h-.1,y+1.9),.045]);k.boxAB(CR,x+.3,y+.3,0,x+.38,Math.min(A.h-.1,y+1.9),.12,{skip:'k'})}if(q&&y<A.h-.5)k.boxAB(CR,x-.12,y-.22,0,x+.72,y-.06,.45,{skip:'k'})}}},
  rmess(k,f,A){const n=Math.max(1,Math.round(f.L/3.7)),p=f.L/n;skin(k,CR,f);if(f.y0>.5)return;for(let i=0;i<n;i++){const a=i*p+.2,b=(i+1)*p-.2;k.quad(RED,[a,-.3,.025],[b,-.3,.025],[b,1.2,.025],[a,1.2,.025]);k.prop('ho_win',(a+b)/2,1.3,0);k.prop('ho_wind',(a+b)/2,1.3,0)}k.boxAB(CR,-.1,A.h-.35,0,f.L+.1,A.h-.1,.7,{skip:'k'})}};
/** Styles: B = room bar with balconies on +z and the corridor on -z. */
export const bar=(x0,z0,x1,z1,o={})=>rect(x0,z0,x1,z1,RH,{S:R,par:1,wall:CR,cap:CR,roof:o.roof||'concrete#cfc9bd',f:{S:'rbal',N:'rcorr','*':'rblank',...o.f}});
export const blank=(x0,z0,x1,z1,h=RH,f='rblank')=>rect(x0,z0,x1,z1,h,{S:R,par:1,wall:CR,cap:CR,roof:'concrete#cfc9bd',f});
export const tower=(x0,z0,x1,z1,h=RH+2)=>rect(x0,z0,x1,z1,h,{S:R,par:0,roof:false,f:'rtower',tower:1});
export const low=(x0,z0,x1,z1,h=3.9)=>rect(x0,z0,x1,z1,h,{S:R,par:.45,wall:CR,cap:CR,roof:'concrete#c2bbad',f:'rmess'});
export function red(k,l){mass(k,l,RED5);for(const A of l)if(A.tower){const[[x0,z0],,[x1,z1]]=A.p;k.boxAB(CR,x0-.4,A.h,z0-.4,x1+.4,A.h+.85,z1+.4)}}
/** Terrain height under a local point, relative to the kit. */
export const gy=(W,k,x,z)=>{const w=k.world(x,0,z);return W.terrain.height(w[0],w[2])-k.y};
/** Wall that follows the ground along local points. o: h, m, cap, from. */
export function follow(W,k,pts,o={}){const h=o.h||1.5;for(let j=0;j<pts.length-1;j++){const a=pts[j],b=pts[j+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4));for(let i=0;i<n;i++){const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],q=[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n],A=gy(W,k,...p),B=gy(W,k,...q);k.beam(o.m||CP,[p[0],A+h/2-.35,p[1]],[q[0],B+h/2-.35,q[1]],.22,h+.7);k.beam(o.cap||'concrete#c3bcad',[p[0],A+h+.03,p[1]],[q[0],B+h+.03,q[1]],.3,.08);k.boxAB(o.m||CP,p[0]-.17,A-.4,p[1]-.17,p[0]+.17,A+h+.12,p[1]+.17,{skip:'b'});k.collideSeg(p,q,.25,Math.min(A,B)-1,Math.max(A,B)+h)}}}
/** Name board on the parapet, with a plain disc plate beside it (no emblem). Frame: wall face, x along the wall. */
export function board(k,x,y,z,hi,en,o={}){k.in(x,y,z,o.ry||0,()=>{k.boxAB('paint#7a4c2b',-1.75,-.05,0,1.75,1.05,.09);k.sign([hi,en],0,.5,.1,3.4,1.02,{bg:o.bg||'#b98148',fg:o.fg||'#2b170c',size:.56,weight:800,far:260});if(!o.plain){k.boxAB('paint#5b2a1c',-3.6,-.05,0,-2.45,1.1,.12);k.in(-3.02,.52,.125,0,()=>{const n=16,q=(r,i)=>[Math.cos(i/n*6.2832)*r,Math.sin(i/n*6.2832)*r,0];for(let i=0;i<n;i++)k.tri('paint#8d5a38',[0,0,0],q(.36,i),q(.36,i+1))})}})}
/** Street side of a hostel: cement wall, small gate with a red pier, sheet-roofed cycle shed behind. z = wall line, [x0,x1] extent, gx = gate. */
export function street(W,k,x0,x1,z,gx,o={}){follow(W,k,[[x0,z],[gx-1.6,z]]);follow(W,k,[[gx+4.2,z],[x1,z]]);const y=gy(W,k,gx,z);
  k.boxAB('stone#d07a66',gx+1.5,y-.6,z-.35,gx+4.2,y+2.9,z+.35,{skip:'b'});k.collide(gx+1.5,z-.35,gx+4.2,z+.35,y-1,y+3);k.boxAB(CP,gx-1.95,y-.6,z-.25,gx-1.5,y+2.6,z+.25,{skip:'b'});k.collide(gx-1.95,z-.25,gx-1.5,z+.25,y-1,y+2.6);k.boxAB(CR,gx-2.6,y+2.62,z-1.2,gx+1.6,y+2.86,z+1);
  k.lod('mid',()=>k.in(gx-1.5,y,z,1.2,()=>{for(let i=0;i<=9;i++)k.boxAB('paint#1f2123',i*.15,.08,-.012,i*.15+.025,2.3,.012,{skip:'tb'});for(const h of[.1,.8,1.5,2.28])k.boxAB('paint#1f2123',0,h,-.02,1.38,h+.04,.02)}));
  if(o.shed!==0){const a=gx+5,b=x1-3,n=Math.max(1,Math.round((b-a)/9)),r=rng(Math.round(z*7+x1)),L=(b-a)/n;for(let i=0;i<n;i++){const x=a+L*(i+.5),zz=z-(o.shed||4),g=gy(W,k,x,zz);k.in(x,g,zz,0,()=>shed(k,L+.1,3.6,{m:'sheet#d8d2c4',h:2.45,rise:.35,mono:true,post:'paint#54585b',bay:3}));for(let j=0;j<5;j++)if(r()<.6)k.prop(r()<.7?'ho_cycle':'ho_bike'+(r()*3|0),x-L/2+.9+j*1.6,g,zz,Math.PI/2+(r()-.5)*.2)}}}
export {CR,RED,CP,Kit};
