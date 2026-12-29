// Clouds with real volume: a layer of cumulus between about 1 and 3 km, marched through 3D noise and lit by the sun with light that scatters
// more than once, so that rims shine and bellies are dark. Marching is dear, so it is done a tile at a time into a picture of the whole sky
// (azimuth x height above the horizon) that the sky dome then reads: per frame that costs next to nothing, on every quality level.
// While the next picture is made, the last one drifts on with the wind; then the two are blended.
import * as THREE from 'three';
const V2=THREE.Vector2,V3=THREE.Vector3,V4=THREE.Vector4;
/** size of the picture, tiles, steps along the ray, steps towards the sun, tiles a frame */
const Q={low:{w:1024,h:256,tx:8,ty:4,n:30,l:3,k:1},med:{w:2048,h:512,tx:8,ty:8,n:44,l:4,k:1},high:{w:4096,h:1024,tx:16,ty:8,n:72,l:5,k:1},ultra:{w:4096,h:1024,tx:16,ty:8,n:104,l:6,k:1}};
export const BASE=1150,RAD=6371000;
/** Shared with the dome: where a direction lands in the picture, and where a cloud seen in that direction now was when the picture was made. */
export const SKYMAP=`
vec2 mSkyUv(vec3 d){return vec2(atan(d.z,d.x)*.15915494+.5,sqrt(max(asin(clamp(d.y,-1.,1.)),0.)*.63661977));}
vec3 mDrift(vec3 d,vec2 o){float k=(1.-d.y*d.y)/6371000.,t=2.*1700./(d.y+sqrt(d.y*d.y+3400.*k));vec2 p=d.xz*t-o;float r=max(length(p),1.);return normalize(vec3(p.x,1700.-r*r/12742000.,p.y));}
`;
const FRAG=`precision highp sampler3D;
varying vec2 v;uniform sampler3D tA,tB;uniform vec3 uL;uniform vec4 uK;/*cover, tall, wind x, wind z*/uniform vec2 uOff;uniform float uT,uSeed;
#define SIG .034
float gh(vec3 d,float t){return d.y*t+t*t*(1.-d.y*d.y)/(2.*${RAD}.);}
float reach(vec3 d,float H){return 2.*H/(d.y+sqrt(d.y*d.y+2.*H*(1.-d.y*d.y)/${RAD}.));}
// where clouds stand: wide patches with clear sky between them, and how high they grow
vec2 where(vec2 x){x+=uOff-uK.zw;float a=textureLod(tA,vec3(x*.0000330,.31),0.).r,b=textureLod(tA,vec3(x.yx*.000098+.4,.72),1.).r;float w=a*.62+b*.46;return vec2(clamp((w-1.06+uK.x*1.12)*2.6,0.,1.),smoothstep(.45,.95,b*.55+a*.5));}
float dens(vec3 p,float h,float lod,bool fine){vec2 w=where(p.xz);if(w.x<=.01)return 0.;
 float top=mix(420.,2300.,w.x*mix(.35,1.,w.y))*uK.y,f=(h-${BASE}.-90.*(w.y-.5))/top;if(f<=0.||f>=1.)return 0.;
 vec3 q=vec3(p.x-uK.z,h,p.z-uK.w);float s=textureLod(tA,q/vec3(4700.,3900.,4700.)+vec3(0.,uT*.00013,0.),lod).r;
 float prof=smoothstep(0.,.07,f)*pow(1.-f,.42),d=s-(1.-w.x*prof*.96);if(d<=0.)return 0.;
 if(fine){float e=textureLod(tB,q/830.+vec3(uT*.0006,-uT*.0011,0.),lod).r,e2=textureLod(tB,q/262.+vec3(.3,-uT*.002,.1),lod).r;e=mix(1.-e,e*.8,smoothstep(.0,.22,f))*.72+(1.-e2)*.28;/* wisps under the base, round billows above */d-=(1.-e)*0.+e*mix(.30,.20,f)*(1.-smoothstep(.25,.75,d));}
 return clamp(d*3.4,0.,1.)*mix(.55,1.,smoothstep(0.,.35,f));}
float hg(float g,float m){return(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);}
void main(){float el=v.y*v.y*1.5707963,az=(v.x-.5)*6.2831853;vec3 d=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));gl_FragColor=vec4(0.);if(uK.x<.02||el<.006)return;
 float t0=reach(d,${BASE}.-60.),t1=min(reach(d,${BASE}.+2450.*uK.y),t0+46000.),len=t1-t0;if(t0>95000.)return;
 float big=len/float(N)*1.9,ds=big,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uSeed),t=t0+big*j,T=1.,S=0.,A=0.,Z=0.,wz=0.;bool in_=false;int none=0;
 float mu=dot(d,uL),p0=mix(hg(.78,mu),hg(-.22,mu),.32),p1=mix(hg(.42,mu),hg(-.12,mu),.35),p2=mix(hg(.18,mu),1.,.4);p0=min(p0,9.);float lod=clamp(log2(max(t0/14000.,1.)),0.,3.);
 for(int i=0;i<N;i++){if(t>t1||T<.015)break;vec3 p=d*t;float h=gh(d,t),q=dens(p,h,lod,in_);
  if(q<=0.){if(in_){none++;if(none>4){in_=false;ds=big;}}t+=ds;continue;}
  if(!in_){in_=true;none=0;t-=ds*.85;ds=max(big*.28,24.);continue;}
  none=0;float tau=0.,s=0.,st=34.;for(int k=0;k<NL;k++){s+=st;vec3 l=p+uL*s;tau+=dens(l,h+uL.y*s+s*s/${2*RAD}.,lod+float(k)*.45,k<2)*st*1.35*SIG;st*=2.05;}
  // light that has turned once, a few times, many times
  float I=exp(-tau)*p0+.58*exp(-tau*.32)*p1+.34*exp(-tau*.085)*p2;I*=1.-.55*exp(-q*2.6)*(1.-smoothstep(.2,.95,mu));
  float f=clamp((h-${BASE}.)/(1500.*uK.y),0.,1.),amb=mix(.34,1.05,f)*mix(1.,.62,q)+.10*(1.-f),a=1.-exp(-q*SIG*ds),w=T*a;S+=w*I;A+=w*amb;Z+=w*t;wz+=w;T*=1.-a;t+=ds;}
 float al=1.-T;if(al<.004)return;al=min(al*1.015,1.);gl_FragColor=vec4(S,A,Z/60000.,al);}`;
const OFF=new V2(0,18000); // which part of the endless cloud field hangs over Bhopal
export default function clouds(W){
  const R=W.renderer,test=!!W.test,HF=THREE.HalfFloatType,o={type:HF,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,generateMipmaps:false};
  const vol=(n,cols,file)=>{const t=new THREE.Data3DTexture(new Uint8Array([90]),1,1,1);t.format=THREE.RedFormat;t.unpackAlignment=1;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.needsUpdate=true;
    t.ready=new Promise(ok=>new THREE.ImageLoader().load('tex/'+file,im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const s=g.getImageData(0,0,c.width,c.height).data,d=new Uint8Array(n*n*n),W4=c.width*4;
      for(let z=0,i=0;z<n;z++){const ox=z%cols*n*4,oy=(z/cols|0)*n;for(let y=0;y<n;y++){let k=(oy+y)*W4+ox;for(let x=0;x<n;x++,i++,k+=4)d[i]=s[k]}}t.dispose();t.image={data:d,width:n,height:n,depth:n};t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;t.ok=true;ok()},undefined,()=>ok()));return t};
  const tA=vol(128,16,'cloud_shape.webp'),tB=vol(64,8,'cloud_fine.webp');let ready=false;const loaded=Promise.all([tA.ready,tB.ready]).then(()=>{ready=!!(tA.ok&&tB.ok)});
  const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));tri.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
  const mk=(n,l)=>new THREE.ShaderMaterial({name:'clouds',uniforms:{tA:{value:tA},tB:{value:tB},uL:{value:new V3(0,1,0)},uK:{value:new V4()},uT:{value:0},uSeed:{value:0},uOff:{value:OFF}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:FRAG,depthTest:false,depthWrite:false,toneMapped:false,defines:{N:n,NL:l}});
  const mLo=mk(36,3),mesh=new THREE.Mesh(tri,mLo),sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);mesh.frustumCulled=false;sc.add(mesh);let mHi=null,q=null;
  const lo=new THREE.WebGLRenderTarget(512,128,o),hi=[null,null];lo.scissorTest=true;
  /** what the dome reads: the present picture, the one before, the quick small one; x = how far blended, y = present picture usable */
  const U={tC0:{value:lo.texture},tC1:{value:lo.texture},uCw:{value:new V4()},uCo:{value:new V4()}};
  const black=()=>{for(const t of[lo,...hi])if(t){const r=R.getRenderTarget(),c=R.getClearColor(new THREE.Color()),a=R.getClearAlpha();t.scissorTest=false;R.setClearColor(0,0);R.setRenderTarget(t);R.clear();R.setRenderTarget(r);R.setClearColor(c,a);t.scissorTest=true}};
  const WIND=[9.5,3.6]; // m/s, from the west-south-west
  const now={L:new V3(0,1,0),k:new V4(),t:0},mark=()=>({L:new V3(),c:-9,t:-1e9,g:0}),st=[mark(),mark(),mark()];
  const lay=(m,r)=>{m.uniforms.uL.value.copy(now.L);m.uniforms.uK.value.copy(now.k);m.uniforms.uT.value=now.t;r.L.copy(now.L);r.c=now.k.x;r.g=now.k.y;r.t=now.t};
  function draw(m,t,x,y,w,h){const r=R.getRenderTarget(),ac=R.autoClear;t.scissor.set(x,y,w,h);R.autoClear=false;mesh.material=m;R.setRenderTarget(t);R.render(sc,cam);R.setRenderTarget(r);R.autoClear=ac}
  let front=0,job=null,mix=1,have=false,age=0,done=null; // front: index of the good picture
  function quality(){q=Q[W.quality]||Q.med;mHi?.dispose();mHi=mk(q.n,q.l);for(let i=0;i<2;i++){hi[i]?.dispose();hi[i]=new THREE.WebGLRenderTarget(q.w,q.h,o);hi[i].scissorTest=true}have=false;job=null;mix=1;done=null;black();quick()}
  const quick=()=>{if(!ready||W.fxOff?.has('clouds'))return;lay(mLo,st[2]);draw(mLo,lo,0,0,512,128)};
  const tile=i=>{const w=q.w/q.tx,h=q.h/q.ty,x=i%q.tx,y=q.ty-1-(i/q.tx|0);draw(mHi,hi[1-front],x*w,y*h,w,h)};
  /** once a frame. L: where the light comes from, cover 0..1, tall: height factor, speed: how much faster than life */
  function tick(dt,L,cover,tall,speed,jump){now.t+=dt*speed;now.L.copy(L);now.k.set(cover,tall,(WIND[0]*now.t)%4e5,(WIND[1]*now.t)%4e5);if(!ready||!q)return;
    const s=st[2];if(jump||s.t<-1e8||s.L.angleTo(L)>.02||Math.abs(s.c-cover)>.04||!have&&now.t-s.t>8){const far=s.L.angleTo(L)>.05||Math.abs(s.c-cover)>.12||s.t<-1e8;quick();if(jump||far){have=false;job=null;mix=1}}
    if(test)return;
    if(!job&&mix>=1&&(!have||now.t-st[front].t>7||st[front].L.angleTo(L)>.004)){job={i:0};lay(mHi,st[1-front]);mHi.uniforms.uSeed.value=0}
    if(job){for(let k=0;k<q.k&&job.i<q.tx*q.ty;k++)tile(job.i++);if(job.i>=q.tx*q.ty){job=null;front=1-front;mix=have?0:1;have=true;U.uCw.value.w=0}}
    if(mix<1)mix=Math.min(1,mix+dt/2.5);show()}
  function show(){const a=have?st[front]:st[2],b=have&&mix<1?st[1-front]:a;U.tC0.value=(have?hi[front]:lo).texture;U.tC1.value=(have&&mix<1?hi[1-front]:have?hi[front]:lo).texture;const d=(s,i)=>WIND[i]*(now.t-s.t);U.uCo.value.set(d(a,0),d(a,1),d(b,0),d(b,1));U.uCw.value.set(mix,ready?1:0,0,0)}
  /** Test pictures: march what this camera sees, at full size, now. */
  const dv=new V3(),fw=new V3();function look(c){if(!ready||!q||W.fxOff?.has('clouds'))return;const s=st[front];if(!done||s.L.angleTo(now.L)>.002||Math.abs(s.c-now.k.x)>.01||Math.abs(now.t-s.t)>3||s.g!==now.k.y){done=new Set();front=0;lay(mHi,st[0])}
    c.updateMatrixWorld();c.getWorldDirection(fw);const ht=Math.tan(c.fov*Math.PI/360),r=Math.atan(ht*Math.hypot(1,c.aspect)),w=q.w/q.tx,h=q.h/q.ty;
    for(let y=0;y<q.ty;y++)for(let x=0;x<q.tx;x++){const i=y*q.tx+x;if(done.has(i))continue;let hit=false;for(let a=0;a<=4&&!hit;a++)for(let b=0;b<=4&&!hit;b++){const e=((y+b/4)/q.ty)**2*Math.PI/2,z=((x+a/4)/q.tx-.5)*2*Math.PI;dv.set(Math.cos(z)*Math.cos(e),Math.sin(e),Math.sin(z)*Math.cos(e));if(dv.angleTo(fw)<r+.05)hit=true}
      if(hit){done.add(i);draw(mHi,hi[0],x*w,y*h,w,h)}}
    have=true;mix=1;show()}
  return{U,OFF,quick,now,tick,look,quality,loaded,get ready(){return ready},lo}}
