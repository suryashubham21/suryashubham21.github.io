// Trees and shrubs. A skeleton (trunk, limbs, branches) is grown for each species inside a lumpy crown outline, and sprays of leaves
// (modelled in Blender from photographed leaves, see tools/gen_leaves.py) are set along the branches. How much sky every spray can see is
// worked out from the leaves around it, which gives the dark inside, the bright shell and the soft shading of a real crown.
// Levels: 0 near mesh, 1 lighter mesh, then an impostor: a picture card taken of the near mesh from 16 sides when the world loads.
import * as THREE from 'three';
import {rng} from '../core/util.js';
import {sheetArray,passMat,blit,quiet} from './texarray.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,UP=V(0,1,0),PI=Math.PI,{sin,cos,sqrt,max,min,abs,exp,round,floor,hypot}=Math;
/** Layers of the picture arrays: 16 leaf cards, then four barks and two walls of leaves. */
export const LAY={neem:0,gul:1,ficus:2,euc:3,teak:4,ashoka:5,palm:6,bamboo:7,shrub:8,boug:9,caes:10,grass:11,reed:12,green:13,litter:14,broad:15,rough:16,grey:17,smooth:18,ring:19,wall:20,wall2:21};
const CROP=[[.05,.99,.92],[.03,.88,.87],[.09,.98,.82],[.07,.70,.88],[.12,.92,.73],[.11,.79,.91],[.22,.81,.98],[.11,.84,.96],[.07,.87,.91],[.08,.86,.93],[.10,.94,.84],[.01,.99,.81],[.01,.99,.86],[.01,.99,.63],[.03,.93,.95],[.04,.92,.95]];
// ------------------------------------------------------------------ geometry
class Geo{constructor(){this.p=[];this.n=[];this.u=[];this.a=[];this.i=[]}
  v(p,n,u,v,lay,ao,va,leaf){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.u.push(u,v);this.a.push(lay,ao,va,leaf);return this.p.length/3-1}
  /** Round, tapering tube through points. rf(t,angle) scales the radius (root flare, flutes). */
  tube(pts,r0,r1,seg,lay,F,o={}){const n=pts.length,rings=[];let N=null,len=0,rep=max(1,round(TAU*r0/(o.tile||.95)));for(let i=0;i<n;i++){const d=V().subVectors(pts[min(n-1,i+1)],pts[max(0,i-1)]).normalize();if(!N){N=V().crossVectors(d,abs(d.x)<.8?V(1,0,0):V(0,0,1)).normalize()}else N.addScaledVector(d,-N.dot(d)).normalize();const B=V().crossVectors(d,N);if(i)len+=pts[i].distanceTo(pts[i-1]);const t=i/(n-1),r=r0+(r1-r0)*Math.pow(t,o.pw||.85),row=[],ao=F?F.at(pts[i]).ao:1;
      for(let k=0;k<=seg;k++){const a=(k%seg)/seg*TAU,q=N.clone().multiplyScalar(cos(a)).addScaledVector(B,sin(a)),R=r*(o.rf?o.rf(pts[i].y,a):1);row.push(this.v(pts[i].clone().addScaledVector(q,R),q,k/seg*rep,len/(o.tile||.95),lay,max(.25,ao)*(o.k||1),o.va??.5,0))}rings.push(row)}
    for(let j=0;j<n-1;j++)for(let k=0;k<seg;k++){const a=rings[j][k],b=rings[j][k+1],c=rings[j+1][k],d=rings[j+1][k+1];this.i.push(a,b,c,b,d,c)}
    if(o.rf)this.smooth(rings,seg)}
  /** True normals for a tube whose radius varies. */
  smooth(rings,seg){const P=i=>V(this.p[i*3],this.p[i*3+1],this.p[i*3+2]);rings.forEach((row,j)=>{for(let k=0;k<=seg;k++){const K=k%seg,a=P(row[(K+1)%seg]),b=P(row[(K+seg-1)%seg]),c=P(rings[min(rings.length-1,j+1)][K]),d=P(rings[max(0,j-1)][K]),n=a.sub(b).cross(c.sub(d)).normalize().negate(),o=V(this.n[row[k]*3],this.n[row[k]*3+1],this.n[row[k]*3+2]);if(n.dot(o)<0)n.negate();this.n[row[k]*3]=n.x;this.n[row[k]*3+1]=n.y;this.n[row[k]*3+2]=n.z}})}
  /** One spray of leaves: foot o, axis d (unit), side s (unit), size S in metres. nu x nv quads, folded along the middle and hanging. */
  card(o,d,s,S,lay,F,{va=.5,nu=2,nv=2,fold=.16,sag=.12,ao=1,crop=CROP[lay],fl=1,nrm=null}={}){const N=V().crossVectors(s,d),id=[],[u0,u1,v1]=crop;for(let j=0;j<=nv;j++){const v=j/nv*v1,q=v*v;for(let i=0;i<=nu;i++){const u=u0+(u1-u0)*i/nu,x=(u-.5)*S,p=o.clone().addScaledVector(d,v*S).addScaledVector(s,x).addScaledVector(N,-abs(x)*fold*2);p.y-=q*sag*S;const f=F?F.at(p):{ao:1,n:nrm||UP};id.push(this.v(p,nrm||f.n,u,v,lay,f.ao*ao,va,fl*(.35+.65*v)))}}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=id[j*(nu+1)+i],b=a+1,c=a+nu+1,e=c+1;this.i.push(a,b,e,a,e,c)}}
  done(){const n=this.p.length/3,g=new THREE.BufferGeometry(),N=new Int8Array(n*4),A=new Uint8Array(n*4),U=new Uint16Array(n*2),q=v=>max(0,min(255,round(v*255)));for(let i=0;i<n;i++){for(let k=0;k<3;k++)N[i*4+k]=round(max(-1,min(1,this.n[i*3+k]))*127);A[i*4]=this.a[i*4];for(let k=1;k<4;k++)A[i*4+k]=q(this.a[i*4+k]);U[i*2]=max(0,min(1,this.u[i*2]/16))*65535;U[i*2+1]=max(0,min(1,this.u[i*2+1]/16))*65535}
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('tuv',new THREE.BufferAttribute(U,2,true));g.setAttribute('leaf',new THREE.BufferAttribute(A,4,false));g.setIndex(this.i);g.computeBoundingSphere();g.computeBoundingBox();return g}}
/** Leaf area per cell of space. at(p) follows rays out of the crown: ao = share of the sky that is seen, n = mean direction of what is open. */
const DIRS=[[0,1,0,1.5]];for(let i=0;i<6;i++){const a=i/6*TAU;DIRS.push([cos(a)*.707,.707,sin(a)*.707,1]);DIRS.push([cos(a+.5)*.985,.12,sin(a+.5)*.985,.55])}for(let i=0;i<4;i++){const a=i/4*TAU+.3;DIRS.push([cos(a)*.8,-.6,sin(a)*.8,.16])}
class Field{constructor(cell=.7,k=.42){this.c=cell;this.k=k;this.m=new Map();this.memo=new Map()}
  key(i,j,l){return(i+512)*1048576+(j+512)*1024+(l+512)}
  add(p,area){const c=this.c,x=p.x/c-.5,y=p.y/c-.5,z=p.z/c-.5,i=floor(x),j=floor(y),l=floor(z),w=area/(c*c*c);for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let d=0;d<2;d++){const f=(a?x-i:1-x+i)*(b?y-j:1-y+j)*(d?z-l:1-z+l),k=this.key(i+a,j+b,l+d);this.m.set(k,(this.m.get(k)||0)+w*f)}}
  get(x,y,z){const c=this.c;return this.m.get(this.key(floor(x/c),floor(y/c),floor(z/c)))||0}
  at(p){const q=.35,mk=round(p.x/q)*4194304+round(p.y/q)*2048+round(p.z/q);let r=this.memo.get(mk);if(r)return r;let s=0,w=0;const n=V();for(const[x,y,z,g]of DIRS){let t=0;for(let i=0;i<9;i++){const l=this.c*(i*.95+.75);t+=this.get(p.x+x*l,p.y+y*l,p.z+z*l)}const T=exp(-t*this.c*.95*this.k)*g;s+=T;w+=g;n.x+=x*T;n.y+=y*T;n.z+=z*T}
    if(n.lengthSq()<1e-9)n.set(0,1,0);r={ao:Math.pow(s/w,.8),n:n.normalize()};this.memo.set(mk,r);return r}}
// ------------------------------------------------------------------ growth
const nz=(R,a)=>V((R()-.5)*a,(R()-.5)*a,(R()-.5)*a);
function bez(a,m,b,n,R,w){const o=[];for(let i=0;i<=n;i++){const t=i/n,p=a.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(m,2*t*(1-t)).addScaledVector(b,t*t);if(i&&i<n)p.add(nz(R,w));o.push(p)}return o}
const at=(pts,t)=>{const x=min(.9999,max(0,t))*(pts.length-1),i=floor(x);return[pts[i].clone().lerp(pts[i+1],x-i),V().subVectors(pts[i+1],pts[i]).normalize()]};
/** Trunk, limbs and branches inside a lumpy ellipsoid. o: h1 fork height, R crown radius, cy its centre, up/dn its half heights, n1 limbs, n2 branches per limb, m sprays per branch, S spray size in metres. */
function grow(o){const R=rng(o.seed),C=V(o.cx||0,o.cy,0),f=[R()*6,R()*6,R()*6],trunk=[],limbs=[],twigs=[],cards=[],lump=o.lump??.16;
  const reach=d=>{const a=Math.atan2(d.z,d.x),ry=d.y>0?o.up:o.dn;return(1+lump*(.7*sin(2*a+f[0]+d.y*2.2)+.55*sin(3*a+f[1]-d.y*3.1)+.4*sin(5*a+f[2]+d.y*4)))/sqrt((d.x*d.x+d.z*d.z)/(o.R*o.R)+d.y*d.y/(ry*ry))};
  const inside=p=>{const d=V().subVectors(p,C),l=d.length();return l<.01?0:l/reach(d.divideScalar(l))};
  const fork=V(o.lean||0,o.h1,(o.lean||0)*.4),top=o.lead?V((o.lean||0)*1.6,o.lead,-(o.lean||0)*.3):fork;for(const p of bez(V(0,-.35,0),V((o.lean||0)*.15,o.h1*.55,0),fork,7,R,o.tw??.05))trunk.push(p);if(o.lead)for(const p of bez(fork,fork.clone().lerp(top,.5).add(nz(R,.3)),top,6,R,.10).slice(1))trunk.push(p);
  for(let i=0;i<o.n1;i++){const h=(i+.5)/o.n1,sy=o.lo+(o.hi-o.lo)*h+(R()-.5)*.12,a=i*2.39996+R()*.7+f[0],c=sqrt(max(0,1-sy*sy)),d=V(cos(a)*c,sy,sin(a)*c),e=C.clone().addScaledVector(d,reach(d)*(o.lr||.72)*(.88+.24*R()));let s=fork.clone(),ti=0;
    if(o.lead){const y=max(o.h1*.9,min(o.lead*.96,e.y-hypot(e.x,e.z)*(o.rise??.6)));ti=(y+.35)/(o.lead+.35);let b=0;for(let k=0;k<trunk.length;k++)if(trunk[k].y<=y)b=k;const p=trunk[b],q=trunk[min(b+1,trunk.length-1)];s=p.clone().lerp(q,q.y>p.y?(y-p.y)/(q.y-p.y):0)}else s.y-=R()*o.h1*.14;
    const l=s.distanceTo(e),m=s.clone().lerp(e,.5);m.y+=l*(o.arc??.10);m.add(nz(R,l*.10));const r0=o.tr*(o.lead?.52*(1-.55*ti):.66-.10*i/o.n1)*(.85+.3*R()),pts=bez(s,m,e,6,R,l*(o.wob??.05));limbs.push({pts,r0,r1:r0*.28});
    for(let j=0;j<=o.n2;j++){const end=j===o.n2,t=end?1:(o.t0??.26)+(1-(o.t0??.26))*(j+.35+.4*R())/o.n2,[p,tg]=at(pts,t),out=V().subVectors(p,C).normalize(),sd=V().crossVectors(tg,UP);if(sd.lengthSq()<.01)sd.set(1,0,0);sd.normalize();const g=(j&1?1:-1)*(.65+.5*R()),q=end?tg.clone().addScaledVector(nz(R,.6),1):tg.clone().multiplyScalar(.62).addScaledVector(sd,g).addScaledVector(out,.45).addScaledVector(UP,(o.by??.15)+(R()-.45)*.9);q.normalize();
      let L=o.L2*(end?.9:1.2-.45*t)*(.75+.5*R()),k=0;while(L>.35&&k++<12&&inside(p.clone().addScaledVector(q,L))>1.02)L*=.82;const b=p.clone().addScaledVector(q,L),mm=p.clone().lerp(b,.5);mm.y+=L*(o.arc2??.08);b.y-=L*(o.drop||0);const br=bez(p,mm,b,4,R,L*.07),rb=max(.012,(r0+(r0*.28-r0)*t)*.52);twigs.push({pts:br,r0:rb,r1:.008});
      const va=.5+(R()-.5)*.36,M=max(2,round(o.m*(.55+.45*L/o.L2)));for(let n=0;n<M;n++){const tt=n===M-1?1:.12+.88*(n+.3+.5*R())/M,[c0,cd]=at(br,tt),ph=n*2.4+R()*1.2,x=V().crossVectors(cd,UP);if(x.lengthSq()<.02)x.set(1,0,0);x.normalize();const y=V().crossVectors(x,cd),sp=n===M-1?.25:(o.sp||.95)*(.7+.6*R()),dd=cd.clone().multiplyScalar(cos(sp)).addScaledVector(x,cos(ph)*sin(sp)).addScaledVector(y,sin(ph)*sin(sp));dd.addScaledVector(V().subVectors(c0,C).normalize(),.35);dd.y+=(o.cu??.10)-(o.hang||0)*(.6+.8*R());dd.normalize();cards.push({o:c0,d:dd,S:o.S*(.78+.44*R()),r:R()*PI,va:va+(R()-.5)*.34})}}}
  if(o.lead)for(let n=0;n<16;n++){const t=.80+.2*(n+1)/16,[c0,cd]=at(trunk,t),a=n*2.4,dd=cd.clone().multiplyScalar(n>12?1.2:.5).add(V(cos(a),.1-(o.hang||0)*.5,sin(a))).normalize();cards.push({o:c0,d:dd,S:o.S*(1-.03*n),r:R()*PI,va:.4+R()*.3})}
  return{trunk,limbs,twigs,cards,R}}
const sideOf=(d,r)=>{const x=V().crossVectors(d,UP);if(x.lengthSq()<.02)x.set(1,0,0);x.normalize();const y=V().crossVectors(x,d);return x.multiplyScalar(cos(r)).addScaledVector(y,sin(r))};
const cache=new Map();
/** Broadleaf tree. */
function broad(o,lv){let s=cache.get(o);if(!s){s=grow(o);const F=s.F=new Field(o.cell||.7,o.ext||.42);for(const c of s.cards)F.add(c.o.clone().addScaledVector(c.d,c.S*.5),c.S*c.S*(o.cov||.42));cache.set(o,s)}
  const g=new Geo(),F=s.F,B=LAY[o.bark||'rough'],R=rng(o.seed+5),ph=R()*6,fl=o.flute||0,rf=(y,a)=>(1+.5*exp(-max(0,y+.05)*(o.fk||5))*(1+.45*sin(a*4+ph)+.25*sin(a*7+ph*2)))*(1+fl*(.55*sin(a*5+ph+y*.35)+.45*sin(a*9-ph+y*.2))+.05*sin(y*2.3+a*2+ph));
  const rad=s.trunk;g.tube(lv?rad.filter((_,i)=>i%2===0||i===rad.length-1):[rad[0],rad[0].clone().lerp(rad[1],.36),rad[0].clone().lerp(rad[1],.62),...rad.slice(1)],o.tr*1.05,o.lead?o.tr*.16:o.tr*.86,lv?6:fl?22:13,B,F,{rf,pw:o.lead?1:.9,k:1});
  if(o.stems&&!lv)for(let i=0;i<o.stems;i++){const a=i/o.stems*TAU+R()*.5,q=o.tr*(1.0+R()*.5),e=V(cos(a)*o.R*.32*R(),o.h1+1+R()*1.5,sin(a)*o.R*.32*R());g.tube(bez(V(cos(a)*q*1.25,-.3,sin(a)*q*1.25),V(cos(a)*q,o.h1*.5,sin(a)*q),e,5,R,.1),o.tr*(.16+.16*R()),o.tr*.10,6,B,F)}
  for(const l of s.limbs)g.tube(lv?[l.pts[0],l.pts[2],l.pts[4],l.pts[6]]:l.pts,l.r0,l.r1,lv?4:l.r0>.09?8:6,B,F,{pw:.8,k:.95});
  s.twigs.forEach((t,i)=>{if(lv){if(i%2===0)g.tube([t.pts[0],t.pts[4]],t.r0,.012,3,B,F,{k:.85})}else g.tube(t.pts,t.r0,t.r1,4,B,F,{k:.85,va:.4})});
  const K=lv?o.thin||2.6:1;let q=0;const big=lv?sqrt(K)*.93:1;s.cards.forEach(c=>{q+=1/K;if(q<1&&lv)return;q-=lv?1:0;const d=c.d,o2=c.o.clone();if(lv)o2.addScaledVector(d,-c.S*(big-1)*.35);g.card(o2,d,sideOf(d,c.r),c.S*big,LAY[o.leaf],F,{va:c.va,nu:lv?1:2,nv:1,fold:lv?0:.16,sag:o.sag??.12})});
  return g.done()}
// ---- palms: ringed trunk, green crownshaft, arching fronds
function palm(o,lv){const R=rng(o.seed),g=new Geo(),n=lv?round(o.n*.75):o.n,H=o.h,F=null;
  if(H>1){const rs=[[0,1.25],[.02,1.1],[.06,1],[.35,1.12],[.75,.86],[1,.72]],pts=rs.map(r=>V(0,r[0]*H-(r[0]?0:.2),0)),ry=y=>{const t=max(0,y)/H;let i=0;while(i<rs.length-2&&rs[i+1][0]<t)i++;const a=rs[i],b=rs[i+1];return a[1]+(b[1]-a[1])*min(1,(t-a[0])/(b[0]-a[0]))};g.tube(pts,o.tr,o.tr,lv?7:14,LAY.ring,null,{rf:y=>ry(y),tile:.9});
    g.tube([V(0,H-.02,0),V(0,H+.5,0),V(0,H+1.5,0)],o.tr*.80,o.tr*.34,lv?6:10,LAY.smooth,null,{va:1,k:.8})}
  const y0=H>1?H+1.35:.05,w=o.w;for(let i=0;i<n;i++){const a=i*2.39996+R()*.3,k=i/n,L=o.L*(.85+.25*R());let e=o.el0-k*o.el1,p=V(cos(a)*.08,y0-k*.35,sin(a)*.08);const sg=lv?3:7,rows=[],sd=V(-sin(a),0,cos(a)),va=.35+.4*R(),ao=.55+.45*(1-k),roll=(R()-.5)*.5;for(let s=0;s<=sg;s++){const t=s/sg,up=V(-cos(a)*sin(e),cos(e),-sin(a)*sin(e)),nn=up.clone();nn.y+=.5;nn.normalize();const row=[],tilt=sd.clone().multiplyScalar(cos(roll*t)).addScaledVector(up,sin(roll*t));for(const x of[-1,0,1]){const q=p.clone().addScaledVector(tilt,x*w).addScaledVector(up,-abs(x)*w*o.fold);row.push(g.v(q,nn.clone().addScaledVector(sd,x*.45).normalize(),.515+x*.295,t*.98,LAY.palm,ao*(.75+.25*t),va,.12+.88*t))}rows.push(row);e-=o.droop/sg*(.5+t);p=p.clone().add(V(cos(a)*cos(e),sin(e),sin(a)*cos(e)).multiplyScalar(L/sg))}
    for(let s=0;s<sg;s++)for(let x=0;x<2;x++){const A=rows[s][x],B=rows[s][x+1],C=rows[s+1][x],D=rows[s+1][x+1];g.i.push(A,B,D,A,D,C)}}
  if(H>1&&!lv)for(let i=0;i<3;i++){const a=i*2.1+1,e=V(cos(a)*.35,H-.45,sin(a)*.35);for(let j=0;j<5;j++)g.card(V(cos(a)*.2,H+.05,sin(a)*.2),e.clone().add(nz(R,.5)).sub(V(0,H,0)).normalize(),V(-sin(a),0,cos(a)),.8,LAY.grass,null,{va:.3,nu:1,nv:1,ao:.7,nrm:V(cos(a),.4,sin(a)).normalize()})}
  return g.done()}
// ---- mast tree (Polyalthia): a narrow column of short hanging branches with long wavy leaves
function mast(o,lv){const R=rng(o.seed),g=new Geo(),H=o.h,F=new Field(.5,.5),cards=[],rad=(y,a=0)=>{const t=(y-o.y0)/(H-o.y0);return o.r*Math.pow(max(0,1-t),.55)*(.9+.13*sin(t*13+o.seed+a)+.09*sin(a*3+t*21))*(t<.1?.62+t*3.8:1)+.05};
  const n=o.cards;for(let i=0;i<n;i++){const q=(i+.5)/n,y=o.y0+.25+(H-o.y0-.3)*(1-Math.pow(1-q,.72)),a=i*2.39996+R()*.7,r=rad(y,a),d=V(cos(a),0,sin(a)),S=o.size*(.72+.5*R())*(.55+.45*(1-q)),dn=1.5+R()*1.5;cards.push({o:V(d.x*r*.55,y+S*.22,d.z*r*.55),d:V(d.x,-dn,d.z).normalize(),S,r:(R()-.5)*1.7,va:.5+(R()-.5)*.55})}
  for(let i=0;i<7;i++){const a=i*2.4;cards.push({o:V(0,H-.75+i*.05,0),d:V(cos(a)*.3,1,sin(a)*.3).normalize(),S:o.size*.72,r:R()*3,va:.8})}
  for(const c of cards)F.add(c.o.clone().addScaledVector(c.d,c.S*.5),c.S*c.S*.42);
  const pts=[V(0,-.2,0),V(.02,H*.12,0),V(-.02,H*.3,.02),V(.01,H*.6,0),V(0,H*.95,0)];g.tube(pts,o.tr,o.tr*.2,lv?5:11,LAY.grey,F,{rf:(y,a)=>1+.4*exp(-max(0,y)*7)*(1+.4*sin(a*4)),pw:1});
  let q=0;const K=lv?2.5:1;for(const c of cards){q+=1/K;if(q<1&&lv)continue;q-=lv?1:0;g.card(c.o,c.d,sideOf(c.d,c.r+(lv?0:0)),c.S*(lv?1.42:1),LAY.ashoka,F,{va:c.va,nu:lv?1:2,nv:1,sag:.05,fold:lv?0:.2})}return g.done()}
function bamboo(o,lv){const R=rng(o.seed),g=new Geo(),n=lv?16:30,F=new Field(.7,.35),culm=[],cards=[];for(let i=0;i<30;i++){const a=i*2.39996,r=.2+.75*sqrt(i/30),L=o.h*(.72+.36*R()),b=V(cos(a)*r*.7,-.1,sin(a)*r*.7),e=V(cos(a)*(r+1.5+R()*1.9),L*(.72+.2*R()),sin(a)*(r+1.5+R()*1.9)),pts=bez(b,V(cos(a)*r*.9,L*.85,sin(a)*r*.9),e,6,R,.06);culm.push(pts);for(let j=0;j<11;j++){const t=.32+.68*(j+R())/11,[p,d]=at(pts,t),x=R()*TAU;cards.push({i,o:p,d:d.clone().multiplyScalar(.4).add(V(cos(x),-.25,sin(x))).normalize(),S:1.0+.5*R(),r:R()*3,va:.5+(R()-.5)*.6})}}
  for(const c of cards)F.add(c.o.clone().addScaledVector(c.d,c.S*.5),c.S*c.S*.28);culm.forEach((p,i)=>{if(i<n)g.tube(lv?[p[0],p[2],p[4],p[6]]:p,.045,.012,lv?3:5,LAY.smooth,F,{va:1,tile:.5})});let q=0;for(const c of cards){q+=lv?.42:1;if(q<1)continue;q-=1;g.card(c.o,c.d,sideOf(c.d,c.r),c.S*(lv?1.4:1),LAY.bamboo,F,{va:c.va,nu:lv?1:2,nv:lv?1:2,sag:.2})}return g.done()}
/** Bush of leafy stems from the ground. */
function bush(o,lv){const R=rng(o.seed),g=new Geo(),F=new Field(.3,.5),cards=[],st=[],L=LAY[o.leaf];for(let i=0;i<o.n;i++){const a=i*2.39996+R()*.5,k=sqrt((i+.4)/o.n),e=V(cos(a)*o.r*k*.8,o.h*(1-.5*k*k)*(.62+.2*R()),sin(a)*o.r*k*.8),p=bez(V(cos(a)*.06,-.04,sin(a)*.06),V(e.x*.35,e.y*.65,e.z*.35),e,3,R,.04);st.push(p);const va=.5+(R()-.5)*.4;for(let j=0;j<o.m;j++){const t=.22+.78*(j+.6)/o.m,[c,d]=at(p,t),x=R()*TAU,q=d.clone().multiplyScalar(.7).add(V(cos(x)*.75,.15,sin(x)*.75)).add(V(c.x,0,c.z).multiplyScalar(.5/o.r)).normalize();cards.push({o:c,d:q,S:o.S*(.75+.5*R()),r:R()*3,va:va+(R()-.5)*.3})}}
  for(const c of cards)F.add(c.o.clone().addScaledVector(c.d,c.S*.5),c.S*c.S*.45);if(!lv)for(const p of st)g.tube(p,.018,.006,3,LAY.grey,F,{k:.7});
  let q=0;for(const c of cards){q+=lv?.45:1;if(q<1)continue;q-=1;g.card(c.o,c.d,sideOf(c.d,c.r),c.S*(lv?1.35:1),L,F,{va:c.va,nu:lv?1:2,nv:1,fold:.12,sag:.08})}return g.done()}
/** Clipped hedge, 1 m long: a core of dark leaves and short sprays all over its faces. */
function hedge(lv){const g=new Geo(),R=rng(5),L=.5,W=.30,H=.76,W0=LAY.wall;
  const q=(a,b,c,d,n,k0,k1,su)=>{const i=g.p.length/3,U=[[0,0],[su,0],[su,.8],[0,.8]];[a,b,c,d].forEach((p,j)=>g.v(p,n,U[j][0]+.1,U[j][1]+.1,W0,j<2?k0:k1,.5,.06));g.i.push(i,i+1,i+2,i,i+2,i+3)};
  q(V(-L,0,W),V(L,0,W),V(L,H,W),V(-L,H,W),V(0,.25,1).normalize(),.35,.85,1);q(V(L,0,-W),V(-L,0,-W),V(-L,H,-W),V(L,H,-W),V(0,.25,-1).normalize(),.35,.85,1);q(V(-L,H,W),V(L,H,W),V(L,H,-W),V(-L,H,-W),UP,.95,.95,1);q(V(L,0,W),V(L,0,-W),V(L,H,-W),V(L,H,W),V(1,.2,0).normalize(),.35,.85,.6);q(V(-L,0,-W),V(-L,0,W),V(-L,H,W),V(-L,H,-W),V(-1,.2,0).normalize(),.35,.85,.6);
  const N=lv?26:96;for(let i=0;i<N;i++){const f=R(),top=f<.42,s=f<.71?1:-1,x=(R()-.5)*2*L,y=.08+R()*(H-.12),n=top?V(0,1,0):V(0,.25,s).normalize(),o=top?V(x,H-.06,(R()-.5)*2*W):V(x,y,s*(W-.05)),d=n.clone().multiplyScalar(.75).add(V((R()-.5)*1.5,(R()-.2)*(top?.3:1.1),(R()-.5)*(top?1.5:.4))).normalize();g.card(o,d,sideOf(d,R()*3),(lv?.36:.20)*(.8+.4*R()),LAY.shrub,null,{va:.35+.5*R(),nu:1,nv:1,ao:top?1:.45+.55*y/H,nrm:n,fl:.35})}
  return g.done()}
/** Clipped ball on a short stem. */
function ball(lv){const g=new Geo(),R=rng(9),r=1.18,cy=1.55,rows=[],nu=lv?10:18,nv=lv?6:11;g.tube([V(0,-.1,0),V(.02,.3,0),V(0,.9,0)],.075,.055,lv?5:8,LAY.grey,null,{k:.6});for(let j=0;j<=nv;j++){const b=j/nv*PI,row=[];for(let i=0;i<=nu;i++){const a=i/nu*TAU,n=V(sin(b)*cos(a),-cos(b),sin(b)*sin(a)),q=1+.03*sin(a*3+b*4);row.push(g.v(V(n.x*r*.93*q,cy+n.y*r*.80*q,n.z*r*.93*q),n,i/nu*5,j/nv*2.6,LAY.wall,.35+.6*(.5+.5*n.y),.5,.06))}rows.push(row)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)g.i.push(rows[j][i],rows[j+1][i],rows[j][i+1],rows[j][i+1],rows[j+1][i],rows[j+1][i+1]);
  const N=lv?110:420;for(let i=0;i<N;i++){const u=1-2*(i+.5)/N,a=i*2.39996+R()*.5,q=sqrt(1-u*u),n=V(q*cos(a),u,q*sin(a)),o=V(n.x*r*.92,cy+n.y*r*.79,n.z*r*.92),d=n.clone().multiplyScalar(.55).add(V((R()-.5)*1.7,(R()-.3)*1.5,(R()-.5)*1.7)).normalize();g.card(o,d,sideOf(d,R()*3),(lv?.46:.27)*(.8+.4*R()),LAY.shrub,null,{va:.3+.5*R(),nu:1,nv:1,ao:.42+.58*(.5+.5*u),nrm:n.clone().addScaledVector(UP,.25).normalize(),fl:.35})}return g.done()}
/** Upright grass or reed cards rooted at y = 0. */
export function blades(o){const R=rng(o.seed),g=new Geo();for(let i=0;i<o.n;i++){const a=i/o.n*PI+R()*.5,S=o.S*(.8+.4*R()),x=(R()-.5)*o.r,z=(R()-.5)*o.r,s=V(cos(a),0,sin(a)),d=V((R()-.5)*.3,1,(R()-.5)*.3).normalize();g.card(V(x,-.03,z),d,s,S,LAY[o.leaf],null,{va:.25+.5*R(),nu:2,nv:o.nv||2,fold:.2*(R()<.5?-1:1),sag:.02,nrm:UP,fl:1});}const a=g.a;for(let i=0;i<g.p.length/3;i++)a[i*4+1]=.38+.62*min(1,g.p[i*3+1]/(o.S*.45));return g.done()}
/** A patch of single blades: n blades within r metres, h0..h1 tall, w half wide at the foot. Colour comes from the instance. */
export function bladePatch(seed,n,r,h0,h1,w,lean,seg){const R=rng(seed),g=new Geo(),B=LAY.smooth;for(let i=0;i<n;i++){const a=R()*TAU,q=r*sqrt(R()),x=cos(a)*q,z=sin(a)*q,h=h0+(h1-h0)*R()*(1-.35*q/r),b=R()*TAU,l=lean*(.25+.75*R()),dx=cos(b),dz=sin(b),wx=-dz*w*(.7+.6*R()),wz=dx*w,va=.25+.5*R(),n0=V(dx*.35,1,dz*.35).normalize(),u=R()*3,P=(t,s)=>{const o=l*t*t*h;return V(x+dx*o+wx*s,h*t*(1-.25*l*t),z+dz*o+wz*s)};const v=[g.v(P(0,-1),n0,u,0,B,.52,va,.2),g.v(P(0,1),n0,u+.05,0,B,.52,va,.2)];if(seg>1)v.push(g.v(P(.5,-.8),n0,u,.2,B,.84,va,.5),g.v(P(.5,.8),n0,u+.05,.2,B,.84,va,.5));v.push(g.v(P(1,0),n0,u+.02,.4,B,1,va,.9));if(seg>1)g.i.push(v[0],v[1],v[3],v[0],v[3],v[2],v[2],v[3],v[4]);else g.i.push(v[0],v[1],v[2])}return g.done()}
/** A few small stones, half sunk. */
export function pebbles(seed){const R=rng(seed),g=new Geo();for(let i=0;i<4;i++){const a=i*1.9+R(),q=.04+.16*R(),r=.010+.030*R()*R(),o=new THREE.IcosahedronGeometry(1,i?0:1),p=o.attributes.position,sx=1+.5*R(),sy=.5+.3*R(),f=[R()*6,R()*6];for(let k=0;k<p.count;k+=3){const id=[],T=[0,1,2].map(j=>{const x=p.getX(k+j),y=p.getY(k+j),z=p.getZ(k+j),m=1+.22*sin(x*5+f[0])*cos(z*4+f[1])+.12*sin(y*7+f[0]);return V(cos(a)*q+x*r*sx*m,y*r*sy*m+r*.18,sin(a)*q+z*r*m)}),n=V().crossVectors(V().subVectors(T[1],T[0]),V().subVectors(T[2],T[0])).normalize();T.forEach(t=>id.push(g.v(t,n,t.x*9,t.z*9+t.y*5,LAY.grey,.55+.45*min(1,max(0,t.y/r)),.4,0)));g.i.push(...id)}o.dispose()}return g.done()}
/** Dry leaves and twigs lying on the ground. */
export function litterCard(seed=2){const R=rng(seed),g=new Geo();for(let i=0;i<2;i++){const a=R()*TAU;g.card(V(-cos(a)*.21+(R()-.5)*.22,.010+i*.014,-sin(a)*.21+(R()-.5)*.22),V(cos(a),.02,sin(a)),V(-sin(a),0,cos(a)),.44,LAY.litter,null,{va:.2+.3*R(),nu:2,nv:2,fold:-.05,sag:0,nrm:UP,fl:.09})}return g.done()}
// ------------------------------------------------------------------ species
const T={
  neem:{seed:3,h1:2.3,tr:.22,lean:.2,R:4.5,cy:5.5,up:3.4,dn:2.6,n1:8,lo:-.12,hi:.93,n2:6,m:11,L2:2.1,S:0.95,leaf:'neem',hang:.28,arc:.14,lump:.2,by:.1,ext:.36,cov:.36,fk:7},
  neem2:{seed:19,h1:2.0,tr:.24,lean:-.35,cx:.3,R:4.9,cy:5.2,up:3.3,dn:2.5,n1:8,lo:-.15,hi:.95,n2:6,m:11,L2:2.2,S:0.98,leaf:'broad',hang:.18,arc:.10,lump:.22,by:.12,ext:.36,cov:.36,bark:'grey',fk:7},
  neemtall:{seed:8,h1:3.1,tr:.25,lean:.35,R:4.0,cy:7.4,up:4.5,dn:3.9,n1:11,lead:9.2,lo:-.5,hi:.9,n2:5,m:11,L2:2.0,S:1.0,leaf:'neem',hang:.3,arc:.12,lump:.24,rise:.75,ext:.36,cov:.36},
  gulmohar:{seed:5,h1:1.8,tr:.27,lean:.45,R:6.4,cy:4.6,up:2.5,dn:1.5,n1:9,lo:.05,hi:.80,n2:7,m:10,L2:2.5,S:1.15,leaf:'gul',hang:.05,arc:.22,arc2:.12,lump:.16,wob:.07,by:.25,cu:.15,ext:.3,cov:.3,bark:'grey'},
  ficus:{seed:12,h1:2.7,tr:.62,lean:.2,R:7.4,cy:7.0,up:6.4,dn:4.0,n1:12,lo:-.25,hi:.96,n2:8,m:11,L2:2.9,S:1.2,leaf:'ficus',hang:.1,arc:.10,lump:.15,flute:.22,stems:6,ext:.36,cov:.38,bark:'grey',fk:1.6,thin:3},
  euc:{seed:21,h1:6.5,tr:.2,lean:.25,R:2.6,cy:12.2,up:5.4,dn:5.6,n1:13,lead:15.2,lo:-.9,hi:.86,n2:4,m:9,L2:1.5,S:1.15,leaf:'euc',hang:1.1,arc:.10,lump:.3,rise:1.3,cell:.7,ext:.42,cov:.26,bark:'smooth'},
  teak:{seed:33,h1:3.4,tr:.17,lean:.1,R:2.7,cy:6.6,up:3.4,dn:3.2,n1:12,lead:8.2,lo:-.85,hi:.88,n2:4,m:8,L2:1.3,S:1.1,leaf:'teak',hang:.18,arc:.06,lump:.24,rise:.5,ext:.45,cov:.45,bark:'grey'},
  scrub:{seed:44,h1:.9,tr:.11,lean:.15,R:2.7,cy:2.9,up:2.0,dn:1.6,n1:8,lo:-.1,hi:.9,n2:5,m:8,L2:1.4,S:0.8,leaf:'shrub',hang:.12,arc:.12,lump:.26,cell:.5,ext:.5,cov:.4,bark:'grey',tw:.12}};
/** Species: h height and tr trunk radius for placing and collisions, f(level) geometry. alt: a second form mixed in. */
export const SPECIES={
  neem:{h:9,tr:.23,alt:'neem2',f:l=>broad(T.neem,l)},
  neemtall:{h:12,tr:.27,f:l=>broad(T.neemtall,l)},
  gulmohar:{h:8,tr:.27,f:l=>broad(T.gulmohar,l)},
  ficus:{h:14,tr:.62,f:l=>broad(T.ficus,l)},
  euc:{h:18,tr:.2,f:l=>broad(T.euc,l)},
  teak:{h:10,tr:.19,f:l=>broad(T.teak,l)},
  scrub:{h:5,tr:.11,f:l=>broad(T.scrub,l)},
  palm:{h:13,tr:.26,f:l=>palm({seed:2,h:8.6,tr:.25,n:19,L:3.9,w:.95,el0:1.3,el1:1.6,droop:1.5,fold:.42},l)},
  areca:{h:2.4,tr:0,f:l=>palm({seed:6,h:0,tr:.1,n:15,L:2.3,w:.52,el0:1.42,el1:.8,droop:1.35,fold:.4},l)},
  ashoka:{h:10,tr:.14,f:l=>mast({seed:4,h:10,y0:1.0,r:1.2,tr:.14,cards:420,size:.98},l)},
  ashokaslim:{h:8.5,tr:.11,f:l=>mast({seed:9,h:8.6,y0:.75,r:.8,tr:.1,cards:330,size:.78},l)},
  bamboo:{h:8,tr:.8,f:l=>bamboo({seed:15,h:8.4},l)},
  shrub:{h:1.2,tr:0,f:l=>bush({seed:17,r:.85,h:1.25,n:12,m:5,S:.52,leaf:'shrub'},l)},
  boug:{h:1.8,tr:0,f:l=>bush({seed:18,r:1.2,h:1.85,n:15,m:6,S:.68,leaf:'boug'},l)},
  caes:{h:1.7,tr:0,f:l=>bush({seed:19,r:1.05,h:1.75,n:13,m:5,S:.72,leaf:'caes'},l)},
  reed:{h:2,tr:0,f:l=>blades({seed:23,n:l?3:6,r:.9,S:2.3,leaf:'reed',nv:l?1:3})},
  hedge:{h:.78,tr:0,f:l=>hedge(l)},
  ball:{h:2.6,tr:0,f:l=>ball(l)},
  neem2:{h:9,tr:.23,f:l=>broad(T.neem2,l)}};
// ------------------------------------------------------------------ shading
export async function leafTextures(W){const s=W.quality==='low'?256:512,a=W.quality==='low'?1:4;const S=(x)=>[['leaves_'+x,4,4,16],['bark_'+x,3,2,6]];const[A,N]=await Promise.all([sheetArray(W.renderer,S('a'),s,{srgb:true,aniso:a}),sheetArray(W.renderer,S('n'),s,{aniso:a})]);return{A,N,size:s}}
const IGN='float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
// wind: slow bending of the whole plant, quick flutter of the sprays
const SWAY=`{vec3 o=instanceMatrix[3].xyz;float ph=o.x*.061+o.z*.083,hh=max(0.,position.y);float sw=pow(hh*.1,1.6)*.15*uGust*(sin(uTime*1.05+ph)+.45*sin(uTime*2.6+ph*2.7));transformed.x+=sw;transformed.z+=sw*.6;float fl=leaf.a/255.*.05*uGust;transformed+=fl*vec3(sin(uTime*2.3+position.y*1.7+ph*9.),sin(uTime*1.9+position.x*1.4+ph*5.),sin(uTime*2.6+position.z*1.8));}`;
/** Light on leaves: half from the leaf itself, half from the crown as a soft volume; what does not bounce shines through, yellow-green. */
const LEAFLIGHT=`
vec3 lfN;float lfO,lfL,lfG=1.;vec3 lfT;
void RE_Leaf(const in IncidentLight dl,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in LambertMaterial m,inout ReflectedLight r){
 float f=dot(lfN,dl.direction),c=dot(gn,dl.direction);
 if(lfL<.5){r.directDiffuse+=RECIPROCAL_PI*dl.color*saturate(f)*m.diffuseColor;return;}
 float open=smoothstep(.10,.75,lfO),front=saturate(.62*max(f,0.)+.38*c+.05),thru=saturate(.62*max(-f,0.)+.38*max(-c,0.))*(.45+.55*open),to=pow(saturate(dot(gv,-dl.direction)),3.);
 vec3 h=normalize(gv+dl.direction);float sp=pow(saturate(dot(lfN,h)),22.)*.055*saturate(f*3.)*lfG;
 r.directDiffuse+=RECIPROCAL_PI*dl.color*(front*m.diffuseColor+thru*(.7+1.3*to)*lfT)+dl.color*sp*open;}`;
/** far: also the light for the picture cards, which carry their own shading of the crown. */
function light(s,imp){
  s.fragmentShader=s.fragmentShader.replace('#include <lights_lambert_pars_fragment>','#include <lights_lambert_pars_fragment>'+LEAFLIGHT+'\n#undef RE_Direct\n#define RE_Direct RE_Leaf\n')
   .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replaceAll('dot(geometryNormal,directLight.direction)>0.','true'))
   .replace('#include <lights_lambert_fragment>',`#include <lights_lambert_fragment>
{float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));lfT=mix(diffuseColor.rgb,l*vec3(1.15,1.38,.16),.55*smoothstep(-.01,.02,diffuseColor.g-diffuseColor.r))*1.05;}`)
   .replace('#include <lights_fragment_end>',`{float o=lfO;irradiance*=mix(1.30,1.55,lfL)*(.10+.90*o);irradiance+=lfL*.35*o*(1.-o)*vec3(.5,.62,.18)*dot(irradiance,vec3(.33));
 #if NUM_HEMI_LIGHTS>0
 float fr=pow(1.-saturate(abs(dot(lfN,geometryViewDir))),4.);reflectedLight.directDiffuse+=hemisphereLights[0].skyColor*(.010+.06*fr)*o*o*lfL*lfG*(1.-.5*uWet)+hemisphereLights[0].skyColor*uWet*lfL*o*(.010+.12*fr);
 #endif
}
#include <lights_fragment_end>`)
   .replace('#include <alphatest_fragment>',`{float a=diffuseColor.a,e=clamp((a-.42)/max(fwidth(a),1e-3)+.5,0.,1.);e=mix(e,clamp(smoothstep(.07,.60,a)+(ign(gl_FragCoord.xy+lfS*61.)-.5)*.18*smoothstep(.02,.12,a)*(1.-smoothstep(.40,.58,a)),0.,1.),smoothstep(.9,2.4,lod));
#ifdef NOMS
e=step(ign(gl_FragCoord.yx+lfS*37.),e);
#endif
if(vFade<.999){float n=ign(gl_FragCoord.xy);if(vFade>=0.?n>=vFade:n<-vFade)discard;}if(e<.02)discard;diffuseColor.a=e;}`)}
const KEEPA={blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.ZeroFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor};// soft edges by multisampling; the picture's alpha (wetness for the reflections) stays 1
/** Foliage for the meshes. band=[a,b,c,d]: fades in between a and b metres, out between c and d. */
export function leafMat(W,X,band,still){const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,alphaToCoverage:true,...KEEPA});m.name='foliage';if(still)m.defines={NOMS:1};const U={tLA:{value:X.A},tLN:{value:X.N},uTime:W.mats.uni.uTime,uWet:W.mats.uni.uWet,uGust:W.gust||(W.gust={value:1}),uBand:{value:new THREE.Vector4(...band)}};m.userData.U=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 leaf;attribute vec2 tuv;varying vec3 vLeaf;varying vec2 vTuv;flat varying float vLay;flat varying float vFade;uniform float uTime,uGust;uniform vec4 uBand;')
     .replace('#include <begin_vertex>',`#include <begin_vertex>
vLeaf=leaf.yzw/255.;vLay=leaf.x;vTuv=tuv*16.;vFade=1.;
#ifdef USE_INSTANCING
${SWAY}
{float d=distance(cameraPosition,instanceMatrix[3].xyz);if(d<uBand.y)vFade=smoothstep(uBand.x,uBand.y,d);else if(d>uBand.z)vFade=-smoothstep(uBand.z,uBand.w,d);}
#endif`);
    light(s);s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vLeaf;varying vec2 vTuv;flat varying float vLay;flat varying float vFade;uniform float uWet;uniform sampler2DArray tLA,tLN;float lfS=0.;${IGN}
mat3 cardFrame(vec3 p,vec3 n,vec2 u){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(u),d=dFdy(u);vec3 q=cross(b,n),r=cross(n,a),T=q*c.x+r*d.x,B=q*c.y+r*d.y;float k=max(dot(T,T),dot(B,B));k=k==0.?0.:inversesqrt(k);return mat3(T*k,B*k,n);}`)
     .replace('#include <map_fragment>',`float tz=float(textureSize(tLA,0).x);vec2 q1=dFdx(vTuv)*tz,q2=dFdy(vTuv)*tz;float lod=max(0.,.5*log2(max(dot(q1,q1),dot(q2,q2))+1e-9));vec3 tq=vec3(vTuv,vLay);vec4 tc=texture(tLA,tq,-.85);vec3 tn=texture(tLN,tq).xyz;float isL=step(.02,vLeaf.z);lfS=vLeaf.y;
{float va=vLeaf.y-.5;vec3 c=tc.rgb;float l=dot(c,vec3(.3,.6,.1));c=mix(c,mix(c,l*vec3(1.35,1.12,.36),saturate(va*.9)),isL)*(1.+va*.5*isL);c=mix(c,l*vec3(.42,.62,.14),isL<.5&&vLeaf.y>.9?.75:0.);diffuseColor.rgb*=c*(1.-.25*uWet);diffuseColor.a=isL>.5&&vLay<15.5?tc.a:1.;}{float lfK=isL;float gl=dot(diffuseColor.rgb,vec3(.3,.6,.1)),gk=smoothstep(-.02,.03,diffuseColor.g-diffuseColor.r);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(gl)*vec3(1.06,1.,.82),diffuseColor.rgb,.80)*.80,gk*lfK);}`)
     .replace('#include <color_fragment>',`#if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)
diffuseColor.rgb*=mix(vec3(dot(vColor.rgb,vec3(.333))),vColor.rgb,isL);
#endif`)
     .replace('#include <normal_fragment_begin>',`vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;lfO=vLeaf.x;lfL=isL;
if(isL>.5){vec3 p=-vViewPosition,g=normalize(cross(dFdx(p),dFdy(p)));vec2 t=tn.xy*2.-1.;lfN=normalize(cardFrame(p,g,vTuv)*vec3(t,sqrt(max(.05,1.-dot(t,t)))));lfO*=.55+.45*tn.z;}
else{float s=float(gl_FrontFacing)*2.-1.;vec3 t=tn*2.-1.;t.xy*=1.3;lfN=normalize(cardFrame(-vViewPosition,normal,vTuv)*t);normal=lfN;}`)
     .replace('#include <normal_fragment_maps>','')};
  m.customProgramCacheKey=()=>'foliage2'+(still?'s':'');return m}
/** What the sun sees of the meshes. */
export function castMat(W,X){const m=new THREE.MeshDepthMaterial({side:THREE.DoubleSide}),U={tLA:{value:X.A},uTime:W.mats.uni.uTime,uGust:W.gust};m.userData.U=U;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 leaf;attribute vec2 tuv;varying vec4 vT;uniform float uTime,uGust;').replace('#include <begin_vertex>','#include <begin_vertex>\nvT=vec4(tuv*16.,leaf.x,leaf.w);\nif(leaf.w<1.)transformed-=normal*.05;// stems a little thinner, so that the coarser caster does not speckle the bark\n#ifdef USE_INSTANCING\n'+SWAY+'\n#endif');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vT;uniform sampler2DArray tLA;').replace('#include <map_fragment>','if(vT.w>1.&&vT.z<15.5){vec2 a=dFdx(vT.xy)*float(textureSize(tLA,0).x);float k=max(0.,.5*log2(dot(a,a)+1e-9));if(texture(tLA,vT.xyz).a*(1.+.2*k)<.42)discard;}')};m.customProgramCacheKey=()=>'foliagecast';return m}
// ------------------------------------------------------------------ impostors
/** Pictures of every species from 8 sides at eye level and 8 from above: colour + coverage, and normal + sky share. */
export function bakeImpostors(W,X,list,F){const R=W.renderer,n=list.length,o={depthBuffer:false,generateMipmaps:false,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,anisotropy:W.quality==='low'?1:4},A=new THREE.WebGLArrayRenderTarget(F*4,F*4,n,{...o,colorSpace:THREE.SRGBColorSpace}),N=new THREE.WebGLArrayRenderTarget(F*4,F*4,n,o),K=2,big=[0,1].map(i=>new THREE.WebGLRenderTarget(F*4*K,F*4*K,{depthBuffer:true,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,type:i?THREE.UnsignedByteType:THREE.HalfFloatType}));
  const bm=new THREE.ShaderMaterial({side:THREE.DoubleSide,blending:THREE.NoBlending,toneMapped:false,fog:false,uniforms:{tLA:{value:X.A},tLN:{value:X.N},uB:{value:new THREE.Vector4()},uM:{value:0}},vertexShader:`attribute vec4 leaf;attribute vec2 tuv;uniform vec4 uB;varying vec3 vL,vN;varying vec2 vT,vC;flat varying float vY;
void main(){float f=float(gl_InstanceID),a=mod(f,8.)*.785398163,e=f<7.5?.10:.785;vec3 D=vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e)),r=vec3(cos(a),0.,-sin(a)),u=cross(D,r),p=position-vec3(0.,uB.x,0.);vC=vec2(dot(p,r)/uB.y,dot(p,u)/uB.z);vL=leaf.yzw/255.;vY=leaf.x;vT=tuv*16.;vN=normal;vec2 c=vec2(mod(f,4.),floor(f/4.));gl_Position=vec4((c+.5+vC*.48)/2.-1.,-dot(p,D)/uB.w*.9,1.);}`,
    fragmentShader:`uniform sampler2DArray tLA,tLN;uniform float uM;varying vec3 vL,vN;varying vec2 vT,vC;flat varying float vY;void main(){if(max(abs(vC.x),abs(vC.y))>1.02)discard;vec4 c=texture(tLA,vec3(vT,vY));float isL=step(.02,vL.z);if(isL>.5&&vY<15.5&&c.a<.40)discard;vec4 t=texture(tLN,vec3(vT,vY));float va=vL.y-.5,l=dot(c.rgb,vec3(.3,.6,.1));
vec3 k=mix(c.rgb,mix(c.rgb,l*vec3(1.35,1.12,.36),clamp(va*.9,0.,1.)),isL)*(1.+va*.5*isL);k=mix(k,l*vec3(.42,.62,.14),isL<.5&&vL.y>.9?.75:0.);gl_FragColor=uM<.5?vec4(k,1.):vec4(normalize(vN)*.5+.5,vL.x*mix(1.,.55+.45*t.z,isL)*.999+.001);}`});
  // half size with clean edges; colours are spread into the empty border so that no dark rim appears
  const dn=passMat(`uniform sampler2D t,m;uniform vec2 q;void main(){ivec2 p=ivec2(v*q.x)*${K};vec4 s=vec4(0.);float w=0.;for(int i=0;i<${K};i++)for(int j=0;j<${K};j++){ivec2 z=p+ivec2(i,j);float a=texelFetch(m,z,0).a;s+=texelFetch(t,z,0)*a;w+=a;}float c=w/${K*K}.;if(w<.5){float T=q.x/4.*${K}.;vec2 lo=floor(vec2(p)/T)*T,hi=lo+T-1.;for(int k=1;k<7;k++){for(int i=0;i<8;i++){float a=float(i)*.7854;ivec2 z=ivec2(clamp(vec2(p)+vec2(cos(a),sin(a))*float(k*k),lo,hi));float b=texelFetch(m,z,0).a;s+=texelFetch(t,z,0)*b;w+=b;}if(w>0.)break;}}
s=w>0.?s/w:vec4(.08,.12,.03,.5);gl_FragColor=q.y<.5?vec4(s.rgb,c):s;}`,{t:{value:null},m:{value:big[0].texture},q:{value:new THREE.Vector2(F*4,0)}});
  const S=new THREE.Scene(),cam=new THREE.Camera(),box=[];
  list.forEach((g,L)=>{const p=g.attributes.position.array;let r=0,y0=1e9,y1=-1e9;for(let i=0;i<p.length;i+=3){r=max(r,hypot(p[i],p[i+2]));y0=min(y0,p[i+1]);y1=max(y1,p[i+1])}y0=max(y0,-.3);const cy=(y0+y1)/2,hh=(y1-y0)/2,hx=r*1.02,hy=max(hh,hh*.707+r*.707)*1.02;box.push([cy,hx,hy]);bm.uniforms.uB.value.set(cy,hx,hy,hypot(hh,r)*1.1);
    const me=new THREE.InstancedMesh(g,bm,16);me.frustumCulled=false;S.add(me);for(const k of[0,1]){bm.uniforms.uM.value=k;quiet(R,()=>{R.setRenderTarget(big[k]);R.render(S,cam)});const T=k?N:A;T.texture.generateMipmaps=L===n-1;dn.uniforms.t.value=big[k].texture;dn.uniforms.q.value.y=k;blit(R,dn,T,L)}S.remove(me);me.dispose()});
  for(const b of big)b.dispose();bm.dispose();dn.dispose();return{A:A.texture,N:N.texture,box}}
// a card that always faces the viewer (or the sun, for its shadow); iA = place and turn, iB = tint and layer, iC = scales and half sizes
const IMPV=`attribute vec4 iA,iB,iC;attribute vec2 iD;varying vec3 vI;flat varying vec4 vIf;flat varying vec2 vIw,vIr;uniform float uTime,uGust;
vec3 impPos(vec3 D,vec2 q){float cs=cos(iA.w),sn=sin(iA.w);vec2 d=vec2(D.x*cs-D.z*sn,D.x*sn+D.z*cs);float az=atan(d.x,d.y)/.785398163,el=asin(clamp(D.y,-1.,1.));az=mod(az+16.,8.);float i=floor(az),w=smoothstep(.36,.64,az-i),v=smoothstep(.30,.56,el);vIf=vec4(i,mod(i+1.,8.),w,v);vIr=vec2(cs,sn);vI=vec3(q,iB.w);
 vec3 r=normalize(vec3(D.z,0.,-D.x)+vec3(1e-5,0.,0.)),u=cross(D,r);vec3 p=vec3(iA.x,iA.y+iD.x*iC.x*iC.y,iA.z)+r*q.x*iC.z*iC.x+u*q.y*iC.w*iC.x*mix(iC.y,1.,.5*v);float ph=iA.x*.061+iA.z*.083;p.xz+=vec2(1.,.6)*max(0.,q.y+.6)*.04*uGust*(sin(uTime*1.05+ph)+.45*sin(uTime*2.6+ph*2.7));return p;}`;
const IMPF=`varying vec3 vI;flat varying vec4 vIf;flat varying vec2 vIw,vIr;uniform sampler2DArray tIA,tIN;${IGN}
vec3 impUv(float f){return vec3((vec2(mod(f,4.),floor(f/4.))+.5+vI.xy*.48)/4.,vI.z);}
void impGet(out vec4 c,out vec4 n){c=n=vec4(0.);vec2 gx=dFdx(vI.xy)*.12,gy=dFdy(vI.xy)*.12;for(int i=0;i<4;i++){float w=(i%2==0?1.-vIf.z:vIf.z)*(i<2?1.-vIf.w:vIf.w);if(w<.004)continue;vec3 u=impUv((i%2==0?vIf.x:vIf.y)+(i<2?0.:8.));vec4 a=textureGrad(tIA,u,gx,gy),b=textureGrad(tIN,u,gx,gy);c+=vec4(a.rgb*a.a,a.a)*w;n+=b*a.a*w;}float k=max(c.a,1e-4);c.rgb/=k;n/=k;}`;
export function impMat(W,I,band,far,still){const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,alphaToCoverage:true,...KEEPA});m.name='foliage:far';if(still)m.defines={NOMS:1};const U={tIA:{value:I.A},tIN:{value:I.N},uTime:W.mats.uni.uTime,uWet:W.mats.uni.uWet,uGust:W.gust,uBand:{value:new THREE.Vector4(...band)},uBandS:{value:new THREE.Vector4(...far)}};m.userData.U=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+IMPV+'flat varying float vFade;varying vec3 vTint;uniform vec4 uBand,uBandS;')
     .replace('#include <beginnormal_vertex>','vec3 iTo=normalize(cameraPosition-vec3(iA.x,iA.y+iD.x*iC.x*iC.y,iA.z));vec3 objectNormal=vec3(0.,1.,0.);')
     .replace('#include <begin_vertex>',`vec3 transformed=impPos(iTo,position.xy);vTint=iB.rgb;vIw=vec2(0.);vec4 bd=iD.y>.5?uBandS:uBand;{float d=distance(cameraPosition,iA.xyz);vFade=smoothstep(bd.x,bd.y,d);if(d>bd.z)vFade=min(vFade,1.-smoothstep(bd.z,bd.w,d));}`);
    light(s,true);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+IMPF+'flat varying float vFade;varying vec3 vTint;uniform float uWet;float lfS=0.;')
     .replace('#include <map_fragment>',`vec4 tc,tn;impGet(tc,tn);vec2 q1=dFdx(vI.xy)*vec2(textureSize(tIA,0).xy)*.12,q2=dFdy(vI.xy)*vec2(textureSize(tIA,0).xy)*.12;float lod=max(0.,.5*log2(max(dot(q1,q1),dot(q2,q2))+1e-9));diffuseColor.rgb*=tc.rgb*vTint*(1.-.25*uWet);diffuseColor.a=tc.a;{float lfK=1.;float gl=dot(diffuseColor.rgb,vec3(.3,.6,.1)),gk=smoothstep(-.02,.03,diffuseColor.g-diffuseColor.r);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(gl)*vec3(1.06,1.,.82),diffuseColor.rgb,.80)*.80,gk*lfK);}`)
     .replace('#include <normal_fragment_begin>',`vec3 on=tn.xyz*2.-1.;on=vec3(on.x*vIr.x+on.z*vIr.y,on.y,-on.x*vIr.y+on.z*vIr.x);vec3 normal=normalize((viewMatrix*vec4(on,0.)).xyz);vec3 nonPerturbedNormal=normal;lfN=normal;lfO=tn.a;lfL=1.;lfG=0.;`)
     .replace('#include <normal_fragment_maps>','')
     // the card casts no shadow on itself: parts turned from the sun or deep in the crown get less of it
     .replace('RE_Leaf(const in IncidentLight dl,','RE_Leaf(const in IncidentLight dl0,').replace(' float f=dot(lfN,dl.direction)',' IncidentLight dl=dl0;dl.color*=.86*smoothstep(-.6,.5,dot(gn,dl.direction))*smoothstep(.06,.66,lfO);\n float f=dot(lfN,dl.direction)')};
  m.customProgramCacheKey=()=>'foliagefar2'+(still?'s':'');return m}
export function impCast(W,I){const m=new THREE.MeshDepthMaterial({side:THREE.DoubleSide}),U={tIA:{value:I.A},tIN:{value:I.N},uTime:W.mats.uni.uTime,uGust:W.gust};m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+IMPV).replace('#include <begin_vertex>','vec3 iTo=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));vec3 transformed=impPos(iTo,position.xy);vIw=vec2(0.);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+IMPF).replace('#include <map_fragment>','if(texture(tIA,impUv((vIf.z>.5?vIf.y:vIf.x)+(vIf.w>.5?8.:0.))).a<.4)discard;')};m.customProgramCacheKey=()=>'foliagefarcast';return m}
/** Quad for instanced impostors with room for n plants. */
export function impGeo(n){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);for(const[k,s]of[['iA',4],['iB',4],['iC',4],['iD',2]]){const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}g.instanceCount=0;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);return g}
