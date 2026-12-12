/* three.js scenes: Anant SketchUp model, Nexora kinetic facade, exhibition hall with visitors, DOE cube */
(function(){
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL = matchMedia('(max-width: 760px)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const hasGL=(()=>{try{const c=document.createElement('canvas');return !!(window.THREE&&(c.getContext('webgl')||c.getContext('experimental-webgl')));}catch(e){return false}})();
const hooks = {open:null, sound:null};
const snd=(n,a)=>{ try{ hooks.sound&&hooks.sound(n,a); }catch(e){} };

function fallback(box,msg){ if(!box||box.querySelector('.fallback')) return; const d=document.createElement('div'); d.className='fallback'; d.textContent=msg; box.appendChild(d); const c=$('canvas',box); if(c) c.style.visibility='hidden'; }
function guard(box,msg,fn){ try{ fn(); }catch(e){ console.error(e); fallback(box,msg); } }
function mulberry(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function angLerp(a,b,t){ let d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI; return a+d*t; }

function orbit(canvas,st){
  let drag=false,lx=0,ly=0;
  canvas.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;st.user=true;try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
  canvas.addEventListener('pointermove',e=>{ if(!drag) return; const dx=e.clientX-lx,dy=e.clientY-ly; lx=e.clientX;ly=e.clientY;
    st.tTheta-=dx*.006; if(e.pointerType==='mouse'||Math.abs(dy)>Math.abs(dx)*.4) st.tPhi=clamp(st.tPhi-dy*.005,st.minPhi,st.maxPhi); });
  const up=()=>{drag=false}; canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('wheel',e=>{ if(!st.zoom) return; if(!(e.ctrlKey||e.metaKey||document.fullscreenElement)) return; e.preventDefault(); st.tr=clamp(st.tr*(1+Math.sign(e.deltaY)*.08),st.minR,st.maxR); },{passive:false});
}
function label(text,opt={}){
  const fs=opt.fs||44, pad=18, font=`${opt.weight||500} ${fs}px ${opt.family||'"JetBrains Mono", monospace'}`;
  const c=document.createElement('canvas'), x=c.getContext('2d'); x.font=font;
  const w=Math.ceil(x.measureText(text).width)+pad*2, h=fs+pad*1.4; c.width=w; c.height=h;
  if(opt.bg){x.fillStyle=opt.bg; x.fillRect(0,0,w,h);} x.font=font; x.fillStyle=opt.color||'#1c1a26'; x.textBaseline='middle'; x.fillText(text,pad,h/2+2);
  const t=new THREE.CanvasTexture(c); t.minFilter=THREE.LinearFilter;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:opt.depthTest!==false}));
  const k=(opt.size||.32)/h; s.scale.set(w*k,h*k,1); s.renderOrder=20; return s;
}
function gradTex(stops,w=8,h=512,horizontal=false){
  const c=document.createElement('canvas'); c.width=horizontal?h:w; c.height=horizontal?w:h; const x=c.getContext('2d');
  const g=horizontal?x.createLinearGradient(0,0,h,0):x.createLinearGradient(0,0,0,h);
  stops.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(stops.length-1),s));
  x.fillStyle=g; x.fillRect(0,0,c.width,c.height); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t;
}
function radialTex(inner,outer,size=256){
  const c=document.createElement('canvas'); c.width=c.height=size; const x=c.getContext('2d');
  const g=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2); g.addColorStop(0,inner); g.addColorStop(1,outer);
  x.fillStyle=g; x.fillRect(0,0,size,size); return new THREE.CanvasTexture(c);
}
function renderer(canvas,bg,o={}){
  const R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio,o.dpr||2)); R.outputEncoding=THREE.sRGBEncoding;
  if(o.tone){ R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=o.exposure||1; }
  if(o.shadows){ R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap; }
  const scene=new THREE.Scene(); if(bg!==null) scene.background=new THREE.Color(bg); return {R,scene};
}
function loop(box,canvas,R,cam,fn,onResize){
  function resize(){ const w=canvas.clientWidth,h=canvas.clientHeight; if(!w||!h) return; R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); onResize&&onResize(w,h); }
  new ResizeObserver(resize).observe(canvas); resize();
  let vis=true; new IntersectionObserver(es=>{vis=es[0].isIntersecting;}).observe(box);
  const clock=new THREE.Clock();
  (function f(){ requestAnimationFrame(f); if(!vis||document.hidden) return; const dt=Math.min(clock.getDelta(),.05); fn(dt,clock.elapsedTime); })();
  return resize;
}
function tex(R,src,cb){ return new THREE.TextureLoader().load(src,t=>{ t.encoding=THREE.sRGBEncoding; t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy()); cb&&cb(t); }); }
async function boxesFromJSON(url){ const r=await fetch(url); return r.json(); }
function wallMesh(data,cellW,height,mat){
  const n=data.b.length, geo=new THREE.BoxGeometry(1,1,1), m=new THREE.InstancedMesh(geo,mat,n), o=new THREE.Object3D();
  const W=data.w*cellW, D=data.h*cellW;
  data.b.forEach(([x,y,l],i)=>{ o.position.set((x+l/2)*cellW-W/2, height/2, (y+.5)*cellW-D/2); o.scale.set(l*cellW,height,cellW*1.02); o.updateMatrix(); m.setMatrixAt(i,o.matrix); });
  m.instanceMatrix.needsUpdate=true; m.castShadow=true; m.receiveShadow=true; return m;
}

/* ================= PEOPLE (architectural scale figures) ================= */
const GEO={}; const geo=(k,f)=>GEO[k]||(GEO[k]=f());
const SKIN=[0xc58c64,0x9a6542,0xe2b48c,0x7a4a2e,0xb07850];
const TOPS=[0x2e3a7c,0xc2457a,0xf08a4b,0x1d6f73,0xece4d6,0x3b3442,0x8a5a3c,0x5ed8c8,0x7a2e48,0xd8c9a8];
const BOTTOMS=[0x1f2230,0x353a46,0x2b2f45,0x5a4636,0xd9d0c0,0x14161c];
const HAIR=[0x16110e,0x2b1d14,0x3d2a1c,0x6e6e6e,0x4a3020];
function smat(c,r=.78){ return new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:0}); }
let blobTex=null;
function makePerson(seed,o={}){
  const rnd=mulberry(seed*9973+7), pick=a=>a[Math.floor(rnd()*a.length)];
  const skin=smat(pick(SKIN),.62), top=smat(pick(TOPS)), bottom=smat(pick(BOTTOMS)), shoe=smat(0x121317,.5), hair=smat(pick(HAIR),.9);
  const dress=rnd()<.3, hipY=.95;
  const root=new THREE.Group(), body=new THREE.Group(); root.add(body);
  const legs=[], arms=[];
  [-1,1].forEach(s=>{
    const hip=new THREE.Group(); hip.position.set(s*.085,hipY,0); body.add(hip);
    hip.add(new THREE.Mesh(geo('thigh',()=>{const c=new THREE.CylinderGeometry(.07,.05,.45,10); c.translate(0,-.225,0); return c;}),bottom));
    const knee=new THREE.Group(); knee.position.y=-.45; hip.add(knee);
    knee.add(new THREE.Mesh(geo('shin',()=>{const c=new THREE.CylinderGeometry(.05,.037,.44,10); c.translate(0,-.22,0); return c;}),dress?skin:bottom));
    knee.add(new THREE.Mesh(geo('foot',()=>{const c=new THREE.BoxGeometry(.085,.06,.23); c.translate(0,-.47,.045); return c;}),shoe));
    legs.push({hip,knee});
  });
  const torso=new THREE.Mesh(geo('torso',()=>new THREE.LatheGeometry([[0,-.07],[.15,-.06],[.165,.04],[.15,.18],[.135,.3],[.165,.44],[.195,.52],[.17,.58],[.08,.62],[0,.63]].map(p=>new THREE.Vector2(p[0],p[1])),22)),top);
  torso.scale.z=.6; torso.position.y=hipY-.02; body.add(torso);
  if(dress){ const sk=new THREE.Mesh(geo('skirt',()=>new THREE.LatheGeometry([[.16,.06],[.19,-.12],[.27,-.5]].map(p=>new THREE.Vector2(p[0],p[1])),22)),top); sk.material=top.clone(); sk.material.side=THREE.DoubleSide; sk.scale.z=.75; sk.position.y=hipY; body.add(sk); }
  const neck=new THREE.Mesh(geo('neck',()=>new THREE.CylinderGeometry(.042,.048,.1,10)),skin); neck.position.y=hipY+.66; body.add(neck);
  const head=new THREE.Group(); head.position.y=hipY+.79; body.add(head);
  const skull=new THREE.Mesh(geo('head',()=>new THREE.SphereGeometry(.1,20,16)),skin); skull.scale.set(.9,1.1,.98); head.add(skull);
  const hr=new THREE.Mesh(geo('hair',()=>new THREE.SphereGeometry(.106,20,12,0,Math.PI*2,0,Math.PI*.55)),hair); hr.position.set(0,.018,-.012); hr.scale.set(.92,1.08,1.02); head.add(hr);
  [-1,1].forEach(s=>{
    const sh=new THREE.Group(); sh.position.set(s*.2,hipY+.5,0); sh.rotation.z=s*.07; body.add(sh);
    sh.add(new THREE.Mesh(geo('uarm',()=>{const c=new THREE.CylinderGeometry(.046,.04,.3,10); c.translate(0,-.15,0); return c;}),top));
    const el=new THREE.Group(); el.position.y=-.3; sh.add(el);
    el.add(new THREE.Mesh(geo('farm',()=>{const c=new THREE.CylinderGeometry(.038,.031,.26,10); c.translate(0,-.13,0); return c;}),dress||rnd()<.4?skin:top));
    const hand=new THREE.Mesh(geo('hand',()=>new THREE.SphereGeometry(.042,10,8)),skin); hand.position.y=-.29; hand.scale.set(.8,1.15,.6); el.add(hand);
    arms.push({sh,el});
  });
  if(!blobTex) blobTex=radialTex('rgba(0,0,0,0.55)','rgba(0,0,0,0)',128);
  const blob=new THREE.Mesh(geo('blob',()=>{const g=new THREE.PlaneGeometry(.8,.8); g.rotateX(-Math.PI/2); return g;}),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false}));
  blob.position.y=.006; blob.renderOrder=1; root.add(blob);
  const k=(o.scale||1)*(.92+rnd()*.1); root.scale.setScalar(k);
  root.traverse(m=>{ if(m.isMesh&&m!==blob){ m.castShadow=!!o.shadows; } });
  return {root,body,legs,arms,head,phase:rnd()*6.28,w:0,look:0,rnd,k};
}
function posePerson(p,dt,speed,t){
  const target=speed>.05?1:0; p.w+= (target-p.w)*Math.min(1,dt*5);
  if(speed>.05) p.phase+=speed*dt*4.3/p.k;
  const s=Math.sin(p.phase), w=p.w;
  p.legs[0].hip.rotation.x=-s*.48*w; p.legs[1].hip.rotation.x=s*.48*w;
  p.legs[0].knee.rotation.x=Math.max(0,Math.sin(p.phase+1.9))*.85*w+.03; p.legs[1].knee.rotation.x=Math.max(0,Math.sin(p.phase+Math.PI+1.9))*.85*w+.03;
  p.arms[0].sh.rotation.x=s*.42*w; p.arms[1].sh.rotation.x=-s*.42*w;
  p.arms[0].el.rotation.x=-(.2+.18*Math.max(0,s))*w-.08*(1-w); p.arms[1].el.rotation.x=-(.2+.18*Math.max(0,-s))*w-.08*(1-w);
  p.body.position.y=Math.abs(Math.cos(p.phase))*.028*w-.014*w+Math.sin(t*1.7+p.phase)*.004*(1-w);
  p.body.rotation.z=Math.sin(t*.6+p.phase)*.015*(1-w);
  p.head.rotation.y=lerp(p.head.rotation.y,p.look,Math.min(1,dt*2));
}

/* ================= ANANT: the SketchUp model, rendered ================= */
function fetchBin(url,onp){
  return fetch(url).then(r=>{ if(!r.ok) throw new Error('model '+r.status); const n=+r.headers.get('content-length')||0;
    if(!r.body||!r.body.getReader||!n) return r.arrayBuffer();
    const rd=r.body.getReader(), parts=[]; let got=0;
    return (function pump(){ return rd.read().then(({done,value})=>{ if(done){ const out=new Uint8Array(got); let o=0; parts.forEach(p=>{out.set(p,o);o+=p.length;}); return out.buffer; } parts.push(value); got+=value.length; onp&&onp(Math.min(1,got/n)); return pump(); }); })();
  });
}
function initAnant(box){ guard(box,'3D view could not start. The renders and drawings of Anant are in the sheets above and below.',()=>{
  if(!hasGL){fallback(box,'3D view needs WebGL. The renders and drawings of Anant are in the sheets above and below.');return;}
  const canvas=$('canvas',box); const {R,scene}=renderer(canvas,null,{shadows:!SMALL,tone:true,exposure:1,dpr:1.5});
  R.localClippingEnabled=true;
  const cam=new THREE.PerspectiveCamera(34,1,1,4000);
  const st={theta:-.62,phi:1.02,tTheta:-.62,tPhi:1.02,r:300,tr:300,minPhi:.06,maxPhi:1.45,user:false,zoom:1,minR:60,maxR:620};
  const target=new THREE.Vector3(0,10,0), tTarget=target.clone();
  const hemi=new THREE.HemisphereLight(0xffffff,0x8a7f6a,.7); scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xfff3e0,2); sun.castShadow=!SMALL; scene.add(sun); scene.add(sun.target);
  if(sun.castShadow){ sun.shadow.mapSize.set(4096,4096); const sc=sun.shadow.camera; sc.left=-210; sc.right=210; sc.top=210; sc.bottom=-210; sc.near=10; sc.far=900; sun.shadow.bias=-.002; sun.shadow.normalBias=1.1; sun.shadow.radius=3; }
  scene.fog=new THREE.Fog(0xdfe8ee,700,2200);
  // environment for glass, water and metal
  const pm=new THREE.PMREMGenerator(R); const envS=new THREE.Scene();
  const sky=new THREE.Mesh(new THREE.SphereGeometry(40,32,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,map:gradTex(['#9fc4e6','#e9eef0','#cbbfae','#6f6a60'])})); envS.add(sky);
  const env=pm.fromScene(envS,.02).texture; scene.environment=env;
  // palette: colours follow the material names in the SketchUp model
  const PAL={white:[0xece8e1,.82],concrete:[0xbdb8af,.9],stone:[0xc8b8a0,.88],brick:[0xb4603e,.9],redpave:[0x9b5a44,.92],asphalt:[0x3b3d42,.95],grass:[0x6b8a46,1],pavergrass:[0x8d9a6d,1],wood:[0x9a6b43,.7],dark:[0x2b2b2e,.6],metal:[0xb9bcc0,.4,.6],neutral:[0xd2ccc3,.85],light:[0xdcdad6,.8],grey:[0x8c8c8c,.8],green:[0x5d7240,.95],terracotta:[0xc05a2c,.85],sand:[0xcdb48a,.9],blue:[0x6d84aa,.6],jaali:[0xe2dbd0,.5,.35],orange:[0xc8582a,.6,.15],screen:[0x56703f,.9]};
  const mats={}, clip=new THREE.Plane(new THREE.Vector3(0,-1,0),999);
  function mat(c){ if(mats[c]) return mats[c]; let m;
    if(c==='glass') m=new THREE.MeshStandardMaterial({color:0x9fb8c8,roughness:.06,metalness:.3,transparent:true,opacity:.38,depthWrite:false,envMapIntensity:1.4,emissive:0xffa64d,emissiveIntensity:0});
    else if(c==='water') m=new THREE.MeshStandardMaterial({color:0x2a6a80,roughness:.12,metalness:.25,envMapIntensity:1.2});
    else { const p=PAL[c]||PAL.neutral; m=new THREE.MeshStandardMaterial({color:p[0],roughness:p[1],metalness:p[2]||0,emissive:0xffb066,emissiveIntensity:0}); }
    m.flatShading=true; if(c!=='water'&&c!=='grass'&&c!=='asphalt') m.clippingPlanes=[clip]; mats[c]=m; return m; }
  const root=new THREE.Group(); scene.add(root);
  const jaaliG=new THREE.Group(); root.add(jaaliG);
  const loadEl=document.createElement('div'); loadEl.className='v-load'; loadEl.innerHTML='<span>Loading the SketchUp model</span><b>0 %</b><i><s></s></i>'; box.appendChild(loadEl);
  const setP=p=>{ $('b',loadEl).textContent=Math.round(p*100)+' %'; $('s',loadEl).style.width=(p*100)+'%'; };
  const b64=t=>{ const s=atob(t.trim()), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u.buffer; };
  fetch('m/anant.json').then(r=>r.json()).then(man=>
    fetchBin('m/anant.bin',setP).then(buf=>{ if(buf.byteLength!==man.bytes) throw 0; return buf; })
      .catch(()=>fetchBin('m/anant.b64.txt',setP).then(t=>b64(new TextDecoder().decode(t))))
      .then(buf=>[man,buf])).then(([man,buf])=>{
    const lo=man.lo, hi=man.hi;
    const idx=(b)=>new THREE.BufferAttribute(b.i32?new Uint32Array(buf,b.i[0],b.i[1]):new Uint16Array(buf,b.i[0],b.i[1]),1);
    man.baked.forEach(b=>{ const q=new Uint16Array(buf,b.v[0],b.v[1]*3), f=new Float32Array(q.length);
      for(let i=0;i<q.length;i+=3){ f[i]=lo[0]+q[i]/65535*(hi[0]-lo[0]); f[i+1]=lo[1]+q[i+1]/65535*(hi[1]-lo[1]); f[i+2]=lo[2]+q[i+2]/65535*(hi[2]-lo[2]); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(f,3)); g.setIndex(idx(b)); g.computeVertexNormals(); g.computeBoundingSphere();
      const m=new THREE.Mesh(g,mat(b.c)); m.castShadow=b.c!=='glass'&&b.c!=='water'; m.receiveShadow=true; if(b.c==='glass') m.renderOrder=2; root.add(m); });
    man.inst.forEach(b=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(buf,b.v[0],b.v[1]*3),3)); g.setIndex(idx(b)); g.computeVertexNormals();
      const m=new THREE.InstancedMesh(g,mat(b.c),b.m[1]); m.instanceMatrix=new THREE.InstancedBufferAttribute(new Float32Array(buf,b.m[0],b.m[1]*16),16);
      m.frustumCulled=false; m.castShadow=b.c!=='glass'; m.receiveShadow=true; if(b.c==='glass') m.renderOrder=2; root.add(m); });
    man.masks.forEach(b=>{ const q=b.q, g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(q),3)); g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2)); g.setIndex([0,1,2,0,2,3]); g.computeVertexNormals();
      const p=PAL[b.c]||PAL.jaali, t=new THREE.TextureLoader().load(b.tex.indexOf('/')<0?'m/'+b.tex:b.tex); t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
      const m=new THREE.MeshStandardMaterial({color:p[0],roughness:p[1],metalness:p[2]||0,alphaMap:t,alphaTest:.5,side:THREE.DoubleSide,emissive:0xffb066,emissiveIntensity:0,clippingPlanes:[clip]});
      mats['mask-'+b.tex]=m; m.userData.mask=b.c;
      const im=new THREE.InstancedMesh(g,m,b.m[1]); im.instanceMatrix=new THREE.InstancedBufferAttribute(new Float32Array(buf,b.m[0],b.m[1]*16),16);
      im.frustumCulled=false; im.castShadow=true; im.receiveShadow=true;
      im.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,alphaMap:t,alphaTest:.5,side:THREE.DoubleSide});
      (b.c==='jaali'?jaaliG:root).add(im); });
    setMood(mood); loadEl.classList.add('done'); setTimeout(()=>loadEl.remove(),900); snd('tick');
  }).catch(e=>{ console.error(e); fallback(box,'The 3D model could not load. The renders and drawings of Anant are in the sheets above and below.'); });
  const MOODS={
    day:{bg:['#8fbde3','#d4e4ef','#f1ece3'],hemi:[0xdfefff,0x8a7f6a,.2],sun:[0xfff1dc,2.5,[-.55,.8,.5]],exp:.9,fog:0xdbe6ee,glass:0,jaali:0,env:.32},
    dusk:{bg:['#27345e','#b8616a','#f2a66f'],hemi:[0xffcfae,0x2b2440,.14],sun:[0xffa36a,2.2,[.7,.55,.55]],exp:.95,fog:0xb7786b,glass:1,jaali:.07,env:.22},
    night:{bg:['#03050b','#0a1a30','#1a1433'],hemi:[0x6f8fd8,0x0b0c14,.06],sun:[0xa8c0ff,.16,[.4,.85,-.35]],exp:1,fog:0x0b1424,glass:2.6,jaali:.32,env:.05}
  };
  const bgCache={}; let mood='dusk'; const sunDir=new THREE.Vector3(-.55,.8,.5);
  function setMood(m){ mood=m; const M=MOODS[m]; scene.background=bgCache[m]||(bgCache[m]=gradTex(M.bg));
    hemi.color.set(M.hemi[0]); hemi.groundColor.set(M.hemi[1]); hemi.intensity=M.hemi[2];
    sun.color.set(M.sun[0]); sun.intensity=M.sun[1]; sunDir.set(...M.sun[2]).normalize();
    scene.fog.color.set(M.fog); R.toneMappingExposure=M.exp;
    Object.entries(mats).forEach(([k,mm])=>{ mm.envMapIntensity=(k==='glass'||k==='water'?1.3:1)*M.env;
      if(k==='glass') mm.emissiveIntensity=M.glass, mm.opacity=M.glass>1?.7:.38;
      else if(mm.userData.mask==='jaali') mm.emissiveIntensity=M.jaali;
      else if(k==='light'||k==='white') mm.emissiveIntensity=m==='night'?.03:0; });
    $$('[data-mood]',box).forEach(b=>b.setAttribute('aria-pressed',b.dataset.mood===m)); }
  setMood('dusk');
  $$('[data-mood]',box).forEach(b=>b.onclick=()=>{ setMood(b.dataset.mood); snd('tick'); });
  const MODES={
    aerial:{cam:[-.62,1.02,300],tgt:[0,10,0]},
    river:{cam:[.18,1.36,215],tgt:[0,16,0]},
    garden:{cam:[-1.05,1.08,120],tgt:[-78,6,-8]},
    plan:{cam:[0,.06,470],tgt:[0,0,0]}
  };
  let mode='aerial';
  function setMode(m){ mode=m; const M=MODES[m]; st.tTheta=M.cam[0]; st.tPhi=M.cam[1]; st.tr=M.cam[2]; tTarget.set(...M.tgt); st.user=false;
    $$('[data-mode]',box).forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m)); snd('tick'); }
  $$('[data-mode]',box).forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
  const L=id=>$('#'+id,box);
  if(L('lyr-jaali')) L('lyr-jaali').onchange=e=>{ jaaliG.visible=e.target.checked; };
  const cut=L('lyr-cut'), cutV=L('lyr-cut-v');
  if(cut) cut.oninput=()=>{ const v=+cut.value; clip.constant=v>=48?999:v; if(cutV) cutV.textContent=v>=48?'off':v+' m'; };
  orbit(canvas,st);
  loop(box,canvas,R,cam,(dt)=>{
    if(!st.user&&!RM&&mode!=='plan') st.tTheta+=dt*.035;
    const e=RM?1:1-Math.pow(.0015,dt);
    st.theta+=(st.tTheta-st.theta)*e; st.phi+=(st.tPhi-st.phi)*e; st.r+=(st.tr-st.r)*e; target.lerp(tTarget,e);
    const fov=canvas.clientWidth<600?50:34; if(cam.fov!==fov){cam.fov=fov; cam.updateProjectionMatrix();}
    const sp=Math.sin(st.phi); cam.position.set(target.x+st.r*sp*Math.sin(st.theta), target.y+st.r*Math.cos(st.phi), target.z+st.r*sp*Math.cos(st.theta)); cam.lookAt(target);
    sun.target.position.copy(target); sun.position.copy(target).addScaledVector(sunDir,420);
    R.render(scene,cam);
  });
});}

/* ================= NEXORA KINETIC FACADE ================= */
function initFacade(box){ guard(box,'The facade model could not start. The kinetic facade is shown on MCA sheet 4 below.',()=>{
  if(!hasGL){ fallback(box,'The facade model needs WebGL. The kinetic facade is shown on MCA sheet 4 below.'); return; }
  const canvas=$('canvas',box); const {R,scene}=renderer(canvas,null,{shadows:true,tone:true,exposure:1.05,dpr:SMALL?1.5:2});
  const cam=new THREE.PerspectiveCamera(36,1,.1,300);
  const st={theta:.42,phi:1.3,tTheta:.42,tPhi:1.3,r:27,tr:27,minPhi:.45,maxPhi:1.55,user:false,zoom:1,minR:12,maxR:44};
  const target=new THREE.Vector3(0,6,0);
  const hemi=new THREE.HemisphereLight(0xfff1e2,0x1a1c2c,.55); scene.add(hemi); scene.fog=new THREE.Fog(0x0d0f1c,46,96);
  const sun=new THREE.DirectionalLight(0xffffff,1.2); sun.castShadow=true;
  sun.shadow.mapSize.set(SMALL?1024:2048,SMALL?1024:2048); Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-6,near:1,far:80}); sun.shadow.bias=-.0005; sun.shadow.normalBias=.02;
  scene.add(sun,sun.target); sun.target.position.set(0,5,0);
  // plaza + lawn
  const plaza=new THREE.Mesh(new THREE.PlaneGeometry(90,60),new THREE.MeshStandardMaterial({color:0x2a2c3a,roughness:.9})); plaza.rotation.x=-Math.PI/2; plaza.receiveShadow=true; scene.add(plaza);
  const lawn=new THREE.Mesh(new THREE.PlaneGeometry(90,20),new THREE.MeshStandardMaterial({color:0x2c3b30,roughness:1})); lawn.rotation.x=-Math.PI/2; lawn.position.set(0,.01,18); lawn.receiveShadow=true; scene.add(lawn);
  const B=18, FH=4, NF=3, SLAB=.5;
  const bld=new THREE.Group(); scene.add(bld);
  // core + glazing
  const glassMat=new THREE.MeshStandardMaterial({color:0x22424f,roughness:.12,metalness:.35,emissive:0xffb070,emissiveIntensity:0});
  const glass=new THREE.Mesh(new THREE.BoxGeometry(B,NF*FH,.2),glassMat); glass.position.set(0,NF*FH/2,-.1); glass.receiveShadow=true; bld.add(glass);
  const back=new THREE.Mesh(new THREE.BoxGeometry(B+.6,NF*FH+1.2,10),new THREE.MeshStandardMaterial({color:0xefe9e1,roughness:.85})); back.position.set(0,(NF*FH+1.2)/2,-5.3); back.castShadow=back.receiveShadow=true; bld.add(back);
  const mullMat=new THREE.MeshStandardMaterial({color:0x2a2c33,roughness:.5,metalness:.4});
  for(let x=-B/2;x<=B/2+.01;x+=1.5){ const m=new THREE.Mesh(new THREE.BoxGeometry(.06,NF*FH,.12),mullMat); m.position.set(x,NF*FH/2,.02); bld.add(m); }
  // wavy slab bands (cream), like the clubhouse terraces
  const slabMat=new THREE.MeshStandardMaterial({color:0xefe9e1,roughness:.6});
  for(let k=0;k<=NF;k++){
    const sh=new THREE.Shape(); const ph=k*1.3;
    const edge=x=>2.1+.55*Math.sin(x*.42+ph)+.28*Math.sin(x*1.15+ph*2.1)+(k===NF?.5:0);
    sh.moveTo(-B/2-.3,-.2); for(let x=-B/2-.3;x<=B/2+.3+.001;x+=.25) sh.lineTo(x,edge(x)); sh.lineTo(B/2+.3,-.2); sh.lineTo(-B/2-.3,-.2);
    const g=new THREE.ExtrudeGeometry(sh,{depth:SLAB,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:3,curveSegments:4});
    const m=new THREE.Mesh(g,slabMat); m.rotation.x=Math.PI/2; m.position.y=k*FH+SLAB; m.castShadow=m.receiveShadow=true; bld.add(m);
  }
  // louvre panels: parallelograms of fins, alternating lean (the chevron rhythm of the renders)
  const PW=1.5, PH=FH-SLAB-.35, NFIN=15, FD=.3, COLS=8;
  const finMat=new THREE.MeshStandardMaterial({color:0xd27a3e,roughness:.5,metalness:.05});
  const frameMat=new THREE.MeshStandardMaterial({color:0xa9531f,roughness:.5});
  const fins=[]; const panelsMeta=[];
  for(let k=0;k<NF;k++) for(let c=0;c<COLS;c++){
    if((k===1&&c===3)||(k===2&&(c===0||c===6))) continue; // open bays
    const cx=-B/2+1.2+c*((B-2.4)/(COLS-1)), y0=k*FH+SLAB+.18, lean=((c+k)%2?1:-1)*.55, z=1.05;
    panelsMeta.push({cx,y0,lean,z});
    for(let j=0;j<NFIN;j++){ const t=(j+.5)/NFIN; fins.push({x:cx+lean*(t-.5),y:y0+t*PH,z,k,c,cur:Math.PI/2*.5,tgt:Math.PI/2*.5,pending:0,phase:Math.random()}); }
  }
  const finGeo=new THREE.BoxGeometry(PW,.035,FD);
  const finMesh=new THREE.InstancedMesh(finGeo,finMat,fins.length); finMesh.castShadow=true; finMesh.receiveShadow=true; bld.add(finMesh);
  const fr=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),frameMat,panelsMeta.length*4); fr.castShadow=true; bld.add(fr);
  { const o=new THREE.Object3D(); let i=0; panelsMeta.forEach(p=>{ const sideLen=Math.hypot(PH,p.lean), ang=Math.atan2(p.lean,PH);
      [-1,1].forEach(s=>{ o.position.set(p.cx+s*PW/2,p.y0+PH/2,p.z); o.rotation.set(0,0,-ang); o.scale.set(.07,sideLen,FD+.06); o.updateMatrix(); fr.setMatrixAt(i++,o.matrix); });
      [0,1].forEach(e=>{ o.position.set(p.cx+p.lean*(e-.5),p.y0+e*PH,p.z); o.rotation.set(0,0,0); o.scale.set(PW+.07,.07,FD+.06); o.updateMatrix(); fr.setMatrixAt(i++,o.matrix); }); });
    fr.instanceMatrix.needsUpdate=true; }
  // a few visitors on the plaza for scale
  const crowd=[]; for(let i=0;i<(SMALL?3:6);i++){ const p=makePerson(31+i,{shadows:true}); p.x=-8+i*3.2; p.z=4+((i*7)%5); p.dir=i%2?1:-1; p.speed=i%3===0?0:.9+(i%2)*.3; p.root.position.set(p.x,0,p.z); p.root.rotation.y=p.dir>0?Math.PI/2:-Math.PI/2; scene.add(p.root); crowd.push(p); }
  // sky
  const skyCache={};
  const mixHex=(a,b,t)=>'#'+[0,8,16].map(sh=>{ const x=(a>>(16-sh))&255, y=(b>>(16-sh))&255; return Math.round(x+(y-x)*t).toString(16).padStart(2,'0'); }).join('');
  const skyFor=h=>{ const key=Math.round(h*2)/2; if(skyCache[key]) return skyCache[key];
    const lowness=1-Math.sin(Math.PI*clamp((h-6)/12,0,1));
    return skyCache[key]=gradTex([mixHex(0x1b1e33,0x1d1834,lowness),mixHex(0x14172a,0x3a1e2c,lowness),mixHex(0x0d0f1c,0x5a2c1c,lowness)]); };
  // state
  const ui={mode:'stage1',hour:15.5,changed:performance.now()/1000};
  const STAGE={stage1:Math.PI/4,stage2:0,stage3:Math.PI/2};
  const NOTE={stage1:'Stage 1 · partially open fins',stage2:'Stage 2 · fully open fins',stage3:'Stage 3 · fully closed fins',auto:'Exploration · fins follow the sun',wave:'Exploration · parametric wave'};
  const out=$('#fx-open',box), noteEl=$('#fx-note',box), hourEl=$('#fx-hour',box), hourOut=$('#fx-time',box);
  function sunState(h){ const t=clamp((h-6)/12,0,1), alt=Math.sin(Math.PI*t)*1.05+.05, az=lerp(-1.25,1.25,t); return {alt,az}; }
  function modeTarget(f,now){ if(ui.mode in STAGE) return STAGE[ui.mode];
    if(ui.mode==='wave'){ return Math.PI/2*(.5+.5*Math.sin(f.x*.55+f.y*.45-now*1.3)); }
    const s=sunState(ui.hour); const facing=clamp(Math.cos(s.az),0,1); return clamp((1-Math.sin(s.alt))*1.25*facing,0,1)*Math.PI/2*.92; }
  function setMode(m){ ui.mode=m; const now=performance.now()/1000; fins.forEach(f=>{ f.pending=now+(RM?0:((f.x+B/2)/B)*.9+f.k*.12); });
    $$('[data-fmode]',box).forEach(b=>b.setAttribute('aria-pressed',b.dataset.fmode===m)); if(noteEl) noteEl.textContent=NOTE[m]; snd('whoosh'); }
  $$('[data-fmode]',box).forEach(b=>b.onclick=()=>setMode(b.dataset.fmode));
  function setHour(h){ ui.hour=h; const s=sunState(h); const r=40; sun.position.set(Math.sin(s.az)*Math.cos(s.alt)*r, Math.sin(s.alt)*r+2, Math.cos(s.az)*Math.cos(s.alt)*r);
    const low=1-Math.sin(Math.PI*clamp((h-6)/12,0,1)); sun.color.set(new THREE.Color(0xffe2c2).lerp(new THREE.Color(0xff9a5a),low)); sun.intensity=lerp(1.45,.95,low);
    hemi.intensity=lerp(.6,.35,low); glassMat.emissiveIntensity=low*.55; scene.background=skyFor(h); R.toneMappingExposure=lerp(1.05,1.15,low);
    if(hourOut){ const hh=Math.floor(h), mm=Math.round((h-hh)*60); hourOut.textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'); } }
  if(hourEl){ hourEl.oninput=()=>{ setHour(+hourEl.value); }; setHour(+hourEl.value); } else setHour(ui.hour);
  setMode('stage1');
  orbit(canvas,st);
  const o=new THREE.Object3D(); const tgt=new THREE.Vector3();
  let started=false; new IntersectionObserver(es=>{ if(es[0].isIntersecting&&!started){ started=true; setMode('stage1'); } },{threshold:.35}).observe(box);
  loop(box,canvas,R,cam,(dt,t)=>{
    const now=performance.now()/1000; let open=0;
    fins.forEach((f,i)=>{ if(now>=f.pending) f.tgt=modeTarget(f,now); f.cur+= (f.tgt-f.cur)*(RM?1:Math.min(1,dt*3.2));
      o.position.set(f.x,f.y,f.z); o.rotation.set(f.cur,0,0); o.scale.set(1,1,1); o.updateMatrix(); finMesh.setMatrixAt(i,o.matrix); open+=Math.cos(f.cur); });
    finMesh.instanceMatrix.needsUpdate=true;
    if(out) out.textContent=Math.round(open/fins.length*100)+' %';
    crowd.forEach(p=>{ if(p.speed>0){ p.x+=p.dir*p.speed*dt; if(p.x>11){p.dir=-1;} if(p.x<-11){p.dir=1;} p.root.rotation.y=angLerp(p.root.rotation.y,p.dir>0?Math.PI/2:-Math.PI/2,Math.min(1,dt*3)); p.root.position.x=p.x; } posePerson(p,dt,p.speed,t); });
    if(!st.user&&!RM) st.tTheta=.42+Math.sin(t*.12)*.28;
    const e=RM?1:1-Math.pow(.002,dt); st.theta+=(st.tTheta-st.theta)*e; st.phi+=(st.tPhi-st.phi)*e; st.r+=(st.tr-st.r)*e;
    const r=st.r*(cam.aspect<.9?1.45:1), sp=Math.sin(st.phi);
    cam.position.set(target.x+r*sp*Math.sin(st.theta), target.y+r*Math.cos(st.phi), target.z+r*sp*Math.cos(st.theta)); cam.lookAt(target);
    R.render(scene,cam);
  });
});}

/* ================= EXHIBITION HALL ================= */
function initHall(sec){
  const box=$('.hall-stage',sec), canvas=$('canvas',box), items=window.PF.HALL;
  const capT=$('#hall-t',sec), capM=$('#hall-m',sec), capN=$('#hall-n',sec), bar=$('#hall-bar',sec);
  const list=items.map(([s,t,m])=>({src:s+'.webp',cap:t+' — '+m}));
  if(!hasGL){ sec.classList.add('nogl'); const g=document.createElement('div'); g.className='hall-grid wrap'; g.innerHTML=items.map(([s,t,m],i)=>`<button class="hall-card" data-i="${i}"><img src="${s}-t.webp" alt="${t}" loading="lazy"><b>${t}</b><span>${m}</span></button>`).join(''); sec.appendChild(g); g.onclick=e=>{const b=e.target.closest('button'); if(b&&hooks.open) hooks.open(list,+b.dataset.i,'Exhibition hall');}; return; }
  guard(box,'The exhibition hall could not start. All renders are in the project chapters above.',()=>{
  const {R,scene}=renderer(canvas,0x0b0d10,{tone:true,exposure:1.08,dpr:SMALL?1.25:1.6});
  const N=items.length, X=3.2, H=4.6, DZ=3.5, Y=1.72, PWID=2.7;
  const zOf=i=>-2-i*DZ, Z0=6, Z1=zOf(N-1)-7, L=Z0-Z1, ZC=(Z0+Z1)/2;
  scene.fog=new THREE.Fog(0x0d1214,11,30);
  const cam=new THREE.PerspectiveCamera(SMALL?62:55,1,.05,80);
  scene.add(new THREE.HemisphereLight(0xfff0dc,0x1a1f22,.42));
  const dl=new THREE.DirectionalLight(0xfff4e6,.22); dl.position.set(0,10,0); scene.add(dl);
  // floor: reflective polished wood
  const wc=document.createElement('canvas'); wc.width=512; wc.height=1024; const wx=wc.getContext('2d'); const wr=mulberry(5);
  for(let i=0;i<8;i++){ const tone=[ '#7a4524','#8a522b','#6c3b1f','#94592f'][i%4]; for(let j=0;j<4;j++){ const y=j*256+(i%2)*128; wx.fillStyle=tone; wx.fillRect(i*64,y,64,256); wx.fillStyle=`rgba(0,0,0,${.08+wr()*.12})`; wx.fillRect(i*64,y,64,256*wr()*.3); wx.strokeStyle='rgba(20,10,4,.55)'; wx.lineWidth=2; wx.strokeRect(i*64+1,y+1,62,254); }
    for(let k=0;k<26;k++){ wx.strokeStyle=`rgba(40,20,8,${.06+wr()*.1})`; wx.lineWidth=1; const gx=i*64+wr()*64; wx.beginPath(); wx.moveTo(gx,0); wx.bezierCurveTo(gx+wr()*8-4,300,gx+wr()*8-4,700,gx+wr()*6-3,1024); wx.stroke(); } }
  const woodTex=new THREE.CanvasTexture(wc); woodTex.encoding=THREE.sRGBEncoding; woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping; woodTex.repeat.set(2*X/2.2,L/4.5); woodTex.anisotropy=8;
  const useMirror=!!THREE.Reflector&&!SMALL;
  if(useMirror){ const mir=new THREE.Reflector(new THREE.PlaneGeometry(2*X,L),{textureWidth:Math.round(innerWidth*.55),textureHeight:Math.round(innerHeight*.55),color:0x8c8c8c,clipBias:.003}); mir.rotation.x=-Math.PI/2; mir.position.set(0,0,ZC); scene.add(mir); }
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(2*X,L),new THREE.MeshStandardMaterial({map:woodTex,roughness:.38,metalness:.05,transparent:useMirror,opacity:useMirror?.8:1}));
  floor.rotation.x=-Math.PI/2; floor.position.set(0,.004,ZC); scene.add(floor);
  // walls, dado, cornice, ceiling coffers and skylight
  const wallMat=new THREE.MeshStandardMaterial({color:0x1d3d41,roughness:.92});
  const dadoMat=new THREE.MeshStandardMaterial({color:0x2a1a14,roughness:.6});
  const trimMat=new THREE.MeshStandardMaterial({color:0xd9c7a8,roughness:.5,metalness:.15});
  const ceilMat=new THREE.MeshStandardMaterial({color:0x14181b,roughness:.95});
  [-1,1].forEach(s=>{
    const w=new THREE.Mesh(new THREE.PlaneGeometry(L,H),wallMat); w.rotation.y=-s*Math.PI/2; w.position.set(s*X,H/2,ZC); scene.add(w);
    const d=new THREE.Mesh(new THREE.BoxGeometry(.05,.9,L),dadoMat); d.position.set(s*(X-.025),.45,ZC); scene.add(d);
    const rail=new THREE.Mesh(new THREE.BoxGeometry(.06,.05,L),trimMat); rail.position.set(s*(X-.03),.93,ZC); scene.add(rail);
    const pr=new THREE.Mesh(new THREE.BoxGeometry(.05,.04,L),trimMat); pr.position.set(s*(X-.03),3.05,ZC); scene.add(pr);
    const cor=new THREE.Mesh(new THREE.BoxGeometry(.28,.22,L),trimMat); cor.position.set(s*(X-.14),H-.11,ZC); scene.add(cor);
    const tr=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,L),new THREE.MeshStandardMaterial({color:0x111111,roughness:.4,metalness:.6})); tr.position.set(s*(X-1.35),H-.2,ZC); scene.add(tr);
  });
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(2*X,L),ceilMat); ceil.rotation.x=Math.PI/2; ceil.position.set(0,H,ZC); scene.add(ceil);
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(1.5,L-2),new THREE.MeshBasicMaterial({color:0xf6e9d4,toneMapped:false})); sky.rotation.x=Math.PI/2; sky.position.set(0,H-.02,ZC); scene.add(sky);
  for(let z=Z0-1.5;z>Z1;z-=2.4){ const b=new THREE.Mesh(new THREE.BoxGeometry(2*X,.22,.16),ceilMat); b.position.set(0,H-.11,z); scene.add(b); }
  [[Z0,0],[Z1,Math.PI]].forEach(([z,ry],k)=>{ const w=new THREE.Mesh(new THREE.PlaneGeometry(2*X,H),wallMat); w.position.set(0,H/2,z); w.rotation.y=ry===0?Math.PI:0; scene.add(w); });
  // end wall title
  { const c=document.createElement('canvas'); c.width=1024; c.height=512; const x=c.getContext('2d');
    x.fillStyle='rgba(0,0,0,0)'; x.fillRect(0,0,1024,512); x.textAlign='center'; x.fillStyle='#efe9e1';
    x.font='800 150px "Big Shoulders Display", "Arial Narrow", sans-serif'; x.fillText('SELECTED WORKS',512,250);
    x.font='400 46px "Instrument Serif", Georgia, serif'; x.fillStyle='#f08a4b'; x.fillText('Shubham Suryawanshi · 2021–25',512,340);
    const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.3),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false})); m.position.set(0,2.4,Z1+.02); scene.add(m);
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(6,4),new THREE.MeshBasicMaterial({map:radialTex('rgba(240,138,75,0.35)','rgba(0,0,0,0)'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); glow.position.set(0,2.3,Z1+.01); scene.add(glow); }
  // shared light textures
  const poolTex=radialTex('rgba(255,214,170,0.9)','rgba(255,214,170,0)');
  const beamTex=gradTex(['#c9a27a','#5a3e26','#120c08']);
  const frameMat=new THREE.MeshStandardMaterial({color:0xb08a4e,roughness:.35,metalness:.7});
  const matMat=new THREE.MeshStandardMaterial({color:0xf2ede4,roughness:.9});
  const frames=[]; const fixtures=[];
  items.forEach(([src,t,m],i)=>{
    const side=i%2?1:-1, z=zOf(i);
    const g=new THREE.Group(); g.position.set(side*(X-.06),Y,z); g.rotation.y=-side*Math.PI/2; scene.add(g);
    const pm=new THREE.MeshBasicMaterial({color:0x333333,toneMapped:false});
    const pic=new THREE.Mesh(new THREE.PlaneGeometry(PWID,PWID/1.78),pm); pic.position.z=.07; g.add(pic);
    const mat=new THREE.Mesh(new THREE.BoxGeometry(PWID+.34,PWID/1.78+.34,.04),matMat); mat.position.z=.035; g.add(mat);
    const fr=new THREE.Mesh(new THREE.BoxGeometry(PWID+.46,PWID/1.78+.46,.06),frameMat); fr.position.z=.01; g.add(fr);
    tex(R,src+'-m.webp',tx=>{ pm.map=tx; pm.color.set(0xffffff); pm.needsUpdate=true; const a=(tx.image&&tx.image.width)?tx.image.width/tx.image.height:1.78; const h=PWID/a; pic.scale.y=h/(PWID/1.78); mat.scale.y=(h+.34)/(PWID/1.78+.34); fr.scale.y=(h+.46)/(PWID/1.78+.46); });
    // plaque
    { const c=document.createElement('canvas'); c.width=512; c.height=150; const x=c.getContext('2d'); x.fillStyle='#efe9e1'; x.fillRect(0,0,512,150);
      x.fillStyle='#1c1a26'; x.font='700 40px Manrope, sans-serif'; x.fillText(t.slice(0,24),22,58); x.fillStyle='#5f5a6a'; x.font='400 24px Manrope, sans-serif'; x.fillText(m.slice(0,40),22,104);
      const pt=new THREE.CanvasTexture(c); pt.encoding=THREE.sRGBEncoding; const pl=new THREE.Mesh(new THREE.PlaneGeometry(.62,.18),new THREE.MeshBasicMaterial({map:pt,toneMapped:false})); pl.position.set(PWID/2+.25,-.92,.03); g.add(pl); }
    // light pool on wall and floor, beam cone
    const wp=new THREE.Mesh(new THREE.PlaneGeometry(4.2,3.6),new THREE.MeshBasicMaterial({map:poolTex,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false})); wp.position.set(side*(X-.03),2.05,z); wp.rotation.y=-side*Math.PI/2; scene.add(wp);
    const fp=new THREE.Mesh(new THREE.PlaneGeometry(1.8,3.2),new THREE.MeshBasicMaterial({map:poolTex,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false})); fp.rotation.x=-Math.PI/2; fp.position.set(side*(X-.95),.01,z); scene.add(fp);
    const fx=new THREE.Vector3(side*(X-1.35),H-.28,z), aim=new THREE.Vector3(side*(X-.06),Y+.15,z);
    const can=new THREE.Mesh(geo('can',()=>{const c=new THREE.CylinderGeometry(.07,.09,.22,12); c.rotateX(Math.PI/2); return c;}),new THREE.MeshStandardMaterial({color:0x101010,roughness:.4,metalness:.6})); can.position.copy(fx); can.lookAt(aim); scene.add(can);
    const lens=new THREE.Mesh(geo('lens',()=>new THREE.CircleGeometry(.07,16)),new THREE.MeshBasicMaterial({color:0xfff0d8,toneMapped:false})); lens.position.copy(fx).add(aim.clone().sub(fx).normalize().multiplyScalar(.115)); lens.lookAt(aim); scene.add(lens);
    const dist=fx.distanceTo(aim);
    const cone=new THREE.Mesh(new THREE.ConeGeometry(.95,dist,28,1,true),new THREE.MeshBasicMaterial({map:beamTex,transparent:true,opacity:.11,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
    cone.geometry.translate(0,-dist/2,0); cone.position.copy(fx); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),aim.clone().sub(fx).normalize()); scene.add(cone);
    pic.userData.i=i; frames.push({pic,side,z,aim}); fixtures.push({fx,aim});
  });
  // plinths with abstract pieces between frames
  const plMat=new THREE.MeshStandardMaterial({color:0xece4d6,roughness:.6});
  const artMats=[new THREE.MeshStandardMaterial({color:0xf08a4b,roughness:.3,metalness:.4}),new THREE.MeshStandardMaterial({color:0x5ed8c8,roughness:.25,metalness:.5}),new THREE.MeshStandardMaterial({color:0xc2457a,roughness:.35,metalness:.3})];
  const art=[];
  for(let i=1;i<N-1;i+=3){ const side=i%2?1:-1, z=zOf(i)-DZ;
    const p=new THREE.Mesh(new THREE.BoxGeometry(.6,1.0,.6),plMat); p.position.set(side*(X-.55),.5,z); scene.add(p);
    const kind=(i/3|0)%3; const a=new THREE.Mesh(kind===0?new THREE.TorusKnotGeometry(.2,.065,96,12):kind===1?new THREE.IcosahedronGeometry(.27,0):new THREE.TorusGeometry(.24,.07,16,48),artMats[kind]); a.position.set(side*(X-.55),1.36,z); scene.add(a); art.push(a); }
  // moving spotlights (a small pool reassigned to the nearest frames)
  const SP=SMALL?3:6, spots=[];
  for(let i=0;i<SP;i++){ const s=new THREE.SpotLight(0xffdcb4,2.6,10,.42,.6,1.2); scene.add(s,s.target); spots.push(s); }
  // visitors
  const people=[]; const NP=SMALL?7:13; const pr=mulberry(77);
  function pickTarget(p){ const i=Math.floor(pr()*N), f=frames[i]; p.ti=i; p.tx=f.side*(X-1.35-pr()*.45); p.tz=f.z+(pr()-.5)*1.1; p.state='walk'; }
  for(let i=0;i<NP;i++){ const P=makePerson(100+i); scene.add(P.root); const fi=Math.floor(pr()*N), f=frames[fi];
    const p={P,x:f.side*(X-1.5),z:f.z+(pr()-.5)*2,yaw:0,speed:.85+pr()*.4,state:'look',timer:pr()*6,ti:fi,tx:0,tz:0};
    p.yaw=f.side*Math.PI/2; p.P.root.position.set(p.x,0,p.z); people.push(p); }
  // camera + scroll
  let prog=0, mx=0, my=0, cur=-1;
  addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5; my=e.clientY/innerHeight-.5;},{passive:true});
  const progress=()=>{ const r=sec.getBoundingClientRect(); const tot=r.height-innerHeight; return clamp(-r.top/Math.max(1,tot),0,1); };
  const ray=new THREE.Raycaster(), v2=new THREE.Vector2(); let dx0=0,dy0=0;
  canvas.addEventListener('pointerdown',e=>{dx0=e.clientX;dy0=e.clientY;});
  canvas.addEventListener('click',e=>{ if(Math.abs(e.clientX-dx0)+Math.abs(e.clientY-dy0)>6) return; const r=canvas.getBoundingClientRect(); v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1); ray.setFromCamera(v2,cam);
    const hit=ray.intersectObjects(frames.map(f=>f.pic))[0]; if(hit&&hooks.open) hooks.open(list,hit.object.userData.i,'Exhibition hall'); });
  canvas.addEventListener('pointermove',e=>{ const r=canvas.getBoundingClientRect(); v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1); ray.setFromCamera(v2,cam); canvas.style.cursor=ray.intersectObjects(frames.map(f=>f.pic)).length?'zoom-in':'default'; });
  loop(sec,canvas,R,cam,(dt,t)=>{
    prog+=(progress()-prog)*(RM?1:Math.min(1,dt*4));
    const pos=prog*(N-1), i=Math.round(pos), f=frames[i];
    const camZ=zOf(0)+2.7-pos*DZ;
    const near=1-clamp(Math.abs(pos-i)*2,0,1), ease=near*near*(3-2*near);
    const yaw=-f.side*.62*ease;
    cam.position.set(mx*.25+f.side*.35*ease, 1.66+my*-.1+(RM?0:Math.sin(t*1.1)*.012), camZ);
    cam.rotation.set(0,0,0); cam.rotateY(yaw+mx*-.08); cam.rotateX(my*-.05-.02);
    // assign spot pool to frames nearest ahead of the camera
    const order=frames.map((fr,k)=>[k,Math.abs(fr.z-(camZ-3))]).sort((a,b)=>a[1]-b[1]).slice(0,SP);
    order.forEach(([k],j)=>{ const s=spots[j]; s.position.copy(fixtures[k].fx); s.target.position.copy(fixtures[k].aim); s.target.updateMatrixWorld(); });
    // visitors
    people.forEach(p=>{
      let speed=0;
      if(p.state==='look'){ p.timer-=dt; p.yaw=angLerp(p.yaw,frames[p.ti]?frames[p.ti].side*Math.PI/2:p.yaw,Math.min(1,dt*2.5)); p.P.look=Math.sin(t*.4+p.P.phase)*.35; if(p.timer<=0) pickTarget(p); }
      else { const dx=p.tx-p.x, dz=p.tz-p.z, d=Math.hypot(dx,dz); p.P.look=0;
        if(d<.12){ p.state='look'; p.timer=3+pr()*7; }
        else { speed=p.speed; p.x+=dx/d*speed*dt; p.z+=dz/d*speed*dt; p.yaw=angLerp(p.yaw,Math.atan2(dx,dz),Math.min(1,dt*4)); } }
      // keep clear of the camera and of each other
      const cdx=p.x-cam.position.x, cdz=p.z-cam.position.z, cd=Math.hypot(cdx,cdz); if(cd<1.3&&cd>0.001){ p.x+=cdx/cd*(1.3-cd)*.2; p.z+=cdz/cd*(1.3-cd)*.2; }
      people.forEach(q=>{ if(q===p) return; const ax=p.x-q.x, az=p.z-q.z, ad=Math.hypot(ax,az); if(ad<.55&&ad>0.001){ p.x+=ax/ad*(.55-ad)*.5; p.z+=az/ad*(.55-ad)*.5; } });
      p.x=clamp(p.x,-X+.45,X-.45); p.z=clamp(p.z,Z1+1,Z0-1);
      p.P.root.position.set(p.x,0,p.z); p.P.root.rotation.y=p.yaw; posePerson(p.P,dt,speed,t);
    });
    if(!RM) art.forEach((a,k)=>{ a.rotation.y=t*.35+k; a.rotation.x=Math.sin(t*.3+k)*.2; });
    if(i!==cur){ cur=i; capT.textContent=items[i][1]; capM.textContent=items[i][2]; capN.textContent=String(i+1).padStart(2,'0')+' / '+String(N).padStart(2,'0'); if(t>1) snd('step'); }
    bar.style.transform=`scaleX(${prog})`;
    R.render(scene,cam);
  });
  });
}

/* ================= DOE CUBE ================= */
let cubeStarted=false;
function initCube(box){
  if(cubeStarted) return; cubeStarted=true;
  if(!hasGL){fallback(box,'3D view needs WebGL. Means: (1) 530 · a 527 · b 537 · ab 490 · c 790 · ac 653 · bc 790 · abc 747 s.');return;}
  guard(box,'3D view could not start. Means: (1) 530 · a 527 · b 537 · ab 490 · c 790 · ac 653 · bc 790 · abc 747 s.',()=>{
  const canvas=$('canvas',box); const {R,scene}=renderer(canvas,0x0d1222);
  const cam=new THREE.PerspectiveCamera(34,1,.1,100);
  const st={theta:.65,phi:1.12,tTheta:.65,tPhi:1.12,minPhi:.3,maxPhi:2.6,user:false};
  scene.add(new THREE.AmbientLight(0xffffff,.55)); const dl=new THREE.DirectionalLight(0xffffff,.9); dl.position.set(4,6,5); scene.add(dl);
  const s=1.25;
  scene.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2*s,2*s,2*s)),new THREE.LineBasicMaterial({color:0x56607a})));
  scene.add(new THREE.Mesh(new THREE.BoxGeometry(2*s,2*s,2*s),new THREE.MeshBasicMaterial({color:0x4a90d9,transparent:true,opacity:.04,depthWrite:false})));
  const T=[['(1)',0,0,0,530.0],['a',1,0,0,526.7],['b',0,0,1,536.7],['ab',1,0,1,490.0],['c',0,1,0,790.0],['ac',1,1,0,653.3],['bc',0,1,1,790.0],['abc',1,1,1,746.7]];
  const c1=new THREE.Color(0x4a90d9), c2=new THREE.Color(0xe2703a); const nodes=[];
  T.forEach(([n,a,c,b,v])=>{ const k=(v-490)/300, col=c1.clone().lerp(c2,k);
    const m=new THREE.Mesh(new THREE.SphereGeometry(.11+.11*k,32,20),new THREE.MeshStandardMaterial({color:col,roughness:.35,metalness:.1,emissive:col,emissiveIntensity:.25}));
    const p=new THREE.Vector3((a?1:-1)*s,(c?1:-1)*s,(b?1:-1)*s); m.position.copy(p); scene.add(m); nodes.push(m);
    const l=label(`${n}  ${Math.round(v)} s`,{color:'#efe9e1',bg:'rgba(13,18,34,.78)',size:.26,depthTest:false}); l.position.copy(p.clone().multiplyScalar(1.33)); scene.add(l); });
  const o=new THREE.Vector3(-s,-s,-s);
  [['LID  −→ +',new THREE.Vector3(1,0,0)],['INSULATION  −→ +',new THREE.Vector3(0,1,0)],['SALT  −→ +',new THREE.Vector3(0,0,1)]].forEach(([t,d])=>{
    scene.add(new THREE.ArrowHelper(d,o,2*s+.55,0x5ed8c8,.16,.09)); const l=label(t,{color:'#5ed8c8',size:.2,depthTest:false}); l.position.copy(o.clone().add(d.clone().multiplyScalar(2*s+.95))); scene.add(l); });
  orbit(canvas,st);
  loop(box,canvas,R,cam,(dt,t)=>{
    if(!st.user&&!RM) st.tTheta+=dt*.18;
    const e=RM?1:1-Math.pow(.002,dt); st.theta+=(st.tTheta-st.theta)*e; st.phi+=(st.tPhi-st.phi)*e;
    const r=cam.aspect<.9?10.5:8.4, sp=Math.sin(st.phi); cam.position.set(r*sp*Math.sin(st.theta),r*Math.cos(st.phi),r*sp*Math.cos(st.theta)); cam.lookAt(0,0,0);
    if(!RM) nodes.forEach((n,i)=>n.scale.setScalar(1+Math.sin(t*1.6+i)*.04));
    R.render(scene,cam);
  });
  });
}

function whenNear(el,fn){ if(!el) return; if(!('IntersectionObserver' in window)){fn();return;} const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();fn();}},{rootMargin:'300px'}); io.observe(el); }

window.Scenes={hooks,hasGL,initAnant,initFacade,initHall,initCube,whenNear};
})();
