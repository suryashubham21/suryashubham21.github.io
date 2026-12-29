// Steam over the tea kettles and smoke from the kitchen chimneys ('high' and 'ultra'). Soft cards with moving 3D noise, lit by sun and sky.
// post.js draws this small scene after the world, at half size, so that every card can read how far the things behind it are and fade out
// before it touches them. W.smoke = {scene, uniforms, active, hot:[[x,y,z,height]..] kettles near the camera for the shimmer, look(camera), tick(dt)}
import * as THREE from 'three';
import {DEPTH,noise3} from './fx.js';
const ME=5,NP=14;
export default function build(W){
  const S=new THREE.Scene(),hi=()=>(W.quality==='high'||W.quality==='ultra')&&!W.fxOff?.has('steam'),arr=()=>Array.from({length:ME},()=>new THREE.Vector4());
  const U={uE:{value:arr()},uQ:{value:arr()},uK:{value:arr()},uT:{value:0},uWind:{value:new THREE.Vector2(.8,.35)},tN:{value:null},tDepth:{value:null},uP:{value:new THREE.Vector4()},uNF:{value:new THREE.Vector2(.1,5000)},uPx:{value:new THREE.Vector2()},uL:{value:new THREE.Vector3(0,1,0)},uSun:{value:new THREE.Vector3()},uAmb:{value:new THREE.Vector3()},uWarm:{value:0}};
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('id',new THREE.InstancedBufferAttribute(Float32Array.from({length:ME*NP},(_,i)=>i),1));g.instanceCount=ME*NP;
  // uE: place, strength; uQ: rise, first size, last size, puffs a second; uK: tint, density
  const mat=new THREE.ShaderMaterial({name:'steam',uniforms:U,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute float id;uniform vec4 uE[${ME}],uQ[${ME}],uK[${ME}];uniform float uT;uniform vec2 uWind;varying vec2 q,ns;varying float a,k,zv,sz;varying vec3 nc;varying vec4 K;float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){int e=int(id/${NP}.+.001);float i=id-float(e)*${NP}.;vec4 E=uE[e],Q=uQ[e];K=uK[e];float t=uT*Q.w+(i+h(id+.3)*.5)/${NP}.;k=fract(t);float n=floor(t),r=h(id*1.7+n*.37),r2=h(id*2.9+n*.71);
 vec3 p=E.xyz;p.y+=Q.x*pow(k,.75);p.xz+=uWind*Q.x*.30*k*k+(vec2(r,r2)-.5)*Q.z*.6*k+vec2(sin(uT*.9+k*5.),cos(uT*.7+k*4.))*Q.z*.10*k;sz=mix(Q.y,Q.z,pow(k,.85))*(.8+.4*r);a=E.w*smoothstep(0.,.10,k)*pow(1.-k,1.3);
 float an=r2*6.283+(r-.5)*1.4*k;q=position.xy;ns=mat2(cos(an),sin(an),-sin(an),cos(an))*q;vec4 m=viewMatrix*vec4(p,1.);m.xy+=ns*sz;zv=-m.z;nc=vec3(r*7.,r2*5.,h(id)*3.);gl_Position=a<.002?vec4(2.,2.,2.,1.):projectionMatrix*m;}`,
    fragmentShader:`${DEPTH}varying vec2 q,ns;varying float a,k,zv,sz;varying vec3 nc;varying vec4 K;uniform vec2 uPx;uniform sampler3D tN;uniform vec3 uL,uSun,uAmb;uniform float uWarm;
void main(){float d=1.-dot(q,q);if(d<=0.)discard;vec3 p=vec3(q*.36,k*.5)+nc;float n=texture(tN,p).r*.62+texture(tN,p*2.3+.2).r*.38,m=smoothstep(.34,.86,n*.72+d*.52-.06)*d;
 vec2 u=gl_FragCoord.xy*uPx;m*=smoothstep(0.,sz*.7+.04,lz(u)-zv)*smoothstep(.15,.8,zv);float al=m*a*K.a;if(al<.002)discard;
 vec3 N=normalize(vec3(ns,.75)),V=normalize(vp(u,1.));vec3 c=uAmb*(1.05+.25*ns.y)+uSun*(.22+.5*saturate(dot(N,uL)*.55+.45)+.9*pow(saturate(dot(V,uL)),8.))*(.7+.5*n);c+=vec3(1.,.72,.42)*uWarm;gl_FragColor=vec4(c*K.rgb*al,al);}`.replace(/saturate/g,'SAT').replace('uniform vec2 uPx;','uniform vec2 uPx;\n#define SAT(x) clamp(x,0.,1.)\n')});
  const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;S.add(mesh);
  // ---- where: kettles stand at known places behind the counters, chimneys on the roof over the kitchens
  const SRC=[];let ready=false,acc=9;const v=new THREE.Vector3();
  W.props.define('smoke_flue',k=>{k.cyl('steel#8f8a80',0,-.6,0,.13,1.8,{seg:12});k.cyl('steel#6f6a62',0,1.08,0,.16,.06,{seg:12});for(let i=0;i<3;i++){const a=i*2.094;k.bar('steel#6f6a62',[Math.cos(a)*.13,1.15,Math.sin(a)*.13],[Math.cos(a)*.13,1.34,Math.sin(a)*.13],.009,4)}k.cyl('steel#7d776d',0,1.33,0,.24,.13,{r2:.02,seg:12,bottom:true})},{far:240});
  const kettle=(s,x,y,z)=>{const c=Math.cos(s.face-Math.PI),n=Math.sin(s.face-Math.PI);return[s.pos[0]+c*x+n*z,s.pos[1]+y,s.pos[2]-n*x+c*z]};
  W.on('ready',()=>{for(const s of W.anchors.nescafe||[]){if(/^nescafe/.test(s.name))SRC.push({p:kettle(s,.55,1.44,-2.3),h:[8.5,19.5],kind:0});else if(s.name==='panditji')SRC.push({p:kettle(s,-1,1.17,-1),h:[6.3,21.5],kind:0})}
    const flue=(s,d,h)=>{if(s)SRC.push({at:[s.pos[0]+Math.sin(s.face)*d,s.pos[1],s.pos[2]+Math.cos(s.face)*d],h,kind:1})};flue(W.anchors['canteen.counter']?.[0],3.4,[7.5,21.5]);flue(W.anchors['mess.counter']?.[1],4.2,[6,22]);SRC.length=Math.min(SRC.length,ME);ready=true});
  /** Height of the roof over a spot: one small picture from straight above, taken once when the player first comes near (buildings no longer keep their points in memory). */
  function roof(s){const R=W.renderer,b=s.at[1]-1,rt=new THREE.WebGLRenderTarget(3,3,{type:THREE.UnsignedByteType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),c=new THREE.OrthographicCamera(-.2,.2,.2,-.2,1,60),px=new Uint8Array(4),hide=[];c.up.set(0,0,-1);c.position.set(s.at[0],b+42,s.at[2]);c.lookAt(s.at[0],b,s.at[2]);c.updateMatrixWorld();
    const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,toneMapped:false,uniforms:{b:{value:b}},vertexShader:'varying float y;void main(){vec4 p=modelMatrix*vec4(position,1.);y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying float y;uniform float b;void main(){float h=clamp((y-b)/40.,0.,.9999)*255.;gl_FragColor=vec4(floor(h)/255.,fract(h),0.,1.);}'});
    W.scene.traverse(o=>{if(o.visible&&(o.isInstancedMesh||o.isSkinnedMesh||o.isPoints||o.isSprite||o.isLine||o.name==='sky'||o.isMesh&&o.material.transparent)){hide.push(o);o.visible=false}});
    const old=R.getRenderTarget(),au=R.shadowMap.autoUpdate,bf=W.scene.onBeforeRender;W.scene.onBeforeRender=()=>{};R.shadowMap.autoUpdate=false;W.scene.overrideMaterial=m;try{R.setRenderTarget(rt);R.clear();R.render(W.scene,c);R.readRenderTargetPixels(rt,1,1,1,1,px)}finally{W.scene.overrideMaterial=null;W.scene.onBeforeRender=bf;R.shadowMap.autoUpdate=au;R.setRenderTarget(old);for(const o of hide)o.visible=true;rt.dispose();m.dispose()}
    const y=b+(px[0]+px[1]/255)/255*40;if(px[3]<255||y<s.at[1]+2.2){s.dead=true;return}s.p=[s.at[0],y+1.36,s.at[2]];W.props.put('smoke_flue',s.at[0],y,s.at[2])}
  const M={scene:S,uniforms:U,active:false,hot:[],
    look(c){if(!U.tN.value)U.tN.value=noise3();U.uT.value=W.elapsed%4000;const A=W.air;if(!A)return;U.uL.value.set(A.ld.x,A.ld.y,A.ld.z).transformDirection(c.matrixWorldInverse);U.uSun.value.copy(A.sunC).multiplyScalar(.30);U.uAmb.value.copy(A.amb).multiplyScalar(1.15);U.uWarm.value=.16*W.night},
    tick(dt){if(!ready||!hi()){M.active=false;M.hot.length=0;return}acc+=dt;const slow=acc>.4||W.test;if(!slow)return;const step=acc;acc=0;const p=W.camera.position,h=W.time.h,wd=W.weather.wind||0;let on=false;M.hot.length=0;U.uWind.value.set(.8+wd,.35);
      SRC.forEach((s,i)=>{const q=s.p||s.at,d=Math.hypot(q[0]-p.x,q[2]-p.z),far=s.kind?170:32;if(!s.p&&!s.dead&&d<far+20){try{roof(s)}catch(e){s.dead=true;console.warn('no chimney:',e.message)}}const want=s.p&&d<far&&h>s.h[0]&&h<s.h[1]?Math.min(1,(far-d)/(far*.2))*(s.kind?1-.5*W.weather.rain:1):0;s.w=W.test?want:(s.w||0)+(want-(s.w||0))*Math.min(1,step*1.6);if(s.w<.01&&!want)s.w=0;const E=U.uE.value[i],Q=U.uQ.value[i],K=U.uK.value[i];E.w=s.w;if(!s.w)return;on=true;E.set(s.p[0],s.p[1],s.p[2],s.w);
        if(s.kind){Q.set(6.5,.16,1.5,.085);K.set(.62,.64,.68,.62)}else{Q.set(.62,.035,.20,.40);K.set(.97,.98,1,.42);if(d<14)M.hot.push([s.p[0],s.p[1],s.p[2],.85])}});M.active=on}};
  return M}
