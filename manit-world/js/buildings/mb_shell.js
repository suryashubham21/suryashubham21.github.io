// Main Building: the long ranges, courts, stair towers and roofs around the entrance block. Local axes = world axes.
import {Kit} from '../core/kit.js';
import {rng} from '../core/util.js';
import {C,LV,fq,streetFace as F1,verandahFace as F2,finFace as F3,archFace as FA,blankFace as F0,roof,band} from './mb_util.js';
// faces by compass direction: W(x,zN,zS) E(x,zS,zN) S(z,xW,xE) N(z,xE,xW) -> [left,right] seen from outside
export const FW=(x,zN,zS)=>[[x,zN],[x,zS]],FE=(x,zS,zN)=>[[x,zS],[x,zN]],FS=(z,xW,xE)=>[[xW,z],[xE,z]],FN=(z,xE,xW)=>[[xE,z],[xW,z]];
/** Covered passage through a range, running along x or z, floor at .45. */
export function passage(k,x0,z0,x1,z1,axis){const y=.45,h=3.2,w='plaster#ece4d2';k.quad('terrazzo#b09c88',[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]);k.quad(w,[x0,h,z0],[x1,h,z0],[x1,h,z1],[x0,h,z1]);
  if(axis==='x'){k.poly(w,[[x0,y,z0],[x1,y,z0],[x1,h,z0],[x0,h,z0]],[[x0,y],[x1,y],[x1,h],[x0,h]],[0,0,1]);k.poly(w,[[x1,y,z1],[x0,y,z1],[x0,h,z1],[x1,h,z1]],[[x1,y],[x0,y],[x0,h],[x1,h]],[0,0,-1]);k.collide(x0,z0-.2,x1,z0,0,h);k.collide(x0,z1,x1,z1+.2,0,h)}
  else{k.poly(w,[[x0,y,z1],[x0,y,z0],[x0,h,z0],[x0,h,z1]],[[z1,y],[z0,y],[z0,h],[z1,h]],[1,0,0]);k.poly(w,[[x1,y,z0],[x1,y,z1],[x1,h,z1],[x1,h,z0]],[[z0,y],[z1,y],[z1,h],[z0,h]],[-1,0,0]);k.collide(x0-.2,z0,x0,z1,0,h);k.collide(x1,z0,x1+.2,z1,0,h)}
  k.floor((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,y);const n=Math.max(1,Math.round((axis==='x'?x1-x0:z1-z0)/6));k.lod('fine',()=>{for(let i=0;i<n;i++){const t=(i+.5)/n;axis==='x'?k.box('lamp#fff6e0',x0+(x1-x0)*t,h-.07,(z0+z1)/2,1.2,.05,.06):k.box('lamp#fff6e0',(x0+x1)/2,h-.07,z0+(z1-z0)*t,.06,.05,1.2)}})}
export function shell(W,y){const k=new Kit(W,'mb:ranges',{at:[0,0],y});const dark='roofdeck#ffffff',brown='concrete#8f827b',pale='concrete#c5bbad',R=rng(77);
  W.props.define('mb_tank',q=>{q.cyl('paint#23262a',0,.25,0,.62,1.15,{seg:14});q.cyl('paint#23262a',0,1.4,0,.62,.22,{r2:.25,seg:14});q.boxAB('concrete#b9b2a4',-.7,0,-.7,.7,.25,.7,{skip:'b'})},{far:420});
  W.props.define('mb_roofac',q=>{q.boxAB('paint#dfddd6',-.5,.12,-.28,.5,.95,.28);q.boxAB('paint#4d5254',-.34,.2,.281,.34,.86,.29);q.boxAB('paint#7e7d79',-.45,0,-.2,.45,.12,.2,{skip:'tb'})},{far:260});
  W.props.define('mb_dish',q=>{q.cyl('paint#8d9294',0,0,0,.05,1.4,{seg:6});q.push(0,1.7,0);q.cyl('paint#dedbd2',0,0,0,.25,.35,{r2:1.1,seg:14,cap:false});q.pop()},{far:300});
  // ---- street front, west
  F1(k,...FW(31.8,-128.9,-51.1),{pier:1.25,win:1.03,ac:.12,pipes:4,seed:5});
  F1(k,...FW(31.8,-33.2,7.4),{pier:1.55,win:1.65,first:[.95,1.1],ac:.4,pipes:2,seed:9});
  FA(k,...FE(46.6,-45.1,-95.6),{pitch:3.36,steps:[[4,6.6],[22,24.6],[40,42.6]]});FA(k,...FE(46.6,-101.6,-116.8),{pitch:3.04,steps:[[6,8.6]]});
  F0(k,...FE(49.4,-95.6,-101.6),{y1:10.2,wins:[[1,2.2,1.4,1.3],[3.6,5.8,1.4,1.3]]});F0(k,...FS(-95.6,46.6,49.4),{y1:10.2});F0(k,...FN(-101.6,49.4,46.6),{y1:10.2});F0(k,...FW(43.6,-101.6,-95.6),{y0:8,y1:10.2});F0(k,...FS(-95.6,43.6,46.6),{y0:8,y1:10.2});F0(k,...FN(-101.6,46.6,43.6),{y0:8,y1:10.2});roof(k,43.6,-101.6,49.4,-95.6,9.5,pale);
  F0(k,...FS(-51.1,31.8,35.8),{red:true});F0(k,...FN(-128.9,45.7,31.8),{red:true});
  // north end stair fin of the front wing: a red slab wall standing beyond the end
  k.boxAB(C.redPaint,31.8,0,-130.6,32.15,9.3,-128.9,{skip:'b',solid:true});
  // post office door: six steps to a landing, white braced railing, white and red board, red pillar box
  k.in(38.9,0,-128.9,Math.PI,()=>{const WR='paint#eceae4',ST='concrete#b9b0a2';k.boxAB(ST,-1.5,0,.02,1.5,.9,1.5,{skip:'k',solid:true});k.floor(0,.76,3,1.5,.9);k.stair(ST,0,0,3.3,3,6,{rise:.15,run:.3});
    k.boxAB(WR,-1,.9,.02,1,3.2,.1,{skip:'kb'});k.quad('paint#7c2a26',[-.86,.92,.115],[.86,.92,.115],[.86,3.06,.115],[-.86,3.06,.115]);k.boxAB(WR,-.02,.92,.11,.02,3.06,.14,{skip:'kb'});for(const x of[-.62,.24])k.quad('glass#34444c',[x,1.9,.125],[x+.38,1.9,.125],[x+.38,2.75,.125],[x,2.75,.125]);
    for(const x of[-1.46,1.46]){for(const[z,y]of[[.2,.9],[1.5,.9],[3.25,.02]])k.boxAB(WR,x-.03,y,z-.03,x+.03,y+1,z+.03,{skip:'b'});for(const h of[.12,.98]){k.beam(WR,[x,.9+h,.2],[x,.9+h,1.5],.05,.05);k.beam(WR,[x,.9+h,1.5],[x,.02+h,3.25],.05,.05)}for(const[a,b]of[[.12,.98],[.98,.12]]){k.beam(WR,[x,.9+a,.2],[x,.9+b,1.5],.035,.035);k.beam(WR,[x,.9+a,1.5],[x,.02+b,3.25],.035,.035)}k.collide(x-.04,.02,x+.04,3.3,0,1.9)}
    k.sign(['डाक घर','POST OFFICE'],0,3.95,.06,4,1.15,{bg:'#f7f5ef',fg:'#b01f24',border:'#b01f24',size:.62,far:260});
    k.cyl('paint#b3201f',2.35,0,3,.24,1.25,{seg:14});k.cyl('paint#1b1b1b',2.35,0,3,.26,.1,{seg:14});k.cyl('paint#b3201f',2.35,1.25,3,.29,.07,{seg:14});k.cyl('paint#b3201f',2.35,1.32,3,.27,.14,{seg:14,r2:.06});k.boxAB('paint#16100f',2.23,1.02,3.2,2.47,1.06,3.245,{skip:'k'});k.collide(2.1,2.75,2.6,3.25,0,1.4)});
  // ---- post office and bank block (one storey, pale roof)
  const bankTop=5.4;for(const[a,b]of[FW(45.7,-131.7,-128.9),FN(-131.7,73.6,45.7),FE(73.6,-116.8,-131.7),FS(-116.8,46.6,73.6)]){const n=Math.hypot(b[0]-a[0],b[1]-a[1]);const wins=[];for(let x=1.4;x<n-2;x+=3)wins.push([x,1.55,1.7,1.45]);F0(k,a,b,{y1:bankTop,wins:n>5?wins:[]})}
  roof(k,45.7,-131.7,73.6,-116.8,4.6,pale);
  // ---- department of architecture block (three storeys, thin fins, ground floor on stilts to the south)
  FA(k,...FS(-116.2,78.1,112),{pitch:3.39,open:true,fl:[.45,4.35,8.4],eave:12.5,top:13.4,seed:12});
  F3(k,...FN(-128.2,112,78.1),{pitch:3.39,fin:'plaster#8f4438',spandrel:'plaster#f0e4dd',from:1,panel:'plaster#4a3a38',ac:.3,solid:false});
  F0(k,...FW(78.1,-128.2,-116.2),{y0:4,y1:13.4,solid:false,wins:[[2.2,5.6,1.6,1.5],[8,5.6,1.6,1.5],[2.2,9.7,1.6,1.5],[8,9.7,1.6,1.5]]});
  F0(k,...FE(112,-116.2,-128.2),{y0:9.2,y1:13.4});roof(k,78.1,-128.2,112,-116.2,LV.tallRoof,dark);
  // stair and toilet tower east of it with the swept white canopy
  F0(k,...FS(-115.2,112,122.4),{y0:9,y1:12.2,wins:[[2.2,10,.7,1],[6.6,10,.7,1]],pipes:[5]});F0(k,...FE(122.4,-115.2,-126.6),{y0:9,y1:12.2,wins:[[2,9.9,.9,1],[5,9.9,.9,1],[8,9.9,.9,1]],pipes:[4,7]});F0(k,...FN(-126.6,122.4,112),{y0:9,y1:12.2});roof(k,112,-126.6,122.4,-115.2,11.3,dark);
  for(let i=0;i<8;i++){const a=i/8*Math.PI/2,b=(i+1)/8*Math.PI/2,Y=t=>9.6+3.2*Math.sin(t),X=t=>112+7-7*Math.cos(t);k.quad('paint#f4f3ee',[X(a),Y(a),-113.4],[X(b),Y(b),-113.4],[X(b),Y(b),-116.3],[X(a),Y(a),-116.3]);k.quad('paint#cfcdc6',[X(a),Y(a)-.06,-116.3],[X(b),Y(b)-.06,-116.3],[X(b),Y(b)-.06,-113.4],[X(a),Y(a)-.06,-113.4])}
  // ---- north range, east part, and the three east fingers
  F1(k,...FN(-127.7,219.5,112),{seed:21,ac:.35});F1(k,...FE(219.5,-115.6,-127.7),{solid0:2.4,solid1:2.4,seed:2});F1(k,...FS(-115.6,203.7,219.5),{seed:3});
  F1(k,...FE(203.7,-87,-115.6),{seed:4});F1(k,...FN(-87,219.3,203.7),{seed:6});F1(k,...FE(219.3,-75,-87),{solid0:2.4,solid1:2.4,seed:7});F1(k,...FS(-75,203.7,219.3),{seed:8});
  F1(k,...FE(203.7,-44.4,-75),{seed:10});F1(k,...FN(-44.4,217.9,203.7),{seed:11});F1(k,...FE(217.9,-32.3,-44.4),{solid0:2.4,solid1:2.4,seed:12});F1(k,...FS(-32.3,203.7,217.9),{seed:13});
  F0(k,...FE(203.7,-27.3,-32.3),{red:true});F1(k,...FN(-27.3,209.2,203.7),{seed:14});F0(k,...FE(209.2,-20.6,-27.3),{red:true});F1(k,...FN(-20.6,218.6,209.2),{seed:15});
  F1(k,...FE(218.6,10,-20.6),{seed:16});F1(k,...FS(10,203,218.6),{seed:17});F1(k,...FE(203,31.5,10),{seed:18});F1(k,...FS(31.5,183.1,203),{seed:19});F1(k,...FW(183.1,9.8,31.5),{seed:20});
  F1(k,...FS(9.8,129.7,183.1),{seed:22,ac:.3});F0(k,...FS(9.8,124.4,129.7),{red:true});
  // ---- south-west part
  F1(k,...FS(7.4,31.8,113.4),{seed:23,ac:.3,pipes:3});F1(k,...FE(113.4,7.4,-32.8),{solid0:4.6,seed:24,pier:1.7,win:1.75,ac:.1});
  // ---- the two south courts
  F1(k,...FE(44.6,-5.4,-28.3),{seed:25,pier:1.5,win:1.6});
  F2(k,...FN(-5.4,64.4,44.6),{pierM:C.white,proj:.1,pitch:3.3});F2(k,...FW(64.4,-32.8,-5.4),{pierM:C.white,proj:.1,pitch:3.4});F2(k,...FE(77.8,-5.4,-32.8),{pierM:C.white,proj:.1,pitch:3.4});
  F2(k,...FN(-5.4,98.7,77.8),{pierM:C.white,proj:.1,pitch:3.5});F2(k,...FW(98.7,-32.8,-5.4),{pierM:C.white,proj:.1,pitch:3.4});
  // ---- the spine
  F3(k,...FN(-45.1,125.2,46.6),{pitch:2.87,ac:.25,gaps:[[70.6,73.4]]});
  F3(k,...FN(-45.1,46.6,36.4),{pitch:2.6,from:2});
  F3(k,...FS(-32.8,49.2,64.4),{pitch:2.87});F3(k,...FS(-32.8,64.4,77.8),{pitch:2.7,from:2});F3(k,...FS(-32.8,77.8,98.7),{pitch:2.87});F3(k,...FS(-32.8,98.7,113.4),{pitch:2.9,from:2});F3(k,...FS(-32.8,119.4,125.2),{pitch:2.9});
  F0(k,...FE(125.2,-32.8,-45.1),{y0:8,y1:13.4,pipes:[4.2,9.6]});F0(k,...FW(125.2,-52.1,-45.1),{});
  roof(k,36.4,-45.1,125.2,-32.8,LV.tallRoof,brown);band(k,62.5,-44.9,66,-33,12.5);
  // blue sheet over the roof edge, north side
  k.boxAB('sheet#6fd0d8',55,13.0,-45.0,84,13.08,-43.1);for(let x=56;x<84;x+=4)k.boxAB('paint#8d9294',x,12.5,-43.2,x+.06,13,-43.14,{skip:'tb'});
  // white stair block, south-west corner of the spine
  F3(k,...FS(-32.8,36.4,44.6),{pitch:2.73,from:2});F0(k,...FE(49.2,-28.2,-32.8),{y1:12.6,wins:[[2.4,2.0,1.7,1.4],[2.4,5.6,1.7,1.4],[2.4,9.4,1.7,1.4]]});F0(k,...FS(-28.2,44.6,49.2),{y1:12.6});F0(k,...FW(44.6,-32.8,-28.2),{y0:8,y1:12.6});roof(k,44.6,-32.8,49.2,-28.2,11.8,pale);
  // tall stair tower between the south courts and the red court, flat cap with a red edge
  F0(k,...FE(119.4,-26,-32.8),{y1:14.2,wins:[[4.6,2.2,1.5,1.7],[4.6,6.2,1.5,1.7],[4.6,10.2,1.5,1.7]]});F0(k,...FS(-26,113.4,119.4),{y1:14.2});F0(k,...FW(113.4,-32.8,-26),{y0:8,y1:14.2});F0(k,...FN(-32.8,119.4,113.4),{y0:12,y1:14.2});
  k.boxAB('paint#5a4a40',112.8,14.2,-33.6,120.2,14.28,-25.4,{skip:'t'});k.boxAB('paint#b23b30',112.8,14.28,-33.6,120.2,14.62,-25.4,{top:dark});
  // bridge galleries from the tower to the east ranges
  for(const y2 of[0,4.35]){if(y2){k.boxAB(C.white,119.4,y2-.33,-32.8,124.4,y2,-30.2);k.boxAB(C.white,119.4,y2,-30.35,124.4,y2+.95,-30.2,{skip:'b'})}}k.boxAB(C.white,119.4,8,-32.8,124.4,8.3,-30,{});k.boxAB(C.white,121.8,0,-30.4,122.1,8,-30.15,{skip:'tb'});
  // ---- range between the big court and the paved courts, light wells and roof cabin
  FA(k,...FW(109.9,-116.1,-52.1),{pitch:3.37,gaps:[[46.1,48.9]]});F2(k,...FS(-52.1,109.9,125.2),{pierM:C.white,proj:.1,pitch:3.8});
  const wells=[[122.6,-112,127.6,-101],[123.4,-97.5,127.4,-89.5],[123.2,-85.5,127.2,-78],[117.4,-60.5,121,-56.6]];
  roof(k,109.9,-116.2,129.9,-52.1,LV.roof,dark,wells);wells.forEach(([a,b,c,d],i)=>{for(const[p,q]of[FS(b,a,c),FN(d,c,a),FE(a,d,b),FW(c,b,d)])k.onWall(p,q,0,(k,L)=>{fq(k,i===0&&p[0]===c&&q[0]===a?C.redPaint:C.white,0,3.8,L,9.0,0);fq(k,C.glass,.5,5.5,L-.5,7.2,.02);k.boxAB(C.white,0,8.3,-.2,L,9.0,.05,{skip:'lr'})});k.flat('concrete#9a9286',[[a,b],[c,b],[c,d],[a,d]],3.8)});
  k.boxAB(C.white,112.6,8.3,-91.5,117.6,11,-86,{skip:'b'});k.boxAB('paint#a8483c',112.1,11,-92,118.1,11.22,-85.5,{top:'roofdeck#8f7f7a'});for(const z of[-90.6,-88.4])k.boxAB(C.glass,112.57,9.3,z,112.6,10.3,z+1.2,{skip:'r'});
  passage(k,112.1,-70,127.7,-67.2,'x');
  // ---- court ranges
  const V={pierM:C.red,pitch:4.25};
  F2(k,...FS(-115.8,129.9,199),V);F2(k,...FN(-87.2,199,129.9),V);F2(k,...FE(129.9,-87.2,-115.8),{pierM:C.white,proj:.1});F2(k,...FW(199,-115.8,-87.2),V);
  F2(k,...FS(-75.2,129.9,199),V);F2(k,...FN(-44.6,199,129.9),{...V,gaps:[[62.9,65.7]]});F2(k,...FE(129.9,-44.6,-75.2),{...V,gaps:[[22.6,25.4]]});F2(k,...FW(199,-75.2,-44.6),V);
  F2(k,...FS(-32.5,129.9,199),{...V,gaps:[[3.4,6.2]]});F2(k,...FN(-2.9,199,129.9),V);F2(k,...FE(129.9,-2.9,-32.5),{pierM:C.white,proj:.1,gaps:[[13,15.8]]});F2(k,...FW(199,-32.5,-2.9),V);
  F2(k,...FW(124.4,-30,9.8),{pierM:C.white,proj:.1,depth:1.4,gaps:[[11.3,14.1]]});
  passage(k,133.3,-42.4,136.1,-34.7,'z');passage(k,125.8,-18.7,127.7,-15.9,'x');
  // ---- roofs
  roof(k,31.8,-128.9,46.6,-51.1,LV.roof,dark);roof(k,35.8,-51.1,46.6,-45.1,LV.roof-.4,dark);roof(k,31.8,-33.2,44.6,-5.4,LV.roof,dark);roof(k,31.8,-5.4,113.4,7.4,LV.roof,dark);roof(k,64.4,-32.8,77.8,-5.4,LV.roof,dark);roof(k,98.7,-32.8,113.4,-5.4,LV.roof,dark);
  roof(k,112,-127.7,219.5,-115.8,LV.roof,dark);roof(k,199,-115.8,203.7,-32.5,LV.roof,brown);roof(k,129.9,-87.2,199,-75.2,LV.roof,brown);roof(k,203.7,-87,219.3,-75,LV.roof,dark);roof(k,125.2,-52.1,129.9,-32.5,LV.roof,pale);roof(k,129.9,-44.6,199,-32.5,LV.roof,brown);roof(k,203.7,-44.4,217.9,-32.3,LV.roof,dark);
  roof(k,124.4,-32.5,129.9,9.8,LV.roof,dark);roof(k,129.9,-2.9,199,9.8,LV.roof,dark);roof(k,199,-32.5,203.7,9.8,LV.roof,dark);roof(k,203.7,-27.3,209.2,-20.6,LV.roof,dark);roof(k,203,-20.6,218.6,10,LV.roof,dark);roof(k,183.1,9.8,203,31.5,LV.roof,dark);
  // white cross strips over the expansion joints
  for(const b of[[32,-98.4,46.4,-97.6],[32,-6.2,44.4,-3.4],[64.6,4.2,67.6,7.2],[64.4,-6.3,77.6,-3.6],[98.8,-6,101.6,7.2],[170,-44.4,175,-32.7],[176,-87,177,-75.4],[126.5,-32.3,129.7,-28.4],[199.2,-60,203.5,-57],[150,-2.7,151,9.6]])band(k,...b,8.3);
  // link between the entrance block and the north wing: painted red, set back
  k.onWall([35.8,-51.1],[35.8,-45.1],0,(k,L)=>{fq(k,C.redPaint,0,4,L,8.1,0);k.boxAB(C.redPaint,0,8.1,-.2,L,8.75,.06,{skip:'lr'});for(const x of[.4,2.25,4.1]){fq(k,C.glass,x,5.3,x+1.45,7.45,.02);k.lod('mid',()=>{for(const y of[5.3,6.4,7.0,7.4])fq(k,C.frame,x,y,x+1.45,y+.06,.04);for(let j=0;j<3;j++)fq(k,C.frame,x+j*.7,5.3,x+j*.7+.05,7.45,.04)})}
    k.boxAB(C.redPaint,0,3.7,-.1,L,4,.12,{skip:'lr'});k.boxAB(C.redPaint,0,0,-.15,L,.8,.05,{skip:'lr'});k.poly('jaali#a5483c',[[0,.8,0],[L,.8,0],[L,3.7,0],[0,3.7,0]],[[0,0],[L,0],[L,2.9],[0,2.9]],[0,0,1]);fq(k,'paint#2a1e1c',0,.8,L,3.7,-.6);k.collide(0,-.4,L,0,0,9)});
  // ---- roof clutter
  const tank=(x,z,y=8.3)=>k.prop('mb_tank',x,y,z,R()*6),rac=(x,z,y=8.3,r=0)=>k.prop('mb_roofac',x,y,z,r);
  for(const[x,z]of[[38,-92],[41,-92],[137,-39],[139.2,-38.2],[142,-40],[160,3],[172,5],[104,-14],[208,-81],[52,1],[86,3],[190,-121],[148,-122]])tank(x,z);tank(118,-120.5,11.3);tank(115.5,-121.5,11.3);
  for(let i=0;i<4;i++)rac(36.5+i*1.5,-95.2,8.45);for(let i=0;i<3;i++)rac(104+i*1.4,-24,8.3);for(let i=0;i<3;i++)rac(106+i*1.4,-9,8.3);for(let i=0;i<9;i++)rac(88+i*3.4+R()*1.5,-43.9,12.5,Math.PI);
  k.prop('mb_dish',181,8.3,-41);k.prop('mb_dish',90,12.5,-36);
  k.boxAB('plaster#ece8dc',44,12.5,-41.5,45.4,14.3,-40.4,{skip:'b'});k.boxAB('plaster#ece8dc',40,12.5,-38.6,41,13.9,-37.6,{skip:'b'});
  // ---- blue sheet canopies
  const blue='sheet:roofBlue',post='paint#7d868a';
  const shed=(x0,z0,x1,z1,yl,yh,dir)=>{// sloping sheet: high along one edge
    const q=dir==='x'?[[x0,yh,z1],[x1,yl,z1],[x1,yl,z0],[x0,yh,z0]]:[[x0,yl,z1],[x1,yl,z1],[x1,yh,z0],[x0,yh,z0]];k.quad(blue,...q);k.quad('sheet#8fb9c9',...[...q].reverse().map(p=>[p[0],p[1]-.05,p[2]]));};
  shed(46.75,-89,52.4,-55,3.3,3.95,'x');for(let z=-88;z<=-56;z+=5.33){k.bar(post,[52.1,0,z],[52.1,3.3,z],.05);k.bar(post,[46.8,3.75,z],[52.3,3.2,z],.035);k.collide(52,z-.08,52.2,z+.08,0,3)}
  // stage canopy in the red court
  shed(131.8,-73.4,140.2,-51.6,4.4,5.2,'x');for(const z of[-73,-66,-59,-52]){k.bar(post,[139.8,0,z],[139.8,4.4,z],.07);k.bar(post,[132.2,0,z],[132.2,5.1,z],.07);k.beam(post,[132,5.05,z],[140.1,4.3,z],.08,.16);k.collide(139.7,z-.1,139.9,z+.1,0,4)}
  k.boxAB('concrete#b5ab9b',132,0,-73,139.5,.45,-52,{skip:'b'});k.floor(135.75,-62.5,7.5,21,.45);k.boxAB(C.white,139.5,0,-73.4,139.75,1.3,-69,{skip:'b',solid:true});
  // ---- court floors
  const pv='paver#b2503f',flat=(m,x0,z0,x1,z1,y=.09)=>k.flat(m,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y);
  flat('concrete#b3a897',140.2,-73.6,152,-49.5);flat('court#a9403a',152,-73.6,186,-49.5,.1);for(let i=0;i<8;i++)flat('paint#d9b04a',152.3,-72.6+i*3.2,185.7,-72.48+i*3.2,.115);
  // diamond paving with joints and a round tree bed in the southern red court
  flat(pv,136,-27,188,-8.5,.1);k.lod('mid',()=>{for(let i=0;i<=11;i++)flat('paver#d8ae5e',136+i*4.727-.06,-27,136+i*4.727+.06,-8.5,.112);for(let i=0;i<=4;i++)flat('paver#d8ae5e',136,-27+i*4.625-.06,188,-27+i*4.625+.06,.113)});
  k.lod('fine',()=>{for(let i=0;i<11;i++)for(let j=0;j<4;j++){const x=136+(i+.5)*4.727,z=-27+(j+.5)*4.625,s=.75;k.flat('paver#d8ae5e',[[x-s,z],[x,z-s],[x+s,z],[x,z+s]],.114)}});
  k.cyl('concrete#c7bda9',162,0,-17.7,2.2,.42,{seg:18,top:1});k.cyl('grass#dfe6ba',162,.42,-17.7,1.95,.03,{seg:18});k.collide(160.4,-19.3,163.6,-16.1,0,.42);
  for(const[x,z]of[[142,-25.8],[152,-25.8],[172,-25.8],[182,-25.8],[142,-9.8],[152,-9.8],[172,-9.8],[182,-9.8]])k.prop('stonebench',x,.1,z,z<-15?0:Math.PI);
  // concrete steps and path through the big court
  const path='paver#b7a999';flat(path,51,-48,56,-45.6);flat(path,51.6,-112.6,54.4,-48);flat(path,54.4,-112.6,110,-110.2,.092);flat(path,54.4,-81.4,109.4,-79,.092);flat(path,106,-79,108.6,-66.6,.092);flat(path,108.6,-69.8,109.8,-67.2,.092);
  k.boxAB('concrete#a99f90',51.4,0,-46.0,54.8,.15,-45.1,{skip:'b'});k.boxAB('concrete#a99f90',51.4,.15,-45.65,54.8,.3,-45.1,{skip:'b'});
  // small blue and white shelters in the big court (video)
  for(const[x,z,m]of[[84,-73,'sheet#8fd6e0'],[91,-66,'sheet#e6e6e2']]){for(const[a,b]of[[-1.7,-1.4],[1.7,-1.4],[-1.7,1.4],[1.7,1.4]])k.bar(post,[x+a,0,z+b],[x+a,2.5,z+b],.04);k.quad(m,[x-2.1,2.4,z+1.8],[x+2.1,2.4,z+1.8],[x+2.1,2.95,z],[x-2.1,2.95,z]);k.quad(m,[x+2.1,2.4,z-1.8],[x-2.1,2.4,z-1.8],[x-2.1,2.95,z],[x+2.1,2.95,z]);k.quad(m,[x-2.1,2.9,z],[x+2.1,2.9,z],[x+2.1,2.35,z+1.8],[x-2.1,2.35,z+1.8]);k.quad(m,[x+2.1,2.9,z],[x-2.1,2.9,z],[x-2.1,2.35,z-1.8],[x+2.1,2.35,z-1.8]);k.prop('stonebench',x,0,z)}
  k.done();return k}
