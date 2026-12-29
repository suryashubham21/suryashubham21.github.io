// Living water for 'high' and 'ultra': wave tile, planar reflection, ripple simulation, caustic light, splashes. 'low' and 'med' never run any of this.
// W.water = {splash(x,z,strength), ripple(x,z,strength), level(x,z)}. splash/ripple give back true when the simulation shows them, false when the caller has to draw its own rings.
import * as THREE from 'three';
import {rng,inPoly} from '../core/util.js';
const V3=THREE.Vector3,V4=THREE.Vector4,PI=Math.PI,LAYER=3,SIZE=40;
export const hiQ=W=>W.quality==='high'||W.quality==='ultra';
/** Uniforms shared by the water, the lake bed and the light patterns. */
export const WU={tWav:{value:null},tMir:{value:null},tMirD:{value:null},tRip:{value:null},tCau:{value:null},uMV:{value:new THREE.Matrix4()},uMI:{value:new THREE.Matrix4()},uRp:{value:new V4(0,0,1/SIZE,0)},
  uGl:{value:new V3(0,1,0)},uLd:{value:new V3(0,1,0)},uLk:{value:new V4(-1e4,0,0,0)},uPx:{value:300},uWindA:{value:1},uGk:{value:1}};
/** Caustic light at a point p (metres), 1 = plain daylight. blur in mip levels. */
export const CAU_GLSL=`uniform sampler2D tCau;float cau(vec2 p,float blur){float a=texture2D(tCau,p*.41,blur).r,b=texture2D(tCau,mat2(.78,-.63,.63,.78)*p*.29+.37,blur).r;return sqrt(a*b)*5.;}`;
// ---------------------------------------------------------------- the water surface
export const WATER_PARS=`
varying float vD;varying vec3 vWp;uniform float uTime,uRf,uRain,uPx,uWindA,uGk;uniform sampler2D tWav,tMir,tMirD,tRip,uNoise;uniform mat4 uMV,uMI;uniform vec4 uRp,uB;uniform vec3 uGl,uLd;${CAU_GLSL}
vec2 gS=vec2(0.);float gV=2e-5,gFoam=0.;vec3 gSun=vec3(0.),gLamp=vec3(0.);
// rings of single rain drops: a cell lives for one beat, then the drop falls somewhere else in it
vec2 drop(vec2 p,float t){vec2 c=floor(p),f=p-c-.5;float a=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453),k=fract(t+a),n=floor(t+a);vec2 o=f-(fract(sin(vec2(dot(c,vec2(269.5,183.3))+n*7.1,dot(c,vec2(419.2,371.9))+n*3.7))*43758.5453)-.5)*.55;float d=length(o),r=k*.42;return o/max(d,.03)*sin((d-r)*48.)*exp(-abs(d-r)*24.)*(1.-k)*(1.-k);}
// slopes of the surface (gS), the part too fine for a pixel (gV) and foam from the simulation
void waves(vec2 x,float cd){const mat2 A=mat2(.8,.6,-.6,.8),B=mat2(.5,-.866,.866,.5);float t=uTime;vec4 a=texture2D(tWav,x/13.7),b=texture2D(tWav,A*x/3.9+t*vec2(.013,.009)),c=texture2D(tWav,B*x/61.+t*vec2(.002,.003));
 float w=smoothstep(.40,.62,texture2D(uNoise,x*.0043+t*vec2(.0016,.0007)).r*.62+texture2D(uNoise,x.yx*.019-t*.0021).g*.38),h=(mix(.010,.040,w)*uWindA+.016*uRain)*uB.x;
 gS=h*(.62*a.rg+.55*(b.rg*A)+.30*(c.rg*B));vec3 v=max(vec3(a.b-dot(a.rg,a.rg),b.b-dot(b.rg,b.rg),c.b-dot(c.rg,c.rg)),0.);gV=h*h*dot(v,vec3(.38,.30,.09))+2.2e-5+4e-5*w;
 if(uRain>.01){float k=uRain*smoothstep(46.,12.,cd);if(k>0.)gS+=k*.20*(drop(x*2.1,t*1.5)+drop(x*3.3+7.,t*1.9)+.7*drop(x*5.1+3.,t*2.3));gV+=uRain*.0016;}
 vec2 u=(x-uRp.xy)*uRp.z,e=abs(u);if(uRp.w>0.&&max(e.x,e.y)<.5){vec4 r=texture2D(tRip,u+.5);float k=smoothstep(.5,.43,max(e.x,e.y));gS+=r.ba*k;gFoam=smoothstep(.006,.022,abs(r.r-r.g))*k;}}
// light mirrored by a rough surface: how many facets point the right way
float facets(vec3 V,vec3 L,vec2 extra,float v2){vec3 h=normalize(L+V);float hy=max(h.y,.08);vec2 d=-h.xz/hy-gS-extra;float p=exp(-.5*dot(d,d)/v2)/(6.2832*v2);return p*(.02+.98*pow(1.-max(dot(h,V),0.),5.))/(4.*hy*hy*hy*hy*max(V.y,.10));}
`;
export const WATER_LIGHT=`
#undef RE_Direct
#define RE_Direct RE_Water
void RE_Water(const in IncidentLight dl,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial m,inout ReflectedLight r){vec3 L=normalize(dl.direction*mat3(viewMatrix));r.directDiffuse+=saturate(L.y)*dl.color*BRDF_Lambert(m.diffuseColor);
 if(dot(L,uLd)>.9995)gSun=dl.color;else gLamp+=dl.color*min(facets(normalize(cameraPosition-vWp),L,vec2(0.),gV*.5+.0009),2.)*.22;}
`;
export const WATER_OUT=`
#ifdef POOL
#define SKYLINE .62
#else
#define SKYLINE .13
#endif
{vec3 V=normalize(cameraPosition-vWp),n=normalize(vec3(-gS.x,1.,-gS.y));float D=length(vViewPosition),sg=sqrt(gV),nv=max(dot(n,V),.015),nf=max(V.y,.02);
 float F=.02+.98*pow(1.-nv,5.*exp(-2.69*sg))/(1.+22.7*pow(sg,1.5));
 vec3 rf=vec3(.3,.35,.4);
#if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_PMREM)
 rf=getIBLRadiance(normalize(vViewPosition),normalize((viewMatrix*vec4(n,0.)).xyz),.15)*2.5;
#endif
 {float ry=abs(reflect(-V,n).y);rf*=mix(vec3(.20,.23,.17),vec3(1.),smoothstep(.02,SKYLINE,ry));}// trees round the water hide the lowest sky
 if(uRf>.002){vec4 q=uMV*vec4(vWp,1.);vec2 u=q.xy/q.w;float z=texture2D(tMirD,u).r;vec4 X=uMI*vec4(u,z,1.);
  // how far away the mirrored thing stands: at the foot of a post the picture hardly moves, a far crown dances
  float hit=z>.99999?90.:clamp(length(X.xyz/X.w-vWp),.12,90.),ld=clamp(log2(max(2.*sg*hit/(hit+D)*uPx*.75,1.)),0.,4.5),ws=0.;vec2 e=V.xz/max(length(V.xz),1e-3);vec3 c=vec3(0.);
  for(int i=0;i<NT;i++){float k=((float(i)+.5)/float(NT)*2.-1.)*1.7,w=exp(-.5*k*k);vec2 o=(e*k+vec2(-e.y,e.x)*.5*sin(float(i)*2.4+.6))*sg*.72;vec3 r=reflect(-V,normalize(vec3(-gS.x-o.x,1.,-gS.y-o.y)));r.y=abs(r.y)+.002;vec4 p=uMV*vec4(vWp+r*hit,1.);c+=w*min(textureLod(tMir,clamp(p.xy/p.w,.003,.997),ld).rgb,vec3(5.));ws+=w;}
  rf=mix(rf,c/ws,uRf);}
 vec2 gl=texture2D(tWav,vWp.xz/1.9+uTime*vec2(.05,.03),-2.5).rg*(sg*.9+.006);
 vec3 sun=gSun*uGk*min(facets(V,uGl,gl,gV*.5+6e-5),4.5)*smoothstep(-.012,.03,uGl.y);
 vec3 Lb=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,irr=Lb/max(diffuseColor.rgb,vec3(1e-3));float ct=sqrt(1.-(1.-nf*nf)*.565),fn=texture2D(uNoise,vWp.xz*.61+uTime*.004).b,a;vec3 c;
#ifdef POOL
 {vec3 r=refract(-V,n,.75);vec2 b=vWp.xz+r.xz/max(-r.y,.3)*vD;float T=exp(-1.1*vD/ct);vec3 bed=vec3(.125,.165,.13)*(.75+.5*fn);c=(bed*T*mix(1.,cau(b*1.35,.4),.6*step(.02,uGl.y))+(1.-T)*diffuseColor.rgb)*irr*(1.-F)+F*rf+sun+gLamp;a=1.;}
#else
 float T=exp(-uB.y*vD/ct);c=F*rf+sun+gLamp+(1.-F)*(1.-T)*Lb;a=1.-(1.-F)*T;
 // a thin broken line of foam where the water ends, moving a little up and down the shore
 float ln=vD-.03-.014*sin(uTime*.6+fn*8.+vWp.x*.21+vWp.z*.17),fo=max(uB.z*.26*smoothstep(.013,.0,abs(ln))*smoothstep(.42,.75,texture2D(uNoise,vWp.xz*2.3).b*.6+fn*.4),gFoam*.4*smoothstep(.3,.8,fn+gFoam*.35));c=mix(c,irr*.40,fo);a=mix(a,1.,fo);a*=smoothstep(-.004,.05,vD+(fn-.5)*.03);c/=max(1.-(1.-F)*T,.02);
#endif
 outgoingLight=c;diffuseColor.a=a;}
#include <opaque_fragment>`;
// ---------------------------------------------------------------- everything that moves
export function livingWater(W){
  const R=W.renderer,S=W.scene,HF=THREE.HalfFloatType,test=!!W.test,Q=()=>W.quality==='ultra'?{rt:.75,ms:4,sim:512,cau:512}:{rt:.5,ms:0,sim:256,cau:256};
  const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));tri.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
  const fm=new THREE.Mesh(tri),fs=new THREE.Scene(),fc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);fm.frustumCulled=false;fs.add(fm);
  const mk=(f,u,d={},v)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:v||'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false,fog:false,defines:d});
  const CC=new THREE.Color();
  /** Small pictures drawn off screen, leaving the renderer as it was. */
  const off=fn=>{const t=R.getRenderTarget(),f=R.getActiveCubeFace(),l=R.getActiveMipmapLevel(),ac=R.autoClear,ca=R.getClearAlpha();R.getClearColor(CC);R.setClearColor(0,0);R.autoClear=true;try{fn()}finally{R.autoClear=ac;R.setClearColor(CC,ca);R.setRenderTarget(t,f,l)}};
  const pass=(m,t,g)=>{fm.material=m;fm.geometry=g||tri;R.setRenderTarget(t);R.render(fs,fc)};
  // ---- waves: a tile that repeats without a seam, sum of true water waves. rg = slope, b = slope squared (the smaller mip levels then know the roughness)
  const NW=36,wv=[],wq=rng(77);{const seen=new Set();let p=0;while(wv.length<NW){const m=1.5*Math.pow(24/1.5,wq()),a=.6+(wq()+wq()+wq()-1.5)*1.9,x=Math.round(Math.cos(a)*m),y=Math.round(Math.sin(a)*m),l=Math.hypot(x,y);if(!l||l>27||seen.has(x+','+y))continue;seen.add(x+','+y);const s=Math.pow(l,-.32);p+=s*s/2;wv.push({v:new V4(x,y,s/l,0),w:Math.sqrt(9.81*l*2*PI/13.7),p:wq()*6.283})}for(const q of wv)q.v.z/=Math.sqrt(p)}
  const wavM=mk('varying vec2 v;uniform vec4 w[NW];void main(){vec2 s=vec2(0.);for(int i=0;i<NW;i++)s+=w[i].xy*w[i].z*cos(6.2831853*dot(w[i].xy,v)+w[i].w);gl_FragColor=vec4(s,dot(s,s),1.);}',{w:{value:wv.map(q=>q.v)}},{NW});
  // ---- caustics: a fine net is bent by the waves above it; where its meshes shrink the light piles up
  const NC=14,cv=[];{const q=rng(31),seen=new Set();while(cv.length<NC){const m=2+q()*6.2,a=q()*6.283,x=Math.round(Math.cos(a)*m),y=Math.round(Math.sin(a)*m),l=Math.hypot(x,y);if(l<1.9||seen.has(x+','+y)||seen.has(-x+','+-y))continue;seen.add(x+','+y);cv.push({v:new V4(x,y,.36*(.8+.4*q())/(Math.pow(l,2.15)*2*PI),0),w:Math.sqrt(9.81*l*2*PI/2.44)*.62,p:q()*6.283})}}
  const cauM=mk('varying vec2 o;uniform float n;void main(){vec2 a=dFdx(o),b=dFdy(o);gl_FragColor=vec4(vec3(min(abs(a.x*b.y-a.y*b.x)*n*n,5.)*.2),1.);}',{w:{value:cv.map(q=>q.v)},n:{value:256}},{NW:NC},'varying vec2 o;uniform vec4 w[NW];void main(){o=position.xy;vec2 d=vec2(0.);for(int i=0;i<NW;i++)d+=w[i].xy*w[i].z*cos(6.2831853*dot(w[i].xy,o)+w[i].w);gl_Position=vec4((o+d)*2.-1.,0.,1.);}');
  cauM.transparent=true;cauM.blending=THREE.AdditiveBlending;cauM.side=THREE.DoubleSide;let net=null;
  const netGeo=()=>{const n=150,p=new Float32Array((n+1)*(n+1)*3),ix=new Uint16Array(n*n*6);let c=0;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const k=(j*(n+1)+i)*3;p[k]=-.13+1.26*i/n;p[k+1]=-.13+1.26*j/n}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.set([a,a+1,a+n+1,a+1,a+n+2,a+n+1],c);c+=6}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(ix,1));return g};
  // ---- ripples: height now, height before, slope x, slope z
  const NS=12,srcV=Array.from({length:NS},()=>new V4()),simU={t:{value:null},tDep:{value:null},sh:{value:new THREE.Vector2()},uC:{value:new V4(0,0,SIZE,0)},uDq:{value:new V4()},uSrc:{value:srcV},px:{value:1/256},uK:{value:0},uRn:{value:0},uSeed:{value:0}};
  const simM=mk(`varying vec2 v;uniform sampler2D t,tDep;uniform vec2 sh;uniform vec4 uC,uDq,uSrc[${NS}];uniform float px,uK,uRn,uSeed;
   float dep(vec2 q){vec2 p=uC.xy+(q-.5)*uC.z;return uC.w>0.?step(length(p-uDq.xy),uDq.z):texture2D(tDep,(p-uDq.xy)*uDq.zw).r;}
   float nb(vec2 q,float c){return dep(q)<.01?c:texture2D(t,q+sh).r;} // the shore throws the ripple back
   void main(){vec2 u=v+sh;float D=dep(v);if(D<.01||max(abs(u.x-.5),abs(u.y-.5))>.5){gl_FragColor=vec4(0.);return;}
    vec4 c=texture2D(t,u);float l=nb(v-vec2(px,0.),c.r),r=nb(v+vec2(px,0.),c.r),b=nb(v-vec2(0.,px),c.r),f=nb(v+vec2(0.,px),c.r);vec2 e=abs(v-.5),p=uC.xy+(v-.5)*uC.z;
    float h=(c.r+(c.r-c.g)*mix(.90,.9945,smoothstep(.5,.44,max(e.x,e.y))*smoothstep(0.,.4,D))+uK*(l+r+b+f-4.*c.r))*.9988;
    for(int i=0;i<${NS};i++){vec4 s=uSrc[i];if(s.w==0.)continue;vec2 d=(p-s.xy)/s.z;float q=dot(d,d);if(q<9.)h+=s.w*(1.-q)*exp(-q);}
    if(uRn>0.)h-=.0045*step(1.-.0007*uRn,fract(sin(dot(floor(v/px),vec2(12.9898,78.233))+uSeed)*43758.5453));
    float g=.5/(px*uC.z);gl_FragColor=vec4(h,c.r,(r-l)*g,(f-b)*g);}`,simU);
  let rt=null,q=null,wavT=-1;// pictures of the present quality
  function free(){if(!rt)return;for(const k in rt)rt[k]?.dispose?.();rt=null;WU.tMir.value=WU.tMirD.value=WU.tRip.value=WU.tCau.value=WU.tWav.value=null}
  function make(){free();q=Q();const o={depthBuffer:false,type:HF},tile={wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,anisotropy:8},T=(w,x)=>new THREE.WebGLRenderTarget(w,w,{...o,...x});
    rt={wav:T(256,tile),cau:T(q.cau,{...tile,type:THREE.UnsignedByteType,anisotropy:4}),a:T(q.sim,{}),b:T(q.sim,{}),mir:new THREE.WebGLRenderTarget(8,8,{type:HF,samples:q.ms,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter})};
    rt.mir.depthTexture=new THREE.DepthTexture(8,8,THREE.UnsignedIntType);rt.mir.depthTexture.minFilter=rt.mir.depthTexture.magFilter=THREE.NearestFilter;
    WU.tWav.value=rt.wav.texture;WU.tCau.value=rt.cau.texture;WU.tRip.value=rt.a.texture;WU.tMir.value=rt.mir.texture;WU.tMirD.value=rt.mir.depthTexture;sim.clear=true;wavT=-1;net=net||netGeo();cauM.uniforms.n.value=q.cau;simU.px.value=1/q.sim}
  // ---- the bodies of water
  const bodies=[],C=W.data.campus,lk=C.lakes[0];
  const segDist=(p,x,z)=>{let m=1e9;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return m};
  if(lk){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of lk.p){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}WU.uLk.value.set(lk.y,(a+c)/2,(b+d)/2,Math.hypot(c-a,d-b)/2+12);
    a-=16;b-=16;const w=Math.ceil((c+16-a)/2/4)*4,h=Math.ceil((d+16-b)/2),v=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)v[j*w+i]=Math.max(0,Math.min(255,(lk.y-W.terrain.height(a+i*2+1,b+j*2+1))*255));const t=new THREE.DataTexture(v,w,h,THREE.RedFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
    bodies.push({name:'lake',y:lk.y,dist:(x,z)=>inPoly(x,z,lk.p)?0:segDist(lk.p,x,z),wet:(x,z)=>W.terrain.height(x,z)<lk.y-.02&&WU.uLk.value.w>Math.hypot(x-WU.uLk.value.y,z-WU.uLk.value.z),dep:t,dq:new V4(a,b,1/(w*2),1/(h*2)),round:0})}
  const POOL=[-87.69,-60.62],over=[];
  /** Dancing light on things close to the water: reservoir wall, jetty posts, underside of its deck. */
  function glow(p,u,k,ix,body){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('k',new THREE.Float32BufferAttribute(k,1));g.setIndex(ix);g.computeBoundingSphere();
    const m=new THREE.ShaderMaterial({uniforms:{tCau:WU.tCau,uL:litU},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'attribute float k;varying vec2 v;varying float a;void main(){v=uv;vec4 m=viewMatrix*vec4(position,1.);a=k*smoothstep(70.,35.,-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:`varying vec2 v;varying float a;uniform vec3 uL;${CAU_GLSL}void main(){gl_FragColor=vec4(uL*a*max(cau(v,.6)-.45,0.),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
    const o=new THREE.Mesh(g,m);o.renderOrder=2;o.userData.noRain=true;o.visible=false;o.raycast=()=>{};o.matrixAutoUpdate=false;S.add(o);over.push({o,body})}
  const litU={value:new V3()};
  W.on('ready',()=>{const find=n=>S.children.find(o=>o.isMesh&&o.name===n&&o.material.userData.water),add=(name,o)=>{const m=find(name);if(m){m.updateWorldMatrix(true,false);if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();const b=bodies.find(b=>b.name===name)||o;b.mesh=m;b.u=m.material.userData.water;b.sph=m.geometry.boundingSphere.clone().applyMatrix4(m.matrixWorld);b.q={o:null,live:false,on:false,vis:true};b.rf=0;if(!bodies.includes(b))bodies.push(b);query(b)}return m};
    add('lake');const rv=find('reservoir');if(rv){const{x,y,z}=rv.position,r=14;add('reservoir',{name:'reservoir',y,x,z,r,dist:(a,b)=>Math.max(0,Math.hypot(a-x,b-z)-r),wet:(a,b)=>Math.hypot(a-x,b-z)<r-.2,dq:new V4(x,z,r-.05,0),round:1,jet:[x+5.5,z-5.4]});
      const p=[],u=[],k=[],ix=[];for(let i=0;i<=64;i++){const a=i/64*2*PI;for(const[h,w]of[[0,1],[.32,.55],[.73,0]]){p.push(x+Math.cos(a)*(r-.03),y+h,z+Math.sin(a)*(r-.03));u.push(a*r*.75,h*1.6);k.push(w)}if(i<64)for(let j=0;j<2;j++){const c=i*3+j;ix.push(c,c+3,c+1,c+1,c+3,c+4)}}glow(p,u,k,ix,'reservoir')}
    const J=W.anchors.laketrail?.jetty;if(J&&lk&&S.getObjectByName('lakeview')){const y=lk.y,top=J.pos[1]-.115,p=[],u=[],k=[],ix=[],X=l=>-447-l,Z=l=>600+l;
      const post=(lx,lz,r)=>{const c=p.length/3;for(let i=0;i<=6;i++){const a=i/6*2*PI;for(const[h,w]of[[0,.9],[1,.35]]){p.push(X(lz)+Math.cos(a)*r,y+(top-y)*h,Z(lx)+Math.sin(a)*r);u.push(lx*3+lz+a*r,h*.9);k.push(w)}if(i<6)ix.push(c+i*2,c+i*2+2,c+i*2+1,c+i*2+1,c+i*2+2,c+i*2+3)}};for(let z=4.5;z<20;z+=3)for(const x of[-1.1,1.1])post(x,z,.1);for(const x of[-3.3,3.3])for(const z of[20.2,23.2])post(x,z,.11);
      for(const[x0,x1,z0,z1]of[[-1.2,1.2,3.4,20],[-3.4,3.4,20,23.4]]){const c=p.length/3;for(const[a,b]of[[x0,z0],[x1,z0],[x0,z1],[x1,z1]]){p.push(X(b),top,Z(a));u.push(X(b),Z(a));k.push(.8)}ix.push(c,c+1,c+2,c+1,c+3,c+2)}glow(p,u,k,ix,'lake')}
    // the basin of the garden fountain gets real shallow water over its painted one
    if(W.places.some(p=>p.id==='frontgarden')&&W.waterMat){const H=(a)=>W.terrain.height(POOL[0]+Math.cos(a)*2.3,POOL[1]+Math.sin(a)*2.3);let y=W.terrain.height(...POOL);for(let i=0;i<8;i++)y=Math.max(y,H(i*.785));const g=new THREE.CircleGeometry(2.33,24).rotateX(-PI/2);g.setAttribute('depth',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(.32),1));const m=new THREE.Mesh(g,W.waterMat(W,{color:'#24443c',pool:true}));m.name='pool';m.position.set(POOL[0],y+.35,POOL[1]);m.renderOrder=1;m.receiveShadow=true;m.visible=false;S.add(m);add('pool',{name:'pool',y:y+.35,x:POOL[0],z:POOL[1],dist:(a,b)=>Math.max(0,Math.hypot(a-POOL[0],b-POOL[1])-2.3),wet:()=>false,flat:true})}
    const prev=S.onBeforeRender;S.onBeforeRender=function(r,s,cam,t){prev?.call(this,r,s,cam,t);if(cam===W.camera&&!busy)frame(cam)};quality()});
  /** Asks the graphics card whether any drop of this water was really seen, so that no mirror is drawn for a lake behind trees and houses. */
  const GL=R.getContext();
  function query(b){if(test||!GL.beginQuery||b.flat)return;const T=GL.ANY_SAMPLES_PASSED_CONSERVATIVE,z=b.q;b.mesh.onBeforeRender=(r,s,c)=>{if(c!==W.camera||z.live||!hiQ(W))return;z.o=z.o||GL.createQuery();GL.beginQuery(T,z.o);z.on=true};b.mesh.onAfterRender=()=>{if(z.on){GL.endQuery(T);z.on=false;z.live=true}}}
  function quality(){const on=hiQ(W);if(on)make();else{free();sim.body=null;WU.uRp.value.w=0;for(const o of over)o.o.visible=false;drops.visible=false;const p=bodies.find(b=>b.flat);if(p?.mesh)p.mesh.visible=false}}
  W.on('quality',quality);
  // ---------------------------------------------------------------- the mirror picture
  const mc=new THREE.PerspectiveCamera(),fw=new V3(),up=new V3(),nr=new THREE.Plane(),cp=new V4(),qq=new V4(),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),buf=new THREE.Vector2(),hid=[];mc.layers.enable(LAYER);let busy=false,nLod=-1;
  const hide=o=>{if(o&&o.visible){o.visible=false;hid.push(o)}};
  /** What is too small or too far from this water to be missed in the mirror. */
  function lists(){nLod=W._lod.length;for(const b of bodies){if(b.flat)continue;b.cull=[];for(const l of W._lod){const d=b.dist(l.x,l.z)-l.r;if(l.far<=75||l.far<=150&&d>22||l.far<=430&&d>160||d>430)b.cull.push(l.obj)}}}
  function mirror(cam,b){if(W._lod.length!==nLod)lists();if(!b.trees&&W.flora?.mirror){b.trees=W.flora.mirror(b.dist);b.trees.visible=false;S.add(b.trees)}
    R.getDrawingBufferSize(buf);const w=Math.max(16,Math.min(2400,Math.round(buf.x*q.rt))),h=Math.max(16,Math.round(w*buf.y/Math.max(1,buf.x)));if(rt.mir.width!==w||rt.mir.height!==h)rt.mir.setSize(w,h);
    cam.getWorldDirection(fw);up.set(0,1,0).transformDirection(cam.matrixWorld);mc.position.set(cam.position.x,2*b.y-cam.position.y,cam.position.z);mc.up.set(-up.x,up.y,-up.z);mc.lookAt(mc.position.x+fw.x,mc.position.y-fw.y,mc.position.z+fw.z);mc.near=cam.near;mc.far=cam.far;mc.updateMatrixWorld();
    const P=mc.projectionMatrix.copy(cam.projectionMatrix),e=P.elements;e[9]*=-1;e[0]*=.93;e[5]*=.93;// a margin for the waves
    nr.normal.set(0,1,0);nr.constant=-(b.y-.03);nr.applyMatrix4(mc.matrixWorldInverse);cp.set(nr.normal.x,nr.normal.y,nr.normal.z,nr.constant);qq.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(qq));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;mc.projectionMatrixInverse.copy(P).invert();
    WU.uMV.value.copy(bias).multiply(P).multiply(mc.matrixWorldInverse);WU.uMI.value.copy(WU.uMV.value).invert();WU.uPx.value=h/(2*Math.tan(cam.fov*PI/360))*.93;
    hid.length=0;const p=cam.position;for(const o of S.children){if(!o.visible)continue;const n=o.name;if(o.isMesh&&(o.material.userData?.water||n==='nala')||n==='flora'||o.isSprite||o.userData.noMirror||o.userData.noRain&&!over.some(v=>v.o===o)||o.renderOrder>=1000&&n!=='sky'&&!(o.isPoints&&o.material.uniforms?.s))hide(o)}
    for(const o of b.cull)hide(o);if(W._cast)for(const a of W._cast.list)if(a.person&&(Math.hypot(a.x-p.x,a.z-p.z)>60||b.dist(a.x,a.z)>60))hide(a.person.object);
    // the drawn sun is left out, its glitter is worked out from the waves; lamp glows keep their size
    const sky=S.getObjectByName('sky')?.material?.uniforms?.uSunCol?.value,sx=sky?.x,sy=sky?.y,sz=sky?.z;if(sky)sky.multiplyScalar?.(.03);const pts=S.children.filter(o=>o.visible&&o.isPoints&&o.material.uniforms?.s).map(o=>[o.material.uniforms.s,o.material.uniforms.s.value]);for(const a of pts)a[0].value*=q.rt*.8;
    const au=S.matrixWorldAutoUpdate,sh=R.shadowMap.autoUpdate;busy=true;S.matrixWorldAutoUpdate=false;R.shadowMap.autoUpdate=false;if(b.trees)b.trees.visible=true;
    try{off(()=>{R.setRenderTarget(rt.mir);R.render(S,mc)});stat.calls=R.info.render.calls}finally{busy=false;S.matrixWorldAutoUpdate=au;R.shadowMap.autoUpdate=sh;if(b.trees)b.trees.visible=false;if(sky)sky.set?.(sx,sy,sz);for(const a of pts)a[0].value=a[1];for(const o of hid)o.visible=true}}
  const stat={calls:0,mirror:null},fr=new THREE.Frustum(),pm=new THREE.Matrix4(),st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};let tl=0;
  /** Runs right before the picture is drawn. */
  function frame(cam){if(!rt)return;const p=cam.position,t=W.elapsed,dt=Math.min(.1,Math.max(0,t-tl));tl=t;pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);let best=null,any=false,near=1e9;
    for(const b of bodies){if(!b.mesh)continue;const h=b.dist(p.x,p.z);b.d=Math.hypot(h,Math.max(0,p.y-b.y));if(b.flat){b.mesh.visible=b.d<130;near=Math.min(near,b.d);any=any||b.d<130;continue}near=Math.min(near,b.d);const z=b.q;if(z.live&&GL.getQueryParameter(z.o,GL.QUERY_RESULT_AVAILABLE)){z.vis=!!GL.getQueryParameter(z.o,GL.QUERY_RESULT);z.live=false}
      const see=b.mesh.visible&&fr.intersectsSphere(b.sph);if(see&&b.d<1400)any=true;if(see&&z.vis&&p.y>b.y+.04&&b.d<350&&(!best||b.d<best.d))best=b}
    if(!any)return;const sd=W.sunDir,L=W.sun;if(L){WU.uLd.value.copy(L.position).sub(L.target.position).normalize();const day=!!sd&&sd.y>-.052;WU.uGl.value.copy(day?sd:WU.uLd.value);WU.uGk.value=day?1:.22}WU.uWindA.value=(W.gust?.value??1)*.8+.25;
    const y=Math.max(0,WU.uGl.value.y),E=L?L.intensity:0;if(L)litU.value.set(L.color.r,L.color.g,L.color.b).multiplyScalar(E*(sd&&sd.y>0?1:0)*st(.03,.16,y)*(.035+.10*Math.pow(1-y,3)));
    for(const o of over){const b=bodies.find(b=>b.name===o.body);o.o.visible=E>.02&&!!b&&b.d<70&&(!sd||sd.y>.03)}
    if(wavT!==t){wavT=t;off(()=>{for(const a of wv)a.v.w=(a.p-a.w*t)%(2*PI);pass(wavM,rt.wav);if(near<70){for(const a of cv)a.v.w=(a.p-a.w*t)%(2*PI);pass(cauM,rt.cau,net)}})}
    if(best)mirror(cam,best);stat.mirror=best?.name||null;for(const b of bodies)if(b.u){const to=b===best?st(350,285,b.d):0;b.rf=test||!to?to:b.rf+(to-b.rf)*Math.min(1,dt*7);b.u.uRf.value=b.rf}}
  // ---------------------------------------------------------------- ripples and splashes
  const sim={body:null,x:0,z:0,acc:0,clear:true,live:[],foot:0,fish:3,seed:0},rq=rng(5),H=1/60;
  function tick(dt){if(!rt)return;const cam=W.camera,p=cam.position;let b=null,d=60;for(const q of bodies){if(q.flat||!q.mesh)continue;const e=Math.hypot(q.dist(p.x,p.z),Math.max(0,p.y-q.y));if(e<d){d=e;b=q}}
    WU.uRp.value.w=b?1:0;if(!b){sim.body=null;sim.live.length=0;return}if(sim.body!==b){sim.body=b;sim.clear=true;simU.tDep.value=b.dep||null;simU.uDq.value.copy(b.dq);simU.uC.value.w=b.round}
    const n=q.sim,dx=SIZE/n;let cx,cz;if(b.round){cx=b.x;cz=b.z}else{cam.getWorldDirection(fw);const l=Math.hypot(fw.x,fw.z)||1;cx=p.x+fw.x/l*13;cz=p.z+fw.z/l*13}cx=Math.round(cx/dx)*dx;cz=Math.round(cz/dx)*dx;if(Math.hypot(cx-sim.x,cz-sim.z)>SIZE)sim.clear=true;
    // the walker's feet, and now and then a fish that touches the surface
    const P=W.player?.pos;if(P&&P.y<b.y+.02&&b.wet(P.x,P.z)&&(W.player.speed||0)>.4){sim.foot-=dt;if(sim.foot<=0){sim.foot=.27;put(P.x,P.z,.42);spray(P.x,b.y,P.z,.25);W.audio?.play?.('splash',{pos:[P.x,b.y,P.z],vol:.08})}}
    sim.fish-=dt;if(sim.fish<0){sim.fish=2.2+rq()*4;const x=cx+(rq()-.5)*30,z=cz+(rq()-.5)*30;if(b.wet(x,z))put(x,z,.18+rq()*.22)}
    sim.acc=Math.min(sim.acc+dt,.1);let k=Math.floor(sim.acc/H+1e-6);if(!k&&!sim.clear)return;sim.acc-=k*H;
    off(()=>{if(sim.clear){sim.clear=false;for(const o of[rt.a,rt.b]){R.setRenderTarget(o);R.clear()}sim.x=cx;sim.z=cz}
      simU.uC.value.x=cx;simU.uC.value.y=cz;simU.uK.value=Math.min(.45,(.85*H/dx)**2);simU.uRn.value=W.weather.rain||0;
      for(let i=0;i<k;i++){simU.sh.value.set(i?0:(cx-sim.x)/SIZE,i?0:(cz-sim.z)/SIZE);const rad=Math.max(.17,dx*1.6);let c=0;for(let j=sim.live.length-1;j>=0;j--){const s=sim.live[j];s.t+=H;if(s.t>1.8){sim.live.splice(j,1);continue}if(c<NS)srcV[c++].set(s.x,s.z,rad*(.9+.35*s.s),s.s*.0052*Math.cos(s.t*9.6)*Math.exp(-s.t/.38))}
        if(b.jet)for(let j=0;j<3&&c<NS;j++){const t=W.elapsed+i*H;srcV[c++].set(b.jet[0]+Math.sin(t*3.1+j*2.1)*.55,b.jet[1]+Math.cos(t*2.7+j*2.1)*.55,rad*1.1,.0021*Math.sin(t*(8.3+j*2.3)+j*2))}
        while(c<NS)srcV[c++].w=0;simU.uSeed.value=(sim.seed=(sim.seed+1.618)%97);simU.t.value=rt.a.texture;pass(simM,rt.b);const s=rt.a;rt.a=rt.b;rt.b=s;sim.x=cx;sim.z=cz}});
    WU.tRip.value=rt.a.texture;WU.uRp.value.set(cx,cz,1/SIZE,1)}
  W.onUpdate(tick);
  const inside=(x,z)=>sim.body&&Math.max(Math.abs(x-sim.x),Math.abs(z-sim.z))<SIZE*.47;
  function put(x,z,s){sim.live.push({x,z,s,t:0});if(sim.live.length>NS)sim.live.shift()}
  // ---- drops thrown up by a splash
  const ND=120,dg=new THREE.BufferGeometry(),dp=new Float32Array(ND*3),dv=new Float32Array(ND*4).fill(-9);dg.setAttribute('position',new THREE.BufferAttribute(dp,3));dg.setAttribute('v',new THREE.BufferAttribute(dv,4));let dn=0,dT=-9;
  const drops=new THREE.Points(dg,new THREE.ShaderMaterial({uniforms:{uT:{value:0},uS:{value:600},uL:{value:new THREE.Color()}},transparent:true,depthWrite:false,vertexShader:'attribute vec4 v;uniform float uT,uS;varying float a;void main(){float t=uT-v.w;vec3 p=position+v.xyz*t;p.y-=4.9*t*t;a=t<0.||t>1.1||p.y<position.y-.01?0.:1.;vec4 m=viewMatrix*vec4(p,1.);gl_Position=a>0.?projectionMatrix*m:vec4(2.,2.,2.,1.);gl_PointSize=clamp(.021*uS/-m.z,1.2,9.);}',
    fragmentShader:'varying float a;uniform vec3 uL;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(uL,.7*smoothstep(1.,.3,r));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));drops.frustumCulled=false;drops.visible=false;drops.renderOrder=3;drops.raycast=()=>{};drops.userData.noRain=true;S.add(drops);
  function spray(x,y,z,s){const n=Math.round(6+14*s);for(let i=0;i<n;i++){const j=dn++%ND,a=rq()*6.283,o=.25+.75*rq();dp.set([x+Math.cos(a)*.06,y+.01,z+Math.sin(a)*.06],j*3);dv.set([Math.cos(a)*o*(.5+.5*s),(1+1.1*rq())*(.7+.75*Math.sqrt(s)),Math.sin(a)*o*(.5+.5*s),W.elapsed],j*4)}dg.attributes.position.needsUpdate=dg.attributes.v.needsUpdate=true;dT=W.elapsed;drops.visible=true}
  W.onUpdate(()=>{if(!drops.visible)return;if(W.elapsed-dT>1.3){drops.visible=false;return}const u=drops.material.uniforms,t=W.skyTone;u.uT.value=W.elapsed;u.uS.value=R.domElement.height/(2*Math.tan(W.camera.fov*PI/360));if(t)u.uL.value.setRGB(t.amb.r*.7+t.sun.r*.14*(W.sunE||0)+.02,t.amb.g*.7+t.sun.g*.14*(W.sunE||0)+.024,t.amb.b*.7+t.sun.b*.14*(W.sunE||0)+.03)});
  W.water={stat,sim,get pictures(){return rt},/** A stone, a fish, a foot: rings and thrown drops. strength about 0.3 .. 2 */splash(x,z,s=1){if(!rt||!inside(x,z)||!sim.body.wet(x,z))return false;put(x,z,s);if(s>=.5)spray(x,sim.body.y,z,s*.7);return true},ripple(x,z,s=.5){if(!rt||!inside(x,z)||!sim.body.wet(x,z))return false;put(x,z,s);return true},level(x,z){for(const b of bodies)if(b.wet(x,z))return b.y;return null}}}
