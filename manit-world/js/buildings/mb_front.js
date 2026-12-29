// Main Building: the tall entrance block with its porch, jaali stair window, lettering, foyer, stair, upper lobby and the corridor to the court.
// Local frame: x to the right along the front (0..12), z towards someone standing in front, y up. Measured from four photographs.
import {Kit} from '../core/kit.js';
import {rng} from '../core/util.js';
import {C,fq,tuft,hedgeRow} from './mb_util.js';
import {canvas,relief,arcText,pinup,noticeAtlas,DEV,SERIF,SANS} from './mb_draw.js';
const FC='plaster#f8f4ea',SIDE='plaster#ece7dc',RED='plaster#bd4b40',WHITE='paint#f4f2ec',F=.45;
/** inward or outward quads on the planes x = const */
const px=(k,m,x,z0,z1,y0,y1,s)=>k.poly(m,s>0?[[x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1]]:[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]],s>0?[[-z1,y0],[-z0,y0],[-z0,y1],[-z1,y1]]:[[z0,y0],[z1,y0],[z1,y1],[z0,y1]],[s,0,0]);
const back=(k,m,x0,y0,x1,y1,z)=>k.poly(m,[[x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z]],[[x1,y0],[x0,y0],[x0,y1],[x1,y1]],[0,0,-1]);
/** White lattice of crossing ribs with small rings of relief at the knots. */
export function jaali(k,m,x0,y0,x1,y1,z,s=.4,w=.068,d=.1){const W=x1-x0,H=y1-y0;for(const dir of[1,-1]){const n=Math.ceil((W+H)/s);for(let i=0;i<n;i++){const c=(i+.5)*s;let a=[c,0],b=[c-H,H];if(a[0]>W)a=[W,c-W];if(b[0]<0)b=[0,c];if(a[1]>=H||b[1]<=0)continue;const f=p=>dir>0?p:[W-p[0],p[1]];const A=f(a),B=f(b),l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/l*w/2,ny=(B[0]-A[0])/l*w/2,zz=z+(dir>0?0:.012);
    const q=[[x0+A[0]-nx,y0+A[1]-ny],[x0+B[0]-nx,y0+B[1]-ny],[x0+B[0]+nx,y0+B[1]+ny],[x0+A[0]+nx,y0+A[1]+ny]],P=(i,zz)=>[q[i][0],q[i][1],zz];const o=(q[1][0]-q[0][0])*(q[3][1]-q[0][1])-(q[1][1]-q[0][1])*(q[3][0]-q[0][0])>0?[0,1,2,3]:[3,2,1,0];
    k.quad(m,...o.map(i=>P(i,zz+d/2)));k.quad(m,...[...o].reverse().map(i=>P(i,zz-d/2)));for(const[i,j]of[[o[0],o[1]],[o[2],o[3]]])k.quad(m,P(i,zz-d/2),P(j,zz-d/2),P(j,zz+d/2),P(i,zz+d/2))}}
  k.boxAB(m,x0,y0,z-d/2,x1,y0+.05,z+d/2+.01,{skip:'lr'});k.boxAB(m,x0,y1-.05,z-d/2,x1,y1,z+d/2+.01,{skip:'lr'});k.boxAB(m,x0,y0,z-d/2,x0+.05,y1,z+d/2+.01,{skip:'tb'});k.boxAB(m,x1-.05,y0,z-d/2,x1,y1,z+d/2+.01,{skip:'tb'})}
function lettering(k){const X0=.3,X1=7.5,Y0=7.2,Y1=12.2,S=130,ink='#2f211a';const c=canvas((X1-X0)*S,(Y1-Y0)*S,g=>{const X=x=>(x-X0)*S,Y=y=>(Y1-y)*S;g.fillStyle=ink;g.textBaseline='middle';g.textAlign='center';const fit=(t,x,y,w,px,f)=>{g.font=`${f.includes('Deva')?700:700} ${px}px ${f}`;const m=g.measureText(t).width;g.save();g.translate(X(x),Y(y));g.scale(w*S/m,1);g.lineWidth=3;g.lineJoin='round';g.strokeStyle=ink;g.strokeText(t,0,0);g.fillText(t,0,0);g.restore()};
    fit('मौलाना आज़ाद राष्ट्रीय प्रौद्योगिकी संस्थान',3.88,11.72,6.72,64,DEV);fit('भोपाल',3.88,10.95,1.18,58,DEV);fit('MAULANA AZAD',3.88,10.38,3.62,60,SERIF);fit('BHOPAL',3.86,7.5,1.62,58,SERIF);
    g.font=`700 60px ${SERIF}`;arcText(g,'NATIONAL INSTITUTE OF TECHNOLOGY',X(3.9),Y(6.12),3.72*S,Math.PI*1.5-1.13,Math.PI*1.5+1.13,.76,3)});relief(k,c,(X0+X1)/2,(Y0+Y1)/2,0,X1-X0,Y1-Y0,{depth:.06,far:650});
  // plain disc in the colours of the emblem
  const d=canvas(256,256,g=>{const R=(r,f)=>{g.fillStyle=f;g.beginPath();g.arc(128,128,r,0,7);g.fill()};R(127,'#c9a12c');R(116,'#e6cf6a');R(108,'#1b8fc4');R(84,'#4fb6dd');R(52,'#1a6f9f')});
  k.cyl('paint#c9a12c',3.86,8.38,.06,.01,.01,{seg:3});const m=new k.W.THREE.MeshStandardMaterial({map:new k.W.THREE.CanvasTexture(d),roughness:.6});m.map.colorSpace='srgb';const q=new k.W.THREE.Mesh(new k.W.THREE.CylinderGeometry(.6,.6,.07,36),[new k.W.THREE.MeshStandardMaterial({color:'#b8922a',roughness:.6}),m,m]);q.rotation.x=Math.PI/2;q.position.set(3.86,8.78,.035);q.updateMatrix();k.add(q,600)}
export function front(W,y,A){W.props.define('mb_lamp',q=>{q.cyl('paint#c3c7c5',0,0,0,.05,3.5,{seg:7,r2:.04});q.cyl('paint#8d9294',0,3.5,0,.05,.08,{seg:8,r2:.19});q.cyl('lamp#fff0cf',0,3.58,0,.17,.1,{seg:10});q.cyl('paint#d8c56a',0,3.68,0,.24,.1,{seg:10,r2:.06})},{far:260,solid:[.16,.16,3]});const k=new Kit(W,'mb:front',{at:[27.7,-45.2],rot:-Math.PI/2,y}),L=(m,...a)=>fq(k,m,...a);
  // ---- blank wall, recess, edges
  const U=3.74,T=13.4,RL=7.79,RR=11.41,RT=12.85,RB=4.62;L(FC,0,U,RL,T,0);L(FC,RR,U,12,T,0);L(FC,RL,RT,RR,T,0);L(FC,RL,U,RR,RB,0);
  k.lod('mid',()=>{k.boxAB(FC,-.05,T-.09,-.3,12.05,T+.03,.05,{skip:'k'});for(const x of[-.05,11.93])k.boxAB(FC,x,U,-.02,x+.12,T-.09,.05,{skip:'ktb'});k.boxAB(FC,RL-.1,RT,0,RR+.1,RT+.1,.05,{skip:'k'});k.boxAB(FC,RL-.1,RB,0,RL,RT,.05,{skip:'ktb'});k.boxAB(FC,RR,RB,0,RR+.1,RT,.05,{skip:'ktb'})});
  px(k,FC,RL,-1.35,0,RB,RT,1);px(k,FC,RR,-1.35,0,RB,RT,-1);k.quad(FC,[RL,RT,-1.35],[RR,RT,-1.35],[RR,RT,0],[RL,RT,0]);k.quad(FC,[RL,RB,0],[RR,RB,0],[RR,RB,-1.35],[RL,RB,-1.35]);
  // red frame inside the recess
  const Z=-1.05,ZB=-1.3,bx=(m,a,b,c,d,z0=ZB,z1=Z,o={})=>k.boxAB(m,a,b,z0,c,d,z1,o);bx(RED,RL,9.78,RR,10.38);bx(RED,RL,5.83,RR,6.44);bx(RED,RL,12.6,RR,RT);bx(RED,RL,RB,RR,4.74);for(const[a,b]of[[8.77,8.99],[9.96,10.18]]){bx(RED,a,10.38,b,12.6);bx(RED,a,6.44,b,9.78)}
  k.lod('mid',()=>{const J=(a,b,c,d)=>jaali(k,WHITE,a,b,c,d,-1.14);J(RL,10.38,8.77,12.6);J(10.18,10.38,RR,12.6);J(RL,6.44,8.77,9.78);J(10.18,6.44,RR,9.78);J(RL,4.74,RR,5.83)});
  // tall windows, white frames, little balconies
  for(const[y0,y1,tr]of[[10.5,12.6,[.38,.72]],[6.56,9.78,[.27,.52,.8]]]){const x0=8.99,x1=9.96,w=x1-x0,h=y1-y0,z=-1.22;if(y0>9){k.quad('paint#e6e8ea',[x0,y0,z-.012],[x1,y0,z-.012],[x1,y0+h*.4,z-.012],[x0,y0+h*.4,z-.012]);k.quad('glass#20282e',[x0,y0+h*.4,z-.012],[x1,y0+h*.4,z-.012],[x1,y1,z-.012],[x0,y1,z-.012])}else k.quad('paint#b7cfd2',[x0,y0,z-.012],[x1,y0,z-.012],[x1,y1,z-.012],[x0,y1,z-.012]);
    k.lod('mid',()=>{for(const a of[x0,(x0+x1)/2-.03,x1-.06])k.boxAB(WHITE,a,y0,z,a+.06,y1,z+.06,{skip:'k'});for(const t of[0,...tr,1]){const yy=y0+(h-.06)*t;k.boxAB(WHITE,x0,yy,z,x1,yy+.06,z+.055,{skip:'k'})}});
    k.boxAB(RED,8.74,y0-.34,-1.05,10.22,y0-.1,-.38,{top:'concrete#d9d0bf'});k.lod('fine',()=>{const yy=y0-.1,m='paint#4b4441',z1=-.42;for(const[a,b,c,d]of[[8.78,-1.05,8.78,z1],[8.78,z1,10.18,z1],[10.18,z1,10.18,-1.05]]){for(const h of[.12,.86])k.bar(m,[a,yy+h,b],[c,yy+h,d],.016,5);const n=Math.round(Math.hypot(c-a,d-b)/.13);for(let i=0;i<=n;i++)k.bar(m,[a+(c-a)*i/n,yy,b+(d-b)*i/n],[a+(c-a)*i/n,yy+.86,b+(d-b)*i/n],.009,4)}})}
  // ---- sides of the box, roof edge, roof
  px(k,SIDE,12,-8.7,0,U,T,1);px(k,SIDE,0,-8.7,0,U,T,-1);
  k.lod('mid',()=>{for(const z of[-2.2,-4.35,-6.5])k.boxAB('plaster#cfc7b4',12,U,z-.02,12.012,T-.3,z+.02,{skip:'ltb'});k.boxAB(SIDE,12,T-.12,-8.7,12.06,T+.03,.05,{skip:'l'});k.boxAB(SIDE,-.06,T-.12,-8.7,0,T+.03,.05,{skip:'r'});
    k.boxAB('glass#2d3840',12,10.6,-8.55,12.03,11.6,-7.75,{skip:'l'});k.boxAB(C.hood,12,11.66,-8.6,12.4,11.76,-7.7,{skip:'l'});
    for(const y0 of[5.7,9.7])for(const z of[-2.4,-4.9,-7.2]){k.boxAB('glass#2d3840',-.03,y0,z-.7,0,y0+1.3,z+.7,{skip:'r'});for(const a of[-.7,-.03,.64])k.boxAB(C.frame,-.05,y0,z+a,0,y0+1.3,z+a+.06,{skip:'r'});k.boxAB(C.hood,-.42,y0+1.36,z-.8,0,y0+1.46,z+.8,{skip:'r'})}});
  k.flat('roofdeck#8a8178',[[0,0],[12,0],[12,-8.7],[0,-8.7]],12.5);back(k,SIDE,0,12.5,12,T,-.25);k.quad(FC,[0,T,0],[12,T,0],[12,T,-.25],[0,T,-.25]);for(const[x,s]of[[.22,1],[11.78,-1]]){px(k,SIDE,x,-8.7,0,12.5,T,s);k.quad(SIDE,[x-.24+(s<0?.22:0),T,0],[x+(s<0?.24:.02)-(s<0?.02:0),T,0],[x+(s<0?.22:.02),T,-8.7],[x-.24+(s<0?.22:0),T,-8.7])}
  // chimney, tank house, dish, lattice mast with guys
  k.boxAB(FC,7.34,12.5,-.75,7.84,14.65,-.3,{skip:'b'});k.boxAB(FC,9.1,12.5,-1.9,10.5,14.05,-.7,{skip:'b'});k.boxAB(FC,11.1,T,-.5,11.45,13.82,-.2,{skip:'b'});k.boxAB(FC,1.9,T,-.35,2.3,13.55,-.1,{skip:'b'});
  k.lod('mid',()=>{k.bar('paint#7b8084',[7.59,14.65,-.5],[7.59,15.7,-.5],.02,5);k.cyl('paint#26282a',9.9,14.05,-1.2,.45,.1,{seg:12});k.cyl('paint#dcd9d0',2.6,12.5,-2.2,.55,1.1,{seg:12});
    const M='paint#b9bec0',mx=6.05,mz=-3.6,a=.17,H=23,b0=12.5,leg=[[a,a],[-a,a],[0,-a]];for(const[u,v]of leg)k.bar(M,[mx+u,b0,mz+v],[mx+u*.7,H,mz+v*.7],.022,4);const n=15;for(let i=0;i<n;i++){const y0=b0+(H-b0)*i/n,y1=b0+(H-b0)*(i+1)/n;for(let j=0;j<3;j++){const p=leg[(j+i)%3],q=leg[(j+i+1)%3];k.bar(M,[mx+p[0]*.85,y0,mz+p[1]*.85],[mx+q[0]*.85,y1,mz+q[1]*.85],.011,3)}}
    k.bar('paint#6e7478',[mx,H,mz],[mx,H+1.6,mz],.02,4);for(const[u,v]of[[.4,-.3],[11.6,-.3],[11.6,-16],[.4,-16]])for(const h of[17.5,21.5])k.bar('paint#54585a',[mx,h,mz],[u,T,v],.011,3)});
  // ---- porch: slab, tapering upstands on top, piers, plinth and steps
  k.boxAB(FC,-.15,U,0,12.15,4.1,5.4);k.lod('mid',()=>{k.boxAB(FC,-.2,4.02,-.02,12.2,4.14,5.46,{skip:'k'});k.boxAB(SIDE,.5,U-.05,.5,11.5,U,4.9,{skip:'t'});for(const x of[1.12,4.22,7.36,10.45]){const w=.32,a=[x,4.1,.0],q=3.2;px(k,FC,x,0,0,4.1,4.1,1);k.poly(FC,[[x+w,4.1,0],[x+w,4.42,0],[x+w,4.1,q]],[[0,0],[0,.3],[q,0]],[1,0,0]);k.poly(FC,[[x,4.1,0],[x,4.1,q],[x,4.42,0]],[[0,0],[q,0],[0,.3]],[-1,0,0]);k.quad(FC,[x,4.1,q],[x+w,4.1,q],[x+w,4.42,0],[x,4.42,0])}k.boxAB('paint#1f2224',4.0,4.14,1.2,4.5,4.4,1.5)});
  k.lod('fine',()=>{for(const x of[2.8,5.9,9])for(const z of[1.2,3.8])k.boxAB('lamp#fff3da',x-.6,U-.1,z-.06,x+.6,U-.05,z+.06,{skip:'t'})});
  for(const[a,b]of[[1.1,1.46],[4.2,4.56],[7.32,7.66],[10.42,10.8]]){k.boxAB(C.pier,a,F,2.15,b,U,3.05,{skip:'tb',solid:true});k.boxAB(C.pier,a,F,-.75,b,U,-.1,{skip:'tb'})}
  const TZ='terrazzo#a89582';k.boxAB('granite#6f6158',-.4,0,-.8,12.4,F,4.4,{skip:'kbt'});k.quad(TZ,[-.4,F,4.4],[12.4,F,4.4],[12.4,F,-1.45],[-.4,F,-1.45]);k.floor(6,1.5,12.8,5.9,F);for(const[z,h]of[[4.75,.3],[5.1,.15]]){k.boxAB('granite#7b6d62',-.4,0,4.4,12.4,h,z,{skip:'kb'});k.floor(6,(4.4+z)/2,12.8,z-4.4,h)}
  // ---- ground floor front: maroon return, window bay, entrance, stone wall with clerestory
  L(C.redDark,0,F,1.1,U,-.55);L(FC,1.46,F,4.2,1.42,-.55);L(C.redDark,4.56,3.24,7.32,U,-1.45);
  k.quad('glassClear#cfe3e8',[1.46,1.42,-.6],[4.2,1.42,-.6],[4.2,3.55,-.6],[1.46,3.55,-.6]);k.lod('mid',()=>{for(const x of[1.46,2.35,3.27,4.12])k.boxAB(WHITE,x,1.42,-.62,x+.08,3.55,-.54,{skip:'k'});for(const y0 of[1.42,2.42,3.12,3.48])k.boxAB(WHITE,1.46,y0,-.62,4.2,y0+.07,-.535,{skip:'k'});k.boxAB('concrete#cfc6b3',1.46,1.0,-.55,4.2,1.1,-.2,{skip:'k'})});L(FC,1.46,3.55,4.2,U,-.55);
  k.boxAB('plaster#e6d6a4',4.56,2.72,-1.5,7.32,3.24,-1.2);px(k,C.pier,4.56,-1.45,-.75,F,U,1);px(k,C.pier,7.32,-1.45,-.75,F,U,-1);
  k.sign(['मुख्य भवन   MAIN BUILDING'],5.94,2.98,-1.19,2.5,.34,{fg:'#4a3426',size:.8});
  k.lod('mid',()=>{const fr='paint#3b3f42';for(const x of[4.56,4.9,6.94,7.26])k.boxAB(fr,x,F,-1.45,x+.06,2.72,-1.37);k.boxAB(fr,4.56,2.62,-1.45,7.32,2.72,-1.36)});for(const[a,b]of[[4.62,4.9],[7.0,7.26]])k.quad('glassClear#cfe3e8',[a,F,-1.42],[b,F,-1.42],[b,2.62,-1.42],[a,2.62,-1.42]);
  // glass leaves standing open
  for(const[x,s]of[[4.96,1],[6.94,-1]])k.in(x,F,-1.45,s>0?Math.PI/2:-Math.PI/2,()=>{k.quad('glassClear#cfe3e8',[0,.06,0],[.95,.06,0],[.95,2.15,0],[0,2.15,0]);k.quad('glassClear#cfe3e8',[.95,.06,-.01],[0,.06,-.01],[0,2.15,-.01],[.95,2.15,-.01]);k.lod('mid',()=>{for(const a of[0,.9])k.boxAB('paint#3b3f42',a,.02,-.025,a+.05,2.17,.025);for(const b of[.02,1.0,2.12])k.boxAB('paint#3b3f42',0,b,-.02,.95,b+.06,.02)})});
  L(C.brown,7.66,F,12,3.12,.02);px(k,C.brown,12.02,-1.6,.02,0,3.12,1);k.quad(C.cap,[7.66,3.12,.02],[12.02,3.12,.02],[12.02,3.12,-.3],[7.66,3.12,-.3]);L('glass#2b353b',7.66,3.12,12,U,-.2);px(k,'glass#2b353b',11.85,-4.1,-.2,3.12,U,1);px(k,C.cream,12,-4.1,-1.6,0,3.12,1);px(k,'plaster#d9cfb8',12,-1.6,.02,-.1,.45,1);
  k.lod('mid',()=>{for(let i=0;i<=6;i++)k.boxAB(C.frame,7.66+i*.7,3.12,-.22,7.72+i*.7,U,-.15,{skip:'k'});for(let i=0;i<4;i++)k.boxAB(C.frame,11.84,3.12,-.6-i*1.0,11.9,U,-.54-i*1.0,{skip:'l'})});
  k.sign(['MAULANA AZAD NATIONAL INSTITUTE OF TECHNOLOGY','BHOPAL'],9.4,1.62,.035,3.3,.5,{fg:'#f3e3b4',size:.66,far:160});
  k.lod('mid',()=>{k.in(9.4,2.45,.02,0,()=>{k.pushM(new W.THREE.Matrix4().makeRotationX(Math.PI/2));k.cyl('paint#d5b04a',0,0,0,.34,.05,{seg:26});k.cyl('paint#8b5548',0,.05,0,.25,.012,{seg:26});k.cyl('paint#d5b04a',0,.062,0,.17,.012,{seg:20});k.pop()})});
  // side walls at ground level
  px(k,C.redDark,0,-8.1,-.55,0,U,-1);k.lod('mid',()=>{for(const z of[-3.2,-6.2]){k.boxAB('glass#2d3840',-.03,1.5,z-.8,0,3,z+.8,{skip:'r'});for(const a of[-.8,-.03,.74])k.boxAB(C.frame,-.05,1.5,z+a,0,3,z+a+.06,{skip:'r'})}});
  // colliders of the front
  k.collide(0,-.8,4.56,-.35,0,U);k.collide(4.56,-1.5,4.9,-1.35,0,U);k.collide(7.0,-1.5,7.32,-1.35,0,U);k.collide(7.32,-.8,12,0,0,U);k.collide(11.85,-8.7,12,0,0,T);k.collide(-.15,-8.7,0,-.4,0,T);
  shellInside(k);lettering(k);forecourtRails(k);
  k.lod('inside',()=>furnish(k,A));k.done();return k}
/** Walls, floors and ceilings of the hall: always drawn because the front is glazed. */
function shellInside(k){const PW='plaster#efe8d8',CE='plaster#f4f1ea',DADO='granite#a08b78',TZ='terrazzo#c9bba6',B=-9.3;
  // foyer 0.15..7.5 by -1.45..-9.3
  k.quad(TZ,[.0,F,-.55],[7.62,F,-.55],[7.62,F,B],[0,F,B]);k.floor(3.8,(B-.55)/2,7.9,-B-.55,F);k.quad(CE,[.0,3.7,B],[7.6,3.7,B],[7.6,3.7,-.55],[0,3.7,-.55]);
  px(k,PW,.15,B,-.55,F,3.7,1);px(k,PW,7.6,-1.3,-.55,F,3.7,-1);px(k,PW,7.6,B,-2.95,F,3.7,-1);px(k,PW,7.6,-2.95,-1.3,3.0,3.7,-1);k.boxAB(PW,7.6,F,-2.97,7.7,3.0,-2.95,{});k.boxAB(PW,7.6,F,-1.3,7.7,3.0,-1.28);
  k.collide(7.6,B,7.75,-2.95,F,3.7);k.collide(7.6,-1.3,7.75,-.5,F,3.7);k.collide(7.6,-2.95,7.75,-1.3,3,3.7);
  for(const[a,b]of[[.15,3.2],[5.8,7.6]]){fq(k,PW,a,F,b,3.7,B);k.collide(a,B-.2,b,B,F,3.7)}fq(k,PW,3.2,2.9,5.8,3.7,B);back(k,PW,0,F,1.1,3.7,-.6);back(k,PW,1.46,F,4.2,1.42,-.62);back(k,PW,4.2,3.2,7.6,3.7,-1.5);
  // corridor x 3.2..5.8, from the foyer to the court passage, then north to the open air
  const E=-26.9,x0=3.2,x1=5.8;k.quad(TZ,[x0,F,B],[x1,F,B],[x1,F,E],[x0,F,E]);k.floor((x0+x1)/2,(B+E)/2,x1-x0,B-E,F);k.quad(CE,[x0,2.95,E],[x1,2.95,E],[x1,2.95,B],[x0,2.95,B]);px(k,PW,x1,E,B,F,2.95,-1);k.collide(x1,E,x1+.2,B,F,3);px(k,PW,x0,-24.1,B,F,2.95,1);k.collide(x0-.2,-24.1,x0,B,F,3);fq(k,PW,x0,F,x1,2.95,E);k.collide(x0,E-.2,x1,E,F,3);
  const xo=.1;k.quad(TZ,[xo,F,-24.1],[x0,F,-24.1],[x0,F,E],[xo,F,E]);k.floor((xo+x0)/2-.2,(E-24.1)/2,x0-xo+.6,2.8,F);k.quad(CE,[xo,2.95,E],[x0,2.95,E],[x0,2.95,-24.1],[xo,2.95,-24.1]);fq(k,PW,xo,F,x0,2.95,E);back(k,PW,xo,F,x0,2.95,-24.1);k.collide(xo,E-.2,x0,E,F,3);k.collide(xo,-24.1,x0,-23.9,F,3);
  // stair hall behind the jaali
  const S0=7.75,S1=11.7;px(k,PW,S0,-8.1,-1.35,F,12.5,1);px(k,PW,S1,-8.1,-1.35,F,12.5,-1);fq(k,PW,S0,F,S1,12.5,-8.1);k.quad(CE,[S0,12.5,-8.1],[S1,12.5,-8.1],[S1,12.5,-1.35],[S0,12.5,-1.35]);back(k,PW,S0,F,S1,4.6,-1.36);k.quad(TZ,[S0-.15,F,-1.35],[S1,F,-1.35],[S1,F,-8.1],[S0-.15,F,-8.1]);k.floor(9.7,-4.7,4.1,6.8,F);k.collide(S0,-1.4,S1,-1.05,F,12.5);k.collide(S0,-8.3,S1,-8.1,F,12.5);k.collide(S1,-8.1,S1+.2,-1.35,F,12.5);
  // upper lobby
  const Y=4.35;k.quad('plaster#e9e2d2',[S0,Y-.18,-2.95],[S1,Y-.18,-2.95],[S1,Y-.18,-1.36],[S0,Y-.18,-1.36]);k.boxAB(PW,S0,Y-.18,-3.0,S1,Y,-2.95);k.quad(TZ,[S0-.15,Y,-1.35],[S1,Y,-1.35],[S1,Y,-2.95],[S0-.15,Y,-2.95]);k.floor(9.6,-2.15,4.2,1.65,Y);
  k.quad(TZ,[.15,Y,-.2],[7.6,Y,-.2],[7.6,Y,-8.4],[.15,Y,-8.4]);k.floor(3.9,-4.3,7.6,8.2,Y);k.quad(CE,[.15,7.6,-8.4],[7.6,7.6,-8.4],[7.6,7.6,-.2],[.15,7.6,-.2]);px(k,PW,.15,-8.4,-.2,Y,7.6,1);back(k,PW,.15,Y,7.6,7.6,-.2);fq(k,PW,.15,Y,7.6,7.6,-8.4);px(k,PW,7.6,-8.4,-2.8,Y,7.6,-1);px(k,PW,7.6,-1.5,-.2,Y,7.6,-1);px(k,PW,7.6,-2.8,-1.5,6.7,7.6,-1);
  // cut in the stair-side wall for the lobby door is dressed with a frame
  k.boxAB('wood#6b3f25',7.6,Y,-2.86,7.76,6.75,-2.76);k.boxAB('wood#6b3f25',7.6,Y,-1.54,7.76,6.75,-1.44);k.boxAB('wood#6b3f25',7.6,6.7,-2.86,7.76,6.8,-1.44);
  k.collide(7.6,-8.4,7.75,-2.8,Y,7.6);k.collide(7.6,-1.5,7.75,-.2,Y,7.6);k.collide(.1,-.2,7.6,0,Y,7.6);k.collide(.1,-8.6,7.6,-8.4,Y,7.6);k.collide(-.1,-8.4,.15,-.2,Y,7.6)}
function forecourtRails(k){const W=k.W,tf=(m,x,y,z,s)=>tuft(W,m,...k.world(x,y,z),s);const M='paint#b4b8b6',HG='leaf#3e5a25',r=rng(12);
  const rail=(a,b,o={})=>k.rail(a,b,0,{h:.95,m:M,style:'rails',n:2,post:2.3,...o});
  // island in front of the porch, with the gap for the path and the small mast
  for(const[a,b]of[[-4.6,4.5],[7.1,13.4]]){k.boxAB('concrete#c9c4b8',a-.25,0,5.95,b+.25,.16,8.25,{skip:'b'});rail([a,8.05],[b,8.05]);rail([a,6.15],[b,6.15]);rail([a,6.15],[a,8.05],{post:4});rail([b,8.05],[b,6.15],{post:4});hedgeRow(W,[k.world(a+.15,0,7.1),k.world(b-.15,0,7.1)].map(p=>[p[0],p[2]]),1.12,.72,[1,1,1],()=>k.world(0,.14,0)[1])}
  k.boxAB('concrete#c9c4b8',4.75,0,5.1,6.85,.06,8.25,{skip:'b'});k.cyl('concrete#c9c4b8',5.78,0,7.4,.26,.3,{seg:10});k.cyl('paint#dfe1df',5.78,.3,7.4,.045,5.45,{seg:8,r2:.035});k.cyl('paint#2a2c2e',5.78,5.75,7.4,.05,.22,{seg:8});k.collide(5.62,7.24,5.94,7.56,0,5);
  // white posts with wire along both wings (the hedges themselves are planted by env/flora)
  for(const[a,b,z]of[[17.5,51.2,1.15],[-65.6,-7,5.25]]){for(let x=a;x<=b;x+=2.9)k.boxAB('paint#eceae4',x-.045,0,z-.05,x+.045,1.15,z+.05,{skip:'b'});k.lod('mid',()=>{for(const h of[.5,.95])k.boxAB('paint#8e918f',a,h,z-.008,b,h+.015,z+.008,{skip:'lr'})});k.collide(a,z-.12,b,z+.12,0,1.1)}
  for(const[x,z]of[[-4.95,8.6],[14,5.2],[-22,6.6],[27,2.6],[42,2.6],[-45,6.6]])k.prop('mb_lamp',x,0,z);
  // display boards on two legs, as in the photographs
  for(const[x,z,w,h,t]of[[-10.5,6.9,2.6,1.1,['CAMPUS MAP','परिसर मानचित्र']],[17.2,2.4,1.7,1.5,['VISITORS','Please report at the','reception desk']]]){for(const s of[-1,1])k.boxAB('paint#c9cbc8',x+s*(w/2-.1)-.03,0,z-.03,x+s*(w/2-.1)+.03,2.35,z+.03,{skip:'b',solid:true});k.boxAB('paint#dfe6ea',x-w/2,2.35-h,z-.03,x+w/2,2.35,z+.04);k.sign(t,x,2.35-h/2,z+.05,w-.1,h-.1,{bg:'#e9f0f3',fg:'#2b4a63',size:.5})}}
/** Furniture, stair, boards. Drawn only close by. */
function furnish(k,A){const Y=4.35,r=rng(4),WD='wood#7a4a2a';
  // reception desk
  k.boxAB(WD,.7,F,-7.2,1.3,F+1.05,-4.6,{solid:true});k.boxAB('granite#3d3a38',.62,F+1.05,-7.28,1.4,F+1.1,-4.52);k.boxAB(WD,.7,F,-7.2,2.2,F+1.05,-6.75,{skip:'l',solid:true});k.boxAB('granite#3d3a38',.62,F+1.05,-7.28,2.28,F+1.1,-6.68);k.in(1.32,F+.62,-5.9,Math.PI/2,()=>k.sign(['स्वागत   RECEPTION'],0,0,0,1.7,.26,{fg:'#ecd9a2',far:60}));k.prop('chair',.42,F,-5.7,-Math.PI/2);k.boxAB('paint#24272a',.85,F+1.1,-5.6,.9,F+1.5,-5.0);k.boxAB('paint#24272a',.8,F+1.1,-5.4,1.0,F+1.13,-5.2);
  // campus model on a plinth
  const mx=4.4,mz=-5.4;k.boxAB('wood#5a3a26',mx-1.05,F,mz-.8,mx+1.05,F+.82,mz+.8,{solid:true});k.boxAB('grass#7ea35a',mx-1.0,F+.82,mz-.75,mx+1.0,F+.86,mz+.75);const mb='paint#f2efe8';for(const[a,b,c,d,h]of[[-.62,-.3,-.5,.36,.09],[-.62,-.02,.1,.06,.14],[-.35,-.3,.3,-.22,.09],[.02,-.3,.1,.36,.09],[-.62,.28,.3,.36,.09],[.22,-.3,.3,.36,.09],[.5,-.5,.8,-.3,.12],[.5,-.1,.8,.1,.12],[.5,.3,.8,.5,.12],[-.85,.45,-.7,.6,.08]])k.boxAB(mb,mx+a,F+.86,mz+b,mx+c,F+.86+h,mz+d,{skip:'b'});for(let i=0;i<46;i++){const x=mx-.95+r()*1.9,z=mz-.7+r()*1.4;k.cyl('leaf#4c7a34',x,F+.86,z,.028,.08,{seg:5,r2:.006})}for(const[a,b,c,d]of[[-1,-.42,1,-.38],[.38,-.75,.42,.75],[-.78,-.75,-.74,.75]])k.boxAB('paint#8d8f90',mx+a,F+.861,mz+b,mx+c,F+.866,mz+d,{skip:'b'});
  k.quad('glassClear#dfeef0',[mx-1.02,F+.86,mz+.77],[mx+1.02,F+.86,mz+.77],[mx+1.02,F+1.2,mz+.77],[mx-1.02,F+1.2,mz+.77]);k.in(mx,F+.5,mz+.805,0,()=>k.sign(['CAMPUS MODEL','परिसर का मॉडल'],0,0,0,1.1,.3,{fg:'#ecd9a2',size:.62,far:50}));
  // stair: two flights and a landing
  const st='terrazzo#b8aa96',wall='plaster#efe8d8';k.stair(st,10.6,F,-2.95,1.95,12,{rise:.1625,run:.285});k.boxAB(st,7.75,2.24,-8.1,11.7,2.4,-6.37);k.floor(9.72,-7.24,3.95,1.75,2.4);k.in(8.68,2.4,-6.37,Math.PI,()=>k.stair(st,0,0,0,1.85,12,{rise:.1625,run:.285}));k.boxAB(wall,7.75,F,-6.37,9.6,2.4,-2.95,{});k.collide(7.75,-6.37,9.62,-2.95,F,2.35);k.collide(7.75,-8.1,11.7,-6.5,F,1.7);k.boxAB(wall,7.76,F,-6.6,11.7,2.24,-6.4);
  for(const[a,ya,yb]of[[9.68,F,2.4],[9.62,Y,2.4]]){const h=.92,m='wood#6b3f25';k.beam(m,[a,ya+h,-2.95],[a,yb+h,-6.37],.06,.05);for(let i=0;i<=12;i++){const t=i/12,z=-2.95-3.42*t,yy=ya+(yb-ya)*t;k.boxAB('paint#2f3335',a-.012,yy,z-.012,a+.012,yy+h,z+.012,{skip:'tb'})}}k.collide(9.6,-6.37,9.7,-2.95,F+1,5.4);k.rail([9.64,-2.97],[11.68,-2.97],Y,{m:'paint#2f3335',h:1});
  // boards, lights, fans, plants
  const N=noticeAtlas();const L=[];const bd=(x,z,w,ry,y0=F+1)=>{k.in(x,y0,z,ry,()=>{k.boxAB('wood#5a3c22',-w/2-.05,-.05,0,w/2+.05,1.25,.04);k.boxAB('fabric#3f6b4f',-w/2,0,.04,w/2,1.2,.05)});const n=Math.floor(w/.62);for(let i=0;i<n;i++){const u=(i-(n-1)/2)*.62,c=Math.cos(ry),s=Math.sin(ry);L.push({x:x+u*c+.062*s,y:y0+.6+(r()-.5)*.16,z:z-u*s+.062*c,w:.45+r()*.08,h:.6+r()*.1,cell:r()*8|0,ry,rz:(r()-.5)*.05})}};
  bd(7.59,-5.6,3.2,-Math.PI/2);bd(3.19+.02,-13,3,Math.PI/2);bd(5.79,-18,3,-Math.PI/2);bd(1.7,E1,2.2,0,F+.95);bd(3.9,-8.39,3.4,0,Y+1);pinup(k,N.c,N.cells,L,60);
  for(const[x,y,z]of[[2,3.55,-3],[5.6,3.55,-3],[2,3.55,-7.4],[5.6,3.55,-7.4]])k.boxAB('lamp#fff6e0',x-.6,y+.08,z-.06,x+.6,y+.14,z+.06,{skip:'t'});for(let z=-11;z>-26;z-=3.6)k.boxAB('lamp#fff6e0',4.44,2.87,z-.6,4.56,2.93,z+.6,{skip:'t'});for(const z of[-3,-6.4])for(const x of[2.2,5.5])k.boxAB('lamp#fff6e0',x-.6,7.5,z-.06,x+.6,7.56,z+.06,{skip:'t'});k.prop('fan',3.8,3.55,-3.4);k.prop('fan',2.6,7.45,-4.6);k.prop('fan',5.6,7.45,-4.6);
  for(const[x,z]of[[.55,-1.1],[7.1,-1.9],[7.1,-8.8],[2.8,-8.8]])k.prop('flowerpot',x,F,z);k.prop('bench',2.4,F,-2.1,Math.PI);k.prop('watercooler',3.55,F,-22.5,Math.PI/2,{solid:[.6,.8,1.35]});
  // corridor doors with name plates
  [['ACADEMIC SECTION','शैक्षणिक अनुभाग',3.2,-11,1],['ACCOUNTS SECTION','लेखा अनुभाग',5.8,-12.2,-1],['COMMITTEE ROOM','समिति कक्ष',3.2,-16.6,1],['EXAMINATION CELL','परीक्षा प्रकोष्ठ',5.8,-21.6,-1],['RECORD ROOM','अभिलेख कक्ष',3.2,-20.4,1]].forEach(([a,b,x,z,s])=>k.in(x+s*.01,F,z,s*Math.PI/2,()=>{k.in(-.55,0,.02,0,()=>k.door(1.1,2.15,{m:'wood#7a4a2a',frame:'wood#5a3a26'}));k.sign([b,a],0,2.33,.06,1.25,.28,{bg:'#27458f',fg:'#fff',size:.74,far:45})}));
  k.in(4.5,F,E1,0,()=>{k.in(-.7,0,.01,0,()=>k.door(1.4,2.2,{m:'wood#6b3f25',frame:'wood#5a3a26'}))});k.in(2.4,2.62,-24.12,Math.PI,()=>{});k.in(3.24,2.55,-25.5,Math.PI/2,()=>{});
  k.in(4.5,2.7,B1,0,()=>k.sign(['←  COURT · ARCHITECTURE AND PLANNING    प्रांगण · वास्तुकला  '],0,0,.02,2.5,.24,{bg:'#27458f',fg:'#fff',size:.62,far:45}));
  // upper lobby: history panels, benches
  const P=[['1960','Teaching starts as Maulana Azad','College of Technology with 120','students and seven teachers'],['1961','The foundation stone of the','campus is laid on 23 April'],['1963','This building comes into use and','Architecture opens with 15 seats'],['2002','The college becomes a','National Institute of Technology'],['2007','Institute of National Importance','under the NIT Act']];
  P.forEach((t,i)=>k.in(.17,Y+1.55,-1.4-i*1.45,Math.PI/2,()=>k.canvas(canvas(300,380,(g,w,h)=>{g.fillStyle=i%2?'#f3ead2':'#efe2d6';g.fillRect(0,0,w,h);g.fillStyle='#9e2f27';g.fillRect(0,0,w,96);g.fillStyle='#fff';g.font=`800 60px ${SANS}`;g.textAlign='center';g.textBaseline='middle';g.fillText(t[0],w/2,50);g.fillStyle='#33302c';g.font=`500 19px ${SANS}`;t.slice(1).forEach((s,j)=>g.fillText(s,w/2,150+j*30,w-24));g.strokeStyle='#9e2f27';g.lineWidth=2;for(let j=0;j<6;j++)g.strokeRect(50+j*34,290,26,50-j%2*16)}),0,0,.02,1.1,1.4,{bg:1,far:45})));
  k.prop('stonebench',3.8,Y,-6.6);k.prop('stonebench',3.8,Y,-2.6);k.prop('flowerpot',7.1,Y,-.7);k.prop('flowerpot',.6,Y,-8);
  const w=(x,y,z,f)=>({pos:k.world(x,y,z),face:k.rot+f});A.foyer=[w(3.4,F,-3.4,Math.PI),w(2.2,F,-5.6,-Math.PI/2),w(5.9,F,-7.6,0),w(6.9,F,-5.6,Math.PI/2)];A.lobby=[w(4.4,Y,-4.4,-Math.PI/2)]}
const E1=-26.88,B1=-9.29;
