// Interior of Hostel 8, block B: lobby, link passage, stairs up to the roof, corridor, one student room, and the mess hall.
// Everything is drawn in the block's own frame (see hostels_new.js); y is measured from the building datum.
import {Kit,rng,panels,canvas} from './ho_kit.js';
const IN='plaster#eee7d6',CE='plaster#f4f0e6',FL='tile#cfc7b6',PL=.6,FH=3.2;
/** Rooms get a little light of their own, otherwise ceilings only pick up the brown of the ground. */
const lift=(g,a)=>{const c=new Map();g.traverse(o=>{const m=o.material;if(!o.isMesh||m.name!=='plaster')return;if(!c.has(m)){const n=m.clone();n.emissive.set(0xfff4e2);n.emissiveIntensity=a;n.emissiveMap=m.map;c.set(m,n)}o.material=c.get(m)})};
let made=false;
function props(W){if(made)return;made=true;const D=W.props.define.bind(W.props);
  D('ho_tt',k=>{k.boxAB('paint#1f5a8c',-1.37,.73,-.76,1.37,.76,.76);for(const[a,b,c,d]of[[-1.37,-.76,1.37,-.74],[-1.37,.74,1.37,.76],[-1.37,-.01,1.37,.01],[-1.37,-.76,-1.35,.76],[1.35,-.76,1.37,.76]])k.quad('paint#f2f2ee',[a,.763,d],[c,.763,d],[c,.763,b],[a,.763,b]);k.quad('mesh#dfe2e2',[0,.76,.88],[0,.76,-.88],[0,.915,-.88],[0,.915,.88]);k.boxAB('paint#f2f2ee',-.01,.905,-.88,.01,.925,.88);for(const x of[-1.05,1.05]){for(const z of[-.6,.6])k.boxAB('paint#2a2c2f',x-.03,0,z-.03,x+.03,.73,z+.03);k.boxAB('paint#2a2c2f',x-.02,.3,-.6,x+.02,.34,.6)}},{far:60,solid:[2.7,1.5,.9]});
  D('ho_carrom',k=>{k.boxAB('wood#4a2d18',-.44,.72,-.44,.44,.79,.44,{skip:'t'});k.quad('wood#e3c58c',[-.38,.775,.38],[.38,.775,.38],[.38,.775,-.38],[-.38,.775,-.38]);for(const[a,b,c,d]of[[-.44,-.44,.44,-.38],[-.44,.38,.44,.44],[-.44,-.38,-.38,.38],[.38,-.38,.44,.38]])k.quad('wood#3b2414',[a,.79,d],[c,.79,d],[c,.79,b],[a,.79,b]);for(const x of[-.35,.35])for(const z of[-.35,.35])k.cyl('paint#17181a',x,.772,z,.035,.006,{seg:8});const r=rng(5);for(let i=0;i<13;i++)k.cyl(i%3?(i%2?'paint#2a2422':'paint#e9dcc0'):'paint#b4303a',(r()-.5)*.4,.775,(r()-.5)*.4,.016,.008,{seg:8});for(const x of[-.36,.36])for(const z of[-.36,.36])k.boxAB('paint#5b5f63',x-.02,0,z-.02,x+.02,.72,z+.02)},{far:45,solid:[.9,.9,.8]});
  D('ho_pot',k=>{k.cyl('steel#cfd2d2',0,0,0,.3,.5,{seg:16,r2:.32,cap:false});k.cyl('steel#dfe1e0',0,.5,0,.34,.03,{seg:16,cap:false});k.cyl('paint#a8662a',0,.44,0,.3,.035,{seg:16});for(const x of[-.37,.37])k.boxAB('steel#b9bcbc',x-.03,.36,-.06,x+.03,.39,.06)},{far:45});
  D('ho_tray',k=>{const c=['#d9b13f','#b4552a','#e9e2cc','#5f8a3f'];for(let i=0;i<4;i++){const x=-.66+i*.44;k.boxAB('steel#d6d9d9',x-.2,0,-.28,x+.2,.06,.28,{skip:'t'});k.quad('paint'+c[i],[x-.18,.045,.26],[x+.18,.045,.26],[x+.18,.045,-.26],[x-.18,.045,-.26]);k.bar('steel#eceeee',[x+.05,.06,0],[x+.12,.2,.3],.012,5)}},{far:40});
  D('ho_plates',k=>{for(let i=0;i<8;i++)k.boxAB('steel#d9dcdc',-.2,.03*i,-.14,.2,.03*i+.018,.14)},{far:35});
  D('ho_thali',k=>{k.boxAB('steel#d9dcdc',-.2,0,-.14,.2,.015,.14);for(const[x,z,c]of[[-.1,-.06,'#d9b13f'],[.02,-.07,'#b4552a'],[.13,-.05,'#e9e2cc'],[-.05,.06,'#caa063']])k.cyl('paint'+c,x,.015,z,.045,.014,{seg:8});k.cyl('steel#c9cccc',.27,0,-.06,.035,.1,{seg:8})},{far:30});
  D('ho_laptop',k=>{k.boxAB('paint#2b2d31',-.17,0,-.12,.17,.02,.12);k.in(0,.02,-.12,0,()=>{k.quad('paint#17191c',[-.17,0,0],[.17,0,0],[.17,.22,-.06],[-.17,.22,-.06]);k.quad('paint#2b2d31',[.17,0,-.012],[-.17,0,-.012],[-.17,.22,-.072],[.17,.22,-.072]);k.quad('lamp#7fb4d8',[-.155,.015,.002],[.155,.015,.002],[.155,.205,-.05],[-.155,.205,-.05])})},{far:35});
  D('ho_books',k=>{const c=['#8c2f2b','#2f4f7a','#c9a24b','#3f6b4a','#d8d2c2','#5b3a63'];let y=0;for(let i=0;i<5;i++){const h=.025+(i*7%3)*.012;k.in(0,y,0,(i%3-1)*.14,()=>k.boxAB('paint'+c[(i*5+1)%6],-.13,0,-.1,.13,h,.1));y+=h}},{far:35});
  D('ho_lampd',k=>{k.cyl('paint#a3303a',0,0,0,.07,.02,{seg:10});k.bar('paint#c9c9c5',[0,.02,0],[-.08,.3,0],.01,5);k.bar('paint#c9c9c5',[-.08,.3,0],[.08,.42,.04],.01,5);k.cyl('paint#a3303a',.1,.34,.05,.075,.09,{r2:.03,seg:10})},{far:30})}
/** Partition with two faces: p0 = left end and p1 = right end for someone standing on the side the main face looks to. */
const part=(k,p0,p1,y0,y1,ops=[],o={})=>k.wall(o.m||IN,p0,p1,y0,y1,ops,{t:.12,inner:o.inner||IN,solid:true});
const box=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
const slab=(k,x0,z0,x1,z1,y,c,m=FL,lv)=>k.lod(lv||'inside',()=>{const P=box(x0,z0,x1,z1);if(y!==null){k.flat(m,P,y);k.floor((x0+x1)/2,(z0+z1)/2,x1-x0+.1,z1-z0+.1,y)}if(c!==null)k.flat(CE,P,c,{down:true})});
const dado=(k,a,b,y,h=1.15,c='paint#b9ad95')=>k.onWall(a,b,y,(q,L)=>{q.quad(c,[0,0,.012],[L,0,.012],[L,h,.012],[0,h,.012]);q.boxAB('paint#6d5a45',0,h,0,L,h+.03,.02,{skip:'kb'})});
export function lobby(W,fr){props(W);const k=new Kit(W,'ho8:inside',{at:[0,0],y:fr.base,solid:true});k.level='inside';k.push(fr.P.o[0],0,fr.P.o[1],fr.P.r);
  const g=PL,c=g+FH-.2,u=PL+FH,cu=u+FH-.2;
  // ---- ground floor
  slab(k,-11,26.85,-1,31.4,g,c,FL,'mid');slab(k,-8.7,24.3,7,26.85,g,c,FL,'mid');slab(k,7,24.3,11.05,31.4,g,null,FL,'mid');slab(k,-8.68,8.7,-5.32,24.3,g,c,FL,'mid');slab(k,-8.65,2.8,-5.35,8.7,g,c);slab(k,-13.2,.8,-4.7,2.8,g,c);slab(k,9.7,.8,11.7,8.6,g,c);slab(k,11.7,6.4,18.2,8.6,g,c);
  k.boxAB(IN,-8.7,c-.42,26.72,-1,c-.01,26.98);k.lod('mid',()=>k.boxAB(IN,-5.46,g,24.16,-5.14,PL+3*FH-.2,24.47,{skip:'tb'}));k.collide(-5.46,24.16,-5.14,24.47,g,PL+3*FH-.2);for(const x of[-5.2,-1.15]){k.boxAB(IN,x-.15,g,26.7,x+.15,c-.42,27);k.collide(x-.15,26.7,x+.15,27,g,c)}
  part(k,[7,26.85],[-1,26.85],g,c);k.lod('mid',()=>part(k,[-1,26.85],[-1,31.4],g,c));part(k,[-10.97,26.85],[-8.7,26.85],g,c);k.lod('mid',()=>part(k,[-8.7,26.85],[-8.7,17],g,c));
  part(k,[-8.65,8.7],[-8.65,2.8],g,c);part(k,[-5.35,2.8],[-5.35,8.7],g,c);k.lod('mid',()=>part(k,[-13.2,.8],[-4.7,.8],g,c));part(k,[-4.7,2.8],[-5.35,2.8],g,c);part(k,[-8.65,2.8],[-13.2,2.8],g,c);part(k,[-13.2,2.8],[-13.2,.8],g,c);
  part(k,[9.7,.8],[11.7,.8],g,c);part(k,[11.7,.8],[11.7,6.4],g,c);part(k,[11.7,6.4],[18,6.4],g,c);part(k,[18,8.6],[9.7,8.6],g,c);part(k,[9.7,8.6],[9.7,2.8],g,c);
  k.boxAB('concrete#b9b2a4',1.4,-.3,.05,3.6,.3,.8,{skip:'b'});k.floor(2.5,.4,2.2,.9,.3);
  for(const x of[1.2,5])k.prop('ho_door',x,g,26.85,Math.PI);
  for(const[a,b]of[[[-1,26.85],[-1,31.4]],[[-10.97,26.85],[-8.7,26.85]],[[-10.97,31.38],[-10.97,26.85]]])dado(k,a,b,g);
  // ---- stairs, three storeys up to the roof
  const top=PL+3*FH;part(k,[7,31.4],[7,26.95],g,top+1.3);part(k,[11.08,24.3],[11.08,31.4],g,top+1.3);
  for(let q=0;q<3;q++){const y=PL+q*FH,m=y+FH/2,n=y+FH,ST='concrete#b8b0a0',flight=()=>{k.stair(ST,0,0,0,1.8,10,{rise:.16,run:.28,open:true});k.quad('plaster#ddd5c3',[.9,-.02,0],[-.9,-.02,0],[-.9,FH/2-.17,-2.8],[.9,FH/2-.17,-2.8])};
    k.in(8.02,y,26.95,Math.PI,flight);k.boxAB(ST,7,m-.17,29.75,11.08,m,31.4);k.floor(9.04,30.6,4.1,1.75,m);k.in(10.07,m,29.75,0,flight);k.boxAB(ST,7,n-.18,24.25,11.08,n,26.95);k.floor(9.04,25.6,4.1,2.75,n);
    for(const x of[8.97,9.13]){const f=x<9;k.beam('paint#7b2f22',[x,(f?y:n)+.9,27],[x,m+.9,29.7],.05,.05);for(let i=0;i<=6;i++){const t=i/6,z=27+2.7*t,yy=f?y+FH/2*t:n-FH/2*t;k.boxAB('paint#3a3c3e',x-.012,yy,z-.012,x+.012,yy+.9,z+.012,{skip:'tb'})}}
    k.prop('tubelight',9,m+2.3,31.33,Math.PI)}
  k.collide(8.96,27,9.14,29.7,g,top+.9);
  k.rail([7.05,26.98],[8.95,26.98],top,{h:1,m:'paint#7b2f22'});part(k,[7,26.95],[7,24.3],PL+2*FH,top-.2);k.in(7.02,PL+2*FH,25.6,Math.PI/2,()=>k.prop('ho_door',0,0,0));
  // open roof of the head block
  k.floor(-2.1,29.2,18.3,4.6,top);k.floor(.9,25.5,12.3,2.8,top);k.lod('mid',()=>{k.rail([-5.2,26.9],[-11.1,26.9],top,{h:1,m:'paint#c9c9c4'});k.rail([-5.2,24.25],[-5.2,26.9],top,{h:1,m:'paint#c9c9c4'})});
  // ---- first floor: gallery, link, corridor
  slab(k,-8.7,24.3,7,26.85,u,cu);slab(k,-8.68,8.7,-5.32,24.3,u,cu);slab(k,-8.65,2.8,-5.35,8.7,u,cu);slab(k,-13.2,.8,-4.7,2.8,u,cu);
  part(k,[7,26.85],[-8.7,26.85],u,cu);for(const x of[-6.8,-2.6,1.6,5.4])k.prop('ho_door',x,u,26.85,Math.PI);
  part(k,[-8.65,8.7],[-8.65,2.8],u,cu);part(k,[-5.35,2.8],[-5.35,8.7],u,cu);part(k,[-13.2,.8],[-4.7,.8],u,cu);part(k,[-4.7,2.8],[-5.35,2.8],u,cu);part(k,[-8.65,2.8],[-13.2,2.8],u,cu);part(k,[-4.7,.8],[-4.7,2.8],u,cu);k.collide(-24.85,.8,-24.7,2.8,u,cu);
  // ---- lobby furniture
  k.prop('desk',-9.9,g,28.8,Math.PI/2);k.prop('chair',-10.5,g,28.8,Math.PI/2);k.prop('ho_books',-9.95,g+.76,28.45,.4);k.prop('stool',-9.1,g,28.2);k.prop('ho_tt',-3.7,g,29.4,0);k.prop('ho_carrom',-1.75,g,27.75,0);for(const[x,z]of[[-1.75,28.55],[-2.6,27.75]])k.prop('stool',x,g,z);k.prop('watercooler',5.9,g,24.75,0);k.prop('dustbin',4.9,g,24.6,0);k.prop('stonebench',-3.2,g,24.75,0);k.prop('stonebench',1.4,g,24.75,0);k.prop('shelf',-10.7,g,30.6,Math.PI/2);k.prop('flowerpot',-6.4,g,31);k.prop('flowerpot',-10,g,31.1);
  for(const[x,z]of[[-8.2,29.2],[-3.7,29.4],[-3,25.6],[3,25.6],[-7,20],[-7,13],[-9,1.8]])k.prop('tubelight',x,c-.07,z,0);for(const[x,z]of[[-8.2,30],[-3.7,29.9]])k.prop('fan',x,c-.45,z);
  for(const[x,z]of[[-3,25.6],[3,25.6],[-7,20],[-7,13],[-9,1.8]])k.prop('tubelight',x,cu-.07,z,0);
  const F="'Hanken Grotesk','Noto Sans Devanagari',Arial",paper=(q,x,y,w,h,r,t)=>{q.save();q.translate(x,y);q.rotate((r()-.5)*.05);q.fillStyle=['#fdfcf6','#fff7df','#eef3fb','#fbeeee'][r()*4|0];q.fillRect(0,0,w,h);q.fillStyle='#20242c';q.font=`700 ${h*.11}px ${F}`;q.textAlign='center';q.fillText(t,w/2,h*.16,w*.9);q.fillStyle='rgba(40,44,56,.55)';for(let i=0;i<8;i++)q.fillRect(w*.1,h*(.26+i*.08),w*(.45+r()*.35),h*.022);q.fillStyle='#b9372e';q.beginPath();q.arc(w/2,4,4,0,7);q.fill();q.restore()};
  k.in(-9.82,g+1.8,26.87,0,()=>k.canvas(canvas(720,440,(q,w,h)=>{const r=rng(3);q.fillStyle='#7a4a2a';q.fillRect(0,0,w,h);q.fillStyle='#2f6b52';q.fillRect(14,14,w-28,h-28);q.fillStyle='#f6f1df';q.font=`800 30px ${F}`;q.textAlign='center';q.fillText('NOTICE BOARD  सूचना पट्ट',w/2,50);['MESS TIMINGS','HOSTEL FEE','LEAVE FORM','ELECTRICITY','TT LEAGUE','SILENCE HOURS','CYCLE STICKERS','WATER SUPPLY','ROOM CHANGE','YOGA 6 AM'].forEach((t,i)=>paper(q,32+(i%5)*134,72+(i/5|0)*180,118,160,r,t))}),0,0,.01,1.85,1.13,{bg:1,far:40}));
  k.in(-1.02,g+1.75,29.5,-Math.PI/2,()=>k.canvas(canvas(420,300,(q,w,h)=>{q.fillStyle='#f7f2e4';q.fillRect(0,0,w,h);q.fillStyle='#23357f';q.fillRect(0,0,w,54);q.fillStyle='#fff';q.font=`800 28px ${F}`;q.textAlign='center';q.fillText('HOSTEL 8  BLOCK B',w/2,37);q.fillStyle='#2a2d34';q.textAlign='left';q.font=`600 22px ${F}`;['Visitors sign the register','Lights out in corridors at 11 pm','Keep the lawn clean','No cooking in rooms','Report leaks to the caretaker'].forEach((t,i)=>q.fillText((i+1)+'.  '+t,26,96+i*42,w-50))}),0,0,.01,1.2,.86,{bg:1,far:40}));
  k.in(3.1,g+2.35,26.83,Math.PI,()=>{k.sign('WASH ROOM',1.9,0,.02,1,.22,{bg:'#23357f',far:40});k.sign('READING ROOM',-1.9,0,.02,1.2,.22,{bg:'#23357f',far:40})});k.in(-10.95,g+2.45,28.8,Math.PI/2,()=>k.sign('WARDEN  वार्डन',0,0,.02,1.5,.26,{bg:'#23357f',far:40}));
  room(W,k,u,cu);
  const P=(x,y,z)=>k.world(x,y,z),Y=k.yaw;W.anchor('hostel.lobby',{pos:P(-7.2,g,29.4),face:Y+Math.PI});W.anchor('hostel.tt',{pos:P(-3.7,g,29.4),face:Y+Math.PI/2});W.anchor('hostel.carrom',{pos:P(-1.75,g,28.6),face:Y+Math.PI});W.anchor('hostel.roof',{pos:P(1.5,top,30.4),face:Y});const rf=P(1.5,top,30.2);
  W.addAct({id:'hostel-roof',title:'Hostel 8 rooftop',sub:'Up the stairs of block B, over the forecourt',pos:[rf[0],rf[2]],face:Y,y:rf[1]+.1});
  k.pop();lift(k.done(),.13)}
/** Room 112: two architecture students, one balcony. */
function room(W,k,u,cu){const x0=-20.9,x1=-17.1,z0=2.95,z1=8.37,WL='plaster#dfe6df',hx=-19;
  slab(k,x0,z0,x1,z1,u,cu-.1,'tile#d8d0c0');
  // openings of the balcony wall seen from inside (left = east)
  const op=[[hx+.66,.75,.95,1.4],[hx-.55,.95,0,2.12],[hx-1.7,.75,.95,1.4]].map(([a,b,c,d])=>({x:x1-a-b,y:c,w:b,h:d}));
  k.wall(WL,[x1,z1],[x0,z1],u,cu,op,{reveal:.21,solid:false});part(k,[x0,z1],[x0,z0],u,cu,[],{m:WL});part(k,[x1,z0],[x1,z1],u,cu,[],{m:WL});
  // what stays as it is; beds, bedding, wall paint, posters, lamps, curtains and the things on the table belong to js/life/myroom.js, because the visitor arranges them
  W.room112={M:k.M.clone(),u,cu,x0,x1,z0,z1,op,bed:[[-20.4,4.35],[-20.4,6.45]],desk:[-17.42,5.05],WL};for(const z of[4.35,6.45])k.collide(-20.85,z-.95,-19.95,z+.95,u,u+.5);
  k.prop('cupboard',-19.4,u,3.25,0);k.prop('desk',-17.42,u,5.05,-Math.PI/2);k.prop('chair',-18.05,u,5.05,Math.PI/2);k.prop('draftingtable',-17.62,u,7.1,-Math.PI/2);k.prop('stool',-18.45,u,7.1);k.prop('fan',-19,cu-.45,5.6);
  // wall shelf, books, bucket
  k.boxAB('wood#7a4e2c',-17.38,u+1.5,4.3,-17.12,u+1.53,5.8);{const r=rng(17),c=['#8c2f2b','#2f4f7a','#c9a24b','#3f6b4a','#d8d2c2','#5b3a63','#b4622d'];for(let z=4.34;z<5.7;){const w=.025+r()*.03,h=.19+r()*.09;k.boxAB('paint'+c[r()*7|0],-17.34,u+1.53,z,-17.16,u+1.53+h,z+w,{skip:'b'});z+=w+.003}}
  k.cyl('paint#2f63a8',-17.35,u,3.2,.13,.27,{r2:.15,seg:12,cap:false});
  // rolled sheets in a corner and a study model on the cupboard
  for(const[a,b]of[[-17.25,8.2],[-17.35,8.12],[-17.22,8.05]])k.bar('paint#efe9da',[a,u,b],[a-.06,u+1.05,b+.08],.035,8);
  k.in(-19.4,u+1.96,3.25,0,()=>{k.boxAB('wood#caa777',-.4,0,-.2,.3,.02,.2);for(const[a,b,w,h]of[[-.3,-.1,.12,.12],[-.12,.02,.16,.2],[.05,-.08,.1,.08],[-.28,.08,.1,.06]])k.boxAB('paint#f2efe6',a,.02,b,a+w,.02+h,b+w*.6)});
  k.in(-17.82,u+2.3,z0-.17,Math.PI,()=>k.sign('112',0,0,.02,.3,.16,{bg:'#f4f0e4',fg:'#7a2f1f',far:25}));
  const P=(x,z)=>k.world(x,u,z),Y=k.yaw,a=P(-18.75,5.9);W.anchor('hostel.bed',[{pos:P(-20.4,6.45),face:Y},{pos:P(-20.4,4.35),face:Y}]);W.anchor('hostel.desk',[{pos:P(-18.05,5.05),face:Y+Math.PI/2},{pos:P(-18.45,7.1),face:Y+Math.PI/2}]);
  W.addAct({id:'hostel-room',title:'Room 112, Hostel 8',sub:'Beds, desk, drafting board and a balcony',pos:[a[0],a[2]],face:Y,y:a[1]+.1})}
/** Mess hall of blocks A and B, after the user's photo. Drawn in the mess frame. */
/** ops: openings per side as [distance of the middle from the left end seen from outside, width, door]. */
export const HALL={x0:-8.5,x1:13.4,z0:-17.6,z1:-4.6,y:.3,c:4.95,ops:{W:[[2.2,1.8],[6.5,1.8],[10.8,1.8]],S:[[2.3,1.8],[6.7,1.8],[11.1,1.8],[15.6,1.5,1],[19.4,1.8]],N:[[2,1.8],[5,1.8],[8.4,1.2,1],[12.6,1.8],[16.4,1.8],[20,1.8]]}};
export function mess(W,fr){props(W);const k=new Kit(W,'ho8:mess',{at:[0,0],y:fr.base});k.level='inside';k.push(fr.M.o[0],0,fr.M.o[1],fr.M.r);const{x0,x1,z0,z1,y,c}=HALL,A=x0+.23,B=x1-.23,C=z0+.23,D=z1-.23,BM='plaster#f1ede4';
  k.lod('mid',()=>{k.flat('terrazzo#4a4943',box(A,C,B,D),y);k.flat(BM,box(A,C,B,D),c,{down:true})});k.floor((A+B)/2,(C+D)/2,B-A+.5,D-C+.5,y);const LN='paint#2c312f';for(let x=A+2.7;x<B;x+=2.7)k.quad(LN,[x,y+.004,D],[x+.02,y+.004,D],[x+.02,y+.004,C],[x,y+.004,C]);for(let z=C+2.5;z<D;z+=2.5)k.quad(LN,[A,y+.004,z+.02],[B,y+.004,z+.02],[B,y+.004,z],[A,y+.004,z]);
  const nx=9,nz=6,dp=.58;for(let i=1;i<nx;i++){const x=A+(B-A)*i/nx;k.boxAB(BM,x-.13,c-dp,C,x+.13,c,D,{skip:'tfk'})}for(let j=1;j<nz;j++){const z=C+(D-C)*j/nz;k.boxAB(BM,A,c-dp+.01,z-.13,B,c,z+.13,{skip:'tlr'})}k.boxAB(BM,A,c-dp,C,B,c,C+.13,{skip:'tk'});k.boxAB(BM,A,c-dp,D-.13,B,c,D,{skip:'tf'});k.boxAB(BM,A,c-dp,C,A+.13,c,D,{skip:'tl'});k.boxAB(BM,B-.13,c-dp,C,B,c,D,{skip:'tr'});
  for(const x of[A+(B-A)/3,A+(B-A)*2/3])for(const[z,s]of[[C,1],[D,-1]]){const a=Math.min(z,z+s*.28),b=Math.max(z,z+s*.28);k.boxAB(BM,x-.22,y,a,x+.22,c-dp,b,{skip:'tb'});k.collide(x-.22,a,x+.22,b,y,c)}for(const z of[C+(D-C)/3,C+(D-C)*2/3])k.boxAB(BM,A,y,z-.2,A+.25,c-dp,z+.2,{skip:'tbl'});
  const op=(l,at)=>l.map(([x,w,d])=>({x:at(x)-w/2,y:d?0:1.05,w,h:d?2.15:1.55}));k.wall(BM,[A,D],[A,C],y,c,op(HALL.ops.W,x=>D-z0-x),{solid:false,reveal:.2});k.wall(BM,[B,D],[A,D],y,c,op(HALL.ops.S,x=>B-x0-x),{solid:false,reveal:.2});k.wall(BM,[A,C],[B,C],y,c,op(HALL.ops.N,x=>x1-x-A),{solid:false,reveal:.2});
  // tiled dado, broken at the doors
  const dd=(a,b)=>k.onWall(a,b,y,(q,L)=>{q.quad('tile#b7ab95',[0,0,.012],[L,0,.012],[L,1.02,.012],[0,1.02,.012]);q.boxAB('tile#8f8069',0,1.02,0,L,1.05,.02,{skip:'kb'})});dd([A,D],[A,C]);dd([A,C],[4.38,C]);dd([5.62,C],[B,C]);dd([B,D],[7.87,D]);dd([6.33,D],[A,D]);
  k.wall(BM,[B,C],[B,D],y,c,[{x:9.6,y:0,w:1.1,h:2.15,win:{glass:'paint#5d6a6c',frame:'steel#c9ccca',mull:1}},{x:2.2,y:1.05,w:4.6,h:1.15}],{solid:true,reveal:.2});k.quad('plaster#8d8778',[B+.2,y+1,C+2],[B+.2,y+1,C+7],[B+.2,y+2.3,C+7],[B+.2,y+2.3,C+2]);
  // curtains
  const cu=canvas(128,128,q=>{q.fillStyle='#e3b23c';q.fillRect(0,0,128,128);q.fillStyle='#d9622b';for(let i=0;i<4;i++)for(let j=0;j<4;j++){q.beginPath();q.arc(16+i*32+(j%2)*16,16+j*32,8,0,7);q.fill()}q.fillStyle='#8c2f2b';for(let i=0;i<4;i++)for(let j=0;j<4;j++)q.fillRect(13+i*32+(j%2)*16,13+j*32,6,6);const g=q.createLinearGradient(0,0,128,0);for(let i=0;i<=8;i++)g.addColorStop(i/8,i%2?'rgba(60,20,0,.28)':'rgba(255,240,200,.12)');q.fillStyle=g;q.fillRect(0,0,128,128)}),L=[];
  for(const[x,z,ry,w]of fr.wins)for(const s of[-1,1])L.push([x+Math.cos(ry)*s*w*.42,y+.86,z-Math.sin(ry)*s*w*.42,ry,w*.38,1.95,1.2,2.4]);panels(k,cu,L,{far:75,rough:.95,glow:.1});for(const[x,z,ry,w]of fr.wins)k.in(x,y+2.83,z,ry,()=>k.bar('steel#c9b27a',[-w*.64,0,.03],[w*.64,0,.03],.014,6));
  // tables: two banks with a middle aisle
  const seats=[],yaw=k.yaw;for(let i=0;i<6;i++){const x=-6.7+i*2.05;for(const z of[-15.95,-13.52,-8.68,-6.25]){k.prop('messtable',x,y,z,Math.PI/2);for(const a of[-.85,-.28,.28,.85])for(const s of[-.68,.68])seats.push({pos:k.world(x+s,y,z-a),face:yaw+(s>0?-Math.PI/2:Math.PI/2)})}}
  const r=rng(8);for(let i=0;i<16;i++){const t=seats[r()*seats.length|0];W.props.put('ho_thali',t.pos[0]+Math.sin(t.face)*.45,t.pos[1]+.78,t.pos[2]+Math.cos(t.face)*.45,t.face)}
  for(let i=0;i<4;i++)for(const z of[-15,-11.1,-7.2])k.prop('fan',-6.2+i*5.1,c-dp-.55,z,i);for(let i=0;i<3;i++)for(const z of[-14.2,-8])k.prop('tubelight',-4.5+i*5.5,c-dp-.07,z);
  // serving line
  k.boxAB('steel#c6caca',10.35,y,-15.6,11.1,y+.86,-8.4,{top:'steel#dfe2e2'});k.collide(10.35,-15.6,11.1,-8.4,y,y+1);k.boxAB('steel#d9dcdc',10.15,y+.62,-15.6,10.35,y+.65,-8.4);for(const z of[-14.6,-12.7,-10.8])k.in(10.72,y+.87,z,-Math.PI/2,()=>k.prop('ho_tray',0,0,0));k.prop('ho_plates',10.7,y+.87,-9.3,.2);k.prop('ho_plates',10.7,y+.87,-8.8,0);for(const z of[-15.55,-12.1,-8.5])k.boxAB('steel#b9bcbc',11,y+.86,z-.02,11.04,y+1.45,z+.02);k.quad('glassClear#d6e6ea',[10.75,y+1.45,-15.5],[10.98,y+1.02,-15.5],[10.98,y+1.02,-8.5],[10.75,y+1.45,-8.5]);
  for(const[z,s]of[[-15,1],[-14.1,.85],[-13.2,1.1]])k.prop('ho_pot',12.6,y,z,0,{s,solid:[.7,.7,.6]});k.boxAB('steel#c6caca',12.25,y,-7.2,13.1,y+.85,-5.2);k.collide(12.25,-7.2,13.1,-5.2,y,y+.9);k.prop('ho_pot',12.68,y+.85,-6.6,0,{s:.7});k.prop('ho_pot',12.68,y+.85,-5.7,0,{s:.6});k.prop('watercooler',9.6,y,-5.2,Math.PI);k.prop('dustbin',8.3,y,-17.05,0);
  k.in(B-.02,y+3,-13.1,-Math.PI/2,()=>k.canvas(canvas(960,300,(q,w,h)=>{const F="'Hanken Grotesk','Noto Sans Devanagari',Arial";q.fillStyle='#23392f';q.fillRect(0,0,w,h);q.strokeStyle='#7a4e2c';q.lineWidth=14;q.strokeRect(0,0,w,h);q.fillStyle='#f3efe0';q.font=`800 38px ${F}`;q.textAlign='center';q.fillText('आज का मेन्यू   TODAY',w/2,58);q.textAlign='left';q.font=`600 29px ${F}`;[['Breakfast','Poha, jalebi, chai'],['Lunch','Dal tadka, aloo gobhi, rice, roti, dahi'],['Snacks','Samosa, chai'],['Dinner','Paneer, dal, jeera rice, roti, kheer']].forEach((t,i)=>{q.fillStyle='#e3b23c';q.fillText(t[0],50,112+i*46);q.fillStyle='#f3efe0';q.fillText(t[1],240,112+i*46,w-280)})}),0,0,.03,3.4,1.06,{bg:1,far:60}));
  k.boxAB('paint#efece4',-3.6,y+1.35,D-.14,-3.1,y+1.95,D,{skip:'f'});
  const cs=[];for(const z of[-14.6,-12.7,-10.8])cs.push({pos:k.world(9.75,y,z),face:yaw+Math.PI/2});W.anchor('mess.counter',cs);W.anchor('mess.seats',seats);k.pop();lift(k.done(),.3)}
