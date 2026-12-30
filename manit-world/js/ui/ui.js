// The interface: heads-up display, dialogs, keys and touch controls. Fills in the W.ui object described in core/stubs.js.
// Other interface files add screens with W.ui.views.name = () => {...} and open each other with W.ui.show('name').
import {el,add,clear,icon,store,reduced,safeUrl,keyed,metres} from './u_dom.js';
import {hindi} from './u_known.js';
import {makeWhere} from './u_where.js';
import {makeMenu} from './u_menu.js';
import {settingsView,applySettings,DEFAULTS} from './u_settings.js';

export default async function build(W){
  const U=W.ui,P=W.player,I=W.input,root=document.querySelector('#ui')||document.body.appendChild(el('div#ui'));
  const settings=U.settings=Object.assign({},DEFAULTS,store.get('settings',{}));
  U.root=root;U.views={};U.inMenu=true;U.photo=null;U.friends=null;U.saveSettings=()=>store.set('settings',settings);
  U.show=(n,...a)=>U.views[n]?.(...a);
  U.motion=()=>!reduced();
  I.enabled=false;

  // ---- dialogs ----------------------------------------------------------
  const stack=[];U.stack=stack;
  /** Movement keys work only when nothing covers the world. */
  const sync=U.sync=()=>{const on=!stack.length&&!U.inMenu&&!U.photo;I.enabled=on;if(!on){I.stick.x=I.stick.y=0;I.btn.run=I.btn.jump=false;for(const b of pads.querySelectorAll('.on'))b.classList.remove('on')}hud.classList.toggle('off',U.inMenu||!!U.photo||stack.some(s=>s.full));document.body.classList.toggle('busy',!on)};
  /** dialog({id,kind:'side'|'mid'|'full',title,hi,sub,body:node,onClose,onKey(e),keys}) -> {el,close,veil}. Only the newest reacts to keys. */
  U.dialog=o=>{const was=document.activeElement,body=el('div.dlg-b');add(body,[o.body]);const kind=o.kind||'side';
    const x=el('button.x',{type:'button','aria-label':'Close',title:'Close',onclick:()=>D.close()},icon('close'));
    const box=el('div.dlg',{role:'dialog','aria-modal':'true','aria-label':o.title||o.label||'Window',tabIndex:-1,style:o.width&&innerWidth>640?{width:'min('+(typeof o.width==='number'?o.width+'px':o.width)+',100%)'}:null},
      o.bare?null:el('header',o.hi?el('p.hi',{lang:'hi'},o.hi):null,el('h2',o.title||''),o.sub?el('p',o.sub):null),o.bare?o.body:body,o.noX?null:x);
    const veil=el('div.veil.'+kind+(o.wide?'.wide':''),{onpointerdown:e=>{if(e.target===veil&&!o.sticky)D.close()}},box);
    const D={id:o.id,el:body,veil,box,full:kind==='full',keys:o.keys,close(v){if(D.dead)return;D.dead=true;const i=stack.indexOf(D);if(i>=0)stack.splice(i,1);veil.remove();sync();try{o.onClose?.(v)}catch(e){console.error(e)}if(U.inMenu||stack.length)was?.focus?.({preventScroll:true});else focusWorld()}};
    veil.addEventListener('keydown',e=>{if(onKey(e,D)||!o.keys)e.stopPropagation()});D.onKey=o.onKey;
    root.append(veil);stack.push(D);sync();(o.focus?.()||box).focus({preventScroll:true});return D};
  function onKey(e,D){
    if(e.key==='Escape'){e.preventDefault();D.close();return true}
    if(D.onKey?.(e))return true;
    if(e.key==='Tab'){const f=[...D.box.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]')].filter(q=>!q.disabled&&q.offsetParent!==null&&q.tabIndex>=0);if(f.length){const a=document.activeElement,i=f.indexOf(a);if(e.shiftKey?i<=0:i===f.length-1){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}return true}
    if(!e.target.closest?.('input,textarea,select')&&!e.ctrlKey&&!e.metaKey&&KEYS[e.code]&&KEYS[e.code]===D.id){e.preventDefault();D.close();return true}
    return false}
  // a click on bare ground inside a dialog can drop the focus: keep its keys away from the world
  addEventListener('keydown',e=>{const D=stack.at(-1);if(!D||D.veil.contains(e.target))return;if(e.target.closest?.('input,textarea,select'))return;const h=onKey(e,D);if(h||!D.keys)e.stopImmediatePropagation()},true);
  const focusWorld=U.focusWorld=()=>{document.activeElement?.blur?.();W.renderer.domElement.focus({preventScroll:true})};

  // ---- heads-up display ---------------------------------------------------
  const mini=el('canvas'),north=el('span.n','N'),mm=el('button.mm',{type:'button','aria-label':'Open the campus map (M)',title:'Campus map (M)',onclick:()=>U.show('map')},mini,north);
  const sHi=el('span.hi',{lang:'hi'}),sEn=el('b.en'),sign=el('div.sign',sHi,sEn);
  const comp=el('canvas'),compBox=el('div.h-comp',{'aria-hidden':'true'},comp);
  const hb=(id,label,ic,key)=>el('button.b',{type:'button',id:'hb-'+id,title:label+(key?' ('+key+')':''),onclick:()=>U.show(id)},icon(ic),el('span',label));
  const bPl=hb('places','Places','pin'),bTo=hb('todo','Things to do','todo'),bFr=hb('friends','Friends','people'),bSe=hb('settings','Settings','gear','Esc');
  const bMu=el('button.b.icon',{type:'button',id:'hb-sound',title:'Sound','aria-label':'Sound',onclick(){U.mute(!settings.mute);if(!U.inMenu)focusWorld()}},icon('sound'));
  const bRa=el('button.b.icon',{type:'button',id:'hb-music',title:'Campus Radio (R)','aria-label':'Campus Radio (R)',onclick:()=>U.show('music')},icon('music'));
  const btns=el('nav.h-btns',{'aria-label':'Menus'},bPl,bTo,bFr,bRa,bMu,bSe);
  const top=el('div.h-top',{'aria-live':'polite'}),left=el('div.h-left'),low=el('div.h-low'),cards=el('div.cards');
  const stick=el('div.stick',{'aria-hidden':'true'},el('i')),pads=el('div.pads');
  const tags=el('div.nametags',{'aria-hidden':'true'});
  const hud=el('div#hud.off',tags,el('div.h-map',mm,sign),compBox,btns,left,top,low,cards);
  root.append(hud);const fader=el('div.fade');root.append(fader);
  Object.assign(U,{hudEl:hud,cards,tags,left,low,mini,north,friendsBtn:bFr});
  U.mute=v=>{settings.mute=v;U.saveSettings();W.audio.setMuted?.(v);clear(bMu).append(icon(v?'mute':'sound'));bMu.title=bMu.ariaLabel=v?'Turn sound on':'Turn sound off'};

  // ---- the shared API -----------------------------------------------------
  let pEl=null;
  U.prompt=(text,obj)=>{pEl?.remove();pEl=null;useBtn.classList.toggle('lit',!!text);if(!text)return;pEl=el('button.prompt.tap',{type:'button',tabIndex:-1,onclick(){tapKey('KeyE');focusWorld()}},touch?icon('hand'):el('kbd','E'),el('span',String(text)));low.prepend(pEl)};
  let hEl=null;
  U.modeHint=text=>{hEl?.remove();hEl=null;if(!text||U.inMenu)return;if(touch){if(/\b[A-Z]( [A-Z])*\s*:/.test(text))return;text=String(text).replace(/\bpress E\b/gi,m=>m[0]==='P'?'Tap the hand':'tap the hand').replace(/\bEsc(ape)?\b/g,'the cross').replace(/\bSpace\b/g,'the jump button')}hEl=el('p.hint',keyed(text));low.append(hEl)};
  U.toast=(text,o={})=>{if(typeof o==='string')o={kind:o};const t=el('div.toast'+(o.kind?'.'+o.kind:''),o.icon||o.kind==='good'?icon(o.icon||'check'):null,el('span',String(text)));while(top.querySelectorAll('.toast').length>2)top.querySelector('.toast').remove();top.append(t);const end=()=>{t.classList.add('out');setTimeout(()=>t.remove(),320)};setTimeout(end,o.ms||Math.max(2600,1400+String(text).length*55));return end};
  const norm=(o,k)=>o===null||o===undefined?{}:typeof o==='object'?o:{[k]:String(o)};
  const barEl=()=>{const i=el('i'),e=el('div.bar',i);e.hidden=true;e.set=v=>{e.hidden=v===undefined||v===null;if(!e.hidden)i.style.width=Math.round(Math.min(1,Math.max(0,+v||0))*100)+'%'};return e};
  /** A box that keeps its fields between set() calls, so set({text}) changes only the text. */
  U.hud=(a,b)=>{const t=el('h4'),p=el('p'),dl=el('dl'),bar=barEl(),e=el('div.hbox.board',t,p,dl,bar),st={};left.append(e);
    const h={el:e,set(o,o2){o=typeof o==='string'&&typeof o2==='string'?{title:o,text:o2}:norm(o,'text');Object.assign(st,o);t.textContent=st.title||'';t.hidden=!st.title;const tx=st.text??st.sub;p.textContent=tx??'';p.hidden=!tx;clear(dl);const rows=Array.isArray(st.rows)?st.rows:st.rows?Object.entries(st.rows):[];for(const[k,v]of rows)dl.append(el('dt',String(k)),el('dd',String(v)));dl.hidden=!rows.length;bar.set(st.bar??st.progress);return h},remove(){e.remove()}};
    return h.set(typeof a==='string'?(b!==undefined?{title:a,...norm(b,'text')}:{text:a}):a||{})};
  U.score=(a,b)=>{const t=el('p.s-t'),x=el('p.s-x'),s=el('p.s-s'),bar=barEl(),e=el('div.score.board',{role:'status'},t,x,s,bar),st={};top.prepend(e);
    const h={el:e,set(o,o2){o=o2!==undefined&&typeof o!=='object'?{title:o,...norm(o2,'text')}:norm(o,'text');Object.assign(st,o);const tx=st.text??st.score??st.value;t.textContent=st.title??'';t.hidden=!st.title;x.textContent=tx??'';x.hidden=tx===undefined||tx===null||tx==='';s.textContent=st.sub??'';s.hidden=!st.sub;bar.set(st.bar??st.progress);return h},remove(){e.remove()}};
    return h.set(typeof a==='string'?(b!==undefined?{title:a,...norm(b,'text')}:{title:a}):a||{})};
  U.panel=(a,b,c)=>{const o=typeof a==='object'&&a?a:{title:a,...(typeof b==='object'&&b&&!b.nodeType?b:{html:b}),...(c||{})};const D=U.dialog({...o,id:o.id||'panel',kind:o.side?'side':'mid',body:o.el?.nodeType?o.el:o.html?.nodeType?o.html:null,wide:o.wide||(typeof o.width==='number'&&o.width>560)});
    if(typeof o.html==='string')D.el.innerHTML=o.html;if(o.text)D.el.append(...String(o.text).split(/\n\n+/).map(s=>el('p',s)));return{el:D.el,box:D.box,close:()=>D.close()}};
  U.choose=(title,options=[],o={})=>new Promise(res=>{if(typeof o==='string')o={text:o};let D;const pick=v=>{res(v);D.close()};
    const bs=options.map((q,i)=>{const s=typeof q==='object'&&q?q:{label:q};return el('button.opt',{type:'button',disabled:s.disabled,onclick:()=>pick(q)},touch||i>8?null:el('kbd',String(i+1)),s.icon?icon(s.icon):null,el('span',String(s.label??s.title??s.name??s.text??''),s.sub||s.note||s.hint?el('small',String(s.sub||s.note||s.hint)):null))});
    D=U.dialog({id:'choose',kind:'mid',title:title||'Choose',sub:o.text||o.sub,body:el('div.opts',bs),onClose:()=>res(null),focus:()=>bs.find(b=>!b.disabled),onKey(e){const n=/^(Digit|Numpad)([1-9])$/.exec(e.code);if(n&&bs[n[2]-1]&&!bs[n[2]-1].disabled){pick(options[n[2]-1]);return true}const d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const f=bs.filter(b=>!b.disabled),k=f.indexOf(document.activeElement);f[(k+d+f.length)%f.length]?.focus();return true}}})});
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  U.fade=async f=>{const q=U.motion();fader.classList.add('on');await wait(q?270:20);try{return await f?.()}finally{await wait(q?90:10);fader.classList.remove('on')}};
  /** Card that slides in at the side; one at a time. */
  let cEl=null,cT=0;
  U.card=(o,b)=>{if(!o)return U.closeCard();if(typeof o==='string')o={title:o,...(typeof b==='object'?b:{text:b})};cEl?.remove();clearTimeout(cT);const name=o.title||o.name||'',hi=o.hi??hindi(name,o),src=(o.src||[]).map(safeUrl).filter(Boolean);
    cEl=el('article.card.tap',{'aria-label':name},hi?el('p.hi',{lang:'hi'},hi):null,el('h3',name),o.text?el('p',String(o.text)):null,o.facts?.length?el('dl.facts',o.facts.map(([k,v])=>[el('dt',String(k)),el('dd',String(v))])):null,src.length?el('p.srcs',el('span','Sources'),src.map(u=>el('a',{href:u,target:'_blank',rel:'noopener'},new URL(u).hostname.replace(/^www\./,''),icon('link',15)))):null,
      o.actions?el('div.two',{style:{marginTop:'12px'}},o.actions):null,o.facts?.length||src.length||String(o.text||'').length>90?el('button.open-it',{type:'button',onclick(){cEl.classList.add('open');clearTimeout(cT);cT=setTimeout(U.closeCard,30000)}},'Read more'):null,el('button.x',{type:'button','aria-label':'Close',onclick:()=>{U.closeCard();focusWorld()}},icon('close',20)));cards.append(cEl);
    if(o.ms!==0)cT=setTimeout(U.closeCard,o.ms||Math.min(26000,9000+String(o.text||'').length*45));return cEl};
  U.closeCard=()=>{const c=cEl;cEl=null;clearTimeout(cT);if(c){c.classList.add('out');setTimeout(()=>c.remove(),230)}};
  /** Jump to a place, an activity or any point; keeps people out of walls and water. */
  U.travel=async(o)=>{const pos=o.pos||o,x=pos.length>2?pos[0]:pos[0],z=pos.length>2?pos[2]:pos[1],y=o.y??(pos.length>2?pos[1]:undefined);while(stack.length)stack.at(-1).close();W.audio.play('step');
    await U.fade(()=>{const s=o.exact||o.name||o.title?[x,z]:U.where.safe(x,z);P.teleport(s[0],s[1],o.face??P.facing,y);W.physics.resolve(P.pos,P.pos.y);if(U.guide?.target&&Math.hypot(U.guide.target.pos[0]-s[0],U.guide.target.pos[1]-s[1])<12)U.setGuide(null);W.emit('travel',o)});lastSign='';focusWorld()};
  /** Show the way on foot. */
  U.setGuide=t=>{if(!t){U.guide=null;return}const g={target:t,path:[],at:0};U.guide=g;reroute()};
  const reroute=()=>{const g=U.guide;if(!g)return;const p=P.pos,t=g.target.pos;try{g.path=W.roads.route(p.x,p.z,t[0],t[1]);g.path.push([t[0],t[1]])}catch{g.path=[[p.x,p.z],[t[0],t[1]]]}g.at=W.elapsed};
  U.where=makeWhere(W);

  // ---- touch controls -----------------------------------------------------
  const touch=U.touch=I.touch;document.body.classList.toggle('touch',touch);
  const tapKey=U.tapKey=code=>{I.press(code);W.emit('key',code)};
  const pad=(cls,label,ic,o)=>el('button.'+cls,{type:'button','aria-label':label,title:label,tabIndex:-1,...o},ic?icon(ic,28):label);
  const jumpBtn=pad('jump','Jump','jump',{onpointerdown(e){e.preventDefault();I.btn.jump=true;I.press('Space')},onpointerup(){I.btn.jump=false},onpointercancel(){I.btn.jump=false},onpointerleave(){I.btn.jump=false}});
  const runBtn=pad('run','Run','run',{onclick(){I.btn.run=!I.btn.run;runBtn.classList.toggle('on',I.btn.run)}});
  const useBtn=pad('use','Use','hand',{onclick(){tapKey('KeyE')}}),extra=pad('stop','Stop','close',{onclick(){tapKey('Escape')}});extra.hidden=true;
  pads.append(extra,jumpBtn,runBtn,useBtn);
  if(touch)hud.append(stick,pads);
  {let id=null;const k=stick.firstChild,mv=e=>{const r=stick.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/(R*.72),y=(e.clientY-r.top-R)/(R*.72);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}k.style.transform=`translate(${x*R*.6}px,${y*R*.6}px)`;I.stick.x=Math.abs(x)<.12?0:x;I.stick.y=Math.abs(y)<.12?0:-y},off=()=>{id=null;k.style.transform='';I.stick.x=I.stick.y=0};
    stick.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;try{stick.setPointerCapture(id)}catch{}mv(e);e.preventDefault()});stick.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(n,e=>{if(e.pointerId===id)off()})}
  // modes may offer their own touch buttons: mode.touch=[{label:'Swing',key:'Space',icon}]
  W.on('mode',m=>{extra.hidden=!m;document.body.classList.toggle('moded',!!m);for(const b of pads.querySelectorAll('.own'))b.remove();for(const t of m?.touch||[])pads.prepend(pad('own',t.label,t.icon,{onpointerdown(e){e.preventDefault();tapKey(t.key||'Space')}}))});

  // ---- keys in the world --------------------------------------------------
  const KEYS={KeyM:'map',KeyL:'log',KeyP:'photo',KeyR:'music'};
  W.on('key',c=>{if(stack.length||U.inMenu||U.photo)return;if(c==='Escape'){if(P.mode&&!U.cycling?.())return;U.show('settings');return}if(KEYS[c])U.show(KEYS[c]);else if((c==='Enter'||c==='KeyT')&&U.friends?.joined)U.friends.say()});

  // ---- slow refresh: name sign, minimap, compass ----------------------------
  let lastSign='',lastAt=0,hideAt=0;
  function placeSign(){const w=U.where.at(P.pos.x,P.pos.z);U.here=w;if(w.name!==lastSign){lastSign=w.name;const show=()=>{sHi.textContent=w.hi||'';sHi.hidden=!w.hi;sEn.textContent=w.name;sign.classList.remove('away')};if(U.motion()&&sEn.textContent){sign.classList.add('away');setTimeout(show,300)}else show();hideAt=W.elapsed+7;W.emit('where',w)}
    if(innerWidth<760&&hideAt&&W.elapsed>hideAt){hideAt=0;sign.classList.add('away')}}
  W.onUpdate(()=>{if(U.inMenu||U.photo)return;placeSign();const g=U.guide;if(g){const t=g.target.pos,d=Math.hypot(t[0]-P.pos.x,t[1]-P.pos.z);if(d<9){U.toast('You have reached '+(g.target.name||g.target.title||'the spot'),{kind:'good'});W.audio.play('bell',{vol:.4});U.setGuide(null)}else if(W.elapsed-g.at>4)reroute()}},{every:.3});
  const cx=comp.getContext('2d');let lastYaw=9,lastG=null;
  const DIR=[['N',0],['NE',45],['E',90],['SE',135],['S',180],['SW',225],['W',270],['NW',315]];
  function compass(){if(compBox.hidden||!compBox.offsetWidth)return;const f=P.cam.yaw+Math.PI,b=(Math.atan2(Math.sin(f),-Math.cos(f))*180/Math.PI+360)%360;const g=U.guide?.target||null;if(Math.abs(b-lastYaw)<.15&&g===lastG&&!g&&W.frame%20)return;lastYaw=b;lastG=g;
    const d=Math.min(2,devicePixelRatio||1),w=compBox.offsetWidth,h=compBox.offsetHeight;if(comp.width!==Math.round(w*d)||comp.height!==Math.round(h*d)){comp.width=Math.round(w*d);comp.height=Math.round(h*d)}cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,w,h);const span=120,k=w/span,X=a=>{let q=a-b;q=((q+540)%360)-180;return w/2+q*k};
    cx.textAlign='center';cx.textBaseline='alphabetic';cx.lineJoin='round';
    const tx=(s,x,y,font,fill)=>{cx.font=font;cx.fillStyle=fill;cx.fillText(s,x,y)};
    for(let a=0;a<360;a+=15){const x=X(a),e=Math.abs(x-w/2)/(w/2);if(e>.97)continue;cx.globalAlpha=Math.min(1,(1-e)*3);if(a%45){cx.fillStyle='#a9b094';cx.fillRect(x-.6,9,1.2,8)}}
    for(const[s,a]of DIR){const x=X(a),e=Math.abs(x-w/2)/(w/2);if(e>.97)continue;cx.globalAlpha=Math.min(1,(1-e)*3);tx(s,x,a%90?19:21,(a%90?'600 13px ':'600 18px ')+'Mukta,sans-serif',a===0?'#f2ad35':'#f4e6bf')}
    cx.globalAlpha=1;cx.fillStyle='#f4e6bf';cx.beginPath();cx.moveTo(w/2-5,h);cx.lineTo(w/2+5,h);cx.lineTo(w/2,h-6);cx.fill();
    if(g){const dx=g.pos[0]-P.pos.x,dz=g.pos[1]-P.pos.z,a=(Math.atan2(dx,-dz)*180/Math.PI+360)%360,x=Math.min(w-26,Math.max(26,X(a)));cx.fillStyle='#f2ad35';cx.strokeStyle='rgba(12,36,29,.8)';cx.lineWidth=3;cx.beginPath();cx.moveTo(x,24);cx.lineTo(x+5,29);cx.lineTo(x,34);cx.lineTo(x-5,29);cx.closePath();cx.stroke();cx.fill();tx(metres(Math.hypot(dx,dz)),x+(x>w-60?-26:26),34,'600 13px Mukta,sans-serif','#f2ad35')}}
  let mt=0;W.onUpdate(dt=>{if(U.inMenu||U.photo)return;compass();mt+=dt;if(mt>.05){mt=0;if(settings.mini!=='off')U.drawMini?.()}});
  /** The compass sits in the middle of the free strip between the name sign and the buttons, or stays away when that strip is too narrow. */
  const fitTop=U.fitTop=()=>{const sr=sign.offsetWidth?sign.getBoundingClientRect():null;hud.style.setProperty('--topy',Math.round(sr&&(innerWidth<=620||innerWidth/2-285<sr.right)?Math.max(sr.bottom,innerWidth<=620?mm.getBoundingClientRect().bottom:0)+8:56)+'px');if(innerWidth<=620||!settings.compass){compBox.hidden=true;return}const l=sign.offsetWidth?sign.getBoundingClientRect().right:mm.hidden?14:mm.getBoundingClientRect().right,r=btns.getBoundingClientRect().left;if(!r)return;const a=Math.max(l,170)+14,b=r-14,w=204;if(b-a<w){compBox.hidden=true;return}compBox.hidden=false;const c=Math.min(b-w/2,Math.max(a+w/2,innerWidth/2));compBox.style.left=Math.round(c)+'px'};
  addEventListener('resize',fitTop);new ResizeObserver(fitTop).observe(btns);new ResizeObserver(fitTop).observe(sign);
  U.applyHud=()=>{mm.hidden=settings.mini==='off';sign.style.marginLeft=settings.mini==='off'?'0':'';fitTop()};
  U.applyHud();

  // sensitivity and invert, applied to the shared input each frame
  {const poll=I.poll;I.poll=()=>{const r=poll();const s=settings.sens*(W.camera.fov/58);I.lx*=s;I.ly*=s*(settings.invert?-1:1);return r}}
  // the core resets the lens on every resize
  const fov=U.fov=()=>{const c=W.camera;c.fov=settings.fov||(innerWidth<innerHeight?70:58);c.updateProjectionMatrix()};addEventListener('resize',()=>{if(!U.photo)fov();lastYaw=9});
  let fps=0;W.on('frame',dt=>{if(dt>0)fps+=(1/dt-fps)*.06});U.fps=()=>fps;

  U.views.settings=()=>settingsView(W);
  U.views.credits=()=>import('./u_menu.js').then(m=>m.credits(W));
  makeMenu(W);
  W.on('ready',()=>{applySettings(W);if(settings.mute)U.mute(true);
    // open doors for people who cannot use the pointer: Tab from the world reaches the buttons
    addEventListener('keydown',e=>{if(e.key==='Tab'&&!stack.length&&!U.inMenu&&!U.photo&&document.activeElement===W.renderer.domElement&&!P.mode){e.preventDefault();e.stopImmediatePropagation();bPl.focus()}},true);
    btns.addEventListener('keydown',e=>{if(e.key==='Tab'){const f=[...btns.querySelectorAll('button')],i=f.indexOf(e.target),n=f[i+(e.shiftKey?-1:1)];e.preventDefault();e.stopPropagation();n?n.focus():focusWorld()}else if(e.key==='Enter'||e.key===' ')e.stopPropagation()})});
}
