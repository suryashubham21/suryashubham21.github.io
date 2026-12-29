// MANIT Sports Complex: white block with cyan bands in front, twin sheet-roofed halls behind (blue half east, grey half west),
// the detached blue vault, and all playing fields. Local frame: x = west, z = north (the entrance faces +z), origin (60, 480).
import {Kit} from '../core/kit.js';
import {rng} from '../core/util.js';
import {wS,wN,wE,wW,lin} from './sp_util.js';
import {hallProps} from './sp_hall.js';
import {buildGrounds,sportProps} from './sp_ground.js';
const PI=Math.PI,F=.45,WH='plaster#f4f2ec',CY='paint#38a6d4',CYD='paint#2b8fbd',FR='paint#eef0ef',GL='glass#3b5a6b',GREEN='plaster#5f9f80',CREAM='plaster#efeadc';
/** Circles [x, z, radius] to keep free of trees around the entrance, the approach and the courts. */
export const NO_TREES=[[52,428,17],[54,405,9],[54,385,8],[54,365,8],[54,345,8],[54,327,9],[78,429,5],[159,415,23],[121,410,20],[171,355,31],[78,548,24],[116,745,18]];
export default async function build(W){(W.noTrees||(W.noTrees=[])).push(...NO_TREES);
  sportProps(W);hallProps(W);const A=buildGrounds(W);W.claim('b3','b116');
  const k=new Kit(W,'sportscomplex',{at:[60,480],rot:PI,y:533.53});
  shell(k);halls(k);frontRooms(k);roofs(k);vault(k);
  const T=hallFittings(k);k.done();
  W.anchor('tt',T.tt);W.anchor('badminton',T.bad);W.anchor('gym',T.gym);W.anchor('tennis',A.tennis);W.anchor('basketball',A.basketball);W.anchor('volleyball',A.volleyball);W.anchor('football',A.football);W.anchor('cricket',A.cricket);W.anchor('track',A.track);
  const S='https://www.manit.ac.in/history';
  W.addPlace({id:'sports-complex',name:'Sports Complex',cat:'sports',pos:[55.5,425],face:0,r:45,text:'White block with cyan window bands, and behind it a double hall whose roof is half sky blue, half grey. Inside are badminton courts with green walls, table tennis and a gym.',facts:[['Opened','by 2013'],['Inside','badminton, table tennis, gym']],src:[S]});
  W.addPlace({id:'tennis-courts',name:'Tennis courts',cat:'sports',pos:[146,356],face:PI/2,r:30,text:'Two blue courts on a pale green surround, just south of the department blocks.'});
  W.addPlace({id:'basketball-court',name:'Basketball court',cat:'sports',pos:[143.5,410],face:PI/2,r:28,text:'Full-size open court with a red border, between the tennis courts and the sports complex.'});
  W.addPlace({id:'football-ground',name:'Football ground',cat:'sports',pos:[21,407],face:-PI/2,r:40,text:'The big grass pitch west of the sports complex road.'});
  W.addPlace({id:'athletics-track',name:'Athletics track',cat:'sports',pos:[-97,581],face:-.86,r:50,text:'An oval track around a green infield, on the way to the lake road.',facts:[['Oval','about 160 m by 80 m']]});
  W.addPlace({id:'cricket-ground',name:'Cricket ground',cat:'sports',pos:[108,751],face:-.764,r:50,text:'A round ground about 165 m across. From the air it shows as a light green ring around a darker middle.',facts:[['Across','about 165 m']]});
  W.addAct({id:'visit-sports',title:'Walk into the sports complex',sub:'Badminton hall, table tennis and gym',pos:[55.3,436],face:0});
}
// ---------------------------------------------------------------- outer walls and their openings
function shell(k){
  // plinth
  const pl='stone#8d8a84';k.prism(pl,[[-9.05,36.25],[25.35,36.25],[25.35,15],[29.55,15],[29.55,-50.05],[-5.8,-50.05],[-5.8,-38.05],[-31.85,-38.05],[-31.85,1],[-33.65,1],[-33.65,15.05],[-9.05,15.05]],-.9,F,{cap:false});
  // ---- front block, two storeys. 10 bays of 3.43 m; the left three have single windows, the rest a ribbon
  const x0=-9,x1=25.3,zf=36.2,n=10,b=(x1-x0)/n,top=9.55,win=(x,w,y,h,m=3)=>({x,y,w,h,win:{frame:FR,glass:GL,mull:m,trans:[.68],fw:.06}});
  const L0=x1-x0,BL='plaster#2f9dcc',HD='sheet#5d8c86',ops=[],hood=(x,y,w,d=.62)=>{k.quad(HD,[x-.12,y-.3,d],[x+w+.12,y-.3,d],[x+w+.12,y+.1,.02],[x-.12,y+.1,.02]);k.quad('sheet#3f5f5b',[x+w+.12,y-.33,d],[x-.12,y-.33,d],[x-.12,y+.07,.02],[x+w+.12,y+.07,.02]);k.lod('mid',()=>{for(const q of[x,x+w])k.bar('paint#4b5358',[q,y-.75,.02],[q,y-.28,d-.05],.014,4)})};
  for(let i=0;i<3;i++){ops.push(win(i*b+.5,b-1,.95,1.15,3),win(i*b+.42,b-.84,4.75,1.5,3),win(i*b+.42,b-.84,7.35,.85,3))}for(let i=5;i<10;i++)ops.push(win(i*b+.75,1.9,2.55,.62,2),win(i*b+.75,1.9,7.75,.6,2));ops.push(win(3*b+1.1,2*b-2.2,4.75,1.9,4));
  ops.push({x:3*b+.9,y:-.02,w:2*b-1.8,h:2.77,void:true});wS(k,WH,x0,x1,zf,F,top,ops,{inner:CREAM,t:.3});
  k.in(x0,0,zf,0,()=>{const TH=16.1,t0=3*b,t1=5*b;k.boxAB(WH,-.05,top-.05,-.32,L0+.05,11.0,.02,{});k.boxAB('concrete#d9d4c8',-.1,11.0,-.4,L0+.1,11.1,.1);
    k.boxAB(WH,t0,F+4.2,.0,t0+1.0,TH,.42,{skip:'k'});k.boxAB(WH,t1-1.0,F+4.2,0,t1,TH,.42,{skip:'k'});for(const[a,c]of[[F+4.2,F+4.7],[F+6.7,F+7.3],[F+8.4,F+9.5],[F+11.5,F+12.4],[F+14.6,TH]])k.boxAB(WH,t0+1.0,a,0,t1-1.0,c,.42,{skip:'klr'});for(const[a,c]of[[F+7.3,F+8.4],[F+12.4,F+14.6]])k.boxAB(BL,t0+1.0,a,0,t1-1.0,c,.36,{skip:'klrtb'});k.boxAB(GL,t0+1.0,F+9.5,0,t1-1.0,F+11.5,.3,{skip:'klrtb'});k.lod('mid',()=>{for(let i=0;i<=4;i++){const x=t0+1+(t1-t0-2)*i/4;k.boxAB(FR,x-.03,F+9.5,.3,x+.03,F+11.5,.35)}k.boxAB(FR,t0+1,F+10.45,.3,t1-1,F+10.52,.35)});
    k.boxAB(WH,t0,top-.05,-6.5,t1,TH,0,{skip:'f'});k.boxAB('concrete#d9d4c8',t0-.1,TH,-6.6,t1+.1,TH+.14,.5);
    for(let i=0;i<3;i++){k.boxAB(BL,i*b+.42,F+3.3,0,(i+1)*b-.42,F+4.62,.05,{skip:'k'});hood(i*b+.42,F+8.35,b-.84);if(i===0)hood(i*b+.42,F+6.4,b-.84)}
    for(let i=5;i<10;i++){k.boxAB(BL,i*b+.36,F+4.05,0,(i+1)*b-.36,F+6.35,.05,{skip:'k'});k.boxAB(BL,i*b+.42,F+.3,0,(i+1)*b-.42,F+2.15,.05,{skip:'k'});hood(i*b+.75,F+3.3,1.9);hood(i*b+.75,F+8.5,1.9);k.boxAB('plaster#dcd9d0',i*b-.03,F,0,i*b+.03,10.9,.03,{skip:'kb'});if(i%2===0)k.lod('mid',()=>{k.boxAB('paint#dcdad3',i*b+2.7,F+2.45,.04,i*b+3.35,F+2.95,.36);k.boxAB('paint#c9a58a',i*b+2.82,F+2.5,.36,i*b+3.2,F+2.9,.37)})}
    k.lod('mid',()=>{const W2='plaster#eef3f5',fig=(x,p)=>{const y=F+.42;for(const[a,c,r]of p)k.bar(W2,[x+a[0],y+a[1],.075],[x+c[0],y+c[1],.075],r,5);const h=p.h;k.cyl(W2,x+h[0],y+h[1]-.09,.07,.09,.18,{seg:8})};const A=[[[0,.55],[.05,1.0],.07],[[0,.55],[-.28,.25],.045],[[-.28,.25],[-.45,.02],.04],[[0,.55],[.24,.3],.045],[[.24,.3],[.2,.02],.04],[[.05,.98],[.36,1.2],.035],[[.05,.98],[-.24,.86],.035]];A.h=[.1,1.2];const B2=[[[0,.6],[-.05,1.05],.07],[[0,.6],[.1,.3],.045],[[.1,.3],[.02,.02],.04],[[0,.6],[-.3,.5],.045],[[-.3,.5],[-.5,.62],.04],[[-.05,1.03],[.3,1.28],.035],[[.3,1.28],[.42,1.5],.03],[[-.05,1.03],[-.3,1.12],.035]];B2.h=[-.04,1.26];for(let i=5;i<10;i++)fig((i+.5)*b,i%2?A:B2)});
    k.boxAB('plaster#eef0ee',t1+.5,F+8.85,.03,t1+4.6,F+10.05,.07,{skip:'k'});k.sign(['खेल परिसर','SPORTS COMPLEX'],t1+2.75,F+9.45,.09,3.6,1.05,{bg:null,fg:'#1f3f5c',size:.8,weight:800,far:260});k.cyl('paint#2a86b8',t1+.95,F+9.2,.05,.3,.5,{seg:14})});
  // side walls of the front block
  const side=(L,m)=>{const o=[];for(let i=0;i<m;i++)for(const f of[0,1])o.push(win(L*(i+.5)/m-1.25,2.5,f*4.2+1.05,1.95,3));return o};
  wE(k,WH,15,zf,x1,F,top,side(zf-15,5),{inner:CREAM});wW(k,WH,15.05,zf,x0,F,top,side(zf-15.05,5),{inner:CREAM});
  for(const[x,z,ry]of[[x1,zf,PI/2],[x0,15,-PI/2]])k.in(x,0,z,ry,()=>{const L=21.2;k.boxAB(CY,.2,F+3.42,0,L-.2,F+4.98,.06,{skip:'k'});k.boxAB(CY,.2,F+7.42,0,L-.2,F+7.95,.06,{skip:'k'});for(let i=0;i<=5;i++)k.boxAB(WH,L*i/5-.15,F,0,L*i/5+.15,8.95,.2,{skip:'kb'});k.boxAB(WH,-.1,8.95,-.05,L+.1,9.15,.3)});
  // ---- cross block between front and halls (flat roof at the same height)
  const cb=(L,m,w=2.2)=>{const o=[];for(let i=0;i<m;i++)for(const f of[0,1])o.push(win(L*(i+.5)/m-w/2,w,f*4.2+1.25,1.6,2));return o};
  wS(k,WH,-33.6,-9,15,F,top,cb(24.6,6).filter(o=>o.x>5||o.y>2),{inner:CREAM});wS(k,WH,25.3,29.3,15,F,top,cb(4,1));wW(k,WH,1,15,-33.6,F,top,cb(14,3));wE(k,WH,1,15,29.3,F,top,cb(14,3));wN(k,WH,-33.6,-31.8,1,F,top,[]);
  k.boxAB(CY,-28,F+3.42,15,-9,F+4.7,15.06,{skip:'k'});for(let i=0;i<=5;i++)k.boxAB(WH,-28.6+i*3.9,F,15,-28.3+i*3.9,8.95,15.2,{skip:'kb'});k.boxAB(WH,-33.7,8.95,14.9,-9,9.15,15.3);k.in(-33.6,0,1,-PI/2,()=>{k.boxAB(CY,.2,F+3.42,0,13.8,F+4.7,.06,{skip:'k'});k.boxAB(WH,-.1,8.95,-.05,14.1,9.15,.3)});k.in(29.3,0,15,PI/2,()=>{k.boxAB(CY,.2,F+3.42,0,13.8,F+4.7,.06,{skip:'k'});k.boxAB(WH,-.1,8.95,-.05,14.1,9.15,.3)});
  // rounded bay at the north-east corner
  const bay=[];for(let i=0;i<=12;i++){const a=PI-i/12*PI;bay.push([-31.1+Math.cos(a)*2.45,15+Math.sin(a)*2.9])}for(let i=0;i<12;i++){const a=bay[i],c=bay[i+1];k.wall(WH,a,c,F,5.6,i%2?[{x:.12,y:.9,w:Math.hypot(c[0]-a[0],c[1]-a[1])-.24,h:3.1,win:{frame:FR,glass:GL,mull:1,trans:2}}]:[],{})}
  for(let r=0;r<3;r++){const R=[1.06,.8,.42,0],Y=[5.6,6.15,6.5,6.62];for(let i=0;i<12;i++){const p=(j,s,y)=>[-31.1+(bay[j][0]+31.1)*s,y,15+(bay[j][1]-15)*s];if(R[r+1])k.quad(WH,p(i,R[r],Y[r]),p(i+1,R[r],Y[r]),p(i+1,R[r+1],Y[r+1]),p(i,R[r+1],Y[r+1]));else k.tri(WH,p(i,R[r],Y[r]),p(i+1,R[r],Y[r]),[-31.1,Y[3],15])}}
  // ---- entrance porch
  k.boxAB('concrete#cfc7b8',.6,-.6,zf,8.9,F,41.4,{top:'granite#b9b2a6',skip:'k'});k.floor(4.75,38.8,8.3,5.2,F);k.stair('granite#a9a296',4.75,-.02,42.29,8.3,3,{rise:F/3+.006,run:.3});
  k.poly('granite#b9b2a6',[[8.95,-.03,41.4],[10.6,-.03,41.4],[10.6,F,36.6],[8.95,F,36.6]],[[0,0],[1.6,0],[1.6,5],[0,5]]);k.ramp(9.78,39,1.65,4.8,0,F);k.boxAB('concrete#cfc7b8',10.6,-.6,36.2,10.75,F+.1,41.4);k.boxAB('granite#b9b2a6',8.9,-.4,36.2,10.7,F,36.6);k.floor(9.8,36.4,1.8,.5,F);
  k.rail([10.68,36.7],[10.68,41.4],F-.2,{h:1,m:'steel#c9ccce',style:'rails'});k.rail([8.9,37],[8.9,41.3],F,{h:.95,m:'steel#c9ccce',style:'rails'});k.rail([.65,41.3],[.65,36.3],F,{h:.95,m:'steel#c9ccce',style:'rails'});
  k.boxAB(WH,.2,3.72,zf,9.3,4.05,41.9);k.boxAB(CY,.14,3.66,41.86,9.36,4.12,41.98);k.boxAB(CY,.14,3.66,zf+.3,.24,4.12,41.9);k.boxAB(CY,9.26,3.66,zf+.3,9.36,4.12,41.9);for(const x of[1.3,8.2])k.cyl(WH,x,F,41,.2,3.3,{seg:16,solid:true});
  k.boxAB('plaster#f7f6f2',.7,4.12,41.3,8.8,5.52,41.45);k.sign(['मैनिट खेल परिसर','MANIT SPORTS COMPLEX'],4.75,4.82,41.47,7.8,1.25,{bg:'#f7f6f2',fg:'#17457c',sizes:[.66,.74]});for(const x of[1.2,4.75,8.3])k.beam(WH,[x,4.1,40.6],[x,5.4,41.3],.07,.07);
  // glazed screen beside the open doors
  k.lod('mid',()=>{const y=F,z=zf-.2,a=x0+3*b+.9,e=x0+5*b-.9;for(const[p,q]of[[a,a+1.05],[e-1.05,e]]){k.quad('glassClear#cfe3e8',[p,y,z],[q,y,z],[q,y+2.72,z],[p,y+2.72,z]);k.boxAB(FR,p,y,z-.03,p+.06,y+2.72,z+.03);k.boxAB(FR,q-.06,y,z-.03,q,y+2.72,z+.03);k.boxAB(FR,p,y,z-.03,q,y+.08,z+.03)}k.boxAB(FR,a,y+2.3,z-.03,e,y+2.38,z+.03);for(const[p,s]of[[a+1.05,-1],[e-1.05,1]]){k.push(p,y,z,s*1.25);const w=s<0?1:-1;k.quad('glassClear#cfe3e8',[Math.min(0,w),0,0],[Math.max(0,w),0,0],[Math.max(0,w),2.25,0],[Math.min(0,w),2.25,0]);k.boxAB(FR,Math.min(0,w),0,-.025,Math.max(0,w),.1,.025);k.boxAB(FR,Math.min(0,w),2.18,-.025,Math.max(0,w),2.26,.025);k.boxAB(FR,w>0?.95:-1,0,-.025,w>0?1:-.95,2.25,.025);k.boxAB('steel#c9ccce',w>0?.84:-.88,.8,.02,w>0?.88:-.84,1.4,.07);k.pop()}});
  for(const s of[0,1])k.collide(s?x0+5*b-1.95:x0+3*b+.9,zf-.3,s?x0+5*b-.9:x0+3*b+1.95,zf-.1,F,F+2.7);
  // planters and small things in front
  for(const x of[-7.5,-4.5,-1.6,12.4,15.6,18.8,22])k.prop('flowerpot',x,-.02,37.4,0,{s:1.35});k.prop('dustbin',-.6,-.02,40.4);k.prop('bench',-5.2,-.05,40.2,PI);k.prop('bench',14,-.05,40.2,PI);k.prop('bench',19,-.05,40.2,PI);
  for(const[x,z,ry]of[[-9.2,19,-PI/2],[-9.2,27,-PI/2],[25.6,30,PI/2],[25.6,22,PI/2]])k.in(x,F+3.05,z,ry,()=>k.prop('sp_acunit',0,-.1,.05,0));
}
// ---------------------------------------------------------------- the two halls
function halls(k){
  const win=(x,w,y,h,m=3)=>({x,y,w,h,win:{frame:FR,glass:GL,mull:m,trans:2,fw:.06}}),hi=(L,m,y)=>Array.from({length:m},(_,i)=>win(L*(i+.5)/m-(L/m-1.1)/2,L/m-1.1,y,2.3,4)),SP=7;
  // wall towards the lobby: doors below, viewing gallery above, clerestory with white fins over the flat roof
  const gal=[];for(const x of[-4.6,1.2,7])gal.push({x:x+5.8,y:4.16,w:5,h:2.7});
  wS(k,CREAM,-5.8,29.5,1,F,8.7,[{x:8.8,y:-.02,w:4,h:2.72,void:true},...gal],{inner:GREEN,t:.3});wS(k,CREAM,-31.8,-5.8,1,F,8.7,[{x:20.3,y:-.02,w:3,h:2.62,void:true},{x:20.2,y:4.16,w:5,h:2.7}],{inner:CREAM,t:.3});
  const cl=(x0,x1,e)=>{wS(k,WH,x0,x1,1,8.7,e,[{x:.5,y:.75,w:x1-x0-1,h:e-8.7-1.25}],{inner:'plaster#f1efe8',t:.3,solid:false});k.quad(GL,[x0+.5,9.45,.86],[x1-.5,9.45,.86],[x1-.5,e-.5,.86],[x0+.5,e-.5,.86]);const m=Math.round((x1-x0)/1.36);for(let i=0;i<=m;i++){const x=x0+(x1-x0)*i/m;k.boxAB(WH,x-.3,8.7,1,x+.3,e,1.5,{skip:'b'})}k.boxAB(WH,x0-.1,e-.35,.9,x1+.1,e+.05,1.62)};
  cl(-5.8,29.5,13.6);cl(-31.8,-5.8,12.8);
  // west wall (grey hall)
  const out=(L,x,z,ry,e,m)=>k.in(x,0,z,ry,()=>{for(let i=0;i<=m;i++)k.boxAB(WH,L*i/m-.25,-.6,0,L*i/m+.25,e-.05,.3,{skip:'kb'});for(let i=0;i<m;i++)for(let j=0;j<3;j++){if(j===0&&(i%4===0||i===m-2))continue;k.boxAB('plaster#2f9dcc',L*i/m+.38,F+.35+j*2.55,0,L*(i+1)/m-.38,F+2.55+j*2.55,.05,{skip:'k'})}k.boxAB(WH,0,F+7.75,0,L,F+7.95,.12,{skip:'klr'});k.boxAB('stone#8d8a84',0,-.6,0,L,F+.02,.04,{skip:'klrb'})});
  wE(k,WH,-50,1,29.5,F,SP,[{x:4,y:0,w:2.2,h:2.5,door:{m:'paint#4c6f86',leaves:2}},{x:42,y:0,w:2.2,h:2.5,door:{m:'paint#4c6f86',leaves:2}}],{inner:GREEN});wE(k,WH,-50,1,29.5,SP,13.6,hi(51,9,2),{inner:'plaster#f1efe8'});out(51,29.5,1,PI/2,13.6,9);
  k.tri(WH,[29.5,13.6,1],[29.5,13.6,-50],[29.5,14.9,-24.5]);k.tri('plaster#f1efe8',[29.27,13.6,-50],[29.27,13.6,1],[29.27,14.9,-24.5]);
  // back wall
  wN(k,WH,-5.8,29.5,-50,F,SP,[{x:16.5,y:0,w:2.2,h:2.5,door:{m:'paint#4c6f86',leaves:2}}],{inner:GREEN});wN(k,WH,-5.8,29.5,-50,SP,13.6,hi(35.3,6,2),{inner:'plaster#f1efe8'});out(35.3,29.5,-50,PI,13.6,6);
  // wall between the halls; its south end is an outside wall
  wW(k,CREAM,-38,1,-5.8,F,13.6,[],{inner:GREEN,t:.3});wW(k,WH,-50,-38,-5.8,F,13.6,[win(4.4,3.2,9,2.3)],{inner:GREEN,t:.3});k.tri(WH,[-5.8,13.6,-50],[-5.8,13.6,1],[-5.8,14.9,-24.5]);k.tri('plaster#f1efe8',[-5.5,13.6,1],[-5.5,13.6,-50],[-5.5,14.9,-24.5]);
  // east hall
  wW(k,WH,-38,1,-31.8,F,SP,[{x:19,y:0,w:2,h:2.4,door:{m:'paint#4c6f86',leaves:2}}],{inner:CREAM});wW(k,WH,-38,1,-31.8,SP,12.8,hi(39,7,1.6),{inner:'plaster#f1efe8'});out(39,-31.8,-38,-PI/2,12.8,7);k.tri(WH,[-31.8,12.8,-38],[-31.8,12.8,1],[-31.8,13.7,-18.5]);k.tri('plaster#f1efe8',[-31.57,12.8,1],[-31.57,12.8,-38],[-31.57,13.7,-18.5]);
  wN(k,WH,-31.8,-5.8,-38,F,SP,[],{inner:CREAM});wN(k,WH,-31.8,-5.8,-38,SP,12.8,hi(26,5,1.6),{inner:'plaster#f1efe8'});out(26,-5.8,-38,PI,12.8,5);
  // low store in the corner behind
  const st='plaster#eeebe2';k.prism(st,[[-14,-51.5],[-5.85,-51.5],[-5.85,-38.05],[-14,-38.05]],-.8,4.4,{cap:false,solid:true});k.flat('plasterOld#f2ecdd',[[-14,-51.5],[-5.8,-51.5],[-5.8,-38],[-14,-38]],4.2);k.boxAB(CY,-14.1,4.05,-51.6,-5.7,4.42,-51.5);k.boxAB(CY,-14.1,4.05,-51.5,-14,4.42,-38.3);k.in(-14,0,-44.5,-PI/2,()=>{k.in(-1,.05,.02,0,()=>k.door(2,2.5,{m:'paint#4c6f86',leaves:2}));k.boxAB(WH,-1.5,2.7,0,1.5,2.82,.8)});for(const z of[-41,-48.5])k.in(-14,1.5,z,-PI/2,()=>k.in(-.7,0,.02,0,()=>k.window(1.4,1.2,{frame:FR,bars:5,hood:true,out:.02})));
  // steps at the outside doors, downpipes
  for(const z of[-4.1,-42.1])k.boxAB('concrete#bdb3a1',29.5,-.6,z-1.5,30.9,F-.15,z+1.5);k.boxAB('concrete#bdb3a1',9.3,-.6,-51.2,13.5,F-.15,-50);k.lod('mid',()=>{for(const z of[-10.5,-27.5,-44.5])k.bar('paint#d7d9d8',[29.68,-.2,z],[29.68,13.5,z],.07,6);for(const z of[-30,-13])k.bar('paint#d7d9d8',[-32,-.2,z],[-32,12.7,z],.07,6)});
  // floors
  k.flat('wood#cba274',[[-5.5,.7],[29.3,.7],[29.3,-49.8],[-5.5,-49.8]],F);k.floor(11.9,-24.55,34.9,50.6,F);k.flat('court#46607e',[[-31.6,.7],[-6,.7],[-6,-19],[-31.6,-19]],F);k.flat('court#2d3033',[[-31.6,-19],[-6,-19],[-6,-37.8],[-31.6,-37.8]],F);k.floor(-18.8,-18.5,25.8,38.8,F);
}
function roofs(k){
  const roof=(c,u,x0,x1,z0,z1,e,r,lap)=>{const zm=(z0+z1)/2;for(const[a,b]of[[z1,1],[z0,-1]]){const z=a+b*lap,y=e-lap*(r-e)/(z1-zm),p=[[x0,y,z],[x1,y,z],[x1,r,zm],[x0,r,zm]];const q=b>0?p:[p[1],p[0],p[3],p[2]];k.quad(c,...q.map(v=>[v[0],v[1]+.14,v[2]]));k.quad(u,...[q[1],q[0],q[3],q[2]]);k.boxAB('paint#dfe3e3',x0,y-.18,z-.02-(b>0?0:.16),x1,y+.12,z+.02+(b>0?.16:0))}
    k.boxAB(c,x0,r+.08,zm-.35,x1,r+.2,zm+.35);for(const x of[x0,x1])for(const[a,b]of[[z1,1],[z0,-1]])k.beam('paint#e6e9e8',[x,r+.05,zm],[x,e+.05-lap*(r-e)/(z1-zm),a+b*lap],.12,.32)};
  roof('sheet#d9dcd9','sheet#c9d2d4',-6,29.8,-50,1,13.65,14.95,.7);roof('sheet:roofBlue','sheet#a9cfdd',-32.2,-5.85,-38,1,12.85,13.75,.7);
  // turbine vents on the ridges
  k.lod('mid',()=>{for(const x of[0,8,16,24])k.cyl('steel#c9ced0',x,15.1,-24.5,.3,.55,{seg:10,r2:.22});for(const x of[-26,-18,-10])k.cyl('steel#c9ced0',x,13.9,-18.5,.3,.55,{seg:10,r2:.22})});
  // flat roof over the front and cross block
  const P=[[-9,36.2],[25.3,36.2],[25.3,15],[29.3,15],[29.3,1.55],[-33.6,1.55],[-33.6,15],[-9,15]];k.flat('plasterOld#fbf5e6',P,8.7);k.flat('plaster#f0ede2',P,8.28,{down:true});
  // inner faces of the parapets
  const pw='plaster#ece8dc',q=(b,a)=>k.quad(pw,[a[0],8.7,a[1]],[b[0],8.7,b[1]],[b[0],9.55,b[1]],[a[0],9.55,a[1]]),I=[[-8.75,35.95],[25.05,35.95],[25.05,14.75],[29.05,14.75],[29.05,1.55],[-33.35,1.55],[-33.35,14.75],[-8.75,14.75]],O=P;
  for(let i=0;i<8;i++){if(i===4)continue;const j=(i+1)%8;q(I[i],I[j]);k.poly(pw,[[O[i][0],9.55,O[i][1]],[O[j][0],9.55,O[j][1]],[I[j][0],9.55,I[j][1]],[I[i][0],9.55,I[i][1]]],[[0,0],[1,0],[1,1],[0,1]],[0,1,0])}
  // solar array, tanks, cooling units, stair head: the dark square and clutter seen from the air
  k.in(9,8.7,26,0,()=>{for(let i=0;i<3;i++){const z=-2.2+i*2.2;k.quad('solar#1c2a3e',[-3,.35,z+.9],[3,.35,z+.9],[3,1.15,z-.8],[-3,1.15,z-.8]);k.quad('paint#9aa0a3',[3,.33,z+.9],[-3,.33,z+.9],[-3,1.13,z-.8],[3,1.13,z-.8]);for(const x of[-2.6,0,2.6]){k.bar('paint#9aa0a3',[x,0,z-.7],[x,1.1,z-.7],.03,5);k.bar('paint#9aa0a3',[x,0,z+.8],[x,.35,z+.8],.03,5)}}});
  k.boxAB('plaster#efece3',-6.5,8.7,17,-2.6,11.2,21.2);k.boxAB(CYD,-6.7,11.2,16.8,-2.4,11.36,21.4);k.in(-4.6,8.75,21.22,0,()=>k.in(-.5,0,0,0,()=>k.door(1,2.05,{m:'paint#4c6f86'})));
  for(const[x,z]of[[20.5,6],[22,6],[20.5,7.6],[22,7.6],[-30,6]])k.prop('sp_tank',x,8.7,z,0,{s:1.15});for(const[x,z,r]of[[24.3,11,0],[25.6,11,0],[26.9,11,0],[17,13,.4],[18.4,13.1,.4],[21,30,1.57],[21,31.4,1.57],[21,32.8,1.57],[-14,12,0],[-16,12,0]])k.prop('sp_acunit',x,8.7,z,r);
  k.lod('mid',()=>{k.bar('paint#d7d9d8',[19.6,8.85,6.8],[-29,8.85,6.8],.04,5);k.bar('paint#d7d9d8',[19.6,8.85,6.8],[19.6,8.85,34],.04,5)});
}
// ---------------------------------------------------------------- lobby, trophies, gallery
function frontRooms(k){
  const IN='plaster#f3efe3',DD='plaster#7fb6cf',o=(x,m='wood#7b4a2a',l)=>({x,y:0,w:l||1.05,h:2.15,door:{m}});
  // foyer x -2.1..11.6, z 15..35.9
  k.flat('tile#e4dac8',[[-9,35.9],[25.3,35.9],[25.3,15],[-9,15]],F);k.flat('tile#e4dac8',[[-12,15],[14,15],[14,.7],[-12,.7]],F);k.floor(4.7,25.6,13.8,21.3,F);k.floor(1,7.9,26,14.6,F);
  k.lod('inside',()=>{
    for(let i=0;i<4;i++)k.quad('granite#8f2f2a',[2.1,F+.004,34-i*4.6],[7.3,F+.004,34-i*4.6],[7.3,F+.004,33.85-i*4.6],[2.1,F+.004,33.85-i*4.6]);
    k.flat('plaster#f6f4ee',[[-2.1,35.9],[11.6,35.9],[11.6,15],[-2.1,15]],F+3.5,{down:true});for(const z of[18.5,23,27.5,32])for(const x of[1,4.75,8.5])k.prop('tubelight',x,F+3.42,z,0)});
  wE(k,IN,15.15,35.9,-2.1,F,F+3.5,[o(4),o(13)],{t:.15});wW(k,IN,15.15,35.9,11.6,F,F+3.5,[o(4),o(13)],{t:.15});
  wS(k,IN,-12,14,15,F,8.28,[{x:14,y:-.02,w:6.6,h:3.02,void:true}],{inner:IN,t:.15});
  k.lod('inside',()=>{// dado colour, trophies on the left
    for(const[x,s]of[[-2.09,1],[11.59,-1]])k.quad(DD,...(s>0?[[x,F,35.9],[x,F,15.2],[x,F+1.05,15.2],[x,F+1.05,35.9]]:[[x,F,15.2],[x,F,35.9],[x,F+1.05,35.9],[x,F+1.05,15.2]]));
    k.in(-2.05,F,0,PI/2,()=>{for(const x of[-31.2,-26.8,-19.2])k.prop('sp_trophycase',x,0,.28,0);k.sign(['SPORTS OFFICE'],-31.1,2.42,.02,1.2,.2,{bg:'#27458f',size:.62});k.sign(['FIRST AID'],-22.1,2.42,.02,1.2,.2,{bg:'#27458f',size:.62})});
    const cup=(x,z,y,i)=>k.prop(i%3===2?'sp_shield':'sp_cup',x,y,z,PI/2,{s:i%2?1.15:.95});for(const zc of[31.2,26.8,19.2])for(const[r,y]of[[0,F+.5],[1,F+1.064],[2,F+1.634]])for(let i=0;i<5;i++)cup(-1.78,zc-1.15+i*.57,y,i+r);
  });
  // reception desk and pictures on the other wall
  k.lod('inside',()=>{k.boxAB('wood#7b4a2a',8.6,F,29,9.3,F+1.05,32.4,{solid:true});k.boxAB('granite#3a3d40',8.5,F+1.05,28.9,9.4,F+1.1,32.5);k.prop('chair',10.3,F,30.7,-PI/2);k.prop('fan',4.75,F+3.4,20.7);k.prop('fan',4.75,F+3.4,29.7);k.prop('bench',10.9,F,21.8,-PI/2);k.prop('bench',10.9,F,18.6,-PI/2);k.prop('watercooler',-11.3,F,12.6,PI/2);k.prop('flowerpot',-1.5,F,34.9,0,{s:1.3});k.prop('flowerpot',11,F,34.9,0,{s:1.3});k.prop('dustbin',10.9,F,33.6);
    k.in(11.5,F,0,-PI/2,()=>{for(let i=0;i<4;i++)teamPhoto(k,21.8+i*1.6,1.85,.02,i);k.sign(['PHYSIOTHERAPY'],19.7,2.42,.02,1.2,.2,{bg:'#27458f',size:.62});k.sign(['EQUIPMENT'],28.7,2.42,.02,1.2,.2,{bg:'#27458f',size:.62});for(let i=0;i<3;i++)teamPhoto(k,30.4+i*1.6,1.9,.02,i+5)})});
  // lobby and gallery
  const g=F+4.16;k.boxAB('concrete#e9e4d8',-12,g-.24,1,14,g,6.6,{top:'tile#e4dac8'});k.floor(1,3.8,26,5.6,g);k.stair('granite#c9c0b0',12.35,F,13.2,2.5,26,{rise:.16,run:.2538});k.rail([-12,6.6],[11.05,6.6],g,{h:1.05,m:'steel#c9ccce',style:'rails'});
  k.lod('inside',()=>{for(let i=0;i<14;i++){const z=13.2-i*.5077,y=F+i*.32;k.boxAB('steel#c9ccce',11.06,y,z-.02,11.1,y+1,z+.02)}k.beam('steel#c9ccce',[11.08,F+1.1,13.2],[11.08,g+1.1,6.6],.05,.05);k.beam('steel#c9ccce',[11.08,F+.6,13.2],[11.08,g+.6,6.6],.03,.03)});k.collide(11.02,6.7,11.14,13.1,F,g+1);
  wE(k,IN,1,15,-12,F,8.28,[o(3.2),o(9.4)],{t:.2});wW(k,IN,1,15,14,F,8.28,[o(9.4)],{t:.2});
  k.lod('inside',()=>{k.in(-11.98,F,0,PI/2,()=>{k.sign(["WOMEN'S CHANGING ROOM"],-11.3,2.4,.02,1.7,.22,{bg:'#8b2b45',size:.6});k.sign(['STORE'],-5.1,2.4,.02,1,.22,{bg:'#27458f',size:.6})});k.in(13.98,F,0,-PI/2,()=>k.sign(["MEN'S CHANGING ROOM"],10.9,2.4,.02,1.7,.22,{bg:'#27458f',size:.6}));
    k.in(5,F+3.05,1.02,0,()=>k.sign(['BADMINTON HALL'],0,.25,0,3.4,.42,{bg:'#17457c',size:.62}));k.in(-10,F+3.05,1.02,0,()=>k.sign(['TABLE TENNIS  |  GYM'],0,.25,0,3.4,.42,{bg:'#17457c',size:.6}));
    k.in(-3.5,F+1.8,14.82,PI,()=>notice(k));k.prop('bench',-6.5,F,14.3,PI);for(const x of[-8,-2,4,10])k.prop('tubelight',x,F+3.86,3.8,0);for(const x of[-8,0,8])k.prop('sp_highbay',x,7.2,10.6,0);for(const x of[-7,1,9])k.prop('bench',x,g,5.7,PI)});
  // rails in the gallery openings (hall side)
  for(const x of[-4.6,1.2,7,-11.6])k.rail([x,.85],[x+5,.85],g,{h:1.05,m:'steel#c9ccce',style:'rails',solid:false});
}
/** A framed team photograph: simple coloured figures in two rows. */
function teamPhoto(k,x,y,z,seed){const r=rng(77+seed),c=document.createElement('canvas');c.width=240;c.height=160;const g=c.getContext('2d');g.fillStyle='#d8d4c6';g.fillRect(0,0,240,160);g.fillStyle='#7f9a63';g.fillRect(14,96,212,36);g.fillStyle='#b9cfe0';g.fillRect(14,14,212,82);const kit=['#1f4f94','#b3262a','#2d7a4a','#e3a92e'][seed%4];for(let row=0;row<2;row++)for(let i=0;i<(row?7:6);i++){const X=(row?34:48)+i*28.5,Y=row?88:62;g.fillStyle=kit;g.fillRect(X-9,Y,18,26);g.fillStyle=row?'#f3f1ea':kit;g.fillRect(X-9,Y+24,18,row?12:16);g.fillStyle=['#8a5a3c','#a87250','#6e4630'][r()*3|0];g.beginPath();g.arc(X,Y-7,7,0,7);g.fill();g.fillStyle='#1d1713';g.beginPath();g.arc(X,Y-9.5,7,Math.PI,0);g.fill()}g.fillStyle='#333';g.font='600 13px Arial';g.textAlign='center';g.fillText(['FOOTBALL TEAM','BADMINTON TEAM','CRICKET TEAM','ATHLETICS TEAM'][seed%4],120,149);k.boxAB('wood#4a2f1b',x-.64,y-.44,z-.01,x+.64,y+.44,z+.02);k.canvas(c,x,y,z+.025,1.18,.78,{bg:true,far:45})}
function notice(k){k.boxAB('wood#6b4427',-1.25,-.65,0,1.25,.65,.03);k.quad('fabric#2f6b4c',[-1.18,-.58,.035],[1.18,-.58,.035],[1.18,.58,.035],[-1.18,.58,.035]);const r=rng(5);for(let i=0;i<9;i++){const x=-.95+(i%5)*.46,y=i<5?.26:-.28,c=['paint#f6f3e8','paint#fbe9a8','paint#cfe4f0','paint#f3c9c0'][r()*4|0];k.quad(c,[x-.15,y-.2,.04],[x+.15,y-.2,.04],[x+.15,y+.2,.04],[x-.15,y+.2,.04]);for(let j=0;j<4;j++){const e=x+.11-r()*.08;k.quad('paint#5c6066',[x-.11,y+.1-j*.07,.043],[e,y+.1-j*.07,.043],[e,y+.12-j*.07,.043],[x-.11,y+.12-j*.07,.043])}}}
// ---------------------------------------------------------------- what is inside the halls
function hallFittings(k){const T={tt:[],bad:[],gym:[]},at=(x,z,f,e)=>({pos:k.world(x,F,z),face:k.yaw+f,...e});
  // badminton: six courts, running north-south
  for(const x of[1.4,11.9,22.4])for(const z of[-12,-28.6]){k.prop('sp_badcourt',x,F,z);k.prop('sp_badnet',x,F+.01,z);T.bad.push(at(x,z,0,{w:6.1,l:13.4}))}
  k.lod('inside',()=>{
    trusses(k,-5.5,29.2,-49.7,.7,11.9,13.4,14.7,6);trusses(k,-31.5,-6.1,-37.7,.7,11.3,12.6,13.5,5);
    for(const x of[1.4,11.9,22.4])for(const z of[-6,-18,-30,-42])k.prop('sp_highbay',x,10.7,z);for(const x of[-26,-18.8,-11.6])for(const z of[-6,-14,-26,-33])k.prop('sp_highbay',x,10.2,z);
    // stepped stand along the south wall
    const c='concrete#c9c2b4';for(let i=0;i<6;i++)k.boxAB(c,-1.5,F,-49.7+i*.95,25.5,F+.4*(6-i),-49.7+(i+1)*.95,{skip:'kb'});
    for(let i=0;i<6;i++){const z=-49.7+(i+.5)*.95,y=F+.4*(6-i);for(let j=0;j<20;j++)if(j!==6&&j!==13)k.boxAB(['paint#2a6fb5','paint#e8b030'][(i>>1)%2],-1+j*1.33,y,z-.4,.1+j*1.33,y+.05,z+.05)}
    // wall graphics and scoreboard
    k.in(11.9,F+5.2,-49.68,0,()=>{k.boxAB('paint#17457c',-7.6,.1,-.06,7.6,2.3,.25);k.sign(['MANIT BHOPAL','PLAY FAIR, PLAY HARD'],0,1.2,.27,14.6,2,{bg:'#17457c',fg:'#f7f6f0',sizes:[.86,.5],weight:800})});
    k.in(29.2,F,-12,-PI/2,()=>{k.boxAB('paint#1c2024',-1.6,3.2,0,1.6,4.6,.1);k.sign(['SCORE','00 : 00'],0,3.9,.11,3,1.25,{fg:'#ff8a3a',sizes:[.55,.95],glow:.7})});
    for(const x of[1.4,11.9,22.4])for(const s of[-1,1])k.prop('bench',x+s*1.2,F,-20.3,PI/2*s);
    k.quad('paint#f3f1ea',[-5.48,F+2.4,.68],[-5.48,F+2.4,-48.3],[-5.48,F+2.48,-48.3],[-5.48,F+2.48,.68])});
  for(let i=0;i<6;i++)k.floor(12,-49.7+(i+.5)*.95,27,.95,F+.4*(6-i));k.collide(-1.6,-49.7,-1.4,-44,F,F+2.4);k.collide(25.4,-49.7,25.6,-44,F,F+2.4);
  // table tennis: eight tables on the blue floor
  const cx=[-28,-21.9,-15.8,-9.7];for(const x of cx)for(const z of[-5.2,-13.4]){k.prop('sp_ttable',x,F,z);T.tt.push(at(x,z,0))}
  for(const x of cx)for(const d of[-1.5,0,1.5])k.prop('sp_barrier',x+d,F,-9.3);for(const x of[-24.95,-18.85,-12.75])for(const z of[-3.2,-5,-6.8,-11.6,-13.4,-15.2])k.prop('sp_barrier',x,F,z,PI/2);
  for(const z of[-5,-9,-13])k.prop('bench',-30.9,F,z,PI/2);
  // glass screen between table tennis and gym, 3 m opening
  k.lod('inside',()=>{const z=-19;for(const[a,b]of[[-31.5,-20.3],[-17.3,-6.1]]){k.boxAB('plaster#d0672a',a,F,z-.08,b,F+.9,z+.08);const m=Math.round((b-a)/2.2);for(let i=0;i<m;i++){const p=a+(b-a)*i/m,q=a+(b-a)*(i+1)/m;k.quad('glassClear#cfe3e8',[p,F+.9,z],[q,F+.9,z],[q,F+2.6,z],[p,F+2.6,z]);k.quad('glassClear#cfe3e8',[q,F+.9,z],[p,F+.9,z],[p,F+2.6,z],[q,F+2.6,z]);k.boxAB('paint#3b4045',p-.03,F+.9,z-.04,p+.03,F+2.6,z+.04)}k.boxAB('paint#3b4045',a,F+2.56,z-.05,b,F+2.66,z+.05);k.collide(a,z-.08,b,z+.08,F,F+2.6)}
    k.boxAB('paint#3b4045',-20.3,F+2.56,z-.05,-17.3,F+2.66,z+.05);k.in(-18.8,F+2.95,z,0,()=>k.sign(['GYM'],0,0,.03,1.6,.5,{bg:'#d0672a',size:.72}));
    // mirror wall and orange / brown panels
    k.quad('steel#e4eaec',[-29,F+.35,-37.72],[-10,F+.35,-37.72],[-10,F+2.55,-37.72],[-29,F+2.55,-37.72]);for(let i=0;i<=8;i++)k.boxAB('paint#3b4045',-29+i*2.375-.015,F+.35,-37.73,-29+i*2.375+.015,F+2.55,-37.7);
    for(let i=0;i<8;i++){const x=-31.2+i*3.15;k.boxAB(i%2?'plaster#d0672a':'plaster#7c4a2c',x,F+2.9,-37.74,x+3,F+5.2,-37.68)}for(let i=0;i<5;i++){const z=-37.2+i*3.6;k.boxAB(i%2?'plaster#7c4a2c':'plaster#d0672a',-31.56,F+.1,z,-31.5,F+2.6,z+3.4);k.boxAB(i%2?'plaster#d0672a':'plaster#7c4a2c',-6.1,F+.1,z,-6.04,F+2.6,z+3.4)}});
  const G=(n,x,z,r,use,dx=0,dz=0)=>{k.prop(n,x,F,z,r);if(use){const c=Math.cos(r),s=Math.sin(r);T.gym.push({kind:use,...at(x+dx*c+dz*s,z-dx*s+dz*c,r)})}};
  for(let i=0;i<5;i++)G('sp_treadmill',-29.9,-21.5-i*1.55,-PI/2,'treadmill');for(let i=0;i<3;i++)G('sp_bike',-29.8,-30.2-i*1.3,-PI/2,'bike');
  for(const x of[-23.5,-19.8])G('sp_benchpress',x,-28.5,0,'bench',0,1);for(const x of[-25.2,-21.4])G('sp_rack',x,-34.4,PI,'squat',0,1.2);for(const x of[-17.2,-13.4])G('sp_dumbbells',x,-37,0,'dumbbells',0,1);G('sp_multigym',-7.3,-24,-PI/2,'cable',0,1);G('sp_multigym',-7.3,-28,-PI/2,'cable',0,1);for(let i=0;i<4;i++)G('sp_mat',-14.8+i*2.1,-32.5,PI/2,i?'':'mat');
  k.prop('watercooler',-6.8,F,-20.4,-PI/2);k.prop('sp_locker',-6.5,F,-34,-PI/2);k.prop('sp_locker',-6.5,F,-35.3,-PI/2);k.prop('bench',-6.8,F,-31.4,-PI/2);
  return T}
function trusses(k,x0,x1,z0,z1,yb,ye,yr,n){const c='paint#d5dadb',zm=(z0+z1)/2,m=14;for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n,top=z=>ye+(yr-ye)*(1-Math.abs(z-zm)/(z1-zm));k.beam(c,[x,yb,z1],[x,yb,z0],.16,.16);k.beam(c,[x,top(z1),z1],[x,yr,zm],.16,.18);k.beam(c,[x,yr,zm],[x,top(z0),z0],.16,.18);for(let j=0;j<m;j++){const a=z0+(z1-z0)*j/m,b=z0+(z1-z0)*(j+1)/m,h=(a+b)/2;k.beam(c,[x,yb,a],[x,top(h)-.05,h],.07,.07);k.beam(c,[x,top(h)-.05,h],[x,yb,b],.07,.07)}for(const z of[z0+.12,z1-.12])k.boxAB('plaster#eceade',x-.25,F,z-.12,x+.25,yb,z+.12)}
  for(let j=1;j<14;j++){const z=z0+(z1-z0)*j/14,y=ye+(yr-ye)*(1-Math.abs(z-zm)/(z1-zm))+.08;k.boxAB(c,x0,y-.05,z-.04,x1,y+.05,z+.04,{skip:'lr'})}}
// ---------------------------------------------------------------- the detached blue vault to the south-east (b116)
function vault(k){const x0=-35.2,x1=-1.2,z0=-81,z1=-59.2,y=.52,e=5.3,r=2.7,n=12,zm=(z0+z1)/2,hw=(z1-z0)/2+.6,b='sheet:roofBlue',u='sheet#9ccbdf',st='paint#e3e7e8';
  k.boxAB('concrete#b9b0a0',x0,-.5,z0,x1,y,z1,{top:'concrete#c3bbab'});k.floor((x0+x1)/2,zm,x1-x0,z1-z0,y);k.boxAB('concrete#b9b0a0',-13.1,-.5,z1,-1.2,y,-55.2,{top:'concrete#c3bbab'});k.floor(-7.15,-57.2,11.9,4,y);k.boxAB('concrete#aaa191',-9,-.4,-55.2,-5,y-.26,-54.5);k.floor(-7,-54.85,4,.7,y-.26);
  const P=i=>{const a=PI*(i/n),t=-Math.cos(a);return[y+e+r*Math.sin(a)*(.92+.08*Math.sin(a)),zm-t*hw]};for(let i=0;i<n;i++){const[ya,za]=P(i),[yb,zb]=P(i+1);k.quad(b,[x0-.6,ya+.06,za],[x1+.6,ya+.06,za],[x1+.6,yb+.06,zb],[x0-.6,yb+.06,zb]);k.quad(u,[x1+.6,ya,za],[x0-.6,ya,za],[x0-.6,yb,zb],[x1+.6,yb,zb])}
  const rt=P(n/2)[0];k.boxAB('sheet#2f86ad',x0-.6,rt+.05,zm-.3,x1+.6,rt+.2,zm+.3);
  const m=6;for(let j=0;j<=m;j++){const x=x0+.4+(x1-x0-.8)*j/m;for(const z of[z0+.3,z1-.3]){k.cyl(st,x,y,z,.11,e+.1,{seg:10,solid:true});k.box('concrete#a9a294',x,y,z,.5,.3,.5)}for(let i=0;i<n;i++){const A=P(i),B=P(i+1);k.beam(st,[x,A[0]-.12,A[1]],[x,B[0]-.12,B[1]],.1,.14)}k.lod('mid',()=>{k.beam(st,[x,y+e,z0+.3],[x,y+e,z1-.3],.08,.08);for(let i=2;i<n-1;i+=2){const A=P(i);k.bar(st,[x,y+e,A[1]],[x,A[0]-.12,A[1]],.03,5)}})}
  for(const z of[z0+.3,z1-.3])k.beam(st,[x0,y+e,z],[x1,y+e,z],.12,.16);
  // lean-to over the notch
  k.quad(b,[-13.6,y+4.3,-54.6],[-.7,y+4.3,-54.6],[-.7,y+5.15,-59.2],[-13.6,y+5.15,-59.2]);k.quad(u,[-.7,y+4.25,-54.6],[-13.6,y+4.25,-54.6],[-13.6,y+5.1,-59.2],[-.7,y+5.1,-59.2]);for(const x of[-12.8,-7.2,-1.6])k.cyl(st,x,y,-55.5,.08,3.95,{seg:8,solid:true});
  // practice mats in two colours, benches, low light fittings
  k.boxAB('court#2f62ad',-24.7,y,-75.1,-11.7,y+.035,-65.1);k.boxAB('court#c4512f',-23.7,y+.004,-74.1,-12.7,y+.04,-66.1);k.lod('mid',()=>{const L=(a,b2,c,d)=>k.quad('paint#f6f6f2',[a,y+.043,d],[c,y+.043,d],[c,y+.043,b2],[a,y+.043,b2]);L(-18.24,-74.1,-18.16,-66.1);for(const s of[-1,1]){L(-18.2+s*3.75-.03,-74.1,-18.2+s*3.75+.03,-66.1);L(-18.2+s*4.75-.03,-74.1,-18.2+s*4.75+.03,-66.1)}});
  for(const x of[-31,-27,-8,-4])k.prop('bench',x,y,z0+1.4,0);for(const x of[-28,-18.2,-8.4])for(const z of[-65,-75])k.prop('sp_highbay',x,y+e-.2,z);
}
