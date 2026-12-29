// Terrain, ground cover, roads and water. The paved surfaces are painted by the terrain material itself from a distance field
// (land_data.js, ground_mat.js), so roads follow the ground exactly and never float or flicker. Kerbs, markings and water are in land_roads/land_water.
import * as THREE from 'three';
import {landData} from './land_data.js';
import {clamp,rng} from '../core/util.js';
import {buildRoads} from './land_roads.js';
import {buildWater} from './land_water.js';
import {livingWater} from './water.js';
import {groundMat,groundTextures} from './ground_mat.js';
import {vehicleProps} from './land_vehicles.js';
/** Splat map at 5 m: r bare soil, g forest litter, b mown lawn, a dryness. */
function splat(L){const w=L.NX/5,h=L.NZ/5,d=new Uint8Array(w*h*4),n=L.noise;for(let j=0;j<h;j++){const z=L.Z0+j*5+2.5;for(let i=0;i<w;i++){const x=L.X0+i*5+2.5,k=(j*w+i)*4,big=n(x*.012,z*.012),mid=n(x*.045+9,z*.045+3),fine=n(x*.19,z*.19),wood=L.wood[j*w+i],lawn=L.lawn[j*w+i];
    let s=L.soil[j*w+i];s=clamp(s*1.25+(mid-.5)*.7*Math.min(1,s*3)+(fine-.5)*.35*Math.min(1,s*3),0,1);s=Math.max(s,clamp((mid*.6+fine*.4-.66)*3.2,0,.75)*(1-lawn));
    const lit=clamp((wood-.38)*1.9+(fine-.5)*.5+(mid-.5)*.5,0,1)*(1-lawn)*(1-s*.6);
    d[k]=s*255;d[k+1]=lit*235;d[k+2]=lawn*255;d[k+3]=clamp(.52+(big-.5)*.95+(mid-.5)*.45-lawn*.5-wood*.12,0,1)*255}}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
/** Painted map of the land around the campus (and of the strip just inside the grid border). */
function outerMap(W,L){const o=W.terrain.outer,x0=o.x0,z0=o.z0,w=(o.w-1)*o.s,h=(o.h-1)*o.s,S=2048,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),fx=x=>(x-x0)/w*S,fz=z=>(z-z0)/h*S,m=S/w,C=W.data.city;
  const q=256,im=new ImageData(q,q);for(let j=0;j<q;j++)for(let i=0;i<q;i++){const a=L.noise(i*.06,j*.06),b=L.noise(i*.21+7,j*.21),e=L.noise(i*.55,j*.55+5),k=(j*q+i)*4,t=clamp(a*.6+b*.4+(e-.5)*.35,0,1);im.data[k]=92+62*t;im.data[k+1]=100+34*t;im.data[k+2]=58+30*t;im.data[k+3]=255}
  const c2=document.createElement('canvas');c2.width=c2.height=q;c2.getContext('2d').putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(c2,0,0,S,S);
  const poly=(p,col)=>{g.fillStyle=col;g.beginPath();p.forEach((q,i)=>i?g.lineTo(fx(q[0]),fz(q[1])):g.moveTo(fx(q[0]),fz(q[1])));g.closePath();g.fill()};
  if(C){g.fillStyle='rgba(168,150,124,.34)';for(const[x,z,a,b]of C.boxes)g.fillRect(fx(x-a/2-7),fz(z-b/2-7),(a+14)*m,(b+14)*m);if(L.slum)poly(L.slum,'rgba(150,130,108,.8)');
    const mb=C.water.filter(q=>q.y);g.lineJoin='round';g.lineCap='round';for(const l of mb){g.strokeStyle='rgba(96,110,58,.8)';g.lineWidth=70*m;g.beginPath();l.p.forEach((q,i)=>i?g.lineTo(fx(q[0]),fz(q[1])):g.moveTo(fx(q[0]),fz(q[1])));g.stroke();g.strokeStyle='rgba(134,116,86,.8)';g.lineWidth=14*m;g.stroke();poly(l.p,'#4a5340')}
    for(const[t,p]of C.roads){const w=t==='r'?6:t==='s'?12:10;for(const[e,col]of[[5,'rgba(158,134,104,.7)'],[0,'#77736d']]){g.strokeStyle=col;g.lineWidth=Math.max(1.2,(w+e)*m);g.beginPath();p.forEach((q,i)=>i?g.lineTo(fx(q[0]),fz(q[1])):g.moveTo(fx(q[0]),fz(q[1])));g.stroke()}}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.flipY=false;return t}
export default async function build(W){const t0=performance.now(),L=landData(W),t1=performance.now(),I=W.terrain.inner,O=W.terrain.outer,hi=W.quality!=='low';
  const sdf=new THREE.DataTexture(L.sd,L.NX,L.NZ,THREE.RGBAFormat);sdf.magFilter=THREE.LinearFilter;sdf.minFilter=THREE.LinearMipmapLinearFilter;sdf.generateMipmaps=true;sdf.anisotropy=hi?8:2;sdf.needsUpdate=true;
  const X=await groundTextures(W),U={tSdf:{value:sdf},tSpl:{value:splat(L)},tOut:{value:outerMap(W,L)},uIn:{value:new THREE.Vector4(L.X0,L.Z0,L.NX,L.NZ)},uOut:{value:new THREE.Vector4(O.x0,O.z0,(O.w-1)*O.s,(O.h-1)*O.s)}};
  W.landMask={tex:sdf,box:U.uIn.value};const made=[],make=outer=>{const m=groundMat(W,X,U,outer);made.push(m);return m};
  W.on('quality',()=>{if(W.quality==='low'||X.N||X.busy)return;X.busy=true;groundTextures(W).then(Y=>{Object.assign(X,Y);for(const m of made)m.userData.fresh()})});
  const mI=make(false),mO=make(true),G=new THREE.Group();G.name='terrain';
  const add=(p,n,ix,m)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(p instanceof Float32Array?p:new Float32Array(p),3));q.setAttribute('normal',n instanceof Int8Array?new THREE.BufferAttribute(n,4,true):new THREE.BufferAttribute(new Float32Array(n),3));q.setIndex(ix);q.computeBoundingSphere();const me=new THREE.Mesh(q,m);me.receiveShadow=true;me.matrixAutoUpdate=false;G.add(me);return me};
  // ---- inner 5 m grid in tiles that the camera can cull; all share one index
  const N=50,ixf=(a,b)=>{const o=[];for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=j*(a+1)+i;o.push(k,k+a+1,k+1,k+1,k+a+1,k+a+2)}return new THREE.BufferAttribute(new Uint16Array(o),1)},cache=new Map(),H=I.v,gw=I.w,gh=I.h;
  for(let J=0;J<gh-1;J+=N)for(let K=0;K<gw-1;K+=N){const a=Math.min(N,gw-1-K),b=Math.min(N,gh-1-J),p=new Float32Array((a+1)*(b+1)*3),n=new Int8Array((a+1)*(b+1)*4);let c=0;for(let j=J;j<=J+b;j++)for(let i=K;i<=K+a;i++,c++){const k=j*gw+i;p[c*3]=I.x0+i*5;p[c*3+1]=H[k];p[c*3+2]=I.z0+j*5;const nx=(H[k-(i?1:0)]-H[k+(i<gw-1?1:0)])/((i&&i<gw-1)?10:5),nz=(H[k-(j?gw:0)]-H[k+(j<gh-1?gw:0)])/((j&&j<gh-1)?10:5),l=127/Math.hypot(nx,1,nz);n[c*4]=nx*l;n[c*4+1]=l;n[c*4+2]=nz*l}const key=a+','+b;if(!cache.has(key))cache.set(key,ixf(a,b));add(p,n,cache.get(key),mI)}
  // ---- outer 40 m terrain, cut out exactly where the inner grid lies
  {const X=[I.x0,I.x0+(gw-1)*5],Z=[I.z0,I.z0+(gh-1)*5],p=[],nr=[],ix=[],at=(x,z)=>{const e=20,h=W.terrain;return[h.height(x-e,z)-h.height(x+e,z),2*e,h.height(x,z-e)-h.height(x,z+e)]};
    const clip=(P,ax,v,s)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(a[ax]-v)*s,db=(b[ax]-v)*s;if(da>=0)o.push(a);if((da>0&&db<0)||(da<0&&db>0)){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t])}}return o};
    const emit=P=>{if(P.length<3)return;const i0=p.length/3;for(const q of P){p.push(q[0],q[1],q[2]);const n=at(q[0],q[2]),l=Math.hypot(...n);nr.push(n[0]/l,n[1]/l,n[2]/l)}for(let i=1;i<P.length-1;i++)ix.push(i0,i0+i,i0+i+1)};
    const v=(i,j)=>[O.x0+i*O.s,O.v[j*O.w+i],O.z0+j*O.s];for(let j=0;j<O.h-1;j++)for(let i=0;i<O.w-1;i++)for(const T of[[v(i,j),v(i,j+1),v(i+1,j)],[v(i+1,j),v(i,j+1),v(i+1,j+1)]]){const xs=T.map(q=>q[0]),zs=T.map(q=>q[2]);if(Math.max(...xs)<=X[0]||Math.min(...xs)>=X[1]||Math.max(...zs)<=Z[0]||Math.min(...zs)>=Z[1]){emit(T);continue}
      let r=T;emit(clip(r,0,X[0],-1));r=clip(r,0,X[0],1);emit(clip(r,0,X[1],1));r=clip(r,0,X[1],-1);if(r.length>2){emit(clip(r,2,Z[0],-1));r=clip(r,2,Z[0],1)}if(r.length>2)emit(clip(r,2,Z[1],1))}
    // land beyond the data, only seen through the haze
    const ox=O.x0+(O.w-1)*O.s,oz=O.z0+(O.h-1)*O.s,cx=(O.x0+ox)/2,cz=(O.z0+oz)/2,ring=[];for(let i=0;i<O.w-1;i+=2)ring.push(v(i,0));for(let j=0;j<O.h-1;j+=2)ring.push(v(O.w-1,j));for(let i=O.w-1;i>0;i-=2)ring.push(v(i,O.h-1));for(let j=O.h-1;j>0;j-=2)ring.push(v(0,j));
    ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length],f=q=>[cx+(q[0]-cx)*2.4,488+(q[1]-488)*.4,cz+(q[2]-cz)*2.4];emit([a,b,f(b)]);emit([a,f(b),f(a)])});
    add(p,nr,ix,mO).frustumCulled=false;
    // a short curtain hides hairline gaps along the seam
    const s=[],sn=[],si=[],e=[];for(let i=0;i<gw;i+=1)e.push([i,0]);for(let j=1;j<gh;j++)e.push([gw-1,j]);for(let i=gw-2;i>=0;i--)e.push([i,gh-1]);for(let j=gh-2;j>=0;j--)e.push([0,j]);e.forEach(([i,j],k)=>{const y=H[j*gw+i],x=I.x0+i*5,z=I.z0+j*5;s.push(x,y,z,x,y-1.5,z);sn.push(0,1,0,0,1,0);if(k){const a=k*2-2;si.push(a,a+1,a+2,a+2,a+1,a+3,a,a+2,a+1,a+2,a+3,a+1)}});add(s,sn,si,mI)}
  vehicleProps(W);W.scene.add(G);W.bounds=[-880,-600,1330,1160];
  const t2=performance.now();buildRoads(W,L);const t3=performance.now();buildWater(W,L);livingWater(W);if(W.test)console.warn('land',[t1-t0,t2-t1,t3-t2,performance.now()-t3].map(Math.round).join(' '))}
