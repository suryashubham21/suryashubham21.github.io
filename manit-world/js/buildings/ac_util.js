// Helpers shared by the academic buildings: mirrored drawing, eaves, round holes, curved signs and a few street props.
import * as THREE from 'three';
import {area,inset} from '../core/util.js';

/** Draws in a frame that may be mirrored left/right and front/back without turning faces inside out. (u,v) -> kit (sx*u, sz*v). */
export class Mir{
  constructor(k,sx=1,sz=1){this.k=k;this.sx=sx;this.sz=sz}
  p(u,v){return[this.sx*u,this.sz*v]}
  pts(a){return a.map(q=>this.p(q[0],q[1]))}
  /** skip letters in drawing terms: i/o = low/high u, n/p = low/high v, t b = top bottom. */
  box(ref,u0,v0,y0,u1,v1,y1,o={}){const a=this.sx*u0,b=this.sx*u1,c=this.sz*v0,d=this.sz*v1;let s='';for(const q of o.skip||'')s+=q==='i'?(this.sx>0?'l':'r'):q==='o'?(this.sx>0?'r':'l'):q==='n'?(this.sz>0?'k':'f'):q==='p'?(this.sz>0?'f':'k'):q;
    this.k.boxAB(ref,Math.min(a,b),y0,Math.min(c,d),Math.max(a,b),y1,Math.max(c,d),{...o,skip:s});return this}
  /** left/right ends of a face that looks towards `to` (a direction). */
  ends(a,b,to){const A=this.p(...a),B=this.p(...b),t=[this.sx*to[0],this.sz*to[1]];const flip=-(B[1]-A[1])*t[0]+(B[0]-A[0])*t[1]<0;return flip?[B,A,true]:[A,B,false]}
  /** kit.wall, with openings measured from a whatever the mirroring. */
  wall(ref,a,b,to,y0,y1,ops=[],o={}){const[A,B,f]=this.ends(a,b,to),L=Math.hypot(A[0]-B[0],A[1]-B[1]);this.k.wall(ref,A,B,y0,y1,f?ops.map(q=>({...q,x:L-q.x-q.w})):ops,o);return this}
  /** Local frame on a face: x runs left to right for the viewer. fn(k,L,flip) */
  on(a,b,to,y0,fn){const[A,B,f]=this.ends(a,b,to);this.k.onWall(A,B,y0,(k,L)=>fn(k,L,f));return this}
  flat(ref,pts,y,o={}){this.k.flat(ref,this.pts(pts),y,{...o,holes:(o.holes||[]).map(h=>this.pts(h))});return this}
  prism(ref,pts,y0,y1,o={}){this.k.prism(ref,this.pts(pts),y0,y1,{...o,holes:(o.holes||[]).map(h=>this.pts(h))});return this}
  cyl(ref,u,y,v,r,h,o){this.k.cyl(ref,this.sx*u,y,this.sz*v,r,h,o);return this}
  bar(ref,a,b,r,seg){this.k.bar(ref,[this.sx*a[0],a[1],this.sz*a[2]],[this.sx*b[0],b[1],this.sz*b[2]],r,seg);return this}
  beam(ref,a,b,w,h){this.k.beam(ref,[this.sx*a[0],a[1],this.sz*a[2]],[this.sx*b[0],b[1],this.sz*b[2]],w,h);return this}
  rail(a,b,y,o){this.k.rail(this.p(...a),this.p(...b),y,o);return this}
  yaw(du,dv){return Math.atan2(this.sx*du,this.sz*dv)}
  prop(name,u,y,v,face=[0,1],o={}){this.k.prop(name,this.sx*u,y,this.sz*v,this.yaw(...face),o);return this}
  /** Anchor or interaction spot in world terms. */
  spot(u,y,v,face=[0,1]){return{pos:this.k.world(this.sx*u,y,this.sz*v),face:this.k.yaw+this.yaw(...face)}}
}

/** Drawing along one straight facade. s runs along it, d outwards from the facade line. */
export class Strip{
  constructor(m,axis,c,dir){this.m=m;this.ax=axis;this.c=c;this.dir=dir;this.to=axis==='u'?[0,dir]:[dir,0]}
  p(s,d){return this.ax==='u'?[s,this.c+this.dir*d]:[this.c+this.dir*d,s]}
  box(ref,s0,d0,y0,s1,d1,y1,o){const a=this.p(s0,d0),b=this.p(s1,d1);this.m.box(ref,Math.min(a[0],b[0]),Math.min(a[1],b[1]),y0,Math.max(a[0],b[0]),Math.max(a[1],b[1]),y1,this.fix(o));return this}
  // skip letters here: f front, k back, l low s, r high s, t, b
  fix(o={}){if(!o.skip)return o;let s='';for(const q of o.skip)s+=q==='f'?(this.ax==='u'?(this.dir>0?'p':'n'):(this.dir>0?'o':'i')):q==='k'?(this.ax==='u'?(this.dir>0?'n':'p'):(this.dir>0?'i':'o')):q==='l'?(this.ax==='u'?'i':'n'):q==='r'?(this.ax==='u'?'o':'p'):q;return{...o,skip:s}}
  wall(ref,s0,s1,d,y0,y1,ops,o){this.m.wall(ref,this.p(s0,d),this.p(s1,d),this.to,y0,y1,ops,o);return this}
  rail(s0,s1,d,y,o){this.m.rail(this.p(s0,d),this.p(s1,d),y,o);return this}
}

/** Tilted fascia with a thin lip and a soffit, all round a roof outline (kit coordinates). y = roof slab.
 *  o: ref, out (lip beyond the outline), top (height of the upstand), setback of its top edge, lip, deep (how far the soffit goes in), skip:(i)=>bool */
export function eave(k,poly,y,o={}){const P=area(poly)>0?poly:[...poly].reverse(),r=o.ref,out=o.out??.8,H=o.top??.95,lip=o.lip??.16,deep=o.deep??1;
  const A=inset(P,-out),B=inset(P,-(o.at??.1)),C=inset(P,o.thick??.2),S=inset(P,deep),n=P.length,yl=y-(o.drop??.1);
  for(let i=0;i<n;i++){if(o.skip?.(i,P))continue;const j=(i+1)%n,q=(m,a,ya,b,yb,c,yc,d,yd)=>k.quad(m,[a[0],ya,a[1]],[b[0],yb,b[1]],[c[0],yc,c[1]],[d[0],yd,d[1]]);
    q(r,A[j],yl,A[i],yl,B[i],y+H,B[j],y+H);                 // sloping face
    q(o.lipRef||r,A[j],yl-lip,A[i],yl-lip,A[i],yl,A[j],yl); // lip
    q(o.soffit||r,S[j],yl-lip,S[i],yl-lip,A[i],yl-lip,A[j],yl-lip);
    q(r,B[j],y+H,B[i],y+H,C[i],y+H,C[j],y+H);q(o.inner||r,C[i],y,C[j],y,C[j],y+H,C[i],y+H)}}

/** A wall panel p0->p1 (kit points, left to right) with one full round opening. */
export function roundHole(k,ref,p0,p1,y0,y1,cx,cy,r,o={}){k.onWall(p0,p1,y0,(q,L)=>{const n=o.seg||28,H=y1-y0,t=o.t||.25,ring=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;ring.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}
  const V=a=>a.map(p=>new THREE.Vector2(...p)),out=[[0,0],[L,0],[L,H],[0,H]],hole=[...ring].reverse(),all=[...out,...hole];
  for(const tr of THREE.ShapeUtils.triangulateShape(V(out),[V(hole)])){let[a,b,c]=tr.map(i=>all[i]);if((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])<0)[b,c]=[c,b];q.poly(ref,[a,b,c].map(p=>[p[0],p[1],0]),[a,b,c],[0,0,1]);q.poly(o.inner||ref,[a,c,b].map(p=>[p[0],p[1],-t]),[a,c,b],[0,0,-1])}
  for(let i=0;i<n;i++){const a=ring[i],b=ring[(i+1)%n];q.quad(o.jamb||ref,[a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],-t],[a[0],a[1],-t])}
  if(k.solid)q.collide(0,-t,L,0,0,H)});return k}

/** Plain wall that follows a bent line without breaking the texture. pts in (u,v), `to` = side it is seen from. o: t, inner, uv (texture stretch), solid */
export function bandWall(m,ref,pts,to,y0,y1,o={}){const k=m.k,t=o.t||.25,q=o.uv||.5;let U=0;for(let i=0;i<pts.length-1;i++){const[a,b,f]=m.ends(pts[i],pts[i+1],to),l=Math.hypot(a[0]-b[0],a[1]-b[1]),ua=(f?-(U+l):U)*q,ub=(f?-U:U+l)*q;U+=l;const H=y1-y0;k.onWall(a,b,y0,()=>{k.poly(ref,[[0,0,0],[l,0,0],[l,H,0],[0,H,0]],[[ua,0],[ub,0],[ub,H*q],[ua,H*q]],[0,0,1]);
  if(o.inner!==false){k.poly(o.inner||ref,[[l,0,-t],[0,0,-t],[0,H,-t],[l,H,-t]],[[ub,0],[ua,0],[ua,H*q],[ub,H*q]],[0,0,-1]);k.quad(o.cap||ref,[0,H,0],[l,H,0],[l,H,-t],[0,H,-t]);if(i===0||i===pts.length-2){k.quad(ref,[0,0,-t],[0,0,0],[0,H,0],[0,H,-t]);k.quad(ref,[l,0,0],[l,0,-t],[l,H,-t],[l,H,0])}}
  if(o.solid!==false)k.collide(-.02,-t,l+.02,0,0,H)})}}

/** Text that follows a bent wall. pts: kit points left to right as read. y = bottom, h = height. lines like kit.sign. */
export function bentSign(k,pts,y,h,draw,o={}){const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const L=len.at(-1),px=Math.min(o.px||110,2048/L),c=document.createElement('canvas');c.width=Math.round(L*px);c.height=Math.max(16,Math.round(h*px));const g=c.getContext('2d');draw(g,c.width,c.height);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const p=[],u=[],ix=[],nn=[];
  pts.forEach((q,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);for(const s of[0,1]){p.push(q[0]-dz/l*(o.off||.03),y+s*h,q[1]+dx/l*(o.off||.03));nn.push(-dz/l,0,dx/l);u.push(len[i]/L,s)}if(i){const e=i*2;ix.push(e-2,e,e-1,e-1,e,e+1)}});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G.setIndex(ix);
  const m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({map:t,roughness:.75}));m.receiveShadow=true;m.applyMatrix4(k.M);const w=k.world(pts[pts.length>>1][0],0,pts[pts.length>>1][1]);k.extra.push([m,o.far||700,w[0],w[2]]);return m}
export const FONT="'Hanken Grotesk','Noto Sans Devanagari',Arial,sans-serif";
/** Fit text into a width on a 2d context. */
export function fit(g,t,x,y,maxw,size,weight=800,font=FONT,fill=false){g.font=`${weight} ${size}px ${font}`;const w=g.measureText(t).width;g.save();g.translate(x,y);if(w>maxw||fill)g.scale(maxw/w,1);g.fillText(t,0,0);g.restore()}

/** Arc through a and b that bulges by s to the left of a->b (in u,v). Returns f(t) for t 0..1 and its length. */
export function arc(a,b,s){const dx=b[0]-a[0],dz=b[1]-a[1],c=Math.hypot(dx,dz),R=(c*c/4+s*s)/(2*s),nx=-dz/c,nz=dx/c,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,cx=mx+nx*(s-R),cz=mz+nz*(s-R),h=Math.asin(c/2/R),base=Math.atan2(nz,nx);
  return{len:2*R*h,at:t=>{const an=base+h-2*h*t;return[cx+Math.cos(an)*R,cz+Math.sin(an)*R]}}}

/** Rows of solar tables that face world south. rect in kit axes [x0,z0,x1,z1]; south = +1 or -1 along kit z. */
export function solarRows(k,x0,z0,x1,z1,y,o={}){const pitch=o.pitch||5.6,d=o.depth||3.6,s=o.south||1,lo=.55,hi=1.55;let n=0;for(let z=z0+d/2+.4;z+d/2<=z1-.2;z+=pitch){const zl=z+s*d/2,zh=z-s*d/2;for(let x=x0;x<x1-3;x+=12.4){const e=Math.min(x1,x+12);n++;
      const a=[x,y+lo,zl],b=[e,y+lo,zl],c=[e,y+hi,zh],f=[x,y+hi,zh];if(s>0){k.quad('solar',a,b,c,f);k.quad('paint#8b9094',f,c,b,a)}else{k.quad('solar',b,a,f,c);k.quad('paint#8b9094',c,f,a,b)}
      k.lod('mid',()=>{const m=Math.max(2,Math.round((e-x)/3));for(let i=0;i<=m;i++){const X=x+.2+(e-x-.4)*i/m;k.boxAB('paint#8b9094',X-.03,y,zl-.03,X+.03,y+lo,zl+.03,{skip:'tb'});k.boxAB('paint#8b9094',X-.03,y,zh-.03,X+.03,y+hi,zh+.03,{skip:'tb'})}})}}return n}

export function defineProps(W){const P=W.props;if(P._ac)return;P._ac=1;/* the two-wheelers here only stand in when env/land_vehicles.js has not defined them already */
  const wheel=(k,z,r=.26)=>{k.push(0,r,z);k.stack.push(k.M.clone());k.M.multiply(new THREE.Matrix4().makeRotationZ(Math.PI/2));k.cyl('paint#17181a',0,-.05,0,r,.1,{seg:12,bottom:true});k.cyl('steel#b9bcbe',0,-.055,0,r*.55,.11,{seg:8,bottom:true});k.M=k.stack.pop();k.pop()};
  const scooter=(name,c)=>P.define(name,k=>{wheel(k,.58);wheel(k,-.55);const p='paint'+c;k.boxAB(p,-.17,.28,-.8,.17,.72,-.1);k.boxAB(p,-.13,.22,-.1,.13,.34,.36);k.quad(p,[-.19,.3,.34],[.19,.3,.34],[.16,.98,.5],[-.16,.98,.5]);k.quad(p,[.19,.3,.33],[-.19,.3,.33],[-.16,.98,.49],[.16,.98,.49]);k.boxAB(p,-.08,.42,.5,.08,.56,.78);k.boxAB('paint#1d1e20',-.15,.72,-.72,.15,.82,.0);k.boxAB('paint#1d1e20',-.33,.98,.4,.33,1.02,.45);k.boxAB(p,-.11,.95,.42,.11,1.12,.58);k.boxAB('steel#e8e8e6',-.06,.98,.58,.06,1.07,.6);k.boxAB('paint#8c1a16',-.08,.56,-.83,.08,.64,-.8);for(const x of[-.33,.33]){k.bar('paint#1d1e20',[x*.8,1.0,.43],[x*1.1,1.18,.4],.01,4);k.boxAB('paint#1d1e20',x*1.1-.05,1.16,.37,x*1.1+.05,1.24,.4)}},{far:95,solid:[.6,1.6,1]});
  scooter('ac_scooter','#8e1f22');scooter('ac_scooter2','#d9dadb');scooter('ac_scooter3','#2b3a55');
  const bike=(name,c)=>P.define(name,k=>{wheel(k,.66,.31);wheel(k,-.62,.31);const p='paint'+c;k.boxAB(p,-.13,.72,-.02,.13,.95,.42);k.boxAB('paint#1b1c1e',-.13,.76,-.72,.13,.86,.0);k.boxAB('steel#9a9da0',-.14,.32,-.15,.14,.66,.25);k.boxAB(p,-.1,.62,-.8,.1,.76,-.2);k.bar('steel#c4c7c9',[-.09,.31,.66],[-.09,1.0,.42],.025,5);k.bar('steel#c4c7c9',[.09,.31,.66],[.09,1.0,.42],.025,5);k.boxAB('paint#1b1c1e',-.36,1.0,.34,.36,1.04,.39);k.boxAB('steel#e8e8e6',-.09,.82,.5,.09,.98,.6);k.bar('steel#b5b8ba',[.17,.3,.05],[.17,.36,-.75],.04,6);k.bar('paint#222',[-.1,.3,0],[-.22,.01,.02],.015,4)},{far:95,solid:[.6,1.8,1]});
  bike('ac_bike','#1c1d22');bike('ac_bike2','#a11f24');bike('ac_bike3','#22406e');
  const car=(name,c,h=1.5)=>P.define(name,k=>{const p='paint'+c,L=1.86,w=.8;for(const z of[1.2,-1.2])for(const x of[-.72,.72]){k.push(x,.3,z);k.stack.push(k.M.clone());k.M.multiply(new THREE.Matrix4().makeRotationZ(Math.PI/2));k.cyl('paint#18191b',0,-.1,0,.3,.2,{seg:14,bottom:true});k.cyl('steel#b9bcbe',0,-.105,0,.17,.21,{seg:8,bottom:true});k.M=k.stack.pop();k.pop()}
    k.boxAB(p,-w,.28,-L,w,.86,L);k.boxAB('paint#24262a',-w-.01,.24,-L-.02,w+.01,.4,L+.02);
    const y0=.86,a=[[-w,y0,.95],[w,y0,.95],[.62,h,.25],[-.62,h,.25]],b=[[w,y0,-1.72],[-w,y0,-1.72],[-.62,h,-1.45],[.62,h,-1.45]];k.quad('glass#26313a',...a);k.quad('glass#26313a',...b);k.quad('glass#26313a',a[1],b[0],b[3],a[2]);k.quad('glass#26313a',b[1],a[0],a[3],b[2]);k.boxAB(p,-.64,h-.02,-1.47,.64,h+.03,.27);
    for(const z of[-.45])for(const s of[-1,1]){k.beam(p,[s*w,y0,z],[s*.63,h,z],.07,.03)}for(const s of[-1,1]){k.beam(p,[s*w,y0,.95],[s*.62,h,.25],.07,.05);k.beam(p,[s*w,y0,-1.72],[s*.62,h,-1.45],.09,.05);k.boxAB('steel#f0f0ea',s*.6-.14,.62,L,s*.6+.14,.76,L+.02);k.boxAB('paint#a3201c',s*.68-.1,.62,-L-.02,s*.68+.1,.84,-L);k.boxAB(p,s*(w+.08)-.07,.9,.72,s*(w+.08)+.07,1.02,.82)}k.boxAB('paint#e9e9e4',-.24,.5,-L-.03,.24,.62,-L);k.boxAB('paint#e9e9e4',-.24,.42,L,.24,.54,L+.03)},{far:190,solid:[1.75,3.75,1.45]});
  car('ac_car','#c9cccd');car('ac_car2','#f1f1ee',1.62);car('ac_car3','#7e2a2a');car('ac_car4','#6d7378',1.55);
  // plants: real ones, drawn by env/flora.js
  P.define('ac_shrub',()=>{},{grow:[['shrub',0,0,0,1.0,1.25]]});P.define('ac_flowershrub',()=>{},{grow:[['boug',0,0,0,.72,1.1]]});P.define('ac_tree',()=>{},{grow:[['neem',0,0,0,.55,1]],solid:[.3,.3,2]});
  P.define('ac_guard',k=>{for(let i=0;i<8;i++){const a=i/8*Math.PI*2;k.boxAB('paint#7a4335',Math.cos(a)*.35-.01,0,Math.sin(a)*.35-.01,Math.cos(a)*.35+.01,1.3,Math.sin(a)*.35+.01,{skip:'b'})}for(const y of[.25,.8,1.28])for(let i=0;i<8;i++){const a=i/8*Math.PI*2,b=(i+1)/8*Math.PI*2;k.beam('paint#7a4335',[Math.cos(a)*.35,y,Math.sin(a)*.35],[Math.cos(b)*.35,y,Math.sin(b)*.35],.02,.02)}},{far:110,solid:[.6,.6,1.3],grow:[['scrub',0,0,0,.42,1.05]]});
  P.define('ac_tank',k=>{k.cyl('paint#1e1f22',0,.1,0,.62,1.05,{seg:14});k.cyl('paint#1e1f22',0,1.15,0,.62,.22,{r2:.22,seg:14});k.cyl('paint#2a2b2f',0,1.37,0,.24,.07,{seg:10})},{far:420});
  P.define('ac_ac',k=>{k.boxAB('paint#d9d8d2',-.42,0,-.16,.42,.58,.16);k.cyl('paint#5c5e60',0,.29,.165,0,.001,{seg:4});k.boxAB('paint#4d5054',-.32,.08,.16,.12,.5,.17)},{far:150});
  P.define('ac_benchdesk',k=>{const w=1.15,M='paint#44484c';k.boxAB('wood#9a6636',-w,.72,.12,w,.76,.52);k.boxAB('wood#8a5a30',-w,.5,.48,w,.72,.5);k.boxAB('wood#9a6636',-w,.42,-.42,w,.46,-.12);k.boxAB('wood#8a5a30',-w,.6,-.46,w,.84,-.43);for(const x of[-w+.08,w-.08]){k.boxAB(M,x-.02,0,-.42,x+.02,.05,.5);k.boxAB(M,x-.02,.05,.44,x+.02,.72,.48);k.boxAB(M,x-.02,.05,-.3,x+.02,.42,-.26);k.boxAB(M,x-.02,.05,-.45,x+.02,.84,-.42)}},{far:60,solid:[2.3,.4,.76]});
  P.define('ac_notice',k=>{k.boxAB('wood#6a4527',-.9,1,0,.9,2.1,.05);k.boxAB('fabric#2f5a45',-.84,1.06,.05,.84,2.04,.055);const c=['#f4f1e6','#fff','#f3e6a8','#e6eef7','#f8dcd2'];for(let i=0;i<9;i++){const x=-.72+(i%5)*.33,y=1.14+(i/5|0)*.46;k.boxAB('paint'+c[i%5],x,y,.055,x+.21,y+.3,.06,{skip:'kb'})}},{far:55});
  // library furniture
  P.define('ac_stack',k=>{const g='paint#8f969a',c=['#7e2b28','#2c4a72','#b08d43','#3c6448','#cfc7b3','#57375e','#a85a2c','#394a52'];for(const x of[-1.5,-.5,.5,1.5])k.boxAB(g,x-.02,0,-.24,x+.02,2.15,.24,{skip:'b'});k.boxAB(g,-1.5,2.1,-.24,1.5,2.15,.24);k.boxAB(g,-1.5,.02,-.01,1.5,2.1,.01,{skip:'tblr'});for(let r=0;r<5;r++){const y=.08+r*.41;k.boxAB(g,-1.5,y-.03,-.24,1.5,y,.24,{skip:'lr'});for(const s of[-1,1]){let x=-1.46,i=r*3+(s>0?2:0);while(x<1.3){const w=.16+((i*37)%7)*.045,h=.24+((i*13)%4)*.025,e=Math.min(1.46,x+w);k.boxAB('paint'+c[(i*5+r)%8],x,y,s>0?.05:-.21,e,y+h,s>0?.21:-.05,{skip:s>0?'kb':'fb'});x=e+(i%5===0?.12:.004);i++}}}},{far:55,solid:[3,.5,2.1]});
  P.define('ac_readtable',k=>{const w='wood#8b5a36';k.boxAB(w,-1.25,.73,-.62,1.25,.78,.62);for(const x of[-1.1,1.1]){k.boxAB(w,x-.05,0,-.5,x+.05,.73,-.4,{skip:'t'});k.boxAB(w,x-.05,0,.4,x+.05,.73,.5,{skip:'t'})}k.boxAB(w,-1.1,.6,-.03,1.1,.73,.03,{skip:'t'});k.boxAB('wood#a87247',-1.2,.78,-.02,1.2,1.0,.02,{skip:'b'});for(const x of[-.6,.6]){k.cyl('steel#c9a85a',x,.78,0,.07,.02,{seg:8});k.bar('steel#c9a85a',[x,.8,0],[x,1.16,0],.012,5);k.boxAB('paint#2f6b4a',x-.17,1.14,-.09,x+.17,1.24,.09);k.boxAB('lamp#ffeebb',x-.15,1.13,-.07,x+.15,1.14,.07)}k.boxAB('paint#f4f1e8',-1,.78,.2,-.75,.795,.42);k.boxAB('paint#35557f',.25,.78,-.45,.47,.82,-.2)},{far:60,solid:[2.5,1.24,.8]});
  P.define('ac_bluechair',k=>{k.boxAB('fabric#2d5fa8',-.22,.42,-.2,.22,.49,.24);k.boxAB('fabric#2d5fa8',-.2,.58,-.25,.2,.95,-.2);k.bar('paint#222',[0,.45,-.1],[0,.7,-.24],.02,4);k.cyl('paint#222',0,.08,0,.03,.34,{seg:6});for(let i=0;i<5;i++){const a=i*1.257;k.beam('paint#222',[0,.08,0],[Math.cos(a)*.27,.03,Math.sin(a)*.27],.04,.03)}},{far:55});
  P.define('ac_newsrack',k=>{const w='wood#7a4d2c';for(const x of[-.8,.8])k.boxAB(w,x-.03,0,-.25,x+.03,1.5,.25);for(let r=0;r<4;r++){const y=.3+r*.33,z=.2-r*.12;k.boxAB(w,-.8,y-.03,z-.02,.8,y,z+.05);for(let i=0;i<4;i++)k.quad('paint'+['#efece2','#f6f4ee','#e9e3d2','#f2efe6'][(i+r)%4],[-.74+i*.38,y,z+.03],[-.42+i*.38,y,z+.03],[-.42+i*.38,y+.3,z-.06],[-.74+i*.38,y+.3,z-.06])}},{far:55,solid:[1.7,.5,1.5]});
  P.define('ac_pc',k=>{k.boxAB('paint#1c1d20',-.26,.12,-.02,.26,.44,.02);k.boxAB('glass#27435f',-.24,.14,.02,.24,.42,.025);k.boxAB('paint#1c1d20',-.03,.0,-.03,.03,.14,.0);k.boxAB('paint#1c1d20',-.12,0,-.1,.12,.015,.08);k.boxAB('paint#2a2b2e',-.2,0,.16,.2,.02,.3)},{far:45});
  P.define('ac_turbo',k=>{k.cyl('steel#cfd2d3',0,0,0,.16,.2,{seg:8});k.cyl('steel#dfe2e3',0,.2,0,.2,.16,{r2:.3,seg:10});k.cyl('steel#dfe2e3',0,.36,0,.3,.16,{r2:.06,seg:10})},{far:260});
}

/** Smooth spherical cap. rise = height above y, r = radius at the rim. inside:true shows the under side. */
export function dome(k,ref,x,y,z,r,rise,o={}){const n=o.seg||36,m=o.rings||9,R=(r*r+rise*rise)/(2*rise),c=rise-R,a1=Math.asin(Math.min(1,r/R)),an=rise>r?Math.PI-a1:a1;const[key,col]=k.W.mats.parse(ref),b=k.bucket(key),t=k.W.mats.tile(key),i0=b.p.length/3,v=new THREE.Vector3(),q=new THREE.Vector3(),sg=o.inside?-1:1,off=o.inside?-(o.t||.25):0;
  for(let j=0;j<=m;j++){const f=an*(1-j/m),sf=Math.sin(f),cf=Math.cos(f);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);v.set(x+ca*sf*(R+off),y+c+cf*(R+off),z+sa*sf*(R+off)).applyMatrix4(k.M);q.set(ca*sf*sg,cf*sg,sa*sf*sg).transformDirection(k.M);b.p.push(v.x,v.y,v.z);b.n.push(q.x,q.y,q.z);b.u.push(a*r/t,f*R/t);b.c.push(...col);if(v.x<k.bb[0])k.bb[0]=v.x;if(v.x>k.bb[2])k.bb[2]=v.x;if(v.z<k.bb[1])k.bb[1]=v.z;if(v.z>k.bb[3])k.bb[3]=v.z}}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=i0+j*(n+1)+i,d=a+n+1;if(o.inside)b.i.push(a,a+1,d,a+1,d+1,d);else b.i.push(a,d,a+1,a+1,d,d+1)}return k}
/** Inside face of an upright cylinder. */
export function tube(k,ref,x,y,z,r,h,seg=36){for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2,A=[x+Math.cos(a)*r,z+Math.sin(a)*r],B=[x+Math.cos(b)*r,z+Math.sin(b)*r];k.quad(ref,[A[0],y,A[1]],[B[0],y,B[1]],[B[0],y+h,B[1]],[A[0],y+h,A[1]])}}
export const circle=(x,z,r,n=36)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*Math.PI*2)*r,z+Math.sin(i/n*Math.PI*2)*r]);

/** A long opening in a wall with a dark recess and a ribbon of windows in it. S strip, [x0,w,y,h] list in wall coordinates from s0 and y0. */
export function ribbonWall(S,ref,s0,s1,d,y0,y1,list,o={}){const k=S.m.k,back=o.back||'plaster#7b4c36',rd=o.depth||.5,pw=o.pane||1.5;S.wall(ref,s0,s1,d,y0,y1,[...list.map(([x,w,y,h])=>({x,y,w,h,jamb:back})),...(o.extra||[])],{...o.wall,reveal:rd});
  for(const[x,w,y,h,p]of list){const n=Math.max(1,Math.round((w-.3)/(p||pw))),c=(w-.3)/n,gh=o.gh||h-.55;S.wall(back,s0+x,s0+x+w,d-rd,y0+y,y0+y+h,Array.from({length:n},(_,i)=>({x:.15+i*c+.08,y:(h-gh)*.6,w:c-.16,h:gh,win:{frame:o.frame||'paint:frameDark',fw:.05,glass:'glass'+(o.glass?.[(i*7+(y|0)*3)%o.glass.length]||'#33414a'),mull:c>1.3?2:1,trans:[.7]}})),{solid:false})}}
/** Flat roof with parapet, deck and a few upstands. */
export function flatRoof(m,ref,pts,y,o={}){const h=o.h||.9;m.flat(o.deck||'concrete#c5bbae',pts,y,{holes:o.holes});m.k.parapet(ref,m.pts(pts),y-(o.drop||0),h+(o.drop||0),o.t||.25,{cap:o.cap,inner:o.inner});}

/** Low gabled sheet roof over a rectangle. axis 'x'|'z' = direction of the ridge, y = eaves, rise. o: ref, edge (fascia), gable (end wall), over (eaves), end (gable overhang), skirt (height of side wall drawn below the eaves), vent (ridge ventilator) */
export function gableRoof(k,x0,z0,x1,z1,axis,y,rise,o={}){const ref=o.ref||'sheet#7fcbeb',ov=o.over??.7,en=o.end??.5,ax=axis==='x',P=(s,t,h)=>ax?[s,h,t]:[t,h,s],a0=ax?x0:z0,a1=ax?x1:z1,b0=ax?z0:x0,b1=ax?z1:x1,c=(b0+b1)/2,hw=(b1-b0)/2,sl=rise/hw,ye=y-ov*sl,yr=y+rise,s0=a0-en,s1=a1+en,ed=o.edge||'paint#3f9fcb';
  const Q=(r,a,b,c2,d,f)=>{const v=[a,b,c2,d];if(f)v.reverse();k.quad(r,...v)};
  for(const s of[-1,1]){const e=c+s*(hw+ov),f=ax?s<0:s>0; // slope planes, seen from above and from below
    const A=P(s0,e,ye),B=P(s1,e,ye),C=P(s1,c,yr),D=P(s0,c,yr),dn=h=>[h[0],h[1]-.05,h[2]];
    if(ax?s>0:s<0)k.quad(ref,A,B,C,D);else k.quad(ref,B,A,D,C);
    if(ax?s>0:s<0)k.quad(o.under||ref,dn(B),dn(A),dn(D),dn(C));else k.quad(o.under||ref,dn(A),dn(B),dn(C),dn(D));
    k.lod('mid',()=>{const g=s*.02;const lo=ax?[s0,ye-.16,Math.min(e,e+s*.06),s1,ye+.02,Math.max(e,e+s*.06)]:[Math.min(e,e+s*.06),ye-.16,s0,Math.max(e,e+s*.06),ye+.02,s1];k.boxAB(ed,...lo)})}
  for(const t of[a0,a1]){const w=t===a0?-1:1,tt=t+w*.0,g=o.gable||'plaster#efe6d2';const L=P(tt,b0,y),R=P(tt,b1,y),T=P(tt,c,yr-.02);const f=ax?w>0:w<0;if(f)k.tri(g,R,L,T);else k.tri(g,L,R,T);
    k.lod('mid',()=>{for(const s of[-1,1])k.beam(ed,P(t+w*en,c+s*(hw+ov),ye-.02),P(t+w*en,c,yr-.02),.05,.2)})}
  if(o.skirt){const g=o.gable||'plaster#efe6d2';k.boxAB(g,x0,y-o.skirt,z0,x1,y,z1,{skip:'tb'})}
  k.lod('mid',()=>{const a=P(s0,c,yr+.02),b=P(s1,c,yr+.02);k.beam(o.cap||ref,a,b,.5,.05)});
  if(o.vent){const w=.9,h=.75,r=o.vent===true?ref:o.vent,lo=ax?[a0+3,yr-.15,c-w,a1-3,yr+h,c+w]:[c-w,yr-.15,a0+3,c+w,yr+h,a1-3];k.boxAB('paint#5d6c74',...lo,{skip:'tb'});gableRoof(k,lo[0],lo[2],lo[3],lo[5],axis,yr+h,.28,{ref:r,over:.35,end:.3,edge:ed,gable:'paint#5d6c74'})}}
