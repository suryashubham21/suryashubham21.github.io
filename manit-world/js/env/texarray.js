// Picture sheets (tex/*.webp) cut into the layers of one array texture on the graphics card. Every layer repeats and gets its own
// clean mip levels, so tiles neither bleed into each other nor cost an extra texture slot.
import * as THREE from 'three';
export function loadTex(f,srgb){return new Promise((ok,no)=>{const t=new THREE.TextureLoader().load('tex/'+f+'.webp',()=>ok(t),undefined,()=>no(new Error('picture '+f)));t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping})}
const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
/** Draw a fullscreen picture into a target (and layer) without disturbing the renderer. */
export function blit(R,mat,target,layer=0){const s=blit.s||(blit.s=new THREE.Scene());if(!blit.m){blit.m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);blit.m.frustumCulled=false;s.add(blit.m)}blit.m.material=mat;quiet(R,()=>{R.setRenderTarget(target,layer);R.render(s,cam)})}
/** Run fn with automatic clearing and shadows as a plain picture pass needs them. */
export function quiet(R,fn){const rt=R.getRenderTarget(),l=R.getActiveCubeFace(),a=R.autoClear,sh=R.shadowMap.enabled,c=new THREE.Color(),al=R.getClearAlpha();R.getClearColor(c);R.autoClear=true;R.shadowMap.enabled=false;R.setClearColor(0,0);try{fn()}finally{R.setClearColor(c,al);R.autoClear=a;R.shadowMap.enabled=sh;R.setRenderTarget(rt,l)}}
export const passMat=(fs,uniforms,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,uniforms,depthTest:false,depthWrite:false,blending:THREE.NoBlending,toneMapped:false,fog:false,...o});
/** sheets: [[file, columns, rows, how many tiles]..] in reading order. Returns the array texture. */
export async function sheetArray(R,sheets,size,o={}){const T=await Promise.all(sheets.map(s=>loadTex(s[0],o.srgb))),n=sheets.reduce((a,s)=>a+s[3],0);
  const rt=new THREE.WebGLArrayRenderTarget(size,size,n,{depthBuffer:false,generateMipmaps:false,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,colorSpace:o.srgb?THREE.SRGBColorSpace:THREE.NoColorSpace,anisotropy:o.aniso||4});
  const m=passMat('uniform sampler2D t;uniform vec4 r;uniform float k;void main(){vec2 u=clamp(v,.5/k,1.-.5/k);gl_FragColor=texture2D(t,r.xy+u*r.zw);}',{t:{value:null},r:{value:new THREE.Vector4()},k:{value:512}});let L=0;
  sheets.forEach(([,c,w,q],i)=>{const t=T[i];if(size<t.image.width/c){t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter}m.uniforms.t.value=t;m.uniforms.k.value=t.image.width/c;for(let j=0;j<q;j++,L++){m.uniforms.r.value.set(j%c/c,1-(Math.floor(j/c)+1)/w,1/c,1/w);rt.texture.generateMipmaps=L===n-1;blit(R,m,rt,L)}t.dispose()});m.dispose();return rt.texture}
