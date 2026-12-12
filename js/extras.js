/* Render reels, original tool and skill icons, Nexora interventions */
(function(){
'use strict';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches, SMALL=matchMedia('(max-width: 760px)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const PF=window.PF;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const open=(list,i,g)=>{ const h=window.Scenes&&Scenes.hooks; if(h&&h.open) h.open(list,i,g); };
const snd=n=>{ const h=window.Scenes&&Scenes.hooks; if(h&&h.sound) h.sound(n); };

/* ---------- original icons (no brand marks) ---------- */
const P={
  autocad:'<path d="M4 20 12 4l8 16"/><path d="M7.5 13h9"/><circle cx="12" cy="4" r="1.3"/>',
  revit:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
  sketchup:'<path d="M12 2.5 20.5 7.3v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M12 12l8.5-4.7M12 12 3.5 7.3M12 12v9.5"/>',
  rhino:'<path d="M3 18C7 4 17 20 21 6"/><path d="M3 18 9 8l6 8 6-10" stroke-dasharray="2 2"/><circle cx="9" cy="8" r="1.3"/><circle cx="15" cy="16" r="1.3"/>',
  lumion:'<circle cx="12" cy="13" r="4"/><path d="M12 4v2M4.9 7.9l1.4 1.4M19.1 7.9l-1.4 1.4M2 20h20M5 16.5h14"/>',
  enscape:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  d5:'<circle cx="12" cy="12" r="9"/><path d="m12 3 3.5 6.5M21 12l-7.2.4M16.5 19.8l-3.7-6.2M7.5 19.8l3.6-6.3M3 12l7.3-.3M7.5 4.2l3.6 6.3"/>',
  climate:'<path d="M3 19a9 9 0 0 1 18 0"/><circle cx="16.5" cy="11.5" r="2"/><path d="M3 19h18M12 19v-9"/>',
  photoshop:'<rect x="3" y="4" width="18" height="16" rx="1.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',
  illustrator:'<path d="m12 21-6-9 6-9 6 9z"/><circle cx="12" cy="12" r="1.6"/><path d="M12 3v7.4"/>',
  indesign:'<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M9 9v12M15 9v12"/>',
  office:'<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 11h6M9 14.5h6M9 18h4"/>',
  idea:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  leaf:'<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15z"/><path d="M5 19c4-4 7-7 10-10"/>',
  ruler:'<rect x="3" y="7" width="18" height="10" rx="1"/><path d="M7 7v3M11 7v4M15 7v3M19 7v4"/>',
  screen:'<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M12 16v4M8 20h8M7 12l3-3 3 2 4-4"/>',
  nodes:'<circle cx="5" cy="12" r="2.2"/><circle cx="19" cy="5" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="m7 11 10-5M7 13l10 5"/>',
  gantt:'<path d="M3 4v16h18"/><path d="M7 8h6M9 12h8M6 16h5"/>',
  brush:'<path d="m14.5 4.5 5 5L10 19l-5 1 1-5z"/><path d="m13 6 5 5"/>',
  chat:'<path d="M4 5h11v8H8l-4 3z"/><path d="M15 9h5v8l-3-2h-6v-2"/>',
  flag:'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  flower:'<circle cx="12" cy="9" r="2.2"/><path d="M12 6.8V3M14.2 9H18M9.8 9H6M13.6 7.4l2.6-2.6M10.4 7.4 7.8 4.8M13.6 10.6l2.6 2.6M10.4 10.6l-2.6 2.6M12 11.2V21"/>',
  flame:'<path d="M12 21c-4 0-6-2.8-6-6 0-4 3-6 4-10 2 2 3 4 3 6 1-1 1.5-2 1.5-3 2 2 3.5 4.3 3.5 7 0 3.2-2 6-6 6z"/>',
  drop:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',
  tree:'<path d="M12 21v-7"/><path d="M12 3a5 5 0 0 0-5 5 4 4 0 0 0 1 7.5h8A4 4 0 0 0 17 8a5 5 0 0 0-5-5z"/>',
  wave:'<path d="M2 9c3-3 5-3 8 0s5 3 8 0 4-2 4-2M2 15c3-3 5-3 8 0s5 3 8 0 4-2 4-2"/>',
  lamp:'<path d="M7 21h6M10 21V5h6"/><path d="M14 5h5l-1.5 4h-2z"/><path d="M16.5 11v2M19 11l1 1.5M14 11l-1 1.5"/>',
  flush:'<path d="M6 4h12v5H6zM6 9c0 5 2.5 8 6 8s6-3 6-8"/><path d="m10 17-1 4h6l-1-4"/>',
  reed:'<path d="M7 21V9M12 21V5M17 21V10M3 21h18"/><path d="M7 9c-2-1-2-4 0-5 2 1 2 4 0 5zM12 5c-2-1-2-3.5 0-4.5 2 1 2 3.5 0 4.5zM17 10c-2-1-2-4 0-5 2 1 2 4 0 5z"/>',
  road:'<path d="M8 3 4 21M16 3l4 18M12 4v3M12 10v3M12 16v4"/>',
  plug:'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>'
};
const svg=k=>P[k]?`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`:'';
const TOOL={'autocad':'autocad','revit':'revit','sketchup':'sketchup','rhino 3d':'rhino','rhino':'rhino','lumion':'lumion','enscape':'enscape','d5 render':'d5','climate consultant':'climate','photoshop':'photoshop','illustrator':'illustrator','indesign':'indesign','ms office':'office'};
// software grid
$$('.sw span').forEach(sp=>{ const k=TOOL[sp.textContent.trim().toLowerCase()]; if(k&&!sp.querySelector('svg')) sp.insertAdjacentHTML('afterbegin',svg(k)); });
// tools rows in title blocks
$$('.tb dt').forEach(dt=>{ if(dt.textContent.trim().toLowerCase()!=='tools') return; const dd=dt.nextElementSibling; if(!dd||dd.dataset.chips) return; dd.dataset.chips=1;
  const names=dd.textContent.split('·').map(t=>t.trim()).filter(Boolean);
  dd.innerHTML='<span class="chips">'+names.map(n=>`<span class="chip">${svg(TOOL[n.toLowerCase()])}${esc(n)}</span>`).join('')+'</span>'; });
// skills
const SK=[['design','idea'],['sustainable','leaf'],['working','ruler'],['presentation','screen'],['interdisciplinary','nodes'],['project','gantt'],['sketching','brush'],['communication','chat'],['leadership','flag']];
$$('.skill-list li').forEach(li=>{ const t=li.textContent.toLowerCase(); const m=SK.find(([w])=>t.startsWith(w)); if(m&&!li.querySelector('svg')) li.insertAdjacentHTML('afterbegin',svg(m[1])); });

/* ---------- interventions ---------- */
const iv=$('#iv');
if(iv&&PF.INTERVENTIONS) iv.innerHTML=PF.INTERVENTIONS.map(([k,t,d])=>`<div class="rv">${svg(k)}<b>${esc(t)}</b><span>${esc(d)}</span></div>`).join('');

/* ---------- reels ---------- */
const DUR=6200;
const ARW=d=>`<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="${d<0?'M13 8H3M7 4L3 8l4 4':'M3 8h10M9 4l4 4-4 4'}"/></svg>`;
$$('[data-reel]').forEach(el=>{
  const key=el.dataset.reel, items=(PF.REELS||{})[key]; if(!items||!items.length) return;
  const big=s=>s+(SMALL?'-m':'')+'.webp';
  el.innerHTML=`<div class="reel-stage" data-cursor="Open" role="button" tabindex="0" aria-label="Open the current render full size"><img class="ly" alt=""><img class="ly" alt=""><div class="reel-bars">${items.map(()=>'<i><b></b></i>').join('')}</div><div class="reel-cap"><span></span><b></b></div><div class="reel-btns"><button type="button" data-d="-1" aria-label="Previous render">${ARW(-1)}</button><button type="button" data-d="1" aria-label="Next render">${ARW(1)}</button></div></div>
    <div class="reel-thumbs">${items.map(([s,c],i)=>`<button type="button" data-i="${i}" aria-label="${esc(c)}"><img src="${s}-t.webp" alt="" loading="lazy"></button>`).join('')}</div>`;
  el.style.setProperty('--dur',DUR+'ms');
  const stage=$('.reel-stage',el), L=$$('.ly',stage), bars=$$('.reel-bars i',el), thumbs=$$('.reel-thumbs button',el), cap=$('.reel-cap span',el), ttl=$('.reel-cap b',el), strip=$('.reel-thumbs',el);
  let cur=-1, front=0, timer=null, inView=false, hover=false, started=false;
  const list=items.map(([s,c])=>({src:s+'.webp',cap:c}));
  function show(i){
    i=(i+items.length)%items.length; if(i===cur) return; cur=i;
    const [s,c]=items[i]; const nx=L[1-front], ol=L[front];
    nx.onload=()=>{ nx.classList.remove('on','alt'); void nx.offsetWidth; nx.classList.add('on'); if(i%2) nx.classList.add('alt'); ol.classList.remove('on'); front=1-front; };
    nx.onerror=nx.onload; nx.alt=c; nx.src=big(s);
    cap.textContent=String(i+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0'); ttl.textContent=c;
    bars.forEach((b,k)=>{ b.classList.toggle('done',k<i); b.classList.remove('cur'); }); void el.offsetWidth; bars[i].classList.add('cur');
    thumbs.forEach((t,k)=>t.classList.toggle('on',k===i));
    const th=thumbs[i]; if(th&&strip){ const x=th.offsetLeft-strip.clientWidth/2+th.clientWidth/2; strip.scrollTo({left:Math.max(0,x),behavior:RM?'auto':'smooth'}); }
    const pre=new Image(); pre.src=big(items[(i+1)%items.length][0]);
    schedule();
  }
  function schedule(){ clearTimeout(timer); const run=inView&&!hover&&!RM&&!document.hidden; el.classList.toggle('paused',!run); if(run) timer=setTimeout(()=>show(cur+1),DUR); }
  stage.addEventListener('click',e=>{ if(e.target.closest('.reel-btns')) return; open(list,cur,''); });
  stage.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(list,cur,''); } else if(e.key==='ArrowRight'){ show(cur+1); } else if(e.key==='ArrowLeft'){ show(cur-1); } });
  $$('.reel-btns button',el).forEach(b=>b.onclick=e=>{ e.stopPropagation(); show(cur+(+b.dataset.d)); snd('tick'); });
  thumbs.forEach(t=>t.onclick=()=>{ show(+t.dataset.i); snd('tick'); });
  el.addEventListener('mouseenter',()=>{hover=true; schedule();}); el.addEventListener('mouseleave',()=>{hover=false; schedule();});
  let sx=null; stage.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;},{passive:true});
  stage.addEventListener('touchend',e=>{ if(sx===null) return; const dx=e.changedTouches[0].clientX-sx; sx=null; if(Math.abs(dx)>50) show(cur+(dx<0?1:-1)); });
  document.addEventListener('visibilitychange',schedule);
  const io=new IntersectionObserver(es=>{ inView=es[0].isIntersecting; if(inView&&!started){ started=true; show(0); } else schedule(); },{rootMargin:'200px 0px'});
  io.observe(el);
});
})();
