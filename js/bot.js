/* Studio Guide \u2014 answers questions from the portfolio's own facts (local keyword matching).
   When the page runs as a Claude artifact it can also use Claude for answers; on GitHub Pages it uses the local mode. */
(function(){
const $=(s,r=document)=>r.querySelector(s);
const PF=window.PF;
const store={get(k,d){try{const v=localStorage.getItem('ss.'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem('ss.'+k,JSON.stringify(v));}catch(e){}}};

/* ---------- notifications ---------- */
const wrap=document.createElement('div'); wrap.className='toasts'; wrap.setAttribute('aria-live','polite'); document.body.appendChild(wrap);
let tipsOn=store.get('tips',true);
function notify({title,body,action,icon='spark',force,ttl=8000}){
  if(!tipsOn&&!force) return;
  const lim=innerWidth<640?1:2; while(wrap.children.length>=lim) wrap.firstElementChild.remove();
  const t=document.createElement('div'); t.className='toast';
  t.innerHTML=`<i class="toast-ic ic-${icon}" aria-hidden="true"></i><div class="toast-b"><b></b><span></span></div><div class="toast-a"></div><button class="toast-x" aria-label="Dismiss">\u00d7</button>`;
  t.querySelector('b').textContent=title; t.querySelector('.toast-b span').textContent=body||'';
  if(action){ const b=document.createElement('button'); b.className='toast-btn'; b.textContent=action.label; b.onclick=()=>{action.fn(); close();}; t.querySelector('.toast-a').appendChild(b); }
  const close=()=>{t.classList.add('out'); setTimeout(()=>t.remove(),400);};
  t.querySelector('.toast-x').onclick=close;
  wrap.appendChild(t); requestAnimationFrame(()=>t.classList.add('show'));
  Guide.sound&&Guide.sound('note');
  if(ttl) setTimeout(close,ttl);
}

/* ---------- UI ---------- */
const fab=$('#aiFab'), panel=$('#ai'), log=$('#aiLog'), form=$('#aiForm'), input=$('#aiInput'), chips=$('#aiChips'), mic=$('#aiMic'), voice=$('#aiVoice'), stopB=$('#aiStop'), modeEl=$('#aiMode'), tipsB=$('#aiTips');
let sample=null, tts=null, dict=null, mode='local', busy=false, ctl=null, voiceOn=store.get('voice',false);
const turns=[];
const RULES=`You are the Studio Guide on the portfolio website of Shubham Suryawanshi, an architect now studying Sustainable Technologies at IISc Bengaluru. Answer the visitor's question using ONLY the FACTS below.
Rules: reply in 1\u20133 short sentences of plain text (no markdown, no bullet lists unless the visitor asks for a list). Write about Shubham in the third person. Never invent projects, numbers, dates, clients or opinions on his behalf; if the facts do not cover the question, say so briefly and suggest emailing him. For greetings, introduce yourself in one sentence and offer two things you can show. If one section of the site is relevant, end your reply with exactly one tag of the form [[go:SECTION_ID]] using an id from the SECTIONS line; otherwise add no tag.
FACTS:${PF.KB}`;

function bubble(role,text){ const d=document.createElement('div'); d.className='msg '+role; const p=document.createElement('p'); p.textContent=text; d.appendChild(p); log.appendChild(d); log.scrollTop=log.scrollHeight; return d; }
function goButton(d,id){ if(!PF.SECTIONS[id]) return; const b=document.createElement('button'); b.className='msg-go'; b.textContent='Take me to '+PF.SECTIONS[id]+' \u2192'; b.onclick=()=>{ Guide.go&&Guide.go(id); if(innerWidth<760) close(); }; d.appendChild(b); }
const strip=t=>t.replace(/\[\[go:[^\]]*\]?\]?\s*$/,'').replace(/\[\[[^\]]*$/,'').trim();
const tag=t=>{const m=t.match(/\[\[go:([a-z\-]+)\]\]/); return m?m[1]:null;};

function local(q){
  const words=q.toLowerCase().replace(/[^a-z0-9& ]/g,' ').split(/\s+/).filter(w=>w.length>1);
  let best=null,score=0;
  PF.QA.forEach(e=>{ const ks=e.k.split(' '); let s=0; words.forEach(w=>{ ks.forEach(k=>{ if(k===w) s+=2; else if(w.length>3&&(k.startsWith(w)||w.startsWith(k))) s+=1; }); }); if(s>score){score=s;best=e;} });
  if(/^(hi|hello|hey|namaste|yo)\b/.test(q.trim().toLowerCase())) return {a:'Hi! I\u2019m the Studio Guide. I can walk you through Shubham\u2019s projects, his IISc research, or how to contact him.',go:null};
  if(best&&score>=2) return best;
  return {a:'I don\u2019t have that in this portfolio. Try asking about Anant, The Nexora, his L&T work, the IISc water or energy studies, or how to contact him at suryashubham24@gmail.com.',go:null};
}

async function ask(q){
  q=q.trim(); if(!q||busy) return; busy=true; input.value=''; chips.hidden=true;
  bubble('user',q); const d=bubble('bot','Thinking\u2026'); d.classList.add('thinking'); const p=d.querySelector('p');
  stopB.hidden=mode!=='ai';
  let text='', go=null;
  if(mode==='ai'){
    ctl=new AbortController(); turns.push({role:'user',content:q});
    const msgs=[{role:'user',content:RULES},...turns.slice(-8)];
    try{
      const r=await sample(msgs,{modelTier:'quick',cache:false,signal:ctl.signal,onText:({text:t})=>{d.classList.remove('thinking'); p.textContent=strip(t)||'\u2026'; log.scrollTop=log.scrollHeight;}});
      text=r.text; go=tag(text); text=strip(text); p.textContent=text; turns.push({role:'assistant',content:r.text});
      if(r.truncated) p.textContent+=' \u2026';
    }catch(e){
      turns.pop(); const code=e&&e.code;
      if(code==='cancelled'){ p.textContent=strip(e.text||'')||'Stopped.'; }
      else if(['not_granted','sampling_disabled','not_declared','capability_disabled','capability_removed'].includes(code)){ setMode('local'); const L=local(q); text=L.a; go=L.go; p.textContent=text; }
      else if(code==='rate_limited'){ p.textContent='I\u2019m answering too many questions right now. Try again in a minute.'; }
      else if(code==='refused'){ p.textContent='I can\u2019t help with that one. Ask me about Shubham\u2019s projects or research.'; }
      else { const L=local(q); text=L.a; go=L.go; p.textContent=(e&&e.text?strip(e.text)+' ':'')+text; }
    }
  } else {
    await new Promise(r=>setTimeout(r,380)); const L=local(q); text=L.a; go=L.go; p.textContent=text;
  }
  d.classList.remove('thinking'); if(go) goButton(d,go);
  busy=false; stopB.hidden=true; Guide.sound&&Guide.sound('note');
  if(voiceOn&&tts&&text){ tts.speak(text,{voice:'airy'}).catch(()=>{}); }
}

function setMode(m){ mode=m; modeEl.textContent=m==='ai'?'Claude \u00b7 answers from this portfolio':'Guide \u00b7 answers from this portfolio'; modeEl.dataset.mode=m; }
function open(prefill){ panel.hidden=false; requestAnimationFrame(()=>panel.classList.add('open')); fab.setAttribute('aria-expanded','true'); fab.classList.add('on');
  if(!log.children.length){ bubble('bot','Hi, I\u2019m the Studio Guide. Ask me anything about Shubham\u2019s architecture, his work at L&T, or his IISc research, and I\u2019ll point you to the right place.'); }
  if(prefill) ask(prefill); else setTimeout(()=>input.focus(),200); Guide.sound&&Guide.sound('open'); }
function close(){ panel.classList.remove('open'); fab.setAttribute('aria-expanded','false'); fab.classList.remove('on'); setTimeout(()=>{panel.hidden=true;},300); }
fab.onclick=()=>panel.hidden?open():close();
$('#aiClose').onclick=close;
form.addEventListener('submit',e=>{e.preventDefault(); ask(input.value);});
chips.addEventListener('click',e=>{const b=e.target.closest('button'); if(b) ask(b.textContent);});
stopB.onclick=()=>ctl&&ctl.abort();
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!panel.hidden) close(); });
tipsB.setAttribute('aria-pressed',tipsOn); tipsB.onclick=()=>{tipsOn=!tipsOn; store.set('tips',tipsOn); tipsB.setAttribute('aria-pressed',tipsOn); tipsB.title=tipsOn?'Tips on':'Tips off';};

/* ---------- capabilities ---------- */
setMode('local');
(async()=>{
  const c=window.claude; if(!c||!c.use) return;
  try{ sample=await c.use('sample'); if(sample) setMode('ai'); }catch(e){}
  try{ tts=await c.use('tts'); if(tts){ voice.hidden=false; voice.setAttribute('aria-pressed',voiceOn); voice.onclick=()=>{voiceOn=!voiceOn; store.set('voice',voiceOn); voice.setAttribute('aria-pressed',voiceOn); if(!voiceOn) try{tts.stop()}catch(e){} }; } }catch(e){}
  try{ dict=await c.use('dictation'); if(dict){ mic.hidden=false; let listening=false;
    dict.onPartial(({text})=>{ input.value=text; }); dict.onFinal(({text})=>{ input.value=text; });
    dict.onState(({state})=>{ listening=state==='listening'; mic.setAttribute('aria-pressed',listening); if(!listening&&input.value.trim()) ask(input.value); });
    mic.onclick=()=>{ if(listening){ dict.stop().catch(()=>{}); } else { input.value=''; dict.start().catch(e=>{ if(e&&e.code==='not_granted') mic.hidden=true; }); } };
  } }catch(e){}
})();

/* ---------- proactive tips ---------- */
const TIPS={
  anant:{title:'Anant, in 3D',body:'The thesis plans are raised into a relief model. Drag to orbit, switch views, or change the mood to dusk or night.',icon:'cube'},
  nexora:{title:'Kinetic facade, live',body:'Switch the louvres between the three stages from the MCA sheet, or move the sun and watch the shadows.',icon:'cube'},
  hall:{title:'Exhibition hall',body:'Keep scrolling to walk the corridor past the visitors. Click any frame to open the render.',icon:'walk'},
  iisc:{title:'16 sheets, now live charts',body:'Hover any bar for its value. Original A1 sheets open from each story.',icon:'chart'}
};
const seen=new Set(); let idleT=null, idleShown=new Set();
function enter(id){
  if(TIPS[id]&&!seen.has(id)){ seen.add(id); notify(TIPS[id]); }
  clearTimeout(idleT);
  if(['anant','nexora','intellion','iisc','practice','internship'].includes(id)&&!idleShown.has(id)){
    idleT=setTimeout(()=>{ idleShown.add(id); notify({title:'Studio Guide',body:`Want a quick summary of ${PF.SECTIONS[id]}?`,icon:'spark',action:{label:'Summarise',fn:()=>open(`Give me a two-sentence summary of ${PF.SECTIONS[id]}.`)}}); },16000);
  }
}
const Guide={open,close,ask,notify,enter,sound:null,go:null,tipsOn:()=>tipsOn};
window.Guide=Guide;
})();
