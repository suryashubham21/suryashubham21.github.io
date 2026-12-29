// Shader side of the atmosphere, installed once into three's shader chunks so that EVERY material gets it:
//  - fog in linear light with height falloff, a warm side towards the sun, a low mist layer and a fade to the horizon at the world's edge
//  - two shadow maps for the sun (sharp near the player, wide behind it), on 'ultra' three (one in between), blended together
//  - lamps cost nothing where they do not reach
//  - the film look (ACES filmic, in place of three's CustomToneMapping) used by all quality levels
import * as THREE from 'three';
import {SKYMAP} from './clouds.js';
/** 7 x vec4, shared by reference with every material: 0 haze colour away from the sun + density, 1 towards the sun + 1/height, 2 sideways + mist density,
 *  7 middle x,z of the height picture, 1/width, height it counts from, 8 step of the noise from frame to frame, strength of the sky shade, picture width in points, light of tubes in rooms
 *  3 sun x,z + base height + mist 1/height, 4 fade start, fade end, time, mist patchiness, 5 mist colour + cloud shadow strength, 6 cloud shadow offset x,z, cover, scale */
export const FOG=new Float32Array(36);
/** Heights seen from straight above round the camera, blurred step by step (sky.js draws it): tells every surface how much of the sky it sees. Not marked as a texture, so that three hands the same one to every material. */
export const TOP={value:null};
export const FOG_GLSL=`
uniform vec4 mFog[9];
vec3 mHaze(vec3 d){vec2 h=d.xz/max(length(d.xz),1e-4);float t=.5+.5*dot(h,mFog[3].xy);vec3 A=mFog[0].rgb,B=mFog[1].rgb,S=mFog[2].rgb;float q=2.*t-1.;return t<.5?mix(A,S,smoothstep(0.,1.,2.*t)):mix(S,B,q*q);}
float mTau(float D,float k,float y0,float y1,float L){float a=clamp(y0*k,-1.5,70.),b=clamp(y1*k,-1.5,70.),q=b-a;return D*L*(abs(q)<.002?exp(-a):(exp(-a)-exp(-b))/q);}
vec4 mFogAt(vec3 v,vec3 cam){float L=length(v),y0=cam.y-mFog[3].z,y1=y0+v.y;float t1=mTau(mFog[0].w,mFog[1].w,y0,y1,L),t2=0.;
 if(mFog[2].w>0.){t2=mTau(mFog[2].w,mFog[3].w,y0,y1,L);vec2 p=(cam.xz+v.xz)*.0042,w=vec2(mFog[4].z*.011,mFog[4].z*.006);float n=sin(p.x*1.3+w.x+1.7*sin(p.y*.9-w.y))*sin(p.y*1.1+w.y+1.3*sin(p.x*.7+w.x*.6));t2*=max(.12,1.+mFog[4].w*n);}
 float e=smoothstep(mFog[4].x,mFog[4].y,L);return vec4(mix(mHaze(v),mFog[5].rgb,t2/(t1+t2+1e-5)),1.-(1.-e)*exp(-t1-t2));}
`;
/** ACES filmic: the fitted RRT + ODT (S. Hill) with its colour matrices. Before it a small look: a little less contrast so that shadows stay open,
 *  exposure set so that sunlit cream walls keep their tone, a little more colour. After it cool shadows and creamy highlights. */
const LOOK=`vec3 mRRT(vec3 v){return (v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);}
vec3 CustomToneMapping(vec3 c){const vec3 Y=vec3(.2126,.7152,.0722);
 c=clamp(c*toneMappingExposure,0.,200.);float l=max(dot(c,Y),1e-5);c*=1.60*pow(l*5.5556,-.025);l=max(dot(c,Y),1e-5);
 // part of it keeps the hue of the light, so that blue skies and cream walls do not fade to grey on the shoulder of the curve
 float g=mRRT(vec3(l)).x;vec3 b=c*(g/l);b=mix(b,vec3(g),smoothstep(.85,2.2,max(b.r,max(b.g,b.b))));
 c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=mRRT(c);c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);c=mix(c,min(b,vec3(1.)),.42);
 l=dot(c,Y);return clamp(c*mix(vec3(.975,1.,1.045),vec3(1.03,1.01,.97),smoothstep(.02,.5,l)),0.,1.);}`;
let done=false;
export function installAir(){if(done)return;done=true;const C=THREE.ShaderChunk,miss=[];
  const rep=(k,a,b)=>{if(!C[k].includes(a)){miss.push(k);return}C[k]=C[k].replace(a,b)};
  // shared uniform on every built-in shader (typed arrays are passed on by reference when three clones uniforms)
  THREE.UniformsLib.fog.mFog={value:FOG};THREE.UniformsLib.fog.mTop={value:TOP.value};for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k].uniforms;if(u&&u.fogColor){u.mFog={value:FOG};u.mTop={value:TOP.value}}}
  C.fog_pars_vertex='#ifdef USE_FOG\n varying float vFogDepth;varying vec3 vFogW;\n#endif\n';
  C.fog_vertex='#ifdef USE_FOG\n vFogDepth=-mvPosition.z;vFogW=mvPosition.xyz*mat3(viewMatrix);\n#endif\n';
  C.fog_pars_fragment='#ifdef USE_FOG\n uniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogW;\n#ifdef FOG_EXP2\n uniform float fogDensity;\n#else\n uniform float fogNear,fogFar;\n#endif\n'+FOG_GLSL+'#endif\n';
  const F='#if defined(USE_FOG)&&!defined(M_FOGGED)\n#define M_FOGGED\n {vec4 mF=mFogAt(vFogW,cameraPosition);gl_FragColor.rgb=mix(gl_FragColor.rgb,mF.rgb,mF.a);}\n#endif\n';
  C.fog_fragment=F;C.tonemapping_fragment=F+C.tonemapping_fragment;
  rep('tonemapping_pars_fragment','vec3 CustomToneMapping( vec3 color ) { return color; }',LOOK);
  // sun: map 0 = near, map 1 = wide, map 2 = middle
  rep('lights_fragment_begin','#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )',`
#if NUM_DIR_LIGHTS >= 2 && defined( RE_Direct )
 {DirectionalLight sunL=directionalLights[0];getDirectionalLightInfo(sunL,directLight);
 #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS >= 2
 if(receiveShadow&&dot(geometryNormal,directLight.direction)>0.){vec2 q0=abs(vDirectionalShadowCoord[0].xy-.5)*2.,q1=abs(vDirectionalShadowCoord[1].xy-.5)*2.;float e0=smoothstep(.86,.98,max(q0.x,q0.y)),e1=smoothstep(.8,1.,max(q1.x,q1.y)),s0=1.,s1=1.;
  if(e0<1.){DirectionalLightShadow q=directionalLightShadows[0];s0=mSoft(directionalShadowMap[0],q.shadowMapSize,q.shadowBias,q.shadowRadius,479.,vDirectionalShadowCoord[0]);}
  #if NUM_DIR_LIGHT_SHADOWS > 2
  vec2 q2=abs(vDirectionalShadowCoord[2].xy-.5)*2.;float e2=smoothstep(.84,.98,max(q2.x,q2.y)),s2=1.;
  if(e0>0.&&e2<1.){DirectionalLightShadow q=directionalLightShadows[2];s2=mSoft(directionalShadowMap[2],q.shadowMapSize,q.shadowBias,q.shadowRadius,759.,vDirectionalShadowCoord[2]);}
  if(e0>0.&&e2>0.&&e1<1.){
  #else
  if(e0>0.&&e1<1.){
  #endif
  DirectionalLightShadow q=directionalLightShadows[1];s1=mix(getShadow(directionalShadowMap[1],q.shadowMapSize,1.,q.shadowBias,1.3,vDirectionalShadowCoord[1]),1.,e1);}
  #if NUM_DIR_LIGHT_SHADOWS > 2
  s1=mix(s2,s1,e2);
  #endif
  directLight.color*=mix(1.,mix(s0,s1,e0),directionalLightShadows[0].shadowIntensity);}
 #endif
 #ifdef USE_FOG
 directLight.color*=mCloudShade(vFogW+cameraPosition);
 #endif
 #ifdef M_POM
 directLight.color*=pSun;
 #endif
 RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
#elif ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )`);
  C.fog_pars_fragment=C.fog_pars_fragment.replace(/#endif\n$/,`uniform sampler2D mTop;
float mOver(vec2 p,float y,float lod){vec2 m=textureLod(mTop,p,lod).rg;float v=max(m.g-m.r*m.r,.03),d=y-m.r,k=.5*v/(v+d*d);return d>0.?k:1.-k;}\nfloat mRoof(vec2 p,float y){vec2 m=textureLod(mTop,p,1.6).ba;float v=max(m.g-m.r*m.r,.10),d=y-m.r,k=.5*v/(v+d*d);return smoothstep(.45,.95,d>0.?k:1.-k);}\nfloat mIn=0.;/* 1 = inside a room */
float mSkySeen(vec3 w,vec3 n){vec2 u=(w.xz-mFog[7].xy)*mFog[7].z,e=abs(u);float rim=smoothstep(.5,.44,max(e.x,e.y));if(rim<=0.)return 1.;u+=.5;vec2 o=n.xz*mFog[7].z;float y=w.y-mFog[7].w,s=log2(mFog[7].z*mFog[8].z);mIn=rim*mRoof(u,y+1.5);return 1.-rim*(.42*mOver(u+o*1.3,y+.55,1.3+s)+.33*mOver(u+o*4.5,y+1.9,3.2+s)+.25*mOver(u+o*13.,y+7.,4.9+s));}
float mCloudShade(vec3 w){if(mFog[5].w<=0.)return 1.;vec2 p=w.xz*mFog[6].w+mFog[6].xy;float n=sin(p.x+1.9*sin(p.y*.61+.7))*sin(p.y*1.13+1.6*sin(p.x*.53))+.35*sin(p.x*2.7+p.y*1.9)*sin(p.y*3.1-p.x*1.3);return 1.-mFog[5].w*smoothstep(mFog[6].z,mFog[6].z+.55,n);}\n#endif\n`);
  {const k='lights_fragment_begin',t=C[k].replace(/(shadowCameraFar \) : 1\.0;\s*#endif\s*)RE_Direct\(/,'$1if ( directLight.visible ) RE_Direct(');if(t===C[k])miss.push('point lights');C[k]=t}
  // sunlight with soft edges: sharp where a thing touches the ground, wider the further away it stands (the sun is half a degree across).
  // shadowRadius > 0 = points of the shadow picture per metre, < 0 = plain small blur of that many points
  C.shadowmap_pars_fragment+=`
#if defined(USE_SHADOWMAP)&&defined(SHADOWMAP_TYPE_PCF)&&NUM_DIR_LIGHT_SHADOWS>0
float mSoft(sampler2DShadow m,vec2 size,float bias,float tpm,float range,vec4 q){vec3 c=q.xyz/q.w;c.z+=bias;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;
 #ifdef USE_FOG
 float ph=(interleavedGradientNoise(gl_FragCoord.xy)+mFog[8].x)*PI2;
 #else
 float ph=interleavedGradientNoise(gl_FragCoord.xy)*PI2;
 #endif
 vec2 px=1./size;float s=0.;
 if(tpm<0.){for(int i=0;i<5;i++)s+=texture(m,vec3(c.xy+vogelDiskSample(i,5,ph)*px*-tpm,c.z));return s*.2;}
 float a=0.,b=0.;vec2 w=px*tpm;for(int i=0;i<4;i++){a+=texture(m,vec3(c.xy+vogelDiskSample(i,4,ph)*w*.12,c.z-2.6/range));b+=texture(m,vec3(c.xy+vogelDiskSample(i,4,ph+2.)*w*.26,c.z-11./range));}
 float r=mix(.016,.075,min(1.,2.-a*.5));r=mix(r,.21,min(1.,2.-b*.5));vec2 k=px*max(r*tpm,1.1);
 for(int i=0;i<11;i++)s+=texture(m,vec3(c.xy+vogelDiskSample(i,11,ph)*k,c.z));return s/11.;}
#endif
`;
  // light from the sky reaches a surface only as far as roofs, trees and walls round it leave the sky open
  C.lights_fragment_maps+=`
#if defined(USE_FOG)&&defined(RE_IndirectDiffuse)
 if(mFog[8].y>0.){vec3 nW=geometryNormal*mat3(viewMatrix);float oc=mSkySeen(vFogW+cameraPosition,nW);mIn*=smoothstep(.62,.22,oc);vec3 k3=mix(mix(vec3(1.),vec3(.30,.285,.265),mFog[8].y),vec3(1.),oc);
 // in a room: daylight that came in by the windows and went round the walls, and the tube lights. No sky from above, no blue
 vec3 rm=mFog[5].rgb;rm=vec3(dot(rm,vec3(.25,.6,.15)))*vec3(1.05,1.,.91);vec3 E0=(rm*.82+mFog[8].w*vec3(1.,.93,.80))*(.88+.22*nW.y);
 irradiance=mix(irradiance*k3,E0*2.2,mIn);iblIrradiance=mix(iblIrradiance*k3,E0*1.1,mIn);
 #if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
 radiance=mix(radiance*mix(vec3(1.),k3,mix(.45,1.,smoothstep(.1,.6,material.roughness))),(E0*.55+.10*radiance),mIn);
 #ifdef USE_CLEARCOAT
 clearcoatRadiance=mix(clearcoatRadiance*mix(vec3(1.),k3,.5),E0*.6,mIn);
 #endif
 #endif
 }
#endif
`;
  // rough things (grass, brick, plaster) must not turn milky at a glancing angle
  {const k='lights_physical_fragment',t=C[k].replaceAll('material.specularF90 = 1.0;','material.specularF90 = mix(1.,.06,smoothstep(.55,.92,material.roughness));');if(t===C[k])miss.push('specular');C[k]=t}
  // mirrors show the drawn sky at its real brightness, not the even fill light
  if(THREE.ShaderChunk.lights_pars_begin.includes('getHemisphereLightRadiance'))rep('lights_pars_begin','radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );','radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness )*smoothstep(.25,.8,roughness);');
  rep('lights_fragment_maps','radiance += iblRadiance;','radiance += iblRadiance*mix(2.05,1.,smoothstep(.25,.8,material.roughness));');
  // alpha of the picture = 1 - mirror strength of wet or polished level ground; post.js uses it for reflections
  C.opaque_fragment+='\n#if defined(STANDARD)&&defined(OPAQUE)\n gl_FragColor.a=1.-.97*smoothstep(.26,.06,roughnessFactor)*smoothstep(.95,.995,(nonPerturbedNormal*mat3(viewMatrix)).y)*(1.-metalnessFactor);\n#ifdef USE_FOG\n gl_FragColor.a=mix(gl_FragColor.a,1.,mIn*.9);\n#endif\n#endif\n';
  if(miss.length)console.warn('air: shader parts not found',miss.join())}
// ---- the sky dome
export const DOME_VERT='varying vec3 vD;void main(){vD=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}';
export const NA=40,NE=36,AZP=1.5; // sky table: azimuth away from the sun (closer steps near it) x height
export const DOME_FRAG=`
varying vec3 vD;uniform sampler2D uSky,uNoise,uHigh,tC0,tC1;uniform vec3 uSun,uSunCol,uMoon,uCloudLit,uCloudAmb,uHighLit,uGround;uniform vec4 uCloud;/*cover,grey,time,night*/uniform vec4 uCw,uCo;uniform mat3 uStar;uniform float uFlash,uHaz;
${FOG_GLSL}${SKYMAP}
#include <common>
vec3 sky(vec3 d){float el=asin(clamp(d.y,0.,1.)),az=acos(clamp(dot(d.xz/max(length(d.xz),1e-4),uSun.xz/max(length(uSun.xz),1e-4)),-1.,1.));vec2 n=vec2(${NA}.,${NE}.);return texture2D(uSky,(vec2(pow(az/3.14159265,${(1/AZP).toFixed(5)}),sqrt(el/1.5707963))*(n-1.)+.5)/n).rgb;}
vec4 nz4(vec2 p){return texture2D(uNoise,p);}
float hs(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
vec3 stars(vec3 d){vec3 s=uStar*d,o=vec3(0.);float w=clamp(length(fwidth(d))*.62,.0004,.0016);for(int k=0;k<2;k++){float g=k==0?34.:80.;vec3 q=s*g,ip=floor(q);float h=hs(ip);if(h>(k==0?.95:.92)){vec3 c=normalize(ip+.5+(vec3(hs(ip+3.1),hs(ip+7.7),hs(ip+1.3))-.5)*.7);float a=length(s-c),b=pow(hs(ip+5.5),14.)*.85+.016;o+=b*exp(-a*a/(w*w*.5))*mix(vec3(1.,.84,.66),vec3(.76,.86,1.),hs(ip+9.2));}}
 float mw=exp(-pow(dot(s,vec3(.46,-.19,.87))*4.2,2.));o+=mw*vec3(.05,.055,.07)*(.35+nz4(s.xy*.8+s.z*.31).b)*.06;return o;}
void main(){vec3 d=normalize(vD),c,sunD=vec3(0.);
 #ifdef ENV
 if(d.y<0.){float k=smoothstep(0.,-.12,d.y);c=mix(mHaze(d),uGround,k);}else
 #endif
 {c=sky(d);float up=smoothstep(-.01,.03,d.y),mu=dot(d,uSun);vec4 k=vec4(0.);
 if(uCw.y>0.&&d.y>.004){k=texture2D(tC0,mSkyUv(mDrift(d,uCo.xy)));if(uCw.x<1.)k=mix(texture2D(tC1,mSkyUv(mDrift(d,uCo.zw))),k,smoothstep(0.,1.,uCw.x));}
 float veil=0.;vec3 vc=vec3(0.);if(d.y>.02&&uCloud.y<.9){vec2 p=d.xz*(17000./(d.y+sqrt(d.y*d.y+.0027)))+uCloud.z*vec2(14.,5.);float a=texture2D(uHigh,p/31000.).r,b=nz4(p/93000.+.3).r;veil=a*smoothstep(.40,.68,b)*(1.-uCloud.y)*smoothstep(.02,.16,d.y);vc=uHighLit*(.55+.9*pow(max(mu,0.),5.)+1.6*pow(max(mu,0.),40.));}
 #ifndef ENV
 float n=uCloud.w;if(n>.02&&d.y>-.01)c+=stars(d)*n*n*smoothstep(.03,.35,d.y)*pow(1.-uCloud.y,4.)*clamp(1.-dot(c,vec3(9.)),0.,1.);
 float ma=length(d-uMoon);if(ma<.0118&&uMoon.y>-.02){vec3 rt=normalize(cross(vec3(0.,1.,0.),uMoon)),u2=cross(uMoon,rt);vec2 q=vec2(dot(d,rt),dot(d,u2))/.0098;float rr=dot(q,q);if(rr<1.){vec3 nn=normalize(rt*q.x+u2*q.y-uMoon*sqrt(1.-rr));float li=smoothstep(-.06,.25,dot(nn,uSun)),mar=.62+.55*nz4(q*.17+.37).r;c+=vec3(1.,.97,.9)*li*mar*mix(.35,1.5,n)*smoothstep(1.,.93,rr)*(1.-uCloud.y);}}
 c+=vec3(.6,.72,1.)*(.016*exp(-ma*7.)+.03*exp(-ma*40.))*n*step(-.02,uMoon.y)*(1.-uCloud.y);
 // the sun: a small disc brighter than anything else, and the glare round it that the haze makes
 c+=uSunCol*(pow(max(mu,0.),1400.)*.60+pow(max(mu,0.),180.)*.10+pow(max(mu,0.),24.)*.018)*(1.-uCloud.y)*up;
 sunD=uSunCol*(smoothstep(.99994,.99998,mu)*30.+1.1*pow(max(mu,0.),5000.)+.22*pow(max(mu,0.),420.))*up*(1.-uCloud.y)*(1.-k.a*.96)*(1.-veil*.5);
 #else
 c=mix(vec3(dot(c,vec3(.25,.6,.15))),c,.80);
 #endif
 c=mix(c,vc,veil*.62);
 if(k.a>.002){float D=k.b/k.a*60000.;vec3 C=uCloudLit*k.r+uCloudAmb*k.g;C=mix(sky(vec3(d.x,max(d.y,.01),d.z))*k.a,C,exp(-D*uHaz));c=c*(1.-k.a)+C;}
 #ifndef ENV
 c+=uFlash*vec3(.7,.75,.9)*(.4+.6*k.a);
 #endif
 vec4 f=mFogAt(d*14000.,vec3(cameraPosition.x,max(cameraPosition.y,mFog[3].z),cameraPosition.z));f.a*=.85*smoothstep(.20,0.,max(d.y,0.));c=mix(c,f.rgb,f.a)+sunD*(1.-.65*f.a);}
 gl_FragColor=vec4(max(c,0.),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #ifdef TONE_MAPPING
 gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
 #endif
}`;
