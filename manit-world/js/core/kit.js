// Kit: the architectural drawing board. Everything is in metres. Local axes: x right, y up, z towards the viewer standing
// in front of the building. new Kit(W,'name',{at:[x,z],rot,y}) places that local frame in the world (rot = yaw, radians).
import * as THREE from 'three';
import {W} from './world.js';
import {area,inset} from './util.js';
const _v=new THREE.Vector3(),_n=new THREE.Vector3(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_s=new THREE.Vector3(1,1,1),Y=new THREE.Vector3(0,1,0);
const free=function(){this.array=null};
/** Fold several buckets into one that uses the 'flat' material: colours are multiplied by the mean colour of each texture. */
export function fold(W,list){const o=new Bucket();for(const[key,b]of list){const a=W.mats.avg(key),i0=o.p.length/3;for(let i=0;i<b.p.length;i++){o.p.push(b.p[i]);o.n.push(b.n[i]);o.c.push(b.c[i]*a[i%3])}for(let i=0;i<b.p.length/3;i++)o.u.push(0,0);for(const i of b.i)o.i.push(i+i0)}return o}
/** Compact GPU geometry: 32 bytes a vertex. */
export function bufferOf(b){const n=b.p.length/3,q=new THREE.BufferGeometry(),N=new Int8Array(n*4),C=new Uint16Array(n*4),h=v=>Math.round(Math.min(1,Math.max(0,v))*65535);for(let i=0;i<n;i++){for(let k=0;k<3;k++){N[i*4+k]=Math.round(b.n[i*3+k]*127);C[i*4+k]=h(b.c[i*3+k])}C[i*4+3]=65535}
  q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b.p),3));q.setAttribute('normal',new THREE.BufferAttribute(N,4,true));q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b.u),2));q.setAttribute('color',new THREE.BufferAttribute(C,4,true));q.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(b.i),1):new THREE.BufferAttribute(new Uint16Array(b.i),1));return q}
const FAR={base:1e9,mid:420,fine:130,inside:70};
export class Bucket{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}}
// COVER remembers every horizontal face in 2 m cells, so that anyone can ask whether a spot has a roof over it (W.roofAt).
const COVER=new Map(),CS=2;
function cover(w){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of w){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}if(x1-x0<1||z1-z0<1)return;const n=w.length,y=w[0].y;
  for(let i=Math.floor(x0/CS);i<=x1/CS;i++)for(let j=Math.floor(z0/CS);j<=z1/CS;j++){const x=(i+.5)*CS,z=(j+.5)*CS;let a=0,b=0;for(let k=0;k<n;k++){const p=w[k],q=w[(k+1)%n],c=(q.x-p.x)*(z-p.z)-(q.z-p.z)*(x-p.x);if(c>0)a++;else if(c<0)b++}if(a&&b)continue;const k=i*65536+j,l=COVER.get(k);if(!l)COVER.set(k,[y]);else if(!l.some(v=>Math.abs(v-y)<.4))l.push(y)}}
/** Height of the lowest ceiling or roof between 1.9 and 14 m above y, or null in the open. */
W.roofAt=(x,y,z)=>{const l=COVER.get(Math.floor(x/CS)*65536+Math.floor(z/CS));let b=null;if(l)for(const v of l)if(v>y+1.9&&v<y+14&&(b===null||v<b))b=v;return b};
/** One shadow caster for all solid materials of a detail level: a shadow picture then costs one draw call per level instead of one per material.
 *  It has instances only while the shadow pictures are drawn, so the picture itself never pays for it. 'mid' parts are left out of the wide shadow picture. */
const NOCOL=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});NOCOL.shadowSide=THREE.DoubleSide;
function shadeOnce(k,l,G){const own=/^(jaali|mesh|leaf)$/,L=G.children.filter(m=>m.castShadow&&!own.test(m.material.name));if(L.length<2)return;const p=[],ix=[];for(const[key,b]of k.b){const[mt,lv]=key.split('|');if(lv!==l||!L.some(m=>m.material===k.W.mats.get(mt)))continue;const i0=p.length/3;for(const v of b.p)p.push(v);for(const i of b.i)ix.push(i+i0)}
  const g=new THREE.BufferGeometry(),n=p.length/3;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(ix),1):new THREE.BufferAttribute(new Uint16Array(ix),1));g.computeBoundingSphere();g.computeBoundingBox();
  const c=new THREE.InstancedMesh(g,NOCOL,1);c.name='shade';c.setMatrixAt(0,new THREE.Matrix4());c.computeBoundingSphere();for(const a of[g.attributes.position])a.onUpload(free);c.count=0;c.castShadow=true;c.matrixAutoUpdate=false;c.raycast=()=>{};c.onBeforeShadow=(r,o,cam,sc)=>{c.count=l==='mid'&&sc.right>120?0:1};c.onAfterShadow=()=>{c.count=0};for(const m of L)m.castShadow=false;G.add(c)}
export class Kit{
  constructor(w,name,o={}){this.W=w;this.name=name;this.at=o.at||[0,0];this.rot=o.rot||0;this.y=o.y??w.terrain.height(...this.at);
    this.M=new THREE.Matrix4().makeRotationY(this.rot).setPosition(this.at[0],this.y,this.at[1]);this.stack=[];this.level='base';this.b=new Map();this.extra=[];this.solid=o.solid!==false;this.bb=[1e9,1e9,-1e9,-1e9]}
  // ---- frames
  push(x=0,y=0,z=0,ry=0){this.stack.push(this.M.clone());_m.compose(_v.set(x,y,z),_q.setFromAxisAngle(Y,ry),_s);this.M.multiply(_m);return this}
  pushM(m4){this.stack.push(this.M.clone());this.M.multiply(m4);return this}
  pop(){this.M=this.stack.pop();return this}
  /** Run fn inside a moved frame. */
  in(x,y,z,ry,fn){this.push(x,y,z,ry);fn(this);this.pop();return this}
  /** Detail level for what follows: base (always), mid (<420 m), fine (<130 m), inside (<70 m). With fn: only inside fn. */
  lod(l,fn){const o=this.level;this.level=l;if(fn){fn(this);this.level=o}return this}
  world(x,y,z){const v=new THREE.Vector3(x,y,z).applyMatrix4(this.M);return[v.x,v.y,v.z]}
  get yaw(){const e=this.M.elements;return Math.atan2(e[8],e[10])}
  /** World [x,z] points -> this kit's root frame. */
  toLocal(pts){const c=Math.cos(this.rot),s=Math.sin(this.rot);return pts.map(([x,z])=>{const dx=x-this.at[0],dz=z-this.at[1];return[dx*c-dz*s,dx*s+dz*c]})}
  bucket(key){const k=key+'|'+this.level;let b=this.b.get(k);if(!b)this.b.set(k,b=new Bucket());return b}
  // ---- raw faces (counter-clockwise seen from outside)
  poly(ref,pts,uvs,normal){const[key,c]=this.W.mats.parse(ref),b=this.bucket(key),t=this.W.mats.tile(key),i0=b.p.length/3;
    const w=pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]).applyMatrix4(this.M));
    if(normal)_n.set(...normal).transformDirection(this.M);else{_n.subVectors(w[1],w[0]).cross(_v.subVectors(w[2],w[0]));if(_n.lengthSq()<1e-12&&w[3])_n.subVectors(w[2],w[0]).cross(_v.subVectors(w[3],w[0]));_n.normalize()}
    if(Math.abs(_n.y)>.9&&this.W.scene)cover(w);
    for(let i=0;i<w.length;i++){const q=w[i];b.p.push(q.x,q.y,q.z);b.n.push(_n.x,_n.y,_n.z);b.u.push(uvs[i][0]/t,uvs[i][1]/t);b.c.push(c[0],c[1],c[2]);if(q.x<this.bb[0])this.bb[0]=q.x;if(q.z<this.bb[1])this.bb[1]=q.z;if(q.x>this.bb[2])this.bb[2]=q.x;if(q.z>this.bb[3])this.bb[3]=q.z}
    for(let i=1;i<w.length-1;i++)b.i.push(i0,i0+i,i0+i+1);return this}
  quad(ref,a,b,c,d,uv){if(!uv){const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);uv=[[0,0],[l,0],[l,h],[0,h]]}return this.poly(ref,[a,b,c,d],uv)}
  tri(ref,a,b,c){const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]);return this.poly(ref,[a,b,c],[[0,0],[l,0],[0,h]])}
  // ---- solids. (x,z) is the centre, y is the BOTTOM.
  /** o.skip: string of faces to leave out: l r t b f k (left right top bottom front back). o.solid: also a collider. */
  box(ref,x,y,z,w,h,d,o={}){return this.boxAB(ref,x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,o)}
  boxAB(ref,x0,y0,z0,x1,y1,z1,o={}){const k=o.skip||'';const r=o.top&&!k.includes('t')?o.top:ref;
    if(!k.includes('f'))this.poly(ref,[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],[0,0,1]);
    if(!k.includes('k'))this.poly(ref,[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[[-x1,y0],[-x0,y0],[-x0,y1],[-x1,y1]],[0,0,-1]);
    if(!k.includes('r'))this.poly(ref,[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[[-z1,y0],[-z0,y0],[-z0,y1],[-z1,y1]],[1,0,0]);
    if(!k.includes('l'))this.poly(ref,[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[[z0,y0],[z1,y0],[z1,y1],[z0,y1]],[-1,0,0]);
    if(!k.includes('t'))this.poly(r,[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[[x0,-z1],[x1,-z1],[x1,-z0],[x0,-z0]],[0,1,0]);
    if(!k.includes('b'))this.poly(ref,[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],[0,-1,0]);
    if(o.solid)this.collide(x0,z0,x1,z1,y0,y1);return this}
  /** Vertical prism from [[x,z]..]. o.holes, o.top (material of the top face), o.bottom:true, o.sides:false, o.cap:false, o.solid. */
  prism(ref,poly,y0,y1,o={}){const P=area(poly)>0?poly:[...poly].reverse(),H=(o.holes||[]).map(h=>area(h)>0?[...h].reverse():h);
    if(o.sides!==false)for(const ring of[P,...H]){let u=0;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)continue;this.poly(ref,[[b[0],y0,b[1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y1,b[1]]],[[-u-l,y0],[-u,y0],[-u,y1],[-u-l,y1]]);u+=l}}
    if(o.cap!==false)this.flat(o.top||ref,P,y1,{holes:H});if(o.bottom)this.flat(ref,P,y0,{holes:H,down:true});
    if(o.solid)for(let i=0;i<P.length;i++){this.collideSeg(P[i],P[(i+1)%P.length],.3,y0,y1)}return this}
  /** Horizontal face. o.down: faces down. o.walk: also walkable. */
  flat(ref,poly,y,o={}){const P=area(poly)>0?poly:[...poly].reverse(),H=(o.holes||[]).map(h=>area(h)>0?[...h].reverse():h);const tris=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),H.map(h=>h.map(p=>new THREE.Vector2(p[0],p[1])))),all=[...P,...H.flat()];
    for(const t of tris){let[a,b,c]=t.map(i=>all[i]);const s=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if((s>0)!==!!o.down)[b,c]=[c,b];this.poly(ref,[a,b,c].map(p=>[p[0],y,p[1]]),[a,b,c],[0,o.down?-1:1,0])}
    if(o.walk)this.floorPoly(poly,y);return this}
  /** Upright cylinder or cone. */
  cyl(ref,x,y,z,r,h,o={}){const n=o.seg||12,r2=o.r2??r;const[key,c]=this.W.mats.parse(ref),b=this.bucket(key),t=this.W.mats.tile(key);const i0=b.p.length/3,sl=(r-r2)/Math.hypot(h,r-r2);
    for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);for(const[k,R]of[[0,r],[1,r2]]){_v.set(x+ca*R,y+k*h,z+sa*R).applyMatrix4(this.M);b.p.push(_v.x,_v.y,_v.z);_n.set(ca,sl,sa).normalize().transformDirection(this.M);b.n.push(_n.x,_n.y,_n.z);b.u.push(a*Math.max(r,r2)/t,(y+k*h)/t);b.c.push(...c)}}
    for(let i=0;i<n;i++){const k=i0+i*2;b.i.push(k,k+1,k+2,k+1,k+3,k+2)}
    const ring=R=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return[x+Math.cos(a)*R,z+Math.sin(a)*R]});if(r2>.005&&o.cap!==false)this.flat(ref,ring(r2),y+h);if(o.bottom)this.flat(ref,ring(r),y,{down:true});
    if(o.solid){const w=this.world(x,y,z);this.W.physics.wall(w[0],w[2],r*.8,r*.8,0,w[1],w[1]+h)}return this}
  /** Round bar between two 3D points. */
  bar(ref,a,b,r=.03,seg=6){const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length();if(l<1e-4)return this;this.stack.push(this.M.clone());_m.compose(new THREE.Vector3(...a),new THREE.Quaternion().setFromUnitVectors(Y,d.divideScalar(l)),new THREE.Vector3(1,1,1));this.M.multiply(_m);this.cyl(ref,0,0,0,r,l,{seg});return this.pop()}
  /** Rectangular beam between two 3D points; w across, h tall. */
  beam(ref,a,b,w=.1,h=.1){const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length();if(l<1e-4)return this;d.divideScalar(l);let s=new THREE.Vector3().crossVectors(d,Y);if(s.lengthSq()<1e-6)s.set(1,0,0);s.normalize();const u=new THREE.Vector3().crossVectors(s,d).normalize();_m.makeBasis(s,u,d.clone().negate()).setPosition(...a);this.stack.push(this.M.clone());this.M.multiply(_m);this.boxAB(ref,-w/2,-h/2,-l,w/2,h/2,0);return this.pop()}
  // ---- walls. p0 is the LEFT end and p1 the RIGHT end as seen by someone standing outside.
  /** Local frame on a wall: x along it from p0, y up from y0, z outwards. */
  onWall(p0,p1,y0,fn){const dx=p1[0]-p0[0],dz=p1[1]-p0[1],l=Math.hypot(dx,dz);this.push(p0[0],y0,p0[1],Math.atan2(-dz,dx));fn(this,l);return this.pop()}
  /** Edges of a footprint as [left,right,length] seen from outside; use {inner:true} for courtyard holes. */
  edges(poly,o={}){let P=area(poly)>0?poly:[...poly].reverse();if(o.inner)P=[...P].reverse();const e=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];e.push([b,a,Math.hypot(a[0]-b[0],a[1]-b[1])])}return e}
  /** A wall face with real openings. openings: [{x,y,w,h,arch,win,door,void}] with x from p0, y from y0 (bottom left corner).
   *  arch: rise of a round top in metres (true = w/2). win: options for window(). door: options for door(). void: leave open.
   *  o: t thickness (.23), reveal depth of glass (.12), inner: material of the back face, solid (default kit.solid). */
  wall(ref,p0,p1,y0,y1,openings=[],o={}){const L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),H=y1-y0,t=o.t??.23,rv=o.reveal??.12;if(L<.02)return this;
    this.onWall(p0,p1,y0,()=>{
      const ops=openings.filter(q=>q.x>-.001&&q.x+q.w<=L+.001);
      const outline=q=>{const r=q.arch===true?q.w/2:(q.arch||0);const a=[[q.x,q.y],[q.x+q.w,q.y]];if(!r)a.push([q.x+q.w,q.y+q.h],[q.x,q.y+q.h]);else{const n=o.arcSeg||8,sp=q.y+q.h-r;for(let i=0;i<=n;i++){const an=i/n*Math.PI;a.push([q.x+q.w/2+Math.cos(an)*q.w/2,sp+Math.sin(an)*r])}}return a};
      const face=(m,z,flip)=>{const rect=ops.every(q=>!q.arch);
        if(!ops.length){const a=[[0,0,z],[L,0,z],[L,H,z],[0,H,z]];this.poly(m,flip?a.reverse():a,a.map(p=>[p[0],p[1]+(o.v0||0)]),[0,0,flip?-1:1]);return}
        if(rect){const xs=[...new Set([0,L,...ops.flatMap(q=>[q.x,q.x+q.w])].map(v=>+v.toFixed(3)))].sort((a,b)=>a-b);// column strips, merged when equal
          for(let i=0;i<xs.length-1;i++){const xa=xs[i],xb=xs[i+1],xm=(xa+xb)/2;const cut=ops.filter(q=>q.x<xm&&q.x+q.w>xm).sort((a,b)=>a.y-b.y);let y=0;const em=(a,b)=>{if(b-a<.004)return;const q=[[xa,a,z],[xb,a,z],[xb,b,z],[xa,b,z]];this.poly(m,flip?q.reverse():q,q.map(p=>[p[0],p[1]+(o.v0||0)]),[0,0,flip?-1:1])};for(const q of cut){em(y,Math.min(q.y,H));y=Math.max(y,q.y+q.h)}em(y,H)}return}
        const V=a=>a.map(p=>new THREE.Vector2(p[0],p[1])),out=[[0,0],[L,0],[L,H],[0,H]],hs=ops.map(q=>outline(q).map(p=>[Math.min(L-.002,Math.max(.002,p[0])),Math.min(H-.002,Math.max(.002,p[1]))]).reverse()),all=[...out,...hs.flat()];
        for(const tr of THREE.ShapeUtils.triangulateShape(V(out),hs.map(V))){let[a,b,c]=tr.map(i=>all[i]);if(((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])<0)!==!!flip)[b,c]=[c,b];this.poly(m,[a,b,c].map(p=>[p[0],p[1],z]),[a,b,c],[0,0,flip?-1:1])}};
      face(ref,0,false);if(o.inner)face(o.inner,-t,true);
      if(o.capTop)this.quad(ref,[0,H,0],[L,H,0],[L,H,-t],[0,H,-t]);
      const jd=o.inner?t:rv+.02;
      for(const q of ops){const a=outline(q),jm=q.jamb||o.jamb||ref;for(let i=0;i<a.length;i++){const A=a[i],B=a[(i+1)%a.length];if(Math.hypot(A[0]-B[0],A[1]-B[1])<.004)continue;this.quad(jm,[A[0],A[1],0],[B[0],B[1],0],[B[0],B[1],-jd],[A[0],A[1],-jd])}
        if(q.win)this.in(q.x,q.y,-rv,0,()=>this.window(q.w,q.h,{arch:q.arch===true?q.w/2:q.arch||0,out:rv,...(o.win||{}),...(q.win===true?{}:q.win)}));
        if(q.door)this.in(q.x,q.y,-rv,0,()=>this.door(q.w,q.h,q.door===true?{}:q.door))}
      if(o.solid??this.solid){const gaps=ops.filter(q=>(q.void||q.open)&&q.y<.45&&q.h>1.5&&q.w>.7).sort((a,b)=>a.x-b.x);let x=0;const T=Math.max(t,.2);const put=(a,b,ya=0,yb=H)=>{if(b-a>.05)this.collide(a,-T,b,0,ya,yb)};for(const g of gaps){put(x,g.x);put(g.x,g.x+g.w,g.y+g.h,H);x=g.x+g.w}put(x,L)}
    });return this}
  /** Window set in the current frame: origin bottom-left, x right, z outwards (0 = plane of the glass).
   *  o: glass, frame, fw frame width, mull (vertical panes), trans (horizontal divisions as fractions of height or a count), sill{d,t,m}, hood{d,t,m,side},
   *  bars (count of horizontal grille bars), surround{w,d,m}, ac:true, open:true (clear glass), arch rise, out (distance from glass plane to wall face). */
  window(w,h,o={}){const g=o.glass||'glass#31424c',f=o.frame||'paint:frameBrown',fw=o.fw??.05,out=o.out??.12,r=o.arch||0,keep=this.level;
    if(!r)this.quad(o.open?'glassClear#cfe3e8':g,[0,0,0],[w,0,0],[w,h,0],[0,h,0]);else{const n=8,sp=h-r,p=[[0,0],[w,0]];for(let i=0;i<=n;i++){const a=i/n*Math.PI;p.push([w/2+Math.cos(a)*w/2,sp+Math.sin(a)*r])}this.poly(g,p.map(q=>[q[0],q[1],0]),p,[0,0,1])}
    if(keep==='base')this.level='mid';const z0=.0,z1=.05,hh=r?h-r:h;
    const V=x=>this.boxAB(f,x-fw/2,0,z0,x+fw/2,hh+(r?Math.sin(Math.acos(Math.max(-1,Math.min(1,(x-w/2)/(w/2)))))*r:0),z1,{skip:'kb'}),Hz=y=>this.boxAB(f,0,y-fw/2,z0,w,y+fw/2,z1+.005,{skip:'klr'});
    V(fw/2);V(w-fw/2);Hz(fw/2);Hz(hh-fw/2);const m=o.mull??2;for(let i=1;i<m;i++)V(w*i/m);const tr=o.trans??0;(Array.isArray(tr)?tr:Array.from({length:Math.max(0,tr-1)},(_,i)=>(i+1)/tr)).forEach(k=>Hz(hh*k));
    if(o.sill){const s=o.sill===true?{}:o.sill;this.boxAB(s.m||'concrete:chajja',-.08,-(s.t||.07),0,w+.08,0,out+(s.d||.08),{skip:'k'})}
    if(o.hood){const s=o.hood===true?{}:o.hood;this.boxAB(s.m||'concrete:chajja',-(s.side??.12),h+.02,out,w+(s.side??.12),h+.02+(s.t||.08),out+(s.d||.5),{skip:'k'})}
    if(o.surround){const s=o.surround,sw=s.w||.12,sd=s.d||.04,sm=s.m||'plaster:hostelYellow';if(!r){this.boxAB(sm,-sw,-sw,out,w+sw,0,out+sd,{skip:'k'});this.boxAB(sm,-sw,h,out,w+sw,h+sw,out+sd,{skip:'k'});this.boxAB(sm,-sw,0,out,0,h,out+sd,{skip:'ktb'});this.boxAB(sm,w,0,out,w+sw,h,out+sd,{skip:'ktb'})}else{const sp=h-r;this.boxAB(sm,-sw,-sw,out,w+sw,0,out+sd,{skip:'k'});this.boxAB(sm,-sw,0,out,0,sp,out+sd,{skip:'ktb'});this.boxAB(sm,w,0,out,w+sw,sp,out+sd,{skip:'ktb'});const n=8,P=(R1,R2,a)=>[w/2+Math.cos(a)*R1,sp+Math.sin(a)*R2];for(let i=0;i<n;i++){const a=i/n*Math.PI,b=(i+1)/n*Math.PI,i1=P(w/2,r,a),i2=P(w/2,r,b),o1=P(w/2+sw,r+sw,a),o2=P(w/2+sw,r+sw,b);this.quad(sm,[...i1,out+sd],[...o1,out+sd],[...o2,out+sd],[...i2,out+sd]);this.quad(sm,[...o1,out+sd],[...o1,out],[...o2,out],[...o2,out+sd])}}}
    if(o.bars){this.level=keep==='inside'?keep:'fine';for(let i=1;i<=o.bars;i++){const y=hh*i/(o.bars+1);this.boxAB('paint:grille',0,y-.008,.06,w,y+.008,.076,{skip:'klr'})}}
    if(o.ac){this.level='mid';this.boxAB('paint#dcdad3',w*.5-.42,-.62,out,w*.5+.42,-.07,out+.34,{skip:'k'});this.cyl('paint#77797a',w*.5+.12,-.34,out+.33,0,.001,{seg:4})}
    this.level=keep;return this}
  /** Door leaf(s) in the current frame. o: m leaf material, frame, leaves 1|2, glass:true, handle. */
  door(w,h,o={}){const n=o.leaves||(w>1.3?2:1),m=o.m||'wood#6b3f25',f=o.frame||'paint:frameBrown';this.boxAB(f,0,0,-.02,.06,h,.06);this.boxAB(f,w-.06,0,-.02,w,h,.06);this.boxAB(f,0,h-.06,-.02,w,h,.06);for(let i=0;i<n;i++){const a=.06+(w-.12)*i/n,b=.06+(w-.12)*(i+1)/n;if(o.glass){this.quad('glass#3c4a50',[a,0,.01],[b,0,.01],[b,h-.06,.01],[a,h-.06,.01]);this.boxAB(f,a,0,0,b,.12,.045);this.boxAB(f,a,.95,0,b,1.03,.045);this.boxAB(f,a,0,0,a+.05,h-.06,.045);this.boxAB(f,b-.05,0,0,b,h-.06,.045)}else{this.boxAB(m,a+.005,0,0,b-.005,h-.06,.035);const k=this.level;this.level=k==='inside'?k:'fine';this.boxAB(m,a+.12,.18,.035,b-.12,h*.42,.05);this.boxAB(m,a+.12,h*.5,.035,b-.12,h-.24,.05);this.level=k}this.boxAB('steel#c9c7bf',(i?a+.08:b-.12),.92,.03,(i?a+.12:b-.08),1.12,.08)}return this}
  // ---- circulation
  /** Straight stair going up towards -z from (x,y,z) = centre of the foot. n risers. Adds a walkable ramp. o: rise,run,m,side:true closes the sides. */
  stair(ref,x,y,z,w,n,o={}){const r=o.rise||.16,g=o.run||.29;for(let i=0;i<n;i++)this.boxAB(ref,x-w/2,o.open?y+i*r:y,z-(i+1)*g,x+w/2,y+(i+1)*r,z-i*g,{skip:o.open?'':'kb'});const l=n*g;this.ramp(x,z-l/2,w,l,y,y+n*r);return this}
  /** Invisible walkable ramp; foot at +z side, top at -z side. */
  ramp(x,z,w,l,yFoot,yTop){const c=this.world(x,yFoot,z);this.W.physics.floor(c[0],c[2],w/2,l/2,this.yaw,this.world(0,yTop,0)[1],c[1]);return this}
  /** Walkable flat rectangle at height y. */
  floor(x,z,w,d,y){const c=this.world(x,y,z);this.W.physics.floor(c[0],c[2],w/2,d/2,this.yaw,c[1]);return this}
  floorPoly(poly,y){this.W.physics.floorPoly(poly.map(p=>{const w=this.world(p[0],y,p[1]);return[w[0],w[2]]}),this.world(0,y,0)[1]);return this}
  collide(x0,z0,x1,z1,y0,y1){const c=this.world((x0+x1)/2,y0,(z0+z1)/2);return this.W.physics.wall(c[0],c[2],Math.abs(x1-x0)/2,Math.abs(z1-z0)/2,this.yaw,c[1],c[1]+(y1-y0))}
  collideSeg(a,b,t,y0,y1){const A=this.world(a[0],y0,a[1]),B=this.world(b[0],y0,b[1]);return this.W.physics.seg([A[0],A[2]],[B[0],B[2]],t,A[1],A[1]+(y1-y0))}
  /** Railing along p0->p1 at floor height y. o: h, m, gap, style 'bars'|'rails', post, solid. */
  rail(p0,p1,y,o={}){const h=o.h||1,m=o.m||'metal#2a2a2a',L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);this.onWall(p0,p1,y,()=>{this.boxAB(m,0,h-.05,-.025,L,h,.025);const k=this.level;if(k!=='inside')this.level='mid';if(o.style==='rails'){for(let i=1;i<=(o.n||3);i++)this.boxAB(m,0,h*i/((o.n||3)+1)-.015,-.012,L,h*i/((o.n||3)+1)+.015,.012,{skip:'lr'})}else{this.boxAB(m,0,.08,-.015,L,.11,.015,{skip:'lr'});if(k!=='inside')this.level='fine';const g=o.gap||.14;for(let x=g;x<L-.04;x+=g)this.boxAB(m,x-.008,.1,-.008,x+.008,h-.05,.008,{skip:'tb'})}if(k!=='inside')this.level='mid';const pg=o.post||1.8,n=Math.max(1,Math.round(L/pg));for(let i=0;i<=n;i++)this.boxAB(m,L*i/n-.025,0,-.025,L*i/n+.025,h,.025,{skip:'b'});this.level=k;if(o.solid!==false)this.collide(0,-.06,L,.06,0,h)});return this}
  /** Parapet that follows a flat roof edge. */
  parapet(ref,poly,y,h=.9,t=.2,o={}){const P=area(poly)>0?poly:[...poly].reverse(),I=inset(P,t);this.prism(ref,P,y,y+h,{cap:false});const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],c=I[(i+1)%n],d=I[i];this.quad(o.cap||ref,[b[0],y+h,b[1]],[a[0],y+h,a[1]],[d[0],y+h,d[1]],[c[0],y+h,c[1]]);this.quad(o.inner||ref,[d[0],y,d[1]],[c[0],y,c[1]],[c[0],y+h,c[1]],[d[0],y+h,d[1]])}return this}
  // ---- text
  /** Flat sign in the current frame, centred on (x,y), facing +z. lines: string or array. o: bg (css colour or null for transparent letters), fg, font, weight, size (0..1 of line height), align, border, emissive, px (pixels per metre). */
  sign(lines,x,y,z,w,h,o={}){lines=[].concat(lines);const px=Math.min(o.px||160,2048/w,1024/h),c=document.createElement('canvas');c.width=Math.max(8,Math.round(w*px));c.height=Math.max(8,Math.round(h*px));const g=c.getContext('2d');if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,c.width,c.height)}if(o.border){g.strokeStyle=o.border;g.lineWidth=c.height*.03;g.strokeRect(g.lineWidth,g.lineWidth,c.width-2*g.lineWidth,c.height-2*g.lineWidth)}
    g.fillStyle=o.fg||'#fff';g.textAlign=o.align||'center';g.textBaseline='middle';const lh=c.height/lines.length;lines.forEach((t,i)=>{const s=(Array.isArray(o.sizes)?o.sizes[i]:o.size||.68)*lh;g.font=`${o.weight||700} ${s}px ${o.font||"'Hanken Grotesk','Noto Sans Devanagari',Arial,sans-serif"}`;const mw=c.width*.94,tw=g.measureText(t).width;g.save();g.translate(o.align==='left'?c.width*.03:c.width/2,lh*(i+.5));if(tw>mw)g.scale(mw/tw,1);g.fillText(t,0,0);g.restore()});
    return this.canvas(c,x,y,z,w,h,o)}
  /** Any canvas as a flat panel (centred on x,y; facing +z). For arched lettering, posters, boards. */
  canvas(c,x,y,z,w,h,o={}){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.MeshStandardMaterial({map:t,roughness:o.rough??.7,metalness:0,transparent:!o.bg,alphaTest:o.bg?0:.35,side:o.double?2:0,emissive:o.glow?0xffffff:0,emissiveMap:o.glow?t:null,emissiveIntensity:o.glow||0});const me=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);me.applyMatrix4(new THREE.Matrix4().multiplyMatrices(this.M,new THREE.Matrix4().makeTranslation(x,y,z)));me.receiveShadow=true;const p=me.position;this.extra.push([me,o.far||(Math.max(w,h)>6?700:Math.max(w,h)>2?320:110),p.x,p.z]);return this}
  /** Any three.js object in the current frame. */
  add(obj,far=300){obj.applyMatrix4(this.M);this.extra.push([obj,far,obj.position.x,obj.position.z]);return obj}
  /** Shared furniture: see core/props.js for names. */
  prop(name,x,y,z,ry=0,o={}){const p=this.world(x,y,z);this.W.props.put(name,p[0],p[1],p[2],this.yaw+ry,o);return this}
  // ---- finish
  done(){const g=new THREE.Group();g.name=this.name;const[x0,z0,x1,z1]=this.bb,cx=(x0+x1)/2,cz=(z0+z1)/2,R=Math.hypot(x1-x0,z1-z0)/2;let tri=0;
    for(const l of['base','mid','fine','inside']){const G=new THREE.Group();G.name=this.name+':'+l;for(const[k,b]of this.b){const[key,lv]=k.split('|');if(lv!==l||!b.i.length)continue;const q=bufferOf(b);q.computeBoundingSphere();q.computeBoundingBox();for(const a of Object.values(q.attributes))a.onUpload(free);tri+=b.i.length/3;const m=new THREE.Mesh(q,this.W.mats.get(key));m.castShadow=l!=='inside'&&l!=='fine'&&key!=='glassClear'&&key!=='lamp'&&key!=='glass';m.receiveShadow=key!=='lamp';m.matrixAutoUpdate=false;G.add(m)}if(!G.children.length)continue;shadeOnce(this,l,G);if(l!=='base')this.W.lod(G,cx,cz,R,FAR[l]);g.add(G);
      // far away the whole shell becomes one or two draw calls (proxy); windows stay separate because they light up at night
      if(l==='base'&&G.children.length>3){const own=/^(glass|lamp|glassClear|jaali|mesh|leaf)$/,fl=[],P=new THREE.Group();P.name=this.name+':proxy';for(const[k,b]of this.b){const[key,lv]=k.split('|');if(lv!=='base'||!b.i.length)continue;if(own.test(key)){const src=G.children.find(m=>m.material===this.W.mats.get(key));if(src){const c=new THREE.Mesh(src.geometry,src.material);c.matrixAutoUpdate=false;P.add(c)}}else fl.push([key,b])}
        const q=bufferOf(fold(this.W,fl));q.computeBoundingSphere();q.computeBoundingBox();for(const a of Object.values(q.attributes))a.onUpload(free);const m=new THREE.Mesh(q,this.W.mats.get('flat'));m.matrixAutoUpdate=false;P.add(m);g.add(P);this.W.lod(G,cx,cz,R,300);this.W.lod(P,cx,cz,R,1e9,300)}}
    for(const[o,far,x,z]of this.extra){this.W.lod(o,x,z,1,far);g.add(o)}
    this.b.clear();g.userData={tri,center:[cx,cz],r:R};this.W.scene.add(g);this.group=g;return g}
}
/** Footprint record from data/campus.json by key, e.g. site('b5'). */
export const site=k=>W.data.campus.buildings.find(b=>b.k===k);
