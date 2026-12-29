// Monsoon: falling streaks, splashes and drifting mist banks. One draw call each, all moved on the graphics card.
// A small height picture taken from straight above tells every drop where the roof, tree or ground is, so it stays dry indoors.
import * as THREE from 'three';
import {FOG,FOG_GLSL} from './air.js';
export default function build(W,U){
  const S=W.scene,R=W.renderer,BOX=26,TOPN=192,TOPR=30,count=()=>W.quality==='low'?2200:W.quality==='med'?5000:9000;
  // ---- height from above
  const top=new THREE.WebGLRenderTarget(TOPN,TOPN,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),tc=new THREE.OrthographicCamera(-TOPR,TOPR,TOPR,-TOPR,1,140);tc.up.set(0,0,-1);
  const tm=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying float y;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p;y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying float y;uniform float b;void main(){gl_FragColor=vec4(y-b,0.,0.,1.);}',uniforms:{b:{value:0}}});
  const at={value:new THREE.Vector4(0,-1e3,0,TOPR)},last=new THREE.Vector3(1e9,0,0);let lastT=-9;const hide=[];
  function look(p){last.copy(p);lastT=W.elapsed;const g=W.terrain.height(p.x,p.z),b=Math.min(g,p.y)-20;tc.position.set(p.x,b+140,p.z);tc.lookAt(p.x,b,p.z);tc.updateMatrixWorld();tm.uniforms.b.value=b;at.value.set(p.x,b,p.z,TOPR);
    hide.length=0;S.traverse(o=>{if(o.visible&&(o.isPoints||o.isSprite||o.isLine||o.userData.noRain||o.name==='sky')){hide.push(o);o.visible=false}});const bf=S.onBeforeRender,rt=R.getRenderTarget(),sh=R.shadowMap.autoUpdate,cl=R.getClearColor(new THREE.Color()),ca=R.getClearAlpha();S.onBeforeRender=()=>{};R.shadowMap.autoUpdate=false;S.overrideMaterial=tm;
    R.setClearColor(0,1);R.setRenderTarget(top);R.clear();try{R.render(S,tc)}finally{S.overrideMaterial=null;R.setRenderTarget(rt);R.setClearColor(cl,ca);R.shadowMap.autoUpdate=sh;S.onBeforeRender=bf;for(const o of hide)o.visible=true}}
  const HG='uniform sampler2D uTop;uniform vec4 uAt;float roof(vec2 p){vec2 u=(p-uAt.xz)/(2.*uAt.w)+.5;u.y=1.-u.y;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return uAt.y;return uAt.y+texture2D(uTop,u).r;}float h(float n){return fract(sin(n*12.9898)*43758.5453);}\n';
  const uni={uTop:{value:top.texture},uAt:at,uT:{value:0},uC:{value:new THREE.Vector3()},uK:{value:0},uLit:{value:new THREE.Color()},mFog:{value:FOG},uWind:{value:new THREE.Vector2(1.6,.7)},uPx:{value:1}};
  // ---- streaks: thin quads, long side along the fall
  const quad=(n,geo)=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=i;g.setAttribute('id',new THREE.InstancedBufferAttribute(a,1));g.instanceCount=n;return g};
  const mk=(g,v,f,o=1003)=>{const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:uni,vertexShader:v,fragmentShader:f,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.renderOrder=o;m.visible=false;m.raycast=()=>{};m.userData.noRain=true;S.add(m);return m};
  const MAX=9000,drops=mk(quad(MAX),`attribute float id;varying float a;varying float x;uniform vec3 uC;uniform float uT,uK,uPx;uniform vec2 uWind;${HG}
   void main(){float s=9.+3.*h(id+.7);vec3 w=vec3(uWind.x,-s,uWind.y);vec3 p=vec3(h(id),h(id+.31),h(id+.63))*${BOX}.;p+=w*uT;p=mod(p-uC,${BOX}.)-${BOX/2}.+uC;float y0=roof(p.xz);a=p.y<y0?0.:1.;
    float d=distance(p,cameraPosition),len=.42+.35*h(id+.2);vec3 dir=normalize(w),side=normalize(cross(dir,p-cameraPosition));float wd=max(.0013,d*uPx*.55);
    a*=smoothstep(${BOX/2}.,${BOX/2-4}.,d)*smoothstep(.6,2.4,d)*min(1.,.0034/wd)*uK;x=position.y;vec4 m=viewMatrix*vec4(p+side*position.x*wd-dir*position.y*len,1.);gl_Position=a<=0.?vec4(2.,2.,2.,1.):projectionMatrix*m;}`,
   'varying float a,x;uniform vec3 uLit;void main(){gl_FragColor=vec4(uLit,a*.55*smoothstep(0.,.35,x)*smoothstep(1.,.5,x));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}');
  // ---- splashes: a small crown and a ring on whatever the rain hits
  const NS=1100,spl=mk(quad(NS),`attribute float id;varying vec2 q;varying float a,k,m0;uniform vec3 uC;uniform float uT,uK;${HG}
   void main(){float c=uT*2.1+h(id)*9.,n=floor(c);k=fract(c);vec2 r=vec2(h(id*1.7+n*.37),h(id*2.3+n*.71))-.5;vec2 p=uC.xz+r*17.;float y=roof(p);m0=step(.5,h(id+.9));q=vec2(position.x,position.y*2.-1.);
    vec3 v=vec3(p.x,y+.012,p.y);float d=distance(v,cameraPosition);a=uK*(1.-k)*smoothstep(9.5,5.,d)*step(uAt.y+.5,y);
    vec3 e=m0>.5?vec3(q.x,0.,q.y)*(.02+.09*k):vec3(0.);vec4 mv=viewMatrix*vec4(v+e,1.);if(m0<.5)mv.xyz+=vec3(q.x*.035,(q.y+.8)*(.03+.05*k),0.);gl_Position=a<=0.01?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`,
   'varying vec2 q;varying float a,k,m0;uniform vec3 uLit;void main(){float r=length(q),s=m0>.5?smoothstep(.22,.0,abs(r-.75)):smoothstep(1.,.0,r)*.8*step(.2,fract(atan(q.x,q.y)*2.2));gl_FragColor=vec4(uLit*1.1,a*s*.55);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}');spl.renderOrder=1002;
  // ---- mist banks: big soft cards that drift over the trees, seen best from the air
  const NM=26,bank=mk(quad(NM),`attribute float id;varying vec2 q;varying float a,s;uniform vec3 uC;uniform float uT,uK;varying vec3 vw;float h(float n){return fract(sin(n*12.9898)*43758.5453);}
   void main(){s=h(id+.4);vec2 p=(vec2(h(id),h(id+.5))-.5)*1900.+vec2(uT*2.6,uT*1.1)*(.6+s*.8);p=mod(p-uC.xz+950.,1900.)-950.+uC.xz;float sz=110.+150.*s;vec3 c=vec3(p.x,558.+34.*h(id+.8)+sz*.10,p.y);q=vec2(position.x,position.y*2.-1.);vec4 m=viewMatrix*vec4(c,1.);float d=length(m.xyz);m.xy+=q*vec2(sz,sz*.42);a=uK*smoothstep(70.,260.,d)*smoothstep(1000.,650.,distance(p,uC.xz));vw=c-cameraPosition;gl_Position=a<=0.?vec4(2.,2.,2.,1.):projectionMatrix*m;}`,
   `varying vec2 q;varying float a,s;varying vec3 vw;uniform float uT;uniform sampler2D uNoise;${FOG_GLSL}void main(){float r=length(q);vec2 u=q*vec2(.21,.10)+s*7.;float n=texture2D(uNoise,u+uT*.0011).r*.62+texture2D(uNoise,u*2.7-uT*.0017).b*.5;float k=smoothstep(.38,.92,n+.42*(1.-r))*smoothstep(1.,.35,r);vec4 f=mFogAt(vw,cameraPosition);gl_FragColor=vec4(mix(mFog[5].rgb*1.06,f.rgb,f.a*.6),a*k*.62);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,1001);bank.material.uniforms={...uni,uK:{value:0},uNoise:U.uNoise};
  for(const m of[drops,spl,bank])m.onBeforeRender=(r,s,c)=>uni.uC.value.copy(c.position);
  let bolt=0,next=14;
  return{look(){if(drops.visible)look(W.camera.position)},quality(){drops.geometry.instanceCount=count()},
    tick(dt,A){const on=A.rain>.02,p=W.camera.position;uni.uT.value=W.elapsed%3600;drops.visible=spl.visible=on;bank.visible=A.mist>1/900;
      if(on||bank.visible){uni.uC.value.copy(p);const t=W.skyTone,f=W.skyTone.up;uni.uLit.value.setRGB(t.amb.r*.5+f*.75+.02*W.night,t.amb.g*.5+f*.76+.026*W.night,t.amb.b*.5+f*.78+.038*W.night);uni.uPx.value=2*Math.tan(W.camera.fov*Math.PI/360)/Math.max(200,R.domElement.height)}
      if(on){uni.uK.value=A.rain;if(drops.geometry.instanceCount!==count())drops.geometry.instanceCount=count();if(last.distanceToSquared(p)>36||W.elapsed-lastT>8)look(p);
        // far lightning now and then
        next-=dt;if(next<0&&A.rain>.8){next=16+34*Math.abs(Math.sin(W.elapsed*7.3));bolt=.55;const far=1.2+2.4*Math.abs(Math.sin(W.elapsed*3.1));setTimeout(()=>W.audio?.play?.('thunder'),far*1000)}}
      if(bolt>0){bolt-=dt;const b=Math.max(0,bolt);U.uFlash.value=(Math.sin(b*60)>.1?1:.25)*b*1.1;W.hemi.intensity*=1+U.uFlash.value*2.2}else U.uFlash.value=0;
      if(bank.visible)bank.material.uniforms.uK.value=Math.min(1,A.mist*210)*(A.rain>.5?.35:1)}}}
