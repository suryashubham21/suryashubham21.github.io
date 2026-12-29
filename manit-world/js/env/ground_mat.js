// The ground: photographed grass, lawn, soil, leaf litter, gravel, asphalt and pavers, laid by the distance fields of land_data.js.
// No layer repeats visibly (two shifted copies, mixed by a slow noise), layers meet by their heights, never in a straight line, and
// near the camera stones and paver joints have real depth (parallax, 'high' and 'ultra').
import * as THREE from 'three';
import {sheetArray} from './texarray.js';
import {hiQ,WU,CAU_GLSL} from './water.js';
const LAYERS=['grass','lawn','soil','litter','gravel','asphalt','paver'],SIZE=[2.4,1.7,2.3,2.4,2.1,1.5,1.6];
export async function groundTextures(W){const R=W.renderer,q=W.quality,s=q==='low'?256:q==='med'?512:1024,a=q==='low'?2:8;const[A,N]=await Promise.all([sheetArray(R,LAYERS.map(n=>['g_'+n+'_a',1,1,1]),s,{srgb:true,aniso:a}),q==='low'?null:sheetArray(R,LAYERS.map(n=>['g_'+n+'_n',1,1,1]),q==='med'?512:1024,{aniso:4})]);
  const g=new THREE.TextureLoader().load('tex/grunge.webp');g.wrapS=g.wrapT=THREE.RepeatWrapping;g.anisotropy=4;return{A,N,g}}
const PARS=`
varying vec3 vWp;uniform sampler2D tSdf,tSpl,tOut,uNoise,tGru;uniform sampler2DArray tGA,tGN;uniform vec4 uIn,uOut;uniform float uWet;float gR,gFar,gPf=0.;vec3 gN=vec3(0.);
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec2 gDx,gDy,gOa,gOb;float gMx;
void gStep(vec2 p){float k=texture2D(uNoise,p*.0113).b*7.,i=floor(k);gMx=k-i;gOa=fract(sin(vec2(3.,7.)*i)*vec2(43.7,17.3));gOb=fract(sin(vec2(3.,7.)*(i+1.))*vec2(43.7,17.3));}
// colour + height of a layer, normal and cavity go to n
vec4 lay(float L,float s,vec2 p,float w,inout vec3 n){vec2 u=p/s,x=gDx/s,y=gDy/s;
#ifdef FINE
 vec4 a=textureGrad(tGA,vec3(u+gOa,L),x,y),b=textureGrad(tGA,vec3(u+gOb,L),x,y);float m=smoothstep(.3,.7,gMx+.25*(b.a-a.a));a=mix(a,b,m);if(w>0.){vec3 q=mix(textureGrad(tGN,vec3(u+gOa,L),x,y).xyz,textureGrad(tGN,vec3(u+gOb,L),x,y).xyz,m);n=vec3(q.xy*2.-1.,q.z);}return a;
#else
 vec4 a=textureGrad(tGA,vec3(u,L),x,y);n=vec3(0.,0.,1.);return a;
#endif
}
// b lies over a: the weight is moved by the difference in height, so the higher grains win at the border
void over(inout vec4 c,inout vec3 n,vec4 d,vec3 m,float w){float k=smoothstep(0.,1.,clamp(w*1.7-.35+(d.a-c.a)*.55*(1.-abs(2.*w-1.)),0.,1.));if(w<=.003)k=0.;else if(w>=.997)k=1.;c=mix(c,d,k);n=mix(n,m,k);}
`;
const MAIN=`
vec2 p=vWp.xz;float cd=length(vViewPosition);gFar=smoothstep(30.,240.,cd);gDx=dFdx(p);gDy=dFdy(p);
vec4 k1=texture2D(uNoise,p*.0041+.2),k2=texture2D(uNoise,p.yx*.019),k3=texture2D(uNoise,p*.11);float m1=clamp((k1.r-.5)*1.25+.5,0.,1.),m2=clamp((k2.b-.5)*1.3+.5,0.,1.),n1=clamp((k3.g-.54)*1.9+.5,0.,1.);
gStep(p);vec3 mp=texture2D(tOut,(p-uOut.xy)/uOut.zw).rgb,n=vec3(0.,0.,1.),nn=n;vec4 c;
#ifdef OUTER
c=lay(0.,2.4,p,0.,n);float gl=lum(c.rgb)/.185;c.rgb=mp*mix(vec3(1.),vec3(gl),.7*(1.-gFar))*(.74+.52*m1)*(.86+.28*m2);gR=1.;
#else
vec2 q=(p-uIn.xy)/uIn.zw;vec4 sd=(texture2D(tSdf,q)-.50196)*7.969,sp=texture2D(tSpl,q);
// ragged borders: a slow wander, broken edges, crumbs
float e1=(k2.g-.54)*1.5,e2=(texture2D(uNoise,p*.43).b-.5),e3=(texture2D(uNoise,p*1.9).b-.5),rag=e1*.30+e2*.34+e3*.13;
float dry=clamp(sp.a+(m1-.5)*.5+(m2-.5)*.45,0.,1.),nd=1.-smoothstep(26.,52.,cd);
#ifdef DEEP
// stones and tufts shift with the view
{float f=1.-smoothstep(5.,11.,cd);if(f>0.){vec3 E=normalize(vWp-cameraPosition);vec2 d=E.xz/max(-E.y,.28)*.045*f;float h=textureGrad(tGA,vec3(p/2.3+gOa,2.),gDx/2.3,gDy/2.3).a;vec2 o=d*(.62-h);h=textureGrad(tGA,vec3((p+o)/2.3+gOa,2.),gDx/2.3,gDy/2.3).a;p+=mix(o,d*(.62-h),.5);}}
#endif
c=lay(0.,2.4,p,nd,n);{float l=lum(c.rgb);vec3 g0=mix(vec3(l),c.rgb,.92)*vec3(.70,.84,.62),g1=mix(vec3(l),c.rgb,.45)*vec3(1.18,1.0,.72);c.rgb=mix(g0,g1,smoothstep(.10,.80,dry))*(.78+.40*m2)*mix(vec3(1.),vec3(1.10,1.0,.84),clamp((k1.b-.5)*2.2,-1.,1.));}
float wl=smoothstep(.30,.72,sp.b+e2*.25);if(wl>.002){vec4 a=lay(1.,1.7,p,nd,nn);float y=smoothstep(.50,.78,k2.r*.62+k3.b*.38);a.rgb=mix(mix(vec3(lum(a.rgb)),a.rgb,.82)*vec3(1.36,1.24,.94),lum(a.rgb)*vec3(1.75,1.38,.74),y*.72)*(.80+.40*m2);over(c,n,a,nn,wl);}
vec4 lt=vec4(0.);vec3 ln=vec3(0.,0.,1.);float wt=smoothstep(.30,.74,sp.g+(m2-.5)*.5+e2*.4);if(wt>.002){lt=lay(3.,2.4,p,nd,ln);lt.rgb*=vec3(1.06,.98,.86)*(.80+.40*m1);over(c,n,lt,ln,wt*.94);}
vec4 so=lay(2.,2.3,p,nd,nn);so.rgb=mix(so.rgb,vec3(lum(so.rgb)),.22)*vec3(.96,.91,.85)*(.78+.46*m1)*(.86+.28*k3.b);
float ws=smoothstep(.36,.70,sp.r+(m2-.5)*.5+e2*.45);over(c,n,so,nn,ws);
// bare, trodden earth beside everything paved, then vehicle tracks
float pv=max(sd.r,max(sd.g*1.4-.2,sd.b)),sh=smoothstep(-1.45,-.05,pv+rag*2.3+(m1-.5)*1.1);over(c,n,so,nn,sh*.96);
if(wt>.002)over(c,n,lt,ln,wt*.90*(1.-smoothstep(-1.0,-.12,pv+rag*1.6)));// leaves gather on the earth under the trees too
float tr=smoothstep(-.45,.45,sd.a+rag*1.8);if(tr>.002){vec4 a=so;a.rgb=mix(a.rgb*1.10,vec3(lum(a.rgb))*vec3(1.35,1.13,.92),.35);a.a=so.a*.7;over(c,n,a,nn*vec3(.6,.6,1.),tr*.95);}
// loose stones washed to the edge of roads and tracks
{float g=smoothstep(-.75,-.1,max(sd.r,sd.a-.1)+rag*1.3)*(1.-smoothstep(-.05,.35,sd.r+rag))*smoothstep(.42,.66,k2.r*.5+k3.g*.5);if(g>.003){vec4 a=lay(4.,2.1,p,nd,nn);a.rgb*=vec3(.90,.86,.82)*(.8+.4*m1);over(c,n,a,nn,g);}}
gR=.98;float hard=0.;
// ---- pavers
float wb=smoothstep(-.03,.05,sd.b+rag*.12),wr=smoothstep(-.03,.05,sd.g+rag*.12),wp=max(wb,wr);if(wp>.002){vec2 up=vWp.xz/1.6,ux=gDx/1.6,uy=gDy/1.6;
#ifdef DEEP
 /*fx:pom*/{float fd=(1.-smoothstep(9.,15.,cd));if(fd>0.){vec3 E=normalize(vWp-cameraPosition);float c0=max(-E.y,.15),lod=max(0.,.5*log2(max(max(dot(ux,ux),dot(uy,uy))*1048576.,1e-6))-.25),N=floor(mix(18.,8.,c0)),st=1./N,r=1.,h=textureLod(tGA,vec3(up,6.),lod).a,ph=h,pr=1.;vec2 dir=E.xz/c0*(.006/1.6)*fd;for(int i=0;i<18;i++){if(h>=r||float(i)>=N)break;ph=h;pr=r;r-=st;h=textureLod(tGA,vec3(up+dir*(1.-r),6.),lod).a;}float t=h>=r&&pr>r?clamp((h-r)/max(h-r+pr-ph,1e-4),0.,1.):0.;up+=dir*(1.-mix(r,pr,t));}}
#endif
 vec4 a=textureGrad(tGA,vec3(up,6.),ux,uy);
#ifdef FINE
 {vec3 z=textureGrad(tGN,vec3(up,6.),ux,uy).xyz;nn=vec3(z.xy*2.-1.,z.z);}
#endif
 float jt=1.-smoothstep(.25,.62,a.a),dl=lum(a.rgb);vec3 gc=a.rgb*vec3(1.13,1.12,1.08)*(.84+.32*m1),rc=mix(vec3(dl),a.rgb,.5)*vec3(1.56,.62,.55)*(.82+.36*m1);
 // sand film, worst near the edges and in low spots, dark stains, green in the damp joints
 vec4 gu=texture2D(tGru,vWp.xz/7.3);float ed=1.-smoothstep(.05,1.9,max(sd.b,sd.g)+rag*1.6),fl=clamp(.05+.50*smoothstep(.54,.82,k2.b*.6+k3.b*.4)+.75*ed*ed,0.,.9)*(.55+.45*jt+.3*(gu.g-.4));vec3 sand=vec3(.50,.40,.285)*(.8+.4*m1);
 a.rgb=mix(gc,rc,step(wb,wr));a.rgb=mix(a.rgb,sand,clamp(fl,0.,.85));a.rgb=mix(a.rgb,sand*.58,jt*.62);a.rgb*=1.-.30*smoothstep(.45,.85,gu.g)*smoothstep(.45,.7,k1.g)-.18*smoothstep(.62,.8,k3.r);a.rgb=mix(a.rgb,vec3(.075,.105,.03)*(1.+m2),jt*.75*smoothstep(.54,.72,k2.g*.55+k1.b*.45));
 c.a*=.4;over(c,n,a,nn,wp);gR=mix(gR,.88,wp);hard=wp;}
// ---- asphalt
float da=sd.r+rag*.62,wa=smoothstep(-.06,.07,da);if(wa>.002){vec4 a=lay(5.,1.5,vWp.xz,nd,nn);vec4 g1=texture2D(tGru,vWp.xz/6.1+k2.rg*.12),g2=texture2D(tGru,vWp.xz/27.+.3);float d=sd.r;
 a.rgb=pow(a.rgb,vec3(1.12))*vec3(1.30,1.24,1.16)*(.72+.46*m1)*(.88+.24*m2);
 // wheels have polished two bands, oil and rubber lie between them; one old patch here and there; cracks where the surface is tired
 float wh=(exp(-pow((d-1.05)/.34,2.))+exp(-pow((d-2.65)/.36,2.)))*smoothstep(3.9,3.4,d+.0);wh*=smoothstep(.25,.75,k2.r*.5+k3.b*.5);a.rgb*=1.+.09*wh-.07*exp(-pow((d-1.85)/.34,2.))*smoothstep(.3,.7,k2.g);float pt=smoothstep(.70,.73,g2.g+e3*.05)*step(.5,k1.r);a.rgb*=1.-.30*pt;
 float tired=smoothstep(.50,.72,k2.b*.55+k1.g*.45)*(1.-.8*pt),cr=smoothstep(.30,.80,g1.r)*tired;a.rgb*=1.-.55*cr;a.a-=cr*.4;a.rgb=mix(a.rgb,a.rgb*vec3(.72,.70,.68),smoothstep(.60,.86,g1.g)*.45);
 // dust and sand: a thick film at the edge that thins towards the middle and settles between the stones
 float film=(1.-smoothstep(-.1,1.25,d+rag*2.2))*.72+(1.-smoothstep(.6,3.2,d+rag*3.))*.10+.10*smoothstep(.5,.8,k3.b);film*=clamp(1.25-a.a*.75,0.,1.);a.rgb=mix(a.rgb,vec3(.355,.262,.182)*(.75+.5*m1),clamp(film,0.,.88));
 nn.xy*=1.-.35*wh;c.a*=.55;over(c,n,a,nn,wa);gR=mix(gR,.93-.13*wh,wa);hard=max(hard,wa);}
c.rgb*=mix(1.,n.z,(.70-.32*hard)*(1.-gFar));gN=vec3(n.xy,0.)*(hard>.5?.90:1.35)*nd;
float pud=smoothstep(.50,.68,uWet*(1.-m2*.55-k3.r*.40+.10*(1.-k2.g)))*hard;gR=mix(gR,mix(.95,.3,uWet),max(hard,.35*uWet)*step(.001,uWet));gR=mix(gR,.05,pud);gN*=1.-.95*pud;c.rgb*=1.-(.36+.16*hard)*uWet*(1.-.25*pud);
float bw=smoothstep(130.,0.,min(min(vWp.x-uIn.x,uIn.x+uIn.z-vWp.x),min(vWp.z-uIn.y,uIn.y+uIn.w-vWp.z)));c.rgb=mix(c.rgb,mp*(.80+.40*m1)*(.7+1.6*lum(c.rgb)),bw*(1.-wa));
#endif
#ifdef CAU
// the lake: a dark wet band along the edge, silt below the water
float wy=distance(p,uLk.yz)<uLk.w?uLk.x-vWp.y:-9.;if(wy>-.4){float w0=smoothstep(-.26,-.03,wy+(n1-.5)*.12);c.rgb*=1.-.42*w0;c.rgb=mix(c.rgb,vec3(.12,.092,.052)*(.75+.5*c.a),.75*smoothstep(-.03,.35,wy));gR=mix(gR,.62,w0);}
#endif
diffuseColor.rgb=c.rgb;`;
/** Material of the inner (outer=false) and the outer terrain. X from groundTextures, U holds the maps tSdf, tSpl, tOut, uIn, uOut. */
export function groundMat(W,X,U,outer){const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0});m.name=outer?'landOuter':'land';m.defines={...(m.defines||{}),...(outer?{OUTER:1}:{}),...(X.N?{FINE:1}:{})};
  const set=()=>{const f=outer?{}:{CAU:hiQ(W),DEEP:!!X.N&&/high|ultra/.test(W.quality)&&!W.fxOff?.has('pom')};for(const k in f)if(!!m.defines[k]!==f[k]){if(f[k])m.defines[k]=1;else delete m.defines[k];m.needsUpdate=true}};set();W.on('quality',set);W.on('fx',set);
  const V={...U,tGA:{value:X.A},tGN:{value:X.N},tGru:{value:X.g},uNoise:W.mats.uni.uNoise,uWet:W.mats.uni.uWet};
  m.userData.fresh=()=>{V.tGA.value=X.A;V.tGN.value=X.N;V.tGru.value=X.g;m.defines.FINE=1;set();m.needsUpdate=true};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,V);if(!outer)Object.assign(s.uniforms,{uLk:WU.uLk,uGl:WU.uGl,tCau:WU.tCau});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>'+PARS+`\n#ifdef CAU\nuniform vec4 uLk;uniform vec3 uGl;${CAU_GLSL}\n#endif`).replace('#include <map_fragment>',MAIN).replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>','#ifdef FINE\nnormal=normalize(normal+(viewMatrix*vec4(gN.x,0.,gN.y,0.)).xyz);\n#endif')
      .replace('#include <aomap_fragment>',`#ifdef CAU
if(wy>0.){float k=smoothstep(0.,.10,wy)*exp(-wy*.9)*(1.-smoothstep(28.,62.,cd))*smoothstep(.03,.16,uGl.y);if(k>.01)reflectedLight.directDiffuse*=mix(1.,1.15*cau(p-uGl.xz/max(uGl.y,.25)*wy*.7,abs(wy-.45)*2.2),k);}
#endif
#include <aomap_fragment>`)};
  m.customProgramCacheKey=()=>'land2'+outer+!!X.N;return m}
