// Sky, sun, moon, weather, lamps and quality settings.
// W.setTime(h)  W.setWeather('clear'|'cloudy'|'mist'|'rain',{instant})  W.setQuality('low'|'med'|'high'|'ultra')  W.night 0..1  W.sunDir  W.skyTone{sun,amb,horizon}
import * as THREE from 'three';
import {installAir,FOG,TOP,DOME_VERT,DOME_FRAG,NA,NE,AZP} from './air.js';
import {heavens,linger,radiance,setMulti,sunlight,trans,smooth,curve} from './atm.js';
import buildClouds from './clouds.js';
import buildPost from './post.js';
import buildRain from './rain.js';
import buildSmoke from './smoke.js';
import {loadVehicles} from './veh.js';
const D=180/Math.PI,V=THREE.Vector3;
const KINDS={ // cover: how much cumulus, grey: closed grey layer, haze 1/m, mist 1/m at the ground, sun left
  clear:{cloud:.47,grey:0,haze:1/11000,mist:0,rain:0,sun:1,wet:0},cloudy:{cloud:.74,grey:.72,haze:1/8000,mist:0,rain:0,sun:.16,wet:0},
  mist:{cloud:.66,grey:.80,haze:1/4200,mist:1/210,rain:0,sun:.14,wet:.35},rain:{cloud:.92,grey:1,haze:1/1100,mist:1/1500,rain:1,sun:.02,wet:1}};
export default async function build(W){
  await loadVehicles(W); // before the first module that parks something
  const S=W.scene,R=W.renderer,topT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter});Object.defineProperty(topT.texture,'isTexture',{value:false});TOP.value=topT.texture;installAir();const test=!!W.test,day0=new Date();let date=W.time.date||[day0.getFullYear(),day0.getMonth()+1,day0.getDate()];
  R.toneMapping=THREE.CustomToneMapping;S.background=null;S.fog=new THREE.Fog('#c9d3da',1,9000);R.setClearColor('#b9c6cf');
  // ---- quality
  const Q={low:{pr:.9,top:0,soft:0,sh:1024,near:46,far:0,lamps:2,post:false},med:{pr:1.15,top:512,soft:0,sh:2048,near:40,far:1024,lamps:4,post:true},high:{pr:1.5,top:1024,soft:1,sh:2048,near:36,far:2048,lamps:6,post:true},ultra:{pr:1.75,top:1024,soft:1,sh:2048,near:21,mid:2048,midR:74,far:2048,lamps:8,post:true}};
  let q=Q[W.quality]||Q.med;
  // ---- how high everything stands, seen from straight above: a picture that is made anew when the camera has moved on. Materials read from it how much sky they see (air.js)
  const TOPR=190,topC=new THREE.OrthographicCamera(-TOPR,TOPR,TOPR,-TOPR,1,260);topC.up.set(0,0,-1);
  const topM=new THREE.ShaderMaterial({name:'heights',side:THREE.DoubleSide,toneMapped:false,uniforms:{b:{value:0}},vertexShader:'varying float y;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p;y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying float y;uniform float b;void main(){float h=clamp(y-b,0.,90.);gl_FragColor=vec4(h,h*h,h,h*h);}'});
  /** The plants choose their meshes for the camera, so in this picture simple domes stand for the crowns. */
  let crowns=null;const crown=()=>{const f=W.flora;if(crowns||!f?.IA)return crowns;const n=f.count,ix=[];for(let i=0;i<n;i++)if(!f.ID[i*2+1]&&f.IC[i*4]*f.IC[i*4+2]>1.1)ix.push(i);const g=new THREE.ConeGeometry(1,1,7,1,true);g.translate(0,-.5,0);crowns=new THREE.InstancedMesh(g,topM,ix.length);const m=new THREE.Matrix4();ix.forEach((i,j)=>{const s=f.IC[i*4],r=f.IC[i*4+2]*s*.86,h=(f.ID[i*2]+f.IC[i*4+3]*.88)*s*f.IC[i*4+1];crowns.setMatrixAt(j,m.makeScale(r,Math.min(h*.45,r*.7),r).setPosition(f.IA[i*4],f.IA[i*4+1]+h,f.IA[i*4+2]))});crowns.frustumCulled=false;return crowns},cs=new THREE.Scene();
  const top={n:-1,at:new V(1e9,0,0),t:-99,tries:0,set(n){if(n===top.n)return;top.n=n;topT.setSize(n||4,n||4);top.at.set(1e9,0,0);FOG[33]=0;FOG[34]=n||4},
    look(p){top.at.copy(p);top.t=W.elapsed;top.tries++;const b=W.terrain.height(p.x,p.z)-30,tx=2*TOPR/top.n*8,x=Math.round(p.x/tx)*tx,z=Math.round(p.z/tx)*tx;topC.position.set(x,b+240,z);topC.lookAt(x,b,z);topC.updateMatrixWorld();topM.uniforms.b.value=b;
      const hide=[],gl=R.getContext(),cb=R.state.buffers.color;S.traverse(o=>{if(o.visible&&(o.name.startsWith('flora')||o.isPoints||o.isSprite||o.isLine||o.isSkinnedMesh||o.userData.noRain||o.name==='sky'||W.movers.has(o))){hide.push(o);o.visible=false}});if(W.player.avatar?.object.visible){hide.push(W.player.avatar.object);W.player.avatar.object.visible=false}
      const bf=S.onBeforeRender,rt=R.getRenderTarget(),sh=R.shadowMap.autoUpdate,cl=R.getClearColor(new THREE.Color()),ca=R.getClearAlpha(),ov=S.overrideMaterial;S.onBeforeRender=()=>{};R.shadowMap.autoUpdate=false;S.overrideMaterial=topM;R.setClearColor(0,0);
      const ac=R.autoClear;/* red, green: everything with the crowns of the trees; blue, alpha: only what is built */try{R.setRenderTarget(topT);R.clear();R.render(S,topC);if(crown()){R.autoClear=false;gl.colorMask(true,true,false,false);cb.setLocked(true);if(!crowns.parent)cs.add(crowns);R.render(cs,topC)}}finally{cb.setLocked(false);R.autoClear=ac;gl.colorMask(true,true,true,true);S.overrideMaterial=ov;R.setRenderTarget(rt);R.setClearColor(cl,ca);R.shadowMap.autoUpdate=sh;S.onBeforeRender=bf;for(const o of hide)o.visible=true}
      FOG[28]=x;FOG[29]=z;FOG[30]=1/(2*TOPR);FOG[31]=b;FOG[33]=SHADE},
    tick(p){if(!top.n||!W.ready)return;const d=Math.hypot(top.at.x-p.x,top.at.z-p.z);if(d>45||top.tries<4&&W.elapsed-top.t>2.5)top.look(p)}};
  const SHADE=.86; // how dark it gets where no sky is seen
  // ---- lights
  const sun=W.sun=new THREE.DirectionalLight('#fff1d8',3),wide=new THREE.DirectionalLight('#000',0),mid=new THREE.DirectionalLight('#000',0),hemi=W.hemi=new THREE.HemisphereLight('#cfe2ff','#8a7a5c',1);S.add(sun,sun.target,wide,wide.target,mid,mid.target,hemi);W.sunMaps=[sun,wide,mid];/* near, wide and (ultra) middle shadow picture */sun.castShadow=true;wide.shadow.autoUpdate=mid.shadow.autoUpdate=sun.shadow.autoUpdate=false;
  const pool=[],wideAt=new V(1e9,0,0),wideDir=new V(),midAt=new V(1e9,0,0);let wideT=-9;
  function lights(){sun.shadow.mapSize.set(q.sh,q.sh);sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.radius=wide.shadow.radius=mid.shadow.radius=-1.3;top.set(q.top);
    wide.visible=wide.castShadow=q.far>0;if(q.far){wide.shadow.mapSize.set(q.far,q.far);wide.shadow.map?.dispose();wide.shadow.map=null}
    mid.visible=mid.castShadow=!!q.mid;mid.shadow.map?.dispose();mid.shadow.map=null;if(q.mid)mid.shadow.mapSize.set(q.mid,q.mid);wideAt.set(1e9,0,0);midAt.set(1e9,0,0);
    while(pool.length<q.lamps){const l=new THREE.PointLight('#ffd9a0',0,34,1.55);l.position.set(0,-900,0);l.userData={spot:-1,k:0};pool.push(l);S.add(l)}while(pool.length>q.lamps)S.remove(pool.pop())}
  lights();
  // ---- sky table, dome, reflections
  const high=new THREE.TextureLoader().load('tex/cloud_high.webp'),clouds=buildClouds(W),raw=new Float32Array(NA*NE*3),half=new Uint16Array(NA*NE*4),fin=new Float32Array(NA*NE*3),sky=new THREE.DataTexture(half,NA,NE,THREE.RGBAFormat,THREE.HalfFloatType);sky.minFilter=sky.magFilter=THREE.LinearFilter;sky.needsUpdate=true;
  const noise=new THREE.TextureLoader().load('tex/skynoise.webp');noise.wrapS=noise.wrapT=high.wrapS=high.wrapT=THREE.RepeatWrapping;high.anisotropy=4;await clouds.loaded;if(test)await new Promise(r=>{const t=setInterval(()=>{if(noise.image?.width&&high.image?.width){clearInterval(t);r()}},20);setTimeout(r,3000)});
  const U={...clouds.U,uHigh:{value:high},uHighLit:{value:new V()},uHaz:{value:1/42000},uSky:{value:sky},uNoise:{value:noise},uSun:{value:new V(0,1,0)},uSunCol:{value:new V()},uMoon:{value:new V(0,-1,0)},uCloudLit:{value:new V()},uCloudAmb:{value:new V()},uGround:{value:new V()},uCloud:{value:new THREE.Vector4()},uStar:{value:new THREE.Matrix3()},uFlash:{value:0},mFog:{value:FOG}};
  const geo=new THREE.IcosahedronGeometry(10,5),dm=(o,x)=>new THREE.ShaderMaterial({name:'sky',uniforms:U,vertexShader:DOME_VERT,fragmentShader:DOME_FRAG,side:THREE.BackSide,depthWrite:false,fog:false,defines:{...o},...x});
  const dome=new THREE.Mesh(geo,dm({}));dome.frustumCulled=false;dome.renderOrder=1000;dome.raycast=()=>{};dome.name='sky';dome.matrixAutoUpdate=false;S.add(dome);
  const envS=new THREE.Scene(),envM=new THREE.Mesh(geo,dm({ENV:1},{toneMapped:false}));envM.frustumCulled=false;envS.add(envM);const pm=new THREE.PMREMGenerator(R);let envT=null,envAmb=1,envAlt=-99,envKind='',envAt=-9;
  // ---- state
  const H=heavens(date,W.time.h),A={cloud:0,grey:0,haze:1/13500,mist:0,rain:0,sun:1,first:true},tone=W.skyTone={sun:new THREE.Color(),amb:new THREE.Color(),up:1,horizon:new THREE.Color()},sunDir=W.sunDir=new V(0,1,0),ldir=new V(0,1,0);
  let lutAlt=-99,job=null,pend=0,lastDay=W.time.day,dirty=true,jumped=true;
  W.weather.cloud=0;W.weather.grey=0;
  const buf=new Float32Array(raw.length),col=(j,a)=>{setMulti(a);const el=Math.max(.006,(j/(NE-1))**2*Math.PI/2),o=[0,0,0];for(let i=0;i<NA;i++){radiance(el,(i/(NA-1))**AZP*Math.PI,a,o);const n=(j*NA+i)*3;buf[n]=o[0];buf[n+1]=o[1];buf[n+2]=o[2]}};
  const lutStart=(a,now)=>{job={a,j:0};if(now){while(job)lutStep(NE)}},lutStep=n=>{while(n--&&job.j<NE)col(job.j++,job.a);if(job.j>=NE){raw.set(buf);lutAlt=job.a;job=null;dirty=true}};
  const fogA=[0,0,0],fogB=[0,0,0],fogS=[0,0,0];
  function compose(){dirty=false;const a=lutAlt*D,nt=smooth(-3,-13,a);let sum=0,w=0;for(let j=0;j<NE;j++){const el=(j/(NE-1))**2*Math.PI/2,wj=Math.cos(el)*(j/(NE-1))*(.25+Math.sin(el));for(let i=0;i<NA;i++){const n=(j*NA+i)*3,ww=wj*Math.sqrt((i+.5)/NA);sum+=ww*(raw[n]*.25+raw[n+1]*.6+raw[n+2]*.15);w+=ww}}
    // the picture is exposed like a photograph: the mean of the sky follows the hour, its colours come from the air itself
    const target=curve([[-18,.0002],[-13,.003],[-8,.022],[-5,.065],[-2,.14],[0,.20],[4,.26],[10,.27],[20,.275],[45,.285]],a),k=target/Math.max(1e-9,sum/w),ex=exposure(a),g=A.grey,gl=target*1.0,up=[0,0,0];let wu=0;
    for(let j=0;j<NE;j++){const el=(j/(NE-1))**2*Math.PI/2,s=Math.sin(el),hz=Math.exp(-s*5.5),wj=Math.cos(el)*s*(j/(NE-1)+.02);for(let i=0;i<NA;i++){const n=(j*NA+i)*3,m=(j*NA+i)*4,az=1-(i/(NA-1))**AZP,ww=wj*Math.sqrt((i+.5)/NA);
      let r=raw[n]*k,q1=raw[n+1]*k,b=raw[n+2]*k;const l=r*.25+q1*.6+b*.15,c0=.55/ex,c1=2.3/ex;if(l>c0){const f=(c0+(c1-c0)*(1-Math.exp(-(l-c0)/(c1-c0))))/l;r*=f;q1*=f;b*=f} // the glow round the sun stays printable
      const mg=Math.max(0,Math.min(r,b)-q1);q1+=mg*.80;r-=mg*.22;b-=mg*.12; // film sees dusk less purple
      const gy=gl*(.60+.55*s+.35*hz+.10*az);r+=(gy*.965-r)*g;q1+=(gy-q1)*g;b+=(gy*1.035-b)*g;
      r+=nt*(.0017+hz*(.0118+.004*az)+.006*g);q1+=nt*(.0034+hz*.0098+.005*g);b+=nt*(.0082+hz*.0086+.004*g); // night: the town below glows into the haze
      fin[n]=r=Math.max(r,0);fin[n+1]=q1=Math.max(q1,0);fin[n+2]=b=Math.max(b,0);half[m]=THREE.DataUtils.toHalfFloat(r);half[m+1]=THREE.DataUtils.toHalfFloat(q1);half[m+2]=THREE.DataUtils.toHalfFloat(b);half[m+3]=15360;up[0]+=ww*r;up[1]+=ww*q1;up[2]+=ww*b;wu+=ww}}
    sky.needsUpdate=true;tone.amb.setRGB(up[0]/wu,up[1]/wu,up[2]/wu);tone.up=up[0]/wu*.25+up[1]/wu*.6+up[2]/wu*.15;
    const pick=(i,o)=>{for(let c=0;c<3;c++)o[c]=(fin[(4*NA+i)*3+c]+fin[(6*NA+i)*3+c]+fin[(8*NA+i)*3+c])/3};pick(NA-1,fogA);pick(6,fogB);pick(25,fogS);tone.horizon.setRGB(...fogS)}
  const exposure=a=>curve([[-14,3.1],[-8,2.6],[-4,1.9],[0,1.42],[5,1.28],[12,1.2],[25,1.08],[60,1.0]],a);
  // ---- controls
  W.setTime=(h,d)=>{W.time.h=((h%24)+24)%24;if(d){W.time.date=d;date=d}jumped=true;W.emit('time',W.time.h)};
  W.setWeather=(kind,o={})=>{if(!KINDS[kind])return;W.weather.kind=kind;if(o.instant)A.first=true;W.emit('weather',kind)};
  W.setQuality=(n,o={})=>{if(!Q[n])return;W.quality=n;q=Q[n];try{if(o.save!==false)localStorage.setItem('manit.quality',n)}catch{}
    scale=1;R.setPixelRatio(Math.min(devicePixelRatio||1,q.pr));lights();for(const m of[dome.material,envM.material])m.needsUpdate=true;clouds.quality();W.mats.requality?.();post();W.resize?.();rain.quality?.();jumped=true;W.emit('quality',n)};
  function post(){W.post?.dispose?.();W.post=undefined;if(q.post){try{buildPost(W)}catch(e){console.warn('post effects off:',e.message);W.post=undefined}}}
  // ---- lamps: the pool hops to the posts nearest the player
  let spots=[],halo=null,lampT=0;const L4=new THREE.Matrix4();
  function findLamps(){spots=[];if(W.lampSpots?.length)for(const p of W.lampSpots){const base=p[1]-W.terrain.height(p[0],p[2])<3;spots.push([p[0],p[1]+(base?6.7:-.15),p[2]])}
    else S.traverse(o=>{if(o.name==='prop:lamppost'){const im=o.children[0];for(let i=0;i<im.count;i++){im.getMatrixAt(i,L4);const v=new V(0,6.75,1.42).applyMatrix4(L4);spots.push([v.x,v.y,v.z])}}});
    if(halo){S.remove(halo);halo.geometry.dispose()}if(!spots.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(spots.flat(),3));
    halo=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{k:{value:0},s:{value:600},mFog:{value:FOG}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:'uniform float s,k;varying float a;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_Position.z-=.0006*gl_Position.w*0.;float d=-m.z;gl_PointSize=clamp(3.4*s/d,2.,150.);a=k*min(1.,60./d+.25)*smoothstep(1500.,500.,d);}',
      fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float g=pow(max(0.,1.-r),2.6)*.42+.5*smoothstep(.16,.0,r);gl_FragColor=vec4(vec3(1.,.78,.46)*g*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));halo.frustumCulled=false;halo.renderOrder=1002;halo.raycast=()=>{};S.add(halo)}
  W.on('ready',findLamps);
  function lampTick(dt){const n=W.night;if(halo){halo.visible=n>.03;halo.material.uniforms.k.value=n;halo.material.uniforms.s.value=R.domElement.height/(2*Math.tan(W.camera.fov*Math.PI/360))}
    const p=W.test?.cam?W.camera.position:W.player.pos,inside=!!W.player.floor&&!W.test?.cam;lampT-=dt;const on=smooth(.25,.7,n);
    if(lampT<=0&&(on>0||inside)){lampT=.3;const free=[...pool];if(inside&&pool.length>1)free.shift().userData.want=-2;else if(pool[0]?.userData.spot===-2)pool[0].userData.want=-1;
      const near=[];if(on>0)for(let i=0;i<spots.length;i++){const s=spots[i],d=(s[0]-p.x)**2+(s[2]-p.z)**2;if(d<1e4){let j=near.length;while(j&&near[j-1][0]>d)j--;if(j<free.length){near.splice(j,0,[d,i]);if(near.length>free.length)near.pop()}}}
      const ids=new Set(near.map(e=>e[1])),idle=[];for(const l of free){if(ids.has(l.userData.spot)){ids.delete(l.userData.spot);l.userData.want=l.userData.spot}else idle.push(l)}for(const i of ids){const l=idle.pop();if(l)l.userData.want=i}for(const l of idle)l.userData.want=-1}
    for(const l of pool){const u=l.userData;if(u.want===undefined)u.want=-1;const go=u.spot===u.want;u.k=test?1:Math.max(0,Math.min(1,u.k+(go?dt*2.5:-dt*4)));if(!go&&(u.k<=0||test)){u.spot=u.want;const s=spots[u.spot];if(s)l.position.set(...s)}
      if(u.spot===-2){l.position.set(p.x,p.y+2.5,p.z);l.color.set('#fff0d6');l.intensity=u.k*(1.1+5.5*n);l.distance=16;l.decay=1.3}else{l.color.set('#ffd49a');l.distance=34;l.decay=1.55;l.intensity=u.spot>=0?u.k*on*15:0}}}
  W.clouds=clouds;
  // ---- the frame
  const AQ=W.air={sunC:new V(),amb:new V(),ld:new V(0,1,0),sd:new V(0,1,0),F:new THREE.Vector4(),G:new THREE.Vector4(),ray:0,heat:0,in:0,g:null};
  const GR=W.grade={sat:1,con:.15,tone:.5};
  const TC=[0,0,0],LM=new V(),AMB=.86; // light from the sky compared with how bright the sky itself is drawn
  function tick(dt){const w=W.weather,t=W.time;if(t.auto){t.h+=dt*t.rate/3600;if(t.h>=24){t.h-=24;t.day++}}if(t.date&&t.date!==date)date=t.date;
    heavens([date[0],date[1],date[2]+(t.day||0)],t.h,H);linger(H.sun);sunDir.set(...H.sun);const a=Math.asin(sunDir.y),ad=a*D;
    // weather eases in; wetness dries slowly
    const K=KINDS[w.kind]||KINDS.clear,snap=A.first||test;A.first=false;let moving=false;for(const k of['cloud','grey','haze','mist','rain','sun']){const d=K[k]-A[k];if(Math.abs(d)<1e-6)continue;moving=true;A[k]=snap?K[k]:A[k]+Math.sign(d)*Math.min(Math.abs(d),Math.max(Math.abs(d)*.35,Math.abs(K[k])*.02+1e-5)*dt)}
    w.wet=snap?K.wet:w.wet+Math.max(-dt/70,Math.min(dt/14,K.wet-w.wet));w.rain=A.rain;w.mist=Math.min(1,A.mist*210);w.cloud=A.cloud;w.grey=A.grey;
    if(moving){pend+=dt;if(snap||pend>.25){pend=0;dirty=true}}
    const jump=jumped||snap&&Math.abs(a-lutAlt)>.0005||Math.abs(a-lutAlt)>.06;if(jump&&Math.abs(a-lutAlt)>1e-6)lutStart(a,true);else if(!job&&Math.abs(a-lutAlt)>.0025&&a>-.33)lutStart(a);if(job)lutStep(1);if(dirty)compose();
    const n=smooth(1.5,-7,ad),dim=W.night=Math.max(n,smooth(6,0,ad)*.6*A.grey);w.wetness=w.wet;
    // sun or moon
    const T=sunlight(Math.max(sunDir.y,.004)),tm=Math.max(T[0],1e-4),dayE=curve([[-1.6,0],[0,1.0],[2,2.3],[5,2.9],[9,3.25],[14,3.6],[25,3.9],[60,4.1]],ad)*A.sun,moonE=.42*H.phase*smooth(-5,-9,ad)*smooth(.02,.16,H.moon[1])*(1-A.grey*.9),isSun=dayE>=moonE||ad>-3,E=isSun?dayE:moonE;
    if(isSun)tone.sun.setRGB(1,Math.pow(T[1]/tm,.50),Math.pow(T[2]/tm,.60));else tone.sun.setRGB(.60,.74,1);ldir.set(...(isSun?H.sun:H.moon));if(isSun){ // light comes a little steeper than the drawn sun in the low winter afternoon: shadows stay readable
      const e=a+5/D*smooth(-2,3,ad)*(1-smooth(12,40,ad)),hc=Math.cos(e)/Math.max(1e-4,Math.hypot(ldir.x,ldir.z));ldir.set(ldir.x*hc,Math.sin(e),ldir.z*hc)}if(ldir.y<.05){ldir.y=.05;ldir.normalize()}
    sun.color.copy(tone.sun);sun.intensity=E;W.sunE=E;sun.shadow.intensity=1;
    // ambient: half from the reflections map, half from the hemisphere light so that simple materials get it too
    const am=tone.amb,sE=Math.max(0,ldir.y)*E,gr=(c,al)=>al*(am.getComponent?.(c)??[am.r,am.g,am.b][c])*1+al*[tone.sun.r,tone.sun.g,tone.sun.b][c]*sE/Math.PI,fill=.55;
    U.uGround.value.set(gr(0,.27),gr(1,.225),gr(2,.145));{const l=am.r*.25+am.g*.6+am.b*.15;hemi.color.setRGB(l+(am.r-l)*.6,l+(am.g-l)*.6,(l+(am.b-l)*.6)*.98)}hemi.groundColor.setRGB(U.uGround.value.x,U.uGround.value.y,U.uGround.value.z);hemi.intensity=Math.PI*fill*AMB;
    if(n>0){hemi.color.r+=.056*n;hemi.color.g+=.072*n;hemi.color.b+=.108*n;hemi.groundColor.r+=.034*n;hemi.groundColor.g+=.038*n;hemi.groundColor.b+=.050*n}
    R.toneMappingExposure=exposure(ad)*(1+.16*A.grey)*(W.exposure||1);
    // dome
    U.uSun.value.copy(sunDir);U.uMoon.value.set(...H.moon);
    // clouds stand high: they catch the sun longer than the ground does, and redder at the end
    {const cs=trans(2.2,Math.max(sunDir.y+.018,.0),TC),m=Math.max(TC[0],1e-5),e=isSun?curve([[-6.5,0],[-4,.10],[-2,.50],[0,1.25],[4,2.5],[10,3.4],[30,4.0]],ad)*(.22+.78*A.sun)/12.57*1.5:moonE*.06,w=smooth(6,-2,ad);
     U.uCloudLit.value.set(e,e*Math.pow(TC[1]/m,.52+.12*w),e*Math.pow(TC[2]/m,.62+.10*w));if(!isSun)U.uCloudLit.value.set(e*.62,e*.76,e);
     trans(8.5,Math.max(sunDir.y+.045,.0),TC);const m2=Math.max(TC[0],1e-5),e2=(isSun?curve([[-8,0],[-5,.12],[-2,.55],[2,1.0],[10,1.35],[40,1.7]],ad):moonE*.05)*.42;U.uHighLit.value.set(e2+am.r*.25,e2*Math.pow(TC[1]/m2,.55)+am.g*.25,e2*Math.pow(TC[2]/m2,.65)+am.b*.25)}
    const gy=1-.30*A.grey-.18*A.rain;U.uCloudAmb.value.set((am.r*.86+fogS[0]*.22)*gy+.004*n,(am.g*.88+fogS[1]*.20)*gy+.0032*n,(am.b*.90+fogS[2]*.18)*gy+.0026*n);U.uHaz.value=1/(42000-30000*A.grey);
    clouds.tick(test?Math.min(dt,.05):dt,isSun?sunDir:LM.set(...H.moon),A.cloud,.8+.35*A.grey,1+t.auto*2,jumped);
    const si=ad>-2?smooth(-2,3,ad)*A.sun*3.0:0;U.uSunCol.value.set(T[0]/tm*si,Math.pow(T[1]/tm,.62)*si,Math.pow(T[2]/tm,.72)*si);U.uCloud.value.set(A.cloud,A.grey,W.elapsed*(1+t.auto*2),smooth(-4,-11,ad));
    const lat=23.216/D,c=Math.cos(H.sid),s=Math.sin(H.sid),cl2=Math.cos(lat),sl=Math.sin(lat);U.uStar.value.set(-s,c*cl2,c*sl, c,s*cl2,s*sl, 0,sl,-cl2);
    // air
    const F=FOG,M=A.grey*.35;for(let i=0;i<3;i++){F[i]=fogA[i];F[4+i]=fogB[i];F[8+i]=fogS[i];F[20+i]=(fogA[i]+fogS[i])*.5*(1.02+M*.2)+[tone.sun.r,tone.sun.g,tone.sun.b][i]*E*.05}
    F[3]=A.haze;F[7]=1/620;F[11]=A.mist;const hl=Math.max(1e-4,Math.hypot(sunDir.x,sunDir.z));F[12]=sunDir.x/hl;F[13]=sunDir.z/hl;F[14]=528;F[15]=A.rain>.5?1/60:1/15;F[16]=3300;F[17]=5100;F[18]=W.elapsed;F[19]=A.rain>.5?0:.85;
    F[23]=isSun?.30*A.sun*(1-A.grey)*smooth(2,12,ad):0;F[24]=W.elapsed*.012;F[25]=W.elapsed*.005;F[26]=.42;F[27]=.0052;S.fog.color.setRGB(fogS[0],fogS[1],fogS[2]);
    // the air as the picture effects see it (post.js): light shafts, mist, hot air
    {const h=t.h,mo=smooth(5.4,6.7,h)*(1-smooth(8.4,10.6,h)),ev=smooth(15.8,17,h)*(1-smooth(18,18.8,h)),cold=/^(11|12|1|2)$/.test(date[1])?1:.45,raw=isSun?dayE/Math.max(A.sun,.02):0,es=isSun?raw*Math.max(A.sun,.60*w.mist*(1-A.rain)):E*.6,wx=1-A.rain*.8;
      const roof=W.player?.floor&&!(test&&W.test.cam)?1:0;AQ.in+=(roof-AQ.in)*(test?1:Math.min(1,dt*2));const out=1-.92*AQ.in,C=W.camera.position,g=W.terrain.height(C.x,C.z);AQ.g=AQ.g===null||test||Math.abs(AQ.g-g)>40?g:AQ.g+(g-AQ.g)*Math.min(1,dt*.7);
      AQ.sunC.set(tone.sun.r*es,tone.sun.g*es,tone.sun.b*es);AQ.amb.set(F[20],F[21],F[22]).multiplyScalar(.96-.30*w.mist*smooth(0,6,ad));AQ.ld.copy(ldir);AQ.sd.copy(sunDir);
      AQ.F.set((1+(cold*7*mo+2.8*ev)/(1+Math.max(0,C.y-g-5)/14)+1.2*A.grey)/5600*out*wx,w.mist*(1-A.rain)/150*out,1/48,1/10);AQ.G.set(AQ.g,.85+.5*w.mist,170-75*w.mist*(1-A.rain),.9);
      AQ.ray=isSun?(.14+.26*mo*cold+.34*ev+.12*w.mist)*smooth(-1.5,3,ad)*(1-A.rain)*(1-A.grey*(1-w.mist)*.8)*(1-.8*AQ.in):0;AQ.heat=smooth(10.6,11.4,h)*(1-smooth(15.6,16.4,h))*A.sun*(1-A.grey)*(1-Math.min(1,w.wet*3))*(1-AQ.in)}
    // how the picture is finished: grading and what the eye takes for middle grey (post.js)
    {const gold=smooth(-6,1,ad)*(1-smooth(9,22,ad))*A.sun;GR.sat=1-.10*n-.08*A.grey+.05*gold;GR.con=.12+.16*gold+.08*n;GR.tone=.45+.55*gold;W.eyeKey=.245-.195*n-.022*gold-.05*A.grey}
    // reflections, only now and then
    const da=Math.abs(ad-envAlt);if(envKind===''||(jump&&da>.01)||(da>(ad<8?1.2:3)||envKind!==w.kind+Math.round(A.grey*4))&&W.elapsed-envAt>(test?0:3)){envKind=w.kind+Math.round(A.grey*4);envAlt=ad;envAt=W.elapsed;const old=envT;envT=pm.fromScene(envS,0,.1,100);S.environment=envT.texture;old?.dispose();envAmb=tone.up}
    S.environmentIntensity=(1-fill)*AMB*1.25*Math.min(2,Math.max(.4,tone.up/Math.max(envAmb,1e-5)))*(1+n*.4);jumped=false;
    // near plane further out when flying: much better depth precision
    const C=W.camera,ag=C.position.y-W.terrain.height(C.position.x,C.position.z),nr=ag>26?.9:.12;if(C.near!==nr){C.near=nr;C.updateProjectionMatrix()}
    FOG[35]=.10*(1-.45*n);FOG[32]=test?0:(W.frame%8)*.618%1;if(!test)top.tick(C.position);lampTick(dt);rain.tick(dt,A);W.smoke?.tick(dt);if(!test)governor(dt)}
  // ---- the shadow maps (two, on ultra three) follow what the camera looks at, moved in whole texels so that edges stand still
  const fw=new V(),rx=new V(),ry=new V(),fo=new V(),Y=new V(0,1,0);
  function aim(l,half,size,c,dist){const tx=2*half/size;rx.crossVectors(Y,ldir).normalize();ry.crossVectors(ldir,rx);const x=c.dot(rx),y=c.dot(ry),z=c.dot(ldir);l.target.position.set(0,0,0).addScaledVector(rx,Math.round(x/tx)*tx).addScaledVector(ry,Math.round(y/tx)*tx).addScaledVector(ldir,z);l.position.copy(l.target.position).addScaledVector(ldir,dist);l.updateMatrixWorld();l.target.updateMatrixWorld();
    const s=l.shadow,k=s.camera;if(k.right!==half||k.far!==dist*2){k.left=k.bottom=-half;k.right=k.top=half;k.near=1;k.far=dist*2;k.updateProjectionMatrix();s.normalBias=tx*1.7;s.bias=-(tx*.9+.012)/(dist*2);if(l!==wide)s.radius=q.soft?1/tx:-1.3}}
  S.onBeforeRender=(r,sc,cam)=>{if(cam!==W.camera)return;cam.getWorldDirection(fw);const p=cam.position,g=W.terrain.height(p.x,p.z),up=Math.max(1.5,p.y-g);let t=fw.y<-.02?up/-fw.y:60;t=Math.min(t,q.near*.62+up*1.2,520);fo.copy(p).addScaledVector(fw,Math.max(t,4));fo.y=Math.max(W.terrain.height(fo.x,fo.z)+1,Math.min(fo.y,p.y));
    const near=up>70?q.near*2.2:q.near;aim(sun,near,q.sh,fo,240);sun.shadow.needsUpdate=true;
    if(q.mid){const h=up>70?q.midR*2.6:q.midR;if(test||W.frame%2===0||midAt.distanceTo(p)>4){midAt.copy(p);fo.addScaledVector(fw,h*.45);aim(mid,h,q.mid,fo,380);fo.addScaledVector(fw,-h*.45);mid.shadow.needsUpdate=true}}
    if(q.far){const big=up>70?Math.min(620,220+up*1.3):210;const mv=wideAt.distanceTo(fo);if(test||mv>big*.10||wideDir.angleTo(ldir)>.004||W.elapsed-wideT>1.2){fo.addScaledVector(fw,big*.45);aim(wide,Math.round(big/20)*20,q.far,fo,520);fo.addScaledVector(fw,-big*.45);wideAt.copy(fo);wideDir.copy(ldir);wideT=W.elapsed;wide.shadow.needsUpdate=true}}};
  // ---- keep it fluid: lower the resolution a little when frames take too long
  let scale=1,ft=.016,cool=6,told=false;function governor(dt){ft+=(Math.min(dt,.1)-ft)*.04;cool-=dt;if(cool>0||document.hidden)return;const pr=Math.min(devicePixelRatio||1,q.pr);if(ft>.030&&scale>.6){scale=Math.max(.6,scale-.12);cool=3}else if(ft<.0175&&scale<1){scale=Math.min(1,scale+.06);cool=6}else return;R.setPixelRatio(pr*scale);W.resize?.();W.resScale=scale;
    if(W.quality==='ultra'&&scale<=.77&&!told){told=true;W.ui?.toast?.('Ultra is heavy for this computer, so the picture is now drawn a little softer. High in Settings will feel smoother.',{ms:9000})}}
  const rain=buildRain(W,U);try{W.smoke=buildSmoke(W)}catch(e){console.warn('no smoke:',e.message)}if(test){const d=W.draw;W.draw=()=>{rain.look();top.tick(W.camera.position);clouds.look(W.camera);lampT=0;lampTick(.5);d()}}clouds.quality();tick(0);post();W.onUpdate(tick)}
