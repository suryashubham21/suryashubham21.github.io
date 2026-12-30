// Learning Resource Centre with its dome, the Computer Science block and its twin, and the court between them.
// Drawn in plan metres: u = x (east), v = z (south). Heights count from the court side ground, 532.06.
import * as THREE from 'three';
import {Kit,site} from '../core/kit.js';
import {rng} from '../core/util.js';
import {Mir,Strip,defineProps,dome,tube,circle,ribbonWall,flatRoof} from './ac_util.js';
const C=.45,G=1.05,H=3.3,F1=G+H,F2=F1+H,F3=F2+H,R=F3+H; // court, floors, roof
const ST='stone#e3cfa8',PL='plaster#dcc9a2',BR='plaster#7d4f39',WH='plaster#fbf4e4',DECK='concrete#c4b9ad',GL=['#33414a','#3e4e58','#2b363d','#54646d'];

export default async function build(W){defineProps(W);(W.noTufts||(W.noTufts=[])).push([[261,-11],[309,-11],[309,23],[261,23]],Array.from({length:20},(_,i)=>[284+Math.sin(i*.31416)*26,-56+Math.cos(i*.31416)*26]));(W.noTrees||(W.noTrees=[])).push([377,-104,33],[377,-78,26],[362,-92,16],[394,-92,14],[380,-134,12]);W.claim('b153','b154','b155','b61');const k=new Kit(W,'lrc',{at:[0,0],y:site('b155').base}),m=new Mir(k,1,1);
  const S=(ax,c,d)=>new Strip(m,ax,c,d),lev=[G,F1,F2,F3],up=y=>y+1; // walls start 1 m below zero
  const bands=(x,w,ls=lev)=>ls.map(f=>[x,w,f+.75+1,1.95]);
  const slot=(x,w=.85)=>({x,y:G+1.3,w,h:R-G-1.6,win:{frame:'paint:frameDark',mull:1,trans:9,glass:'glass#2c383f'}});
  const face=(s,a,b,list,o={})=>ribbonWall(s,o.ref||PL,a,b,0,-1,R,list,{glass:GL,pane:o.pane||1.6,extra:o.extra,...o});
  const band=(s,a,b)=>k.lod('mid',()=>{for(const f of[F1,F2,F3])s.box('plaster#c9b48a',a,-.02,f-.12,b,.09,f+.05,{skip:'klr'})});

  // ==== THE TWO COMPUTER SCIENCE BLOCKS. x0..x1 body, xf = outer line of the open frame on the west side, low = depth of the base below
  function twin(xf,x0,x1,z0,z1,xs,low,cse){
    const N=S('u',z0,-1),So=S('u',z1,1),E=S('v',x1,1),We=S('v',x0,-1),L=z1-z0,B=x1-x0;
    face(N,x0,x1,bands(6.2,B-12.4),{extra:[slot(2.2),slot(B-3.05)]});band(N,x0,x1);
    face(E,z0,z1,cse?[...bands(4.5,15.5),...bands(L-17,12.5,[F1,F2,F3]),[24.8,4.6,F2+1.75,1.95],[24.8,4.6,F3+1.75,1.95]]:bands(4.5,L-9.5),{extra:cse?[{x:25,y:G+1,w:4.2,h:2.6,door:{glass:true,leaves:4,frame:'paint:frameDark'}},slot(21.9)]:[slot(1.6)]});band(E,z0,z1);
    face(We,z0,z1,bands(3,L-6),{pane:2.1});face(So,x0,x1,bands(4,B-8,[F1,F2,F3]),{extra:[slot(1.6)]});
    if(low)for(const[a,b,t]of[[[x0,z0],[x1,z0],[0,-1]],[[x1,z0],[x1,z1],[1,0]],[[x0,z1],[x1,z1],[0,1]],[[xf,z0],[xf,z1],[-1,0]]]){const l=Math.hypot(a[0]-b[0],a[1]-b[1]),o=[];for(let x=2.2;x<l-3;x+=3.7)o.push({x,y:1.5,w:1.9,h:1.1,win:{frame:'paint:frameDark',mull:3,glass:'glass#3a464d'}});m.wall('rubble#d8c4a4',a,b,t,-1-low,-1+.02+(a[0]===xf&&b[0]===xf?1:0),o)}
    // open concrete frame, storey beams and roof ribs on the west front
    const n=Math.round((z1-z0-8)/4.1),p=(z1-z0-8)/n;for(let i=0;i<=n;i++){const z=z0+.35+i*p;m.box(ST,xf,z-.35,-1-low,xf+.75,z+.35,R+.55,{skip:'b',solid:true});m.box(PL,xf,z-.16,R-.05,x0,z+.16,R+.5,{skip:'io'});m.box(PL,xf+.7,z-.16,F2-.45,x0,z+.16,F2-.05,{skip:'io'})}
    for(const y of[F1-.45,F2-.45,F3-.45,R+.05])m.box(PL,xf+.05,z0,y,xf+.6,z0+.7+n*p,y+.5);m.box('concrete#b9ae9b',xf+.6,z0+.2,F2-.12,x0,z0+n*p+.4,F2-.02,{skip:'io'});
    m.box(PL,xf,z0,-1-low,x0,z0+.3,G,{skip:'b'});m.box('terrazzo#c7baa2',xf,z0+.3,-1,x0,z0+.6+n*p,G,{skip:'b'});if(!low)k.floorPoly([[xf,z0],[x0,z0],[x0,z1-7],[xf,z1-7]],G);
    k.lod('mid',()=>m.rail([xf+.35,z0+.4],[xf+.35,z0+n*p+.3],G,{m:'paint#6e4030',gap:.18}));
    // roof with the long white light box
    flatRoof(m,PL,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],R,{deck:DECK,h:.95});const a=xs,b=xs+6.4,zc=z0+16,zd=z0+39;for(const[p0,p1,t]of[[[a,zc],[b,zc],[0,-1]],[[a,zd],[b,zd],[0,1]],[[a,zc],[a,zd],[-1,0]],[[b,zc],[b,zd],[1,0]]]){const l=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),q=Math.max(2,Math.round(l/2.9)),c=l/q;m.wall(WH,p0,p1,t,R,R+1.7,Array.from({length:q},(_,i)=>({x:i*c+.3,y:.55,w:c-.6,h:.8,win:{frame:'paint#f0eee8',mull:2,glass:'glass#8fb0bd'}})),{solid:false})}
    m.box(WH,a-.35,zc-.35,R+1.7,b+.35,zd+.35,R+1.95);m.box(PL,x1-8,z1-7.5,R,x1-1.5,z1-1.5,R+2.7,{skip:'b',top:DECK});for(let i=0;i<4;i++)m.prop('ac_tank',x0+2+i*1.5,R,z1-2.4)}
  twin(321,325.2,353.4,-121.4,-68,338,0,true);
  twin(406.3,410.5,437.2,-122.2,-68,419.5,1.35,false);
  // name board and porch of Computer Science, on the court side
  m.on([353.4,-97.6],[353.4,-91.2],[1,0],G+2.85,(q,l)=>q.sign(['\u0938\u0902\u0917\u0923\u0915 \u0935\u093f\u091c\u094d\u091e\u093e\u0928 \u090f\u0935\u0902 \u0905\u092d\u093f\u092f\u093e\u0902\u0924\u094d\u0930\u093f\u0915\u0940','COMPUTER SCIENCE & ENGINEERING'],l/2,.72,.12,5.6,1.15,{bg:'#1f3570',fg:'#fff',sizes:[.62,.56],border:'#cfd7ea'}));
  m.box(PL,353.4,-97.8,G+4.1,356.6,-91,G+4.35);for(const z of[-97.4,-91.4])m.box(ST,356,z-.25,C,356.5,z+.25,G+4.1,{skip:'tb',solid:true});m.box('granite#a79a86',353.4,-97.8,-.3,356.8,-91,G,{skip:'b'});k.floorPoly([[353.3,-97.8],[356.8,-97.8],[356.8,-91],[353.3,-91]],G);for(let i=0;i<3;i++)m.box('granite#b5a994',356.8,-97.4,-.2,357.9-i*.36,-91.4,C+.15*(i+1)-(i===2?.004:0),{skip:'b'});k.push(357.35,0,-94.4,Math.PI/2);k.ramp(0,0,6,1.1,C,G);k.pop();

  // ==== THE LINK between the blocks and the library, four storeys, with the great portal in its middle
  const x0=353.4,x1=410.5,zl=-68,za=-55;{const N=S('u',zl,-1);
    for(const[a,b]of[[x0,370.6],[389.4,x1]]){const L=b-a;face(N,a,b,bands(2.4,L-4.8),{});band(N,a,b)}
    // glazed bay behind the portal: doors below, tall glass above
    N.wall(WH,370.6,389.4,-1.2,G,F1+.1,[{x:1.2,y:.0,w:3.6,h:3,win:{frame:'paint:frameDark',mull:3,trans:[.7],glass:'glass#3a4a52'}},{x:6.4,y:0,w:6,h:3,void:true},{x:14,y:0,w:3.6,h:3,win:{frame:'paint:frameDark',mull:3,trans:[.7],glass:'glass#3a4a52'}}],{inner:WH,t:.25});
    N.wall(PL,370.6,389.4,-1.2,F1+.1,R,[{x:2.6,y:.35,w:13.6,h:R-F1-1.6,win:{frame:'paint:frameDark',fw:.09,mull:9,trans:[.3,.62],glass:'glass#40535e'}}]);
    N.box('plaster#7d4f39',370.6,-1.2,F1-.1,389.4,-.4,F1+.85);m.on([374,zl+.4],[386,zl+.4],[0,-1],F1-.1,(q,l)=>q.sign('LEARNING  RESOURCE  CENTRE',l/2,.47,.03,11.6,.86,{fg:'#f7e8c4',weight:800,size:.92,far:420}));for(const x of[370.6,389.4])N.box(ST,x-.3,-1.2,-1,x+.3,.02,R,{skip:'bk'});
    for(const x of[377.05,382.95])N.box('paint:frameDark',x-.08,-1.3,G,x+.08,-1.05,G+3,{skip:'b'});N.box('paint:frameDark',377,-1.3,G+2.9,383,-1.05,G+3.02);
    for(const s of[-1,1])k.in(380+s*3,G,zl+1.18,s>0?-2.3:2.3-Math.PI,()=>{k.lod('mid',()=>{k.boxAB('glassClear#cfe3e8',0,.05,-.02,1.35,2.75,.02);for(const[a,b,c,d]of[[0,0,.07,2.8],[1.28,0,1.35,2.8],[0,0,1.35,.1],[0,2.7,1.35,2.8],[0,1,1.35,1.08]])k.boxAB('paint:frameDark',a,b,-.03,c,d,.03)})})}
  // portal: two stone piers, a canopy slab that rises outwards, quarter-arch frames on both sides
  const P0=zl-6.2;for(const s of[-1,1]){const x=380+s*8.1;m.box(ST,x-1.5,P0,-.4,x+1.5,P0+3.2,R-1.1,{skip:'b',solid:true});m.box('plaster#cdb68b',x-1.65,P0-.15,R-1.1,x+1.65,P0+3.35,R-.75);
    k.lod('mid',()=>{for(let y=C+2.4;y<R-2;y+=2.4)m.box('plaster#b99f73',x-1.51,P0-.01,y,x+1.51,P0+3.21,y+.05,{skip:'tb'})});
    // two nested quarter arches, free standing, about three storeys high
    for(const[r,h,z,w]of[[9.2,10.6,P0+.5,.75],[6.4,7.6,P0+2.1,.6]]){const n=14,o=380+s*9.6,pt=(t,q)=>[o+s*(r+q)*Math.cos(t),C+(h+q)*Math.sin(t)];for(let i=0;i<n;i++){const a=i/n*Math.PI/2,b=(i+1)/n*Math.PI/2,i0=pt(a,-w/2),i1=pt(b,-w/2),o0=pt(a,w/2),o1=pt(b,w/2),q=(A,B,D,E)=>k.quad(PL,...(s>0?[A,B,D,E]:[E,D,B,A]));const zf=z-w/2,zb=z+w/2;
        q([i0[0],i0[1],zf],[i1[0],i1[1],zf],[o1[0],o1[1],zf],[o0[0],o0[1],zf]);q([o0[0],o0[1],zb],[o1[0],o1[1],zb],[i1[0],i1[1],zb],[i0[0],i0[1],zb]);q([o0[0],o0[1],zf],[o1[0],o1[1],zf],[o1[0],o1[1],zb],[o0[0],o0[1],zb]);q([i0[0],i0[1],zb],[i1[0],i1[1],zb],[i1[0],i1[1],zf],[i0[0],i0[1],zf])}m.box(ST,o+s*r-.6,z-.6,-.3,o+s*r+.6,z+.6,C+.35,{skip:'b',solid:true})}}
  {const x=[368.4,391.6],a=[P0-2.4,R-.2],b=[zl+.1,R-2.1],t=.5,U=PL,f='plaster#e9d9b6';k.quad(U,[x[0],a[1]+t,a[0]],[x[0],b[1]+t,b[0]],[x[1],b[1]+t,b[0]],[x[1],a[1]+t,a[0]]);k.quad(f,[x[1],a[1],a[0]],[x[1],b[1],b[0]],[x[0],b[1],b[0]],[x[0],a[1],a[0]]);k.quad(U,[x[1],a[1],a[0]],[x[0],a[1],a[0]],[x[0],a[1]+t,a[0]],[x[1],a[1]+t,a[0]]);k.quad(U,[x[0],a[1],a[0]],[x[0],b[1],b[0]],[x[0],b[1]+t,b[0]],[x[0],a[1]+t,a[0]]);k.quad(U,[x[1],b[1],b[0]],[x[1],a[1],a[0]],[x[1],a[1]+t,a[0]],[x[1],b[1]+t,b[0]]);
    for(const X of[371.9,376,380,384,388.1])k.beam(U,[X,b[1]-.25,b[0]],[X,a[1]-.25,a[0]+.4],.35,.5)}
  // plinth in front, with broad steps
  m.box('granite#b3a692',363.5,P0-2.8,-.6,396.5,zl+1.3,G,{skip:'b'});k.floorPoly([[363.5,P0-2.8],[396.5,P0-2.8],[396.5,zl+1.4],[363.5,zl+1.4]],G);for(let i=0;i<4;i++)m.box('granite#a89b87',365+i*.0,P0-2.8-.38*(3-i)-.01,-.2,395,P0-2.7,C+.15*(i+1)-(i===3?.006:0),{skip:'b'});k.ramp(380,P0-3.35,30,1.2,G,C);
  for(const s of[-1,1]){m.box('granite#8f8371',380+s*14.2-1.8,P0-2.2,G,380+s*14.2+1.8,P0-.6,G+.45,{solid:true});for(let i=0;i<3;i++)m.prop('ac_flowershrub',380+s*14.2-1.1+i*1.1,G+.4,P0-1.4,[0,1],{s:.6})}
  k.lod('mid',()=>{for(const x of[366,394])m.prop('dustbin',x,G,zl-.6)});
  flatRoof(m,PL,[[x0,zl],[x1,zl],[x1,za],[x0,za]],R,{deck:DECK});for(const z of[-64.6,-60.4])m.box(WH,x0+.4,z,R,x1-.4,z+.45,R+.5,{skip:'b'});
  for(const[a,b,t]of[[[x0,za],[361,za],[0,1]],[[407,za],[x1,za],[0,1]]])m.wall(PL,a,b,t,-1,R);m.wall(PL,[x1,za],[x1,zl],[1,0],-3.5,R,[slot(5.8)].map(q=>({...q,y:q.y+2.5})));m.wall(PL,[x0,za],[x0,zl],[-1,0],-1,R,[slot(3),slot(5.8)]);

  // ==== LIBRARY BODY with the dome
  const X0=361,X1=407,Z0=za,Z1=-5;{const E=S('v',X1,1),So=S('u',Z1,1),We=S('v',X0,-1),L=Z1-Z0;
    face(E,Z0,Z1,[...bands(5,16),...bands(29,16)],{extra:[slot(23),slot(25.6)],y:0});band(E,Z0,Z1);m.wall('rubble#d8c4a4',[X1,Z0],[X1,Z1],[1,0],-4,-.98);
    face(So,X0,X1,bands(4,L>0?X1-X0-8:0,[F2,F3]),{});band(So,X0,X1);face(We,Z0,Z1,bands(3,L-6,[F2,F3]),{});
    // low wings: west side, south side, two small corner towers
    const lo=(a,b,c,d,h,dr)=>{const f=(s,p,q,l=q-p)=>ribbonWall(s,PL,p,q,0,-1,h,[[1.6,l-3.2,G+1.75,1.95],...(h>F1+2.5?[[1.6,l-3.2,F1+1.75,1.95]]:[])],{glass:GL});if(dr.includes('w'))f(S('v',a,-1),b,d);if(dr.includes('e'))f(S('v',c,1),b,d);if(dr.includes('n'))f(S('u',b,-1),a,c);if(dr.includes('s'))f(S('u',d,1),a,c);flatRoof(m,PL,[[a,b],[c,b],[c,d],[a,d]],h,{deck:DECK,h:.8})};
    lo(349.6,-48.4,X0,-9.8,F2,'w');lo(358.5,Z1,395.2,2.8,F2,'wes');
    for(const[z0,z1]of[[-54.2,-48.4],[-9.8,-4.9]]){for(const[a,b,t]of[[[344.3,z0],[X0,z0],[0,-1]],[[344.3,z1],[X0,z1],[0,1]],[[344.3,z0],[344.3,z1],[-1,0]]])m.wall(ST,a,b,t,-1,F3,t[0]?[slot(2.2)].map(q=>({...q,h:F3-G-1.7})):[]);flatRoof(m,ST,[[344.3,z0],[X0,z0],[X0,z1],[344.3,z1]],F3,{deck:DECK,h:.7})}
    const dc=[380,-26],hole=circle(dc[0],dc[1],9.1);flatRoof(m,PL,[[X0,Z0],[X1,Z0],[X1,Z1],[X0,Z1]],R,{deck:DECK,holes:[hole]});
    // drum with small windows, then the white dome
    for(let i=0;i<24;i++){const a=i/24*Math.PI*2,b=(i+1)/24*Math.PI*2,r=9.7,p=t=>[dc[0]+Math.cos(t)*r,dc[1]+Math.sin(t)*r],c=2*r*Math.sin(Math.PI/24);m.wall(WH,p(a),p(b),[Math.cos((a+b)/2),Math.sin((a+b)/2)],R,R+1.25,[{x:c/2-.6,y:.35,w:1.2,h:.6,win:{frame:'paint#eceae4',mull:2,glass:'glass#7d98a4'}}],{solid:false})}
    m.prism(WH,circle(...dc,10.05),R+1.25,R+1.5,{cap:false,bottom:true});m.flat(WH,circle(...dc,10.05),R+1.5,{holes:[circle(...dc,9.4)]});dome(k,'plaster#fbfaf6',dc[0],R+1.5,dc[1],9.55,5.4,{seg:40,rings:10});m.cyl('paint#e8e6df',dc[0],R+6.85,dc[1],.9,.35,{r2:.6,seg:14});m.cyl('steel#d8dadb',dc[0],R+7.2,dc[1],.04,1.4,{seg:6});
    k.lod('mid',()=>{for(let i=0;i<20;i++){const a=i/20*Math.PI*2,R0=(9.55**2+5.4**2)/10.8,c=5.4-R0;let q=null;for(let j=0;j<=7;j++){const f=Math.asin(9.55/R0)*(1-j/7.6),v=[dc[0]+Math.cos(a)*Math.sin(f)*(R0+.02),R+1.5+c+Math.cos(f)*(R0+.02),dc[1]+Math.sin(a)*Math.sin(f)*(R0+.02)];if(q)k.beam('plaster#e2ded3',q,v,.09,.05);q=v}}});
    for(const[a,b,c,d]of[[X0+1.5,Z0+2,X0+8,Z0+8],[X1-9,Z1-8,X1-2,Z1-2]])m.box(PL,a,b,R,c,d,R+2.6,{skip:'b',top:DECK});k.lod('mid',()=>{for(let i=0;i<5;i++)m.prop('ac_tank',X1-8+i*1.4,R+2.6,Z1-5);for(let i=0;i<8;i++)m.prop('ac_ac',X0+12+i*2.2,R,Z1-1.6)});
    inside(W,k,m,dc)}

  court(W,k,m);k.done();
  const src=['https://www.manit.ac.in/history'];
  W.addPlace({id:'lrc',name:'Learning Resource Centre',cat:'academic',pos:[380,-101],face:0,r:34,text:'The library block of the campus, students just say LRC. A tall stone portal with quarter arches faces the court, and a white dome sits over the reading hall. Walk in, take a book and find a seat.',facts:[['Short name','LRC'],['Look for','White dome, stone portal']],src});
  W.addPlace({id:'cse',name:'Computer Science & Engineering',cat:'academic',pos:[366.5,-96.5],face:-Math.PI/2+.12,r:26,text:'Four floors on the west side of the library court, joined to the LRC by a long link. The institute computing facility runs an NVIDIA DGX A100 for research work.',facts:[['Floors','4'],['Neighbour','Its twin on the east side of the court']],src:['https://www.manit.ac.in/content/about-ccf']});
  W.addAct({id:'library',title:'Study in the library',sub:'Reading hall under the dome, LRC',pos:[380,-84],face:0})}

function court(W,k,m){const red='paver#c9694f',edge='concrete#cfc4b2',X=[355.6,399],Z=[-127,-79.6],r=rng(9);
  m.box(edge,X[0],Z[0],-3.2,X[1],Z[1]+4,C-.03,{skip:'bp',top:'grass#dfe6ba'});k.floorPoly([[X[0],Z[0]],[X[1],Z[0]],[X[1],-60],[X[0],-60]],C);m.box(edge,X[0],Z[1]+3.9,-3.2,X[1],-67,C-.02,{skip:'bn',top:red});
  // red cross path
  for(const[a,b,c,d]of[[375.2,Z[0],384.8,-79],[X[0],-106,X[1],-102.4],[X[0],-82.6,X[1],-75]])m.flat(red,[[a,b],[c,b],[c,d],[a,d]],C+(a===375.2?.0:.006));
  for(const[a,b,c,d]of[[375,Z[0],375.2,-106],[375,-102.4,375.2,-82.6],[384.8,Z[0],385,-106],[384.8,-102.4,385,-82.6]])m.box(edge,a,b,C-.1,c,d,C+.12,{skip:'b'});
  // way up from the road, low walls, retaining edge above the lower ground in the east
  for(let i=0;i<3;i++)m.box('granite#a89b87',373.4,Z[0]-.36*(3-i),-.4,386.6,Z[0]+.02,C-.15*(2-i)-.006,{skip:'b'});k.ramp(380,Z[0]-.55,13.2,1.1,C,-.05);m.box(red,373.4,-136,-.2,386.6,Z[0]-1.05,.02,{skip:'b'});k.floorPoly([[373.4,-136],[386.6,-136],[386.6,Z[0]-1],[373.4,Z[0]-1]],.02);
  for(const[a,b]of[[X[0],373.2],[386.8,X[1]]])m.box('stone#d9c6a0',a,Z[0]-.35,-1.5,b,Z[0],C+.55,{skip:'b',solid:true});
  for(const s of[-1,1])m.box('stone#d9c6a0',380+s*7.6-.55,Z[0]-1.1,-.5,380+s*7.6+.55,Z[0]+.1,C+1.5,{skip:'b',solid:true});
  k.push(369.4,0,Z[0]-.37,Math.PI);k.sign(['\u090f\u0932. \u0906\u0930. \u0938\u0940.','LEARNING RESOURCE CENTRE'],0,.42,.02,4.6,.8,{bg:'#1f3570',fg:'#fff',sizes:[.6,.62]});k.pop();
  k.lod('mid',()=>m.rail([X[1]-.12,Z[0]],[X[1]-.12,-75],C,{m:'paint#6e4030',gap:.18}));
  // steps down to the lower ground beside the east block
  for(let i=0;i<14;i++)m.box('granite#a89b87',X[1]+.29*i,-74.9,-4,X[1]+.29*(i+1),-71.8,C-.19*(i+1)+.02,{skip:'bi'});k.push(X[1]+2.03,0,-73.35,Math.PI/2);k.ramp(0,0,3.1,4.06,C-2.62,C);k.pop();
  for(const[x,z]of[[361,-122],[361,-112],[368.5,-118],[392,-121],[394.5,-111],[361,-86.5],[368,-90],[392,-96],[393,-88]])m.prop('ac_tree',x,C,z,[r(),r()],{s:.9+r()*.4});
  for(let i=0;i<26;i++){const s=i%2?1:-1;m.prop(r()<.45?'ac_flowershrub':'ac_shrub',380+s*(6.1+r()*.3),C,-124+i*1.6-(i>10&&i<15?0:0),[1,0],{s:.5+r()*.25})}
  for(const[x,z,f]of[[372.6,-114,1],[372.6,-94,1],[387.4,-114,-1],[387.4,-94,-1]])m.prop('stonebench',x,C,z,[f,0]);for(const[x,z]of[[366,-104.2],[394,-104.2],[366,-78.5],[394,-78.5]])m.prop('lamppost',x,C,z,[0,1]);for(let i=0;i<7;i++)m.prop(['ac_bike','ac_scooter2','ac_bike2'][i%3],357.4,C,-88.6+i*1.05,[1,0])}

function inside(W,k,m,dc){const fl='granite#efe2c6',y=G,top=G+7,mz=F1,wh=WH,ce='plaster#fffaf0';
  // entrance hall, two floors high
  const a=370.6,b=389.4,z0=-66.8,z1=-55.2;m.flat(fl,[[a,z0-.05],[b,z0-.05],[b,z1],[a,z1]],y+.004,{walk:true});m.flat(ce,[[a,z0],[b,z0],[b,z1],[a,z1]],top,{down:true});
  m.wall(wh,[a,z0],[a,z1],[1,0],y,top,[{x:7.6,y:0,w:1.3,h:2.2,door:{m:'wood#6b3f28'}}]);m.wall(wh,[b,z0],[b,z1],[-1,0],y,top,[{x:7.6,y:0,w:1.3,h:2.2,door:{m:'wood#6b3f28'}}]);m.wall(wh,[a,z0],[b,z0],[0,1],F1+.05,top,[],{solid:false});
  // wall to the reading hall: opening below, another on the gallery
  m.wall(wh,[a,z1],[b,z1],[0,-1],y,mz-.25,[{x:6.4,y:0,w:6,h:2.75,void:true}],{inner:wh,t:.3});m.wall(wh,[a,z1],[b,z1],[0,-1],mz,top,[{x:.5,y:0,w:2.6,h:2.5,void:true},{x:15.7,y:0,w:2.6,h:2.5,void:true},{x:5.4,y:.9,w:8,h:1.8}],{inner:wh,t:.3});
  // gallery and the curved stair with its white railing
  const gy=mz,sl=(p,q,r,s)=>{m.box(ce,p,q,gy-.25,r,s,gy,{skip:'b',top:fl});m.flat(ce,[[p,q],[r,q],[r,s],[p,s]],gy-.25,{down:true});k.floorPoly([[p,q],[r,q],[r,s],[p,s]],gy)};sl(a,-58.4,b,z1);
  const cx=374.6,cz=-58.35,ri=1.35,ro=3.35,n=20;for(let i=0;i<n;i++){const sw=t=>-Math.PI*(.16+.84*t/n),A=sw(i),B=sw(i+1),h=(i+1)*(gy-y)/n,p=(t,r)=>[cx+Math.cos(t)*r,cz+Math.sin(t)*r];const q=[p(A,ri),p(A,ro),p(B,ro),p(B,ri)];m.prism(ce,q,y+h-.3,y+h,{bottom:true,top:fl});k.floorPoly(q,y+h);
    k.lod('mid',()=>{for(const r of[ri+.04,ro-.04]){const c=p((A+B)/2,r);m.bar('paint#f4f3ef',[c[0],y+h,c[1]],[c[0],y+h+.95,c[1]],.018,5);const d0=p(A,r),d1=p(B,r);m.bar('paint#f4f3ef',[d0[0],y+h-.08+.95,d0[1]],[d1[0],y+h+.08+.95,d1[1]],.03,6);m.bar('paint#f4f3ef',[d0[0],y+h-.08+.5,d0[1]],[d1[0],y+h+.08+.5,d1[1]],.014,4)}});
    for(const r of[ri,ro]){const d0=p(A,r),d1=p(B,r);k.collideSeg(d0,d1,.06,y+h-.3,y+h+1)}}
  k.lod('mid',()=>{m.rail([cx+ro+.02,-58.36],[b,-58.36],gy,{m:'paint#f4f3ef',gap:.16});m.rail([cx-ri,-58.36],[cx+ri,-58.36],gy,{m:'paint#f4f3ef',gap:.16});m.rail([a,-58.36],[cx-ro,-58.36],gy,{m:'paint#f4f3ef',gap:.16})});
  k.lod('inside',()=>{m.prop('ac_notice',b-.02,y,-63.5,[-1,0]);m.prop('ac_notice',b-.02,y,-61.3,[-1,0]);m.prop('bench',b-.6,y,-65.2,[-1,0]);for(const x of[376.2,383.8])m.prop('flowerpot',x,y,-66.2);for(const x of[374,380,386])for(const z of[-64.5,-61.5])m.box('lamp#fff6e2',x-.6,z-.1,top-.04,x+.6,z+.1,top-.005);m.box('lamp#fff1d0',379,-61,top-1.3,381,-59,top-1.2);for(const[x,z]of[[379.1,-60.9],[380.9,-60.9],[379.1,-59.1],[380.9,-59.1]])m.bar('steel#d6d8d9',[x,top-1.2,z],[x,top,z],.01,4)});
  m.on([a+6,z1-.01],[b-6,z1-.01],[0,-1],y+2.85,(q,l)=>q.sign('READING HALL',l/2,.2,.02,3,.34,{fg:'#5a3423',far:60}));
  // reading hall
  const A=361.4,B=398.6,Z0=-54.8,Z1=-9,gx0=A+7.6,gx1=B-7.6;m.flat(fl,[[A,Z0-.15],[B,Z0-.15],[B,Z1],[A,Z1]],y+.004,{walk:true});m.flat(ce,[[A,Z0],[B,Z0],[B,Z1],[A,Z1]],top,{down:true,holes:[circle(dc[0],dc[1],9.05)]});
  const hi=(n,p,o=1)=>Array.from({length:n},(_,i)=>({x:o+i*p,y:.8,w:p-1.1,h:1.7,win:{frame:'paint#8a5a3c',mull:3,trans:[.7],glass:'glass#c6dbe3'}}));
  for(const[p,q,t]of[[[A,Z0],[A,Z1],[1,0]],[[B,Z0],[B,Z1],[-1,0]]]){m.wall(wh,p,q,t,y,mz-.25);m.wall(wh,p,q,t,mz,top,hi(10,4.5),{solid:true})}
  m.wall(wh,[A,Z1],[B,Z1],[0,-1],y,top,[...hi(8,4.6,.9).map(q=>({...q,y:.9})),...hi(8,4.6,.9).map(q=>({...q,y:4.2}))]);
  m.wall(wh,[A,Z0],[a,Z0],[0,1],y,top);m.wall(wh,[b,Z0],[B,Z0],[0,1],y,top);
  // side galleries with the upper stacks
  for(const[p,q]of[[A,gx0],[gx1,B]]){m.box(ce,p,Z0,mz-.25,q,Z1,mz,{skip:'b',top:fl});m.flat(ce,[[p,Z0],[q,Z0],[q,Z1],[p,Z1]],mz-.25,{down:true});k.floorPoly([[p,Z0],[q,Z0],[q,Z1],[p,Z1]],mz)}
  for(const[p,q]of[[gx0,a+3.4],[b-3.4,gx1]]){m.box(ce,p,Z0,mz-.25,q,Z0+2.4,mz,{skip:'b',top:fl});m.flat(ce,[[p,Z0],[q,Z0],[q,Z0+2.4],[p,Z0+2.4]],mz-.25,{down:true});k.floorPoly([[p,Z0-.4],[q,Z0-.4],[q,Z0+2.4],[p,Z0+2.4]],mz);k.lod('mid',()=>{m.rail([p,Z0+2.36],[q,Z0+2.36],mz,{m:'paint#f4f3ef',gap:.16});const e=p===gx0?q:p;m.rail([e,Z0],[e,Z0+2.36],mz,{m:'paint#f4f3ef',gap:.16})})}
  k.lod('mid',()=>{m.rail([gx0,Z0+2.4],[gx0,Z1],mz,{m:'paint#f4f3ef',gap:.18});m.rail([gx1,Z0+2.4],[gx1,Z1],mz,{m:'paint#f4f3ef',gap:.18})});
  for(let z=Z0+5;z<Z1;z+=5.1)for(const x of[gx0,gx1])m.box(ce,x-.22,z-.22,y,x+.22,z+.22,top,{skip:'tb',solid:true});
  // well of the dome: ring beams, coffered light, inner shell
  tube(k,ce,dc[0],top,dc[1],9.05,R+1.5-top);for(const h of[top+.05,F3+.2,R+.9])m.prism(wh,circle(dc[0],dc[1],9.04),h,h+.35,{sides:false,cap:false});
  k.lod('inside',()=>{for(const h of[top+.1,F3+.3]){const o=circle(dc[0],dc[1],9.03),i=circle(dc[0],dc[1],8.6);for(let j=0;j<36;j++){const q=(j+1)%36;k.quad(wh,[i[j][0],h,i[j][1]],[i[q][0],h,i[q][1]],[i[q][0],h+.4,i[q][1]],[i[j][0],h+.4,i[j][1]]);k.quad(wh,[o[j][0],h,o[j][1]],[o[q][0],h,o[q][1]],[i[q][0],h,i[q][1]],[i[j][0],h,i[j][1]]);if(j%3===0)k.quad('lamp#fff2d2',[i[j][0]*.999+dc[0]*.001,h+.12,i[j][1]*.999+dc[1]*.001],[i[q][0]*.999+dc[0]*.001,h+.12,i[q][1]*.999+dc[1]*.001],[i[q][0]*.999+dc[0]*.001,h+.28,i[q][1]*.999+dc[1]*.001],[i[j][0]*.999+dc[0]*.001,h+.28,i[j][1]*.999+dc[1]*.001])}}
    dome(k,'plaster#fffefb',dc[0],R+1.5,dc[1],9.3,5.1,{inside:true,t:.1,seg:36,rings:8});m.flat('lamp#eaf6ff',circle(dc[0],dc[1],1.5,20),R+6.35,{down:true})});
  // furniture
  const seats=[];k.lod('inside',()=>{const r=rng(31);for(let i=0;i<9;i++)for(let j=0;j<5;j++){const x=dc[0]-7.2+j*3.6,z=-49.2+i*4.35;if(i===0&&j>0&&j<4)continue;m.prop('ac_readtable',x,y,z,[0,1]);for(const s of[-1,1])for(const d of[-.78,0,.78]){const pull=r()<.25?.18:0;m.prop('chair',x+d,y,z+s*(.95+pull),[0,-s]);seats.push(m.spot(x+d,y,z+s*(.95+pull),[0,-s]))}}
    for(let i=0;i<17;i++){const z=Z0+3.4+i*2.45;for(const[x]of[[A+1.7],[A+5.85],[B-1.7],[B-5.85]]){if(z<Z1-1.2){m.prop('ac_stack',x,y,z);if(i>0)m.prop('ac_stack',x,mz,z)}}}
    for(let z=Z0+4;z<Z1;z+=4.35)for(const x of[371.5,380,388.5])if(Math.hypot(x-dc[0],z-dc[1])>9.6)m.box('lamp#fff6e2',x-.7,z-.12,top-.05,x+.7,z+.12,top-.01);for(let i=0;i<8;i++)for(const x of[A+3.6,B-3.6])m.box('lamp#fff6e2',x-.6,Z0+4.6+i*4.9,mz-.3,x+.6,Z0+4.72+i*4.9,mz-.26);
    // issue desk
    const w='wood#8b5a36',t='granite#5b534b';m.box(w,376.4,-51.6,y,383.6,-51.1,y+1.02,{skip:'b',solid:true});m.box(w,376.4,-51.1,y,376.9,-48.4,y+1.02,{skip:'b',solid:true});m.box(w,383.1,-51.1,y,383.6,-48.4,y+1.02,{skip:'b',solid:true});m.box(t,376.3,-51.75,y+1.02,383.7,-51,y+1.07);m.box(t,376.3,-51,y+1.02,377,-48.3,y+1.07);m.box(t,383,-51,y+1.02,383.7,-48.3,y+1.07);m.prop('ac_pc',378.2,y+1.07,-51.3,[0,1]);m.prop('ac_pc',381.8,y+1.07,-51.3,[0,1]);m.prop('ac_bluechair',378.2,y,-50.2,[0,-1]);m.prop('ac_bluechair',381.8,y,-50.2,[0,-1]);for(let i=0;i<4;i++)m.box('paint'+['#7e2b28','#2c4a72','#b08d43','#3c6448'][i],379.6,-51.5,y+1.07+i*.05,379.9,-51.25,y+1.115+i*.05);
    for(const x of[391.2-3.4,391.2-1.5])m.prop('ac_newsrack',x,y,Z0+.45,[0,1]);m.prop('bench',373,y,Z0+.5,[0,1]);m.prop('flowerpot',375.9,y,-51.3);m.prop('flowerpot',384.1,y,-51.3)});
  m.on([376.4,-51.6],[383.6,-51.6],[0,-1],y+.35,(q,l)=>q.sign('ISSUE  |  RETURN',l/2,.32,.012,3.6,.42,{fg:'#f3e7cb',far:45}));
  W.anchor('library.seats',seats);W.anchor('library.desk',m.spot(380,y,-52.6,[0,1]))}
