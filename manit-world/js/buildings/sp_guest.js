// V.I.P. Guest House (b19) and its garage block (b40), modelled on the photo: cream stepped cubes, maroon split-stone, thin brick-red
// sunshades, ochre balcony rails and a columned flat porch. Front looks towards local +z (south-west). F = floor above ground.
import {Kit,site} from '../core/kit.js';
import {Ground,vol,wS,wN,wE,wW,spread} from './sp_util.js';
const C='plaster#f7efd9',M='stone#93403f',MD='stone#7a3234',R='paint#b9513f',RU='paint#e6d9c4',O='paint#c9a04a',FR='paint#c9c4b4',GL='glass#46555a',PI=Math.PI,F=.5;
const W1={frame:FR,glass:GL,mull:3,trans:4,fw:.032,bars:6},H={hood:{d:.45,t:.06,m:R}};
/** Thin sloping sunshade in brick red over x0..x1 on a wall facing +z at depth z. */
const shade=(k,x0,x1,y,z,d=.75)=>{const y1=y+.16,y2=y+.02;k.quad(R,[x0,y2+.06,z+d],[x1,y2+.06,z+d],[x1,y1+.06,z],[x0,y1+.06,z]);k.quad(RU,[x1,y2,z+d],[x0,y2,z+d],[x0,y1,z],[x1,y1,z]);k.quad(R,[x0,y2,z+d],[x1,y2,z+d],[x1,y2+.06,z+d],[x0,y2+.06,z+d]);k.quad(R,[x0,y1,z],[x0,y2,z+d],[x0,y2+.06,z+d],[x0,y1+.06,z]);k.quad(R,[x1,y2,z+d],[x1,y1,z],[x1,y1+.06,z],[x1,y2+.06,z+d])};
const shadeOn=(k,p,ry,x0,x1,y,d)=>k.in(p[0],0,p[1],ry,()=>shade(k,x0,x1,y,0,d));
/** Ochre balcony rail: thin uprights between two flats. */
const rail=(k,x0,x1,y,z,h=.8)=>{k.boxAB(O,x0,y+h-.05,z-.03,x1,y+h,z+.03);k.lod('mid',()=>{k.boxAB(O,x0,y+.08,z-.02,x1,y+.13,z+.02);k.boxAB(O,x0,y+h-.22,z-.02,x1,y+h-.18,z+.02)});k.lod('fine',()=>{for(let x=x0+.11;x<x1-.03;x+=.12)k.boxAB(O,x-.011,y+.1,-.011+z,x+.011,y+h-.04,z+.011,{skip:'tb'})})};
/** Projecting two-storey balcony cube with a solid top and a fin on its right side. */
function balcony(k,x0,x1,zf,top){const d=1.65,zb=zf-d;k.boxAB(C,x0,6.15,zb,x1,top,zf);k.boxAB(C,x0,3.02,zb,x1,4.12,zf);k.boxAB(M,x0,-.3,zb,x1,.98,zf);k.boxAB(C,x0+.03,.98,zf-.3,x0+.25,3.02,zf-.02);k.boxAB(C,x0+.03,4.12,zf-.3,x0+.25,6.15,zf-.02);k.boxAB(C,x1-.02,-.3,zb,x1+.36,6.55,zf+.42);k.boxAB(C,x0,.98,zb,x0+.18,3.02,zb+.5);k.boxAB(C,x0,4.12,zb,x0+.18,6.15,zb+.5);
  rail(k,x0+.25,x1-.02,.98,zf-.12);rail(k,x0+.25,x1-.02,4.12,zf-.12);k.in(x0,0,zb,-PI/2,()=>{for(const y of[.98,4.12])k.in(0,0,0,0,()=>rail(k,.5,d-.3,y,-.1))});
  const w=x1-x0;wS(k,C,x0,x1,zb,F,6.2,[{x:w*.12,y:0,w:.95,h:2.15,door:{m:'wood#6b4227'}},{x:w*.12+1.25,y:.75,w:1.4,h:1.4,win:W1},{x:w*.12,y:3.42,w:.95,h:2.15,door:{m:'wood#6b4227'}},{x:w*.12+1.25,y:4.17,w:1.4,h:1.4,win:W1}],{solid:false});k.collide(x0,zb,x1+.36,zf,-.3,top)}
export function guestHouse(W){W.claim('b19','b40');const b=site('b19'),k=new Kit(W,'vipguesthouse',{at:b.c,rot:-.5553,y:b.base});
  // maroon base course round the whole outline
  for(const[x0,x1,z0,z1]of[[-15.7,-9.7,-8.5,4.2],[-13.6,9,-3.7,4.6],[3.6,11.2,-8.5,-3.7],[9,15.1,-6.8,4.8]])k.boxAB(M,x0-.05,-.7,z0-.05,x1+.05,F,z1+.05,{skip:'tb'});
  const row=(L,n,w,y,h,o={})=>spread(L,n,w,{y,h,win:{...W1,...o}});
  // west end and north-west wing
  vol(k,C,-15.7,-13.6,-3.7,4.2,F,7.05,{S:[{x:.62,y:.9,w:.85,h:1.15,win:W1},{x:.62,y:4.1,w:.85,h:1.15,win:W1}],W:[...row(7.9,2,1.3,.9,1.25),...row(7.9,2,1.3,4.1,1.25)],E:null});for(const y of[2.75,5.95])shade(k,-15.45,-13.7,y,4.2,.55);
  vol(k,C,-15.7,-9.7,-8.5,-3.7,F,7.05,{N:[...row(6,2,1.3,.9,1.25,H),...row(6,2,1.3,4.1,1.25,H)],W:[...row(4.8,1,1.5,.9,1.25),...row(4.8,1,1.5,4.1,1.25)],E:[],S:null});
  // main body behind the balconies: heights step up towards the entrance
  vol(k,C,-13.6,-6.9,-3.7,4.75,F,7.25,{S:null,N:[...row(6.7,2,1.4,.9,1.25,H),...row(6.7,2,1.4,4.1,1.25,H)],W:null,E:null});vol(k,C,-6.9,-4.5,-3.7,4.1,F,7,{S:null,N:[{x:.7,y:.9,w:1,h:1.2,win:W1},{x:.7,y:4.1,w:1,h:1.2,win:W1}],W:null,E:null});vol(k,C,-4.5,.7,-3.7,4.75,F,7.75,{S:null,N:[...row(5.2,2,1.4,.9,1.25,H),...row(5.2,2,1.4,4.1,1.25,H)],W:null,E:null});
  balcony(k,-13.6,-7.25,6.4,7.25);balcony(k,-4.5,.34,6.4,7.75);wW(k,C,4.75,6.4,-13.6,6.15,7.25,[],{solid:false});
  // recessed maroon slot with its pipes
  k.in(-6.9,0,4.1,0,()=>{k.quad(MD,[0,-.4,0],[2.4,-.4,0],[2.4,7,0],[0,7,0]);k.boxAB(C,0,6.6,0,2.4,7.05,.12);for(const x of[.5,.75,1.75])k.bar('paint#cfcabd',[x,-.3,.1],[x,x>1?7.5:8.1,.1],.045,6);k.in(.95,4.4,0,0,()=>k.window(.7,.9,{...W1,out:.03,mull:1,trans:3}));k.in(.95,1.2,0,0,()=>k.window(.7,.9,{...W1,out:.03,mull:1,trans:3}));k.collide(0,-.2,2.4,0,-.3,7)});
  // C: set back, window and maroon panel under a cream band; its right side is maroon too
  vol(k,C,.7,4.6,-3.7,4.6,F,7.85,{S:[{x:.45,y:.55,w:1.3,h:1.6,win:W1},{x:.42,y:3.45,w:1.75,h:2.1,win:W1}],N:[{x:1.2,y:.9,w:1.4,h:1.25,win:W1},{x:1.2,y:4.1,w:1.4,h:1.25,win:W1}],W:null,E:null});
  k.boxAB(M,.72,6.08,4.6,4.66,6.75,4.7,{skip:'k'});k.boxAB(M,3.05,3.68,4.6,4.66,6.08,4.7,{skip:'k'});k.boxAB(M,.72,3.68,4.6,1.02,6.08,4.7,{skip:'k'});k.boxAB(M,2.75,F,4.6,4.66,3.25,4.7,{skip:'k'});k.boxAB(C,.98,3.8,4.6,1.12,6.12,4.8);k.boxAB(C,2.87,3.8,4.6,3.05,6.12,4.8);shade(k,.4,3.25,6.08,4.7,1.1);
  k.quad(MD,[4.66,F,4.7],[4.66,F,1.6],[4.66,6.75,1.6],[4.66,6.75,4.7]);k.quad(C,[4.62,6.75,4.6],[4.62,6.75,1.6],[4.62,7.85,1.6],[4.62,7.85,4.6]);k.collide(4.4,1.6,4.66,4.7,0,7.8);
  // D: tall block, entrance below, big window above
  vol(k,C,4.6,9,-3.7,1.6,F,8.1,{S:[{x:.75,y:0,w:2.6,h:2.35,jamb:FR,door:{glass:true,leaves:2,frame:'paint#8f9a94'}},{x:.75,y:3.4,w:2.05,h:2.25,win:{...W1,mull:4,trans:5}}],N:null,W:null,E:[]});shade(k,4.95,7.85,6.18,1.6,1.1);k.boxAB(C,5.2,3.86,1.6,5.35,6.18,1.75);k.boxAB(C,7.4,3.86,1.6,7.55,6.18,1.75);k.boxAB(FR,8.05,F,1.6,8.75,2.85,1.68);k.quad(GL,[8.12,F+.1,1.69],[8.68,F+.1,1.69],[8.68,2.75,1.69],[8.12,2.75,1.69]);
  // north-east wing
  vol(k,C,3.6,11.2,-8.5,-3.7,F,7.25,{N:[...row(7.6,3,1.4,.9,1.25,H),...row(7.6,3,1.4,4.1,1.25,H)],W:[{x:1.6,y:.9,w:1.4,h:1.25,win:W1},{x:1.6,y:4.1,w:1.4,h:1.25,win:W1}],E:[{x:.3,y:4.1,w:1,h:1.25,win:W1}],S:null});
  // E: blank single-storey cube with three slim windows, F: the upper room set back behind its terrace
  vol(k,C,9,15.1,-2.4,4.8,F,4.75,{S:[.75,2.2,3.6].map(x=>({x,y:1.15,w:.78,h:1.45,win:{...W1,mull:2,trans:4}})),E:[...row(7.2,2,1.3,1,1.4)],N:null,W:[]},{par:.85});shade(k,9.3,13.75,3.12,4.8,.8);for(const x of[10.85,12.25])k.boxAB(C,x,F+.1,4.8,x+.13,3.14,4.92);k.boxAB(M,8.98,-.6,4.8,15.15,F+.1,4.87);
  vol(k,C,9,15.1,-6.8,-2.4,F,7.3,{S:[{x:.8,y:3.42,w:.95,h:2.1,door:{m:'wood#6b4227'}},{x:2.6,y:4.1,w:1.7,h:1.3,win:W1}],N:[{x:.8,y:.9,w:1.4,h:1.25,win:W1},{x:.8,y:4.1,w:1.4,h:1.25,win:W1}],E:[...row(4.4,1,1.5,.9,1.25),...row(4.4,1,1.5,4.1,1.25)],W:null});shade(k,11.3,13.8,6,-2.4,.7);
  k.lod('mid',()=>{for(const z of[.2,.6])k.bar('paint#7d5a45',[9.55,3.95,z],[9.06,8.2,z],.025,5);for(let i=0;i<13;i++)k.bar('paint#7d5a45',[9.53-i*.037,4.2+i*.31,.2],[9.53-i*.037,4.2+i*.31,.6],.018,4)});
  // ---- porch: broad slab with a deeper lettered head in front
  const T=3.18;k.boxAB(C,-1.9,T,4.7,4.7,T+.5,8.95);k.boxAB(C,4.7,T,1.62,9.35,T+.5,8.95);k.boxAB(C,-2.3,T-.1,8.6,2.9,T+.86,10.75);k.boxAB(C,-2.1,T-.32,8.8,2.7,T-.1,9.1);k.boxAB(C,-2.1,T-.32,10.2,2.7,T-.1,10.5);for(const[x,z]of[[-1.75,10.3],[2.35,10.3],[-1.75,7.4],[2.35,7.4],[7.1,8.5]])k.box(C,x,-.2,z,.42,T+.3,.42,{solid:true});
  k.in(.3,T+.38,10.76,0,()=>{for(const[d,c]of[[.02,'#b8a78a'],[.035,'#5a2a24']])k.sign('V.I.P. GUEST HOUSE',d===.02?.015:0,d===.02?-.015:0,d,4.8,.62,{fg:c,size:.86,weight:800,font:"Georgia,'Times New Roman',serif",far:320})});k.in(2.91,T+.38,9.7,PI/2,()=>k.box('paint#d9d4c6',-.55,.02,.05,.16,.12,.14));
  k.boxAB('concrete#cdc4b2',-2.5,-.4,5.2,9.6,.1,11.1);k.boxAB('concrete#d6cdbb',4.66,-.4,1.6,9,F,3.9);k.boxAB('concrete#cdc4b2',4.66,-.4,3.9,9,.3,4.35);k.floor(3.55,8.15,12.1,5.9,.1);k.floor(6.8,2.75,4.3,2.3,F);k.floor(6.8,4.1,4.3,.5,.3);k.prop('sp_plasticchair',5.3,F,2.3,.5);k.prop('flowerpot',4.2,.1,5.3,0,{s:1.4});k.prop('flowerpot',8.9,.1,5.6,0,{s:1.4});k.prop('tubelight',.3,T-.14,9.7);k.prop('tubelight',6.8,T-.06,5.6);
  for(const[x,z]of[[-1.6,1],[-3,1],[-14.7,1.6]])k.prop('sp_tank',x,z<1.5&&x>-5?7:6.3,z,0,{s:1.05});for(const[x,z,r]of[[-10.6,3.2,0],[2.5,2.8,0]])k.prop('sp_acunit',x,6.5,z,r);
  // drive in front, lawns with round beds in black and white kerbs
  const g=new Ground(W,'vip:ground',{at:b.c,rot:-.5553,lift:.05});g.rect('asphalt#d8d6d2',-14.5,6.9,16.2,10.2,{step:2.5});
  const kerb=(x,z,r,n,tilt)=>{for(let i=0;i<n;i++){const a=i/n*2*PI,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;k.push(X,g.h(X,Z)-.05,Z,-a);k.boxAB(i%2?'paint#f3f1ea':'paint#23242a',-.09,-.1,-r*PI/n+.02,.09,.24,r*PI/n-.02,{skip:'b'});k.pop()}};
  const bed=(x,z,r,c)=>{g.disc('soil#e8cdb0',x,z,r,{mid:true,n:24,step:3});kerb(x,z,r,Math.round(r*7)*2);const cols=c;for(let i=0;i<Math.round(r*r*4.2);i++){const a=i*2.39996,q=Math.sqrt((i+.5)/(r*r*4.2))*(r-.35),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;k.prop(cols[i%cols.length],X,g.h(X,Z)-.06,Z,a)}};
  bed(-7.5,16.6,2.3,['sp_flower_y','sp_flower_r','sp_bush']);bed(17.8,16.4,2,['sp_flower_r','sp_flower_y','sp_bush']);bed(3.6,18.4,2.7,['sp_bush','sp_flower_y','sp_flower_r']);
  for(let i=0;i<34;i++){const X=-14+i*.55,Z=14.6+Math.sin(i*.09)*.8;if(Math.abs(X+7.5)<3||Math.abs(X-3.6)<3.2)continue;k.boxAB(i%2?'paint#f3f1ea':'paint#23242a',X,g.h(X,Z)-.15,Z-.09,X+.5,g.h(X,Z)+.17,Z+.09,{skip:'b'});if(i%4===1)k.prop('sp_bush',X,g.h(X,Z)-.05,Z+.7,i)}
  g.done();k.done();
  // garage and staff block behind
  const q=site('b40'),h=new Kit(W,'vip:garage',{at:q.c,rot:-.5553,y:q.base});h.boxAB(M,-6.15,-.8,-6.35,6.15,.2,6.45,{skip:'tb'});vol(h,C,-6.1,6.1,-6.3,6.4,.1,3.85,{S:[.5,4.4,8.3].map((x,i)=>i<2?{x,y:0,w:3.1,h:2.6,jamb:C,door:{m:'paint#7f8d92',leaves:2}}:{x:x+.6,y:.9,w:1.6,h:1.3,win:W1}),N:row(12.2,3,1.2,1.2,1.1),E:row(12.7,3,1.3,.9,1.3),W:row(12.7,3,1.3,.9,1.3)});shade(h,-6.2,6.2,2.95,6.4,.8);shadeOn(h,[6.1,6.4],PI/2,.8,12,2.6,.6);shadeOn(h,[-6.1,-6.3],-PI/2,.8,12,2.6,.6);h.prop('sp_tank',3,3.1,-3,0);h.done();
  W.addPlace({id:'vip-guest-house',name:'V.I.P. Guest House',cat:'landmark',pos:(p=>[+p[0].toFixed(1),+p[2].toFixed(1)])(k.world(8.6,0,17.4)),face:k.yaw+Math.atan2(-8.4,-9),r:35,text:'A cream two-storey guest house of stepped cubes with maroon stone panels, thin brick-red sunshades and a flat columned porch.'})}
export function gardenProps(W){const D=(n,...g)=>W.props.define(n,()=>{},{grow:g});// real plants, see env/flora.js
  D('sp_flower_y',['caes',0,0,0,.24,1,[1.15,1.45,.55]]);D('sp_flower_r',['boug',0,0,0,.24,1,[1.5,1,.42]]);D('sp_bush',['shrub',0,0,0,.62,1])}
