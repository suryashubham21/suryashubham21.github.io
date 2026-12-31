// Trees, shrubs, hedges, reeds and grass. Around ten thousand plants, sorted into cells; a small manager picks the level of
// detail and copies only what stands in view into the instance buffers.
import * as THREE from 'three';
import {landData,RESERVOIR,FORECOURT,GARDEN,MAINROADS,AVENUE,walk} from './land_data.js';
import {offset} from './land_roads.js';
import {SPECIES,leafTextures,leafMat,castMat,impMat,impCast,impGeo,bakeImpostors,blades,bladePatch,pebbles,litterCard} from './land_trees.js';
import {rng,hash2,inPoly,area} from '../core/util.js';
const CELL=48,NAMES=Object.keys(SPECIES),SMALL=new Set(['shrub','boug','caes','hedge','reed','areca','ball']);
/** Everything that grows: rows of [species index,x,y,z,scale,height scale,rotation,r,g,b]. */
function plant(W,L){const C=W.data.campus,R=rng(2024),T=[],H=(x,z)=>W.terrain.height(x,z),near=new Map(),n2=(x,z)=>L.noise(x*.018+40,z*.018+11);
  const key=(x,z)=>Math.floor(x/8)*4096+Math.floor(z/8),taken=(x,z,d)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=near.get(key(x+i*8,z+j*8));if(a)for(const q of a)if(Math.hypot(q[0]-x,q[1]-z)<Math.max(d,0)+q[2])return true}return false};
  // keep big trees out of the view from every arrival spot, and out of circles other modules ask for (W.noTrees)
  const VIEW=W.places.filter(p=>p.face!==undefined).map(p=>[p.pos[0],p.pos[1],Math.sin(p.face),Math.cos(p.face),Math.min(p.r||30,38)]),/* few trees near these */FEW=[[751.9,658.6,88],[495.9,762.0,88],[661.7,806.3,88]],KEEP=[...(W.noTrees||[]),[716.7,670.0,27],[744.7,670.5,22],[731.5,687.7,27],[732.0,667.7,20],[530.5,749.3,27],[502.5,750.7,22],[514.0,732.3,27],[514.1,752.3,20],[695.9,792.9,27],[667.9,794.0,22],[680.8,776.8,27],[681.0,796.8,20],[672,777,24],[685,761,14],[17,-47,9],[8,-38,14]];
  const blocks=(x,z)=>{for(const v of VIEW){const dx=x-v[0],dz=z-v[1],a=dx*v[2]+dz*v[3];if(a>-3&&a<v[4]&&Math.abs(dx*v[3]-dz*v[2])<3+a*.3)return true}for(const k of KEEP)if(Math.hypot(x-k[0],z-k[1])<k[2])return true;return false};
  const EYE=W.places.filter(p=>p.face!==undefined).map(p=>[p.pos[0]-Math.sin(p.face)*4.6,p.pos[1]-Math.cos(p.face)*4.6]).concat([[-314.8,406.7],[-318.5,401],[-321,397.5]]),inEye=(x,z)=>EYE.some(e=>Math.hypot(x-e[0],z-e[1])<8); // no crown in the camera at an arrival spot
  const paved=(x,z)=>{W.physics.ground(x,z,H(x,z)+.02);return!!W.physics.lastFloor}; // paving, courts and floors of the buildings
  const put=(name,x,z,o={})=>{const big=!SMALL.has(name);if(!o.keep&&W.bare?.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]+(big?1.5:0)))return false;if(!o.force&&!L.clear(x,z,o.mask??15)||!big&&!o.exact&&paved(x,z))return false;if(!o.exact&&big&&FEW.some(k=>Math.hypot(x-k[0],z-k[1])<k[2])&&R()<.68)return false; // open ground round Hostels 8 and 10
    if(!o.force&&W.wallNear?.(x,z,big?1.5:.7))return false;if(!o.exact&&(big?blocks(x,z):KEEP.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]*.6)))return false;if(big&&!o.force&&taken(x,z,o.gap??2.2))return false;if(big){const k=key(x,z);let a=near.get(k);if(!a)near.set(k,a=[]);a.push([x,z,o.gap??2.2])}
    const s=(o.s||1)*(o.exact?1:.82+.36*R()),v=.86+.26*R(),w=(R()-.5)*.14,c=o.col||[1,1,1],alt=SPECIES[name].alt,one=[NAMES.indexOf(alt&&hash2(x*.37,z*.41)<.45?alt:name),x,(o.y??H(x,z))-(big?.06:.03),z,s,o.sy||(o.exact?1:.92+.2*R()),o.rot??R()*6.283,c[0]*v*(1+w),c[1]*v,c[2]*v*(1-w)];if(big&&!o.exact&&inEye(x,z))return true;T.push(one);
    const tr=SPECIES[name].tr*s;if(tr>.05&&L.inside(x,z))W.physics.wall(x,z,tr*.8,tr*.8,0,H(x,z)-1,H(x,z)+3,'tree');return true};
  const YEL=[1.45,1.22,.75],DRY=[1.35,1.05,.8],pick=(l)=>{let t=0;for(const q of l)t+=q[1];let r=R()*t;for(const q of l){r-=q[1];if(r<=0)return q[0]}return l[0][0]};
  for(const[n,x,z,s,sy,,col,rot,y]of W.plantings||[])if(SPECIES[n])put(n,x,z,{force:true,exact:true,keep:true,s,sy,col,rot,y});else console.warn('no such plant',n);
  // ---- Main Building front: royal palms north of the tower, mast trees beside it, thinner ones along the south wing
  const F=(n,x,z,s,sy=1)=>put(n,x,z,{force:true,exact:true,s,sy});
  F('palm',62,-157,.62,.7);F('palm',66,-163.5,.55,.66);F('palm',24.2,-60.5,1,1.02);F('palm',23.8,-68.5,.95,1.05);F('palm',24.4,-77,1.02,.97);F('palm',24,-86,.97,1);
  F('ashoka',23.2,-53.6,1,.92);F('ashoka',22.6,-25.6,1.12,1.02);for(const[z,s]of[[-14.5,.95],[-11.4,.88],[-6,1.02],[-1.4,1]])F('ashokaslim',27.6,z,s,1);F('ashoka',24.2,-95,.95,.95);F('ashoka',24,-103,1,1);F('neem',26,-110,.8);
  for(let z=-107;z<-52;z+=2.3)if(R()<.8)put(R()<.72?'caes':'shrub',27.8+R()*1.2,z,{force:true,s:.9});for(let z=-25;z<5;z+=2.2)if(R()<.85)put(R()<.7?'caes':'shrub',28.6+R()*.9,z,{force:true,s:.85});
  const hedge=(a,b,s=1)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/s)),r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);for(let i=0;i<n;i++){const t=(i+.5)/n;put('hedge',a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,{force:true,exact:true,s:s*1.02,rot:r})}};
  hedge([21.7,-111],[21.7,-52]);hedge([25.7,-27],[25.7,6]);hedge([20.6,-49.5],[20.6,-41]);hedge([20.6,-37.9],[20.6,-32.1]);
  // mast trees around the red-paved courts, trees in the green ones
  for(let x=133;x<=196;x+=7){if(R()<.8)F('ashoka',x,-47.6,.85,.95);if(R()<.55)F('ashokaslim',x+2,-72.8,.9)}for(let x=134;x<=196;x+=7.5)if(R()<.7)F(R()<.5?'ashokaslim':'caes',x,-5.2,.95);for(let x=136;x<=196;x+=9)F('ashokaslim',x,-30.2,.8);F('neem',192,-60,.75);F('ficus',135,-58,.5);
  F('neem',88,-19,.95);F('scrub',82,-28,1);F('neem',54.5,-19,.85);F('caes',60,-9,1);
  for(const[x,z,n]of[[137,-101,'neem'],[149,-96,'gulmohar'],[163,-104,'neem'],[176,-97,'neem'],[189,-103,'gulmohar'],[156,-109,'scrub'],[183,-109,'scrub'],[58,-56,'neem'],[58,-74,'gulmohar'],[100,-54,'neem'],[92,-66,'scrub'],[63,-111,'neem'],[106,-90,'ashoka'],[50,-92,'ashoka'],[50,-101,'ashoka']])put(n,x,z,{force:true,exact:true,s:.72+R()*.16});
  // ---- trees mapped by hand in OpenStreetMap
  for(const n of C.nodes)if(n.t.natural==='tree'){const[x,z]=n.p,row=z<-136&&z>-141;const kind=row?'ashoka':pick([['neem',5],['gulmohar',2],['ashoka',2]]),slim=row||Math.hypot(x-55.6,z-43.1)<1;put(slim?'ashoka':kind,x,z,{force:true,exact:true,s:.8+R()*.25,gap:2.5})}
  // ---- courtyards of the other buildings
  for(const b of C.buildings){if(b.k==='r7256249')continue;for(const h of b.holes||[]){const A=Math.abs(area(h));if(A<110)continue;let n=Math.min(9,Math.round(A/110)),t=0;while(n>0&&t++<90){const q=h[R()*h.length|0],p=h[R()*h.length|0],k=.25+.5*R(),x=q[0]+(p[0]-q[0])*k,z=q[1]+(p[1]-q[1])*k;if(!inPoly(x,z,h))continue;let m=1e9;for(let i=0;i<h.length;i++){const a=h[i],c=h[(i+1)%h.length],dx=c[0]-a[0],dz=c[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u))}if(m<3||taken(x,z,3))continue;const small=m<4.5;put(small?'scrub':pick([['neem',4],['gulmohar',1],['scrub',3]]),x,z,{force:true,exact:true,s:small?.75:.75+R()*.2,gap:3});n--}}}
  // ---- the avenue: trees in rows, a planted median
  const row=(p,d,step,names,o={})=>{const q=offset(p,d);walk(q,step,(x,z,ux,uz)=>{const j=(R()-.5)*step*.35,k=(R()-.5)*(o.wob??1.4);if(R()>(o.p??.9))return;const X=x+ux*j-uz*k,Z=z+uz*j+ux*k;if(z<-505)return;put(pick(names),X,Z,{mask:o.mask??15,s:o.s,gap:o.gap,col:R()<(o.yel??0)?YEL:undefined})},step*R())};
  const byId=id=>C.roads.find(r=>r.id===id),AV=[['neemtall',4],['neem',3],['gulmohar',2.2],['ashoka',1.2],['ficus',.35]];
  row(byId(305892930).p,-7.6,8,AV,{yel:.12});row(byId(374426232).p,-7.4,8,AV,{yel:.12});row(byId(374426109).p,-7.6,8.5,AV,{yel:.12});row(byId(359826186).p,8.2,9,AV,{yel:.14});row(byId(359826186).p,-8.2,9,AV,{yel:.14});
  {const m=C.areas.find(a=>a.id===374426110);if(m){let i=0;const P=m.p,mid=[[-141,-514],[-124,-490],[-98,-464],[-74,-440],[-56,-414],[-42,-388],[-32,-364],[-28,-344],[-28,-326],[-34,-306]];walk(mid,2.6,(x,z)=>{i++;const n=i%6===0?'areca':i%6===3?'gulmohar':i%3===1?'boug':i%2?'caes':'shrub';if(L.dist(0,x,z)>-.9)return;put(n,x+(R()-.5)*.8,z+(R()-.5)*.8,{mask:n==='gulmohar'?0:0,s:n==='gulmohar'?.72:.95,gap:3});if(n!=='gulmohar'&&R()<.5)put('shrub',x+(R()-.5)*5,z+(R()-.5)*5,{mask:3})})}}
  // tall dense column trees along both garden roads and the shoulders of the garden
  for(const[id,d,p]of[[333495245,6.4,.95],[333495245,-6.2,.95],[333495244,-6.6,.9],[333495244,6.4,.85]])row(byId(id).p,d,6.4,[['neemtall',4],['ashoka',2.4],['neem',2],['gulmohar',1.4]],{p,yel:.2,wob:1,mask:11,gap:1.9});
  row(GARDEN.concat([GARDEN[0]]),-4.5,6.5,[['neemtall',3],['neem',4],['gulmohar',2]],{yel:.3,mask:15,gap:2,wob:2.4});
  for(const[x,z,n,s]of[[.5,-89,'neem',1],[-3.5,-77.5,'gulmohar',.95],[-2.5,-63,'neem',1.05],[-2,-25,'neem',1.05],[.5,-11.5,'neem',.95],[-7,-84.5,'neemtall',.9]])put(n,x,z,{force:true,exact:true,s});
  // every other road: a loose line of trees on both sides
  for(const r of C.roads){if(r.cls==='footway'||AVENUE.includes(r.id)||[359826186,333495244,333495245].includes(r.id))continue;const main=MAINROADS.has(r.id);for(const s of[1,-1])row(r.p,s*(r.w/2+3.4),main?11:12,[['neem',5],['neemtall',2],['gulmohar',2],['scrub',2],['ashoka',.7],['euc',.7],['ficus',.25],['teak',1]],{p:main?.62:.45,yel:.1,gap:3})}
  // ---- woods: jittered grid, thinned by the density map
  const S=7.6,wood=[['teak',34],['neem',24],['neemtall',10],['scrub',19],['gulmohar',5],['ficus',1.6],['euc',3],['bamboo',1.6]],dry=[['scrub',40],['neem',22],['teak',14],['gulmohar',8],['neemtall',5],['euc',4]];
  for(let z=L.Z0+S/2;z<L.Z0+L.NZ;z+=S)for(let x=L.X0+S/2;x<L.X0+L.NX;x+=S){const X=x+(R()-.5)*S*.95,Z=z+(R()-.5)*S*.95,d=L.density(X,Z),q=n2(X,Z);if(R()>d*(.55+.9*q))continue;const g=q>.62&&R()<.35?'euc':pick(d>.6?wood:dry);put(g,X,Z,{gap:g==='ficus'?4:1.9,s:d>.6?1.22+.1*q:1,col:R()<.13?YEL:R()<.16?DRY:undefined})}
  // undergrowth
  for(let k=0;k<15000;k++){const x=L.X0+R()*L.NX,z=L.Z0+R()*L.NZ;if(!L.inside(x,z))continue;const d=L.density(x,z);if(R()>.12+d*.85)continue;put(R()<.94?'shrub':'boug',x,z,{mask:15,s:.8+R()*.9,col:R()<.3?DRY:undefined})}
  // hedges behind the department rails, loose bushes along the roadside rails
  for(const[mx,mz,a,b,kind]of W.hedges||[]){const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=W.roads.nearest(mx,mz,{drive:true}),nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l,s=q&&(q.x-mx)*nx+(q.z-mz)*nz>0?-1:1,ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
    if(kind===1){const n=Math.max(1,Math.round(l));for(let i=0;i<n;i++){const t=(i+.5)/n;put('hedge',a[0]+(b[0]-a[0])*t+nx*s*.5,a[1]+(b[1]-a[1])*t+nz*s*.5,{force:true,exact:true,rot:ry,s:1,sy:1.12})}}
    else{const n=R()<.8?2:1;for(let i=0;i<n;i++){const t=(i+.2+R()*.6)/n,d=.35+R()*.8,w=R();put(w<.72?'shrub':w<.86?'caes':'boug',a[0]+(b[0]-a[0])*t+nx*s*d,a[1]+(b[1]-a[1])*t+nz*s*d,{force:true,s:.95+R()*.55,col:R()<.22?DRY:undefined})}}}
  // flowering bushes and hedges near houses and hostels
  for(const b of C.buildings){if(b.area<70||b.k==='r7256249')continue;const p=b.p,n=p.length;for(let i=0;i<n;i++){const a=p[i],c=p[(i+1)%n],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<6)continue;const nx=(c[1]-a[1])/l,nz=-(c[0]-a[0])/l;for(let s=2;s<l-2;s+=3.2){if(R()>.3)continue;const x=a[0]+(c[0]-a[0])*s/l+nx*3.6,z=a[1]+(c[1]-a[1])*s/l+nz*3.6;if(!L.clear(x,z,13))continue;put(pick([['shrub',5],['boug',2],['caes',1.6],['areca',1.4]]),x,z,{force:true,s:.85})}}}
  // reeds on the shore of the lake
  for(const l of C.lakes)walk(l.p.concat([l.p[0]]),2.1,(x,z,ux,uz)=>{for(let i=0;i<3;i++){const k=(R()-.5)*11,X=x-uz*k,Z=z+ux*k,h=H(X,Z)-l.y;if(h>-.75&&h<.4&&L.noise(X*.05,Z*.05)>.42)put('reed',X,Z,{force:true,s:.85+R()*.5})}});
  for(const s of C.streams)walk(s.p,3,(x,z,ux,uz)=>{if(!W.terrain.inside(x,z)||R()>.55)return;const k=(R()<.5?-1:1)*(2.4+R()*2);put(R()<.6?'reed':'shrub',x-uz*k,z+ux*k,{force:true,s:.7})});
  // ---- outside: loose trees over the city and on the slopes towards the lakes (far level only)
  const O=W.terrain.outer,bx=new Set(),bk=(x,z)=>Math.round(x/14)*8192+Math.round(z/14);if(W.data.city){for(const[x,z]of W.data.city.boxes)bx.add(bk(x,z));for(const[,p]of W.data.city.roads)walk(p,9,(x,z)=>bx.add(bk(x,z)))}const wet=(x,z)=>W.data.city?.water.some(w=>w.y&&inPoly(x,z,w.p));
  let far=0;for(let k=0;k<30000&&far<3600;k++){const a=R()*6.283,d=650+Math.sqrt(R())*1500,x=230+Math.cos(a)*d,z=270+Math.sin(a)*d*.92;if(W.terrain.inside(x,z)||x<O.x0+60||z<O.z0+60||bx.has(bk(x,z)))continue;const q=L.noise(x*.009+5,z*.009+5);if(R()>.18+q*.75||wet(x,z))continue;put(pick([['neem',6],['scrub',3],['gulmohar',2],['neemtall',2],['ashoka',.6]]),x,z,{force:true,s:1.05,gap:1});far++}
  return T}
/** Distances in metres: near mesh, picture card from here, the same for small plants, end of small plants, tree shadows from real meshes, from cards. */
const DIST={low:[13,42,9,24,90,24,0],med:[24,74,17,42,170,34,150],high:[34,102,24,58,240,46,235],ultra:[52,140,34,84,320,60,260]};
export default async function build(W){const L=landData(W),T=plant(W,L),n=T.length,X=W.leafTex=await leafTextures(W);W.gust=W.gust||{value:1};
  let D=DIST[W.quality]||DIST.high;const band=(a,k)=>[a*(1-k),a*(1+k)];
  const bands=()=>{const[a,b,c,d,e]=D;return{b0:[-2,-1,...band(a,.09)],b1:[...band(a,.09),...band(b,.05)],s0:[-2,-1,...band(c,.12)],s1:[...band(c,.12),...band(d,.12)],i:[...band(b,.05),1e6,1e6+1],is:[...band(d,.12),e*.8,e]}};
  const B=bands(),mats={b0:leafMat(W,X,B.b0),b1:leafMat(W,X,B.b1),s0:leafMat(W,X,B.s0),s1:leafMat(W,X,B.s1)},castM=castMat(W,X),none=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
  // ---- cells: per species a run of matrices in cell order
  T.sort((a,b)=>a[0]-b[0]||Math.floor(a[1]/CELL)-Math.floor(b[1]/CELL)||Math.floor(a[3]/CELL)-Math.floor(b[3]/CELL));
  const GE=NAMES.map(nm=>[0,1].map(l=>SPECIES[nm].f(l))),I=bakeImpostors(W,X,GE.map(g=>g[0]),W.quality==='low'?96:W.quality==='med'?128:W.quality==='ultra'?192:160);
  const cells=new Map(),M=new Float32Array(n*16),K=new Float32Array(n*3),IA=new Float32Array(n*4),IB=new Float32Array(n*4),IC=new Float32Array(n*4),ID=new Float32Array(n*2),m=new THREE.Matrix4(),q=new THREE.Quaternion(),U=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),s=new THREE.Vector3(),cnt=NAMES.map(()=>0);
  T.forEach((t,i)=>{const b0=I.box[t[0]],sm=SMALL.has(NAMES[t[0]])?1:0;m.compose(v.set(t[1],t[2],t[3]),q.setFromAxisAngle(U,t[6]),s.set(t[4],t[4]*t[5],t[4])).toArray(M,i*16);K.set([t[7],t[8],t[9]],i*3);IA.set([t[1],t[2],t[3],t[6]],i*4);IB.set([t[7],t[8],t[9],t[0]],i*4);IC.set([t[4],t[5],b0[1],b0[2]],i*4);ID.set([b0[0],sm],i*2);cnt[t[0]]++;
    const a=Math.floor(t[1]/CELL),b=Math.floor(t[3]/CELL),k=a+','+b;let c=cells.get(k);if(!c)cells.set(k,c={s:new THREE.Sphere(new THREE.Vector3((a+.5)*CELL,0,(b+.5)*CELL),0),lo:1e9,hi:-1e9,r:[]});c.lo=Math.min(c.lo,t[2]);c.hi=Math.max(c.hi,t[2]+16);const l=c.r[c.r.length-1];if(l&&l[0]===t[0])l[2]=i+1;else c.r.push([t[0],i,i+1])});
  const list=[...cells.values()];for(const c of list){c.s.center.y=(c.lo+c.hi)/2;c.s.radius=Math.hypot(CELL*.72+4,(c.hi-c.lo)/2)}
  const G=new THREE.Group();G.name='flora';const tris=[];
  // a caster is drawn only while the shadow pictures are made: outside of them it has no instances and costs no draw call
  const caster=(x,set)=>{x.castShadow=true;x.userData.n=0;x.onBeforeShadow=()=>set(x,x.userData.n);x.onAfterShadow=()=>set(x,0)};
  const im=(g,mt,cap,cast)=>{const x=new THREE.InstancedMesh(g,mt,Math.max(1,cap));x.frustumCulled=false;x.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(cast){x.customDepthMaterial=castM;caster(x,(o,k)=>{o.count=k});if(cast===2)x.onBeforeShadow=(r,o,c,sc)=>{o.count=sc.right>120?0:o.userData.n}}else{x.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,cap)*3),3);x.instanceColor.setUsage(THREE.DynamicDrawUsage);x.receiveShadow=true}x.count=0;x.matrixAutoUpdate=false;x.raycast=()=>{};G.add(x);return x};
  const SP=NAMES.map((nm,i)=>{const g=GE[i],sm=SMALL.has(nm);tris.push(nm+' '+g.map(q=>q.index.count/3).join('/')+' x'+cnt[i]);if(!cnt[i])return{l:[],small:sm};const cap=Math.min(cnt[i],sm?900:420),l=[im(g[0],mats[sm?'s0':'b0'],cap),im(g[1],mats[sm?'s1':'b1'],Math.min(cnt[i],sm?2600:1500))];l[0].name=nm;l[1].name=nm+'1';const c=im(g[1],none,Math.min(cnt[i],sm?500:700),sm?2:1);c.name=nm+'c';return{l,c,small:sm}});
  const impM=impMat(W,I,B.i,B.is),far=(mt,cast)=>{const x=new THREE.Mesh(impGeo(n),mt);x.frustumCulled=false;x.matrixAutoUpdate=false;x.raycast=()=>{};x.name='far'+(cast?'c':'');if(cast){x.customDepthMaterial=impCast(W,I);caster(x,(o,k)=>{o.geometry.instanceCount=k})}G.add(x);return x},FA=far(impM),FC=far(none,true);let nA=0,nC=0;
  W.scene.add(G);
  const fr=new THREE.Frustum(),pm=new THREE.Matrix4(),last=new Float32Array(16).fill(9),c0=new THREE.Vector3();let force=true;
  const copy=(x,a,b)=>{const c=x.userData.k,k=Math.min(b-a,x.instanceMatrix.count-c);if(k<=0)return;x.instanceMatrix.array.set(M.subarray(a*16,(a+k)*16),c*16);if(x.instanceColor)x.instanceColor.array.set(K.subarray(a*3,(a+k)*3),c*3);x.userData.k=c+k};
  const put=(g,c,a,b)=>{const A=g.attributes;A.iA.array.set(IA.subarray(a*4,b*4),c*4);A.iB.array.set(IB.subarray(a*4,b*4),c*4);A.iC.array.set(IC.subarray(a*4,b*4),c*4);A.iD.array.set(ID.subarray(a*2,b*2),c*2);return c+b-a};
  const upd=(a,k)=>{a.clearUpdateRanges();if(k>0){a.addUpdateRange(0,k*a.itemSize);a.needsUpdate=true}};
  function select(cam){const e=cam.matrixWorld.elements;let d=0;for(let i=0;i<16;i++)d=Math.max(d,Math.abs(e[i]-last[i])*(i>11?.02:1));if(d<.012&&!force)return;force=false;last.set(e);c0.set(e[12],e[13],e[14]);
    // slightly wider than the picture, so that small turns need no new selection
    pm.copy(cam.projectionMatrix);const pe=pm.elements;pe[0]*=.93;pe[5]*=.93;pm.multiply(cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);
    const up=Math.max(0,c0.y-W.terrain.height(c0.x,c0.z)),shF=D[6]&&up>70?Math.min(680,280+up*1.3):D[6];nA=nC=0;
    for(const x of SP){for(const l of x.l)l.userData.k=0;if(x.c)x.c.userData.k=0}
    for(const c of list){const C=c.s.center,Q=C.distanceTo(c0),r=c.s.radius,see=fr.intersectsSphere(c.s);if(!see&&Q-r>Math.max(shF,D[5]))continue;for(const[si,a,b]of c.r){const x=SP[si],sm=x.small,r0=sm?D[2]:D[0],r1=sm?D[3]:D[1],k0=sm?.14:.11,k1=sm?.14:.09,end=sm?D[4]:1e9;
        if(see&&Q-r<end){if(Q-r>r1*(1+k1))nA=put(FA.geometry,nA,a,b);else if(Q+r<r0*(1-k0))copy(x.l[0],a,b);else if(Q-r>r0*(1+k0)&&Q+r<r1*(1-k1))copy(x.l[1],a,b);else for(let i=a;i<b;i++){const q=Math.hypot(IA[i*4]-c0.x,IA[i*4+1]-c0.y,IA[i*4+2]-c0.z);if(q<r0*(1+k0))copy(x.l[0],i,i+1);if(q>r0*(1-k0)&&q<r1*(1+k1))copy(x.l[1],i,i+1);if(q>r1*(1-k1)&&q<end)nA=put(FA.geometry,nA,i,i+1)}}
        if(Q-r<(sm?D[5]*.6:D[5]))copy(x.c,a,b);else if(Q-r<(sm?Math.min(90,shF):shF))nC=put(FC.geometry,nC,a,b)}}
    for(const x of SP){for(const l of x.l){const k=l.count=l.userData.k;upd(l.instanceMatrix,k);upd(l.instanceColor,k);l.visible=k>0}if(x.c){const k=x.c.userData.n=x.c.userData.k;upd(x.c.instanceMatrix,k);x.c.visible=k>0}}
    FA.geometry.instanceCount=nA;FA.visible=nA>0;FC.userData.n=nC;FC.geometry.instanceCount=0;FC.visible=nC>0;for(const[g,k]of[[FA.geometry,nA],[FC.geometry,nC]])for(const a of['iA','iB','iC','iD'])upd(g.attributes[a],k)}
  // ---- what grows and lies on the ground round the walker: blades of wild and mown grass, dry tussocks, fallen leaves, small stones
  const near={low:null,med:[9,0,22,9,0],high:[15,8.5,30,16,13],ultra:[22,12,40,22,18]},C6=6,KIND=[['wild',()=>bladePatch(3,44,.44,.07,.38,.0036,1.15,2),2600],['mown',()=>bladePatch(5,76,.32,.020,.058,.0034,.8,1),1500],['tussock',()=>blades({seed:3,n:3,r:.16,S:.62,leaf:'grass'}),900],['litter',()=>litterCard(2),2000],['stone',()=>pebbles(4),900]],GX=[],lawnKit=()=>{for(const[nm,f,cap]of KIND){const m=leafMat(W,X,[-2,-1,1,2]),x=im(f(),m,cap);x.name='ground:'+nm;GX.push({x,m,cap})}};if(W.quality!=='low')lawnKit();
  const bare=(W.noTufts||[]).map(p=>{const x=p.reduce((a,q)=>a+q[0],0)/p.length,z=p.reduce((a,q)=>a+q[1],0)/p.length;return{p,x,z,r:Math.max(...p.map(q=>Math.hypot(q[0]-x,q[1]-z)))}}),lap=W.anchors.track?.pts||[],chunks=new Map(),crown=new Map();let tx=1e9,tz=1e9,ty=0;
  for(const t of T){if(SMALL.has(NAMES[t[0]]))continue;const k=Math.floor(t[1]/16)*4096+Math.floor(t[3]/16);let a=crown.get(k);if(!a)crown.set(k,a=[]);a.push([t[1],t[3],I.box[t[0]][1]*t[4]])}
  const under=(x,z)=>{let u=0;const i=Math.floor(x/16),j=Math.floor(z/16);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=crown.get((i+a)*4096+j+b);if(l)for(const q of l)u=Math.max(u,1-Math.hypot(q[0]-x,q[1]-z)/(q[2]*1.25))}return u};// 1 at the trunk, 0 outside the crown
  /** Everything in one 6 m square: per kind a list of matrices and colours. */
  function chunk(ci,cj){const key=ci*65536+cj;let c=chunks.get(key);if(c)return c;c=KIND.map(()=>({m:[],k:[]}));chunks.set(key,c);if(chunks.size>700)chunks.delete(chunks.keys().next().value);const X0=ci*C6,Z0=cj*C6,cx=X0+3,cz=Z0+3;
    if(X0>106&&X0<342&&Z0>152&&Z0<306)return c;// the department blocks stand on paving
    const hard=bare.filter(b=>Math.hypot(b.x-cx,b.z-cz)<b.r+5),run=lap.filter(p=>Math.hypot(p[0]-cx,p[1]-cz)<11),R=rng((ci+900)*1931+(cj+900)*7+5);
    const add=(t,x,z,sc,sy,r,g,b,lift=-.012)=>{const y=W.terrain.height(x,z);W.physics.ground(x,z,y+.02);if(W.physics.lastFloor)return;m.compose(v.set(x,y+lift,z),q.setFromAxisAngle(U,R()*6.283),s.set(sc,sc*sy,sc));c[t].m.push(...m.elements);c[t].k.push(r,g,b)};
    const site=(x,z)=>{if(!L.clear(x,z,10)||Math.hypot(x-RESERVOIR.x,z-RESERVOIR.z)<RESERVOIR.r+1.2||hard.some(b=>inPoly(x,z,b.p))||run.some(p=>Math.hypot(p[0]-x,p[1]-z)<5.4))return null;const pv=Math.max(L.dist(0,x,z),L.dist(1,x,z),L.dist(2,x,z),L.dist(3,x,z));return{pv,so:L.bil(L.soil,x,z),la:L.bil(L.lawn,x,z),wo:L.bil(L.wood,x,z),p:L.noise(x*.16,z*.16)*.65+L.noise(x*.6+3,z*.6)*.35,d:Math.max(0,Math.min(1,.55+(L.noise(x*.012,z*.012)-.5)*.95+(L.noise(x*.045+9,z*.045+3)-.5)*.45))}};
    for(let j=0;j<11;j++)for(let i=0;i<11;i++){const x=X0+(i+R())*C6/11,z=Z0+(j+R())*C6/11,e=site(x,z),u=R(),w=R();if(!e||e.pv>-.10)continue;const edge=Math.min(1,(-.1-e.pv)/1.1),lit=.84+.32*w;
      if(e.la>.5){if(e.pv<-.2&&u<.97)add(1,x,z,.95+.35*w,.8+.7*R(),.25*lit*(1+.5*e.d*w),.31*lit,.085*lit)}
      else{const g=e.p*1.35-.10-e.so*.62-(1-edge)*.22-(e.wo>.6?.05:0);if(u<g*1.25){const y=e.d*.55+w*.45,h=.55+.75*e.p;/* green to straw */add(0,x,z,.85+.5*w,h,(.25+.46*y)*lit,(.31+.27*y)*lit,(.085+.15*y)*lit)}
        if(edge>.5&&u>.90&&g>.34&&e.so<.5)add(2,x,z,.42+.62*w,.8+.4*R(),(.50+.14*e.d)*lit,(.56+.02*e.d)*lit,.62*lit,-.02)}
      const un=under(x,z),q3=un>0?Math.min(.85,(.22+1.1*un)*(.35+1.1*e.p))*(e.la>.5?.35:1):e.la>.5?0:.012;if(R()<q3){const n=un>.3&&e.la<.5?2:1;for(let k=0;k<n;k++)add(3,x+(R()-.5)*.6,z+(R()-.5)*.6,.55+.75*R(),1,.72*lit,.76*lit,.84*lit,.003)}else if(e.la<.4&&R()<.16+.35*e.so+.30*(1-edge))add(4,x,z,.5+1.1*w*w,.8+.4*R(),.62*lit,.55*lit,.48*lit,-.006)}
    for(const o of c){o.m=new Float32Array(o.m);o.k=new Float32Array(o.k)}return c}
  function grass(cam){const D2=near[W.quality];if(!GX.length||!D2){for(const o of GX)o.x.visible=false;return}const e=cam.matrixWorld.elements,x=e[12],z=e[14],y=e[13]-W.terrain.height(x,z);if(y>24){for(const o of GX)o.x.visible=false;tx=1e9;return}if(Math.hypot(x-tx,z-tz)<1.6&&Math.abs(y-ty)<3)return;tx=x;tz=z;ty=y;const RT=D2[2];for(const o of GX)o.n=0;
    const ci=Math.floor(x/C6),cj=Math.floor(z/C6),r=Math.ceil(RT/C6),L2=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.hypot((ci+i+.5)*C6-x,(cj+j+.5)*C6-z)-4.3;if(d<RT)L2.push([d,ci+i,cj+j])}L2.sort((a,b)=>a[0]-b[0]);
    for(const[d,i,j]of L2){const c=chunk(i,j);GX.forEach((o,t)=>{const k=c[t].k.length/3;if(!k||d>D2[t]+2)return;const n0=Math.min(k,o.cap-o.n);if(n0<=0)return;o.x.instanceMatrix.array.set(n0<k?c[t].m.subarray(0,n0*16):c[t].m,o.n*16);o.x.instanceColor.array.set(n0<k?c[t].k.subarray(0,n0*3):c[t].k,o.n*3);o.n+=n0})}
    GX.forEach((o,t)=>{o.x.count=o.n;o.x.visible=o.n>0;upd(o.x.instanceMatrix,o.n);upd(o.x.instanceColor,o.n);o.m.userData.U.uBand.value.set(-2,-1,D2[t]*.72,D2[t])})}
  const prev=W.scene.onBeforeRender;W.scene.onBeforeRender=function(r,sc,cam,t){prev?.call(this,r,sc,cam,t);if(cam===W.camera){cam.updateMatrixWorld();select(cam);grass(cam)}};
  // someone who started on 'low' and goes up gets the fine pictures and the grass then
  W.on('quality',()=>{tx=1e9;if(W.quality!=='low'&&!GX.length)lawnKit();if(W.quality!=='low'&&X.size<512&&!X.busy){X.busy=true;leafTextures(W).then(Y=>{Object.assign(X,Y);for(const m of[...Object.values(mats),castM,...GX.map(o=>o.m)]){const u=m.userData.U;u.tLA.value=X.A;if(u.tLN)u.tLN.value=X.N}})}});
  W.on('quality',()=>{D=DIST[W.quality]||DIST.high;const B=bands();for(const k in mats)mats[k].userData.U.uBand.value.set(...B[k]);impM.userData.U.uBand.value.set(...B.i);impM.userData.U.uBandS.value.set(...B.is);force=true});
  W.onUpdate(()=>{W.gust.value=.65+(W.weather.wind??0)+(W.weather.kind==='rain'?.9:0)+.35*Math.sin(W.elapsed*.13)},{every:.25});
  W.flora={count:n,IA,IC,ID,refresh(){force=true;tx=1e9},
    /** Real trees for something that is built while people walk about: list of [species, x, y, z, size, turn]. Returns a group that can be taken away again. */
    grow(list){const O=new THREE.Group(),by=new Map();O.name='flora:extra';const mt=leafMat(W,X,[-2,-1,1e6,1e6+1]);for(const t of list){const k=NAMES.indexOf(t[0]);if(k<0)continue;let a=by.get(k);if(!a)by.set(k,a=[]);a.push(t)}
      for(const[k,a]of by){const x=new THREE.InstancedMesh(GE[k][0],mt,a.length),c=new Float32Array(a.length*3).fill(1);a.forEach((t,i)=>x.setMatrixAt(i,m.compose(v.set(t[1],t[2],t[3]),q.setFromAxisAngle(U,t[5]||0),s.set(t[4],t[4],t[4]))));x.instanceColor=new THREE.InstancedBufferAttribute(c,3);x.customDepthMaterial=castM;x.castShadow=x.receiveShadow=true;x.frustumCulled=false;x.raycast=()=>{};O.add(x)}O.dispose=()=>{for(const x of O.children)x.dispose();mt.dispose()};return O},stat:()=>({far:nA,cast:nC,near:SP.map((x,i)=>x.l[0]?.count?NAMES[i]+':'+x.l[0].count+'/'+x.l[1].count:'').filter(Boolean).join(' ')}),
    /** A still copy of all plants round some water for its mirror picture, on layer 3. dist(x,z) = metres from the water. */
    mirror(dist){const O=new THREE.Group(),by=new Map(),fa=[];O.name='flora:mirror';const mm=leafMat(W,X,[-2,-1,1e6,1e6+1],true);for(let i=0;i<n;i++){const k=T[i][0],d=dist(IA[i*4],IA[i*4+2]);if(d>(SP[k].small?14:190))continue;if(d>30||SP[k].small){fa.push(i);continue}let a=by.get(k);if(!a)by.set(k,a=[]);a.push(i)}
      const add=x=>{x.layers.set(3);x.frustumCulled=false;x.matrixAutoUpdate=false;x.raycast=()=>{};O.add(x)};
      for(const[k,a]of by){const x=new THREE.InstancedMesh(GE[k][1],mm,a.length),c=new Float32Array(a.length*3);a.forEach((i,j)=>{x.instanceMatrix.array.set(M.subarray(i*16,i*16+16),j*16);c.set(K.subarray(i*3,i*3+3),j*3)});x.instanceColor=new THREE.InstancedBufferAttribute(c,3);add(x)}
      const g=impGeo(Math.max(1,fa.length));fa.forEach((i,j)=>put(g,j,i,i+1));g.instanceCount=fa.length;add(new THREE.Mesh(g,impMat(W,I,[-2,-1,1e6,1e6+1],[-2,-1,1e6,1e6+1],true)));return O}};if(W.test)console.warn('flora',n,tris.join(' | '))}
