// Hostel 8 (Ramanujan Bhawan, blocks A and B) and Hostel 10 (Dr A.P.J. Abdul Kalam Bhawan, blocks A to D).
// The three complexes share one design: two pinwheel blocks of four storeys, each with a three storey head block, and a low mess wing set at 45 degrees.
import {Kit,rect,mass,setting,parts,porch,walk,spiralGate,shed,W8,fl,rng} from './ho_kit.js';
import {lobby,mess,HALL} from './ho_new_in.js';
const D=Math.PI/180;
// wall centres and turn of every block, fitted to the mapped outlines
const SITES=[
  {id:'r5380291',no:8,base:529.64,P:{o:[723.51,624.15],r:-.96*D,b:'B'},Q:{o:[780.33,692.99],r:-1.51*D,b:'A'},M:{o:[792.09,629.04],r:44.37*D},name:'RAMANUJAN BHAWAN',sw:3.75},
  {id:'r5380289',no:10,base:533.28,P:{o:[526.76,795.56],r:182.86*D,b:'C'},Q:{o:[465.01,728.4],r:180.11*D,b:'D'},M:{o:[457.44,800.96],r:224.31*D},name:'DR. A. P. J. ABDUL KALAM BHAWAN',sw:4.4},
  {id:'r5380288',no:10,base:529.65,P:{o:[691.67,839.12],r:182.2*D,b:'B'},Q:{o:[631.74,773.39],r:180.71*D,b:'A'},M:{o:[620.98,845.43],r:226.03*D},name:'DR. A. P. J. ABDUL KALAM BHAWAN',sw:4.4}];
const S8=setting({bay:'ho_bay8',arch:'ho_arch8',archs:'ho_archs8',stoneBand:true,panel:2.85}),S10=setting({bay:'ho_bay10',arch:'ho_arch10',archs:'ho_archs10',och:'plaster#e29f48',white:'plaster#f0e8d8',pipe:'paint#8f5a44',door:'#6f8486'});
const H=fl(S8,4),H3=fl(S8,3);
/** Head block: parts in a row from the porch outwards. ax 'x' faces +z and grows to +x, 'z' faces -x and grows to -z. q = extra length at the end. */
function head(S,front,back,edge,q,ax,o){const X=ax==='x',I=o.inner,R=(a,b,h,g,d=0,bk=back)=>X?rect(a,bk,b,front-d,h,g):rect(-front+d,-b,-bk,-a,h,g),st=(w,par,n='win')=>({S,floors:3,inner:I,par,f:{[X?'S':'W']:w,[X?'N':'E']:n,[X?'E':'N']:'win','*':'plain'}}),l=[];let a=edge;const put=(w,s,par,d)=>{l.push(R(a,a+w,H3,st(s,par),d));a+=w};
  put(4.3,'pair',1.1);put(4.25,'shaft',.8,.55);put(3.65,'pair',1.1);l.push(R(a,a+4.1,11.5,st('stairw',.35),0,front-3.2));const cb={S,floors:3,par:.15,inner:I,f:{[X?'N':'E']:'win',[X?'W':'S']:o.open?'cabin':'plain','*':'plain'}};l.push(X?rect(a,back,a+4.1,front-3.2,12.6,cb):rect(-front+3.2,-a-4.1,-back,-a,12.6,cb));a+=4.1;put(3.5,'pair',1);if(q)put(q,'pair',1);return l}
const PAINT={...W8,
  /** Stair cabin on the roof with its door. */
  cabin(k,f,A){const S=A.S,y=fl(S,3),L=f.L;k.wall(S.white,[0,0],[L,0],f.y0,A.h+A.par,[{x:1.1,y:0,w:1,h:2.05,void:true}],{solid:true,inner:'plaster#eee7d6',t:.2});k.boxAB(S.och,.9,y+2.1,0,2.3,y+2.2,.45,{skip:'k'});return true},
  /** Mess walls: white frame, grey stone infill, wide windows. A.real = {side:[{x,w,door}]} gives true openings. */
  mess(k,f,A){const S=A.S,L=f.L,n=Math.max(1,Math.round(L/4.4)),p=L/n,real=A.real?.[f.side],y=.3,ops=real?real.map(o=>o.door?{x:o.x-o.w/2,y,w:o.w,h:2.15,void:true}:{x:o.x-o.w/2,y:y+1.05,w:o.w,h:1.55,win:{frame:'paint#e4e2d8',mull:3,trans:[.72],bars:5}}):[];
    if(real)k.wall(S.white,[0,0],[L,0],f.y0,A.h+A.par,ops.filter(q=>q.y>=f.y0).map(q=>({...q,y:q.y-f.y0})),{solid:false,reveal:.03});else k.quad(S.white,[0,f.y0,0],[L,f.y0,0],[L,A.h+A.par,0],[0,A.h+A.par,0]);
    const stone=(a,b)=>{if(b-a>.1)k.quad('rubble#ffffff',[a,-.3,.03],[b,-.3,.03],[b,y+.98,.03],[a,y+.98,.03])},door=ops.find(o=>o.void);
    if(f.y0<.5){for(let i=0;i<n;i++){const a=i*p+.22,b=(i+1)*p-.22,m=(a+b)/2;if(!real){const w=Math.min(1.8,p-1.3);k.quad('glass#2a363d',[m-w/2,y+1.05,.045],[m+w/2,y+1.05,.045],[m+w/2,y+2.6,.045],[m-w/2,y+2.6,.045]);k.lod('mid',()=>{for(let j=0;j<=3;j++)k.boxAB('paint#e4e2d8',m-w/2+w*j/3-.03,y+1.05,.045,m-w/2+w*j/3+.03,y+2.6,.09,{skip:'ktb'});for(const h of[1.05,2.15,2.57])k.boxAB('paint#e4e2d8',m-w/2,y+h,.045,m+w/2,y+h+.05,.09,{skip:'klr'})})}
      if(door&&door.x<b&&door.x+door.w>a){stone(a,door.x-.08);stone(door.x+door.w+.08,b)}else stone(a,b)}
      if(!real)for(let i=0;i<=n;i++)k.boxAB(S.white,Math.max(0,i*p-.22),-.4,0,Math.min(L,i*p+.22),A.h-.5,.1,{skip:'ktb'})}
    k.boxAB(S.och,0,A.h+A.par-.12,-.2,L,A.h+A.par+.02,.08,{skip:'b'});k.boxAB(S.white,0,A.h-.5,0,L,A.h-.32,.4,{skip:'k'});
    if(real){const T=A.h+A.par;if(door){k.collide(0,-.23,door.x,0,-.5,T);k.collide(door.x+door.w,-.23,L,0,-.5,T);k.collide(door.x,-.23,door.x+door.w,0,y+2.2,T)}else if(f.y0<2)k.collide(0,-.23,L,0,-.5,T);return true}}};
function block8P(S,o){const g=p=>({S,par:.95,...p}),pl={'*':'plain'},V={f:'vent',wall:S.och,cap:S.och,par:.7},L=[
  rect(-13.2,-22.6,-4.7,8.7,H,g({f:{W:'bal',E:'corr',S:'bal',N:'win'}})),rect(-4.7,-22.6,18.1,-13.7,H,g({f:{N:'bal',S:'corr',E:'win'}})),rect(9.7,-13.7,18.1,21.2,H,g({f:{E:'bal',W:'corr',S:'lounge'},gate:o.open?{side:'E',x:13.7,w:2}:null})),rect(-4.7,.8,9.7,8.7,H,g({f:{S:'bal',N:'corr'},walk:o.open?{side:'N',levels:[0],gap:[6.2,8.2],cheeks:{l:[1,2,3],r:[1,2,3]}}:null})),
  rect(18.1,-22.6,29.4,-13.8,H,g({f:{N:'bal',S:'corr',E:'lounge'}})),
  rect(-24.8,.8,-13.2,8.6,H,g({f:{S:'bal',N:'corr'},hole:o.open?{side:'S',x:5.8}:null,walk:o.open?{side:'N',levels:[1],doors:{1:[[4.15,.95]]},cheeks:{l:[2,3],r:[0,1,2,3]}}:null})),
  rect(-30.1,.8,-24.8,13.4,H,g({f:{S:'lounge',E:'win',...pl}})),rect(-40.4,.8,-30.1,8.6,H,g({...V,back:'S'})),rect(-28.6,-4.2,-25.2,.8,H,g({f:{N:'win',...pl}})),
  rect(-13.2,-40,-4.5,-22.6,H,g({f:{W:'bal',E:'corr'}})),rect(-17,-41.2,-13.2,-33.5,H,g({f:{W:'lounge',...pl}})),rect(-13.2,-48.6,-4.5,-40,H,g(V)),rect(-4.5,-41.2,0,-34.8,H,g({f:{E:'win',...pl}})),
  rect(-8.8,8.7,-5.2,26.8,H3,{S,par:.5,f:{E:'slots',W:'slots',...pl}}),rect(-11.2,26.8,-5.2,31.5,H3,{S,par:1,open:o.open,inner:o.inner,f:{S:'entr',W:'entrs',...pl}}),rect(-16.9,17,-8.8,26.8,4.2,{S,par:.35,f:'stone'}),
  ...head(S,31.6,24.2,-5.2,0,'x',o)];
  if(o.open)L.push(rect(10.5,-26.8,14.7,-22.6,H,g({f:{N:'win',...pl}})));else L.push(rect(-22.4,-21,-13.2,-18.2,3.2,{S,par:.3,f:'low'}),rect(-33.3,-25.1,-22.4,-16.2,3.6,{S,par:.4,f:'low'}));return L}
function block8Q(S,o){const g=p=>({S,par:.95,...p}),pl={'*':'plain'},V={f:'vent',wall:S.och,cap:S.och,par:.7};return[
  rect(-8.1,-15.6,23.2,-7.2,H,g({f:{N:'bal',S:'corr',W:'win'}})),rect(-8.1,-7.2,.4,8.5,H,g({f:{W:'bal',E:'corr'}})),rect(-8.1,8.5,23.4,16.9,H,g({f:{S:'corr',N:'corr',E:'bal'}})),rect(16,-7.2,23.2,8.5,H,g({f:{E:'bal',W:'corr'}})),
  rect(-8.1,-27.3,1.4,-15.6,H,g({f:{W:'bal',E:'win',N:'lounge'}})),rect(23.2,-15.6,34.8,-7.9,H,g({f:{N:'bal',S:'corr'}})),rect(34.8,-20,41.2,-7.9,H,g({f:{N:'lounge',W:'win',...pl}})),rect(41.2,-15.6,51,-7.9,H,g(V)),rect(36.5,-7.9,40,-3,H,g({f:{S:'win',...pl}})),
  rect(15.9,16.9,23.7,34,H,g({f:{E:'bal',W:'corr'}})),rect(23.7,26,27.6,33,H,g({f:{E:'lounge',...pl}})),rect(15.9,34,23.7,43.4,H,g(V)),rect(23.2,6.5,27.6,11.2,H,g({f:{E:'win',...pl}})),
  rect(-25.2,8.6,-8.1,16.9,H,g({f:{N:'bal',S:'corr',W:'bal'}})),rect(-3.1,16.9,-.3,25.7,3.2,{S,par:.3,f:'low'}),rect(-6.3,25.7,3.2,36.8,3.6,{S,par:.4,f:'low'}),rect(-4.8,36.8,1.4,41,3,{S,par:.3,f:'low'}),
  rect(-30,-6.6,-8.1,-3.2,H3,{S,par:.5,f:{N:'slots',S:'slots',...pl}}),rect(-37.2,-6.7,-30,-.7,H3,{S,par:1,f:{W:'entr',S:'entrs',...pl}}),rect(-30.2,-3.2,-20.4,5.5,4.2,{S,par:.35,f:'stone'}),
  ...head(S,37.3,29.9,6.7,4,'z',o)]}
/** Low mess wing in its own frame. */
function blockM(S,o){const g=(f,p)=>({S,par:.5,f,...p}),h=HALL,real=o.open?Object.fromEntries(Object.entries(h.ops).map(([d,l])=>[d,l.map(q=>({x:q[0],w:q[1],door:q[2]}))])):null;return[
  rect(h.x0,h.z0,h.x1,h.z1,5.45,g('mess',{real})),
  rect(-7.7,5,13.4,16.9,5.45,g('mess')),rect(-7.7,16.9,6.6,22.3,3.8,g('mess')),rect(13.4,-10.7,29.6,11.9,4.6,g('mess')),rect(11.8,-4.3,13.4,5,3.8,g('low')),rect(29.6,-10.8,41.2,-4.9,3.8,g('low')),rect(29.6,6.4,41.6,11.8,3.8,g('low')),rect(-23.5,-31,-10.3,-22,3.9,g('mess')),rect(-23.4,22.4,-10.4,30.2,3.9,g('mess'))]}
const at=(k,F,fn)=>k.in(F.o[0],0,F.o[1],F.r,fn),toW=(F,x,z)=>[F.o[0]+x*Math.cos(F.r)+z*Math.sin(F.r),F.o[1]-x*Math.sin(F.r)+z*Math.cos(F.r)];
const tanks=(k,list)=>{for(const[x,z,h,n]of list)for(let i=0;i<n;i++)k.prop('ho_tank',x+i*1.7,h,z)};
function complex(W,s){const open=s.no===8,S=open?S8:S10,k=new Kit(W,'hostel'+s.no+s.id,{at:[0,0],y:s.base}),sub=b=>`HOSTEL NO. ${s.no} BLOCK-${b}`,bg=open?'#23357f':'#1d3052';
  at(k,s.P,()=>{mass(k,block8P(S,{open,inner:open?'plaster#eee7d6':null}),PAINT);k.in(-8.2,0,31.5,0,()=>porch(k,S,{name:s.name,sub:sub(s.P.b),sw:s.sw,d:6.6,sx:open?-.15:-.4,bg,closed:open?0:-1}));
    tanks(k,[[-38.6,3,H,2],[-1.6,28,H3,2],[4,-19,H,3],[-9,-44,H,1],[13,16,H,2],[12.6,27,H3,1]]);for(const[x,z]of[[-39.4,7.5],[-37.6,7.6],[-29,1.4],[-10,-38],[14,-21]])k.prop('ho_pipes',x,H,z);k.boxAB(S.och,-13,H,2,-9.5,H+2.4,6.2,{top:'concrete#a39c8f'})});
  at(k,s.Q,()=>{mass(k,block8Q(S,{}),PAINT);k.in(-37.2,0,-3.7,-Math.PI/2,()=>porch(k,S,{name:s.name,sub:sub(s.Q.b),sw:s.sw,d:5.6,sx:open?.15:-.4,bg,closed:open?0:1}));
    tanks(k,[[43,-12,H,2],[-34,-13,H3,1],[10,-11,H,3],[19.5,38,H,1],[-20,13,H,2]]);for(const[x,z]of[[42,-9],[45,-15],[17,35],[-24,16]])k.prop('ho_pipes',x,H,z);k.boxAB(S.och,17,H,1,20.6,H+2.4,5.4,{top:'concrete#a39c8f'})});
  const wins=[];at(k,s.M,()=>{mass(k,blockM(S,{open}),PAINT);
    // hand-wash verandah of the mess, open towards the covered walk
    const z0=-21.8,z1=-17.6,x0=-8.5,x1=5.9;k.boxAB(S.white,x0,3.2,z0,x1,3.45,z1,{top:'concrete#a39c8f'});k.boxAB(S.och,x0-.03,3.2,z0-.03,x1,3.4,z0,{skip:'f'});k.boxAB('concrete#aaa294',x0,-.4,z0,x1,.28,z1,{skip:'b',top:'tile#b9b1a2'});k.floor((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,.3);for(let i=0;i<5;i++){const x=x0+.05+i*3.45;k.boxAB(S.white,x,.28,z0+.05,x+.3,3.2,z0+.35,{skip:'tb'});k.collide(x,z0+.05,x+.3,z0+.35,0,3.2)}
    if(open)k.lod('mid',()=>{k.boxAB('tile#dcd8cc',-3,.28,z0+.35,3.4,.95,z0+.85,{skip:'b'});k.collide(-3,z0+.3,3.4,z0+.9,0,1.3);k.boxAB('tile#e6e2d6',-3,.95,z0+.35,3.4,1.75,z0+.42,{skip:'b'});for(let x=-2.6;x<3.3;x+=.75)k.boxAB('steel#d8dbdb',x-.015,1.15,z0+.42,x+.015,1.19,z0+.6)});
    k.rail([x1,z0+.1],[x0,z0+.1],.28,{h:.9,m:'paint#5d6164',gap:.3});
    const h=HALL;for(const z of[2.2,6.5,10.8])wins.push([h.x0+.25,h.z0+z,Math.PI/2,1.8]);for(const x of[2.3,6.7,11.1,19.4])wins.push([h.x0+x,h.z1-.25,Math.PI,1.8]);for(const x of[2,5,12.6,16.4,20])wins.push([h.x1-x,h.z0+.25,0,1.8]);
    tanks(k,[[20,-6,4.6,2],[33,8,3.8,1]]);for(const[x,z]of[[17,-3],[24,4]]){k.cyl('steel#a9adac',x,4.6,z,.22,2.6,{seg:10});k.cyl('steel#8d9191',x,7.2,z,.4,.25,{r2:.05,seg:10})}});
  // covered walks from both blocks to the mess
  const A=toW(s.P,18.1,7.5),u=[Math.cos(s.P.r),-Math.sin(s.P.r)],m=[Math.sin(s.M.r),Math.cos(s.M.r)],e=toW(s.M,-8.5,-19.8),t=((e[0]-A[0])*m[0]+(e[1]-A[1])*m[1])/(u[0]*m[0]+u[1]*m[1]),B=[A[0]+u[0]*t,A[1]+u[1]*t],bd={band:S.och,skip:(j,i,z,n)=>i===0?j===n:j===0};
  walk(k,[A,B,e],3.4,bd);walk(k,[toW(s.Q,-.4,-27.3),toW(s.M,-33.5,18.8),toW(s.M,-7.7,18.8)],3.2,bd);
  // lawn between the blocks with the round sitting pit
  if(s.id!=='r5380289'||!open){const c=toW(s.M,-23,-2.5);k.push(c[0],0,c[1],0);const q=(r,g)=>[Math.cos(g)*r,Math.sin(g)*r],N=36,an=i=>i/N*6.28319;k.flat('paver#c8705a',Array.from({length:N},(_,i)=>q(4.9,an(i))),.06);for(const[r0,r1,h]of[[4.9,5.45,.42],[5.45,5.75,.62]])for(let i=0;i<N;i++){if(i%9===4)continue;const a=an(i),b=an(i+1);k.prism('brick#c07a63',[q(r0,a),q(r1,a),q(r1,b),q(r0,b)],-.2,h,{top:'concrete#cbbfa9'});if(r0<5){const m=(a+b)/2;k.in(Math.cos(m)*5.3,0,Math.sin(m)*5.3,-m,()=>k.collide(-.45,-.48,.45,.48,-.2,.6))}}k.pop()}
  return{k,wins,open}}
export default async function build(W){parts(W);for(const s of SITES)W.claim(s.id);
  for(const s of SITES){const{k,wins,open}=complex(W,s);yard(W,k,s);k.done();if(open){lobby(W,s);mess(W,{...s,wins})}}
  const f=(F,x,z)=>toW(F,x,z).map(v=>+v.toFixed(1)),u='https://www.manit.ac.in/content/hostels';
  for(const s of SITES)(W.noTrees||(W.noTrees=[])).push([...f(s.P,-6,41),12],[...f(s.P,8,42),9],[...f({o:s.Q.o,r:s.Q.r-Math.PI/2},4,46),11]); // porches and name boards stay in view
  W.addPlace({id:'hostel8',name:'Hostel 8, Ramanujan Bhawan',cat:'hostel',pos:f(SITES[0].P,-3,46),face:Math.PI+SITES[0].P.r,r:48,text:'White walls, ochre frames and paired arched windows. Two blocks of rooms with box balconies share one mess across a small lawn. You can walk in, climb to Room 112 and go up to the roof.',facts:[['Storeys','4 (head block 3)'],['Blocks','A and B'],['For','boys']],src:[u]});
  W.addPlace({id:'hostel8-mess',name:'Hostel 8 mess',cat:'food',pos:f(SITES[0].M,-12,0),face:SITES[0].M.r+Math.PI/2,r:26,text:'A large hall under a deep white grid of ceiling beams, with long tables and round steel stools fixed to them.',facts:[['Hall','about 22 x 13 m'],['Entrances','from the lawn and from the covered walk']]});
  W.addPlace({id:'hostel10-c',name:'Hostel 10, Dr A.P.J. Abdul Kalam Bhawan',cat:'hostel',pos:f(SITES[1].P,-1,48),face:Math.PI+SITES[1].P.r,r:48,text:'The twin of Hostel 8, a shade more orange. Four blocks, 10A to 10D, stand in two complexes with a mess each.',facts:[['Blocks','A to D'],['Storeys','4 (head block 3)'],['For','boys']],src:[u]});
  W.addPlace({id:'hostel10-a',name:'Hostel 10, blocks A and B',cat:'hostel',pos:f(SITES[2].P,-1,48),face:Math.PI+SITES[2].P.r,r:46,text:'The eastern complex of Kalam Bhawan: two pinwheel blocks around small square courts, joined by covered walks.',facts:[['Blocks','A and B'],['Storeys','4']],src:[u]})}
/** Forecourts: rows of motorcycles and cycles, blue sheds, and the black gate of Hostel 8. */
function yard(W,k,s){const r=rng(s.base*37|0),g=(x,z)=>W.terrain.height(x,z)-s.base,row=(F,x0,x1,z,dz,p,cyc)=>{for(let x=x0;x<x1;x+=.95){if(r()>p)continue;const q=toW(F,x+r()*.25,z+dz*r()),c=r()<cyc;k.prop(c?'ho_cycle':'ho_bike'+(r()*3|0),q[0],g(...q)+.02,q[1],F.r+Math.PI/2+(r()-.5)*.35+(r()<.6?Math.PI:0))}},F={o:s.Q.o,r:s.Q.r-Math.PI/2};
  if(s.no===8){row(s.P,-4,14,33.8,.5,.85,.12);row(s.P,-19,-12.4,29.5,.4,.85,.1);row(s.P,-10.9,-5.6,40.4,.4,.7,.1);row(F,-29,-8,39.6,.5,.75,.2)}else{row(s.P,-3.8,14,33.4,.4,.6,.75);row(F,-29,-8,39.2,.4,.6,.6);return}
  // blue sheds on the south and west edge of the parking, compound wall and gate towards the roundabout (drone view)
  k.in(736,g(736,699),699.4,0,()=>shed(k,18,4,{m:'sheet#2f93d6',mono:true,rise:.5}));k.in(702.2,g(702.2,679),678.5,Math.PI/2,()=>shed(k,24,4,{m:'sheet#2f93d6',mono:true,rise:.5}));
  const wall=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/5);for(let i=0;i<n;i++){const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],q=[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n],y=Math.max(g(...p),g(...q)),y0=Math.min(g(...p),g(...q));k.beam('plasterOld#e9e3d2',[p[0],(y+y0)/2+.55,p[1]],[q[0],(y+y0)/2+.55,q[1]],.2,2.3);k.beam('plaster#e2b04a',[p[0],y+1.72,p[1]],[q[0],y+1.72,q[1]],.28,.1);k.collideSeg(p,q,.25,y0-1,y+1.75)}};
  const z=703.6;wall([699.6,664],[699.6,z]);wall([699.6,z],[708.2,z]);wall([720.2,z],[746,z]);const y=g(714,z);k.in(0,y,z,0,()=>{for(const x of[708.35,710.6,720.05]){k.boxAB('paint#151517',x-.2,-.5,-.2,x+.2,1.98,.2);k.collide(x-.2,-.2,x+.2,.2,-.5,2)}k.lod('mid',()=>{k.in(708.55,.08,0,0,()=>spiralGate(k,1.85,1.75));k.in(710.8,.08,0,1.25,()=>spiralGate(k,4.5,1.75,true));k.in(719.85,.08,0,Math.PI-1.25,()=>spiralGate(k,4.5,1.75,true))})})}
