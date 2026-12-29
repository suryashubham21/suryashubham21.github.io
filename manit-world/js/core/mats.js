// Shared material palette. A material reference is 'key' or 'key#rrggbb' (tint goes into vertex colours, so any number of
// colours of the same key still share one draw call). Textures live in tex/<file>_a.webp, _n.webp, _r.webp (made from photographs by
// tools/gen_walls.py and gen_ground.py); a missing file simply leaves the flat colour. Weather (rain streaks, splashed earth, algae, faded
// paint, hair cracks, flaking) is laid over the walls in world space, so that no two of them look the same.
import * as THREE from 'three';
export const PAL={ // colours read from the user's photos
  mainCream:'#efe3bd',mainWhite:'#f3efe4',mainRed:'#9e2f27',mainRedOld:'#6d3a33',redPaint:'#b5281c',maroon:'#5b2a2c',
  hostelWhite:'#f1eee6',hostelYellow:'#e3a92e',hostelOchre:'#d98f3a',hostelPink:'#d79a8f',deptCream:'#e9d5ab',deptBrown:'#8a4a27',beige:'#cdb98a',
  signBlue:'#27458f',roofBlue:'#57b7dc',roofBlueDeep:'#1f9fd6',gateBlack:'#1c1d20',gateRed:'#c3202a',frameGreen:'#4f7f57',steelRed:'#b3262a',
  frameBrown:'#5a3423',frameDark:'#2b2a2a',frameWhite:'#e9e7e1',chajja:'#e7dfc8',grille:'#33302e'};
const DEF={ // 'flat' = everything folded together, coloured by vertices only
  flat:['',1,.82,0],carpaint:['',1,.82,0], // key:[file, tile size in metres, roughness, metalness, extra]. carpaint is for props of vehicles only, see props.js
  plaster:['plaster',2.6,.92,0],plasterOld:['plasterold',4,.95,0],stone:['stone',1.7,.93,0],rubble:['rubble',2.2,.95,0],brick:['brick',1.2,.95,0],
  concrete:['concrete',2.7,.93,0],roofdeck:['roofdeck',3.2,.97,0],tile:['tile',1.2,.45,0],terrazzo:['terrazzo',1.6,.5,0],granite:['granite',1.6,.22,0],
  paver:['g_paver',1.6,.9,0],asphalt:['g_asphalt',1.5,.94,0],gravel:['g_gravel',2.1,1,0],soil:['g_soil',2.3,1,0],grass:['g_lawn',1.7,1,0],sand:['sand',3,1,0],
  sheet:['sheet',1.6,.62,.1],wood:['wood',1,.62,0],metal:['',1,.5,.55],paint:['',1,.6,0],steel:['',1,.28,.9],fabric:['fabric',.8,1,0],court:['court',4,.86,0],
  solar:['solar',2,.25,.3],leaf:['',1,.9,0,{side:2}],
  glass:['',1,.045,.30],glassClear:['',1,.08,.1,{transparent:true,opacity:.28,depthWrite:false}],lamp:['',1,.6,0],jaali:['jaali',.9,.9,0,{alphaTest:.5,side:2,alphaToCoverage:true}],mesh:['mesh',.4,.7,.2,{alphaTest:.5,side:2,alphaToCoverage:true}]};
/** Slow colour changes across metres so that no tile repeats visibly: [strength, second scale mixed in 0/1, how much rain darkens it] */
const VARY={plaster:[.05,0,.16],plasterOld:[.12,0,.22],stone:[.10,0,.22],rubble:[.12,0,.25],brick:[.10,0,.22],concrete:[.12,0,.36],roofdeck:[.30,1,.30],paver:[.13,0,.50],asphalt:[.16,1,.42],gravel:[.14,1,.34],soil:[.20,1,.42],grass:[.18,1,.16],sand:[.12,1,.36],sheet:[.07,0,.06],court:[.06,0,.30],terrazzo:[.04,0,.1],granite:[.03,0,.1]};
/** Brings the photographs of the ground to the mean colour that the tints of the builders expect. */
const GAIN={paver:[1.61,1.59,1.62],asphalt:[.74,.74,.74],gravel:[.73,.86,1.06],soil:[.65,.715,.76],grass:[.72,.74,.80]};
/** How much the weather shows on a wall. */
const WALL={plaster:.46,plasterOld:1,stone:.5,rubble:.5,brick:.55,concrete:.85,sheet:.5};
const WEAR=(S,peel)=>`{vec3 wn=normalize(cross(dFdx(vWp),dFdy(vWp)));float vt=1.-smoothstep(.25,.6,abs(wn.y)),tp=smoothstep(.7,.95,wn.y);vec2 tg=normalize(vec2(-wn.z,wn.x)+vec2(1e-4,0.));float u=dot(vWp.xz,tg),hg=vWp.y-texture2D(tHgt,(vWp.xz-uHb.xy)/uHb.zw).r-500.;vec2 w2=mix(vec2(u,vWp.y),vWp.xz,tp);
 vec4 ga=texture2D(tGru,w2/4.3),gb=texture2D(tGru,vec2(u*.9+vWp.y*.03,vWp.y*.24)/1.7);float lo=texture2D(uNoise,w2*.023+wn.xz*.3).r,l2=texture2D(uNoise,w2*.011+.4).b;vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.3,.59,.11));const float S=${S.toFixed(2)};
 c=mix(c,mix(vec3(L),c,.82)*1.07,S*smoothstep(.48,.80,l2)*.9);c*=1.-S*.20*smoothstep(.55,.95,ga.g)*smoothstep(.40,.66,lo);
 ${peel?`{float f=smoothstep(.60,.63,ga.a*.55+lo*.45+(.5-l2)*.25)*vt;c=mix(c,vec3(.33,.305,.275)*(.7+.6*ga.g),f*.92);}`:''}
 // rain runs down below sills, slabs and parapets: bundles of streaks that start sharply and fade out
 {float x=u/1.3,i=floor(x),f=x-i,h=h31(vec3(i,wn.x*7.,3.)),y=vWp.y/3.3+h*.35,j=floor(y),v=y-j,k=h31(vec3(i,j,5.));float t=step(.60-.30*lo,k)*smoothstep(0.,.22,f)*smoothstep(1.,.78,f)*smoothstep(.10+.6*h31(vec3(j,i,8.)),.97,v)*smoothstep(1.,.975,v)*smoothstep(.22,.75,gb.b);c*=mix(vec3(1.),vec3(.50,.485,.45),clamp(S*1.05*t,0.,.8)*vt);}
 float g0=max(hg,0.),sp=exp(-g0*(2.4+2.4*ga.g))*(.5+.8*ga.g)*step(-1.,hg);c=mix(c,vec3(.30,.232,.160)*(.65+.7*lo),clamp(S*.62*sp,0.,.8)*vt);
 float al=smoothstep(1.0,.10,g0+ga.g*.8)*step(-1.,hg)*smoothstep(.50,.68,lo)*(.45+.55*smoothstep(.1,-.4,wn.z));c=mix(c,vec3(.085,.10,.05),clamp(S*.8*al,0.,.75)*vt);
 c*=1.-S*.42*smoothstep(.35,.85,ga.r)*smoothstep(.50,.66,l2);c*=1.-S*.34*tp*smoothstep(.40,.85,ga.g*.6+lo*.5);diffuseColor.rgb=c;}`;
/** GLSL for other ground shaders. Needs `vec3 vWp` (world position) and uniforms from W.mats.uni. mWet(albedo, roughness, viewNormal, puddle 0..1, strength) goes after the normal is known. */
export const WET_GLSL=`
uniform sampler2D uNoise;uniform float uNight,uWet,uTime,uRain,uLate;
float h31(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
vec2 mRing(vec2 p,float t){vec2 c=floor(p),f=p-c-.5,o=vec2(0.);float h=h31(vec3(c,3.)),k=fract(t*1.3+h),d=length(f+(vec2(h31(vec3(c,7.)),h31(vec3(c,9.)))-.5)*.5),r=k*.42;float w=sin((d-r)*42.)*exp(-abs(d-r)*26.)*(1.-k);return f/max(d,.02)*w;}
float mPuddle(vec3 p){vec4 a=texture2D(uNoise,p.xz*.021),b=texture2D(uNoise,p.xz*.11);return smoothstep(.62,.74,a.b*.7+b.r*.4+uWet*.10)*smoothstep(.35,.9,uWet);}
void mWet(inout vec3 alb,inout float rough,inout vec3 n,vec3 p,float dark){if(uWet<=.001)return;float up=smoothstep(.72,.97,(n*mat3(viewMatrix)).y),pd=mPuddle(p)*up*(1.-smoothstep(18.,60.,distance(p,cameraPosition)));alb*=1.-dark*uWet*(1.-.25*pd);rough=mix(rough,.66,uWet*.7);rough=mix(rough,.05,pd*.96);vec3 wn=vec3(0.,1.,0.);
 if(uRain>.01&&pd>.02){vec2 g=mRing(p.xz*2.3,uTime)+mRing(p.xz*3.7+17.,uTime*1.2);wn=normalize(vec3(g.x*.35*uRain,1.,g.y*.35*uRain));}n=normalize(mix(n,(viewMatrix*vec4(wn,0.)).xyz,pd*.92));}
`;
/** Depth of the relief in metres for parallax occlusion mapping on 'high' and 'ultra' (heights: tex/<file>_h.webp, for the ground the alpha of its picture). */
const POM={stone:.042,rubble:.040,brick:.010,paver:.006,gravel:.022};
/** The view ray is followed into the relief: pUv is where it lands, pSun how much sun gets into the joint. The frame comes from screen derivatives, so depth is in true metres. */
const POM_GLSL=(D,ch='r')=>`/*fx:pom*/
vec2 pUv=vMapUv,pDx=dFdx(vMapUv),pDy=dFdy(vMapUv);float pSun=1.;
{float cd=length(vViewPosition),fd=1.-smoothstep(8.,14.,cd);vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),N=normalize(vNormal),a=cross(q1,N),b=cross(N,q0);float det=dot(q0,a);
 if(fd>0.&&abs(det)>1e-13){vec3 E=-vViewPosition/cd,gu=(a*pDx.x+b*pDy.x)/det,gv=(a*pDx.y+b*pDy.y)/det;float c=max(-dot(E,N),.15),D=${D.toFixed(4)}*fd,lod=max(0.,.5*log2(max(max(dot(pDx,pDx),dot(pDy,pDy))*524288.,1e-6))-.25),n=floor(mix(20.,8.,c)),st=1./n,r=1.,h=textureLod(tH,pUv,lod).${ch},ph=h,pr=1.;vec2 dir=vec2(dot(E,gu),dot(E,gv))/c*D;
  for(int i=0;i<20;i++){if(h>=r||float(i)>=n)break;ph=h;pr=r;r-=st;h=textureLod(tH,pUv+dir*(1.-r),lod).${ch};}
  float t=h>=r&&pr>r?clamp((h-r)/max(h-r+pr-ph,1e-4),0.,1.):0.;r=mix(r,pr,t);pUv+=dir*(1.-r);
#if NUM_DIR_LIGHTS>0
  vec3 L=directionalLights[0].direction;float cl=dot(L,N);if(cl>.03&&r<.97){vec2 ld=vec2(dot(L,gu),dot(L,gv))/max(cl,.12)*D;float s=0.;for(int i=1;i<6;i++){float k=r+(1.-r)*float(i)/6.;s=max(s,(textureLod(tH,pUv+ld*(k-r),lod+.5).${ch}-k)*(1.-float(i)*.1));}pSun=1.-smoothstep(.02,.22,s)*fd*.8;}
#endif
 }}
`;
/** Car paint: a coloured metallic coat that darkens towards the edge, tiny mirrors in it that sparkle one by one in the sun, clear lacquer on top. */
const FLAKE=`varying vec3 vOb;varying float vPf;
vec3 fh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float flk(vec3 p,float c,vec3 N,vec3 H){vec3 r=fh(floor(mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*p/c+211.7));return pow(saturate(dot(normalize(N+(r-.5)*.52),H)),420.)*step(.62,fract(r.x*7.7+r.y*3.3));}`;
// mean linear colour of each albedo texture, used where many materials are folded into one
const AVG={"g_asphalt":[0.108,0.103,0.097],"brick":[0.559,0.557,0.556],"concrete":[0.604,0.588,0.572],"court":[0.795,0.795,0.781],"fabric":[0.746,0.746,0.746],"granite":[0.539,0.539,0.539],"g_lawn":[0.094,0.14,0.033],"g_gravel":[0.2,0.166,0.135],"jaali":[0.828,0.812,0.798],"mesh":[0.831,0.831,0.831],"g_paver":[0.6,0.567,0.532],"plaster":[0.848,0.83,0.808],"plasterold":[0.744,0.713,0.682],"roofdeck":[0.1,0.092,0.083],"rubble":[0.232,0.192,0.158],"sand":[0.554,0.406,0.216],"sheet":[0.745,0.744,0.742],"g_soil":[0.246,0.143,0.084],"solar":[0.091,0.102,0.138],"stone":[0.498,0.493,0.485],"terrazzo":[0.616,0.559,0.498],"tile":[0.866,0.85,0.837],"wood":[0.64,0.59,0.535]};
export function makeMats(W){
  const L=new THREE.TextureLoader(),cache=new Map(),paints=new Map(),hts=new Map(),hq=()=>W.quality==='high'||W.quality==='ultra',ok=k=>!W.fxOff?.has(k),pom=k=>POM[k]&&hq()&&ok('pom')&&(hts.has(k)||GAIN[k]&&cache.get(k)?.map),have=new Set(W.data.tex||[]),aniso=()=>W.quality==='low'?2:8;
  const noise=L.load('tex/skynoise.webp');noise.wrapS=noise.wrapT=THREE.RepeatWrapping;
  const uni={uNight:{value:0},uWet:{value:0},uTime:{value:0},uRain:{value:0},uLate:{value:0},uNoise:{value:noise},tGru:{value:null},tHgt:{value:null},uHb:{value:new THREE.Vector4(0,0,1,1)}};
  {const g=L.load('tex/grunge.webp');g.wrapS=g.wrapT=THREE.RepeatWrapping;g.anisotropy=4;uni.tGru.value=g;const t=W.terrain?.inner;if(t){const h=new Uint16Array(t.w*t.h);for(let i=0;i<h.length;i++)h[i]=THREE.DataUtils.toHalfFloat(t.v[i]-500);const x=new THREE.DataTexture(h,t.w,t.h,THREE.RedFormat,THREE.HalfFloatType);x.minFilter=x.magFilter=THREE.LinearFilter;x.needsUpdate=true;uni.tHgt.value=x;uni.uHb.value.set(t.x0-t.s/2,t.z0-t.s/2,t.w*t.s,t.h*t.s)}}
  const pend=new Set();function tex(file,srgb){let done;const pr=new Promise(r=>done=r);pend.add(pr);const t=L.load('tex/'+file+'.webp',()=>{pend.delete(pr);done()},undefined,()=>{pend.delete(pr);done()});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso();if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
  const maps=(m,key)=>{const[file,,rough]=DEF[key];if(!file)return;if(!m.map&&have.has(file+'_a'))m.map=tex(file+'_a',true);if(!m.normalMap&&have.has(file+'_n')&&W.quality!=='low'){m.normalMap=tex(file+'_n');m.normalScale.set(1,1)}if(!m.roughnessMap&&have.has(file+'_r')&&hq()){m.roughnessMap=tex(file+'_r');m.roughness=1}if(POM[key]&&hq()&&!hts.has(key)&&have.has(file+'_h'))hts.set(key,tex(file+'_h'));for(const k of['map','normalMap','roughnessMap'])if(m[k]&&m[k].anisotropy!==aniso()){m[k].anisotropy=aniso();m[k].needsUpdate=!!m[k].image}m.needsUpdate=true};
  function make(key){const d=DEF[key];if(!d){console.warn('unknown material',key);return make('plaster')}
    if(key==='carpaint'){const m=new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:.82,metalness:0});m.name=key;m.shadowSide=THREE.DoubleSide;return carPaint(m,true)}
    const[file,,rough,metal,x]=d,m=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:rough,metalness:metal,...(x||{})});m.name=key;if(key!=='glassClear')m.shadowSide=THREE.DoubleSide;
    maps(m,key);if(key==='glass')m.envMapIntensity=1.1;
    const windows=key==='glass',lamp=key==='lamp',ground=/paver|asphalt|soil|gravel|concrete|roofdeck|court|sand|grass/.test(key),lace=/jaali|mesh/.test(key),v=VARY[key],leafy=key==='leaf',gain=GAIN[key],wall=WALL[key];
    if(windows||lamp||ground||lace||v||leafy){m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWp=(modelMatrix*wq).xyz;}');
      let f=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;'+WET_GLSL);
      if(v){const two=v[1]&&W.quality!=='low';f=f.replace('#include <map_fragment>',`vec4 mN=texture2D(uNoise,vWp.xz*.0131+vWp.y*vec2(.019,.013)),mN2=texture2D(uNoise,vWp.zx*.0037+.31);
#ifdef USE_MAP
vec4 mT=texture2D(map,vMapUv);${two?'vec2 mU=mat2(.829,-.559,.559,.829)*vMapUv*.431+.37;mT.rgb=mix(mT.rgb,texture2D(map,mU).rgb,smoothstep(.40,.62,mN.b));':''}${gain?`mT.rgb*=vec3(${gain.map(x=>x.toFixed(3))});mT.a=1.;`:''}diffuseColor*=mT;
#endif
{float q=(mN.r-.5)*1.3+(mN2.r-.5)*1.1;diffuseColor.rgb*=1.+${v[0].toFixed(3)}*q*2.;diffuseColor.rgb*=mix(vec3(1.),vec3(1.03,1.,.95),clamp((mN2.b-.5)*2.,-1.,1.)*${(v[0]*3).toFixed(3)});}`)}
      if(gain)f=f.replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace('* 2.0 - 1.0;','* 2.0 - 1.0;\n diffuseColor.rgb*=mix(1.,mapN.z*.5+.5,.6);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));'));
      if(wall&&W.quality!=='low')f=f.replace('#include <common>','#include <common>\nuniform sampler2D tGru,tHgt;uniform vec4 uHb;').replace('#include <color_fragment>','#include <color_fragment>\n'+WEAR(wall,key==='plasterOld'));
      if(leafy&&W.leafTex){s.uniforms.tLA={value:W.leafTex.A};s.uniforms.tLN={value:W.leafTex.N};f=f.replace('#include <common>','#include <common>\nuniform sampler2DArray tLA,tLN;').replace('#include <color_fragment>',`#include <color_fragment>
vec3 lw=abs(normalize(cross(dFdx(vWp),dFdy(vWp))));vec3 lu=vec3((lw.y>.6?vWp.xz:lw.x>lw.z?vWp.zy:vWp.xy)*1.25,20.);{vec3 t=texture(tLA,lu).rgb;diffuseColor.rgb*=clamp(mix(vec3(dot(t,vec3(.3,.6,.1))/.117),t/vec3(.072,.154,.03),.35),.18,2.6);}`).replace('#include <normal_fragment_maps>','{vec2 q=texture(tLN,lu).xy*2.-1.;normal=normalize(normal+(viewMatrix*vec4(lw.y>.6?vec3(q.x,0.,q.y):lw.x>lw.z?vec3(0.,q.y,q.x):vec3(q.x,q.y,0.),0.)).xyz*.7);}')}
      if(lace)f=f.replace('#include <map_fragment>',`float mLod=0.;
#ifdef USE_MAP
{vec4 mT=texture2D(map,vMapUv);vec2 q=vMapUv*vec2(textureSize(map,0)),a=dFdx(q),b=dFdy(q);mLod=max(0.,.5*log2(max(dot(a,a),dot(b,b))));diffuseColor*=mT;}
#endif`).replace('#include <alphatest_fragment>','{float a=diffuseColor.a,e=clamp((a-.5)/max(fwidth(a),1e-4)+.5,0.,1.);diffuseColor.a=mix(e,a,smoothstep(.6,2.2,mLod));if(diffuseColor.a<.03)discard;}');
      if(windows)f=f.replace('#include <color_fragment>',`#include <color_fragment>
vec3 gW=normalize(cross(dFdx(vWp),dFdy(vWp)));vec2 gT=normalize(vec2(-gW.z,gW.x)+vec2(1e-4,0.));float gU=dot(vWp.xz,gT);vec3 gC=vec3(floor(gU/.82),floor(vWp.y/1.05),floor(dot(vWp.xz,gW.xz)*.5));float gH=h31(gC),gK=h31(gC+7.);
// behind some panes hangs a pale curtain or a sheet of paper, others are simply dark
diffuseColor.rgb=mix(diffuseColor.rgb*(.55+.6*gK),vec3(.34,.315,.27)*(.75+.25*sin(gU*38.+gH*9.)),step(.84,gH)*.55);`)
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec2 a=vec2(gH-.5,gK-.5)*.030+vec2(sin(vWp.y*5.1+gH*20.),sin(gU*4.3+gK*20.))*.0045;normal=normalize(normal+(viewMatrix*vec4(gT.x*a.x,a.y,gT.y*a.x,0.)).xyz);}`)
        .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{vec3 r=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);float az=atan(r.x,r.z);vec3 q=texture2D(uNoise,vec2(az*.55+vWp.x*.0021,.13+vWp.z*.0013)).rgb;float top=.055+.24*smoothstep(.35,.8,q.b)+.05*q.g,sk=smoothstep(top-.012,top+.022,r.y);
// what stands opposite: trees and walls as a dark, broken line below the sky
reflectedLight.indirectSpecular*=2.7*mix(vec3(.30,.33,.24)*(.55+.9*q.r),vec3(1.),sk);}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(uNight>.01){float q=h31(floor(vWp/vec3(3.4,3.3,3.4)));float on=step(.52+.36*uLate,q);totalEmissiveRadiance+=smoothstep(.1,.6,uNight)*on*mix(vec3(1.,.70,.36),vec3(.82,.92,1.),step(.8,fract(q*7.3)))*(.30+.42*fract(q*17.))*(.72+.28*sin(vWp.y*1.9+q*40.));}');
      if(lamp)f=f.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(.25+2.6*uNight);');
      if(ground)f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nmWet(diffuseColor.rgb,roughnessFactor,normal,vWp,${v?v[2].toFixed(2):'.35'});`);else if(v)f=f.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\ndiffuseColor.rgb*=1.-${v[2].toFixed(2)}*uWet;roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.55),uWet*.6);`);
      if(pom(key)){s.uniforms.tH={value:hts.get(key)||m.map};const G=THREE.ShaderChunk,gr=(t,u)=>t.replace(`texture2D( ${u} )`,'textureGrad('+u.split(',')[0]+',pUv,pDx,pDy)');
        f=f.replace('#include <common>','#define M_POM 1\n#include <common>\nuniform sampler2D tH;').replace('vec4 mN=texture2D',POM_GLSL(POM[key],gain?'a':'r')+'vec4 mN=texture2D').replace('texture2D(map,vMapUv)','textureGrad(map,pUv,pDx,pDy)').replace('texture2D( normalMap, vNormalMapUv )','textureGrad( normalMap,pUv,pDx,pDy)').replace('#include <normal_fragment_maps>',gr(G.normal_fragment_maps,'normalMap, vNormalMapUv')).replace('#include <roughnessmap_fragment>',gr(G.roughnessmap_fragment,'roughnessMap, vRoughnessMapUv'))}
      s.fragmentShader=f};m.customProgramCacheKey=()=>key+(W.quality==='low'?'0':pom(key)?'P':'1')+(leafy&&W.leafTex?'L':'')}
    return m}
  /** Turns a MeshPhysicalMaterial with vertex colours into car paint. byUv: texture coordinate x = 1 marks painted parts, otherwise everything that is not near black. Flakes and lacquer from 'high' up. */
  function carPaint(m,byUv){paints.set(m,byUv);m.clearcoat=hq()?1:0;m.clearcoatRoughness=.06;const live=()=>hq()&&ok('paint');
    m.onBeforeCompile=s=>{if(!live()&&!byUv)return;const on=live();s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOb;varying float vPf;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position;vPf=uv.x;');
      let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+(on?'/*fx:paint*/\n'+FLAKE:'varying vec3 vOb;varying float vPf;')).replace('#include <color_fragment>',`#include <color_fragment>
float pL=dot(diffuseColor.rgb,vec3(.3,.59,.11)),pF=${byUv?'smoothstep(.4,.6,vPf)':'smoothstep(.014,.034,pL)'};${on?'diffuseColor.rgb*=mix(1.,mix(.70,1.12,abs(dot(normalize(vNormal),normalize(vViewPosition)))),pF*(1.-smoothstep(.45,.8,pL)));':''}`)
        .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(${byUv?'.82':'.55'},.42,pF);`);
      if(on)f=f.replace('#include <metalnessmap_fragment>','float metalnessFactor=pF*.30*(1.-smoothstep(.40,.75,pL));').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=pF;\n#endif').replace('#include <opaque_fragment>',`#if NUM_DIR_LIGHTS>0
{float fp=length(fwidth(vOb)),cd=length(vViewPosition),k=pF*(1.-smoothstep(6.,16.,cd));if(k>.01){vec3 Vw=normalize(vViewPosition),Ls=directionalLights[0].direction,Sc=directionalLights[0].color,H=normalize(Vw+Ls);float nl=saturate(dot(normal,Ls)),vis=clamp(reflectedLight.directDiffuse.g*PI/(nl*Sc.g*material.diffuseColor.g+1e-4),0.,1.)*step(.02,nl),e=max(0.,log2(fp*1.05/.0005)),e0=floor(e);
 float q=mix(flk(vOb,.0005*exp2(e0),normal,H),flk(vOb,.0005*exp2(e0+1.),normal,H),e-e0);outgoingLight+=Sc*vis*q*k*.12*mix(vec3(1.),diffuseColor.rgb/max(pL,.03),.65);
#if NUM_HEMI_LIGHTS>0
 vec3 up=(viewMatrix*vec4(.2,.95,.24,0.)).xyz;outgoingLight+=hemisphereLights[0].skyColor*flk(vOb+3.7,.0005*exp2(e0+1.),normal,normalize(Vw+up))*k*.05;
#endif
}}
#endif
#include <opaque_fragment>`);s.fragmentShader=f};
    m.customProgramCacheKey=()=>'carpaint'+(byUv?'U':'')+(live()?'1':'0');return m}
  const M={uni,PAL,WET_GLSL,carPaint,/** Resolves when all textures asked for so far have arrived (or after ms). */loaded:(ms=12000)=>Promise.race([Promise.all([...pend]),new Promise(r=>setTimeout(r,ms))]),/** After a quality change: load the maps this level uses. */requality(){for(const[k,m]of cache)maps(m,k);for(const m of paints.keys()){m.clearcoat=hq()&&ok('paint')?1:0;m.needsUpdate=true}},keys:Object.keys(DEF),/** mean colour of a key's texture */avg:k=>AVG[(DEF[k]||[''])[0]]||[1,1,1],tile:k=>(DEF[k]||DEF.plaster)[1],
    get(k){let m=cache.get(k);if(!m)cache.set(k,m=make(k));return m},
    /** 'plaster#aabbcc' or 'plaster:mainRed' -> [key,[r,g,b] linear] */
    parse(ref){let c=pc.get(ref);if(c)return c;const m=/^(\w+)(?:#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})|:(\w+))?$/.exec(ref);if(!m){console.warn('bad material ref',ref);return M.parse('plaster')}const col=new THREE.Color(m[2]?'#'+m[2]:m[3]?(PAL[m[3]]||(console.warn('no palette colour',m[3]),'#ff00ff')):'#ffffff');c=[m[1],[col.r,col.g,col.b]];pc.set(ref,c);return c}};
  const pc=new Map();W.on('fx',()=>M.requality());
  W.onUpdate((dt,t)=>{uni.uNight.value=W.night;uni.uWet.value=W.weather.wet;uni.uTime.value=t;uni.uRain.value=W.weather.rain;const h=W.time.h;uni.uLate.value=h<5?1:h>22?(h-22)/2:0});
  return M}
