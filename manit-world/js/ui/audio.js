// All effects are made here with Web Audio: no recordings. Songs are files in music/ and belong to js/ui/radio.js and js/life/fest.js. W.audio.play(name,{pos,vol,rate}), W.audio.loop(name,{pos,vol,r}), W.audio.ambient(name,vol).
// Effects: step jump land bell templebell schoolbell bat ball net bounce whistle cheer clap cup eat page pencil splash guitar tabla dog bird koel myna sparrow peacock crowd
// shutter click door coin pour sweep whoosh kick racket horn thunder. Unknown names are silent.
import {clamp,lerp,smooth} from '../core/util.js';
export default async function build(W){
  const A=W.audio,test=!!W.test,AC=globalThis.AudioContext||globalThis.webkitAudioContext;let C=null,out,fx,nat,duck,noise={},comp;const vol={vol:.8,volNature:.8,volFx:.9};let muted=false;
  A.node=()=>C&&C.state==='running'&&!muted?{C,out:fx,noise:noise.brown}:null;const loops=new Set(),queued=(A._queue||[]).splice(0);
  const R=Math.random,rr=(a,b)=>a+R()*(b-a);
  function start(){if(C||!AC||test)return;try{C=new AC({latencyHint:'interactive'})}catch{return}
    out=C.createGain();comp=C.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.2;out.connect(comp).connect(C.destination);
    fx=C.createGain();fx.connect(out);duck=C.createBiquadFilter();duck.type='lowpass';duck.frequency.value=18000;nat=C.createGain();nat.connect(duck).connect(out);
    for(const k of['white','pink','brown']){const n=C.sampleRate*4,b=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);let l=0,p=[0,0,0,0,0,0];for(let i=0;i<n;i++){const w=R()*2-1;if(k==='white')d[i]=w;else if(k==='brown'){l=(l+.02*w)/1.02;d[i]=l*3.5}else{p[0]=.99886*p[0]+w*.0555179;p[1]=.99332*p[1]+w*.0750759;p[2]=.969*p[2]+w*.153852;p[3]=.8665*p[3]+w*.3104856;p[4]=.55*p[4]+w*.5329522;p[5]=-.7616*p[5]-w*.016898;d[i]=(p[0]+p[1]+p[2]+p[3]+p[4]+p[5]+w*.5362)*.11}}
      const m=C.sampleRate*.05;for(let i=0;i<m;i++){const t=i/m;d[i]=d[i]*t+d[n-m+i]*(1-t)}noise[k]=b}
    volumes();for(const l of loops)l.wake();beds()}
  function volumes(){if(!C)return;const t=C.currentTime;out.gain.setTargetAtTime(muted?0:vol.vol*1.1,t,.05);fx.gain.setTargetAtTime(vol.volFx,t,.05);nat.gain.setTargetAtTime(vol.volNature,t,.05)}

  // ---- building blocks ---------------------------------------------------
  const env=(d,t,a,v,len,hold)=>{const g=C.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);if(hold)g.gain.setValueAtTime(v,t+a+hold);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(a+(hold||0)+.01,len));g.connect(d);return g};
  /** A tone. to: end frequency, a: attack, vib: [rate,depth] */
  const tone=(d,t,f,len,v,o={})=>{const s=C.createOscillator();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.path)for(const[p,q]of o.path)s.frequency.linearRampToValueAtTime(q,t+p*len);else if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+(o.in||len));if(o.vib){const l=C.createOscillator(),g=C.createGain();l.frequency.value=o.vib[0];g.gain.value=o.vib[1];l.connect(g).connect(s.frequency);l.start(t);l.stop(t+len+.05)}s.connect(env(o.dest||d,t,o.a??.004,v,len,o.hold));s.start(t);s.stop(t+len+.05);return s};
  /** Filtered noise. */
  const hiss=(d,t,type,f,q,len,v,o={})=>{const s=C.createBufferSource(),b=C.createBiquadFilter();s.buffer=noise[o.n||'white'];s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+len);s.connect(b).connect(env(d,t,o.a??.002,v,len));s.start(t,R()*3);s.stop(t+len+.05)};
  // plucked string (Karplus-Strong), one buffer per note
  const strings=new Map(),string=f=>{let b=strings.get(f);if(b)return b;const sr=C.sampleRate,n=sr*2.2|0,p=Math.round(sr/f);b=C.createBuffer(1,n,sr);const d=b.getChannelData(0),r=new Float32Array(p);let l=0;for(let i=0;i<p;i++){l=l*.45+(R()*2-1)*.55;r[i]=l}let j=0,pv=0;for(let i=0;i<n;i++){const x=r[j];d[i]=x;const y=.996*(.5*x+.5*pv);pv=x;r[j]=y;j=(j+1)%p}strings.set(f,b);return b};
  const pluck=(d,t,f,v,len=3.4)=>{const s=C.createBufferSource(),b=C.createBiquadFilter();s.buffer=string(f);b.type='lowpass';b.frequency.value=2600;s.connect(b).connect(env(d,t,.002,v,len));s.start(t);s.stop(t+len+.05)};
  const CH=[[110,165,220,277.2,329.6],[146.8,220,293.7,370],[98,123.5,146.8,196,246.9,392],[82.4,123.5,164.8,207.7,246.9,329.6]];let chord=0,beat=0;
  const na=(d,t,v)=>{tone(d,t,392,.24,.5*v,{a:.001});tone(d,t,784,.14,.22*v,{a:.001});tone(d,t,1180,.07,.12*v,{a:.001});hiss(d,t,'bandpass',2600,1.2,.03,.4*v)},ge=(d,t,v)=>{tone(d,t,82,.42,.9*v,{path:[[.12,112],[.45,94],[1,88]],a:.002});hiss(d,t,'lowpass',420,.7,.05,.5*v)},tin=(d,t,v)=>{tone(d,t,440,.5,.4*v,{a:.001});tone(d,t,880,.3,.12*v,{a:.001})},ka=(d,t,v)=>hiss(d,t,'bandpass',900,1,.05,.6*v);
  const vowel=(d,t,f0,len,v,f=[700,1150])=>{const s=C.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(f0,t);s.frequency.linearRampToValueAtTime(f0*1.12,t+len*.4);s.frequency.linearRampToValueAtTime(f0*.9,t+len);const g=env(d,t,len*.2,v,len);for(const q of f){const b=C.createBiquadFilter();b.type='bandpass';b.frequency.value=q*rr(.93,1.07);b.Q.value=6;s.connect(b).connect(g)}s.start(t);s.stop(t+len+.05)};
  const chirp=(d,t,f,to,len,v)=>{tone(d,t,f,len,v,{to,a:len*.2});tone(d,t,f*2,len,v*.18,{to:to*2,a:len*.2})};
  const koel=(d,t,v,n=4)=>{for(let i=0;i<n;i++){const b=760+i*70,s=t+i*rr(1.02,1.12);tone(d,s,b,.2,v*.5,{path:[[1,b*1.06]],a:.04});tone(d,s+.22,b*1.12,.46,v*(.7+i*.09),{path:[[.35,b*1.62],[.75,b*1.55],[1,b*1.38]],a:.05});tone(d,s+.22,b*2.24,.42,v*.09,{path:[[.35,b*3.24],[1,b*2.76]],a:.05})}return n*1.1};
  const myna=(d,t,v)=>{let s=t;const n=5+R()*6|0;for(let i=0;i<n;i++){const k=R();if(k<.35){chirp(d,s,rr(1500,2300),rr(2300,3100),.09,v);s+=.13}else if(k<.65){tone(d,s,rr(900,1300),.14,v*.6,{type:'triangle',vib:[62,420],a:.01});s+=.19}else{chirp(d,s,rr(3100,3700),rr(1900,2500),.07,v*.8);chirp(d,s+.09,rr(3100,3700),rr(1900,2500),.07,v*.8);s+=.24}}return s-t};
  const sparrow=(d,t,v)=>{let s=t;const n=3+R()*7|0,f=rr(3500,4300);for(let i=0;i<n;i++){tone(d,s,f*rr(.94,1.06),.075,v,{path:[[.3,f*1.22],[1,f*.82]],a:.008});s+=rr(.13,.3)}return s-t};
  const bark=(d,t,v,f=1)=>{const s=C.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(170*f,t);s.frequency.linearRampToValueAtTime(330*f,t+.05);s.frequency.exponentialRampToValueAtTime(140*f,t+.19);const g=env(d,t,.012,v,.2);for(const[q,b]of[[620,4],[1350,5],[2500,6]]){const x=C.createBiquadFilter();x.type='bandpass';x.frequency.value=q*f;x.Q.value=b;s.connect(x).connect(g)}s.start(t);s.stop(t+.25);hiss(d,t,'bandpass',1300*f,1,.13,v*.5)};
  const STEP={grass:[['lowpass',1500,.12,.3,'pink'],['highpass',3800,.08,.07]],soil:[['lowpass',900,.1,.42,'pink'],['bandpass',2400,.06,.08]],road:[['lowpass',700,.07,.5,'pink'],['bandpass',1900,.035,.16]],paver:[['lowpass',850,.06,.45,'pink'],['bandpass',2300,.03,.2]],court:[['lowpass',600,.06,.45,'pink'],['bandpass',3100,.04,.1]],floor:[['lowpass',520,.07,.45,'pink'],['bandpass',1500,.028,.3]],wood:[['lowpass',330,.1,.7,'pink'],['bandpass',900,.04,.2]],water:[['bandpass',900,.2,.35],['highpass',2600,.16,.12]],gravel:[['bandpass',2100,.11,.32],['highpass',4200,.09,.16]]};
  // ---- the effects ---------------------------------------------------------
  const FX={
    step(d,t,v,o){const s=STEP[o.surface]||STEP.road,k=rr(.85,1.15);for(const[ty,f,l,g,n]of s)hiss(d,t+R()*.008,ty,f*k,.8,l*rr(.9,1.2),g*v,{n});tone(d,t,o.surface==='wood'?120:82*k,.05,.16*v,{to:50})},
    jump(d,t,v){hiss(d,t,'bandpass',500,.8,.18,.42*v,{to:1300,a:.03})},land(d,t,v,o){FX.step(d,t,v*1.5,{surface:surf()});tone(d,t,95,.13,.45*v,{to:45})},
    bell(d,t,v){for(let i=0;i<(R()<.5?2:3);i++){const s=t+i*.085;for(const[f,g,l]of[[2350,.3,.5],[3720,.18,.36],[5230,.1,.25],[6900,.05,.16]])tone(d,s,f*rr(.998,1.002),l,g*v,{a:.001})}},
    templebell(d,t,v){for(const[f,g,l]of[[523,.34,3.2],[1046,.2,2.4],[1391,.18,1.8],[2092,.12,1.3],[2860,.08,.8],[262,.12,2.6]])tone(d,t,f,l,g*v,{a:.002});hiss(d,t,'bandpass',3200,1,.03,.4*v)},
    schoolbell(d,t,v){for(let i=0;i<22;i++)for(const[f,g]of[[1850,.16],[2790,.12],[4100,.06]])tone(d,t+i*.062,f,.16,g*v,{a:.001})},
    bat(d,t,v){hiss(d,t,'bandpass',1500,1.4,.05,1*v);tone(d,t,480,.07,.7*v,{to:300,a:.001});tone(d,t,1150,.035,.35*v,{a:.001});tone(d,t,190,.09,.4*v,{to:120})},
    racket(d,t,v){hiss(d,t,'bandpass',1100,2.500,.06,.7*v);tone(d,t,620,.06,.5*v,{to:460,a:.001});tone(d,t,1500,.03,.2*v)},
    ball(d,t,v){tone(d,t,210,.09,.7*v,{to:95,a:.001});hiss(d,t,'lowpass',1200,.7,.04,.5*v)},kick(d,t,v){tone(d,t,150,.14,.9*v,{to:62,a:.001});hiss(d,t,'lowpass',1700,.7,.05,.6*v)},
    bounce(d,t,v){tone(d,t,175,.13,.8*v,{to:86,a:.001});tone(d,t,430,.05,.18*v,{a:.001});hiss(d,t,'lowpass',900,.7,.03,.4*v)},
    net(d,t,v){hiss(d,t,'bandpass',2600,.7,.24,.42*v,{to:900,a:.02});hiss(d,t+.05,'highpass',5000,.7,.12,.12*v)},whoosh(d,t,v){hiss(d,t,'bandpass',420,1,.3,.55*v,{to:1500,a:.1})},
    whistle(d,t,v,o){const l=o.len||.55;for(const[f,g]of[[2790,.24],[2935,.2],[5650,.03]])tone(d,t,f,l,g*v,{vib:[38,150],a:.02,hold:l*.72});hiss(d,t,'bandpass',3000,3,l,.12*v,{a:.02})},
    cheer(d,t,v){for(let i=0;i<13;i++)vowel(d,t+R()*.4,rr(150,420),rr(.7,1.5),.24*v,R()<.5?[720,1200]:[520,1800]);hiss(d,t,'bandpass',1100,.6,1.7,.35*v,{a:.35,n:'pink'});FX.clap(d,t+.2,v*.8)},
    clap(d,t,v){for(let i=0;i<34;i++)hiss(d,t+R()*1.7,'bandpass',rr(900,2100),1.6,.03,rr(.3,.95)*v)},
    crowd(d,t,v){for(let i=0;i<9;i++)vowel(d,t+R()*1.6,rr(105,250),rr(.16,.4),.34*v,[rr(380,760),rr(950,1900)])},
    cup(d,t,v){for(const[f,g,l]of[[2650,.3,.16],[4180,.2,.12],[6120,.1,.08],[1380,.14,.1]])tone(d,t,f*rr(.97,1.03),l,g*v,{a:.001});if(R()<.5)tone(d,t+.07,3050,.09,.12*v,{a:.001})},
    pour(d,t,v){for(let i=0;i<26;i++)tone(d,t+i*.045+R()*.02,rr(420,900)+i*26,.05,.13*v,{to:rr(900,1500)+i*26});hiss(d,t,'bandpass',1900,.8,1.25,.16*v,{a:.1,to:3200})},
    eat(d,t,v){for(let i=0;i<4;i++){const s=t+i*rr(.17,.24);for(let j=0;j<4;j++)hiss(d,s+R()*.05,'bandpass',rr(900,3000),1.2,.028,.36*v)}},
    page(d,t,v){hiss(d,t,'bandpass',1500,.6,.2,.26*v,{to:4600,a:.05});hiss(d,t+.17,'highpass',2600,.7,.09,.2*v,{a:.01});hiss(d,t+.26,'lowpass',500,.7,.05,.22*v)},
    pencil(d,t,v){let s=t;for(let i=0;i<7;i++){const l=rr(.05,.13);hiss(d,s,'bandpass',rr(3200,5200),1.500,l,.13*v,{a:l*.3});s+=l+rr(.01,.05)}},
    sweep(d,t,v){hiss(d,t,'bandpass',1700,.6,.42,.28*v,{to:3300,a:.14});hiss(d,t+.6,'bandpass',2900,.6,.38,.22*v,{to:1600,a:.12})},
    splash(d,t,v){hiss(d,t,'bandpass',620,.6,.55,.8*v,{to:2300,a:.01});hiss(d,t+.05,'highpass',3000,.7,.45,.2*v,{a:.05});for(let i=0;i<9;i++)tone(d,t+.12+R()*.6,rr(500,1300),.05,.14*v,{to:rr(1100,2200)})},
    guitar(d,t,v){const c=CH[chord++%CH.length],up=chord%2;(up?c:[...c].reverse()).forEach((f,i)=>pluck(d,t+i*.024,f,.34*v))},
    tabla(d,t,v){const th=[[na,ge],[tin],[tin],[na,ge],[na,ge],[tin],[tin],[na,ge],[na],[tin],[tin],[na],[na,ge],[tin,ka],[tin],[na,ge]],n=th[beat++%16];n.forEach(f=>f(d,t,v*(beat%4===1?.62:.46)))},
    dog(d,t,v){const f=rr(.85,1.2);bark(d,t,v,f);if(R()<.75)bark(d,t+rr(.26,.36),v*.9,f*1.03);if(R()<.3)bark(d,t+.72,v*.8,f)},
    koel(d,t,v){koel(d,t,.3*v,3+(R()*4|0))},myna(d,t,v){myna(d,t,.24*v)},sparrow(d,t,v){sparrow(d,t,.2*v)},bird(d,t,v){(R()<.5?sparrow:myna)(d,t,.2*v)},
    peacock(d,t,v){for(let i=0;i<2;i++)for(const k of[1,2,3])tone(d,t+i*.95,560*k,.72,[.3,.2,.09][k-1]*v,{path:[[.3,930*k],[.6,900*k],[1,610*k]],a:.08,type:k===1?'triangle':'sine'})},
    shutter(d,t,v){hiss(d,t,'highpass',2200,.8,.022,.6*v);hiss(d,t+.065,'bandpass',1700,1,.03,.5*v);tone(d,t,210,.03,.2*v)},click(d,t,v){hiss(d,t,'bandpass',2400,2,.018,.4*v)},
    door(d,t,v){tone(d,t,118,.18,.6*v,{to:68});hiss(d,t,'lowpass',900,.8,.08,.6*v);hiss(d,t+.05,'bandpass',2300,2,.03,.2*v)},coin(d,t,v){for(const[s,f]of[[0,3900],[.05,5150],[.16,4300]])tone(d,t+s,f,.13,.18*v,{a:.001})},
    horn(d,t,v){for(const f of[392,494])tone(d,t,f,.32,.16*v,{type:'sawtooth',a:.02,hold:.2});if(R()<.5)for(const f of[392,494])tone(d,t+.42,f,.2,.16*v,{type:'sawtooth',a:.02})},
    thunder(d,t,v){hiss(d,t,'lowpass',420,.5,.5,.9*v,{n:'brown',a:.02});for(let i=0;i<5;i++)hiss(d,t+i*rr(.25,.6),'lowpass',rr(70,200),.6,rr(1.3,3.2),rr(.6,1.3)*v,{n:'brown',a:rr(.1,.5)})},
  };
  const ALIAS={templeBell:'templebell',temple:'templebell',brass:'templebell',school:'schoolbell',hit:'bat',shot:'racket',applause:'clap',chai:'pour',tea:'pour',drink:'cup',write:'pencil',draw:'pencil',book:'page',food:'eat',water:'splash',strum:'guitar',drum:'tabla',bark:'dog',kickball:'kick',throw:'whoosh',swing:'whoosh',swish:'net',tap:'click',money:'coin',birds:'bird',talk:'crowd',chatter:'crowd',broom:'sweep',camera:'shutter'};
  const pick=n=>typeof n==='string'&&(Object.hasOwn(FX,n)?FX[n]:Object.hasOwn(ALIAS,n)?FX[ALIAS[n]]:null);

  // ---- where a sound sits ---------------------------------------------------
  const ear=()=>W.camera.position;
  /** Gain and pan of a point heard from the camera. r: distance at which it is half as loud. */
  function place(p,r=9){const c=ear(),dx=p[0]-c.x,dy=(p.length>2?p[1]:c.y)-c.y,dz=(p.length>2?p[2]:p[1])-c.z,l=Math.hypot(dx,dy,dz),yaw=W.player.cam.yaw+Math.PI,x=dx*-Math.cos(yaw)+dz*Math.sin(yaw);let g=1/(1+(l/r)**2);if(l>r*14)g=0;return[g*(W.player.indoors&&l>14?.55:1),clamp(x/(l+2),-.85,.85),l]}
  const chain=(g,pan,dest)=>{const a=C.createGain();a.gain.value=g;if(C.createStereoPanner){const s=C.createStereoPanner();s.pan.value=pan;a.connect(s).connect(dest)}else a.connect(dest);return a};
  let live=0;
  A.play=(name,o)=>{o=o??{};if(!C||muted||C.state!=='running'||!pick(name))return;if(typeof o==='number')o={vol:o};let g=o.vol??1,pan=o.pan||0,wait=0;if(o.pos){const p=place(Array.isArray(o.pos)?o.pos:[o.pos.x,o.pos.y,o.pos.z],o.r||9);g*=p[0];pan=p[1];wait=Math.min(.6,p[2]/343);if(g<.004)return}if(live>46)return;live++;setTimeout(()=>live--,400);
    try{const d=chain(g,pan,o.nature?nat:fx);pick(name)(d,C.currentTime+.005+wait,1,o)}catch(e){console.warn('sound',name,e.message)}};

  // ---- loops ------------------------------------------------------------------
  const RHYTHM={guitar:.62,tabla:.21,crowd:1.1,bird:5,dog:7,eat:1.6,page:6,pencil:1.1,sweep:1.3,bounce:.75,clap:1.6,cup:2.4,templebell:3.4,cheer:2.4,koel:9,myna:6,sparrow:4,whistle:6,splash:3.500,pour:4,bell:4};
  const BED={rain:['pink','highpass',900,.5],wind:['pink','lowpass',500,.5],water:['pink','bandpass',700,.3],fan:['brown','lowpass',300,.6],fire:['brown','bandpass',500,.4],motor:['brown','lowpass',160,1],shuttle:['brown','lowpass',170,1],generator:['brown','lowpass',130,1],sizzle:['white','highpass',4200,.12],tyre:['pink','bandpass',1200,.18]};
  A.loop=(name,o)=>{o=o||{};const L={name,o:{...o},pos:o.pos?[...(Array.isArray(o.pos)?o.pos:[o.pos.x,o.pos.y,o.pos.z])]:null,v:o.vol??1,node:null,next:0,dead:false,
      wake(){if(!C||L.node||L.dead)return;L.node=C.createGain();L.node.gain.value=0;L.pan=C.createStereoPanner?C.createStereoPanner():null;L.pan?L.node.connect(L.pan).connect(o.nature?nat:fx):L.node.connect(fx);const b=BED[name];if(b){const s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=noise[b[0]];s.loop=true;f.type=b[1];f.frequency.value=b[2];g.gain.value=b[3];s.connect(f).connect(g).connect(L.node);s.start(0,R()*3);L.src=s}},
      set(){if(!C)return;L.wake();let g=L.v,p=0;if(L.pos){const q=place(L.pos,L.o.r||9);g*=q[0];p=q[1]}L.g=g;const t=C.currentTime;L.node.gain.setTargetAtTime(g,t,.12);L.pan?.pan.setTargetAtTime(p,t,.12);
        if(!BED[name]&&pick(name)&&g>.006&&!muted&&C.state==='running'){const e=o.every||RHYTHM[name]||2;if(L.next<t)L.next=t+.05;while(L.next<t+.35){try{pick(name)(L.node,L.next,1,L.o)}catch{}L.next+=/guitar|tabla/.test(name)?e:e*rr(.6,1.5)}}},
      stop(){L.dead=true;loops.delete(L);if(L.node){const n=L.node;n.gain.setTargetAtTime(0,C.currentTime,.08);setTimeout(()=>{try{L.src?.stop();n.disconnect()}catch{}},600)}},
      vol(v){L.v=v},move(x,y,z){L.pos=Array.isArray(x)?[...x]:[x,y,z]}};loops.add(L);return{stop:L.stop,vol:L.vol,move:L.move,get dead(){return L.dead}}};
  for(const[n,o,h]of queued){if(h.dead)continue;h.real=A.loop(n,o);if(h.v!==undefined)h.real.vol(h.v);if(h.p)h.real.move(...h.p)}
  const named=new Map();A.ambient=(name,v=1)=>{let l=named.get(name);if(!v){l?.stop();named.delete(name);return}if(!l)named.set(name,l=A.loop(name,{vol:v,nature:true}));l.vol(v)};

  // ---- the background: wind, crickets, traffic, rain, lake, fans -------------------
  const bed={};function beds(){const mk=(k,n,type,f,q=.7)=>{const s=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain();s.buffer=noise[n];s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(nat);s.start(0,R()*3);bed[k]={g:g.gain,f:b.frequency}};
    mk('wind','pink','lowpass',420);mk('leaf','white','bandpass',3300,.4);mk('road','brown','lowpass',190);mk('rain','white','highpass',1500,.4);mk('drops','pink','bandpass',650,.5);mk('lake','pink','bandpass',480,.6);
    // crickets: two high voices chopped into pulses
    const cr=C.createGain();cr.gain.value=0;cr.connect(nat);bed.cricket={g:cr.gain};for(const[f,p,r,pan]of[[4350,31,1.150,-.5],[4720,37,.83,.45],[3900,24,.61,.1]]){const o=C.createOscillator(),a=C.createGain(),l=C.createOscillator(),lg=C.createGain(),b=C.createGain(),m=C.createOscillator(),mg=C.createGain();o.frequency.value=f;a.gain.value=.5;l.type='sine';l.frequency.value=p;lg.gain.value=.5;l.connect(lg).connect(a.gain);b.gain.value=.35;m.type='square';m.frequency.value=r;mg.gain.value=.35;m.connect(mg).connect(b.gain);const e=chain(.12,pan,cr);o.connect(a).connect(b).connect(e);o.start();l.start();m.start()}
    // ceiling fan and tube light
    const h=C.createGain();h.gain.value=0;h.connect(fx);bed.hum={g:h.gain};for(const[f,v]of[[100,.16],[200,.07],[50,.1]]){const o=C.createOscillator(),g=C.createGain();o.frequency.value=f;g.gain.value=v;o.connect(g).connect(h);o.start()}const s=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain(),l=C.createOscillator(),lg=C.createGain();s.buffer=noise.pink;s.loop=true;b.type='bandpass';b.frequency.value=380;g.gain.value=.4;l.frequency.value=4.600;lg.gain.value=.13;l.connect(lg).connect(g.gain);s.connect(b).connect(g).connect(h);s.start();l.start()}
  const surf=()=>{const p=W.player.pos,s=W.land?.surface?.(p.x,p.z);if(W.player.floor)return s==='court'?'court':'floor';return s||'road'};
  const lakes=(W.data.campus?.lakes||[]).map(l=>l.p),lakeD=()=>{let d=1e9;const p=W.player.pos;for(const l of lakes)for(const q of l)d=Math.min(d,Math.hypot(q[0]-p.x,q[1]-p.z));return d};
  // busy roads outside the wall: the main gate side and the south-west
  const roadD=()=>{const p=W.player.pos;return Math.min(Math.hypot(p.x+170,p.z+570),Math.abs((p.x+800)*.55-(p.z-760)*.83)+60)};
  let birdAt=2,dogAt=18,hornAt=9,peaAt=70,thAt=6,stride=0,side=0,last=null,ld=1e9,lt=0,rd=400,roofed=false;
  W.onUpdate(dt=>{if(!C||C.state!=='running')return;const now=C.currentTime,h=W.time.h,P=W.player,p=P.pos,w=W.weather,inn=P.floor?(roofed?1:P.cam.want-P.cam.dist>.9?.5:0):0;
    const day=smooth(5.2,6.6,h)*(1-smooth(18.2,19.3,h)),dawn=Math.max(0,1-Math.abs(h-6.6)/1.7),dusk=Math.max(0,1-Math.abs(h-18)/1.200),dark=1-day,rain=clamp(w.rain||0,0,1);
    if((lt-=dt)<0){lt=1.200;roofed=false;if(P.floor)for(let k=2.3;k<5.4&&!roofed;k+=.16)roofed=!!W.physics.solidAt(p.x,p.y+k,p.z);ld=lakeD();rd=roadD()}
    const wood=W.land?.density?.(p.x,p.z)??.5,gust=.6+.4*Math.sin(now*.23)*Math.sin(now*.071+1),set=(k,v,t=.5)=>bed[k]?.g.setTargetAtTime(v*.9,now,t);
    duck.frequency.setTargetAtTime(inn>.6?1500:inn>.2?6500:18000,now,.25);const o=inn>.6?.4:1;
    set('wind',(.10+.11*gust+(w.kind==='rain'?.12:0))*o);set('leaf',(.006+.02*gust)*(.4+wood)*o);set('road',(.05+.32/(1+(rd/170)**2))*(dark?.75:1)*o);set('rain',rain*.12);set('drops',rain*.24);set('lake',.3/(1+(ld/22)**2)*(.75+.25*Math.sin(now*1.7)*Math.sin(now*.63)));set('cricket',dark*(1-rain*.8)*.55*o);set('hum',inn>.6?.32:0,.3);
    const near=(r0,r1)=>{const a=R()*6.283,r=rr(r0,r1);return[p.x+Math.cos(a)*r,p.y+rr(4,10),p.z+Math.sin(a)*r]};
    if(day>.25&&rain<.5&&(birdAt-=dt)<0){birdAt=rr(2.2,7)/(1+dawn*1.4+dusk);const k=R();A.play(k<.17+dawn*.18?'koel':k<.55?'myna':'sparrow',{pos:near(14,48),r:22,vol:.75,nature:true})}
    if((dogAt-=dt)<0){dogAt=rr(24,70)*(dark?.7:1.5);if(dark>.5)A.play('dog',{pos:near(70,130),r:26,vol:.8,nature:true})}
    if((hornAt-=dt)<0){hornAt=rr(10,32);if(rd<420)A.play('horn',{pos:[-170+rr(-60,60),p.y,-585],r:60,vol:.35,nature:true})}
    if((peaAt-=dt)<0){peaAt=rr(70,190);if(dawn+dusk>.3||w.kind==='cloudy')A.play('peacock',{pos:near(70,140),r:36,vol:.5,nature:true})}
    if(rain>.4&&(thAt-=dt)<0){thAt=rr(16,48);A.play('thunder',{vol:rr(.3,.9)*(inn>.6?.5:1),pan:rr(-.5,.5),nature:true})}
    for(const l of loops)l.set()},{every:.1});
  // footsteps follow the distance walked
  W.onUpdate(()=>{const P=W.player,p=P.pos;if(!last)last=p.clone();const d=Math.hypot(p.x-last.x,p.z-last.z);last.copy(p);if(d>2||!P.onGround||(P.mode&&!P.mode.keepWalk)||P.speed<.4){stride=Math.min(stride,.4);return}stride+=d;const L=P.speed>4.2?1.28:.74;if(stride>L){stride-=L;side=!side;A.play('step',{surface:surf(),vol:P.speed>4.2?.5:.32,pan:side?.08:-.08})}});
  W.on('visit',()=>A.play('pencil',{vol:.7}));W.on('lightning',o=>{thAt=rr(18,50);setTimeout(()=>A.play('thunder',{vol:clamp(1-(o?.d||800)/4000,.25,1),nature:true}),Math.min(9000,(o?.d||800)/.343))});
  W.on('mode',m=>{if(m?.name==='menu')return});
  // ---- switches ------------------------------------------------------------------
  A.unlock=()=>{start();if(C&&C.state==='suspended')C.resume().catch(()=>{})};
  A.setMuted=v=>{muted=A.muted=!!v;volumes()};A.setVolumes=s=>{vol.vol=s.vol;vol.volNature=s.volNature;vol.volFx=s.volFx;volumes()};A.names=Object.keys(FX);
  /** Other modules may add a sound: add('name',({tone,hiss,pluck,rr})=>(destination,time,volume,options)=>{...}). */
  A.add=(n,f)=>{FX[n]=f({tone,hiss,pluck,rr});A.names=Object.keys(FX)};
  /** Renders one effect without speakers, used by the tests. */
  A._render=async(name,sec=2,o={})=>{const keep=C,O=new OfflineAudioContext(1,44100*sec,44100);const n0=noise;C=O;noise={};for(const k of['white','pink','brown']){const b=O.createBuffer(1,44100*4,44100),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=R()*2-1;if(k==='brown'){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=k==='pink'?(l=l*.9+w*.1)*2.2:w}noise[k]=b}strings.clear();try{pick(name)(O.destination,.01,1,o);return(await O.startRendering()).getChannelData(0)}finally{C=keep;noise=n0;strings.clear()}};
  for(const n of['pointerdown','keydown','touchend'])addEventListener(n,()=>{if(!C||C.state==='suspended')A.unlock()},{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{if(!C)return;document.hidden?C.suspend():C.resume()});
}
