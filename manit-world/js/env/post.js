// Picture finishing. 'low' draws straight to the screen with the same film look (ACES, in air.js).
//  med    shading in corners (from depth, half resolution), reflections in wet ground, glow, the eye getting used to light and dark, colour grading, vignette
//  high   + light thrown back by lit things near by, many frames joined into one (smooth edges), light shafts, height mist, hot air, steam and smoke,
//           bokeh blur when asked for or while talking, motion blur of the camera and of single things, fine film grain
//  ultra  + more samples everywhere, mist marched through the shadow maps
// Every extra runs through fx(): if its shader does not work on a machine, only that effect goes off (W.fxOff) and the rest goes on.
// W.post.dof = {on, focus:'centre'|'player'|metres, aperture: lens opening in metres, talk: metres to the person you talk to, or 0}. Photo mode and "Cinematic focus" use it.
import * as THREE from 'three';
import {AO,AO_BLUR,TAA,LUM,EYE,DEPTH,IGN,noise3,RAY_MASK,RAY_MARCH,FOG_MARCH,FOG_BLUR,FOG_UP,FOG_FAST,HEAT,DOF_FOCUS,DOF_PRE,DOF_GATHER,DOF_MIX,COC,VEL_CAM,VEL_MAX,BLUR,movers} from './fx.js';
const VERT='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
/** Names of effects that failed on this machine. Material shaders carry a mark like \/*fx:pom*\/ so that a failure can be traced to them. */
export function guard(W){if(W.fxOff)return W.fxOff;const off=W.fxOff=new Set();off.now=null;W.renderer.debug.onShaderError=(gl,pr,vs,fs)=>{const src=gl.getShaderSource(fs)||'',tag=off.now?[off.now]:[...src.matchAll(/\/\*fx:(\w+)\*\//g)].map(m=>m[1]),log=[gl.getProgramInfoLog(pr),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].map(t=>(t||'').trim().slice(0,400)).join(' | ');
    if(tag.length){for(const t of tag)off.add(t);console.warn('effect switched off: '+tag.join()+' '+log);if(!off.now)setTimeout(()=>W.emit('fx'),0)}else console.error('shader',log)};return off}
export default function build(W){
  const R=W.renderer,ultra=W.quality==='ultra',hi=ultra||W.quality==='high',off=guard(W),HF=THREE.HalfFloatType,cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),tri=new THREE.BufferGeometry();
  tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));tri.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
  const mesh=new THREE.Mesh(tri);mesh.frustumCulled=false;const sc=new THREE.Scene();sc.add(mesh);sc.matrixWorldAutoUpdate=false;
  const mk=(f,u,d={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VERT,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false,defines:d});
  const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{depthBuffer:false,type:HF,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,...o});
  const main=rt(4,4,{depthBuffer:true,samples:4});main.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);main.depthTexture.minFilter=main.depthTexture.magFilter=THREE.NearestFilter;
  const aoA=rt(4,4),aoB=rt(4,4),refl=rt(4,4),LV=hi?6:5,glow=Array.from({length:LV},()=>rt(4,4)),up=Array.from({length:LV-1},()=>rt(4,4));
  const P={value:new THREE.Vector4()},NF={value:new THREE.Vector2()},D={value:main.depthTexture},px={value:new THREE.Vector2()};
  const ao=mk(AO,{tDepth:D,uP:P,uNF:NF,px,t:{value:main.texture},uR:{value:3.2},uFr:{value:0}},{SL:ultra?3:hi?2:1,ST:ultra?7:hi?5:4,...(hi?{GI:1}:{})});
  // reflections in wet roads, puddles, polished floors and the lake: they are level, so the mirror direction is known
  const ssr=mk(`${DEPTH}varying vec2 v;uniform sampler2D t;uniform mat3 uV;uniform float uT,uRain;uniform vec3 uCam;
  vec2 pj(vec3 p){return (p.xy/(-p.z*uP.xy)-uP.zw)*.5+.5;}
  void main(){float m=1.-texture2D(t,v).a;gl_FragColor=vec4(0.);if(m<.03)return;float z=lz(v);if(z>700.)return;vec3 p=vp(v,z),e=normalize(p),w=p*uV+uCam;vec3 n=vec3(0.,1.,0.);float rk=.006+.03*uRain;n.x+=rk*(sin(w.x*7.1+uT*3.)+sin(w.z*11.3-uT*4.1+w.x*3.));n.z+=rk*(sin(w.z*8.3-uT*3.4)+sin(w.x*12.7+uT*4.4+w.z*2.));n=uV*normalize(n);
   vec3 r=reflect(e,n);if(r.z>.35)return;float F=.03+.97*pow(1.-max(dot(-e,n),0.),5.);float s=.12+z*.012,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),d=s*(.4+j),pd=0.;vec2 hit=vec2(-1.);
   for(int i=0;i<NS;i++){vec3 q=p+r*d;if(q.z>-.15)break;vec2 u=pj(q);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float g=lz(u),k=-q.z-g;if(k>0.&&g>z*.35){if(k<(d-pd)*1.6+.25){float a=pd,b=d;for(int c=0;c<5;c++){float h=(a+b)*.5;vec3 o=p+r*h;if(-o.z>lz(pj(o)))b=h;else a=h;}hit=pj(p+r*b);}break;}pd=d;d+=s;s*=GROW;}
   if(hit.x<0.)return;vec2 ed=smoothstep(vec2(0.),vec2(.06),hit)*smoothstep(vec2(1.),vec2(.94),hit);gl_FragColor=vec4(min(texture2D(t,hit).rgb,vec3(4.)),1.)*clamp(m*F*1.7,0.,1.)*ed.x*ed.y;}`,
   {tDepth:D,uP:P,uNF:NF,t:{value:main.texture},uV:{value:new THREE.Matrix3()},uT:{value:0},uRain:{value:0},uCam:{value:new THREE.Vector3()}},{NS:hi?34:20,GROW:hi?'1.10':'1.19'});
  const blur=mk(AO_BLUR,{tDepth:D,uP:P,uNF:NF,t:{value:null},d:{value:new THREE.Vector2()}});
  const down=mk(`uniform sampler2D t;uniform vec2 d;uniform float th;varying vec2 v;vec3 g(vec2 o){vec3 c=min(texture2D(t,v+o*d).rgb,vec3(26.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.6,l)/(1.+l*.10);}return c;}
  void main(){gl_FragColor=vec4(g(vec2(0.))*.25+(g(vec2(1.,1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.))+g(vec2(-1.,-1.)))*.1875,1.);}`,{t:{value:null},d:{value:new THREE.Vector2()},th:{value:0}});
  const rise=mk(`uniform sampler2D t,b;uniform vec2 d;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,v+vec2(i,j)*d).rgb*(i==0?2.:1.)*(j==0?2.:1.)/16.;gl_FragColor=vec4(texture2D(b,v).rgb+c*.9,1.);}`,{t:{value:null},b:{value:null},d:{value:new THREE.Vector2()}});
  // ---- shared by the extra passes
  const X={tDepth:D,uP:P,uNF:NF,px,uV:ssr.uniforms.uV,uCam:ssr.uniforms.uCam,uT:ssr.uniforms.uT,tN:{value:null},uAsp:{value:1},
    uSunC:{value:new THREE.Vector3()},uAmb:{value:new THREE.Vector3()},uLd:{value:new THREE.Vector3(0,1,0)},uF:{value:new THREE.Vector4()},uG:{value:new THREE.Vector4(530,.8,170,1)},
    tF:{value:null},fa:{value:new THREE.Vector2(1,1)},uHasF:{value:0},tY:{value:null},uRay:{value:new THREE.Vector3()},tS:{value:null},uSmoke:{value:0},uHot:{value:[0,1,2].map(()=>new THREE.Vector4())},uHeat:{value:new THREE.Vector2()},tMask:{value:null},uMask:{value:new THREE.Vector4(0,0,1,1)}};
  if(hi)X.tN.value=noise3();
  const FU={t:{value:main.texture},tA:{value:aoA.texture},tG:{value:up[0].texture},tR:{value:refl.texture},uRefl:{value:1},ha:{value:new THREE.Vector2()},uGlow:{value:.05},uAO:{value:.95},uVig:{value:.20},uSharp:{value:.35},uExp:{value:1},tE:{value:null},uGr:{value:new THREE.Vector4(1,1,0,0)},uGrain:{value:0}};
  // what the lens sees: scene, contact shading, reflections, then the air in front of it
  const LIT=`${DEPTH}uniform sampler2D t,tA,tR;uniform float uRefl,uExp,uAO,uSharp;uniform vec2 ha,px;
#ifdef FX
uniform mat3 uV;uniform vec3 uCam;uniform float uT;uniform sampler3D tN;uniform sampler2D tY,tS;uniform vec3 uRay;uniform float uSmoke,uHasF;
${HEAT}
#ifdef VOL
${FOG_UP}
#else
${FOG_FAST}
#endif
#endif
vec3 lit(vec2 v){
   #ifdef FX
   if(uHeat.x+uHeat.y>0.)v+=heat(v);
   #endif
   vec3 c=texture2D(t,v).rgb;
   #ifdef SHARP
   vec3 m=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25;vec3 q=c-m;float lm=max(dot(c,vec3(.3333)),.02);c=max(c+q*uSharp*(1./(1.+8.*dot(abs(q),vec3(.3333))/lm)),0.);
   #endif
   if(uRefl>0.&&texture2D(t,v).a<.97){vec4 r=texture2D(tR,v);if(r.a>0.)c=mix(c,r.rgb/max(r.a,.001)*step(.001,r.a),r.a);}
   float z=lz(v),w=0.;vec4 s=vec4(0.);vec2 f=v/ha-.5,b=floor(f),e=f-b;
   for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 u=(b+vec2(i,j)+.5)*ha;float k=((i==0?1.-e.x:e.x)*(j==0?1.-e.y:e.y)+.01)*exp(-min(abs(lz(u)-z)*24./(z+.3),30.))+1e-5;s+=texture2D(tA,u)*k;w+=k;}
   s/=w;float l=dot(c,vec3(.2126,.7152,.0722))*uExp,o=mix(1.,s.a,uAO*mix(1.,.42,smoothstep(.30,1.1,l)));
   // corners go dark but keep the colour of the thing; light from sunlit neighbours comes back in
   vec3 al=c/max(max(c.r,max(c.g,c.b)),1e-4)*.62;c*=mix(vec3(o),vec3(1.),al*.42*(1.-o));
   #ifdef SHARP
   c+=s.rgb*al*.85;
   #endif
   #ifdef FX
   if(uSmoke>0.){vec4 k=texture2D(tS,v);c=c*(1.-k.a)+k.rgb;}
   if(uHasF>0.){
   #ifdef VOL
   vec4 k=fogUp(v,z);
   #else
   vec4 k=fogFast(v,z);
   #endif
   c=c*k.a+k.rgb;}
   if(uRay.x>0.)c+=uRay*texture2D(tY,v).r*(1.-exp(-z*.017))*(z>900.?.5:1.);
   #endif
   return c;}
`;
  const FD={...(hi?{SHARP:1,FX:1}:{}),...(hi?{VOL:1}:{})},END=`varying vec2 v;uniform sampler2D tG,tE;uniform float uGlow,uVig,uGrain;uniform vec4 uGr;/*colour, contrast, teal in the shadows and warm lights, 0*/
  #include <common>
  void main(){vec3 c=SRC;c+=texture2D(tG,v).rgb*uGlow;c=toneMapping(c*texture2D(tE,vec2(.5)).r);vec2 z=(v-.5)*vec2(1.,.82);c*=1.-uVig*smoothstep(.12,.62,dot(z,z)*2.);
   // grading, in the scale the eye sees: a soft S curve, cool shadows and warm lights, whites stay white
   c=sqrt(max(c,0.));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uGr.x);vec3 q=c*c*(3.-2.*c);c=mix(c,q,uGr.y);float sh=(1.-l)*(1.-l)*smoothstep(0.,.10,l),hl=smoothstep(.35,.75,l)*smoothstep(1.,.82,l);c+=uGr.z*(sh*vec3(-.022,.006,.026)+hl*vec3(.026,.006,-.026));
   if(uGrain>0.){vec2 g=gl_FragCoord.xy+vec2(uGr.w*37.,uGr.w*17.);float n=fract(sin(dot(g,vec2(12.9898,78.233)))*43758.5453)+fract(sin(dot(g,vec2(39.346,11.135)))*24634.6345)-1.;c+=n*uGrain*(1.-.6*l);}
   c=max(c,0.);c*=c;gl_FragColor=linearToOutputTexel(vec4(c,1.));gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;}`;
  let FX=hi&&!off.has('final');const lazy={},make=(k,f)=>lazy[k]||(lazy[k]=f());
  // straight to the screen, or in steps when a blur has to come in between
  const finD=()=>make('fin'+FX,()=>{const m=mk(LIT+END.replace('SRC','lit(v)'),{...X,...FU},FX?FD:hi?{SHARP:1}:{});m.toneMapped=true;return m}),fin=finD();
  const comp=()=>make('comp'+FX,()=>mk(LIT+'varying vec2 v;void main(){gl_FragColor=vec4(lit(v),1.);}',{...X,...FU},FX?FD:hi?{SHARP:1}:{})),finP=()=>make('finP',()=>{const m=mk('uniform sampler2D tI;uniform vec2 px;uniform float uCas;\nvec3 src(vec2 v){vec3 c=texture2D(tI,v).rgb;if(uCas<=0.)return c;vec3 a=texture2D(tI,v+vec2(px.x,0.)).rgb,b=texture2D(tI,v-vec2(px.x,0.)).rgb,d=texture2D(tI,v+vec2(0.,px.y)).rgb,e=texture2D(tI,v-vec2(0.,px.y)).rgb,lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));vec3 k=(a+b+d+e)*.25;return clamp(c+(c-k)*uCas,lo*.8,hi*1.15);}\n'+END.replace('SRC','src(v)'),{...FU,px,uCas:{value:0},tI:{value:null}});m.toneMapped=true;return m});
  /** the full picture with all its layers; if that shader fails the plain one is used from then on */
  const full=(f,t)=>{if(FX)off.now='final';pass(f(),t);off.now=null;if(FX&&off.has('final')){FX=false;pass(f(),t)}};
  const work=i=>make('work'+i,()=>rt(main.width,main.height)),small=(k,d,o)=>make('rt'+k,()=>{const t=rt(4,4,o);t.div=d;t.setSize(Math.ceil(main.width/d),Math.ceil(main.height/d));return t});
  const pass=(m,t)=>{mesh.material=m;R.setRenderTarget(t);R.render(sc,cam)};const buf=new THREE.Vector2(),CC=new THREE.Color();
  function setSize(){R.getDrawingBufferSize(buf);const w=Math.max(8,buf.x),h=Math.max(8,buf.y),a=Math.ceil(w/2),b=Math.ceil(h/2);main.setSize(w,h);aoA.setSize(a,b);aoB.setSize(a,b);refl.setSize(a,b);glow.forEach((g,i)=>g.setSize(Math.max(2,w>>i+2),Math.max(2,h>>i+2)));up.forEach((g,i)=>g.setSize(Math.max(2,w>>i+2),Math.max(2,h>>i+2)));px.value.set(1/w,1/h);FU.ha.value.set(1/a,1/b);X.uAsp.value=w/h;joined=0;for(const k in lazy)if(lazy[k].isWebGLRenderTarget&&!lazy[k].keep)lazy[k].setSize(k.startsWith('work')?w:Math.ceil(w/lazy[k].div),k.startsWith('work')?h:Math.ceil(h/lazy[k].div))}
  /** Run one extra effect. A failure switches off that effect only. */
  function fx(name,f){if(off.has(name))return false;off.now=name;try{return f()}catch(e){off.add(name);console.warn('effect switched off: '+name,e.message);return false}finally{off.now=null}}
  const V4=new THREE.Vector4(),VP=new THREE.Matrix4(),dofS=W.dof||(W.dof={on:false,focus:'centre',aperture:.05}),DU={tO:{value:null},uK:{value:0},uMx:{value:20}};let ping=0,first=true;
  // light shafts, only while the sun is in the picture or just outside it
  function shafts(c){const A=W.air;if(!A||A.ray<.004)return;V4.set(A.sd.x,A.sd.y,A.sd.z,0).applyMatrix4(c.matrixWorldInverse);const z=-V4.z;if(z<.12)return;const e=c.projectionMatrix.elements,x=V4.x*e[0]/z-e[8],y=V4.y*e[5]/z-e[9],out=Math.max(Math.abs(x),Math.abs(y)),k=A.ray*Math.min(1,Math.max(0,(2.1-out)/.95))*Math.min(1,(z-.12)*4);if(k<.004)return;
    const a=small('ray0',4),b=small('ray1',4),m=make('rayM',()=>mk(RAY_MASK,{tDepth:D,uP:P,uNF:NF,px,t:FU.t,uS:{value:new THREE.Vector4()}})),r1=make('ray1m',()=>mk(RAY_MARCH,{t:{value:null},uS:m.uniforms.uS,uSpan:{value:.94}},{N:28,DEC:'.965'})),r2=make('ray2m',()=>mk(RAY_MARCH,{t:{value:null},uS:m.uniforms.uS,uSpan:{value:.94/28*1.5}},{N:6,DEC:'1.'}));
    m.uniforms.uS.value.set(x*.5+.5,y*.5+.5,X.uAsp.value,0);pass(m,a);r1.uniforms.t.value=a.texture;pass(r1,b);r2.uniforms.t.value=b.texture;pass(r2,a);X.tY.value=a.texture;X.uRay.value.copy(A.sunC).multiplyScalar(k*1.7);return true}
  // the air: marched on ultra, in one step on high
  function mist(){const A=W.air;if(!A)return;X.uSunC.value.copy(A.sunC);X.uAmb.value.copy(A.amb);X.uLd.value.copy(A.ld);X.uF.value.copy(A.F);X.uG.value.copy(A.G);const[s0,s1,s2]=W.sunMaps;if(!s0.shadow.map||!s1.shadow.map||ultra&&!s2.shadow.map)return;const a=small('fog0',4),b=small('fog1',4),m=make('fogM',()=>mk(FOG_MARCH,{...X,tS0:{value:null},tS1:{value:null},tS2:{value:null},uM0:{value:s0.shadow.matrix},uM1:{value:s1.shadow.matrix},uM2:{value:s2.shadow.matrix}},{N:ultra?18:11,...(ultra?{MID:1}:{})})),q=make('fogB',()=>mk(FOG_BLUR,{tDepth:D,uP:P,uNF:NF,t:{value:null},d:{value:new THREE.Vector2()}}));
    m.uniforms.tS0.value=s0.shadow.map.depthTexture;m.uniforms.tS1.value=s1.shadow.map.depthTexture;if(ultra)m.uniforms.tS2.value=s2.shadow.map.depthTexture;pass(m,a);q.uniforms.t.value=a.texture;q.uniforms.d.value.set(1/a.width,1/a.height);pass(q,b);X.tF.value=b.texture;X.fa.value.set(1/b.width,1/b.height);X.uHasF.value=1;return true}
  function steam(c){const S=W.smoke;if(!S)return;S.look(c);const h=S.hot;let n=0;for(let i=0;i<3;i++){const q=X.uHot.value[i],e=h[i];q.w=0;if(!e)continue;V4.set(e[0],e[1],e[2],1).applyMatrix4(c.matrixWorldInverse);const z=-V4.z;if(z<.4||z>16)continue;const p=c.projectionMatrix.elements;q.set((V4.x*p[0]/z-p[8])*.5+.5,(V4.y*p[5]/z-p[9])*.5+.5,e[3]*p[5]/z*.5,z);n=Math.max(n,Math.min(1,(16-z)/5))}
    const road=W.landMask&&W.air?W.air.heat:0;if(n||road>.02){X.uHeat.value.set(n,road);if(W.landMask){X.tMask.value=W.landMask.tex;X.uMask.value.copy(W.landMask.box)}}
    if(!S.active)return;const t=small('smoke',2),a=S.uniforms;a.tDepth.value=D.value;a.uP.value=P.value;a.uNF.value=NF.value;a.uPx.value.set(1/t.width,1/t.height);R.setRenderTarget(t);R.setClearColor(0,0);R.clear();R.render(S.scene,c);R.setClearColor(CC,1);X.tS.value=t.texture;X.uSmoke.value=1;return true}
  // bokeh: half resolution, distance in focus is kept in one pixel so that nothing has to be read back
  function bokeh(c,src,cine){const o=make('foc0',()=>one()),o2=make('foc1',()=>one()),m=make('dofF',()=>mk(DOF_FOCUS,{tDepth:D,uP:P,uNF:NF,tO:{value:null},uFo:{value:new THREE.Vector2()}})),pr=make('dofP',()=>mk(DOF_PRE,{tDepth:D,uP:P,uNF:NF,px,t:{value:null},...DU})),g=make('dofG',()=>mk(DOF_GATHER,{t:{value:null},px:{value:new THREE.Vector2()},uR:{value:8}},{N:ultra?52:36})),x=make('dofX',()=>mk(DOF_MIX,{tDepth:D,uP:P,uNF:NF,t:{value:null},tB:{value:null},px:{value:new THREE.Vector2()},...DU}));
    const f=cine==='talk'?dofS.talk:cine?'player':dofS.focus,pl=W.player;let F=0;if(typeof f==='number')F=f;else if(f==='player'&&pl.avatar?.object.visible){V4.set(pl.pos.x,pl.pos.y+1.2,pl.pos.z,1).applyMatrix4(c.matrixWorldInverse);F=V4.z<-.6?-V4.z:0}
    const A=ping?o:o2,B=ping?o2:o;ping=1-ping;m.uniforms.tO.value=A.texture;m.uniforms.uFo.value.set(F,first||W.test?1:.14);first=false;pass(m,B);DU.tO.value=B.texture;DU.uK.value=(cine==='talk'?.030:cine?.034:dofS.aperture)/(2*P.value.y)*main.height*.5;DU.uMx.value=main.height*.024;
    const h=small('dof0',2),h2=small('dof1',2);pr.uniforms.t.value=src.texture;pass(pr,h);g.uniforms.t.value=h.texture;g.uniforms.px.value.set(1/h.width,1/h.height);g.uniforms.uR.value=Math.min(DU.uMx.value*.5,Math.max(1.5,DU.uK.value*.30));pass(g,h2);const t=src===work(0)?work(1):work(0);x.uniforms.t.value=src.texture;x.uniforms.tB.value=h2.texture;x.uniforms.px.value.set(1/h.width,1/h.height);pass(x,t);return t}
  const one=()=>{const t=rt(1,1,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});t.keep=true;return t};
  // motion blur: how far did every pixel travel since the last picture
  const MU={uCVP:{value:new THREE.Matrix4()},uPVP:{value:new THREE.Matrix4()},uSh:{value:new THREE.Vector2()}},calm=matchMedia('(prefers-reduced-motion:reduce)');let mov=null,had=false,lastT=0;
  function speed(c){if(!hi||off.has('motion')||calm.matches||W.ui?.settings?.mblur===false||W.ui?.photo){had=false;return false}mov=mov||movers(W,{tDepth:D,uP:P,uNF:NF,...MU});VP.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
    const now=performance.now(),dt=W.test?1/30:Math.min(.1,Math.max(.004,(now-lastT)/1000)),jump=!had;lastT=now;MU.uCVP.value.copy(VP);if(jump)MU.uPVP.value.copy(VP);let d=0;const a=VP.elements,b=MU.uPVP.value.elements;for(let i=0;i<16;i++)d+=Math.abs(a[i]-b[i])/(i>11?40:1);had=true;const k=Math.min(1,.0125/dt);MU.uSh.value.set(k*.62,k);const cam=d>.0009&&d<6;if(d>=6)MU.uPVP.value.copy(VP);return mov.look(cam)||cam}
  function motion(src){const vel=small('vel',2),mx=small('velm',18),a=make('velC',()=>mk(VEL_CAM,{tDepth:D,uP:P,uNF:NF,uV:X.uV,uCam:X.uCam,...MU})),b=make('velX',()=>mk(VEL_MAX,{t:{value:null},d:{value:new THREE.Vector2()}})),g=make('blur',()=>mk(BLUR,{tDepth:D,uP:P,uNF:NF,t:{value:null},tV:{value:null},tM:{value:null},uRes:{value:new THREE.Vector2()},uTile:{value:new THREE.Vector2()}},{N:ultra?11:7}));
    pass(a,vel);if(mov.count){const ac=R.autoClear;R.autoClear=false;R.setRenderTarget(vel);R.render(mov.scene,W.camera);R.autoClear=ac}b.uniforms.t.value=vel.texture;b.uniforms.d.value.set(.5/mx.width,.5/mx.height);pass(b,mx);const t=src===work(0)?work(1):work(0);g.uniforms.t.value=src.texture;g.uniforms.tV.value=vel.texture;g.uniforms.tM.value=mx.texture;g.uniforms.uRes.value.set(main.width,main.height);g.uniforms.uTile.value.set(1/mx.width,1/mx.height);pass(g,t);return t}
  // ---- smooth edges: the picture is shifted by a part of a pixel every frame, and the frames are joined
  const HALTON=Array.from({length:8},(_,i)=>{const h=b=>{let f=1,r=0,k=i+1;while(k){f/=b;r+=f*(k%b);k=Math.floor(k/b)}return r-.5};return[h(2),h(3)]}),TU={uCVP:{value:new THREE.Matrix4()},uPVP:{value:new THREE.Matrix4()},uA:{value:new THREE.Vector2(.08,1)}},jw=new THREE.Vector3(),jq=new THREE.Quaternion();let frame=0,joined=0,tEl=-1;
  function join(c,src){const a=work('h0'),b=work('h1'),m=make('taa',()=>mk(TAA,{tDepth:D,uP:P,uNF:NF,px,uV:X.uV,uCam:X.uCam,t:{value:null},tH:{value:null},...TU})),o=frame&1?a:b,h=frame&1?b:a,pm=TU.uPVP.value.elements,cm=TU.uCVP.value.elements;
    let d=0;for(let i=0;i<16;i++)d+=Math.abs(pm[i]-cm[i])/(i>11?40:1);if(d>5||joined<1){joined=0}joined++;TU.uA.value.set(W.test?1/joined:Math.max(.075,1/joined),joined===1?1:0);m.uniforms.t.value=src.texture;m.uniforms.tH.value=h.texture;pass(m,o);return o}
  /** Mean brightness and what the eye makes of it, kept on the graphics card in one pixel. */
  let eye=0;function look(src){const l=make('rtlum',()=>{const t=rt(16,16);t.keep=true;return t}),a=make('eye0',()=>one()),b=make('eye1',()=>one()),m1=make('lumM',()=>mk(LUM,{t:{value:null}})),m2=make('eyeM',()=>mk(EYE,{t:{value:l.texture},tO:{value:null},uE:{value:new THREE.Vector4()}})),o=eye?a:b,n=eye?b:a,now=W.elapsed,dt=Math.min(.2,Math.max(0,now-tEl));
    if(lazy.eyeOn!==1){lazy.eyeOn=1;R.setRenderTarget(a);R.setClearColor(0,0);R.clear();R.setRenderTarget(b);R.clear();R.setClearColor(CC,1);tEl=-1}eye=1-eye;const first=tEl<0||W.test;tEl=now;m1.uniforms.t.value=src.texture;pass(m1,l);m2.uniforms.tO.value=o.texture;m2.uniforms.uE.value.set(R.toneMappingExposure,W.eyeKey??.17,first?1:1-Math.exp(-dt*1.5),0);pass(m2,n);FU.tE.value=n.texture}
  const white=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true;
  function render(){const c=W.camera,info=R.info,ar=info.autoReset;R.getDrawingBufferSize(buf);if(main.width!==Math.max(8,buf.x)||main.height!==Math.max(8,buf.y))setSize();
    info.reset();info.autoReset=false;R.getClearColor(CC);const ca=R.getClearAlpha();R.setClearColor(CC,1);const sh=R.shadowMap.autoUpdate,e=c.projectionMatrix.elements,taa=hi&&!off.has('join'),e8=e[8],e9=e[9];frame++;try{
    c.updateMatrixWorld();TU.uCVP.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse.copy(c.matrixWorld).invert());if(!joined)TU.uPVP.value.copy(TU.uCVP.value);
    if(taa){const j=HALTON[frame%8];e[8]+=j[0]*2/main.width;e[9]+=j[1]*2/main.height;c.projectionMatrixInverse.copy(c.projectionMatrix).invert()}
    R.setRenderTarget(main);R.clear();R.render(W.scene,c);R.shadowMap.autoUpdate=false;
    P.value.set(1/e[0],1/e[5],e[8],e[9]);/* zw: the menu moves the middle of the picture (view offset) */NF.value.set(c.near,c.far);const fr=taa&&!W.test?(frame%8)*.618034%1:taa?(joined%4)*.25:0;
    const u=ssr.uniforms;u.uV.value.setFromMatrix4(c.matrixWorldInverse);u.uCam.value.copy(c.position);u.uT.value=W.elapsed%600;u.uRain.value=W.weather.rain;
    ao.uniforms.uFr.value=fr;fx('shade',()=>{pass(ao,aoA);blur.uniforms.t.value=aoA.texture;blur.uniforms.d.value.set(1/aoA.width,0);pass(blur,aoB);blur.uniforms.t.value=aoB.texture;blur.uniforms.d.value.set(0,1/aoA.height);pass(blur,aoA)});FU.uAO.value=off.has('shade')?0:.92;
    pass(ssr,refl);
    if(FX){X.uRay.value.set(0,0,0);X.uHasF.value=X.uSmoke.value=0;X.uHeat.value.set(0,0);fx('shafts',()=>shafts(c));fx('mist',mist);fx('steam',()=>steam(c))}
    FU.uExp.value=R.toneMappingExposure;let src=null;
    if(hi){src=work(0);full(comp,src);if(taa)src=fx('join',()=>join(c,src))||src}
    // the eye, then the glow of what is really bright: sun, lamps, glints
    const pic=src||main;if(!fx('eye',()=>{look(pic);return true}))FU.tE.value=white;
    const n=W.night,g=.072+.21*n;FU.uGlow.value=g;{const u=down.uniforms;let s=pic.texture,sw=main.width,sh2=main.height;for(let i=0;i<LV;i++){u.t.value=s;u.d.value.set(1/sw,1/sh2);u.th.value=i?0:n>.3?.50:1.5-1.2*n;pass(down,glow[i]);s=glow[i].texture;sw=glow[i].width;sh2=glow[i].height}
      let t=glow[LV-1];for(let i=LV-2;i>=0;i--){rise.uniforms.t.value=t.texture;rise.uniforms.b.value=glow[i].texture;rise.uniforms.d.value.set(1/t.width,1/t.height);pass(rise,up[i]);t=up[i]}}
    const G=W.grade;if(G)FU.uGr.value.set(G.sat,G.con,G.tone,W.test?1:frame%64);FU.uGrain.value=hi?.011:0;
    if(hi){const cine=!W.ui?.photo&&!!W.ui?.settings?.cine&&!W.ui?.inMenu,talk=dofS.talk>0&&!W.ui?.photo,dof=(dofS.on&&dofS.aperture>.001||cine||talk)&&!off.has('focus'),mb=fx('motion',()=>speed(c)),wk=()=>src===work(0)?work(1):work(0);
      if(dof)src=fx('focus',()=>bokeh(c,src,talk&&!dofS.on?'talk':cine))||src;if(mb)src=fx('motion',()=>motion(src))||src;const f=finP();f.uniforms.uCas.value=taa?.42:0;f.uniforms.tI.value=src.texture;pass(f,null)}
    else full(finD,null);
    if(mov){mov.keep();MU.uPVP.value.copy(VP)}TU.uPVP.value.copy(TU.uCVP.value)}finally{if(taa){e[8]=e8;e[9]=e9;c.projectionMatrixInverse.copy(c.projectionMatrix).invert()}R.setClearColor(CC,ca);R.shadowMap.autoUpdate=sh;info.autoReset=ar;R.setRenderTarget(null)}}
  function dispose(){for(const t of[main,aoA,aoB,refl,white,...glow,...up,...Object.values(lazy)])t.dispose?.();mov?.dispose();main.depthTexture.dispose();for(const m of[ao,ssr,blur,down,rise])m.dispose();tri.dispose()}
  setSize();
  // one trial frame: if this machine cannot do it, fall back to drawing directly
  const gl=R.getContext();while(gl.getError());pass(down,glow[0]);R.setRenderTarget(main);const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;R.setRenderTarget(null);if(!ok){dispose();throw new Error('float targets not supported')}
  W.post={render(){try{render()}catch(e){console.warn('post effects off:',e.message);W.post=undefined;R.setRenderTarget(null);R.render(W.scene,W.camera)}},setSize,dispose,dof:dofS,materials:{ao,fin},lazy}}
