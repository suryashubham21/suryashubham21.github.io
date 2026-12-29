// Builds the body of one person as a single skinned geometry: head with a sculpted face, hair, clothes, hands, shoes.
// Units are metres for a 1.75 m person; the finished object is scaled to the wanted height. The bind pose stands straight, arms down, facing +z.
// The person's LEFT side is +x.
import * as THREE from 'three';
import {clamp,lerp,smooth} from '../core/util.js';
export const B={hips:0,spine:1,chest:2,neck:3,head:4,jaw:5,lids:6,clavL:7,armL:8,foreL:9,handL:10,fingL:11,tipL:12,clavR:13,armR:14,foreR:15,handR:16,fingR:17,tipR:18,thighL:19,shinL:20,footL:21,toeL:22,thighR:23,shinR:24,footR:25,toeR:26};
export const PARENT=[-1,0,1,2,3,4,4,2,7,8,9,10,11,2,13,14,15,16,17,0,19,20,21,0,23,24,25];
export const CHIN=1.512,EYE_Y=.115;           // chin height above the ground, eye height above the chin
const TAU=Math.PI*2,mm=.001;
const _c=new THREE.Color(),cc=new Map();
export const C=h=>{let v=cc.get(h);if(!v){_c.set(h);cc.set(h,v=[_c.r,_c.g,_c.b])}return v};
const mul=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const lum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
const spow=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
const gs=(d,r)=>Math.exp(-(d*d)/(r*r));
/** Measurements that change with sex and build. */
export function dims(L){const f=L.gender==='f',b=L.build||'regular';
  const k={slim:.93,regular:1,athletic:1.03,broad:1.1}[b]||1;
  const D={f,k,sh:(f?.146:.163)*(b==='slim'?.97:b==='athletic'?1.05:b==='broad'?1.05:1),hp:f?.09:.087,limb:({slim:.9,regular:1,athletic:1.08,broad:1.12}[b]||1)*(f?.9:1),
    belly:{slim:-.006,regular:0,athletic:-.006,broad:.038}[b]||0,chest:{slim:.96,regular:1,athletic:1.06,broad:1.07}[b]||1,waist:{slim:.92,regular:1,athletic:.97,broad:1.17}[b]||1};
  const s=D.sh,h=D.hp,J=[[0,.93,0],[0,1.03,0],[0,1.17,-.004],[0,1.452,-.014],[0,1.535,-.006],[0,CHIN+.066,-.012],[0,CHIN+EYE_Y+.0066,.075]];
  for(const q of[1,-1])J.push([q*.03,1.425,-.004],[q*s,1.402,-.006],[q*s,1.117,-.008],[q*s,.862,-.002],[q*s,.777,0],[q*s,.742,0]);
  for(const q of[1,-1])J.push([q*h,.895,0],[q*h,.49,0],[q*h,.085,-.004],[q*h,.022,.112]);
  D.J=J;return D}
// ---------------------------------------------------------------- mesh builder
class Mesh{constructor(){this.p=[];this.c=[];this.u=[];this.f=[];this.si=[];this.sw=[];this.i=[];this.uv=WHITE}
  get n(){return this.p.length/3}
  v(x,y,z,c,w,f,uv){this.p.push(x,y,z);this.c.push(c[0],c[1],c[2]);const u=uv||WHITE;this.u.push(u[0],u[1]);this.f.push(f[0],f[1],f[2]||0,f[3]||0);let s=0;for(let i=1;i<w.length;i+=2)s+=w[i];for(let i=0;i<4;i++){this.si.push(w[i*2]||0);this.sw.push(i*2<w.length?w[i*2+1]/s:0)}return this.n-1}
  /** Surface from rows of points, row i going up, column j turning from the front (+z) towards +x. */
  grid(rows,closed,flip){for(let i=0;i<rows.length-1;i++){const a=rows[i],b=rows[i+1],n=closed?a.length:a.length-1;for(let j=0;j<n;j++){const k=(j+1)%a.length;if(flip)this.i.push(a[j],b[j],a[k],a[k],b[j],b[k]);else this.i.push(a[j],a[k],b[j],a[k],b[k],b[j])}}return rows}
  cap(row,c,w,f,y,down,pt){let x=0,Y=0,z=0;for(const i of row){x+=this.p[i*3];Y+=this.p[i*3+1];z+=this.p[i*3+2]}const n=row.length,q=pt||[x/n,Y/n+y,z/n],m=this.v(q[0],q[1],q[2],c,w,f);for(let j=0;j<n;j++){const k=(j+1)%n;if(down)this.i.push(m,row[k],row[j]);else this.i.push(m,row[j],row[k])}return m}
  /** Tube of rings from bottom to top. ring: {x,y,z,rx,rf,rb,e,c,s}. o: n, W(x,y,z)->weights, col(x,y,z,a,ring)->colour, f, mod(a,t)->radius factor, cap0, cap1 (height of a rounded end). */
  loft(R,o){const rows=[],n=o.n,f=o.f||CLOTH;R.forEach((r,k)=>{const row=[],e=2/(r.e||2),t=k/(R.length-1);for(let j=0;j<n;j++){const a=j/n*TAU,sx=Math.sin(a),cz=Math.cos(a),m=o.mod?o.mod(a,t,r):1,x=(r.x||0)+r.rx*spow(sx,e)*m,z=(r.z||0)+(cz>0?r.rf:r.rb??r.rf)*spow(cz,e)*m,y=r.y+(r.ty||0)*cz;let c=r.c||o.c;if(o.col)c=o.col(x,y,z,a,r)||c;if(r.s!==undefined&&r.s!==1)c=mul(c,r.s);row.push(this.v(x,y,z,c,o.W(x,y,z,a),typeof f==='function'?f(x,y,z):f))}rows.push(row)});
    this.grid(rows,true);const q=(i,h,d)=>{const r=R[i],c=mul(r.c||o.c,r.s??1);this.cap(rows[i],o.capC||c,o.W(r.x||0,r.y,r.z||0,0),typeof f==='function'?f(r.x||0,r.y,r.z||0):f,h,d)};if(o.cap0!==undefined)q(0,-o.cap0,true);if(o.cap1!==undefined)q(R.length-1,o.cap1,false);return rows}
  /** Flat strip of given half width along points [[x,y,z,nx,ny,nz]] (n = outward normal). */
  strip(P,hw,c,W,f,o={}){const L=[],R=[];for(let i=0;i<P.length;i++){const p=P[i],a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const N=[p[3],p[4],p[5]];let s=[d[1]*N[2]-d[2]*N[1],d[2]*N[0]-d[0]*N[2],d[0]*N[1]-d[1]*N[0]];const l=Math.hypot(...s)||1,h=(typeof hw==='function'?hw(i/(P.length-1)):hw)/l;const q=(k,arr)=>{const x=p[0]+s[0]*h*k,y=p[1]+s[1]*h*k,z=p[2]+s[2]*h*k;arr.push(this.v(x,y,z,typeof c==='function'?c(i/(P.length-1),k):c,W(x,y,z),f,o.uv))};q(-1,L);q(1,R)}
    for(let i=0;i<P.length-1;i++){this.i.push(L[i],R[i],L[i+1],R[i],R[i+1],L[i+1])}return[L,R]}
  box(x,y,z,w,h,d,c,W,f){const X=[x-w/2,x+w/2],Y=[y-h/2,y+h/2],Z=[z-d/2,z+d/2];for(const[A,q]of[[[0,0,1,1,0,1,1,1,1,0,1,1]],[[1,0,0,0,0,0,0,1,0,1,1,0]],[[1,0,1,1,0,0,1,1,0,1,1,1]],[[0,0,0,0,0,1,0,1,1,0,1,0]],[[0,1,1,1,1,1,1,1,0,0,1,0]],[[0,0,0,1,0,0,1,0,1,0,0,1]]]){const v=[];for(let i=0;i<4;i++){const a=X[A[i*3]],b=Y[A[i*3+1]],e=Z[A[i*3+2]];v.push(this.v(a,b,e,c,typeof W==='function'?W(a,b,e):W,f))}this.i.push(v[0],v[1],v[2],v[0],v[2],v[3])}}
  geometry(){const n=this.n,p=new Float32Array(this.p),N=new Float32Array(n*3),I=this.i;for(let k=0;k<I.length;k+=3){const a=I[k]*3,b=I[k+1]*3,c=I[k+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const i of[a,b,c]){N[i]+=x;N[i+1]+=y;N[i+2]+=z}}
    if(this.fixN)this.fixN(N,p);
    const n8=new Int8Array(n*4),c16=new Uint16Array(n*4),u16=new Uint16Array(n*2),f8=new Uint8Array(n*4),s8=new Uint8Array(n*4),w8=new Uint8Array(n*4);
    for(let i=0;i<n;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let k=0;k<3;k++){n8[i*4+k]=Math.round(N[i*3+k]/l*127);c16[i*4+k]=Math.round(clamp(this.c[i*3+k],0,1)*65535)}c16[i*4+3]=65535;u16[i*2]=this.u[i*2]*65535;u16[i*2+1]=this.u[i*2+1]*65535;let t=0;for(let k=0;k<4;k++){f8[i*4+k]=this.f[i*4+k];s8[i*4+k]=this.si[i*4+k];t+=w8[i*4+k]=Math.round(this.sw[i*4+k]*255)}w8[i*4]+=255-t}
    const g=new THREE.BufferGeometry(),A=(k,a,s,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,z));A('position',p,3);A('normal',n8,4,true);A('color',c16,4,true);A('uv',u16,2,true);A('aFx',f8,4,true);A('skinIndex',s8,4);A('skinWeight',w8,4,true);g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.95,0),1.5);g.boundingBox=new THREE.Box3(new THREE.Vector3(-1,-.2,-1),new THREE.Vector3(1,2.2,1));return g}
}
/** Smooth curve through key rings, sampled m times (evenly between the keys). */
function spl(K,m){const n=K.length-1,out=[],ks=['x','y','z','rx','rf','rb','e','s','ty'];for(let i=0;i<m;i++){const u=i/(m-1)*n,k=Math.min(n-1,Math.floor(u)),t=u-k,q={};const a=K[Math.max(0,k-1)],b=K[k],c=K[k+1],d=K[Math.min(n,k+2)];for(const s of ks){const f=s==='e'?2:s==='s'?1:0,g=r=>s==='rb'?(r.rb??r.rf):(r[s]??f),p0=g(a),p1=g(b),p2=g(c),p3=g(d);q[s]=.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t*t*t);if(s==='y')q[s]=clamp(q[s],Math.min(p1,p2),Math.max(p1,p2))}out.push(q)}return out}
// surface classes: [pattern, roughness, strength, skin]
const CLOTH=[0,235,0,0],SKIN=[5,140,0,255],HAIR=[8,182,0,0],GLOSS=[0,70,0,0],EYE=[0,30,0,0],LEATHER=[0,110,0,0],PRINT=(k,light)=>[k[0],k[1],light?20:10,0];
const PAT={plain:0,stripes:1,checks:2,denim:3,print:4,rugby:7,knit:6,lines:9};
const cloth=p=>[PAT[p]??0,238,200,0];
const WHITE=[.98,.98];
// ---------------------------------------------------------------- printed words (one small shared texture)
export const WORDS=['MANIT','MANIT BHOPAL','B.ARCH','CIVIL','SECURITY','MAFFICK','MECH','CSE','07','18','10','45','01','99','23','12'];
const wordUV=w=>{const i=WORDS.indexOf(w);if(i<0)return null;const big=i<8;return big?[(i%2)*.5,Math.floor(i/2)*.1875,.5,.1875]:[((i-8)%8)*.125,.75,.125,.1875]};
export function printTexture(){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,512);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';WORDS.forEach(w=>{const[u,v,a,b]=wordUV(w);g.save();g.translate((u+a/2)*1024,(v+b/2)*512);g.font=`800 ${w.length>8?56:74}px 'Hanken Grotesk',Arial,sans-serif`;const m=g.measureText(w).width,s=Math.min(1,a*1024*.94/m);g.scale(s,1);g.fillText(w,0,4);g.restore()});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.flipY=false;t.anisotropy=4;return t}
// ---------------------------------------------------------------- the head
const HR=[[24,42,40,44,42],[3,60,41,74,50],[5,56,50,87,62],[15,47,57,92.5,73],[29,37,62,88.5,82],[38,30,64.5,90,87],[45,26,66,90,90],[52,22,68,91,93],[61,18,70,90,96],[70,14,72,90.5,98],[82,9,73.5,90.5,100],[95,5,74.5,89.5,101.5],[106,3,75,88,102],[115,1,75.5,88,103],[125,0,76,90.5,103.5],[134,0,76.5,94,103.5],[150,0,77,95,103],[170,0,75,91,100],[190,0,68.5,81,92],[208,0,56.5,63,76],[222,0,37,40,49],[230,0,15,16,20]];
const NV=HR.length-1;
function headShape(L){const f=L.gender==='f',v=(L.face||0)%6,P={jaw:[1,.95,1.05,.98,1.02,.94][v]*(f?.93:1),nose:[1,1.12,.9,1.05,1.18,.95][v]*(f?.84:1),noseW:[1,.9,1.15,1.05,.95,1.1][v]*(f?.88:1),lip:[1,1.15,.95,1.2,.9,1.1][v]*(f?1.18:1),brow:f?.3:1,cheek:[1,.6,1.4,1.1,.7,1.2][v],eye:[1,.96,1.03,1,.97,1.04][v]*(f?1.07:1),long:[1,1.03,.975,1,1.02,.985][v]};
  const at=u=>{u=clamp(u,0,NV);const k=Math.min(NV-1,Math.floor(u)),t=u-k,a=HR[k],b=HR[k+1];const s=[0,1,2,3,4].map(i=>a[i]+(b[i]-a[i])*t);const j=1-smooth(5,12,u);s[2]*=lerp(1,P.jaw,j);if(f&&u<5)s[3]-=2*(1-u/5);return s};
  /** bumps of the face, millimetres, at x,y */
  const D=(x,y)=>{const ax=Math.abs(x);let d=0;
    const t=clamp((124-y)/(124-70),0,1.0),tip=y<70?smooth(59.5,69,y):1;const nh=(3+t*16.5*P.nose)*tip*smooth(136,120,y);d+=nh*gs(ax,(6.6+t*5.6)*P.noseW*1.15);
    d+=6.2*gs(ax-11.5*P.noseW,5)*gs(y-68.5,6);
    d-=6.4*gs(ax-30.5,15)*gs(y-114,11);d+=2.6*P.brow*gs(ax-27,16)*gs(y-134,6);
    d+=3.2*P.cheek*gs(ax-44,17)*gs(y-93,15);
    d+=3.4*P.lip*gs(ax,17)*gs(y-50,4.6)+4*P.lip*gs(ax,15)*gs(y-38.5,5);d-=1.8*gs(ax-25,6)*gs(y-45,7);
    d+=2.8*gs(ax,14)*gs(y-14,9);return d};
  const pos=(u,a,th=0)=>{const[y,ti,w,fr,bk]=at(u),e=2/2.25,sx=Math.sin(a),cz=Math.cos(a);let x=w*spow(sx,e),z=(cz>0?fr:bk)*spow(cz,e),Y=(y+ti*(1-cz)/2);if(cz>.2)z+=D(x,Y)*smooth(.2,.55,cz);if(th){const nx=x/w/w,ny=(Y-118)/115/115,nz=z/95/95,l=Math.hypot(nx,ny,nz)||1;x+=nx/l*th;Y+=ny/l*th;z+=nz/l*th}return[x,Y,z]};
  /** front of the face at x,y */
  const face=(x,y,o=0)=>{let a=0,u=8;for(let i=0;i<9;i++){const yy=y-at(u)[1]*(1-Math.cos(a))/2;let lo=2,hi=NV;for(let k=0;k<14;k++){const m=(lo+hi)/2;if(at(m)[0]<yy)lo=m;else hi=m}u=(lo+hi)/2;const w=at(u)[2],s=clamp(Math.abs(x)/w,0,.999);a=Math.asin(Math.pow(s,2.25/2))*Math.sign(x)}const p=pos(u,a);return[x,y,p[2]+o]};
  return{pos,face,at,P}}
const ANG=[0,4.6,9.6,15,22,30,40,52,66,82,100,124,152,180],COLS=[...ANG,...ANG.slice(1,-1).map(a=>360-a).reverse()].map(a=>a*Math.PI/180);
const ANG1=[0,14,32,56,86,120,180],COLS1=[...ANG1,...ANG1.slice(1,-1).map(a=>360-a).reverse()].map(a=>a*Math.PI/180);
const tab=(T,x)=>{for(let i=0;i<T.length-1;i++)if(x<=T[i+1][0]){const t=(x-T[i][0])/(T[i+1][0]-T[i][0]);return lerp(T[i][1],T[i+1][1],t)}return T[T.length-1][1]};
const HAIRLINE={m:[[0,16.7],[22,16.85],[36,17.15],[50,16.2],[60,14.6],[70,13.2],[77,10.7],[84,10.7],[90,13.4],[101,13.2],[110,9.6],[124,6.2],[180,4.4]],f:[[0,17.3],[14,16.7],[36,16.2],[52,14.6],[64,12.4],[76,10.2],[88,9.6],[100,8.4],[124,5.4],[180,3.8]]};
function head(M,L,D,d){const S=headShape(L),O=[0,CHIN,0],f=L.gender==='f',skin=C(L.skin),hairC=C(L.hairColor),dark=lum(skin);
  const W=(x,y)=>[B.head,1];const P=(q,dz=0)=>[q[0]*mm+O[0],q[1]*mm+O[1],q[2]*mm+O[2]+dz*mm];
  const blush=mix(skin,[skin[0]*1.08,skin[1]*.72,skin[2]*.66],.55),shade=mix(skin,[skin[0]*.5,skin[1]*.36,skin[2]*.32],.5);
  const beard=L.beard||'none',stub=beard==='stubble'?.42:beard==='beard'||beard==='french'?.3:0;
  const cols=d===0?COLS:d===1?COLS1:COLS1.filter((_,i)=>i%2===0),us=d===0?Array.from({length:NV+1},(_,i)=>i):d===1?[0,1,3,5,7,9,11,13,15,17,19,21]:[0,2,6,11,16,19,21];
  const jawW=(x,y,z)=>{const k=z>0?(1-smooth(41,47,y))*smooth(0,40,z)*.95:0;return k>.02?[B.head,1-k,B.jaw,k]:[B.head,1]};
  const rows=us.map(u=>cols.map(a=>{const q=S.pos(u,a),ax=Math.abs(q[0]);let c=skin;if(q[2]>0){c=mix(c,blush,.8*gs(ax-40,16)*gs(q[1]-88,14)+.5*gs(ax,9)*gs(q[1]-70,8)+.25*gs(q[1]-14,8)*gs(ax,14));c=mix(c,shade,.55*gs(ax-29,14)*gs(q[1]-118,9)+.35*gs(ax,16)*gs(q[1]-30,4));if(stub){const j=(1-smooth(40,66,q[1]+(ax<20?10:0)*smooth(48,60,q[1])))*smooth(-20,30,q[2])+.5*gs(ax,20)*gs(q[1]-57,5);c=mix(c,mix(hairC,skin,.35),stub*clamp(j,0,1))}}if(u<2)c=mul(c,.72);return M.v(...P(q),c,jawW(q[0],q[1],q[2]),SKIN)}));
  M.grid(rows,true);{const q=S.pos(NV,0);M.cap(rows[rows.length-1],skin,[B.head,1],SKIN,.002,false)}
  // ears
  if(d<2)for(const s of[1,-1]){const cx=s*75,cy=105,cz=-10,rs=[],n=d?6:9,ec=mix(skin,blush,.6);const E=[[-27,6,6],[-20,9,10],[-5,10,14],[9,10.5,16],[20,10,14],[27,5,7]];for(const[y,rx,rz]of E){const r=[];for(let j=0;j<n;j++){const a=j/n*TAU,x=Math.sin(a)*rx*.62+s*(4+y*.09)+cx,z=Math.cos(a)*rz*.9+cz-y*.18;r.push(M.v(x*mm,cy*mm+y*mm+O[1],z*mm,ec,[B.head,1],SKIN))}rs.push(r)}M.grid(rs,true);M.cap(rs[0],ec,[B.head,1],SKIN,-.002,true);M.cap(rs[5],ec,[B.head,1],SKIN,.002,false);
    if(!d){const iy=[-14,-4,8,18],ic=mul(shade,.62),L1=[],R1=[];for(const y of iy){const x=(cx+s*(11.6+y*.09))*mm,w=y>10?7:y<-8?4:6;L1.push(M.v(x,(cy+y)*mm+O[1],(cz+w-y*.18+2)*mm,ic,[B.head,1],SKIN));R1.push(M.v(x,(cy+y)*mm+O[1],(cz-w*.5-y*.18+2)*mm,mix(ic,ec,.5),[B.head,1],SKIN))}M.grid(L1.map((a,i)=>[a,R1[i]]),false,s<0)}}
  // eyes, brows, mouth: thin shapes laid on the face
  const F=(x,y,o)=>P(S.face(x,y,o)),ew=14.6*S.P.eye,eh=6*S.P.eye,el=4.9*S.P.eye;
  const up=(t,s)=>EYE_Y*1000+eh*(1-Math.pow(Math.abs(t),2.3))+1.3*t*.5,lo=t=>EYE_Y*1000-el*(1-Math.pow(Math.abs(t),2.1))+1.3*t*.5,bul=t=>1.1+1.7*(1-t*t);
  const white=[.8,.76,.71],iris=C(L.eyes||'#3a2114'),lash=[.012,.009,.008],n=d===0?9:5;
  if(d<2)for(const s of[1,-1]){const cx=s*30.5,E=(t,y,o)=>F(cx+s*t*ew,y,o+bul(t));
    const a=[],m=[],b=[];for(let i=0;i<n;i++){const t=-1+2*i/(n-1),y0=lo(t),y1=up(t);a.push(M.v(...E(t,y0,0),mul(white,.82),W(),EYE));m.push(M.v(...E(t,(y0+y1)/2,.3),white,W(),EYE));b.push(M.v(...E(t,y1,0),mul(white,.45),W(),EYE))}M.grid([a,m,b],false,s<0);
    const disc=(r,c,o,k,ox=0,oy=0)=>{const q=[];for(let i=0;i<k;i++){const g=i/k*TAU,t=(ox+Math.cos(g)*r)/ew;let y=EYE_Y*1000+oy+Math.sin(g)*r;y=clamp(y,lo(t)+.2,up(t)-.3);q.push(M.v(...E(t,y,o),typeof c==='function'?c(g):c,W(),EYE))}const mid=M.v(...E(ox/ew,EYE_Y*1000+oy,o+.25),typeof c==='function'?mul(iris,2.2):c,W(),EYE);for(let i=0;i<k;i++){const j=(i+1)%k;if(s>0)M.i.push(mid,q[i],q[j]);else M.i.push(mid,q[j],q[i])}};
    disc(6.3*S.P.eye,()=>mul(iris,.55),.7,d?6:12);if(!d){disc(2.9*S.P.eye,[.004,.003,.003],1.25,8);disc(1.35,[1,1,1],1.8,5,s*1.9,2.6)}else disc(3,[.004,.003,.003],1.25,5);
    // lash line, crease and the lid that closes when blinking
    const l0=[],l1=[],k0=[],k1=[],z0=[],z1=[],z2=[];const lt=f?2.3:1.35;for(let i=0;i<n;i++){const t=-1+2*i/(n-1),y=up(t),th=lt*(.45+.55*smooth(-1,.6,t));l0.push(M.v(...E(t,y-.5,1.6),lash,W(),EYE));l1.push(M.v(...E(t*1.05+(f?.05:.02),y+th+(f&&t>.8?1:0),1.2),lash,W(),EYE));if(!d){k0.push(M.v(...E(t*1.02,y+th+2,.2),mul(shade,.72),W(),SKIN));k1.push(M.v(...E(t*1.02,y+th+3.4,-.5),skin,W(),SKIN));const LW=[B.lids,1],lc=mix(skin,shade,.35);z0.push(M.v(...E(t,lo(t)-.6,2.6),mul(lash,3),LW,SKIN));z1.push(M.v(...E(t,(lo(t)+up(t))/2,3),lc,LW,SKIN));z2.push(M.v(...E(t,up(t)+.5,2.4),lc,LW,SKIN))}}M.grid([l0,l1],false,s<0);if(!d){M.grid([k0,k1],false,s<0);M.grid([z0,z1,z2],false,s<0)}
    // brow
    const br=mix(hairC,[.02,.015,.012],.45),b0=[],b1=[],bn=d?4:8;for(let i=0;i<bn;i++){const t=i/(bn-1),x=s*(13+t*34),y=131.5+(f?5.5:4)*Math.sin(t*2.1)-t*1.2,h=(f?2.4:3.6)*(1-t*.72);b0.push(M.v(...F(x,y-h*.6,1.2),br,W(),HAIR));b1.push(M.v(...F(x,y+h,1.6),br,W(),HAIR))}M.grid([b0,b1],false,s<0)}
  if(d===0){for(const s of[1,-1]){const q=[],cx=s*6.6*S.P.noseW;for(let i=0;i<6;i++){const g=i/6*TAU;q.push(M.v(...F(cx+Math.cos(g)*3.1,63.6+Math.sin(g)*1.5,.7),mul(shade,.2),W(),SKIN))}const m=M.v(...F(cx,63.6,.9),mul(shade,.12),W(),SKIN);for(let i=0;i<6;i++)M.i.push(m,q[i],q[(i+1)%6])}
    // mouth: dark inside, then the two lips
    const lipC=f?mix(skin,C(L.lips||'#8e3b3a'),.55):mix(skin,[skin[0]*.72,skin[1]*.45,skin[2]*.42],.6),mw=23.5,k=11,U=[],Um=[],Ul=[],Lu=[],Lm=[],Ll=[],I0=[],I1=[];
    for(let i=0;i<k;i++){const t=-1+2*i/(k-1),x=t*mw,q=1-Math.pow(Math.abs(t),2),ly=44.8+2.6*t*t,cup=(1-.45*gs(t,.14)+.12*gs(Math.abs(t)-.24,.16));I0.push(M.v(...F(x*.94,ly-6*q-.4,.35),[.05,.012,.012],W(),SKIN));I1.push(M.v(...F(x*.94,ly+.6,.35),[.03,.008,.008],W(),SKIN));
      Ul.push(M.v(...F(x,ly,.8),mul(lipC,.55),W(),SKIN));Um.push(M.v(...F(x,ly+3*q*S.P.lip,1.3),lipC,W(),SKIN));U.push(M.v(...F(x,ly+.2+6.6*q*cup*S.P.lip,.5),mix(lipC,skin,.35),W(),SKIN));
      const J=[B.jaw,.95*q+.02,B.head,.98-.95*q];Lu.push(M.v(...F(x,ly-.5*q,1.2),mul(lipC,.6),J,SKIN));Lm.push(M.v(...F(x,ly-4*q*S.P.lip,2.3),mul(lipC,1.12),J,SKIN));Ll.push(M.v(...F(x,ly-8.4*q*S.P.lip,1),mix(lipC,skin,.4),J,SKIN))}
    M.grid([I0,I1],false);M.grid([Ul,Um,U],false);M.grid([Ll,Lm,Lu],false)}else if(d===1){const a=[],b=[],lc=mix(skin,[skin[0]*.6,skin[1]*.35,skin[2]*.33],.7);for(let i=0;i<4;i++){const t=-1+i*2/3,q=1-t*t*.8;a.push(M.v(...F(t*22,45-4*q,.8),lc,W(),SKIN));b.push(M.v(...F(t*22,45+4*q,.8),lc,W(),SKIN))}M.grid([a,b],false)}
  // beard and moustache
  if((beard==='beard'||beard==='french')&&d<2){const bc=mix(hairC,[.02,.015,.012],.3),full=beard==='beard',rs=[],us2=d?[1,3,5,8]:[.7,1.6,2.6,3.5,4.4,5.4,6.6,8,9.6,11.5],lim=full?88:26,cn=d?9:17;for(const u of us2){const r=[];for(let j=0;j<cn;j++){const a=(-lim+2*lim*j/(cn-1))*Math.PI/180,aa=Math.abs(a)*57.3;const top=full?lerp(4.4,11.8,smooth(16,80,aa)):4.3,uu=Math.min(u,top),e=smooth(top,top-1.6,uu)*(full?smooth(90,80,aa):smooth(27,20,aa)),q=S.pos(uu,a,1.1+(full?7.5:6)*e*(uu<3?1:.72)+(j%2?.7:0));const w=jawW(q[0],q[1],q[2]);r.push(M.v(...P(q),mul(bc,.85+.3*((j*7+u*3|0)%3)/2),w,HAIR))}rs.push(r)}M.grid(rs,false)}
  if(['moustache','beard','french'].includes(beard)&&d<2){const bc=mix(hairC,[.02,.015,.012],.3),a=[],b=[],c=[],k=d?5:11;for(let i=0;i<k;i++){const t=-1+2*i/(k-1),x=t*25,q=1-Math.pow(Math.abs(t),2.6),y=54-5.5*Math.pow(Math.abs(t),2);a.push(M.v(...F(x,y-3.4*q-1,1),bc,W(),HAIR));b.push(M.v(...F(x,y+.6,1.2+3.4*q*(1-.35*gs(t,.12))),bc,W(),HAIR));c.push(M.v(...F(x,y+4*q+.6,1),bc,W(),HAIR))}M.grid([a,b,c],false)}
  hair(M,L,S,P,d);
  if(L.glasses&&L.glasses!=='none'&&d<2){const sun=L.glasses==='sun',gc=sun?[.012,.012,.014]:C(L.glasses==='round'?'#6b5a3a':'#17181b'),rn=L.glasses==='round'?14:12,ez=S.face(30.5,115)[2]+8.5;for(const s of[1,-1]){const o1=[],i1=[],o2=[];for(let i=0;i<rn;i++){const g=i/rn*TAU,e=L.glasses==='round'?1:.62,hw=L.glasses==='round'?18:21,hh=L.glasses==='round'?17:14.5,x=s*31+hw*spow(Math.cos(g),e),y=112.5+hh*spow(Math.sin(g),e),z=ez-Math.abs(x)*.1;o1.push(M.v(x*mm,y*mm+O[1],z*mm,gc,W(),GLOSS));i1.push(M.v((s*31+(x-s*31)*.86)*mm,(112.5+(y-112.5)*.84)*mm+O[1],(z+.9)*mm,gc,W(),GLOSS));o2.push(M.v(x*mm,y*mm+O[1],(z-3)*mm,gc,W(),GLOSS))}M.grid([o1,i1],true);M.grid([o2,o1],true);if(sun)M.cap(i1,[.01,.012,.016],W(),EYE,0,false)}
    M.box(0,(sun?117:115)*mm+O[1],(ez+.5)*mm,.021,.0035,.003,gc,W(),GLOSS);for(const s of[1,-1]){const p=[[s*52,ez-6],[s*70,ez-26],[s*79,18],[s*80,-10]].map(q=>[q[0]*mm,115*mm+O[1],q[1]*mm,s,0,.1]);M.strip(p,.0022,gc,W,GLOSS)}}
  return S}
// ---------------------------------------------------------------- hair and headgear
function hair(M,L,S,P,d){const st=L.hair||'short';if(st==='bald')return;const f=L.gender==='f',col=C(L.hairColor),W=[B.head,1];
  const hatty=st==='cap'||st==='turban'||st==='chef'||st==='guardcap'||st==='gamcha';
  const girl=/long|pony|bun|braid|bob/.test(st),T=girl?HAIRLINE.f:HAIRLINE.m,cols=d===0?COLS:d===1?COLS1:COLS1.filter((_,i)=>i%2===0),m=d===0?9:d===1?5:3;
  const strand=(j,k)=>mul(col,.8+.42*(((j*37+k*11)%7)/7));
  const th=(t,a,x)=>{const aa=Math.abs(a>Math.PI?a-TAU:a)*57.3,sd=a>Math.PI?-1:1,top=smooth(.25,.8,t),side=gs(aa-95,34);let h=2.2;const e=smooth(0,.17,t);
    if(st==='buzz'||hatty)h=1.4+2*e;
    else if(st==='short')h=1.6+e*(6+top*13-side*3+(aa<46?7*(1-smooth(.2,.9,t)):0))+(((aa*3|0)%5)-2)*.55*e;
    else if(st==='side'){const p=(x+26)/34;h=1.6+e*(6+top*15+7*gs(p-1.1,.9)*(aa<80?1:.3)-6*gs(p,.28)*top)+(aa<50?6*e*(1-t):0)}
    else if(st==='quiff')h=1.5+e*(4+top*16+(aa<55?20*gs(t-.32,.3)*smooth(58,26,aa):0)-side*3);
    else if(st==='curly')h=2+e*(12+top*12)+e*5*Math.sin(aa*.42+t*9)*Math.cos(t*22+aa*.2);
    else if(st==='messy')h=1.6+e*(8+top*15+(aa<50?6:0))+e*4.2*Math.sin(aa*.31+t*7+sd);
    else if(girl)h=1.2+e*(st==='bun'||st==='pony'||st==='braid'?5+top*5:8+top*9)-4.5*gs(x,5)*(aa<90?1:0)*smooth(0,.3,t)*e;
    return h};
  const TT=d===0?[0,.022,.075,.17,.3,.46,.64,.82,1]:d===1?[0,.08,.3,.65,1]:[0,.4,1];const rows=[];for(let i=0;i<m;i++){const t=TT[i],r=[];cols.forEach((a,j)=>{const aa=(a>Math.PI?TAU-a:a)*57.3,u0=tab(T,aa),u=lerp(u0,NV,Math.pow(t,.85));const x0=S.pos(u,a)[0],q=S.pos(u,a,th(t,a,x0));let c=strand(j,0);if(t===0)c=mix(c,C(L.skin),.35);if(st==='buzz')c=mix(c,C(L.skin),.28);r.push(M.v(...P(q),c,W,HAIR))});rows.push(r)}
  M.grid(rows,true);{const top=S.pos(NV,0,th(1,0,0));M.cap(rows[m-1],col,W,HAIR,.003,false)}
  const drop=(len,wide,n,cn,a0,a1,o={})=>{// hair falling behind, hugging neck and back
    const rs=[];for(let i=0;i<=n;i++){const t=i/n,r=[];for(let j=0;j<=cn;j++){const g=lerp(a0,a1,j/cn),s=Math.sin(g),c=Math.cos(g),y=lerp(118,-len,t),k=smooth(80,-40,y);const rx=lerp(84,wide*(1-.22*smooth(.55,1,t)),k),rz=lerp(103,o.back||112,k)*(1+.03*Math.sin(j*2.1+i)),yy=y+(j%2?0:-6)*t*t*2;const q=[s*rx,yy,c*rz-(k*4)];r.push(M.v(...P(q),strand(j,1),yy>30?[B.head,1]:yy>-30?[B.head,smooth(-30,30,yy),B.chest,1-smooth(-30,30,yy)]:[B.chest,1],HAIR))}rs.push(r)}M.grid(rs.reverse(),false)};
  const dn=d===0?8:d===1?4:2,dc=d===0?16:d===1?8:4;
  if(st==='long')drop(L.hairLen||215,96,dn,dc,1.25,TAU-1.25);
  if(st==='bob')drop(4,90,Math.max(2,dn-3),dc,1.05,TAU-1.05,{back:100});
  const tail=(pts,rad,n,braid)=>{const R=pts.map((p,i)=>({x:p[0]*mm,y:CHIN+p[1]*mm,z:p[2]*mm,rx:rad(i/(pts.length-1))*mm,rf:rad(i/(pts.length-1))*mm})).reverse();M.loft(spl(R,d===0?braid?19:9:4),{n,c:col,f:HAIR,cap0:.004,cap1:.004,mod:braid?(a,t)=>1+.2*Math.sin(t*42):(a,t)=>1+.06*Math.sin(a*5),col:(x,y,z,a)=>strand(Math.round(a*3),2),W:(x,y,z)=>{const h=smooth(CHIN-.04,CHIN+.06,y);return[B.head,Math.max(.001,h),B.chest,1-h]}})};
  const nn=d===0?9:5;
  if(st==='pony')tail([[0,172,-96],[0,176,-122],[0,140,-142],[0,80,-140],[0,0,-128],[0,-70,-124],[0,-110,-122]],t=>[10,17,24,25,21,15,5][Math.round(t*6)],nn);
  if(st==='braid')tail([[0,82,-100],[0,50,-112],[0,0,-116],[0,-70,-124],[0,-150,-126],[0,-215,-118]],t=>[20,20,18,16,13,7][Math.round(t*5)],nn,true);
  if(st==='bun'){const R=[];for(let i=0;i<=6;i++){const a=(i/6-.5)*Math.PI;R.push({y:CHIN+.166+Math.sin(a)*.036,z:-.118,rx:Math.max(.002,Math.cos(a)*.04),rf:Math.max(.002,Math.cos(a)*.035)})}M.loft(R,{n:d===0?12:6,c:col,f:HAIR,mod:(a,t)=>1+.05*Math.sin(a*3+t*14),col:(x,y,z,a)=>strand(Math.round(a*3),3),W:()=>W})}
  // headgear
  const ringsAt=(list,c,o={})=>{const R=list.map(q=>({y:CHIN+q[0]*mm,rx:q[1]*mm,rf:q[2]*mm,rb:q[3]*mm,z:(q[4]||0)*mm,ty:(q[5]||0)*mm,e:2.1}));return M.loft(o.raw||d?R:spl(R,Math.max(R.length,o.m||R.length)),{n:d===0?o.n||20:d===1?10:6,c,W:()=>W,...o})};
  if(st==='cap'||st==='guardcap'){const c=C(L.hatColor||'#23385f');if(st==='cap'){ringsAt([[146,86,103,110],[160,87,103,110],[185,82,95,103],[212,66,74,82],[232,38,42,47],[238,10,11,12]],c,{cap1:.002,f:cloth('knit')});const a=[],b=[],e=[],k=d?5:9;for(let i=0;i<k;i++){const g=(-1.08+2.16*i/(k-1)),s=Math.sin(g),z=Math.cos(g);a.push(M.v(s*86*mm,CHIN+.149,z*103*mm,mul(c,.85),W,CLOTH));b.push(M.v(s*84*mm,CHIN+.145,(z*103+smooth(1.1,.5,Math.abs(g))*68)*mm,mul(c,.92),W,CLOTH));e.push(M.v(s*82*mm,CHIN+.139,(z*103+smooth(1.1,.5,Math.abs(g))*66)*mm,mul(c,.5),W,CLOTH))}M.grid([a,b],false,true);M.grid([b,e],false,true)}
    else{ringsAt([[150,84,102,108],[172,86,103,109],[176,86,103,109]],[.02,.02,.024],{f:LEATHER});ringsAt([[176,87,104,110],[208,108,122,122,4],[222,110,125,122,4],[238,66,72,74,2],[241,12,12,12]],c,{cap1:.001,f:CLOTH});const a=[],b=[],k=d?5:9;for(let i=0;i<k;i++){const g=-1+2*i/(k-1),s=Math.sin(g),z=Math.cos(g);a.push(M.v(s*85*mm,CHIN+.154,z*103*mm,[.015,.015,.018],W,GLOSS));b.push(M.v(s*82*mm,CHIN+.136,(z*103+smooth(1.05,.4,Math.abs(g))*44)*mm,[.02,.02,.024],W,GLOSS))}M.grid([a,b],false,true);M.box(0,CHIN+.186,.112,.026,.026,.004,C('#c9a13b'),W,GLOSS)}}
  if(st==='turban'||st==='gamcha'){const c=C(L.hatColor||'#b5452b'),g=st==='gamcha';ringsAt(g?[[140,82,99,106],[150,92,108,114],[168,94,108,116],[186,88,100,108],[206,70,78,88],[222,40,46,54],[228,12,14,16]]:[[126,79,96,103,0,16],[136,95,110,113,0,20],[158,104,120,122,0,22],[186,106,121,128,-2,20],[216,97,108,122,-5,14],[242,72,78,98,-9,8],[256,30,34,44,-12,2]],c,{m:g?9:14,n:24,cap1:.002,f:cloth(g?'checks':'plain'),mod:(a,t)=>1+(g?.02:.03)*Math.sin((a>Math.PI?TAU-a:a)*-1.9+t*24),col:(x,y,z,a)=>mul(c,.62+.5*(.5+.5*Math.sin((a>Math.PI?TAU-a:a)*-1.9+(y-CHIN-.126)/.13*24)))})}
  if(st==='chef')ringsAt([[150,85,101,108],[196,87,103,110],[200,96,112,118],[226,104,118,122],[240,84,96,100],[244,20,20,20]],C('#f1efe8'),{cap1:.002,mod:(a,t)=>1+(t>.45?.03*Math.sin(a*12):0),f:CLOTH})}
// ---------------------------------------------------------------- body and clothes
const TORSO={m:[[.845,.163,.110,.120],[.90,.166,.111,.126],[.97,.156,.105,.111],[1.05,.147,.103,.096],[1.13,.151,.108,.098],[1.22,.161,.118,.106],[1.30,.169,.124,.113],[1.36,.170,.117,.115],[1.405,.166,.099,.107],[1.434,.152,.081,.094],[1.457,.120,.065,.080],[1.478,.080,.053,.067]],
  f:[[.845,.170,.108,.120],[.90,.172,.109,.124],[.97,.160,.103,.112],[1.05,.137,.097,.09],[1.13,.139,.103,.088],[1.22,.152,.123,.096],[1.28,.157,.136,.1],[1.34,.155,.121,.102],[1.395,.150,.096,.098],[1.428,.136,.077,.087],[1.453,.106,.060,.072],[1.476,.070,.048,.061]]};
export function buildGeometry(L,D,d){const M=new Mesh(),f=D.f,skin=C(L.skin),top=C(L.topColor),bot=C(L.bottomColor),sc=C(L.shoesColor),tp=L.top,bt=L.bottom,J=D.J,sh=D.sh,hp=D.hp;
  const N=(a,b,c)=>d===0?a:d===1?b:c,nT=N(20,10,6),nL=N(12,7,5),nA=N(11,6,4);
  const tuck=!!L.tuck&&!/kurta|hoodie/.test(tp),pat=cloth(L.pattern||'plain'),kurta=tp==='kurta',hood=tp==='hoodie';
  const base=(f?TORSO.f:TORSO.m).map(r=>{const w=gs(r[0]-1.04,.12),c=smooth(1.12,1.28,r[0]),k=lerp(1,D.waist,1-c)*lerp(1,D.chest,c);return{y:r[0],rx:r[1]*k*(r[0]>1.38?1/ Math.pow(k,.5):1)*0+r[1]*k,rf:r[2]*k+D.belly*w,rb:r[3]*lerp(1,k,.7),e:2.45,z:r[0]<1?-.004:0}});
  const TW=(sk,len)=>(x,y,z)=>{const a=smooth(.95,1.09,y),b=smooth(1.09,1.25,y);let h=1-a,s=a*(1-b),c=a*b;const w=[];if(sk&&y<.93){const q=smooth(.93,.93-len,y)*sk,l=smooth(-.09,.09,x);w.push(B.thighL,h*q*l,B.thighR,h*q*(1-l));h*=1-q}if(y>1.45){const n=smooth(1.455,1.5,y);w.push(B.neck,c*n);c*=1-n}else if(y>1.33&&Math.abs(x)>.09){const q=smooth(1.33,1.42,y)*smooth(.09,.17,Math.abs(x))*.45;w.push(x>0?B.clavL:B.clavR,c*q);c*=1-q}const o=[];const P=(b,v)=>{if(v>.004)o.push(b,v)};P(B.hips,h);P(B.spine,s);P(B.chest,c);for(let i=0;i<w.length;i+=2)P(w[i],w[i+1]);while(o.length>8){o.splice(o.length-2,2)}return o};
  // neck
  M.loft(spl([{y:1.43,z:-.016,rx:.062,rf:.056,rb:.056},{y:1.47,z:-.014,rx:f?.05:.056,rf:f?.048:.054,s:.86},{y:1.51,z:-.01,rx:f?.047:.054,rf:f?.046:.052,s:.74},{y:1.56,z:-.01,rx:f?.048:.055,rf:f?.046:.05,s:.8}],N(6,3,2)),{n:N(14,8,5),c:skin,f:SKIN,W:(x,y)=>y<1.45?[B.chest,.6,B.neck,.4]:y<1.5?[B.neck,1]:[B.neck,.5,B.head,.5]});
  // ---- upper garment
  const g=tp==='tee'||tp==='polo'||tp==='jersey'?.004:hood?.02:tp==='kurta'?.008:.007,bag=hood?1.05:tp==='shirt'?1.03:kurta?1.04:1.015;
  base.push({...base[base.length-1],y:1.4795,rx:.052,rf:.036,rb:.052,s:.7});const infl=(r,k=1)=>({...r,rx:r.rx*bag+g*k,rf:r.rf*bag+g*k,rb:r.rb*bag+g*k});
  const hem=kurta?(L.hem||.52):hood?.87:tp==='shirt'?.835:.855,wr=(a,t,r)=>1+(r.y<1.2?.012:.004)*Math.sin(a*5+r.y*40)+(kurta&&r.y<.86?.035*Math.sin(a*7)*smooth(.86,.55,r.y):0);
  if(tuck){const k=base.filter(r=>r.y>=.97).map(r=>infl(r,r.y<1?.2:1));k[0].y=.985;M.loft(spl(k,N(15,8,4)),{n:nT,c:top,f:pat,W:TW(0,1),mod:wr})}
  else{let k=base.map(r=>infl(r));if(kurta){k=k.filter(r=>r.y>.85);const q=(y,a,b,c)=>({y,rx:a,rf:b,rb:c,e:2.3});k.unshift(q(hem,f?.232:.212,.150,.165),q((hem+.86)/2,f?.216:.203,.137,.153))}else{k[0].y=hem;k[0].rx+=.007;k[0].rf+=.007;k[0].rb+=.006;k[1].rx+=.004;k[1].rf+=.004}k[0].s=.92;M.loft(spl(k,N(kurta?19:16,8,4)),{n:nT,c:top,f:pat,W:TW(kurta?.96:.38,kurta?.15:.12),mod:wr,col:kurta&&d<2?(x,y,z)=>y<hem+.05&&L.pattern==='print'?mul(top,.62):null:null});
    // a soft inside so an open hem is not a hole
    if(hood&&!d)M.loft([{...k[0],y:hem-.028,rx:k[0].rx*.95,rf:k[0].rf*.95,rb:k[0].rb*.95,s:.8},{...k[0],y:hem+.004,rx:k[0].rx*.985,rf:k[0].rf*.985,rb:k[0].rb*.985,s:.8}],{n:nT,c:top,f:cloth('knit'),W:TW(.5,.12)})}
  const zf=(y,o=.004)=>{let a=base[0],b=base[base.length-1];for(let i=0;i<base.length-1;i++)if(y>=base[i].y&&y<=base[i+1].y){a=base[i];b=base[i+1]}const t=clamp((y-a.y)/(b.y-a.y||1),0,1);const I=infl({rx:lerp(a.rx,b.rx,t),rf:lerp(a.rf,b.rf,t),rb:lerp(a.rb,b.rb,t)});return{...I,o}};
  const onT=(x,y,back,o=.004)=>{const r=zf(Math.max(y,hem>.8?hem:.845),o),s=clamp(Math.abs(x)/r.rx,0,.98),c=Math.pow(1-Math.pow(s,2.45),1/2.45);return[x,y,back?-r.rb*c-o:r.rf*c+o]};
  const tW=TW(kurta?.96:.38,kurta?.15:.12);
  // collar and front details
  const collar=(h,r0,r1,open,c,fx,o={})=>{const a=[],b=[],e=[],n=N(16,8,5);for(let i=0;i<=n;i++){const g=lerp(open,TAU-open,i/n),s=Math.sin(g),z=Math.cos(g),fr=z>0?z:0,y0=1.468-.022*fr*(o.dip??1);a.push(M.v(s*r0,y0,z*r0*.94-.012,mul(c,.8),TW(0,1)(0,1.47,0),fx));b.push(M.v(s*(r0-.004),y0+h,z*(r0-.004)*.94-.012,c,[B.chest,.35,B.neck,.65],fx));e.push(M.v(s*r1,y0+h*(o.fold??-.1),z*r1*.94-.012,mul(c,.96),[B.chest,.8,B.neck,.2],fx))}M.grid([a,b],false);if(o.flap)M.grid([e,b],false)};
  if(d<2){if(tp==='shirt'||tp==='polo'||tp==='uniform')collar(.034,.070,.093,.2,tp==='polo'?mul(top,.85):mul(top,1.03),CLOTH,{flap:true,fold:-.25});else if(kurta)collar(.028,.068,.074,.16,mul(top,.9),CLOTH);else if(!hood){const c=tp==='jersey'?C(L.accent||'#ffffff'):mul(top,.82);const R=[{y:1.462,z:-.011,rx:.081,rf:.066,rb:.069,ty:-.013},{y:1.474,z:-.011,rx:.075,rf:.063,rb:.066,ty:-.013},{y:1.476,z:-.011,rx:.066,rf:.056,rb:.058,ty:-.013}];M.loft(R,{n:N(18,9,5),c,f:cloth('knit'),W:TW(0,1)})}}
  if(hood&&d<2){const n=N(16,9,5),rs=[];// hood lying on the back
    for(let k=0;k<=N(7,4,3);k++){const t=k/N(7,4,3),q=t*Math.PI*1.25-.35,r=[];for(let i=0;i<=n;i++){const g=lerp(.30,TAU-.30,i/n),bk=(1-Math.cos(g))/2,R=.081+.024*bk,th=.016+.03*bk;r.push(M.v(Math.sin(g)*(R+Math.cos(q)*th),1.468+Math.sin(q)*th*1.15-.026*bk-.016*(1-bk),Math.cos(g)*(R+Math.cos(q)*th)*.95-.014-.012*bk,mul(top,k<2?.93:k>5?.6:1),[B.chest,.85,B.neck,.15],cloth('knit')))}rs.push(r)}M.grid(rs,false);
    if(!d){for(const s of[1,-1]){const p=[];for(let i=0;i<6;i++){const y=1.452-i*.034;const q=onT(s*(.03+.004*Math.sin(i)),y,false,.006);p.push([...q,0,0,1])}M.strip(p,.0028,C('#e9e6dd'),tW,CLOTH)}
      const rs2=[],cw=.105;for(let i=0;i<6;i++){const y=.905+i*.032,w=i<3?cw:cw-(i-2)*.018,r=[];for(let j=0;j<9;j++){const x=-w+2*w*j/8;r.push(M.v(...onT(x,y,false,.012),mul(top,i===5||j===0||j===8?.78:1.02),tW(x,y,.1),cloth('knit')))}rs2.push(r)}M.grid(rs2,false)}}
  if(d===0&&(tp==='shirt'||kurta||tp==='uniform'||tp==='polo')){const y1=kurta?1.16:tp==='polo'?1.3:tuck?1:hem+.01,n=kurta||tp==='polo'?7:14,p=[];for(let i=0;i<n;i++){const y=lerp(1.445,y1,i/(n-1));p.push([...onT(0,y,false,.003),0,0,1])}M.strip(p,kurta?.014:.012,mul(top,kurta?.8:1.06),tW,CLOTH);for(let i=0;i<(n>8?6:4);i++){const y=lerp(1.42,y1+.03,i/(n>8?5:3));const q=onT(0,y,false,.0055);M.box(...q,.007,.007,.002,mix(top,[.9,.88,.82],.7),tW,GLOSS)}if(tp!=='polo'&&!kurta){const w=.045,rs=[];for(let i=0;i<4;i++){const y=1.215+i*.032,r=[];for(let j=0;j<5;j++){const x=.065+w*j/2-.0;r.push(M.v(...onT(x,y,false,.004),mul(top,i===3||j===0||j===4||i===0?.86:1.03),tW(x,y,.1),pat))}rs.push(r)}M.grid(rs,false)}}
  if(tp==='uniform'&&d<2)for(const s of[1,-1])M.box(s*.125,1.452-.006,-.004,.075,.008,.04,mul(top,.55),[B.chest,.5,s>0?B.clavL:B.clavR,.5],CLOTH);
  // printed words
  const word=(w,y,wd,ht,back,light)=>{const px=PRINT(pat,light);const u=wordUV(w);if(!u||d>1)return;const rs=[],m=d?4:9;for(let i=0;i<3;i++){const r=[];for(let j=0;j<=m;j++){const t=j/m,x=(back?1:-1)*(.5-t)*-wd*(1),xx=back?wd*(.5-t):wd*(t-.5);r.push(M.v(...onT(xx,y+ht*(i/2-.5),back,.0045),top,tW(xx,y,.1),px,[u[0]+u[2]*t,u[1]+u[3]*(1-i/2)]))}rs.push(r)}M.grid(rs,false)};
  if(L.print&&L.print!=='none'){const pc=L.printColor?lum(C(L.printColor))>.3:lum(top)<=.35;word(L.print,/^\d/.test(L.print)?1.2:1.27,/^\d/.test(L.print)?.17:.26,/^\d/.test(L.print)?.19:.088,true,pc);if(!/^\d/.test(L.print)&&tp!=='uniform')d===0&&word(L.print,1.255,.17,.058,false,pc)}
  // ---- arms and sleeves
  const q3=kurta&&f,long=!q3&&(hood||L.sleeve==='long'),roll=!long&&!q3&&(L.sleeve==='rolled'||kurta),lb=D.limb;
  for(const s of[1,-1]){const x=s*sh,A=s>0?B.armL:B.armR,F=s>0?B.foreL:B.foreR,CL=s>0?B.clavL:B.clavR,Wa=(px,y)=>{const t=smooth(1.155,1.08,y);return t<=0?[A,1]:t>=1?[F,1]:[A,1-t,F,t]};
    const cuff=roll?1.14:q3?1.02:long?.872:tp==='jersey'?1.2:1.205,sl=(hood?.013:tp==='shirt'||kurta?.0085:.0075),r=k=>k*lb+sl;
    const skinA=[{y:.852,rx:.0205,rf:.0275},{y:.90,rx:.0245*lb,rf:.0295*lb},{y:.98,rx:.034*lb,rf:.036*lb},{y:1.06,rx:.0405*lb,rf:.0405*lb},{y:1.117,rx:.038*lb,rf:.039*lb,rb:.041*lb},{y:1.18,rx:.041*lb,rf:.044*lb},{y:1.26,rx:.044*lb,rf:.047*lb}].map(q=>({...q,x,z:-.005}));
    if(cuff>.9)M.loft(spl(skinA.filter(q=>q.y<=cuff+.09),N(cuff>1.1?12:7,5,3)),{n:nA,c:skin,f:SKIN,W:Wa,cap0:.004});
    let K=[{y:cuff,rx:r(cuff<.9?.027:cuff<1.1?.041:.047),rf:r(cuff<.9?.031:cuff<1.1?.043:.05),s:.86},{y:cuff+.03,rx:r(cuff<.9?.031:cuff<1.1?.041:.046),rf:r(cuff<.9?.035:cuff<1.1?.043:.049)}];if(cuff<1)K.push({y:.98,rx:r(.036),rf:r(.038)},{y:1.06,rx:r(.041),rf:r(.041)});if(cuff<1.1)K.push({y:1.117,rx:r(.041),rf:r(.041),rb:r(.045)});if(cuff<1.17)K.push({y:1.18,rx:r(.043),rf:r(.045)});K=K.filter((q,i)=>i<2||q.y>cuff+.035);
    K.push({y:1.27,rx:r(.045),rf:r(.049)},{y:1.33,rx:r(.047),rf:r(.053)},{y:1.38,rx:r(.0465),rf:r(.053)},{y:1.413,rx:r(.040),rf:r(.045)},{y:1.434,rx:r(.024),rf:r(.028)});K=K.map(q=>({...q,x:x-s*.010*smooth(1.33,1.43,q.y),z:-.006}));
    const sleeveCol=tp==='jersey'&&L.accent&&d<2?(px,y)=>y<cuff+.022?C(L.accent):null:null;
    M.loft(spl(K,N(cuff<1?17:cuff<1.17?12:9,6,3)),{n:nA,c:top,f:pat,W:(px,y)=>y>1.40?[A,.72,CL,.28]:Wa(px,y),cap1:.004,col:sleeveCol,mod:(a,t,q)=>1+(cuff<1?.035*Math.sin(q.y*95+a*2)*gs(q.y-1.11,.09)+.02*Math.sin(q.y*120)*smooth(.98,.88,q.y):.01*Math.sin(a*4+q.y*60))});
    if((hood||tp==='shirt'&&long)&&d===0)M.loft([{x,y:.862,z:-.004,rx:.029,rf:.034,s:.75},{x,y:.866,z:-.004,rx:.034,rf:.039},{x,y:.9,z:-.005,rx:.036,rf:.041}],{n:nA,c:mul(top,hood?.86:1.02),f:hood?cloth('knit'):CLOTH,W:()=>[F,1]});
    if(L.watch!==false&&s>0&&d===0&&cuff>.9){M.loft([{x,y:.873,z:-.003,rx:.0245,rf:.0305},{x,y:.888,z:-.003,rx:.0252,rf:.0315}],{n:10,c:[.02,.02,.022],f:GLOSS,W:()=>[F,1]});M.box(x+.026,.88,-.003,.006,.026,.026,C('#3a3f45'),[F,1],GLOSS)}
    hand(M,s,x,d,skin,lb)}
  // ---- lower garment
  const den=cloth(bt==='jeans'?'denim':'plain'),short=bt==='shorts',loose=bt==='salwar',tight=bt==='leggings',jog=bt==='joggers',tr=tight?.004:loose?.026:short?.022:jog?.014:bt==='trousers'?.013:.009;
  M.loft(spl([{y:.795,rx:.04,rf:.05,rb:.06,s:.6},{y:.822,rx:.115,rf:.085,rb:.1,s:.75},{y:.86,rx:tuck?.162:.156,rf:tuck?.105:.099,rb:tuck?.121:.115,s:.9},{y:.92,rx:tuck?.17:.155,rf:tuck?.108:.097,rb:tuck?.123:.111},{y:.99,rx:tuck?.164:.138,rf:tuck?.112:.088,rb:tuck?.112:.09}].map(r=>({...r,rx:r.rx*lerp(1,D.waist,.8)+(f?.003:0),rf:r.rf*lerp(1,D.waist,.8)+D.belly*.7*smooth(.85,.97,r.y),rb:r.rb*lerp(1,D.waist,.5),z:-.003,e:2.4})),N(8,5,3)),{n:nT,c:bot,f:den,W:()=>[B.hips,1],cap0:.004});
  if(tuck&&d<2){const w=lerp(1,D.waist,.8);M.loft([{y:.966,rx:.168*w,rf:.115*w+D.belly*.7,rb:.124,e:2.4},{y:1.0,rx:.168*w,rf:.115*w+D.belly*.7,rb:.124,e:2.4}],{n:nT,c:C(L.beltColor||'#2a1b12'),f:LEATHER,W:()=>[B.hips,1]});M.box(0,.983,.119*w+D.belly*.7,.036,.026,.005,C('#c8b98a'),[B.hips,1],GLOSS)}
  for(const s of[1,-1]){const x=s*hp,T=s>0?B.thighL:B.thighR,Sn=s>0?B.shinL:B.shinR,Ft=s>0?B.footL:B.footR,Te=s>0?B.toeL:B.toeR,W=(px,y)=>{const t=smooth(.555,.425,y);return t<=0?[T,1]:t>=1?[Sn,1]:[T,1-t,Sn,t]};
    const SKN=[{y:.06,rx:.032,rf:.038,rb:.036},{y:.11,rx:.033,rf:.037,rb:.038},{y:.2,rx:.041,rf:.04,rb:.05},{y:.32,rx:.052,rf:.048,rb:.064},{y:.42,rx:.05,rf:.05,rb:.056},{y:.49,rx:.053,rf:.057,rb:.05},{y:.57,rx:.059,rf:.063,rb:.059},{y:.7,rx:.073,rf:.077,rb:.076},{y:.8,rx:.081,rf:.083,rb:.086},{y:.885,rx:.083,rf:.085,rb:.09}];
    const inn=y=>x*(1-.0*(y))-s*.006*smooth(.6,.85,y)+(y<.5?-s*.004:0),lbL=lerp(1,lb,.8);const leg=SKN.map(q=>({...q,x:inn(q.y),z:-.004,rx:q.rx*lbL,rf:q.rf*lbL,rb:q.rb*lbL}));
    if(short||bt==='capri'){M.loft(spl(leg.filter(q=>q.y<.71),N(14,6,4)),{n:nL,c:skin,f:SKIN,W});M.loft(spl(leg.filter(q=>q.y<.21).map(q=>({...q,rx:q.rx+.004,rf:q.rf+.004,rb:q.rb+.004})),3),{n:nL,c:C(L.socks||'#e9e7e0'),f:cloth('knit'),W})}
    const tail=[{y:.915,rx:.083,rf:.082,rb:.09},{y:.95,rx:.06,rf:.058,rb:.07}].map(q=>({...q,x:x-s*.01,z:-.004,rx:q.rx*lbL,rf:q.rf*lbL,rb:q.rb*lbL}));let K;
    if(short)K=[{y:.545,rx:.075,rf:.079,rb:.076,s:.8},{y:.58,rx:.073,rf:.077,rb:.075},...leg.filter(q=>q.y>.6)];
    else K=leg.filter(q=>q.y>.19);
    if(!short){const lo=tight?.1:.058,bw=tight?0:loose?.012:jog?-.002:bt==='trousers'?.017:.0115;K.unshift({y:lo,x:inn(lo),z:.002,rx:.037+bw*(loose?.6:1),rf:.045+bw,rb:.043+bw*.8,s:.82},{y:lo+.05,x:inn(lo),z:-.002,rx:.036+bw*(loose?1.6:1),rf:.041+bw*(loose?1.5:1),rb:.045+bw})}
    K=[...K.map(q=>({...q,x:q.x??inn(q.y),z:q.z??-.004,rx:q.rx+tr*(q.y<.13?.35:1),rf:q.rf+tr*(q.y<.13?.35:1),rb:(q.rb??q.rf)+tr*(q.y<.13?.35:1)})),...tail.map(q=>({...q,rx:q.rx+tr*.5,rf:q.rf+tr*.5,rb:q.rb+tr*.5}))];
    const amp=tight?.004:.02;M.loft(spl(K,N(short?9:18,8,4)),{n:nL,c:bot,f:den,W,cap1:.004,mod:(a,t,q)=>1+(short?.02*Math.sin(a*4+q.y*9):amp*Math.sin(q.y*105+a*1.6)*(gs(q.y-.47,.09)+1.3*smooth(.24,.08,q.y))+amp*.4*Math.sin(a*3+q.y*20)),col:(bt==='track'||short)&&L.accent&&d<2?(px,y,z)=>s*(px-x)>.045&&Math.abs(z)<.026?C(L.accent):null:null});
    if(jog&&!d)M.loft([{x:inn(0),y:.078,rx:.044,rf:.049,rb:.049,s:.7},{x:inn(0),y:.082,rx:.047,rf:.052,rb:.053},{x:inn(0),y:.112,rx:.046,rf:.051,rb:.055}],{n:nL,c:mul(bot,.82),f:cloth('knit'),W:()=>[Sn,1]});
    shoe(M,s,x,d,L,skin,sc,Ft,Te,tight||loose||short)}
  M.seam=M.n;M.fixN=(N,p)=>{for(let i=0;i<M.seam;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],ax=Math.abs(x);if(y<1.29||y>1.47||ax<.09||ax>sh+.09)continue;const s=Math.sign(x),w=.85*gs(ax-(sh-.018),.045)*smooth(1.29,1.37,y);if(w<.03)continue;const dx=x-s*(sh-.075),dy=y-1.345,dz=z+.004,l=Math.hypot(dx,dy,dz)||1,k=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;if((N[i*3]*dx+N[i*3+1]*dy+N[i*3+2]*dz)<0)continue;N[i*3]=N[i*3]/k*(1-w)+dx/l*w;N[i*3+1]=N[i*3+1]/k*(1-w)+dy/l*w;N[i*3+2]=N[i*3+2]/k*(1-w)+dz/l*w}};
  head(M,L,D,d);extras(M,L,D,d,{onT,tW,top,hem,f,TW,N,zf});
  return M.geometry()}
function hand(M,s,x,d,skin,lb){const H=s>0?B.handL:B.handR,F1=s>0?B.fingL:B.fingR,F2=s>0?B.tipL:B.tipR,k=lerp(1,lb,.5),pc=mix(skin,[skin[0]*1.05,skin[1]*.86,skin[2]*.8],.4);
  if(d===2){M.loft([{y:.70,rx:.012,rf:.022},{y:.77,rx:.016,rf:.036},{y:.865,rx:.018,rf:.024}].map(q=>({...q,x,z:0})),{n:4,c:skin,f:SKIN,W:(a,y)=>y<.76?[F1,1]:[H,1],cap0:.004});return}
  M.loft(spl([{y:.777,rx:.0105,rf:.0385,rb:.036},{y:.80,rx:.0145,rf:.041,rb:.037},{y:.835,rx:.0165,rf:.037,rb:.031},{y:.872,rx:.0185,rf:.026,rb:.025}].map(q=>({...q,x,z:.001,e:2.5,rx:q.rx*k,rf:q.rf*k,rb:q.rb*k})),d?3:6),{n:d?6:10,c:skin,f:SKIN,W:()=>[H,1],cap0:.004,cap1:.004,capC:pc});
  if(d){M.loft([{y:.695,rx:.0075,rf:.028,rb:.026},{y:.742,rx:.009,rf:.034,rb:.032},{y:.782,rx:.0105,rf:.036,rb:.034}].map(q=>({...q,x,z:0})),{n:6,c:skin,f:SKIN,W:(a,y)=>y<.735?[F2,1]:[F1,1],cap0:.004})}
  else[[.0285,.073,.0083],[.0098,.082,.0087],[-.0092,.077,.0084],[-.0272,.06,.0074]].forEach(([z,l,r])=>{const y0=.783;M.loft([{y:y0-l,rx:r*.72,rf:r*.7},{y:y0-l*.8,rx:r*.86,rf:r*.86},{y:y0-l*.52,rx:r*.92,rf:r*.93},{y:y0-l*.42,rx:r*.94,rf:r*.95},{y:y0,rx:r,rf:r*1.04}].map(q=>({...q,x,z:z*k+(y0-q.y)*z*.6,rx:q.rx*k,rf:q.rf*k})),{n:6,c:skin,f:SKIN,W:(a,y)=>y<.738?[F2,1]:y<.75?[F1,.5,F2,.5]:[F1,1],cap0:.0035,col:(a,y,b,an)=>Math.sin(an)*s<-.4?pc:null})});
  const tx=x-s*.006;M.loft([{y:.752,x:tx-s*.014,z:.063,rx:.0078,rf:.0078},{y:.766,x:tx-s*.013,z:.0595,rx:.0098,rf:.0098},{y:.79,x:tx-s*.010,z:.051,rx:.0102,rf:.0106},{y:.82,x:tx-s*.005,z:.036,rx:.0128,rf:.0145},{y:.845,x:tx,z:.018,rx:.013,rf:.016}],{n:d?5:7,c:skin,f:SKIN,W:()=>[H,1],cap0:.004})}
function shoe(M,s,x,d,L,skin,sc,Ft,Te,bareTop){const st=L.shoes||'sneakers',W=(a,y,z)=>{const t=smooth(.095,.128,z);return t<=0?[Ft,1]:t>=1?[Te,1]:[Ft,1-t,Te,t]},n=d===0?11:d===1?6:3,open=st==='chappal'||st==='kolhapuri';
  // outline of the sole: half widths outside and inside along z
  const Z=[-.078,-.066,-.03,.02,.07,.11,.145,.17,.184],O=[.012,.028,.035,.034,.041,.046,.041,.028,.008],I=[.012,.027,.032,.026,.034,.043,.041,.03,.008],HT=open?[.02,.052,.082,.075,.055,.042,.03,.024,.012]:[.03,.074,.102,.1,.078,.062,.05,.041,.02];
  const m=d===0?17:d===1?8:5,at=(T,t)=>{const u=t*(T.length-1),k=Math.min(T.length-2,Math.floor(u));return lerp(T[k],T[k+1],u-k)};
  const y0=open?.022:.02,rows=[],bodyC=open?skin:sc,fx=open?SKIN:st==='formal'?GLOSS:LEATHER;
  for(let i=0;i<m;i++){const t=i/(m-1),z=at(Z,t),o=at(O,t)*(open?.92:1),q=at(I,t)*(open?.92:1),h=at(HT,t),r=[];for(let j=0;j<=n;j++){const g=j/n*Math.PI,c=Math.cos(g),w=(c>0?o:q)*spow(c,.72);let col=bodyC;if(!open&&st==='sneakers'&&t>.24&&t<.62&&Math.abs(c)<.34)col=mix(sc,[.9,.9,.88],.75);if(!open&&t>.9)col=mul(sc,st==='sneakers'?1.15:.95);r.push(M.v(x+s*w,y0+h*Math.pow(Math.sin(g),.8),z,col,W(0,0,z),fx))}rows.push(r)}
  M.grid(rows,false,s<0);
  // sole
  const solC=st==='sneakers'?C(L.soleColor||'#ece9e0'):st==='formal'?[.02,.016,.013]:C('#4a3523'),up=[],lo=[],e=st==='sneakers'?.005:.003,y1=st==='sneakers'?.028:.022,k=d===0?20:d===1?10:6;
  for(let i=0;i<k;i++){const t=i/k*2,side=t<1?1:-1,u=t<1?t:2-t,z=at(Z,u),w=(side>0?at(O,u):at(I,u))+e;up.push(M.v(x+s*side*w,y1,z+(u>.9?.004:u<.1?-.004:0),solC,W(0,0,z),CLOTH));lo.push(M.v(x+s*side*w*.96,u>.92?.008:0,z,mul(solC,.7),W(0,0,z),CLOTH))}
  M.grid(s>0?[lo,up]:[lo,up],true,s>0);M.cap(lo,mul(solC,.5),[Ft,1],CLOTH,0,s<0);M.cap(up,open?mul(solC,1.1):solC,[Ft,.8,Te,.2],CLOTH,0,s>0);
  if(open&&d<2){const c=mul(sc,1),p=[];for(let i=0;i<7;i++){const g=lerp(.12,Math.PI-.12,i/6);p.push([x+s*Math.cos(g)*(Math.cos(g)>0?.045:.042),y0+.062*Math.pow(Math.sin(g),.8)+.002,.066-.012*Math.sin(g),Math.cos(g)*s,Math.sin(g),.2])}M.strip(p,.011,c,W,LEATHER)}}
// ---------------------------------------------------------------- things worn on top
function extras(M,L,D,d,K){const{onT,tW,top,N,f,TW}=K;
  if(L.idcard&&d<2){const c=C(L.lanyard||'#1f3f8f');for(const s of[1,-1]){const p=[[s*.074,1.452,-.02,0,1,.2]];p.push([s*.076,1.468,.012,0,.9,.4]);for(let i=0;i<=6;i++){const t=i/6,y=lerp(1.45,1.185,t),q=onT(s*lerp(.074,.006,t),y,false,.0075);p.push([...q,0,.1,1])}M.strip(p,.0062,c,tW,CLOTH)}const q=onT(0,1.145,false,.011);M.box(q[0],q[1],q[2],.058,.082,.003,[.86,.86,.84],tW,GLOSS);M.box(0,1.176,q[2]+.0005,.056,.018,.004,c,tW,GLOSS);if(!d){M.box(-.012,1.144,q[2]+.0008,.022,.028,.0035,C('#7c8fae'),tW,GLOSS);M.box(.014,1.148,q[2]+.0008,.02,.004,.0035,[.1,.1,.12],tW,GLOSS);M.box(.014,1.14,q[2]+.0008,.02,.004,.0035,[.1,.1,.12],tW,GLOSS)}}
  if(L.dupatta){const c=C(L.dupattaColor||'#d8a126'),W=(x,y,z)=>{const w=tW(x,Math.max(y,.6),z);return w},n=N(22,10,6),fx=cloth(L.pattern==='print'?'plain':'print');
    // front loop, over both shoulders, two ends down the back
    const pts=[];const back=s=>{for(let i=0;i<6;i++){const t=i/5,y=lerp(.72,1.4,t),q=onT(s*lerp(.115,.105,t),Math.max(y,.86),true,.018+.02*(1-t));pts.push([q[0],y,q[2],0,.05,-1])}};
    back(-1);pts.push([-.106,1.468,-.02,0,1,-.1],[-.1,1.462,.045,0,.6,.7]);for(let i=0;i<=8;i++){const t=i/8,x=lerp(-.09,.09,t),y=1.4-.19*Math.sin(t*Math.PI);const q=onT(x,y,false,.02);pts.push([...q,0,.2,1])}pts.push([.1,1.462,.045,0,.6,.7],[.106,1.468,-.02,0,1,-.1]);const m=pts.length;back(1);const tail=pts.splice(m);pts.push(...tail.reverse());
    const hw=t=>.036+.016*Math.sin(t*Math.PI);const rowsN=d?2:4,P=pts;const rows=[];for(let k=0;k<=rowsN;k++){const r=[];for(let i=0;i<P.length;i++){const p=P[i],a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],v=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],Nn=[p[3],p[4],p[5]];let s=[v[1]*Nn[2]-v[2]*Nn[1],v[2]*Nn[0]-v[0]*Nn[2],v[0]*Nn[1]-v[1]*Nn[0]];const l=Math.hypot(...s)||1,h=hw(i/(P.length-1))*(k/rowsN*2-1)/l,rip=(k%2?.006:0);r.push(M.v(p[0]+s[0]*h+Nn[0]*rip,p[1]+s[1]*h+Nn[1]*rip,p[2]+s[2]*h+Nn[2]*rip,mul(c,(k%2?1:.8)*(i<2||i>P.length-3?.7:1)),W(p[0],p[1],p[2]),fx))}rows.push(r)}M.grid(rows,false)}
  if(L.backpack&&L.backpack!=='none'){const c=C(L.bagColor||'#2c3e50'),W=()=>[B.chest,.75,B.spine,.25],zb=-(K.zf(1.25).rb)-.0,R=[];// soft box from horizontal rings
    const q=(y,rx,rf,rb,s=1)=>({y,rx,rf,rb,z:zb-.07,e:3.4,s});R.push(q(.99,.115,.055,.07,.75),q(1.0,.135,.062,.085,.9),q(1.1,.142,.064,.092),q(1.24,.14,.062,.085),q(1.36,.13,.058,.07),q(1.42,.105,.05,.05),q(1.435,.06,.03,.03));M.loft(d?R:spl(R,12),{n:N(18,9,5),c,W,cap0:.004,cap1:.004,f:cloth('knit')});
    if(d<2){const P=[q(1.02,.1,.02,.03,.8),q(1.03,.112,.03,.045),q(1.13,.115,.03,.05),q(1.2,.108,.03,.036),q(1.212,.08,.02,.02)].map(r=>({...r,z:zb-.13}));M.loft(P,{n:N(16,8,4),c:mul(c,.82),W,cap0:.003,cap1:.003,f:cloth('knit')});M.box(0,1.205,zb-.168,.15,.007,.004,[.55,.55,.52],W,GLOSS);M.box(0,1.33,zb-.147,.06,.022,.004,C('#d8b13c'),W,CLOTH);
      for(const s of[1,-1]){const p=[];const zz=y=>onT(s*.1,y,true,.004)[2];p.push([s*.095,1.40,zb-.012,0,.5,-.8],[s*.1,1.452,-.055,0,1,-.3],[s*.104,1.472,-.005,0,1,.15],[s*.107,1.448,.05,0,.7,.7]);for(let i=0;i<5;i++){const y=lerp(1.4,1.12,i/4);p.push([...onT(s*lerp(.112,.128,i/4),y,false,.009),s*.25,0,1])}p.push([s*.158,1.08,.03,s,0,.3],[s*.15,1.05,-.05,s,0,-.2],[s*.13,1.03,zb-.01,s*.5,0,-1]);M.strip(p,t=>t<.62?.021:.011,mul(c,.72),tW,cloth('knit'))}
      const h=[];for(let i=0;i<7;i++){const g=i/6*Math.PI;h.push([Math.cos(g)*.035,1.432+Math.sin(g)*.035,zb-.055,0,0,-1])}M.strip(h,.005,mul(c,.6),W,CLOTH)}}
  if(L.apron&&d<2){const c=C(L.apronColor||'#f0ede4'),rs=[],n=8;for(let i=0;i<9;i++){const y=lerp(.52,1.36,i/8),w=i<5?.165:lerp(.15,.09,(i-5)/3),r=[];for(let j=0;j<=n;j++){const x=-w+2*w*j/n,p=onT(x,Math.max(y,.86),false,.013+(y<.86?.02*(1-(y-.52)/.34)*(1-Math.abs(x)*3):0));r.push(M.v(x,y,p[2],mul(c,j===0||j===n?.8:.97+.03*Math.sin(j*2+i)),TW(.8,.34)(x,y,.1),CLOTH))}rs.push(r)}M.grid(rs,false);for(const s of[1,-1]){const p=[[...onT(s*.085,1.36,false,.012),0,0,1],[...onT(s*.08,1.42,false,.01),0,.4,1],[s*.082,1.468,-.005,0,1,0],[s*.05,1.462,-.075,0,.6,-1]];M.strip(p,.009,c,tW,CLOTH)}const b=[];for(let i=0;i<=12;i++){const g=lerp(.95,TAU-.95,i/12),r=K.zf(1.03);b.push([Math.sin(g)*(r.rx+.012),1.03,Math.cos(g)*((Math.cos(g)>0?r.rf:r.rb)+.012),Math.sin(g),0,Math.cos(g)])}M.strip(b,.011,c,tW,CLOTH)}
  if(L.gamchaOn&&d<2){const c=C('#c7583f'),p=[];for(let i=0;i<5;i++)p.push([...onT(.1,lerp(1.1,1.4,i/4),true,.014),0,0,-1]);p.push([.106,1.47,-.01,0,1,0]);for(let i=0;i<5;i++)p.push([...onT(.105,lerp(1.42,1.14,i/4),false,.014),0,0,1]);M.strip(p,.045,c,tW,cloth('checks'))}
  if(L.whistle&&d===0){const p=[];for(let i=0;i<=8;i++){const t=i/8;p.push([...onT(lerp(-.075,.0,t),lerp(1.45,1.3,t),false,.008),0,0,1])}M.strip(p,.002,[.02,.02,.02],tW,CLOTH);M.box(...onT(0,1.285,false,.014),.014,.018,.012,C('#c9ccd0'),tW,GLOSS)}
}
