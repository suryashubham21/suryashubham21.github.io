// Realistic people: modelled and photo-textured characters (Microsoft Rocketbox, MIT licence, see CREDITS.md) on the same 27 bones as l_body.js,
// so every pose and activity works for them too. data/p_<id>.json holds three detail levels, a small picture and the relief, tex/p_<id>.webp the full skin, cloth and hair picture.
import * as THREE from 'three';
import {skirtGeo,dressMat,stoleGeo,stoleMat,sashMat,DRESS} from './mass.js';
const bin=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)};
const CJ=[1.17,1.535];// chest and head joint heights of the drawn skeleton; hand targets are given in its space
export async function makeReal(W,{glow,skin,SKIN_GLSL}){
  let list=[];try{list=await W.json('data/people.json',true)||[]}catch{}
  const M=new Map(list.map(r=>[r.id,{...r,sex:r.g,mean:[r.top||.2,r.bot||.05],state:0,wait:[],pics:{},g:[]}])),TL=new THREE.TextureLoader(),one=new THREE.Color(1,1,1);
  let busy=0;const queue=[];
  function pump(){while(busy<3&&queue.length){const m=queue.shift();busy++;fetchOne(m).finally(()=>{busy--;pump()})}}
  async function fetchOne(m){try{const d=await W.json('data/p_'+m.id+'.json');decode(m,d);m.state=2}catch(e){m.state=-1;console.warn('person '+m.id,e?.message||e)}for(const f of m.wait.splice(0))f(m.state===2)}
  function need(id,first){const m=M.get(id);if(!m)return Promise.resolve(false);if(m.state===2)return Promise.resolve(true);if(m.state<0)return Promise.resolve(false);const p=new Promise(r=>m.wait.push(r));if(!m.state){m.state=1;first?queue.unshift(m):queue.push(m);pump()}else if(first){const i=queue.indexOf(m);if(i>0){queue.splice(i,1);queue.unshift(m)}}return p}
  function decode(m,d){m.J=d.J;m.inv=d.inv.map(a=>new THREE.Matrix4().set(...a,0,0,0,1));m.lift=d.lift;m.topY=d.top;m.img={s:d.is,n:d.in};
    m.g=d.lods.map(L=>{const n=L.v,q=bin(L.p,Uint16Array),p=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)p[i*3+k]=L.lo[k]+q[i*3+k]/65535*(L.hi[k]-L.lo[k]);const g=new THREE.BufferGeometry(),A=(k,a,s,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,z));
      const nn=bin(L.n,Int8Array),n4=new Int8Array(n*4);for(let i=0;i<n;i++){n4[i*4]=nn[i*3];n4[i*4+1]=nn[i*3+1];n4[i*4+2]=nn[i*3+2]}
      A('position',p,3);A('normal',n4,4,true);A('uv',bin(L.u,Uint16Array),2,true);A('skinIndex',bin(L.s,Uint8Array),4);A('skinWeight',bin(L.w,Uint8Array),4,true);g.setIndex(new THREE.BufferAttribute(bin(L.i,Uint16Array),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.95,0),1.6);g.boundingBox=new THREE.Box3(new THREE.Vector3(-1,-.2,-1),new THREE.Vector3(1,2.2,1));return g});
    const p=m.g[0].attributes.position,si=m.g[0].attributes.skinIndex,T=[];for(let i=0;i<p.count;i++){const b=si.getX(i);if(b<3||b===7||b===13)T.push([p.getX(i),p.getY(i)-m.lift,p.getZ(i)])}
    /** the body's own surface: farthest point forwards (s=1) or backwards (s=-1) near x,y; and the height of the shoulder at x */
    m.surf=(x,y,s)=>{let b=null;for(let r=.042;r<.14&&b===null;r*=1.4)for(const q of T)if(Math.abs(q[0]-x)<r&&Math.abs(q[1]-y)<r&&(b===null||q[2]*s>b*s))b=q[2];return b??.1*s};m.shoulder=x=>{let b=1.3;for(const q of T)if(Math.abs(q[0]-x)<.03&&q[1]>b)b=q[1];return b};
    const J=m.J,h=J[4][1],c=J[2][1],k=(h-c)/(CJ[1]-CJ[0]);m.D={real:true,f:m.sex==='f',J,hp:J[19][0],sh:J[8][0],k:1,limb:1,belly:0,chest:1,waist:1,map:y=>y<CJ[0]?y+c-CJ[0]:y<CJ[1]?c+(y-CJ[0])*k:y+h-CJ[1]}}
  // ---- pictures: a small one for everybody, the full one with the relief only for people close by
  const pics=new Set();
  function pic(m,kind){let t=m.pics[kind];if(t){t.used=W.elapsed;return t}
    t=m.pics[kind]=TL.load(kind==='b'?'tex/p_'+m.id+'.webp':'data:image/webp;base64,'+m.img[kind],()=>{t.ok=true;for(const f of t.on.splice(0))f()});t.on=[];t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;if(kind!=='n')t.colorSpace=THREE.SRGBColorSpace;else t.repeat.set(1,1.5);t.anisotropy=kind==='s'?1:W.quality==='low'?1:4;t.used=W.elapsed;t.kind=kind;t.m=m;if(kind!=='s')pics.add(t);return t}
  W.onUpdate(()=>{for(const t of pics)if(W.elapsed-t.used>25&&t.ok){pics.delete(t);delete t.m.pics[t.kind];t.gone=true;for(const x of mats.values())if(x.map===t||x.normalMap===t){x.map=pic(t.m,'s');if(x.normalMap){x.normalMap=null;x.needsUpdate=true}x.full=false}t.dispose()}},{every:4});
  // ---- material: photo textures, a mask picks out upper clothes, trousers, skin and hair for new colours
  const mats=new Map(),V4=THREE.Vector4;
  const chunk=`#include <common>
uniform vec4 uGlow;uniform vec3 uGlowC;uniform float uDark;uniform vec4 uTop,uBot;uniform vec3 uSkinT,uHairT;uniform vec2 uMean;uniform float uPlain;varying vec3 vGw;float mSkin=0.,mHair=0.,mRough=.93;`;
  const mapF=`{vec4 tx=texture2D(map,vMapUv);vec3 c=tx.rgb;diffuseColor.a*=tx.a;float Y=dot(c,vec3(.2126,.7152,.0722));
 if(vMapUv.y<.6664){vec3 mk=smoothstep(.08,.55,texture2D(map,vec2(.5+vMapUv.x*.5,.66667+vMapUv.y*.5)).rgb);float hd=step(.5,vMapUv.x);mSkin=mk.g;mHair=mk.b*hd;
  vec2 yr=vec2(Y)/uMean;yr=mix(min(yr,1.75),min(pow(max(yr,.02),vec2(.28)),1.12),uPlain);c=mix(c,uTop.rgb*yr.x,mk.r*(1.-hd)*uTop.a);c=mix(c,uBot.rgb*yr.y,mk.b*(1.-hd)*uBot.a);
  vec2 h=vec2((vMapUv.x-.5)*2.,vMapUv.y*1.5);float eye=hd*step(.2,h.x)*step(h.x,.345)*step(.86,h.y),mouth=hd*step(h.x,.165)*step(.62,h.y);mSkin*=(1.-eye)*(1.-mouth);
  mRough=mix(mix(.94,.47,mSkin),.72,mHair);mRough=mix(mRough,.06,eye);mRough=mix(mRough,.3,mouth);c*=1.-.35*mouth;
 }else{mHair=1.;mRough=.72;}
 c*=mix(vec3(1.),uSkinT,mSkin);c*=mix(vec3(1.),uHairT,mHair);diffuseColor.rgb*=c;}`;
  function hook(mt){mt.onBeforeCompile=s=>{Object.assign(s.uniforms,glow,mt.U);if(skin())s.fragmentShader='#define M_SKIN 1\n'+s.fragmentShader;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGw;').replace('#include <project_vertex>','#include <project_vertex>\nvGw=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',chunk).replace('#include <map_fragment>',mapF).replace('#include <roughnessmap_fragment>','float roughnessFactor=mRough;').replace('#include <normal_fragment_maps>','if(vMapUv.y<.6664){\n#include <normal_fragment_maps>\n}').replace('#include <opaque_fragment>',`{vec4 vFx=vec4(0.,mRough,0.,mSkin);vec3 vB=vec3(1.);float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);float lit=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.33));
#ifdef M_SKIN
${SKIN_GLSL}
#else
outgoingLight+=vFx.w*lit*fr*vec3(.30,.12,.07);
#endif
outgoingLight+=diffuseColor.rgb*(uDark*.045+uGlowC*(1.-smoothstep(uGlow.w*.3,uGlow.w,distance(vGw,uGlow.xyz)))*(.45+.55*saturate(dot(normal,vec3(0.,.8,.6)))));}
#include <opaque_fragment>`)};mt.customProgramCacheKey=()=>'manit-real'+(skin()?'S':'')}
  function material(m,L){const key=[m.id,L.topTint||'',L.botTint||'',L.skinTone||'',L.hairTint||'',L.plain?1:0].join('|');let x=mats.get(key);if(x)return x;
    const tint=(h,v)=>{if(h==='#ffffff00')h=null;const c=h?new THREE.Color(h):one;return h?v.set(c.r,c.g,c.b,.94):v.set(1,1,1,0)},U={uPlain:{value:L.plain?1:0},uTop:{value:tint(L.topTint,new V4())},uBot:{value:tint(L.botTint,new V4())},uSkinT:{value:new THREE.Color(...(SKINS[L.skinTone]||[1,1,1]))},uHairT:{value:new THREE.Color(...(HAIRS[L.hairTint]||[1,1,1]))},uMean:{value:new THREE.Vector2(Math.max(.03,m.mean[0]),Math.max(.012,m.mean[1]))}};
    x=new THREE.MeshStandardMaterial({map:pic(m,'s'),side:THREE.DoubleSide,roughness:1,metalness:0,alphaTest:.42});x.envMapIntensity=.9;x.U=U;x.m=m;hook(x);mats.set(key,x);return x}
  /** give this material the full pictures when somebody is close, the small one otherwise */
  function detail(x,near){const m=x.m;if(near){if(x.full){m.pics.b&&(m.pics.b.used=W.elapsed);m.pics.n&&(m.pics.n.used=W.elapsed);return}const b=pic(m,'b'),n=W.quality==='low'?null:pic(m,'n');if(b.ok&&(!n||n.ok)){x.map=b;if(n){x.normalMap=n;x.normalScale.set(.85,.85);x.needsUpdate=true}x.full=true}}}
  for(const e of['quality','fx'])W.on(e,()=>{for(const x of mats.values())x.needsUpdate=true});
  return{list,models:M,need,material,detail,ready:id=>M.get(id)?.state===2,failed:id=>!M.has(id)||M.get(id).state<0}}
// ---------------------------------------------------------------- things people wear, fitted to the body underneath
const shape=()=>{const p=[],c=[],ix=[];const o={p,c,ix,
  quad(a,b,d,e,col){const i=p.length/3;for(const q of[a,b,d,e]){p.push(...q);c.push(...col)}ix.push(i,i+1,i+2,i,i+2,i+3)},
  /** ribbon through points with outward normals */
  band(P,w,t,col){for(let i=0;i<P.length-1;i++){const[a,na,sa]=P[i],[b,nb,sb]=P[i+1],e=(q,s,k,n)=>[q[0]+s[0]*w*k+n[0]*t,q[1]+s[1]*w*k+n[1]*t,q[2]+s[2]*w*k+n[2]*t],z=[0,0,0];o.quad(e(a,sa,-1,na),e(a,sa,1,na),e(b,sb,1,nb),e(b,sb,-1,nb),col);o.quad(e(a,sa,1,na),e(a,sa,1,z),e(b,sb,1,z),e(b,sb,1,nb),col);o.quad(e(a,sa,-1,z),e(a,sa,-1,na),e(b,sb,-1,nb),e(b,sb,-1,z),col)}},
  /** soft box */
  pillow(x,y,z,w,h,d,e,col,shade){const n=14,m=10,I=p.length/3,sp=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k);for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){const u=-Math.PI/2+i/m*Math.PI,v=j/n*Math.PI*2,cu=sp(Math.cos(u),e);const q=[x+w/2*cu*sp(Math.cos(v),e),y+h/2*sp(Math.sin(u),e),z+d/2*cu*sp(Math.sin(v),e)];p.push(...q);const k=shade?shade(q):1;c.push(col[0]*k,col[1]*k,col[2]*k)}for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=I+i*(n+1)+j;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}},
  tube(P,r,col,seg=6){const I=p.length/3;P.forEach((q,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new THREE.Vector3(0,1,0).cross(d);if(u.lengthSq()<.01)u.set(1,0,0);u.normalize();const w=d.clone().cross(u);for(let k=0;k<seg;k++){const t=k/seg*6.283;p.push(q[0]+(u.x*Math.cos(t)+w.x*Math.sin(t))*r,q[1]+(u.y*Math.cos(t)+w.y*Math.sin(t))*r,q[2]+(u.z*Math.cos(t)+w.z*Math.sin(t))*r);c.push(...col)}});for(let i=0;i<P.length-1;i++)for(let k=0;k<seg;k++){const a=I+i*seg+k,b=I+i*seg+(k+1)%seg;ix.push(a,b,a+seg,b,b+seg,a+seg)}},
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}};return o};
const wearCache=new Map(),rgb=(h,k=1)=>{const c=new THREE.Color(h);return[c.r*k,c.g*k,c.b*k]};
/** [[geometry, bone, material kind]] for what this look carries: backpack, glasses, ID card */
export function wear(m,L){const out=[],get=(key,f)=>{key=m.id+key;let g=wearCache.get(key);if(!g)wearCache.set(key,g=f());return g};
  if(L.backpack==='bag')out.push([get('bag'+L.bagColor,()=>{const s=shape(),c=rgb(L.bagColor||'#1d2433'),dk=[c[0]*.45+.004,c[1]*.45+.004,c[2]*.45+.004],bz=Math.min(m.surf(0,1.3,-1),m.surf(.06,1.35,-1)),top=m.shoulder(.1);
      const fold=q=>.86+.16*Math.sin(q[0]*46+q[1]*21)*Math.sin(q[1]*34);s.pillow(0,top-.235,bz-.072,.285,.41,.15,.42,c,fold);s.pillow(0,top-.315,bz-.152,.22,.19,.06,.45,c,fold);s.pillow(0,top-.062,bz-.064,.255,.085,.118,.5,dk);s.tube([[-.05,top-.03,bz-.045],[-.045,top+.012,bz-.045],[.045,top+.012,bz-.045],[.05,top-.03,bz-.045]],.007,dk);
      s.tube(Array.from({length:15},(_,i)=>{const a=Math.PI*(i/14);return[Math.cos(a)*.143,top-.135-.0*a,bz-.072-Math.pow(Math.sin(a),.42)*.077]}),.003,[.4,.4,.42]);
      for(const q of[1,-1]){const x=q*.098,P=[],zf=y=>m.surf(x,y,1),zb=y=>m.surf(x,y,-1);P.push([[x*.9,top-.13,bz-.004],[0,0,-1],[1,0,0]],[[x*.95,top-.05,zb(top-.05)-.002],[0,.25,-1],[1,0,0]]);const za=zb(top-.022),zc=zf(top-.022);P.push([[x,top-.012,za-.001],[0,.7,-.7],[1,0,0]],[[x,top+.001,(za+zc)/2],[0,1,0],[1,0,0]],[[x,top-.014,zc+.001],[0,.7,.7],[1,0,0]]);for(const y of[top-.05,top-.09,top-.14,top-.20,top-.26])P.push([[x*(y<top-.17?1.1:1.02),y,zf(y)+.006],[0,.05,1],[1,0,0]]);P.push([[q*.165,top-.36,.03],[q,0,.2],[0,0,1]],[[q*.14,top-.38,bz-.02],[q,0,-.4],[0,0,1]]);s.band(P,.019,.008,dk)}
      return s.geo()}),2,'cloth']);
  if(L.idcard)out.push([get('id',()=>{const s=shape(),b=rgb('#1f4f8f'),n=m.J[3][1],yb=n-.30;for(const q of[1,-1]){const P=[];for(let i=0;i<=6;i++){const t=i/6,x=q*(.062*(1-t)+.004),y=n-.005-t*.285;P.push([[x,y,(i?m.surf(x,y,1):m.surf(x,y-.02,1)-.03)+.007],[0,0,1],[1,0,0]])}s.band(P,.0065,.0015,b)}const z=m.surf(0,yb-.03,1)+.012;s.quad([-.027,yb-.082,z],[.027,yb-.082,z],[.027,yb,z],[-.027,yb,z],[.86,.87,.86]);s.quad([-.027,yb-.018,z+.001],[.027,yb-.018,z+.001],[.027,yb,z+.001],[-.027,yb,z+.001],b);s.quad([-.021,yb-.05,z+.001],[-.003,yb-.05,z+.001],[-.003,yb-.024,z+.001],[-.021,yb-.024,z+.001],[.35,.25,.2]);for(const y of[-.03,-.038,-.046])s.quad([.002,yb+y-.0025,z+.001],[.021,yb+y-.0025,z+.001],[.021,yb+y,z+.001],[.002,yb+y,z+.001],[.2,.22,.25]);return s.geo()}),2,'cloth']);
  if(L.glasses&&L.glasses!=='none')out.push([get('gl'+L.glasses,()=>{const s=shape(),e=m.J[6],z=e[2]+.031,y=e[1]-.003,k=rgb(L.glasses==='round'?'#6b5a3c':'#101114'),rx=L.glasses==='round'?.0225:.0255,ry=L.glasses==='round'?.0215:.0175,x0=.0335,pw=L.glasses==='round'?1:.62,sg=v=>Math.sign(v)*Math.pow(Math.abs(v),pw);
      for(const q of[1,-1]){const P=[];for(let i=0;i<=22;i++){const a=i/22*Math.PI*2;P.push([q*x0+sg(Math.cos(a))*rx,y+sg(Math.sin(a))*ry,z-Math.abs(q*x0+Math.cos(a)*rx)*.16])}s.tube(P,.0017,k,5);if(L.glasses==='sun')s.pillow(q*x0,y,z-.006,rx*2,ry*2,.003,pw,[.006,.007,.009]);s.tube([[q*(x0+rx),y+.006,z-.0095],[q*.074,y+.006,z-.024],[q*.079,y+.004,z-.10],[q*.078,y-.012,z-.125]],.0017,k,5)}
      s.tube([[-(x0-rx),y+.004,z-.001],[0,y+.007,z+.002],[x0-rx,y+.004,z-.001]],.0016,k,5);return s.geo()}),4,'gloss']);
  // festival skirt with scarf, and the convocation stole
  if(L.skirt)out.push([get('sk'+(L.scarf===false?0:1),()=>{const g=skirtGeo(m.J[0][1]*.92,{seg:64,scarf:L.scarf});g.translate(...m.J[0]);return g}),0,dressMat(L.skirt===true?DRESS[0]:L.skirt,L.pattern||0)]);
  if(L.stole||L.sash)out.push([get('stole',()=>{const n=m.J[3][1];const h0=m.J[0][1],zs=[];for(let i=0;i<=24;i++){const y=n-.05-i*.0335;let z=.06;for(const x of[.03,.06,.09,.115])for(const s of[-1,1])if(y>h0-.16)z=Math.max(z,m.surf(x*s,y,1));zs.push(Math.max(z,(zs[i-1]||0)-.0035))}return stoleGeo(n-.02,.80,(x,y)=>{const t=Math.max(0,Math.min(23.99,(n-.05-y)/.0335)),i=Math.floor(t);return zs[i]+(zs[i+1]-zs[i])*(t-i)+.016},m.surf(0,n-.03,-1)-.012)}),2,L.sash?sashMat():stoleMat()]);
  return out}
let wm=null;export const wearMat=k=>{if(k?.isMaterial)return k;wm=wm||{cloth:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,side:THREE.DoubleSide}),gloss:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.1,side:THREE.DoubleSide})};return wm[k]};
/** skin and hair colours the editor shows -> what they do to the photographed tone */
export const SKINS={'#e0b08c':[1.18,1.2,1.22],'#c98f66':[1,1,1],'#a8714b':[.84,.79,.74],'#85573a':[.67,.6,.54],'#5f3d28':[.58,.51,.46]};
export const HAIRS={'#14100e':[.8,.78,.8],'#4a2c1a':[1.7,1.3,1],'#7a4a28':[2.7,1.6,.95],'#8d8c8a':[4.6,4.9,5.4]};
