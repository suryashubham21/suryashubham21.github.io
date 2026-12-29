// Department of Architecture and Planning: verandah on stilts, design studio with drafting tables, jury wall and models, construction yard.
// Local frame: origin at the block's south-west corner, x east, z south (towards the big court).
import {Kit} from '../core/kit.js';
import {rng} from '../core/util.js';
import {C,fq} from './mb_util.js';
import {canvas,sheetAtlas,noticeAtlas,pinup,DEV,SANS} from './mb_draw.js';
const F=.45,CL=4.0,PW='plaster#f0e9da',IN='plaster#f3eddf',SW=-2.6,NW=-12,A0=6.8,A1=27.1,LEN=33.9;
const px=(k,m,x,z0,z1,y0,y1,s)=>k.poly(m,s>0?[[x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1]]:[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]],s>0?[[-z1,y0],[-z0,y0],[-z0,y1],[-z1,y1]]:[[z0,y0],[z1,y0],[z1,y1],[z0,y1]],[s,0,0]);
function models(W){const D=W.props.define,bw='wood#d9b98a',fo='paint#f3f1ea',cork='wood#b98a55';
  D('mb_modelA',k=>{k.boxAB(cork,-.42,0,-.3,.42,.03,.3);for(const[x0,z0,x1,z1,h]of[[-.3,-.2,-.06,.2,.12],[-.06,-.2,.3,-.04,.2],[.12,-.04,.3,.2,.07]])k.boxAB(bw,x0,.03,z0,x1,.03+h,z1,{skip:'b'});for(let i=0;i<9;i++)k.boxAB(bw,-.05+i*.018,.03,.0,-.045+i*.018,.13,.004);k.boxAB(bw,-.1,.13,-.02,.13,.137,.18);for(let i=0;i<7;i++)k.cyl('leaf#7c9a5a',-.38+i*.12,.03,.26,.025,.07,{seg:5,r2:.008})},{far:45});
  D('mb_modelB',k=>{k.boxAB(fo,-.38,0,-.38,.38,.025,.38);for(let i=0;i<7;i++)k.boxAB(fo,-.12-.01*i,.025+i*.075,-.12+.012*i,.12+.012*i,.09+i*.075,.12+.01*i,{skip:'b'});k.boxAB(fo,-.33,.025,.18,-.02,.07,.33,{skip:'b'});k.boxAB(fo,.18,.025,-.33,.33,.1,.1,{skip:'b'})},{far:45});
  D('mb_modelC',k=>{k.boxAB(cork,-.45,0,-.32,.45,.03,.32);const n=9;for(let i=0;i<n;i++){const x=-.36+i*.09;for(let j=0;j<8;j++){const a=j/8*Math.PI,b=(j+1)/8*Math.PI;k.beam(bw,[x,.03+Math.sin(a)*.2,-Math.cos(a)*.22],[x,.03+Math.sin(b)*.2,-Math.cos(b)*.22],.008,.012)}}for(const a of[.5,1.05,1.57,2.1,2.64])k.beam(bw,[-.36,.03+Math.sin(a)*.2,-Math.cos(a)*.22],[.36,.03+Math.sin(a)*.2,-Math.cos(a)*.22],.006,.006)},{far:45});
  D('mb_modelD',k=>{for(let i=0;i<7;i++)k.boxAB(cork,-.5+i*.035,i*.022,-.36+i*.03,.5-i*.05,(i+1)*.022,.36-i*.028,{skip:'b'});for(const[x,z]of[[-.1,-.06],[.03,.02],[-.02,-.14],[.12,-.08]])k.boxAB(fo,x,.154,z,x+.1,.2+Math.abs(x)*.3,z+.08,{skip:'b'})},{far:45});
  D('mb_modeltable',k=>{k.boxAB('wood#c9a06a',-1.2,.76,-.6,1.2,.8,.6);for(const x of[-1.1,1.1])for(const z of[-.5,.5])k.boxAB('paint#5b5f63',x-.025,0,z-.025,x+.025,.76,z+.025,{skip:'tb'});k.boxAB('wood#a67c4a',-1.1,.2,-.5,1.1,.23,.5)},{far:70,solid:[2.4,1.2,.8]})}
export function studio(W,y,A){models(W);const k=new Kit(W,'mb:studio',{at:[78.1,-116.2],rot:0,y});const TZ='terrazzo#bfb3a0',P=3.39;
  // floor of verandah and rooms, stilts as colliders, steps
  k.quad(TZ,[0,F,0],[LEN,F,0],[LEN,F,SW],[0,F,SW]);k.boxAB('concrete#a99f90',0,0,-.3,LEN,F,0,{skip:'ktb'});k.floor(LEN/2,(SW)/2,LEN,-SW,F);for(let i=0;i<=10;i++){const c=Math.min(LEN-.08,Math.max(.08,i*P));k.collide(c-.12,-.34,c+.12,.14,0,4)}
  k.boxAB('concrete#a99f90',.4,0,0,LEN-.4,.3,.35,{skip:'kb'});k.boxAB('concrete#a99f90',.4,0,.35,LEN-.4,.15,.7,{skip:'kb'});k.floor(LEN/2,.17,LEN,.35,.3);k.floor(LEN/2,.52,LEN,.35,.15);
  k.quad(TZ,[A0,F,SW],[A1,F,SW],[A1,F,NW],[A0,F,NW]);k.floor((A0+A1)/2,(SW+NW)/2,A1-A0,SW-NW+.4,F);k.quad(IN,[A0,CL,NW],[A1,CL,NW],[A1,CL,SW],[A0,CL,SW]);
  // south wall of the studio: two doors, wide windows
  const fr={frame:'wood#6b4a30',open:true,mull:3,trans:[.3],fw:.07},W1=(x,w)=>({x,y:.95,w,h:1.75,win:{...fr}}),dr=x=>({x,y:0,w:1.5,h:2.35,void:true});
  k.wall(PW,[A0,SW],[A1,SW],F,CL,[W1(.6,2.4),dr(3.5),W1(5.6,2.6),W1(8.8,2.6),W1(12,2.6),dr(15.2),W1(17.3,2.4)],{inner:IN,t:.24});
  for(const x of[A0+3.5,A0+15.2])for(const[s,o]of[[1,.03],[-1,1.47]])k.in(x+o,F,SW-.2,s>0?Math.PI*.52:-Math.PI*.52,()=>{k.lod('mid',()=>{k.boxAB('wood#6b4a30',s>0?0:-.72,0,-.02,s>0?.72:0,2.3,.02)})});
  // side rooms, closed
  for(const[a,b,t]of[[0,A0,0],[A1,LEN,1]])k.wall(PW,[a,SW],[b,SW],F,CL,[{x:.7,y:1,w:2.2,h:1.6,win:{frame:'wood#6b4a30',mull:3,trans:[.3]}},{x:3.7,y:0,w:1.05,h:2.2,door:{m:'wood#7a4a2a',frame:'wood#5a3a26'}},{x:5.2,y:1,w:1.1,h:1.6,win:{frame:'wood#6b4a30',mull:2,trans:[.3]}}],{});
  // north wall, high windows, and fins carried down to the ground
  const nw=[];for(let i=0;i<6;i++)nw.push({x:.45+i*3.39,y:1.5,w:2.5,h:2.05,win:{...fr,mull:4,trans:[.28]}});k.wall(PW,[A1,NW],[A0,NW],0,CL,nw,{inner:IN,t:.24});
  for(const[a,b]of[[0,A0],[A1,LEN]])k.wall(PW,[b,NW],[a,NW],0,CL,[{x:.7,y:1.5,w:2.2,h:1.9,win:{mull:3}},{x:3.9,y:1.5,w:2.2,h:1.9,win:{mull:3}}],{});for(let i=0;i<=10;i++){const c=Math.min(LEN-.08,Math.max(.08,i*P));k.boxAB('plaster#8f4438',c-.08,0,NW-.12,c+.08,4,NW,{skip:'ktb'})}
  k.wall(PW,[0,NW],[0,SW],0,CL,[],{});k.collide(A0-.2,NW,A0,SW,0,CL);k.collide(A1,NW,A1+.2,SW,0,CL);px(k,IN,A0,NW,SW,F,CL,1);px(k,IN,A1,NW,SW,F,CL,-1);px(k,PW,LEN-.01,SW,0,F,CL,-1);k.collide(LEN-.1,SW,LEN+.1,0,0,CL);
  // name boards
  k.boxAB('paint#1f3a78',10.35,3.18,.2,23.55,3.98,.27);for(const x of[10.6,17,23.3])k.boxAB('paint#5b5f63',x-.02,3.98,.2,x+.02,4.15,.24);
  k.sign(['वास्तुकला एवं नियोजन विभाग','DEPARTMENT OF ARCHITECTURE AND PLANNING'],16.95,3.58,.28,12.9,.74,{fg:'#fff',size:.76,far:330});
  k.sign(['MODEL ROOM'],4.22,2.98,SW+.02,1.3,.22,{bg:'#27458f',fg:'#fff',far:60});k.sign(['HEAD OF DEPARTMENT'],A1+4.22,2.98,SW+.02,1.8,.22,{bg:'#27458f',fg:'#fff',far:60});k.sign(['DESIGN STUDIO','डिज़ाइन स्टूडियो'],A0+4.25,3.14,SW+.02,1.7,.5,{bg:'#f4efe2',fg:'#9e2f27',far:70});k.sign(['DESIGN STUDIO','डिज़ाइन स्टूडियो'],A0+15.95,3.14,SW+.02,1.7,.5,{bg:'#f4efe2',fg:'#9e2f27',far:70});
  // ---- inside
  const at=sheetAtlas(11),N=noticeAtlas(),S=[],V=[],r=rng(8);A['studio.tables']=[];
  k.lod('inside',()=>{
    // drafting tables face the blackboard on the west wall
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=12.2+i*2.7,z=-4.7-j*2.6;k.prop('draftingtable',x,F,z,Math.PI/2);k.prop('stool',x+.85,F,z+(r()-.5)*.3,r()*6);
      S.push({x:x+.02,y:F+.948,z,w:.92,h:.62,cell:r()*16|0,ry:Math.PI/2,rx:-1.232});
      const yy=q=>F+.94-q*.353;k.boxAB('wood#d8a13a',x+.12,yy(.12)+.012,z-.42,x+.15,yy(.12)+.02,z+.42);if(r()<.6)k.boxAB(['paint#2d6da8','paint#c3202a','paint#e0b52e'][r()*3|0],x-.3,yy(-.3)+.012,z+.5,x-.14,yy(-.3)+.03,z+.56);if(r()<.5)k.cyl('paint#e9e6dc',x-.2,yy(-.2),z-.56,.035,.09,{seg:8});if(r()<.35){k.bar('paint#2b2d2f',[x-.36,F+1.02,z+.6],[x-.3,F+1.45,z+.45],.012,4);k.cyl('paint#b3262a',x-.24,F+1.38,z+.36,.075,.1,{seg:8,r2:.03})}
      A['studio.tables'].push({pos:k.world(x+.78,F,z),face:-Math.PI/2})}
    k.in(A0+.02,F,-7.2,Math.PI/2,()=>{k.boxAB('wood#5a3c22',-3.1,.85,0,3.1,2.35,.05);k.boxAB('paint#23392f',-3,.93,.05,3,2.27,.06);k.boxAB('wood#5a3c22',-3,.8,.05,3,.86,.16)});
    k.in(A0+.09,F+1.6,-7.2,Math.PI/2,()=>k.canvas(canvas(1100,256,(g,w,h)=>{g.strokeStyle='rgba(240,242,232,.85)';g.fillStyle=g.strokeStyle;g.lineWidth=2.5;g.font=`600 30px ${SANS}`;g.fillText('DESIGN STUDIO  ·  Semester IV',24,40);g.font=`400 21px ${SANS}`;['A school for 240 children','Site: slope 1 in 12, hill to the north','Submission: plans, 2 sections, model 1:100','JURY  Friday 9.30'].forEach((t,i)=>g.fillText('- '+t,30,82+i*32));const L=(...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};L(560,220,700,190,830,150,1060,120);g.strokeRect(700,130,60,60);g.strokeRect(760,100,80,60);L(690,130,730,100,770,130);for(let i=0;i<5;i++)L(900+i*36,40,860+i*36,100);g.beginPath();g.arc(1040,46,22,0,7);g.stroke();L(990,230,990,180);L(980,192,990,178,1000,192);g.fillText('N',983,172)}),0,0,0,5.8,1.3,{far:60}));
    k.boxAB('wood#7a4a2a',8.1,F,-4.6,8.7,F+.78,-3.2,{solid:true});k.prop('chair',7.6,F,-3.9,Math.PI/2);k.boxAB('paint#e9e4d6',8.2,F+.78,-4.3,8.5,F+.86,-3.9);
    // jury wall: cork boards with pinned sheets
    k.boxAB('wood#b98a55',A1-.05,F+.55,-11.6,A1,F+2.95,-3.0,{skip:'r'});for(let i=0;i<8;i++)for(let j=0;j<3;j++)if(r()<.93)S.push({x:A1-.06-r()*.006,y:F+.95+j*.76,z:-11.1+i*1.08,w:.98,h:.68,cell:r()*16|0,ry:-Math.PI/2,rz:(r()-.5)*.03});
    // pinned sheets between the north windows and on the piers
    for(let i=0;i<5;i++)S.push({x:A1-3.4-i*3.39,y:F+1.75,z:NW+.26,w:.56,h:.8,cell:r()*16|0,ry:0});
    // model tables
    k.prop('mb_modeltable',24.3,F,-5.2,Math.PI/2);k.prop('mb_modeltable',24.3,F,-9.0,Math.PI/2);[['A',24.3,-4.5],['B',24.3,-5.9],['C',24.3,-8.4],['D',24.3,-9.7]].forEach(([m,x,z])=>k.prop('mb_model'+m,x,F+.8,z,Math.PI/2+(r()-.5)*.4));for(const[x,z]of[[25.4,-5],[23.2,-9.2],[25.4,-8.7]])k.prop('stool',x,F,z);
    k.prop('mb_modelB',7.35,F+2.1,-10.6,.4);k.boxAB('wood#7a5230',A0,F+2.05,-11.7,A0+.42,F+2.1,-9.6,{skip:'l'});k.prop('mb_modelA',7.05,F+2.1,-11.2,Math.PI/2);k.prop('cupboard',10.4,F,NW+.45,0);k.prop('cupboard',13.2,F,NW+.45,0);k.prop('dustbin',9.4,F,-3.1);
    for(let i=0;i<4;i++)for(const z of[-5.2,-9.4]){const x=10.4+i*4.4;k.prop('fan',x,CL-.45,z);k.boxAB('lamp#fff6e0',x+1.6,CL-.14,z-.05,x+2.9,CL-.08,z+.05,{skip:'t'})}
    k.prop('bench',14.2,F,SW+.45);k.prop('bench',21,F,SW+.45);
    // verandah notice boards
    for(const x of[A0+12.9])k.boxAB('wood#5a3c22',x-.05,0,0,x,.01,.01);
    k.in(1.9,F+1,SW+.02,0,()=>{});});
  // verandah pin-ups on the closed side rooms
  for(const c of[3.35,A1+3.35])V.push({x:c,y:F+1.65,z:SW+.03,w:.42,h:.56,cell:r()*8|0,ry:0});for(let i=0;i<4;i++)V.push({x:A0+8.5+i*0+ (i>1?3.2:0),y:F+1.35+(i%2)*.65,z:SW+.03,w:.42,h:.56,cell:(i*3)%8,ry:0});
  pinup(k,at.c,at.cells,S,70);pinup(k,N.c,N.cells,V,60);
  // ---- construction yard in the court: sample walls, an arch, a jali and bamboo
  const br='brick#c0694a',Y0=0,cx=20,cz=25;k.flat('concrete#b7ab99',[[cx-1,cz-1.2],[cx+10,cz-1.2],[cx+10,cz+5],[cx-1,cz+5]],.1);
  k.boxAB(br,cx,Y0,cz,cx+2.4,1.35,cz+.23,{solid:true});k.boxAB(br,cx,Y0,cz+.23,cx+.23,1.0,cz+1.6,{solid:true});
  k.wall(br,[cx+3.6,cz+.4],[cx+6.2,cz+.4],0,2.1,[{x:.6,y:0,w:1.4,h:1.65,arch:.5,void:true}],{inner:br,t:.35,capTop:true});for(const x of[cx+3.6,cx+6.2])px(k,br,x,cz+.05,cz+.4,0,2.1,x>cx+4?1:-1);
  k.poly('jaali#c0694a',[[cx+7.2,0,cz+.3],[cx+9.2,0,cz+.3],[cx+9.2,1.5,cz+.3],[cx+7.2,1.5,cz+.3]],[[0,0],[2,0],[2,1.5],[0,1.5]],[0,0,1]);k.boxAB(br,cx+7,0,cz+.1,cx+7.2,1.6,cz+.4,{solid:true});k.boxAB(br,cx+9.2,0,cz+.1,cx+9.4,1.6,cz+.4,{solid:true});k.collide(cx+7,cz+.1,cx+9.4,cz+.4,0,1.6);
  k.lod('mid',()=>{for(let i=0;i<14;i++)k.bar('wood#c9b26a',[cx+1.6+i*.09,.12+(i%3)*.08,cz+2.6],[cx+1.7+i*.09,.14+(i%3)*.08,cz+4.6],.035,6);for(let i=0;i<5;i++)k.boxAB(br,cx+6+i%2*.02,.1+i*.16,cz+2.6,cx+7.4,.24+i*.16,cz+3.5,{skip:'b'})});k.sign(['CONSTRUCTION YARD'],cx+4.9,1.86,cz+.42,1.5,.24,{bg:'#27458f',fg:'#fff',far:70});
  k.done();return k}
