(function(){
'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const PF=window.PF, root=document.documentElement;
const store={get(k,d){try{const v=localStorage.getItem('ss.'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem('ss.'+k,JSON.stringify(v));}catch(e){}}};

/* =================== SOUND =================== */
const Snd=(()=>{
  let ctx=null, master=null, amb=null, on=false;
  const PENTA=[523.25,587.33,659.25,783.99,880,1046.5];
  function init(){ if(ctx) return; const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; ctx=new AC();
    master=ctx.createGain(); master.gain.value=0; const comp=ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination); }
  function noiseBuf(sec=2){ const b=ctx.createBuffer(1,ctx.sampleRate*sec,ctx.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return b; }
  function ambient(){
    const g=ctx.createGain(); g.gain.value=0; const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=780; lp.Q.value=.6; lp.connect(g); g.connect(master);
    const oscs=[110,164.81,246.94,329.63].map((f,i)=>{const o=ctx.createOscillator(); o.type=i%2?'triangle':'sine'; o.frequency.value=f; o.detune.value=(i-1.5)*4; const og=ctx.createGain(); og.gain.value=[.5,.32,.18,.08][i]; o.connect(og); og.connect(lp); o.start(); return o;});
    const lfo=ctx.createOscillator(), lg=ctx.createGain(); lfo.frequency.value=.06; lg.gain.value=260; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    const n=ctx.createBufferSource(); n.buffer=noiseBuf(3); n.loop=true; const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1400; bp.Q.value=.5; const ng=ctx.createGain(); ng.gain.value=.05; n.connect(bp); bp.connect(ng); ng.connect(g); n.start();
    g.gain.linearRampToValueAtTime(.05,ctx.currentTime+3); return {g,oscs,lfo,n};
  }
  function env(node,peak,a,d){ const g=ctx.createGain(); g.gain.setValueAtTime(0,ctx.currentTime); g.gain.linearRampToValueAtTime(peak,ctx.currentTime+a); g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+a+d); node.connect(g); g.connect(master); return g; }
  const fx={
    tick(){ const o=ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(2400,ctx.currentTime); o.frequency.exponentialRampToValueAtTime(1300,ctx.currentTime+.03); env(o,.05,.002,.05); o.start(); o.stop(ctx.currentTime+.08); },
    note(){ const f=PENTA[Math.floor(Math.random()*PENTA.length)]; [1,2.01].forEach((m,i)=>{const o=ctx.createOscillator(); o.type='sine'; o.frequency.value=f*m; env(o,i?.012:.035,.004,1.2); o.start(); o.stop(ctx.currentTime+1.3);}); },
    chime(i=0){ const f=PENTA[i%PENTA.length]/2; [1,1.5,2.0].forEach((m,k)=>{const o=ctx.createOscillator(); o.type=k?'sine':'triangle'; o.frequency.value=f*m; env(o,[.05,.018,.012][k],.01,2.2); o.start(); o.stop(ctx.currentTime+2.4);}); },
    open(){ const n=ctx.createBufferSource(); n.buffer=noiseBuf(1); const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.Q.value=1.2; bp.frequency.setValueAtTime(380,ctx.currentTime); bp.frequency.exponentialRampToValueAtTime(2600,ctx.currentTime+.35); n.connect(bp); env(bp,.07,.04,.36); n.start(); n.stop(ctx.currentTime+.5); },
    whoosh(){ const n=ctx.createBufferSource(); n.buffer=noiseBuf(1.2); const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.setValueAtTime(300,ctx.currentTime); lp.frequency.exponentialRampToValueAtTime(3200,ctx.currentTime+.4); lp.frequency.exponentialRampToValueAtTime(200,ctx.currentTime+.9); n.connect(lp); env(lp,.09,.25,.6); n.start(); n.stop(ctx.currentTime+1.1); },
    step(){ const o=ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(140,ctx.currentTime); o.frequency.exponentialRampToValueAtTime(60,ctx.currentTime+.18); env(o,.08,.005,.22); o.start(); o.stop(ctx.currentTime+.3); },
    bubbles(dur=3){ const t0=ctx.currentTime; for(let i=0;i<Math.floor(dur*14);i++){ const t=t0+Math.pow(i/(dur*14),.6)*dur; const o=ctx.createOscillator(); o.type='sine'; const f=500+Math.random()*900; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*1.8,t+.04); const g=ctx.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.02*(i/(dur*14)),t+.005); g.gain.exponentialRampToValueAtTime(.0001,t+.06); o.connect(g); g.connect(master); o.start(t); o.stop(t+.08);} },
    done(){ [659.25,880,1318.5].forEach((f,i)=>{const o=ctx.createOscillator(); o.type='sine'; o.frequency.value=f; const g=ctx.createGain(); const t=ctx.currentTime+i*.09; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.035,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+.9); o.connect(g); g.connect(master); o.start(t); o.stop(t+1);}); }
  };
  return {
    get on(){return on;},
    enable(){ init(); if(!ctx) return false; ctx.resume&&ctx.resume(); if(!amb) amb=ambient(); master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(.9,ctx.currentTime+.6); on=true; return true; },
    disable(){ if(!ctx) return; master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0,ctx.currentTime+.4); on=false; },
    play(name,arg){ if(!on||!ctx) return; try{fx[name]&&fx[name](arg);}catch(e){} }
  };
})();
const sound=(n,a)=>Snd.play(n,a);
const sBtn=$('#soundBtn');
function setSound(v){ if(v){ if(!Snd.enable()) return; } else Snd.disable(); sBtn.setAttribute('aria-pressed',v); sBtn.querySelector('.lbl').textContent=v?'Sound on':'Sound off'; store.set('sound',v); }
sBtn.onclick=()=>setSound(!Snd.on);
if(store.get('sound',false)){ const once=()=>{ setSound(true); removeEventListener('pointerdown',once); removeEventListener('keydown',once); }; addEventListener('pointerdown',once); addEventListener('keydown',once); }

/* =================== INTRO =================== */
const intro=$('#intro');
function introDone(){ if(!intro||intro.classList.contains('done')) return; intro.classList.add('done'); root.classList.add('ready'); setTimeout(()=>intro.remove(),1100); }
if(intro){
  if(RM){ intro.remove(); root.classList.add('ready'); }
  else{
    const num=$('.intro-n',intro); const t0=performance.now(); let heroOk=false, fontsOk=!document.fonts; const hi=$('.hero-media img');
    if(hi){ if(hi.complete) heroOk=true; else { hi.addEventListener('load',()=>heroOk=true,{once:true}); hi.addEventListener('error',()=>heroOk=true,{once:true}); } } else heroOk=true;
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>fontsOk=true,()=>fontsOk=true);
    let shown=0;
    (function f(now){ const el=now-t0; const ready=heroOk&&fontsOk; const target=ready?100:Math.min(88,(heroOk?50:0)+(fontsOk?30:0)+el/40);
      shown+=(target-shown)*.12; if(ready&&el>900&&shown>99) shown=100; num.textContent=String(Math.round(shown)).padStart(3,'0');
      if(shown>=100||el>2600){ num.textContent='100'; setTimeout(introDone,200); } else requestAnimationFrame(f); })(t0);
    intro.addEventListener('click',introDone);
  }
}

/* =================== SMOOTH SCROLL =================== */
let lenis=null;
if(!RM&&FINE&&typeof window.Lenis==='function'){
  try{ lenis=new window.Lenis({duration:1.15,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)),smoothWheel:true});
    (function lr(t){ try{ lenis.raf(t); }catch(e){} requestAnimationFrame(lr); })(performance.now()); }
  catch(e){ lenis=null; }
}
const scrollToY=y=>{ if(lenis){ try{ lenis.scrollTo(y,{immediate:true,force:true}); return; }catch(e){} } scrollTo({top:y,behavior:'instant'}); };
const lockScroll=on=>{ if(lenis){ try{ on?lenis.stop():lenis.start(); }catch(e){} } root.style.overflow=on?'hidden':''; };

/* =================== FULL SCREEN =================== */
const fsSupported=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
const fsCurrent=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
function fsEnter(el){const f=el.requestFullscreen||el.webkitRequestFullscreen; if(!f) return; try{const p=f.call(el); p&&p.catch&&p.catch(()=>{});}catch(e){}}
function fsExit(){const f=document.exitFullscreen||document.webkitExitFullscreen; if(!f||!fsCurrent()) return; try{const p=f.call(document); p&&p.catch&&p.catch(()=>{});}catch(e){}}
const fsTargetOf=b=>b.dataset.fsTarget==='page'?root:document.querySelector(b.dataset.fsTarget);
const fsToggle=el=>fsCurrent()===el?fsExit():fsEnter(el);
const IC_IN='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/></svg>';
const IC_OUT='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 2v4H2M14 6h-4V2M10 14v-4h4M2 10h4v4"/></svg>';
function fsSync(){ const cur=fsCurrent(); root.classList.toggle('fs-on',cur===root);
  $$('[data-fs-target]').forEach(b=>{const on=!!cur&&cur===fsTargetOf(b); b.setAttribute('aria-pressed',on);
    if(b.id==='fsBtn'){ const l=$('.lbl',b); if(l) l.textContent=on?'Exit full screen':'Full screen'; } else { b.innerHTML=on?IC_OUT:IC_IN; b.setAttribute('aria-label',on?'Exit full screen':'Full screen'); } }); }
if(fsSupported){
  $$('[data-fs-target]').forEach(b=>{b.hidden=false; b.addEventListener('click',e=>{e.stopPropagation(); fsToggle(fsTargetOf(b)); sound('tick');});});
  document.addEventListener('fullscreenchange',fsSync); document.addEventListener('webkitfullscreenchange',fsSync);
  document.addEventListener('keydown',e=>{ if((e.key==='f'||e.key==='F')&&!e.metaKey&&!e.ctrlKey&&!e.altKey){ const t=e.target; if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return; const lbEl=$('#lb'); fsToggle(lbEl&&!lbEl.hidden?lbEl:root); } });
}

/* =================== LIGHTBOX =================== */
const lb=$('#lb'), lbImg=$('#lbImg'), lbCap=$('#lbCap'), lbGroup=$('#lbGroup'), lbCount=$('#lbCount'), lbStage=$('#lbStage');
let L={list:[],i:0,group:''}, lastFocus=null;
function openLB(list,i,group){ L={list,i,group}; lastFocus=document.activeElement; lb.hidden=false; requestAnimationFrame(()=>lb.classList.add('open')); lockScroll(true); showLB(); $('#lbClose').focus(); sound('open'); }
function showLB(){ const it=L.list[L.i]; lb.classList.remove('zoom'); lbImg.style.opacity=.15; lbImg.onload=()=>{lbImg.style.opacity=1}; lbImg.src=it.src; lbImg.alt=it.cap;
  lbCap.textContent=it.cap; lbGroup.textContent=L.group; lbCount.textContent=(L.i+1)+' / '+L.list.length; const one=L.list.length<2; $('#lbPrev').hidden=one; $('#lbNext').hidden=one; lbCount.hidden=one;
  if(!one){const n=new Image(); n.src=L.list[(L.i+1)%L.list.length].src;} }
function closeLB(){ if(fsCurrent()===lb) fsExit(); lb.classList.remove('open'); setTimeout(()=>{lb.hidden=true; lbImg.removeAttribute('src');},250); lockScroll(false); lastFocus&&lastFocus.focus&&lastFocus.focus(); }
function stepLB(d){ L.i=(L.i+d+L.list.length)%L.list.length; showLB(); sound('tick'); }
function toggleZoom(e){ const z=!lb.classList.contains('zoom'); const r=lbImg.getBoundingClientRect(); let fx=.5,fy=.5; if(e&&e.clientX&&r.width){fx=(e.clientX-r.left)/r.width; fy=(e.clientY-r.top)/r.height;}
  lbStage.style.setProperty('--zw',Math.max(lbImg.naturalWidth||2000,lbStage.clientWidth*1.6)+'px'); lb.classList.toggle('zoom',z);
  if(z) requestAnimationFrame(()=>{lbStage.scrollLeft=fx*lbImg.offsetWidth-lbStage.clientWidth/2; lbStage.scrollTop=fy*lbImg.offsetHeight-lbStage.clientHeight/2;}); }
$('#lbClose').onclick=closeLB; $('#lbPrev').onclick=()=>stepLB(-1); $('#lbNext').onclick=()=>stepLB(1); $('#lbZoom').onclick=()=>toggleZoom();
lbImg.addEventListener('click',e=>{e.stopPropagation(); toggleZoom(e);});
lbStage.addEventListener('click',e=>{ if(e.target===lbStage&&!lb.classList.contains('zoom')) closeLB(); });
document.addEventListener('keydown',e=>{ if(lb.hidden) return; if(e.key==='Escape') closeLB(); else if(e.key==='ArrowRight') stepLB(1); else if(e.key==='ArrowLeft') stepLB(-1);
  else if(e.key==='Tab'){ const f=$$('.lb-bar button:not([hidden])'); const a=f.indexOf(document.activeElement); if(e.shiftKey&&a<=0){e.preventDefault();f[f.length-1].focus();} else if(!e.shiftKey&&a===f.length-1){e.preventDefault();f[0].focus();} } });
let tx=null; lbStage.addEventListener('touchstart',e=>{if(!lb.classList.contains('zoom')) tx=e.touches[0].clientX},{passive:true});
lbStage.addEventListener('touchend',e=>{ if(tx===null) return; const dx=e.changedTouches[0].clientX-tx; tx=null; if(Math.abs(dx)>60&&L.list.length>1) stepLB(dx<0?1:-1); });
$$('[data-lb]').forEach(img=>{ img.style.cursor='zoom-in'; img.tabIndex=0; img.setAttribute('role','button'); img.dataset.cursor='View';
  const go=()=>openLB([{src:img.dataset.full||img.currentSrc||img.src,cap:img.dataset.cap||img.alt}],0,''); img.addEventListener('click',go); img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}}); });

/* =================== STRIPS / COMPETITIONS =================== */
const q=s=>String(s).replace(/"/g,'&quot;');
$$('[data-gallery]').forEach(strip=>{
  const key=strip.dataset.gallery, g=PF.G[key]; if(!g) return; const list=g.items.map(([s,c])=>({src:s+'.webp',cap:c}));
  strip.innerHTML=g.items.map(([s,c],i)=>`<button class="card tilt" data-i="${i}" data-cursor="Open" aria-label="Open sheet: ${q(c)}"><div class="im"><img src="${s}-t.webp" alt="${q(c)}" loading="lazy" draggable="false"></div><div class="meta"><i>${String(i+1).padStart(2,'0')}</i><span>${c}</span></div></button>`).join('');
  const cnt=$(`[data-count-of="${key}"]`); if(cnt) cnt.textContent=g.items.length+' sheets \u00b7 drag or click to open';
  let moved=false, down=false, sx=0, sl=0;
  strip.addEventListener('click',e=>{const b=e.target.closest('.card'); if(!b||moved) return; openLB(list,+b.dataset.i,g.name);});
  strip.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse') return; down=true; moved=false; sx=e.clientX; sl=strip.scrollLeft; });
  addEventListener('pointermove',e=>{ if(!down) return; const dx=e.clientX-sx; if(Math.abs(dx)>5){moved=true; strip.classList.add('drag');} strip.scrollLeft=sl-dx; });
  addEventListener('pointerup',()=>{ if(!down) return; down=false; strip.classList.remove('drag'); setTimeout(()=>moved=false,0); });
  const nav=strip.previousElementSibling; if(nav) $$('[data-dir]',nav).forEach(b=>b.onclick=()=>{ const c=$('.card',strip); strip.scrollBy({left:(+b.dataset.dir)*((c?c.offsetWidth:400)+20),behavior:RM?'auto':'smooth'}); sound('tick'); });
});
const comp=$('#comp');
if(comp){ comp.innerHTML=PF.COMP.map(([s,tag,t,p],i)=>`<article class="rv"><button class="tilt" data-i="${i}" data-cursor="Open" aria-label="Open ${q(t)}"><div class="im"><img src="${s}-t.webp" alt="${q(t)}" loading="lazy"></div></button><span class="tag">${tag}</span><h3>${t}</h3><p>${p}</p></article>`).join('');
  const cl=PF.COMP.map(([s,tag,t])=>({src:s+'.webp',cap:t+' \u2014 '+tag})); comp.addEventListener('click',e=>{const b=e.target.closest('button'); if(b) openLB(cl,+b.dataset.i,'Competitions & visualisation');}); }

/* =================== IISc STORIES =================== */
$$('[data-stories]').forEach(el=>{
  const k=el.dataset.stories, S=PF.S[k];
  const list=S.items.map(it=>({src:'iisc/'+it.f+'.webp',cap:it.no+' \u2014 '+it.t}));
  S.items.forEach((it,idx)=>{
    const a=document.createElement('article'); a.className='story';
    a.innerHTML=`<header class="story-h"><div class="story-sticky"><span class="no">${it.no}</span><h4>${it.t}</h4><p class="lead"></p>
      <div class="kp">${it.kpis.map(([v,u,l])=>`<div><b${v.length>8?' class="long"':''}><span data-count>${v}</span><i>${u}</i></b><span>${l}</span></div>`).join('')}</div>
      <button class="sheet-btn" type="button" data-cursor="Open"><img src="iisc/${it.f}-t.webp" alt="" loading="lazy"><span>Original A1 sheet<small>${it.no.split('\u00b7')[0].trim()} \u00b7 opens full size</small></span></button></div></header>
      <div class="story-c"></div>`;
    $('.lead',a).textContent=it.lead;
    const c=$('.story-c',a);
    it.charts.forEach(sp=>{ const f=Charts.render(sp); c.appendChild(f); if(sp.type==='boil') Charts.wireBoil(f,{start:()=>sound('bubbles',3.6),done:()=>sound('done'),tick:()=>sound('tick')}); });
    if(!it.charts.length){ const f=document.createElement('figure'); f.className='ch ch-sheet'; f.innerHTML=`<div class="ch-t">The sheet</div><img src="iisc/${it.f}-t.webp" alt="${q(it.t)} \u2014 A1 sheet" loading="lazy">`; c.appendChild(f); $('img',f).onclick=()=>openLB(list,idx,S.name); }
    $('.sheet-btn',a).onclick=()=>openLB(list,idx,S.name);
    el.appendChild(a); Charts.observe(a); $$('.ch',a).forEach(Charts.observe);
  });
});
const sc=$('#score'); if(sc) Charts.observe(sc);
const tabs=$$('[role="tab"]');
function selTab(t){ tabs.forEach(x=>{const on=x===t; x.setAttribute('aria-selected',on); x.tabIndex=on?0:-1; $('#'+x.getAttribute('aria-controls')).hidden=!on;}); sound('tick'); if(t.id==='tab-214') Scenes.initCube($('#cube')); }
tabs.forEach((t,i)=>{ t.onclick=()=>selTab(t); t.onkeydown=e=>{let j=null; if(e.key==='ArrowRight') j=(i+1)%tabs.length; if(e.key==='ArrowLeft') j=(i-1+tabs.length)%tabs.length; if(j!==null){e.preventDefault(); tabs[j].focus(); selTab(tabs[j]);}}; });

/* =================== COPY =================== */
$$('.copy').forEach(b=>b.onclick=()=>{ const v=b.dataset.copy; const done=()=>{b.textContent='Copied'; setTimeout(()=>b.textContent='Copy',1600);};
  try{ navigator.clipboard.writeText(v).then(done,()=>sel(b)); }catch(e){ sel(b); } sound('tick'); });
function sel(b){ const t=b.previousElementSibling; const r=document.createRange(); r.selectNodeContents(t); const s=getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent='Selected'; setTimeout(()=>b.textContent='Copy',1600); }

/* =================== NAV + WIPE TRANSITION =================== */
const nav=$('#nav'), prog=$('#progress'), menuBtn=$('#menuBtn'), links=$('#navlinks'), wipe=$('#wipe');
menuBtn.onclick=()=>{ const o=links.classList.toggle('open'); menuBtn.setAttribute('aria-expanded',o); menuBtn.textContent=o?'Close':'Menu'; };
const SHEETS=['top','about','works','anant','internship','nexora','intellion','working-drawings','miscellaneous','interiors','hall','practice','iisc','lab','atelier','contact'];
function go(id){
  const el=document.getElementById(id); if(!el) return;
  links.classList.remove('open'); menuBtn.setAttribute('aria-expanded',false); menuBtn.textContent='Menu';
  const y=()=>el.getBoundingClientRect().top+scrollY;
  if(RM||!wipe){ scrollToY(y()); return; }
  const k=Math.max(0,SHEETS.indexOf(id)), n=String(k).padStart(2,'0');
  $('.wipe-t',wipe).textContent=PF.SECTIONS[id]||''; $('.wipe-no',wipe).textContent='A-'+n; $('.wipe-sh',wipe).textContent=n+' / '+String(SHEETS.length-1).padStart(2,'0');
  wipe.classList.remove('out'); wipe.classList.add('in'); sound('whoosh');
  setTimeout(()=>{ scrollToY(y()); wipe.classList.add('out'); setTimeout(()=>wipe.classList.remove('in','out'),760); },640);
}
$$('a[href^="#"]').forEach(a=>{ const id=a.getAttribute('href').slice(1); if(!id||!document.getElementById(id)) return; a.addEventListener('click',e=>{ e.preventDefault(); go(id); }); });
Guide.go=go; Guide.sound=sound;
Scenes.hooks.open=openLB; Scenes.hooks.sound=sound;

/* index hover preview */
const pv=$('#idxPreview'), pvImg=pv&&$('img',pv); let px=0,py=0,cx=0,cy=0,pvOn=false;
if(FINE&&pv){ $$('.idx-row').forEach(r=>{ r.addEventListener('mouseenter',()=>{pvImg.src=r.dataset.img; pv.classList.add('show'); pvOn=true; sound('tick');}); r.addEventListener('mouseleave',()=>{pv.classList.remove('show'); pvOn=false;}); }); addEventListener('mousemove',e=>{px=e.clientX+190;py=e.clientY;},{passive:true}); }

/* =================== CURSOR =================== */
let cur=null, curR=null, curL=null, cmx=-100, cmy=-100, crx=-100, cry=-100;
if(FINE&&!RM){
  cur=document.createElement('div'); cur.className='cur'; curR=document.createElement('div'); curR.className='cur-r'; curR.innerHTML='<span></span>'; curL=document.createElement('div'); curL.className='cur-l'; document.body.append(cur,curR,curL); root.classList.add('has-cur');
  addEventListener('mousemove',e=>{cmx=e.clientX; cmy=e.clientY;},{passive:true});
  document.addEventListener('pointerover',e=>{ const t=e.target.closest('[data-cursor],a,button,canvas,label,input'); curR.classList.toggle('big',!!t); const lab=t&&t.closest('[data-cursor]'); const txt=lab?lab.dataset.cursor:(t&&t.tagName==='CANVAS'?'Drag':''); curL.textContent=txt; curL.classList.toggle('on',!!txt); curR.classList.toggle('lab',!!txt); });
  document.addEventListener('mouseleave',()=>{cmx=cmy=-100;});
}

/* =================== TILT =================== */
if(FINE&&!RM){ document.addEventListener('pointermove',e=>{ const t=e.target.closest&&e.target.closest('.tilt'); $$('.tilt.tilting').forEach(x=>{ if(x!==t){ x.classList.remove('tilting'); x.style.transform=''; } }); if(!t) return; const r=t.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; t.classList.add('tilting'); t.style.transform=`perspective(900px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateZ(0)`; },{passive:true}); }

/* =================== SPLIT HEADINGS + REVEAL =================== */
function split(el){ if(el.dataset.split) return; el.dataset.split=1; const walk=n=>{ [...n.childNodes].forEach(c=>{ if(c.nodeType===3){ const frag=document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w=>{ if(!w) return; if(/^\s+$/.test(w)){frag.appendChild(document.createTextNode(w));return;} const s=document.createElement('span'); s.className='w'; const i=document.createElement('span'); i.textContent=w; s.appendChild(i); frag.appendChild(s); }); c.replaceWith(frag); } else if(c.nodeType===1&&!c.classList.contains('w')) walk(c); }); }; walk(el); $$('.w>span',el).forEach((s,i)=>s.style.transitionDelay=(i*55)+'ms'); }
if(!RM){
  $$('.split').forEach(split);
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.remove('wait'); e.target.classList.add('lit'); io.unobserve(e.target);} }),{rootMargin:'0px 0px -10% 0px'});
  $$('.rv, .split, .plate:not(.ox-render)').forEach(el=>{ const r=el.getBoundingClientRect(); const hero=el.closest('.hero'); if(hero){ return; } if(r.top>innerHeight*.92){ el.classList.add('wait'); io.observe(el);} else el.classList.add('lit'); });
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.nodeType===1){ [n,...n.querySelectorAll('.rv')].forEach(el=>{ if(el.classList&&el.classList.contains('rv')&&!el.classList.contains('lit')&&!el.classList.contains('wait')){ const r=el.getBoundingClientRect(); if(r.top>innerHeight*.92){ el.classList.add('wait'); io.observe(el);} } }); } }))).observe(document.body,{childList:true,subtree:true});
} else { $$('.split,.rv,.plate').forEach(e=>e.classList.add('lit')); }

/* =================== SECTION ENTER (sound + tips) =================== */
const order=['about','works','anant','internship','nexora','intellion','working-drawings','miscellaneous','interiors','hall','practice','iisc','lab','atelier','contact'];
let lastSec=null;
const secIO=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ const id=e.target.id; if(id!==lastSec){ lastSec=id; const i=order.indexOf(id); if(i>=0) sound('chime',i); } } }),{rootMargin:'-45% 0px -50% 0px'});
order.forEach(id=>{const el=document.getElementById(id); if(el) secIO.observe(el);});

/* =================== MAIN LOOP =================== */
const scrubs=$$('[data-scrub]'), sm=(a,b,v)=>{ const t=Math.min(1,Math.max(0,(v-a)/(b-a))); return t*t*(3-2*t); };
const pars=$$('[data-par]'), stencil=$('#stencil'), marqs=$$('.marq-t'); let mx=0,my=0,lastY=scrollY,vel=0,mo=0;
addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5; my=e.clientY/innerHeight-.5;},{passive:true});
const navIds=['about','works','hall','practice','iisc','lab','atelier','contact'], workIds=['anant','internship','nexora','intellion','working-drawings','miscellaneous','interiors'];
function frame(){
  const y=scrollY, h=root.scrollHeight-innerHeight;
  prog.style.transform=`scaleX(${h>0?y/h:0})`; nav.classList.toggle('solid',y>40);
  vel+=((y-lastY)-vel)*.12; lastY=y;
  if(!RM){
    for(const el of scrubs){ const r=el.getBoundingClientRect(); if(r.bottom<-50||r.top>innerHeight+50) continue; const p=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height-innerHeight)));
      if(Math.abs((el._p||-1)-p)<.0005) continue; el._p=p; el.style.setProperty('--p',p.toFixed(4)); el.style.setProperty('--p2',sm(.12,.72,p).toFixed(4)); el.style.setProperty('--p3',sm(.66,.92,p).toFixed(4)); }
    for(const el of pars){ const r=el.parentElement.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) continue; el.style.transform=`translate3d(0,${r.top*-(+el.dataset.par)}px,0) scale(1.04)`; }
    if(stencil) stencil.style.transform=`translate3d(${mx*-16}px,${y*.12+my*-10}px,0)`;
    mo-= 0.6+Math.min(Math.abs(vel)*.25,12); marqs.forEach(m=>{ const w=m.scrollWidth/2||1; m.style.transform=`translate3d(${(mo%w)}px,0,0) skewX(${Math.max(-8,Math.min(8,-vel*.15))}deg)`; });
    if(pvOn){cx+=(px-cx)*.16; cy+=(py-cy)*.16; pv.style.left=cx+'px'; pv.style.top=cy+'px';}
    if(cur){ crx+=(cmx-crx)*.18; cry+=(cmy-cry)*.18; cur.style.transform=`translate(${cmx}px,${cmy}px)`; curR.style.transform=`translate(${crx}px,${cry}px)`; if(curL) curL.style.transform=`translate(${cmx+22}px,${cmy+18}px)`; }
  }
  let curId=null; const mid=innerHeight*.35;
  for(const id of navIds){ const el=document.getElementById(id); const r=el.getBoundingClientRect(); if(r.top<=mid&&r.bottom>mid) curId=id; }
  if(!curId) for(const id of workIds){ const el=document.getElementById(id); if(!el) continue; const r=el.getBoundingClientRect(); if(r.top<=mid&&r.bottom>mid) curId='works'; }
  $$('a',links).forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+curId));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* =================== 3D =================== */
Scenes.whenNear($('#v3d'),()=>Scenes.initAnant($('#v3d')));
Scenes.whenNear($('#facade'),()=>Scenes.initFacade($('#facade')));
Scenes.whenNear($('#hall'),()=>Scenes.initHall($('#hall')));

/* =================== WELCOME =================== */
/* no automatic pop-ups: the guide and sound wait to be asked */
})();
