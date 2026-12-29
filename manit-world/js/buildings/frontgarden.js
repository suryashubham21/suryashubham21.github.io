// The formal garden in front of the Main Building. Positions come from the drone picture (camera solved from the building and the roads):
// axis from the tall flag at the west end, over a long soil strip inside a ring of hedge, a fountain and star beds, to a round bed in a lawn.
import * as THREE from 'three';
import {Kit} from '../core/kit.js';
import {rng} from '../core/util.js';
import {canvas,SANS} from './mb_draw.js';
import {reserve,tuft,hedgeRow} from './mb_util.js';
const O=[-96,-66.7],U=[.807,.59],V=[-.59,.807],G=(u,v)=>[O[0]+U[0]*u+V[0]*v,O[1]+U[1]*u+V[1]*v],FLAG=G(-43.2,0),BED=[-55.6,-44.7],YAW=Math.atan2(U[0],U[1]);
export default async function build(W){const H=(x,z)=>W.terrain.height(x,z),k=new Kit(W,'frontgarden',{at:[0,0],y:0}),r=rng(23);
  const P3=(p,o)=>[p[0],H(p[0],p[1])+o,p[1]],up=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  /** quad on the ground, corners in any winding */
  const Q=(m,a,b,c,d,o)=>{const p=up(a,b,c)<0?[a,b,c,d]:[d,c,b,a];k.poly(m,p.map(q=>P3(q,o)),p.map(q=>[q[0],q[1]]),[0,1,0])};
  /** rectangle in garden axes, cut into pieces of at most 4 m so that it lies on the terrain */
  const rect=(m,u0,v0,u1,v1,o)=>{const nu=Math.ceil(Math.abs(u1-u0)/4),nv=Math.ceil(Math.abs(v1-v0)/4);for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=u0+(u1-u0)*i/nu,b=u0+(u1-u0)*(i+1)/nu,c=v0+(v1-v0)*j/nv,d=v0+(v1-v0)*(j+1)/nv;Q(m,G(a,c),G(b,c),G(b,d),G(a,d),o)}};
  const line=(m,pts,w,h,base=0)=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5));for(let j=0;j<n;j++){const p=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],q=[a[0]+(b[0]-a[0])*(j+1)/n,a[1]+(b[1]-a[1])*(j+1)/n];k.beam(m,P3(p,base+h/2),P3(q,base+h/2),w,h)}}};
  const arc=(c,R,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return G(c[0]+Math.cos(a)*R,c[1]+Math.sin(a)*R)});
  const YE='paint#d9c25a',BR='brick#a9654c',SOIL='soil#bd9383',PATH='paver#b98a76',LAWN='grass#f0e6b8',RINGC='grass#d8e07a',HED='leaf#4a6126',DRYH='leaf#6a6a3a';
  /** clipped hedge along a line, planted by env/flora.js */
  const hedge=(m,pts,w,h)=>hedgeRow(W,pts,w,h,m===DRYH?[1.12,.98,.66]:[1,1,1]);
  // ---- ring garden: soil strip, two half circles, ring of hedge, outer panels
  const C=[-20,0],hw=4.6,R1=15.9,R0=13.7,e=5.35;
  rect(SOIL,-40.7,-hw,0,hw,.05);k.lod('mid',()=>{for(let i=0;i<13;i++){const v=-hw+.35+i*.71;for(let j=0;j<10;j++)Q('soil#a17868',G(-40.5+j*4.05,v),G(-36.45+j*4.05,v),G(-36.45+j*4.05,v+.3),G(-40.5+j*4.05,v+.3),.062)}});
  for(const s of[-1,1]){const n=22,a0=Math.asin(e/R0),A=i=>a0+(Math.PI-2*a0)*i/n;for(let i=0;i<n;i++){const p=a=>[C[0]+Math.cos(a)*R0,Math.sin(a)*R0*s],q=[p(A(i)),p(A(i+1))];const mid=[(q[0][0]),e*s],mie=[(q[1][0]),e*s];const nv=3;for(let j=0;j<nv;j++){const L=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],a=L(mid,q[0],j/nv),b=L(mie,q[1],j/nv),c=L(mie,q[1],(j+1)/nv),d=L(mid,q[0],(j+1)/nv);Q(LAWN,G(...a),G(...b),G(...c),G(...d),.045)}}
    const b0=Math.asin(5.0/R1),N=26,B=i=>b0+(Math.PI-2*b0)*i/N;for(let i=0;i<N;i++){const f=(R,a)=>G(C[0]+Math.cos(a)*R,Math.sin(a)*R*s);Q(RINGC,f(R0,B(i)),f(R0,B(i+1)),f(R1,B(i+1)),f(R1,B(i)),.055)}
    const ring=(R,a)=>Array.from({length:23},(_,i)=>{const t=a+(Math.PI-2*a)*i/22;return G(C[0]+Math.cos(t)*R,Math.sin(t)*R*s)});line(YE,ring(R0,a0),.14,.16);hedgeRow(W,ring(R0+1.1,Math.asin(5.1/(R0+1.1))),1.45,.34,[1.9,1.55,.55]);line(BR,ring(R1+.12,b0),.16,.2);
    // yellow edging beside the strip and along the outer rectangle
    line(YE,[G(C[0]-Math.cos(a0)*R0,e*s),G(C[0]+Math.cos(a0)*R0,e*s)],.14,.16);line(YE,[G(-41.5,(hw+.75)*s),G(C[0]-15.2,(hw+.75)*s)],.14,.16);line(YE,[G(C[0]+15.2,(hw+.75)*s),G(1.6,(hw+.75)*s)],.14,.16);
    line(YE,[G(-42,16.1*s),G(1.8,16.1*s)],.14,.18);line(YE,[G(5,16.1*s),G(21.5,16.1*s)],.14,.18);
    // panels outside the ring are plain lawn; a cross path closes them
    line(BR,[G(1.9,-16.1),G(1.9,16.1)],.16,.12);line(BR,[G(4.7,-16.1),G(4.7,16.1)],.16,.12);line(BR,[G(-42.2,s*16.1),G(-42.2,s*4)],.16,.12);line(BR,[G(-43.6,s*16.1),G(-43.6,s*4)],.16,.12);rect(PATH,-43.5,s>0?4:-16,-42.3,s>0?16:-4,.045)}
  rect(PATH,2,-16,4.6,16,.05);
  // ---- fountain court with star beds
  const fu=10.3;for(let i=0;i<8;i++){const a=i/8*6.283+.39,b=a+.785,p=G(fu+Math.cos(a)*2.4,Math.sin(a)*2.4),q=G(fu+Math.cos(b)*2.4,Math.sin(b)*2.4);line('concrete#d8c9b4',[p,q],.38,.5);const c=G(fu,0);k.poly('paint#4b6a66',[P3(c,.34),P3(q,.34),P3(p,.34)],[[0,0],[1,0],[0,1]],[0,1,0]);const o=G(fu+Math.cos(a)*3.4,Math.sin(a)*3.4),o2=G(fu+Math.cos(b)*3.4,Math.sin(b)*3.4);Q(PATH,p,q,o2,o,.06);const A=k.world(p[0],0,p[1]);W.physics.seg(p,q,.4,H(p[0],p[1])-1,H(p[0],p[1])+.5)}
  k.lod('mid',()=>{for(let i=0;i<14;i++){const a=r()*6.28,d=r()*1.1,[x,z]=G(fu+Math.cos(a)*d,Math.sin(a)*d);k.cyl(r()<.5?'rubble#b9a58f':'rubble#a08a74',x,H(x,z)+.2,z,.28+r()*.3,.35+r()*.7,{seg:6,r2:.12})}const[x,z]=G(fu,0);k.cyl('concrete#c9bca6',x,H(x,z),z,.12,1.7,{seg:8});k.cyl('concrete#d8c9b4',x,H(x,z)+1.6,z,.18,.18,{seg:12,r2:.62})});
  for(const s of[-1,1]){const ap=G(18.6,2.1*s),a=G(20.2,15.4*s),b=G(6.8,14.1*s);line(YE,[ap,a],.18,.22);line(YE,[ap,b],.18,.22);line(YE,[a,G(20.6,2.4*s)],.12,.14);k.lod('mid',()=>{for(let i=0;i<34;i++){const t=r(),q=[ap[0]+(b[0]-ap[0])*t+(r()-.5)*.7,ap[1]+(b[1]-ap[1])*t+(r()-.5)*.7];tuft(W,r()<.4?'leaf#8a3b3f':r()<.6?'leaf#b9a03c':'leaf#4d6a2a',q[0],H(...q),q[1],.18*1.25)}});
    // brown clipped hedges that close the lawn, with the opening on the axis
    hedge(DRYH,[G(23.4,16*s),G(22.6,4.4*s)],1.1,.55,'leaf#6a6236')}
  const pit=G(21,-13.4);for(let i=0;i<9;i++){const a=i/9*6.283,b=(i+1)/9*6.283;k.poly('soil#8d6355',[P3(pit,.05),P3([pit[0]+Math.cos(b)*1.7,pit[1]+Math.sin(b)*1.7],.05),P3([pit[0]+Math.cos(a)*1.7,pit[1]+Math.sin(a)*1.7],.05)],[[0,0],[1,0],[0,1]],[0,1,0])}
  // ---- lawn with the round bed, four small beds and clipped round bushes
  const LW=[[-29.6,-62.7],[-67.3,-65.6],[-86.3,-39.5],[-52,-20.4],[-33.8,-16.7]];hedge(DRYH,[LW[1],LW[0]],1.1,.6,'leaf#6a6236');hedge(DRYH,[[-29.6,-62.7],[-33.8,-16.7]],1.1,.55,'leaf#5c6a30');line(YE,[LW[2],LW[3],LW[4]],.14,.16);
  const disc=(c,R,m,o,n=20)=>{const rs=R>3?[0,R*.5,R]:[0,R];for(let j=0;j<rs.length-1;j++)for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(q,t)=>[c[0]+Math.cos(t)*q,c[1]+Math.sin(t)*q];if(rs[j]===0)k.poly(m,[P3(c,o),P3(p(rs[1],b),o),P3(p(rs[1],a),o)],[c,p(rs[1],b),p(rs[1],a)],[0,1,0]);else Q(m,p(rs[j],a),p(rs[j],b),p(rs[j+1],b),p(rs[j+1],a),o)}};
  const circ=(c,R,n=24)=>Array.from({length:n+1},(_,i)=>[c[0]+Math.cos(i/n*6.2832)*R,c[1]+Math.sin(i/n*6.2832)*R]);
  disc(BED,5.2,'soil#94604f',.06,24);line(BR,circ(BED,5.3),.2,.2);for(const c of[[-51.6,-54.2],[-46.2,-41.3],[-59.6,-35.8],[-65.3,-48.4]]){disc(c,1.05,'soil#86594b',.055,10);k.lod('mid',()=>{for(let i=0;i<6;i++){const a=r()*6.28,x=c[0]+Math.cos(a)*.6,z=c[1]+Math.sin(a)*.6;tuft(W,'leaf#5f7a34',x,H(x,z),z,.16*1.25)}})}
  k.lod('mid',()=>{for(let i=0;i<70;i++){const a=r()*6.28,d=Math.sqrt(r())*4.8,x=BED[0]+Math.cos(a)*d,z=BED[1]+Math.sin(a)*d;tuft(W,['leaf#c24a3a','leaf#e0b83c','leaf#5f7a34','leaf#5f7a34'][r()*4|0],x,H(x,z),z,(.13+r()*.07)*1.25)}});
  W.props.define('fg_ball',()=>{},{grow:[['ball',0,0,0,1]],solid:[1.2,1.2,1.6]});
  for(const[x,z,s]of[[-40.6,-57.4,1],[-31.8,-48.6,1.02],[-34.2,-32.4,1.05],[-53.6,-58.8,.95],[-65.6,-54,1.18],[-62,-31.5,1.08],[-73.2,-42.8,1.1],[-46.5,-26,1]])W.props.put('fg_ball',x,H(x,z)-.05,z,r()*6,{s});
  // side hedge with yellow flowers along the north edge, and the earth of the open bed beside the flag
  hedge(HED,[G(-41,-17.6),G(-2,-17.6)],1,.6,'leaf#5f7a34');k.lod('mid',()=>{for(let i=0;i<60;i++){const u=-41+r()*39,[x,z]=G(u,-17.6+(r()-.5)*1.1);tuft(W,r()<.6?'leaf#e6b91e':'leaf#d99a24',x,H(x,z)+.45,z,(.14+r()*.12)*1.25)}});hedge(HED,[G(-38,17.4),G(1,17.4)],.9,.55,'leaf#5f7a34');
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const a=G(-45-i*4,-6-j*3.6),b=G(-49-i*4,-6-j*3.6),c=G(-49-i*4,-9.6-j*3.6),d=G(-45-i*4,-9.6-j*3.6);if(-45-i*4<-44)Q('soil#c39378',a,b,c,d,.045)}
  // ---- flag: plinth in the shape of a four-pointed star, pole, cloth
  const[fx,fz]=FLAG,fy=H(fx,fz);k.in(fx,fy,fz,YAW,()=>{const star=(R,q,n=6)=>{const p=[];for(let i=0;i<4;i++){const a=i*Math.PI/2,b=a+Math.PI/2;for(let j=0;j<n;j++){const t=j/n,x=Math.cos(a)*(1-t)+Math.cos(b)*t,z=Math.sin(a)*(1-t)+Math.sin(b)*t,s=1-q*4*t*(1-t);p.push([x*R*s,z*R*s])}}return p};
    k.prism('granite#2b2d31',star(3.1,.10),0,.32,{});k.prism('granite#1f2124',star(2.6,.12),.32,.72,{});k.prism('granite#26282c',star(1.5,.12),.72,1.15,{});k.collide(-1.7,-1.7,1.7,1.7,0,1.15);k.collide(-.4,-.4,.4,.4,1.15,29);
    for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;k.cyl('paint#c9ccca',Math.cos(a)*2.9,0,Math.sin(a)*2.9,.04,.9,{seg:6})}
    let y0=1.15;const T=[[.3,.27,9],[.27,.22,9.5],[.22,.16,9.4]];for(const[a,b,h]of T){k.cyl('paint#f1f1ee',0,y0,0,a,h,{seg:16,r2:b});k.cyl('paint#dcdcd8',0,y0,0,a+.03,.14,{seg:16});y0+=h}k.cyl('paint#e9e4cf',0,y0,0,.16,.12,{seg:12,r2:.3});k.cyl('paint#e9e4cf',0,y0+.12,0,.3,.22,{seg:12,r2:.3});k.cyl('paint#e9e4cf',0,y0+.34,0,.3,.24,{seg:12,r2:.04});k.boxAB('granite#26282c',.42,1.15,-.35,.95,2.35,.35)});
  const cloth=canvas(1200,800,(g,w,h)=>{g.fillStyle='#ff9933';g.fillRect(0,0,w,h/3);g.fillStyle='#ffffff';g.fillRect(0,h/3,w,h/3);g.fillStyle='#138808';g.fillRect(0,h*2/3,w,h/3);g.translate(w/2,h/2);const R=h/3*.48;g.strokeStyle=g.fillStyle='#000086';g.lineWidth=R*.17;g.beginPath();g.arc(0,0,R*.91,0,7);g.stroke();g.beginPath();g.arc(0,0,R*.17,0,7);g.fill();for(let i=0;i<24;i++){g.save();g.rotate(i/24*Math.PI*2);g.beginPath();g.moveTo(R*.15,0);g.lineTo(R*.5,R*.07);g.lineTo(R*.9,0);g.lineTo(R*.5,-R*.07);g.fill();g.beginPath();g.arc(Math.cos(Math.PI/24)*R*.86,Math.sin(Math.PI/24)*R*.86,R*.035,0,7);g.fill();g.restore()}});
  const t=new THREE.CanvasTexture(cloth);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const FW=9,FH=6,geo=new THREE.PlaneGeometry(FW,FH,36,16);geo.translate(FW/2,-FH/2,0);const mat=new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide}),uT=W.mats.uni.uTime,uWind={value:.62},DEF=`uniform float uT,uWind;
vec3 wave(vec2 p){float a=p.x/9.,s=a*(.35+.65*a),w=uWind,f=p.x*1.15-uT*(2.2+2.4*w)+p.y*.22;float z=(sin(f)*.62+sin(f*1.9+p.y*.8+1.3)*.24+sin(uT*.7+p.x*.35)*.55)*s*(.55+.75*w);float dr=(1.-w)*(1.7*a*a+.9*a);float x=p.x*(1.-.16*(1.-w)*a-.05*a);return vec3(x,p.y*(1.-.10*(1.-w)*a)-dr*3.1+sin(f*.8)*.10*s,z);}`;
  mat.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uWind=uWind;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+DEF).replace('#include <beginnormal_vertex>','vec3 w0=wave(position.xy),wx=wave(position.xy+vec2(.05,0.)),wy=wave(position.xy+vec2(0.,.05));vec3 objectNormal=normalize(cross(wx-w0,wy-w0));').replace('#include <begin_vertex>','vec3 transformed=w0;')};
  const dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});dep.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uWind=uWind;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+DEF).replace('#include <begin_vertex>','vec3 transformed=wave(position.xy);')};
  const flag=new THREE.Mesh(geo,mat);flag.customDepthMaterial=dep;flag.castShadow=flag.receiveShadow=true;flag.position.set(fx,fy+28.75,fz);flag.rotation.y=-.62;flag.frustumCulled=false;flag.name='tricolour';W.scene.add(W.lod(flag,fx,fz,6,1500));W.flag=flag;
  W.onUpdate((dt,e)=>{const g=.58+.2*Math.sin(e*.13)+.1*Math.sin(e*.41+1.7)+(W.weather.rain||0)*.15;uWind.value=Math.max(.25,Math.min(.95,g))},{every:.05,near:[fx,fz,900]});
  // ---- blue bicycle shed and the ATM hut at the north end of the forecourt
  {const y=H(13.6,-116);k.in(13.6,y,-116,0,()=>{for(let i=0;i<5;i++){const z=-6.6+i*3.3;for(const x of[-2.2,2.2])k.bar('paint#7d868a',[x,0,z],[x,x<0?2.35:2.75,z],.045,6);k.bar('paint#7d868a',[-2.3,2.34,z],[2.3,2.76,z],.035,5);for(const x of[-2.2,2.2])k.collide(x-.06,z-.06,x+.06,z+.06,0,2.3)}k.quad('sheet:roofBlue',[-2.6,2.4,7.1],[2.6,2.88,7.1],[2.6,2.88,-7.1],[-2.6,2.4,-7.1]);k.quad('sheet#8fb9c9',[-2.6,2.37,-7.1],[2.6,2.85,-7.1],[2.6,2.85,7.1],[-2.6,2.37,7.1])});reserve(W,[[10.6,-124],[16.6,-124],[16.6,-108],[10.6,-108]]);
    const ay=H(1.6,-97.6);k.flat('paver#b2503f',[[-2.4,-102],[5,-102],[5,-93],[-2.4,-93]],ay+.06);k.in(1.2,ay,-97.6,Math.PI/2,()=>{const w=k.W.mats&&'plaster#f3f1ea';k.boxAB(w,-1.9,0,-1.6,1.9,2.9,1.4,{skip:'b',solid:true});k.boxAB('paint#f7f6f2',-2.3,2.9,-2,2.3,3.06,2.1);k.boxAB('paint#2c5fa8',-1.9,2.3,1.4,1.9,2.85,1.46);k.sign(['ATM   एटीएम'],0,2.58,1.47,2.6,.4,{fg:'#fff',size:.8,far:160});k.quad('glass#3c4a50',[-1.5,.1,1.415],[.2,.1,1.415],[.2,2.2,1.415],[-1.5,2.2,1.415]);for(const x of[-1.5,-.68,.14])k.boxAB('paint#c9cbc8',x,.1,1.41,x+.06,2.2,1.45);k.boxAB('paint#dcdad3',.7,1.6,1.4,1.5,2.15,1.7,{skip:'k'});k.boxAB('concrete#b9b2a4',-1.7,0,1.4,.4,.12,2.3)});reserve(W,[[-3,-103],[6,-103],[6,-92],[-3,-92]])}
  k.done();
  const at=(u,v,f)=>{const[x,z]=G(u,v);return{pos:[x,H(x,z),z],face:f}},toFlag=YAW+Math.PI;W.anchor('flag',[at(-39.4,0,toFlag),at(-42.4,3.9,Math.atan2(-V[0],-V[1])),at(-42.4,-3.9,Math.atan2(V[0],V[1]))].map(a=>({...a,pos:a.pos.map(v=>+v.toFixed(2))})));
  const p=G(-33,0),b=G(24.5,0);
  W.addPlace({id:'flag',name:'The tall tricolour',cat:'landmark',pos:p.map(v=>+v.toFixed(1)),face:toFlag,r:38,text:'A very tall white pole on a black stone star carries the national flag at the west end of the garden, on the axis that leads to the Main Building.',facts:[['Look for','the 24 spokes of the Ashoka Chakra']]});
  W.addPlace({id:'frontgarden',name:'Front garden',cat:'nature',pos:b.map(v=>+v.toFixed(1)),face:YAW,r:34,text:'A formal garden on one long axis: a red soil strip inside a ring of clipped hedge, a small stone fountain between star-shaped beds, then a lawn with round bushes and a round flower bed.'});
  W.addAct({id:'visit-flag',title:'Stand under the big flag',sub:'West end of the front garden',pos:p.map(v=>+v.toFixed(1)),face:toFlag})}
