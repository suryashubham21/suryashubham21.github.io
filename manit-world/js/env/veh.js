// Vehicle models from data/vehicles.json (made by tools/veh/*.py, packed by tools/veh/pack.mjs): reading, one material for all of them, and
// the near models that take the place of parked ones close to the camera. Forward is +z, origin on the ground, metres.
import * as THREE from 'three';
let D=null,pal=null,BY=null;const G=new Map(),C=new THREE.Color();
/** Load once, before anything with wheels is defined. */
export async function loadVehicles(W){if(D)return D;try{const d=await W.json('data/vehicles.json',true);if(d){const b=atob(d.z),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);BY=new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());d.z=null;D=d}}catch(e){console.warn('vehicles',e?.message||e)}if(D)pal=D.mats.map(([n,c,k])=>{C.set(c);return[n,C.r,C.g,C.b,k]});return D}
export const has=n=>!!D?.list[n],meta=n=>D?.list[n]?.meta;
const SKIP=new Set(['cabin','swheel','pane']); // only in the ones that are driven
/** one part as plain lists. o: {paint, paint2 (colours), lit (lamps glow after dark), swap: {material: colour}}; at: place, turn: half a turn round the upright axis */
function raw(q,e,o,out,at=[0,0,0],turn=1){const n=e.n,o0=e.v[0],b=out.p.length/3,A=C.set(o.paint||'#d8d8d4').toArray(),B=C.set(o.paint2||'#c9ccd0').toArray(),sw={};for(const k in o.swap||{})sw[k]=C.set(o.swap[k]).toArray();const X=[0,0,0],Y=[0,0,0,0];
  for(let i=0;i<n;i++){for(let c=0;c<3;c++){X[c]=X[c]+BY[o0+n*c*2+i]+(BY[o0+n*(c*2+1)+i]<<8)&65535;const w=X[c]>32767?X[c]-65536:X[c];out.p.push(w/32767*q*(c===1?1:turn)+at[c])}for(let c=0;c<4;c++)Y[c]=Y[c]+BY[o0+n*(6+c)+i]&255;
    let x=(Y[0]>127?Y[0]-256:Y[0])/127,y=(Y[1]>127?Y[1]-256:Y[1])/127;const z=1-Math.abs(x)-Math.abs(y);if(z<0){const a=(1-Math.abs(y))*(x<0?-1:1),d=(1-Math.abs(x))*(y<0?-1:1);x=a;y=d}const l=Math.hypot(x,y,z)||1;out.n.push(x/l*turn,y/l,z/l*turn);
    const m=pal[Y[2]],c=sw[m[0]]||(m[0]==='paint'?A:m[0]==='paint2'||m[0]==='helmet'?B:m),j=c===m?1:0;out.c.push(c[j],c[j+1],c[j+2]);out.u.push(m[4]===8?1:o.lit&&m[4]>4&&m[4]<8?2:0,m[4]+.01+.97*Y[3]/255)}
  let next=0,p=e.i[0];for(let i=0;i<e.f*3;i++){let d=0,s=0,t;do{t=BY[p++];d|=(t&127)<<s;s+=7}while(t&128);const w=next-d;if(!d)next++;out.i.push(w+b)}return out}
const list=()=>({p:[],n:[],u:[],c:[],i:[]});
/** part: name of a moving part, 'near' (whole vehicle, full detail), 'mid' or 'far' */
export function vehicleLists(name,part='mid',o={},out=list()){const m=D.list[name];if(part==='near'){for(const k in m.g){if(SKIP.has(k))continue;if(k==='wheel')for(const a of m.meta.wheels)raw(m.q,m.g[k],o,out,a,a[0]>.01?-1:1);else raw(m.q,m.g[k],o,out,m.g[k].at)}}else raw(m.q,part==='mid'?m.mid:part==='far'?m.lo:m.g[part],o,out);return out}
export function vehicleGeo(name,part='mid',o={}){const key=[name,part,o.paint,o.paint2,o.lit?1:0,JSON.stringify(o.swap||0)].join();let g=G.get(key);if(!g)G.set(key,g=listGeo(vehicleLists(name,part,o)));return g}
export function listGeo(b){const n=b.p.length/3,N=new Int8Array(n*4),K=new Uint16Array(n*4);for(let i=0;i<n;i++){for(let k=0;k<3;k++){N[i*4+k]=Math.round(b.n[i*3+k]*127);K[i*4+k]=Math.round(b.c[i*3+k]*65535)}K[i*4+3]=65535}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b.p),3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b.u),2));g.setAttribute('color',new THREE.BufferAttribute(K,4,true));g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(b.i):new Uint16Array(b.i),1));g.computeBoundingSphere();return g}
export const partAt=(name,part)=>D.list[name].g[part].at;
/** Older pieces made in code have no texture coordinates: bright colours count as paint, the rest as dull plastic. */
export function tag(g,code){if(g.attributes.uv&&g.userData.veh)return g;const k=g.attributes.color,n=k.count,u=new Float32Array(n*2);for(let i=0;i<n;i++){const l=k.getX(i)*.3+k.getY(i)*.59+k.getZ(i)*.11,s=Math.max(k.getX(i),k.getY(i),k.getZ(i))-Math.min(k.getX(i),k.getY(i),k.getZ(i)),p=code?code(k.getX(i),k.getY(i),k.getZ(i)):l>.02&&(s>.02||l>.6)?8:l>.12?4:0;u[i*2]=p===8?1:0;u[i*2+1]=p+.98}g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.userData.veh=true;return g}
/** The one material: lacquer with flakes on painted parts, and rubber, plastic, glass, chrome, cast metal and lamps by number (second texture coordinate = number + soft shade).
 *  lamp: {value:Vector4(head, brake and tail, left, right)} for a vehicle whose lamps are switched one by one. */
export function vehicleMat(W,lamp){const off={value:new THREE.Vector4()},m=W.mats.carPaint(new THREE.MeshPhysicalMaterial({color:'#ffffff',vertexColors:true,roughness:.8,metalness:0}),true);m.name='vehicle';m.shadowSide=THREE.DoubleSide;const f0=m.onBeforeCompile,k0=m.customProgramCacheKey;
  m.onBeforeCompile=(s,r)=>{f0.call(m,s,r);s.uniforms.uLamp=lamp||off;s.uniforms.uNight=W.mats.uni.uNight;s.uniforms.uWet=W.mats.uni.uWet;
    s.vertexShader=s.vertexShader.replace('varying float vPf;','varying float vPf,vCs;').replace('vPf=uv.x;','vPf=uv.x;vCs=uv.y;');
    const rep=(a,b)=>{if(!s.fragmentShader.includes(a))console.warn('vehicle paint: not found',a);s.fragmentShader=s.fragmentShader.replace(a,b)};
    rep('varying float vPf;','varying float vPf,vCs;uniform vec4 uLamp;uniform float uNight,uWet;\nconst float vR[9]=float[9](.86,.50,.05,.13,.38,.10,.14,.16,.42),vM[9]=float[9](0.,0.,0.,1.,.82,0.,0.,0.,0.);');
    rep('smoothstep(.4,.6,vPf)','step(7.5,vCs)');rep('mix(.82,.42,pF)','mix(vR[int(vCs)]*mix(1.,.62,uWet*step(.3,vR[int(vCs)])),.42,pF)');
    if(s.fragmentShader.includes('float metalnessFactor=pF*'))rep('float metalnessFactor=pF*.30*(1.-smoothstep(.40,.75,pL));','float metalnessFactor=vM[int(vCs)]+pF*.30*(1.-smoothstep(.40,.75,pL));');else rep('#include <metalnessmap_fragment>','float metalnessFactor=vM[int(vCs)];');
    rep('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{int vc=int(vCs);float lit=step(1.5,vPf)*uNight;vec3 e=vec3(0.);if(vc==5)e=vec3(1.,.95,.84)*(max(uLamp.x,lit)*3.2);else if(vc==6)e=vec3(1.,.035,.02)*(max(uLamp.y,lit*.45)*2.4);else if(vc==7)e=vec3(1.,.42,.03)*((vOb.x>0.?uLamp.z:uLamp.w)*2.6);totalEmissiveRadiance+=e;}`);
    // soft shade baked at the corners: full on light from the sky, little on the sun
    rep('#include <aomap_fragment>',`#include <aomap_fragment>
{float sh=clamp(fract(vCs)*1.03,0.,1.);reflectedLight.indirectDiffuse*=sh;reflectedLight.indirectSpecular*=mix(sh,1.,.12);reflectedLight.directDiffuse*=mix(1.,sh,.25);
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=mix(sh,1.,.12);
#endif
}`)};
  m.customProgramCacheKey=()=>'veh'+k0.call(m);return m}
let shared=null;
export function sharedMat(W){if(!shared){shared=vehicleMat(W);const g=W.mats.get;W.mats.get=k=>k==='vehicle'?shared:g(k)}return shared}
/** Parked things near the camera: the plain instance is folded to nothing and a fully detailed one stands in its place. names: prop name -> [model, colours, radius, how many] */
export function nearPool(W,names){const all=[],pools=new Map(),Z=new THREE.Matrix4().makeScale(0,0,0),M=new THREE.Matrix4(),LN=new THREE.Matrix4(),none=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});let on=[],ready=false;
  W.on('ready',()=>{const own=new Map(),R=W.parkedRides||[];for(let i=0;i<R.length;i+=2)for(const[im,j]of R[i].im||[])own.set(im.uuid+j,R[i]);
    for(const o of W.scene.children){const n=o.name?.startsWith('prop:')&&o.name.slice(5),d=n&&names[n];if(!d||!has(d[0]))continue;const im=o.children.find(c=>c.isInstancedMesh);if(!im)continue;for(let j=0;j<im.count;j++){const e=im.instanceMatrix.array,k=j*16;all.push({n,d,im,j,x:e[k+12],z:e[k+14],q:own.get(im.uuid+j),m:Float32Array.from(e.subarray(k,k+16)),on:false})}}ready=true});
  const pool=(n,d)=>{let p=pools.get(n);if(!p){const im=new THREE.InstancedMesh(vehicleGeo(d[0],'near',d[1]),sharedMat(W),d[3]),cs=new THREE.InstancedMesh(vehicleGeo(d[0],'mid',d[1]),none,d[3]);im.receiveShadow=true;im.name='near:'+n;/* the shadow comes from the plainer model */cs.castShadow=true;cs.instanceMatrix=im.instanceMatrix;cs.onBeforeShadow=()=>{cs.count=im.count};cs.onAfterShadow=()=>{cs.count=0};cs.name='shade:'+n;for(const x of[im,cs]){x.count=0;x.frustumCulled=false;W.scene.add(x)}pools.set(n,p={im,cs,l:[]})}return p};
  const set=(c,v)=>{if(v)c.im.instanceMatrix.set(c.m,c.j*16);else c.im.setMatrixAt(c.j,Z);c.im.instanceMatrix.needsUpdate=true;c.on=!v};
  function tick(){if(!ready)return;const lim={low:0,med:.5,high:1,ultra:1.4}[W.quality]??1,p=W.camera.position,want=[];if(lim)for(const c of all){const r=c.d[2]*Math.sqrt(lim),d=(c.x-p.x)**2+(c.z-p.z)**2;if(d<r*r&&!c.q?.gone&&c.im.parent.visible!==false)want.push([d,c])}want.sort((a,b)=>a[0]-b[0]);
    const n={},now=new Set();for(const[,c]of want){n[c.n]=(n[c.n]||0)+1;if(n[c.n]<=Math.max(1,c.d[3]*Math.min(1,lim)))now.add(c)}let ch=now.size!==on.length;if(!ch)for(const c of on)if(!now.has(c)){ch=true;break}if(!ch)return;
    for(const c of on)if(!now.has(c)){if(c.q?.gone)c.on=false;else set(c,true)}for(const c of now)if(!c.on)set(c,false);on=[...now];for(const p of pools.values())p.l.length=0;for(const c of on)pool(c.n,c.d).l.push(c);for(const p of pools.values()){p.l.forEach((c,i)=>{M.fromArray(c.m);if(c.d[4])M.multiply(LN.makeRotationZ(c.d[4]));p.im.setMatrixAt(i,M)});p.im.count=p.l.length;p.im.visible=p.cs.visible=p.l.length>0;p.im.instanceMatrix.needsUpdate=true}}
  // looked at just before the picture is drawn, whenever the camera has moved half a metre
  const at=new THREE.Vector3(1e9,0,0);let q0='';W.on('ready',()=>{const prev=W.scene.onBeforeRender;W.scene.onBeforeRender=function(r,s,c,t){prev?.call(this,r,s,c,t);if(c===W.camera&&(at.distanceToSquared(c.position)>.25||q0!==W.quality||W.frame%90===0)){at.copy(c.position);q0=W.quality;tick()}}});return{tick,all}}
