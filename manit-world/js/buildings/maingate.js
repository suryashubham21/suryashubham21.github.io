// MANIT main gate (b125): two unequal halves over the two carriageways, measured from four photographs and the real footprint.
// Local frame: a visitor stands outside (north-west) at +z looking at the gate; x runs to his right. Way in = left half, way out = right half.
import * as THREE from 'three';
import {Kit,site} from '../core/kit.js';
import {rng} from '../core/util.js';
import {canvas,relief,DEV,SANS} from './mb_draw.js';
import {reserve,tuft} from './mb_util.js';
const CR='plaster#e9dfb4',YL='granite#8a5546',BK='paint:gateBlack',RD='paint:gateRed',GR='paint#8fb07c',ARM='paint#dc3f3b';
export default async function build(W){const b=site('b125');W.claim('b125');const k=new Kit(W,'maingate',{at:[-156.05,-522.25],rot:-Math.PI*.75,y:b.base}),r=rng(41);
  const fq=(m,x0,y0,x1,y1,z)=>k.poly(m,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],[0,0,1]);
  /** three-sided thin tube: 6 triangles */
  const va=new THREE.Vector3(),vb=new THREE.Vector3(),vu=new THREE.Vector3(),vs=new THREE.Vector3();
  const tube=(m,a,b,R=.03)=>{va.set(...a);vb.set(...b).sub(va).normalize();vs.set(0,1,0).cross(vb);if(vs.lengthSq()<1e-4)vs.set(1,0,0);vs.normalize();vu.copy(vb).cross(vs);const p=[];for(let i=0;i<3;i++){const t=i*2.0944+.5236,c=Math.cos(t)*R,s=Math.sin(t)*R;p.push([vs.x*c+vu.x*s,vs.y*c+vu.y*s,vs.z*c+vu.z*s])}for(let i=0;i<3;i++){const u=p[i],v=p[(i+1)%3];k.quad(m,[a[0]+u[0],a[1]+u[1],a[2]+u[2]],[a[0]+v[0],a[1]+v[1],a[2]+v[2]],[b[0]+v[0],b[1]+v[1],b[2]+v[2]],[b[0]+u[0],b[1]+u[1],b[2]+u[2]])}};
  const PZ=[-.3,-3.35,-6.4,-9.45],PL=-13.6,PM=.55,PR=13.5,top=i=>7.35-i*.27;// slab level at row i
  // ---- piers in three rows, each with a black steel post that stands on it, stepping down away from the road
  const pier=(x,z,h,i,side)=>{k.boxAB(CR,x-.42,0,z-.38,x+.42,h,z+.38,{skip:'b',solid:true});k.boxAB('concrete#cfc7ae',x-.46,h,z-.42,x+.46,h+.08,z+.42);const t=top(i),e=t+(i?.55:1.15);k.boxAB(BK,x-.21,h+.08,z-.21,x+.21,e,z+.21,{skip:'b'});
    // red bent plates: a wedge that carries the beam
    const wedge=(s,y)=>{const x0=x+s*.2,x1=x+s*.98,p=[[x0,y-.42],[x0+s*.45,y-.42],[x1,y-.14],[x1,y],[x0,y]],q=s>0?p:[...p].reverse();for(const[zz,n]of[[z+.23,1],[z-.23,-1]])k.poly(RD,(n>0?q:[...q].reverse()).map(a=>[a[0],a[1],zz]),(n>0?q:[...q].reverse()),[0,0,n]);for(let j=0;j<q.length;j++){const A=q[j],B=q[(j+1)%q.length];k.quad(RD,[A[0],A[1],z+.23],[A[0],A[1],z-.23],[B[0],B[1],z-.23],[B[0],B[1],z+.23])}};
    if(side<=0)wedge(1,t-(side===0?1.15:.02));if(side>=0)wedge(-1,t-.02);k.lod('mid',()=>{for(const y of[h+.5,t-1.6])if(y<e-.3)k.boxAB('paint#3a3c40',x-.24,y,z-.24,x+.24,y+.1,z+.24)})};
  PZ.forEach((z,i)=>{pier(PL,z,4.7-i*.34,i,-1);pier(PM,z,4.75-i*.32,i,0)});
  // side wall of the way in: recessed panels under a heavy beam
  k.boxAB(CR,PL-.22,0,-9.45,PL+.12,2.7,-.3,{skip:'b',solid:true});k.boxAB(CR,PL-.34,2.7,-9.5,PL+.34,3.05,0);for(let i=0;i<3;i++)k.boxAB('plaster#d9cd9d',PL+.12,.35,PZ[i+1]+.5,PL+.14,2.45,PZ[i]-.5,{skip:'l'});
  k.boxAB('stone#a06a52',PL-.7,0,.08,PL-.1,3.6,2.1,{skip:'b',solid:true});k.boxAB(CR,PL-.8,3.6,0,PL,3.78,2.2);
  // ---- tilted concrete slab hung under black beams
  {const x0=-12.85,x1=-.45,zf=.95,zb=-10.35,y=z=>7.33+z*.088,t=.2,U='concrete#f3e6d8',E='plaster#efece2';const Y0=y(zf),Y1=y(zb);k.quad(U,[x0,Y1-t,zb],[x1,Y1-t,zb],[x1,Y0-t,zf],[x0,Y0-t,zf]);k.quad('concrete#a69a8c',[x0,Y0,zf],[x1,Y0,zf],[x1,Y1,zb],[x0,Y1,zb]);
    k.quad(E,[x0,Y0-t,zf],[x1,Y0-t,zf],[x1,Y0+.04,zf],[x0,Y0+.04,zf]);k.quad(E,[x1,Y1-t,zb],[x0,Y1-t,zb],[x0,Y1,zb],[x1,Y1,zb]);k.quad(E,[x1,Y0-t,zf],[x1,Y1-t,zb],[x1,Y1,zb],[x1,Y0+.04,zf]);k.quad(E,[x0,Y1-t,zb],[x0,Y0-t,zf],[x0,Y0+.04,zf],[x0,Y1,zb]);
    k.lod('mid',()=>{for(let i=1;i<5;i++){const x=x0+(x1-x0)*i/5;k.quad('paint#6d5c50',[x-.012,Y1-t-.006,zb],[x+.012,Y1-t-.006,zb],[x+.012,Y0-t-.006,zf],[x-.012,Y0-t-.006,zf])}const zm=-4.6;k.quad('paint#6d5c50',[x0,y(zm)-t-.006,zm-.012],[x1,y(zm)-t-.006,zm-.012],[x1,y(zm)-t-.006,zm+.012],[x0,y(zm)-t-.006,zm+.012])});
    PZ.forEach((z,i)=>{const h=y(z);k.boxAB(BK,PL,h+.02,z-.13,PM,h+.1,z+.13);k.boxAB(BK,PL,h+.1,z-.03,PM,h+.34,z+.03,{skip:'tb'});k.boxAB(BK,PL,h+.34,z-.13,PM,h+.42,z+.13)});for(const x of[-10.6,-6.7,-2.8])k.beam(BK,[x,Y0+.25,zf-.35],[x,Y1+.25,zb+.4],.14,.24)}
  // ---- name boards with raised white letters
  const board=(x0,x1,y0,y1,z,lines)=>{k.boxAB('paint#24262b',x0,y0,z-.14,x1,y1,z,{});const w=x1-x0-.3,h=y1-y0-.08,S=150;const c=canvas(w*S,h*S,(g,CW,CH)=>{g.fillStyle='#fdfdfb';g.textAlign='center';g.textBaseline='middle';for(const[t,yy,s,ww,f]of lines){g.font=`800 ${s*CH}px ${f}`;const m=g.measureText(t).width;g.save();g.translate(CW/2,yy*CH);g.scale(Math.min(1.5,ww*CW/m),1);g.fillText(t,0,0);g.restore()}});relief(k,c,(x0+x1)/2,(y0+y1)/2,z,w,h,{depth:.07,far:520});
    // floodlights on raking arms
    for(const t of[.14,.5,.86]){const x=x0+(x1-x0)*t;k.lod('mid',()=>{k.bar('paint#33363a',[x,y1-.05,z-.08],[x-.12,y1+.95,z+1.15],.022,5);k.boxAB('paint#33363a',x-.24,y1+.9,z+1.05,x,y1+1.0,z+1.35);k.boxAB('lamp#fff3da',x-.22,y1+.885,z+1.07,x-.02,y1+.9,z+1.33,{skip:'t'})})}};
  board(-11.5,-1.75,7.52,8.72,1.0,[['MAULANA AZAD',.16,.25,.29,SANS],['NATIONAL INSTITUTE OF TECHNOLOGY',.52,.4,.985,SANS],['BHOPAL',.87,.24,.14,SANS]]);
  board(.85,12.9,7.18,8.62,.12,[['मौलाना आज़ाद',.14,.24,.3,DEV],['राष्ट्रीय प्रौद्योगिकी संस्थान',.55,.46,.84,DEV],['भोपाल',.88,.22,.135,DEV]]);
  // ---- space frame: square grid on an offset square grid, all tubes, sloping down to the back
  {const nx=11,nz=12,x0=1.35,s=.845,z0=.3,sz=.86,D=.62,yt=(z)=>6.95+z*.085,T=(i,j)=>[x0+i*s,yt(z0-j*sz),z0-j*sz],B=(i,j)=>[x0+(i+.5)*s,yt(z0-(j+.5)*sz)-D,z0-(j+.5)*sz];
    for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){if(i<nx)tube(GR,T(i,j),T(i+1,j),.03);if(j<nz)tube(GR,T(i,j),T(i,j+1),.03);if(i<nx&&j<nz){if(i<nx-1)tube(GR,B(i,j),B(i+1,j),.026);if(j<nz-1)tube(GR,B(i,j),B(i,j+1),.026);for(const[a,c]of[[0,0],[1,0],[0,1],[1,1]])tube(GR,B(i,j),T(i+a,j+c),.022)}}
    // red curved arms that rise from the central piers and reach under the frame
    for(const z of[-.95,-4.6,-8.2]){const yb=yt(z)-D-.08,tip=[6.55,yb,z],P=t=>{const a=t*Math.PI/2;return[1.05+4.1*(1-Math.cos(a)),1.7+(yb-1.7)*Math.sin(a)**.9,z]};let p=P(0);const n=9,pts=[p];for(let i=1;i<=n;i++){const q=P(i/n);k.bar(ARM,p,q,.085,7);p=q;pts.push(q)}k.bar(ARM,p,tip,.085,7);const lo=t=>[1.05+(5.15-1.05)*t,2.75+(yb-.12-2.75)*t,z];k.bar(ARM,lo(0),lo(1),.075,7);k.bar(ARM,[1.05,1.7,z],[1.05,2.75,z],.075,6);
      for(const[a,q]of[[3,.18],[5,.36],[6,.58],[8,.8]])k.bar(ARM,pts[a],lo(q),.05,6);k.bar(ARM,[.95,1.2,z],[2.35,3.75,z-1.4],.055,6);k.boxAB(ARM,5.6,yb+.02,z-.22,6.9,yb+.12,z+.22)}
    for(const[x,yy]of[[2.6,4.72],[4.5,5.55]])k.bar(ARM,[x,yy+.1,-.95],[x,yy-.55,-8.2],.05,6);
    // raking beam on the outer pylon with the stay cables
    k.boxAB(CR,PR-.55,0,-.75,PR+.6,5.7,.55,{skip:'b',solid:true});k.boxAB('concrete#cfc7ae',PR-.62,5.7,-.82,PR+.67,5.82,.62);k.boxAB(BK,PR-.42,5.82,-.5,PR+.4,9.7,.34,{skip:'b'});k.boxAB(RD,PR-1.0,7.0,-.3,PR-.42,7.4,.15);
    k.boxAB(CR,PR-.4,0,-9.9,PR+.4,4.2,-9.1,{skip:'b',solid:true});k.boxAB(BK,PR-.2,4.2,-9.7,PR+.2,8.2,-9.3,{skip:'b'});k.boxAB(RD,PR-.75,5.6,-9.72,PR-.2,6.0,-9.28);
    const RA=[PR-.55,9.35,-.1],RB=[PR-.55,5.95,-9.5];k.beam(BK,RA,RB,.2,.3);for(let j=0;j<=nz;j++){const t=j/nz,e=T(nx,j);tube('paint#54585c',[RA[0]+(RB[0]-RA[0])*t,RA[1]+(RB[1]-RA[1])*t,RA[2]+(RB[2]-RA[2])*t],e,.014)}}
  // open frame wall of the way out
  for(const z of[-2.7,-5.0,-7.2])k.boxAB(CR,PR-.3,0,z-.2,PR+.3,2.75,z+.2,{skip:'b'});k.boxAB(CR,PR-.36,2.75,-9.6,PR+.36,3.2,-.2);k.boxAB(CR,PR-.2,0,-9.6,PR+.2,.85,-.2,{skip:'b'});k.collide(PR-.2,-9.6,PR+.2,-.2,0,3);
  // ---- central wall, guard cabin with green awning
  k.boxAB(CR,PM-.16,0,-9.6,PM+.16,2.95,-.3,{skip:'b',solid:true});k.boxAB(CR,PM-.3,2.95,-9.6,PM+.3,3.25,-.2);k.boxAB(CR,PM+.16,0,-7.4,2.65,2.55,-1.9,{skip:'bl',solid:true,top:'concrete#a59d8e'});
  k.lod('mid',()=>{k.boxAB('glass#26323a',2.65,1.05,-4.9,2.67,2.0,-3.4,{skip:'l'});for(const z of[-4.95,-4.2,-3.42])k.boxAB('paint#7c5236',2.65,1.0,z,2.7,2.05,z+.06,{skip:'l'});k.boxAB('wood#6d4a32',2.65,.1,-6.9,2.7,2.1,-6.0,{skip:'l'});fq('glass#26323a',1.1,1.1,2.1,2.0,-1.885);k.boxAB('paint#22262a',2.67,1.5,-2.9,2.78,1.95,-2.6)});
  {const q=[[.75,3.15,-1.2],[.75,3.15,-7.8],[4.0,2.5,-7.8],[4.0,2.5,-1.2]];k.quad('sheet#2f7d58',...[...q].reverse());k.quad('sheet#3c8f69',...q.map(p=>[p[0],p[1]-.03,p[2]]));k.quad('sheet#2f7d58',[4.0,2.32,-1.2],[4.0,2.32,-7.8],[4.0,2.5,-7.8],[4.0,2.5,-1.2]);for(const z of[-1.4,-4.5,-7.6])k.bar('paint#4b5054',[3.85,.3,z],[3.85,2.52,z],.035,6)}
  // ---- black granite wall with gold letters
  k.boxAB('granite#1b1c1f',-3.5,.5,-.75,.1,3.85,-.12,{solid:true});k.boxAB(CR,-3.5,0,-4.2,-3.2,3.45,-.75,{skip:'b',solid:true});k.boxAB(CR,-3.6,3.45,-4.3,-3.05,3.7,-.75);k.lod('mid',()=>{for(const y of[1.17,1.84,2.51,3.18])fq('paint#0b0b0c',-3.5,y,.1,y+.012,-.115);for(const x of[-2.6,-1.7,-.8])k.poly('paint#0b0b0c',[[x,.5,-.115],[x+.012,.5,-.115],[x+.012,3.85,-.115],[x,3.85,-.115]],[[0,0],[1,0],[1,1],[0,1]],[0,0,1])});
  {const c=canvas(1024,560,(g,w,h)=>{g.fillStyle='#f0b51e';g.textAlign='center';g.textBaseline='middle';const L=(t,y,s,ww,f)=>{g.font=`800 ${s}px ${f}`;const m=g.measureText(t).width;g.save();g.translate(w/2,y);g.scale(ww*w/m,1);g.fillText(t,0,0);g.restore()};L('MANIT Bhopal',250,185,.96,SANS)});relief(k,c,-1.7,2.02,-.1,3.45,1.75,{depth:.04,far:260});
    {const F=canvas(480,320,(g,w,h)=>{g.fillStyle='#ff9933';g.fillRect(0,0,w,h/3);g.fillStyle='#ffffff';g.fillRect(0,h/3,w,h/3);g.fillStyle='#138808';g.fillRect(0,h*2/3,w,h/3);g.translate(w/2,h/2);const R=h/3*.46;g.strokeStyle=g.fillStyle='#0a1a8c';g.lineWidth=R*.12;g.beginPath();g.arc(0,0,R*.93,0,7);g.stroke();g.beginPath();g.arc(0,0,R*.18,0,7);g.fill();g.lineWidth=R*.055;for(let i=0;i<24;i++){g.save();g.rotate(i/24*Math.PI*2);g.beginPath();g.moveTo(R*.15,0);g.lineTo(R*.9,0);g.stroke();g.restore()}});k.boxAB('paint#2a2c30',-2.75,3.95,-.42,-.65,5.35,-.3);for(const x of[-2.4,-1.0])k.bar('paint#2a2c30',[x,3.8,-.36],[x,3.98,-.36],.03,6);k.canvas(F,-1.7,4.65,-.29,2.0,1.33,{bg:true,far:420,glow:.8})}
    const d=canvas(256,256,g=>{for(const[q,f]of[[127,'#d8b13a'],[112,'#f1e2b0'],[104,'#2b86c6'],[72,'#59b0e0'],[40,'#1d5f96']]){g.fillStyle=f;g.beginPath();g.arc(128,128,q,0,7);g.fill()}});k.in(-1.7,3.36,-.1,0,()=>{const t=new THREE.CanvasTexture(d);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.05,32),[new THREE.MeshStandardMaterial({color:'#c79f33'}),new THREE.MeshStandardMaterial({map:t,roughness:.5}),new THREE.MeshStandardMaterial({color:'#c79f33'})]);m.rotation.set(Math.PI/2,Math.PI/2,0,'XYZ');m.updateMatrix();k.add(m,300)})}
  // ---- island in front, on the climb: red-brown granite planter with a black cap, footpaths that go down in long low steps
  const IW=2.05,ZE=17.2,gy=z=>{const p=k.world(0,0,z);return W.terrain.height(p[0],p[2])-k.y},cuts=[-.4,2.4,4.8,7.2,9.6,12,14.4,16.8],GB='granite#1d1e21',GR2='granite#9c6352';
  for(let q=0;q<cuts.length-1;q++){const a=cuts[q],c=cuts[q+1],h=Math.max(gy(a),gy(c))+.17,lo=Math.min(gy(a),gy(c))-.5;
    for(const s of[-1,1]){const x0=s*IW,x1=s*3.42,A=Math.min(x0,x1),B=Math.max(x0,x1);k.boxAB('concrete#b9ac98',A,lo,a,B,h,c,{skip:'b',top:'paver#c5705c'});k.floor((x0+x1)/2,(a+c)/2,B-A,c-a,h);
      k.lod('mid',()=>{const n=Math.max(3,Math.round((c-a)/.62));for(let i=0;i<n;i++){const z0=a+(c-a)*i/n,z1=a+(c-a)*(i+1)/n,m=i%2?'paint#efece4':'paint#26272a';k.boxAB(m,s>0?x1-.02:x1-.03,h-.3,z0,s>0?x1+.03:x1+.02,h+.012,z1,{skip:'b'+(s>0?'l':'r')})}for(let i=0;i<3;i++){const w=(B-A)/3;fq(i%2?'paint#26272a':q%2?'paint#d9b23c':'paint#efece4',A+w*i,h-.22,A+w*(i+1),h+.006,c+.012)}});
      const wx0=s>0?IW-.2:-IW,wx1=s>0?IW:-IW+.2,top=h+.8-(q>3?.1:0);k.boxAB(GR2,wx0,lo,a,wx1,top,c,{skip:'b',solid:true});k.boxAB(GB,wx0-.05,top,a,wx1+.05,top+.14,c);k.lod('mid',()=>{for(let z=a+.8;z<c-.2;z+=.8)k.boxAB('paint#5f3a30',s>0?wx1:wx0-.006,h,z,s>0?wx1+.006:wx0,top,z+.014,{skip:'tb'})})}
    k.boxAB('soil#a58763',-IW+.2,lo,a,IW-.2,h+.62,c,{skip:'b'})}
  {const h=gy(16.8)+.17;k.boxAB(GR2,-IW,h-1.2,16.8,IW,h+.7,17,{skip:'b',solid:true});k.boxAB(GB,-IW-.05,h+.7,16.75,IW+.05,h+.84,17.05)}
  const soilY=z=>{let q=0;while(q<cuts.length-2&&z>cuts[q+1])q++;return Math.max(gy(cuts[q]),gy(cuts[q+1]))+.79};
  // potted palms and shrubs at the wall
  W.props.define('mg_palm',q=>{q.cyl('brick#b4583a',0,0,0,.2,.36,{r2:.27,seg:14});q.cyl('soil#6d5540',0,.3,0,.24,.02,{seg:12})},{far:160,grow:[['areca',0,.3,0,.46,1.05]]});
  for(const[x,z,s]of[[-1.65,.35,.45],[1.35,.5,.5],[1.4,6.8,.5],[-1.4,10.6,.5]])k.prop('mg_palm',x,soilY(z),z,r()*6,{s});
  k.lod('mid',()=>{for(let i=0;i<80;i++){const x=-1.6+r()*3.2,z=.4+r()*(ZE-1.6);tuft(W,...((m,x,y,z,s)=>[m,...k.world(x,y,z),s])(['leaf#4c6b2a','leaf#5f7f34','leaf#7a4a8a'][r()*3|0],x,soilY(z)-.02,z,(.22+r()*.14)*1.25))}});
  // pavements along both outer walls
  for(const[x0,x1]of[[-13.4,-11.75],[11.75,13.2]]){k.boxAB('paver#b9a894',x0,0,-10,x1,.18,9,{skip:'b',top:'paver#c98f78'});k.floor((x0+x1)/2,-.5,x1-x0,19,.18);k.lod('mid',()=>{const e=x0<0?x1:x0,n=30;for(let i=0;i<n;i++){const z=-10+i*19/n;k.boxAB(i%2?'paint#efece4':'paint#26272a',e-.03,0,z,e+.03,.195,z+19/n,{skip:'b'})}})}
  // ---- sliding gates of grey corrugated sheet in black frames
  const leaf=(x0,x1,z,ry=0)=>k.in(x0,0,z,ry,()=>{const w=x1-x0,h=2.15,y0=.12;k.boxAB(BK,0,y0,-.06,w,y0+.1,.06);k.boxAB(BK,0,h-.1,-.06,w,h,.06);k.boxAB(BK,0,y0,-.06,.1,h,.06);k.boxAB(BK,w-.1,y0,-.06,w,h,.06);k.quad('sheet#c7c6c6',[.1,y0+.1,.02],[w-.1,y0+.1,.02],[w-.1,h-.1,.02],[.1,h-.1,.02]);k.quad('sheet#b9b8b8',[w-.1,y0+.1,-.02],[.1,y0+.1,-.02],[.1,h-.1,-.02],[w-.1,h-.1,-.02]);if(w>2.4){k.lod('mid',()=>{k.pushM(new THREE.Matrix4().makeTranslation(w/2,1.25,.03).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2)));k.cyl('paint#e2a228',0,0,0,.24,.03,{seg:12});k.pop()})}k.lod('fine',()=>{for(let x=.3;x<w;x+=.34)k.beam(BK,[x,h,0],[x+.09,h+.24,0],.02,.02)});k.collide(0,-.08,w,.08,0,h)});
  const gp=(x,z)=>k.boxAB(BK,x-.22,0,z-.22,x+.22,2.5,z+.22,{skip:'b',solid:true});
  for(const s of[-1,1]){const z=-11.4;gp(s*11.45,z);gp(s*3.75,z);if(s<0){leaf(-13.6,-11.7,z);leaf(-11.25,-10.15,z+.25);leaf(-3.5,-1.2,z)}else{leaf(1.2,3.5,z);leaf(3.95,5.0,z+.25);leaf(11.7,13.4,z);leaf(8.6,11.6,z-.35)}}
  // ---- boom barriers, check post board, desk, bench
  const boom=(x,z,dir,ang)=>{k.boxAB(RD,x-.12,0,z-.12,x+.12,1.05,z+.12,{skip:'b',solid:true});k.lod('mid',()=>{k.boxAB('paint#efece4',x-.13,.35,z-.13,x+.13,.6,z+.13,{skip:'tb'})});k.push(x,1.05,z,dir<0?Math.PI:0);k.pushM(new THREE.Matrix4().makeRotationZ(ang));k.boxAB(RD,-1.3,-.42,-.22,-.55,.28,.22);const L=7.2,n=12;for(let i=0;i<n;i++){const m=i%2?'paint#f1efe9':'paint#c3202a',a=-.6+(L+.6)*i/n,b=-.6+(L+.6)*(i+1)/n;k.boxAB(m,a,-.05,-.04,b,.05,.04,{skip:'lr'});tube(m,[a,.32-.2*i/n,0],[b,.32-.2*(i+1)/n,0],.025);tube(m,[a,.05,0],[b,.32-.2*(i+1)/n,0],.016)}k.pushM(new THREE.Matrix4().makeRotationX(Math.PI/2));k.cyl('paint#f3f1ea',2.6,.05,0,.26,.03,{seg:16});k.pop();k.pop();k.pop()};
  boom(-11.55,2.4,1,1.02);boom(11.55,-13.4,-1,1.12);
  for(const x of[-13.1,-11.95])k.bar('paint#3a3230',[x,0,4.2],[x,1.75,4.2],.03,6);k.boxAB('paint#4a2f28',-13.05,.62,4.17,-12.0,1.4,4.23);k.boxAB('paint#3a3230',-13.15,1.5,4.18,-11.9,1.54,4.22);k.sign(['STOP','CHECK POST','M.A.N.I.T. BPL'],-12.525,1.01,4.235,.98,.74,{fg:'#efe6d6',size:.76,far:120});
  k.prop('desk',2.75,.6,.45,0);k.prop('chair',2.75,.6,-.25,0);k.prop('bench',12.55,.18,3.2,-Math.PI/2);k.prop('bench',-12.7,.18,-6.4,Math.PI/2);k.prop('dustbin',-12.6,.18,6.6);k.prop('dustbin',12.6,.18,6.2);
  // small notice board on the yellow wall, boundary walls running off to both sides
  k.boxAB(YL,-26,0,.35,PL-.7,2.0,.6,{skip:'b',solid:true});k.boxAB('plaster#d6c077',-26,2.0,.28,PL-.7,2.12,.67);k.boxAB(YL,PR+.6,0,-.1,27,2.0,.15,{skip:'b',solid:true});k.boxAB('plaster#d6c077',PR+.6,2.0,-.17,27,2.12,.22);k.lod('mid',()=>{for(let i=0;i<5;i++){k.boxAB(CR,-25.8+i*2.75,0,.25,-25.4+i*2.75,2.3,.7,{skip:'b'});k.boxAB(CR,15.6+i*2.75,0,-.2,16+i*2.75,2.3,.25,{skip:'b'})}});
  reserve(W,[[-15,-14],[15,-14],[15,25],[-15,25]].map(([x,z])=>{const p=k.world(x,0,z);return[p[0],p[2]]}));
  k.done();const at=(x,z)=>{const p=k.world(x,0,z);return[+p[0].toFixed(1),+p[2].toFixed(1)]};
  W.addPlace({id:'maingate',name:'Main Gate',cat:'landmark',pos:at(-4.5,21),face:Math.PI/4,r:45,text:'The way in from MANIT Square. A tilted concrete slab hangs over the way in, a green steel space frame on red curved arms covers the way out, and a black granite wall stands between them.',facts:[['Outside','MANIT Square, Link Road No. 3'],['Way in','left half, under the English name'],['Way out','right half, under the Hindi name']]});
  W.addAct({id:'visit-gate',title:'Start at the main gate',sub:'Slab, space frame and the granite wall',pos:at(-7.5,16),face:Math.PI/4})}
