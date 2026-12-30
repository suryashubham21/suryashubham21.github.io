// People: W.people.create(look) gives a person with a body, clothes, hands and a set of movements. Used for the player, friends and everyone on campus.
//   const p=W.people.create({gender:'f',hair:'braid',top:'kurta',...});  scene.add(p.object); p.setAnim('walk',1.4); every frame p.update(dt)
//   setAnim('sit+eat') mixes a base pose with something the upper body does. play('kick',.8,{hit:.5,onHit}) runs once and goes back.
//   W.people.options is the list the avatar editor shows, W.people.random(rng) a believable campus person, W.people.presets ready-made roles.
import * as THREE from 'three';
import {clamp} from '../core/util.js';
import {buildGeometry,dims,printTexture,PARENT,B,WORDS} from './l_body.js';
import {Animator,ANIMS,setMoves} from './l_anim.js';
import {holdGeo,holdSpot,holdMat,thing,THINGS} from './l_hold.js';
import {makeReal,wear,wearMat} from './l_real.js';
const c=(v,label)=>({v,label});
const CLOTH=[c('#f2efe6','White'),c('#1d2433','Navy'),c('#23262b','Black'),c('#7d8790','Grey'),c('#2f5d9b','Blue'),c('#8fb3d6','Sky'),c('#7b1f2b','Maroon'),c('#c3392f','Red'),c('#d8922f','Mustard'),c('#2f6b4f','Green'),c('#8a9a5b','Olive'),c('#e2b7b3','Rose'),c('#5b3f7a','Violet'),c('#c9743a','Rust'),c('#1f8a8a','Teal'),c('#d9c7a0','Sand')];
const ORIG=c('#ffffff00','Original');
export const OPTIONS=[
  {key:'model',label:'Character',type:'choice',choices:[]},
  {key:'height',label:'Height',type:'range',min:1.2,max:1.92,step:.01,unit:'m'},
  {key:'skinTone',label:'Skin',type:'color',choices:[c('#e0b08c','Fair'),c('#c98f66','Wheat'),c('#a8714b','Warm brown'),c('#85573a','Brown'),c('#5f3d28','Deep brown')]},
  {key:'hairTint',label:'Hair colour',type:'color',choices:[c('#14100e','Black'),c('#4a2c1a','Brown'),c('#7a4a28','Henna'),c('#8d8c8a','Grey')]},
  {key:'glasses',label:'Glasses',type:'choice',choices:[c('none','None'),c('square','Square'),c('round','Round'),c('sun','Sunglasses')]},
  {key:'topTint',label:'Top colour',type:'color',choices:[ORIG,...CLOTH]},
  {key:'botTint',label:'Trouser colour',type:'color',choices:[ORIG,c('#2b3f63','Indigo'),c('#5b7796','Washed blue'),c('#1c1f26','Black'),c('#4c4f55','Charcoal'),c('#b9a27a','Khaki'),c('#e8e3d6','Cream'),c('#5a4632','Brown'),c('#33523f','Green'),c('#7b1f2b','Maroon')]},
  {key:'backpack',label:'Backpack',type:'choice',choices:[c('none','None'),c('bag','Backpack')]},
  {key:'bagColor',label:'Bag colour',type:'color',choices:CLOTH,when:{backpack:['bag']}},
  {key:'idcard',label:'ID card',type:'toggle'},
];
export const DEFAULT={model:'m5',skinTone:'#c98f66',hairTint:'#14100e',topTint:'#ffffff00',botTint:'#ffffff00',gender:'m',build:'regular',height:1.74,face:0,skin:'#a8714b',hair:'side',hairColor:'#14100e',hatColor:'#b5452b',beard:'stubble',glasses:'none',top:'hoodie',topColor:'#7b1f2b',pattern:'plain',sleeve:'short',tuck:false,print:'MANIT',bottom:'jeans',bottomColor:'#2b3f63',shoes:'sneakers',shoesColor:'#eeebe2',backpack:'none',bagColor:'#1d2433',dupatta:false,dupattaColor:'#d8922f',idcard:false};
export const PRESETS={
  guard:{gender:'m',hair:'guardcap',hatColor:'#27324d',top:'uniform',topColor:'#8c97a6',sleeve:'long',tuck:true,print:'SECURITY',printColor:'#1b2a4a',bottom:'trousers',bottomColor:'#27324d',shoes:'formal',shoesColor:'#15161a',beard:'moustache',whistle:true,pattern:'plain'},
  cook:{gender:'m',hair:'chef',top:'tee',topColor:'#e8e4da',sleeve:'short',print:'none',bottom:'trousers',bottomColor:'#3c4148',shoes:'chappal',shoesColor:'#2a2a2e',apron:true,beard:'moustache',pattern:'plain'},
  gardener:{gender:'m',hair:'gamcha',hatColor:'#c7583f',top:'shirt',topColor:'#9aa48a',sleeve:'rolled',print:'none',bottom:'trousers',bottomColor:'#6b5a42',shoes:'chappal',shoesColor:'#3a2a1c',beard:'moustache',pattern:'plain'},
  driver:{gender:'m',hair:'side',top:'uniform',topColor:'#7e95ad',sleeve:'rolled',tuck:true,print:'none',bottom:'trousers',bottomColor:'#2d3542',shoes:'formal',shoesColor:'#1a1a1c',beard:'moustache',pattern:'plain'},
  sports:{top:'jersey',bottom:'shorts',shoes:'sneakers',pattern:'plain',backpack:'none',idcard:false,dupatta:false,glasses:'none'},
};
/** Skin and rim light ('high' and 'ultra'). Light enters the skin and comes out a little further round, red furthest: a warm soft edge of the shadow; ears and nose
 *  let some sun through when it stands behind the head. Rim: sun and sky graze the outline. The sun is asked for 45 cm towards it, so that a head does not shade itself. */
const SKIN_GLSL=`/*fx:skin*/
#if NUM_DIR_LIGHTS>0
{vec3 Vw=normalize(vViewPosition),Ls=directionalLights[0].direction,Sc=directionalLights[0].color;float nl=dot(normal,Ls),vis=1.;
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 if(receiveShadow){vec4 q=vDirectionalShadowCoord[0];q.z-=.45/479.;DirectionalLightShadow d=directionalLightShadows[0];vis=getShadow(directionalShadowMap[0],d.shadowMapSize,1.,d.shadowBias,d.shadowRadius,q);}
#endif
 vec3 sky=vec3(.3);
#if NUM_HEMI_LIGHTS>0
 sky=hemisphereLights[0].skyColor;
#endif
 float rim=pow(1.-saturate(dot(normal,Vw)),4.),bk=saturate(-dot(Vw,Ls)*.65+.35);
 if(vFx.w>.5){vec3 w=vec3(.50,.20,.10),s=saturate((nl+w)/(1.+w));s=max(s*sqrt(s)-saturate(nl),0.);outgoingLight+=diffuseColor.rgb*Sc*vis*s*RECIPROCAL_PI*vec3(1.05,.95,.9);
  float ear=smoothstep(.068,.078,abs(vB.x))*smoothstep(1.565,1.585,vB.y)*smoothstep(1.665,1.645,vB.y),nose=smoothstep(.026,.004,abs(vB.x))*smoothstep(1.565,1.580,vB.y)*smoothstep(1.640,1.605,vB.y)*smoothstep(.078,.098,vB.z);
  outgoingLight+=Sc*vis*max(ear,nose*.10)*saturate(.45-nl*.8)*bk*bk*vec3(.16,.036,.015);outgoingLight+=lit*fr*vec3(.20,.10,.07);}
 else outgoingLight+=step(.85,vFx.y)*lit*fr*.08;
 outgoingLight+=rim*(Sc*vis*bk*saturate(nl+.45)*.085+sky*.11*saturate(dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)*.5+.55))*mix(vec3(1.),vec3(1.,.82,.70),vFx.w);}
#endif`;
/** One geometry per look and detail level, shared by people who look the same. */
const cache=new Map();let uid=0;
export default async function build(W){
  const tex=printTexture();document.fonts?.ready?.then?.(()=>{const t=printTexture();tex.image=t.image;tex.needsUpdate=true});
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,map:tex,side:THREE.DoubleSide,roughness:1,metalness:0});mat.envMapIntensity=.9;
  const glow={uGlow:{value:new THREE.Vector4(0,-999,0,1)},uGlowC:{value:new THREE.Color(0,0,0)},uDark:{value:0}};W.onUpdate(()=>{glow.uDark.value=W.night||0});
  const skin=()=>(W.quality==='high'||W.quality==='ultra')&&!W.fxOff?.has('skin');for(const e of['quality','fx'])W.on(e,()=>{mat.needsUpdate=true});
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,glow);if(skin())s.fragmentShader='#define M_SKIN 1\n'+s.fragmentShader;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aFx;varying vec4 vFx;varying vec3 vB,vGw;').replace('#include <project_vertex>','#include <project_vertex>\nvGw=(modelMatrix*vec4(transformed,1.)).xyz;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFx=aFx;vB=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vFx;varying vec3 vB,vGw;uniform vec4 uGlow;uniform vec3 uGlowC;uniform float uDark;
float hN(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hN(i),hN(i+vec2(1,0)),f.x),mix(hN(i+vec2(0,1)),hN(i+vec2(1,1)),f.x),f.y);}
float ln(float x,float w){float d=abs(fract(x)-.5),a=fwidth(x);return 1.-smoothstep(w-a,w+a,.5-d);}`)
    .replace('#include <map_fragment>','').replace('#include <color_fragment>',`#include <color_fragment>
{float k=floor(vFx.x*255.+.5);vec3 b=vB;float ang=atan(b.x,b.z);
 if(k==1.){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.84,.78),.82*smoothstep(.0,fwidth(b.y*34.)*1.2,abs(fract(b.y*17.)-.5)-.33));}
 else if(k==2.){float u=(abs(b.x)>.14&&b.y>.84&&b.y<1.45?b.z+abs(b.x):b.x)*26.,v=b.y*26.;float l=max(ln(u,.09),ln(v,.09)),m=max(ln(u+.32,.03),ln(v+.32,.03));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.42,l*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.76,.68),m*.55);}
 else if(k==3.){float n=vn(b.xy*vec2(900.,240.)+b.z*300.),w=vn(vec2(ang*3.,b.y*9.));float fd=exp(-pow((b.y-.68)/.17,2.))*step(0.,b.z)*.5+exp(-pow((b.y-.47)/.07,2.))*.22;diffuseColor.rgb*=.78+.34*n+.16*w;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.40,.55),fd*.42);}
 else if(k==4.){vec2 q=vec2(b.x+b.z*.6,b.y)*22.;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float r=length(f),a=atan(f.y,f.x);float d=1.-smoothstep(.0,fwidth(r)*1.6,r-(.2+.07*cos(a*6.)));float o=1.-smoothstep(0.,fwidth(r)*1.6,r-.07);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.88,.80,.62),diffuseColor.rgb*.35,.25),d*.75);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.4,o);}
 else if(k==6.){diffuseColor.rgb*=.93+.12*vn(vec2(ang*60.,b.y*260.));}
 else if(k==7.){float d=smoothstep(1.17,1.172,b.y)*(1.-smoothstep(1.268,1.27,b.y));float e=smoothstep(1.155,1.157,b.y)*(1.-smoothstep(1.283,1.285,b.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.83,.74),e-d);}
 else if(k==8.){float n=vn(vec2(ang*46.+b.y*20.,b.y*38.))*.6+vn(vec2(ang*120.,b.y*60.))*.4;diffuseColor.rgb*=.62+.85*n;}
 float pz=vFx.z*255.;if(pz>5.&&pz<25.)diffuseColor.rgb=mix(diffuseColor.rgb,pz>15.?vec3(.86,.82,.72):vec3(.012,.024,.07),texture2D(map,vMapUv).r);
 if(vFx.w>.5){float n=vn(b.xy*420.+b.z*200.);diffuseColor.rgb*=.965+.06*n;}
 if(k==0.&&vFx.y>.85)diffuseColor.rgb*=.96+.07*vn(vec2(ang*90.,b.y*420.));
}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vFx.y;')
    .replace('#include <opaque_fragment>',`{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);float lit=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.33));
#ifdef M_SKIN
${SKIN_GLSL}
#else
outgoingLight+=vFx.w*lit*fr*vec3(.42,.16,.09);outgoingLight+=(1.-vFx.w)*step(.85,vFx.y)*lit*fr*.10;
#endif
outgoingLight+=diffuseColor.rgb*(uDark*.045+uGlowC*(1.-smoothstep(uGlow.w*.3,uGlow.w,distance(vGw,uGlow.xyz)))*(.45+.55*saturate(dot(normal,vec3(0.,.8,.6)))));}
#include <opaque_fragment>`)};
  mat.customProgramCacheKey=()=>'manit-person'+(skin()?'S':'');
  try{const mv=await W.json('data/moves.json',true);if(mv)setMoves(mv)}catch(e){console.warn('moves',e?.message||e)}
  const real=await makeReal(W,{glow,skin,SKIN_GLSL});
  const sphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.45),M=new THREE.Matrix4(),QQ=new THREE.Quaternion(),EE=new THREE.Euler(),ONE=new THREE.Vector3(1,1,1),VV=new THREE.Vector3();
  const norm=o=>{const L={...DEFAULT,...o};if(o&&!o.model&&(o.gender||o.top||o.hair))L.model=o.gender==='f'?['f1','f3','f5','f8'][(o.seed||0)*4|0]||'f1':['m1','m8','m12','m14'][(o.seed||0)*4|0]||'m1';if(/^f/.test(L.model))L.gender='f';delete L.lod;delete L.seed;delete L.first;if(L.gender==='f'){if(!('beard'in(o||{}))||L.beard!=='none')L.beard='none';if(!o||!('hair'in o))L.hair='long'}else L.dupatta=false;return L};
  let me0=false;
  function create(opts={}){const extra=[];
    let L=norm(opts),D=dims(L),key,geo=[];const seed=opts.seed??((uid++*.6180339)%1);
    const bones=PARENT.map(()=>new THREE.Bone());PARENT.forEach((p,i)=>{if(p>=0)bones[p].add(bones[i])});
    const skel=new THREE.Skeleton(bones,PARENT.map(()=>new THREE.Matrix4()));
    const mesh=new THREE.SkinnedMesh(new THREE.BufferGeometry(),mat);mesh.bindMode=THREE.DetachedBindMode;mesh.castShadow=true;mesh.receiveShadow=true;mesh.boundingSphere=sphere;mesh.bind(skel,new THREE.Matrix4());
    const object=new THREE.Group();object.name='person';object.add(mesh);
    let dirty=true;const up=skel.update.bind(skel);skel.update=()=>{if(dirty){up();dirty=false}};
    const A=new Animator(D,bones,seed);const held=[];let lod=opts.lod||0,mod=null,rm=null,token=0;
    /** the photographed body, once its data is here; people stay unseen for that moment rather than changing shape in front of you */
    const useReal=()=>{const id=L.model,t=++token;mod=null;rm=null;if(!id||id==='drawn'||real.failed(id)){mesh.visible=true;return}
      const m=real.models.get(id);if(m.state===2){mod=m;return}mesh.visible=false;real.need(id,opts.first||me0).then(ok=>{if(t!==token)return;mesh.visible=true;if(ok){mod=m;rig();setGeo(lod);A.blend=1;P.update(0);if(extra.length||held.length)place()}})};
    const rigReal=()=>{const J=mod.J;D=mod.D;D.f=mod.sex==='f';A.D=D;PARENT.forEach((p,i)=>{const j=J[i],q=p<0?[0,0,0]:J[p];bones[i].position.set(j[0]-q[0],j[1]-q[1],j[2]-q[2]);skel.boneInverses[i].copy(mod.inv[i])});key='real:'+L.model;const s=(L.height||mod.h)/mod.topY;A.scale=s;mesh.scale.setScalar(s);mesh.position.y=mod.lift*s;rm=real.material(mod,L);mesh.material=rm;for(const q of extra)mesh.remove(q.m);extra.length=0;for(const[g,b,k]of wear(mod,L)){const w=new THREE.Mesh(g,wearMat(k));w.matrixAutoUpdate=false;w.castShadow=k!=='gloss';w.receiveShadow=true;w.visible=b===4?lod<1:lod<2;extra.push({m:w,b,off:new THREE.Matrix4().makeTranslation(-J[b][0],-J[b][1],-J[b][2])});mesh.add(w)}};
    const rig=()=>{if(mod){rigReal();return}mesh.position.y=0;mesh.material=mat;D=dims(L);A.D=D;PARENT.forEach((p,i)=>{const j=D.J[i],q=p<0?[0,0,0]:D.J[p];bones[i].position.set(j[0]-q[0],j[1]-q[1],j[2]-q[2]);skel.boneInverses[i].makeTranslation(-j[0],-j[1],-j[2])});key=JSON.stringify(L);const s=L.height/1.75;A.scale=s;mesh.scale.setScalar(s);if(L.gender==='f')mesh.scale.set(s*.985,s,s*.985)};
    const setGeo=d=>{if(mod){if(geo.key){release(geo.key);geo.key=null}mesh.geometry=mod.g[Math.min(d,2)];real.detail(rm,d===0);return}let e=cache.get(key);if(!e)cache.set(key,e={g:[],n:0});if(!e.g[d])e.g[d]=buildGeometry(L,D,d);if(geo.key!==key){if(geo.key)release(geo.key);e.n++;geo.key=key}mesh.geometry=e.g[d]};
    const release=k=>{const e=cache.get(k);if(e&&--e.n<=0){e.g.forEach(g=>g.dispose());cache.delete(k)}};
    const place=()=>{for(const q of extra){q.m.matrix.multiplyMatrices(bones[q.b].matrixWorld,q.off);q.m.matrixWorldNeedsUpdate=true}for(const h of held){if(h.slot==='C'){M.makeTranslation(-D.J[2][0],-D.J[2][1]+(D.map?D.map(h.off.elements[13])-h.off.elements[13]:0),-D.J[2][2]);h.m.matrix.copy(bones[2].matrixWorld).multiply(M).multiply(h.off)}else h.m.matrix.copy(bones[h.slot==='L'?B.handL:B.handR].matrixWorld).multiply(h.off);h.m.matrixWorldNeedsUpdate=true}};
    const P={object,mesh,look:L,anim:A,seed,
      /** Bones by name. They live in the person's own space: world position = object matrix * mesh matrix * bone.matrixWorld. */
      bones:Object.fromEntries(Object.entries(B).map(([k,i])=>[k,bones[i]])),
      setAnim(n,s){A.set(n,s)},play(n,d,o){A.play(n,d,o)},
      update(dt){A.update(dt);if(mod&&lod===0)real.detail(rm,true);bones[0].updateMatrixWorld(true);dirty=true;if(held.length||extra.length)place()},
      setLook(o){L=norm({...o});P.look=L;useReal();rig();setGeo(lod);P.update(0)},
      setLod(d){if(mod&&d===0)real.detail(rm,true);if(d===lod&&(mod||geo.key===key))return;lod=d;setGeo(d);mesh.castShadow=d<2;for(const h of held)h.m.visible=d<2;for(const q of extra)q.m.visible=q.b===4?d<1:d<2},get lod(){return lod},
      /** hold('cup'), hold('plate','bite') or hold(null) for empty hands. */
      hold(...names){for(const h of held)mesh.remove(h.m);held.length=0;for(const n of names){if(!n)continue;const g=holdGeo(n);if(!g)continue;const[sl,at,r]=holdSpot(n);for(const s of sl==='RL'?['R','L']:[sl]){const m=new THREE.Mesh(g,holdMat());m.matrixAutoUpdate=false;m.castShadow=true;m.visible=lod<2;const f=s==='L'&&sl==='RL'?-1:1;held.push({m,slot:s,off:new THREE.Matrix4().compose(VV.set(at[0]*f,at[1],at[2]),QQ.setFromEuler(EE.set(...r)),ONE).clone(),name:n});mesh.add(m)}}place()},
      get held(){return held.map(h=>h.name)},heldMesh:n=>held.find(h=>!n||h.name===n)?.m,
      /** Turn the head: yaw and pitch relative to the body, radians. */
      lookAt(yaw,pitch=0){A.wantY=clamp(yaw,-1.25,1.25);A.wantP=clamp(pitch,-.6,.6)},
      /** World position of a bone or of a point near it. */
      where(name,v=new THREE.Vector3(),off){v.set(...(off||[0,0,0])).applyMatrix4(P.bones[name].matrixWorld);object.updateMatrixWorld();return v.applyMatrix4(mesh.matrixWorld)},
      dispose(){token++;if(geo.key)release(geo.key);skel.dispose();object.removeFromParent()}};
    useReal();rig();setGeo(lod);mesh.castShadow=lod<2;P.update(0);A.blend=1;return P}
  // ---- believable people
  const pick=(r,a)=>a[Math.min(a.length-1,r()*a.length|0)],CL=CLOTH.map(q=>q.v);
  const TAG=(t,g)=>real.list.filter(q=>q.tags.includes(t)&&(!g||q.g===g)),PLAIN=/^(m1|m2|m3|m4|m8|m9|m11|m12|m13|m14|f1|f2|f3|f4|f5|f8|f9|c1|c3)$/;
  /** a believable campus person; role: guard, faculty, cook, driver, gardener, sports, child, elder or nothing (student) */
  function random(r=Math.random,role){const map={cook:'worker',driver:'driver',gardener:'gardener'},t=map[role]||role||'student',g=/guard/.test(t)?(r()<.12?'f':'m'):/worker|driver|gardener|elder/.test(t)?'m':t==='child'?null:r()<.38?'f':'m';let l=TAG(t,g);if(!l.length)l=TAG(t);if(!l.length)l=real.list.length?real.list:[{id:'drawn',g:'m',h:1.72}];const q=pick(r,l);
    const L={...DEFAULT,model:q.id,gender:q.g==='f'?'f':'m',seed:r(),height:+(q.h+(r()-.5)*.09).toFixed(3),skinTone:pick(r,['#e0b08c','#c98f66','#c98f66','#c98f66','#a8714b','#a8714b','#85573a','#5f3d28']),hairTint:role==='faculty'&&r()<.35?'#8d8c8a':r()<.8?'#14100e':'#4a2c1a'};
    if(PLAIN.test(q.id)&&r()<.62){L.topTint=pick(r,CL.filter(x=>x!=='#23262b'));if(r()<.5)L.botTint=pick(r,['#2b3f63','#5b7796','#1c1f26','#4c4f55','#b9a27a','#5a4632'])}else L.topTint=L.botTint='#ffffff00';
    if(role==='guard'){L.skinTone=pick(r,['#c98f66','#a8714b','#85573a']);return L}
    if(!role||role==='faculty'){L.glasses=r()<(role?.55:.24)?pick(r,['square','round']):'none';L.idcard=r()<(role?.6:.32)}if(!role||role==='child'){L.backpack=r()<(role?.7:.46)?'bag':'none';L.bagColor=pick(r,['#1d2433','#23262b','#2f5d9b','#7b1f2b','#33523f','#5b5f66'])}
    return L}
  OPTIONS[0].choices=real.list.map(q=>c(q.id,q.label));
  W.people={create,real,options:OPTIONS,defaults:DEFAULT,presets:PRESETS,random,anims:ANIMS,things:THINGS,thing,words:WORDS,cache,/** coloured light that only falls on people: glow(x,y,z,radius,r,g,b), used on the stage */glow(x,y,z,r,a,b,c){glow.uGlow.value.set(x,y,z,r);glow.uGlowC.value.setRGB(a,b,c)}};
  let look=null;try{look=JSON.parse(localStorage.getItem('manit.look')||'null')}catch{}if(look&&!real.models.has(look.model))look=null;
  W.on('ready',()=>{});
  {const id=norm(look||{}).model;if(id&&id!=='drawn')await Promise.race([real.need(id,true),new Promise(r=>setTimeout(r,9000))])}
  const me=create({...(look||{}),first:true});me.isPlayer=true;W.player.setAvatar(me);
  // the player's feet follow steps, slopes and kerbs
  me.anim.ground=(x,z)=>{const p=W.player,f=me.object.rotation.y,c=Math.cos(f),s=Math.sin(f),k=me.anim.scale;if(!p.onGround||p.mode&&!p.mode.keepWalk)return 0;return W.physics.ground(p.pos.x+(x*c+z*s)*k,p.pos.z+(-x*s+z*c)*k,p.pos.y+.05,.36)-p.pos.y};
}
