// Campus Radio: songs in the background. Stations that fit the hour, the weather and riding, plus your own songs from this device (they never leave it).
// W.radio: next(), prev(), toggle(), station(id), duck(key,k) lowers the music while something else has the ear (k 0..1, null ends it), now.
import {el,btn,icon,slider,store,clear} from './u_dom.js';
const L='Open Lo-Fi',Z='Wildfire Games, from 0 A.D.',O='MANIT World original';
const S=(f,t,a=L)=>({f,t,a});
export const STATIONS=[
  {id:'auto',n:'Fits the moment',d:'Follows the hour, the rain and your ride'},
  {id:'chai',n:'Chai break',d:'Easy beats for the day',l:[S('first-coffee-thoughts','First Coffee Thoughts'),S('glow-on-the-overpass','Glow on the Overpass'),S('soft-gold-sky','Soft Gold Sky'),S('sunset-offbeat','Sunset Offbeat'),S('porchlight-golden-hour','Porchlight Golden Hour')]},
  {id:'desi',n:'Desi evening',d:'Flute, strings and hand drums',l:[S('karmic-confluence','Karmic Confluence',Z),S('eastern-dreams','Eastern Dreams',Z),S('an-old-warhorse-goes-to-pasture','An Old Warhorse Goes to Pasture',Z),S('land-between-the-two-seas','Land between the Two Seas',Z)]},
  {id:'night',n:'Night before submission',d:'For one more sheet and one more chai',l:[S('2-am-debug-loop','2 AM Debug Loop'),S('rooftop-static-dreams','Rooftop Static Dreams'),S('stacks-of-quiet-hours','Stacks of Quiet Hours'),S('last-train-home','Last Train Home')]},
  {id:'rain',n:'Baarish',d:'Best with the rain switched on',l:[S('after-school-rain','After School Rain'),S('sidewalk-puddles','Sidewalk Puddles'),S('petals-after-rain','Petals after Rain')]},
  {id:'dawn',n:'Subah',d:'Mist, birds and nobody around',l:[S('misty-mountain-sunrise','Misty Mountain Sunrise'),S('bells-before-sunrise','Bells before Sunrise')]},
  {id:'ride',n:'Long ride',d:'For the scooter and the lake road',l:[S('cassette-basement-bounce','Cassette Basement Bounce'),S('smoke-in-the-orange-sky','Smoke in the Orange Sky'),S('warm-mile-markers','Warm Mile Markers'),S('roller-rink-reverie','Roller Rink Reverie')]},
  {id:'fest',n:'Fest anthems',d:'Made for the MAFFICK stage',l:[S('tarang','Tarang, DJ night',O),S('dhoop','Dhoop, band night',O)]},
  {id:'mine',n:'My songs',d:'From this device only',l:[]}];
const by=Object.fromEntries(STATIONS.map(s=>[s.id,s]));
// ---- the visitor's own files are kept in this browser
const db=()=>new Promise((ok,no)=>{try{const r=indexedDB.open('manit',1);r.onupgradeneeded=()=>r.result.createObjectStore('songs',{autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});
const tx=async(m,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('songs',m),s=t.objectStore('songs'),r=f(s);t.oncomplete=()=>{ok(r?.result);d.close()};t.onerror=()=>{no(t.error);d.close()}})};
export default async function build(W){
  const U=W.ui,s=U.settings,P=W.player,test=!!W.test;
  if(s.music===undefined)s.music=.42;if(s.musicOn===undefined)s.musicOn=true;if(!by[s.station])s.station='auto';
  const A=[0,1].map(()=>{const a=new Audio();a.preload='auto';a.level=0;a.want=0;return a});let cur=0,live=false,now=null,fails=0,order=[],pos=-1,from='',last=0;
  const ducks=new Map();const listeners=new Set(),tell=()=>{for(const f of listeners)f()};
  const auto=()=>{const h=W.time.h;if((W.weather?.rain||0)>.3)return'rain';if(W.moto?.riding||P.mode?.name==='cab')return'ride';return h>=5&&h<8.5?'dawn':h<16.5&&h>=8.5?'chai':h>=16.5&&h<20.5?'desi':'night'};
  const pool=()=>{let id=s.station==='auto'?auto():s.station;if(!by[id].l.length)id='chai';return id};
  const shuffled=l=>{const o=[...l];for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}if(o.length>1&&o[0]===now)o.push(o.shift());return o};
  function pick(step=1){const id=pool();if(id!==from||!order.length||pos+step>=order.length){from=id;order=shuffled(by[id].l);pos=0}else pos=Math.max(0,pos+step);return order[pos]}
  /** start a song; the old one fades away under it */
  function start(t,quick){if(!t||test)return;now=t;const a=A[cur^=1],b=A[cur^1];b.want=0;b.fade=quick?.25:2.2;a.want=1;a.level=quick?.3:0;a.fade=quick?.3:1.4;a.song=t;a.retry=0;a.src=t.url||'music/'+t.f+'.mp3';live=true;last=W.elapsed;
    a.play().then(()=>{fails=0;if(U.root&&!U.inMenu)U.toast(t.t+(t.a?'  ·  '+t.a:''),{icon:'music',ms:3200})}).catch(e=>{if(e?.name==='NotAllowedError'){live=false;tell()}});tell()}
  for(const a of A){a.addEventListener('ended',()=>{if(a===A[cur]&&s.musicOn)start(pick())});a.addEventListener('timeupdate',()=>{if(a===A[cur]&&a.duration>20&&a.duration-a.currentTime<1.6&&s.musicOn&&a.want){a.want=0;a.fade=1.6}});
    a.addEventListener('error',async()=>{if(a!==A[cur]||!a.song||!a.src)return;if(!a.retry&&!a.song.url){a.retry=1;try{const r=await fetch('music/'+a.song.f+'.mp3');if(!r.ok)throw 0;const u=URL.createObjectURL(await r.blob());if(a!==A[cur])return;a.src=u;await a.play();return}catch{}}if(++fails<4)start(pick());else{live=false;tell();U.toast('The songs could not be loaded. Check the connection, then press play again.')}})}
  const gain=()=>{let k=1;for(const v of ducks.values())k=Math.min(k,v);return(s.mute?0:1)*(s.vol??.8)*(s.music??.42)*k};
  let g=0;W.onUpdate(dt=>{const G=gain();g+=(G-g)*Math.min(1,dt*3);for(const a of A){if(!a.song)continue;a.level+=Math.sign(a.want-a.level)*Math.min(Math.abs(a.want-a.level),dt/(a.fade||1.5));const v=Math.min(1,Math.max(0,a.level*g));if(Math.abs(a.volume-v)>.002)a.volume=v;if(!a.want&&a.level<=.001&&!a.paused&&a!==A[cur])a.pause()}});
  const R=W.radio={get now(){return live&&s.musicOn?now:null},get on(){return s.musicOn},auto,
    next(){s.musicOn=true;U.saveSettings();start(pick(1),true)},prev(){const a=A[cur];if(a.currentTime>4){a.currentTime=0;return}s.musicOn=true;U.saveSettings();start(pick(-1),true)},
    play(t){s.musicOn=true;U.saveSettings();start(t,true)},
    toggle(v=!(s.musicOn&&live&&!A[cur].paused)){s.musicOn=v;U.saveSettings();const a=A[cur];if(v){if(now&&a.song===now&&a.paused&&live){a.want=1;a.fade=.5;a.play().catch(()=>{})}else start(now||pick(1),true)}else for(const b of A){b.want=0;b.level=0;b.pause()}tell()},
    station(id){s.station=id;s.musicOn=true;from='';U.saveSettings();start(pick(1),true)},duck(k,v){if(v===null||v===undefined||v>=1)ducks.delete(k);else ducks.set(k,Math.max(0,v))},
    /** the element that plays now, for lights that follow a song */
    get el(){return A[cur]}};
  // what else has the ear: a conversation, an activity with its own tune, riding with the engine on
  const own=/^(jam|maffick|garba|antakshari|diwali|fest|function|temple)$/;
  W.onUpdate(()=>{R.duck('talk',W.talk?.active?.3:null);R.duck('fun',W.fun?.active?(own.test(W.fun.active.def?.id||P.mode?.name||'')?0:.35):null);R.duck('mode',own.test(P.mode?.name||'')?0:/library|class/.test(P.mode?.name||'')?.3:null);
    // the hour or the weather changed a lot since this song began: let the next one come a little earlier
    if(s.station==='auto'&&s.musicOn&&live&&from&&auto()!==from&&W.elapsed-last>40&&(auto()==='rain'||auto()==='ride'||from==='ride')){start(pick(1))}},{every:.5});
  document.addEventListener('visibilitychange',()=>{const a=A[cur];if(document.hidden){a.hid=!a.paused;for(const b of A)b.pause()}else if(a.hid&&s.musicOn)a.play().catch(()=>{})});
  W.on('enter',()=>{if(s.musicOn&&!live)start(pick(1))});
  addEventListener('pointerdown',()=>{if(s.musicOn&&!live&&!U.inMenu&&fails<4)start(now||pick(1))},{passive:true});
  // ---- own songs
  const mine=by.mine;const nice=n=>String(n).replace(/\.[a-z0-9]{2,5}$/i,'').replace(/[_]+/g,' ').slice(0,80);
  const load=async()=>{try{const v=await tx('readonly',o=>o.getAll()),k=await tx('readonly',o=>o.getAllKeys());for(const t of mine.l)t.url&&t!==now&&URL.revokeObjectURL(t.url);mine.l=(v||[]).map((q,i)=>({t:q.n,a:'My songs',key:k[i],url:URL.createObjectURL(q.b)}))}catch{}tell()};load();
  async function addFiles(files){const F=[...files].filter(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(f.name)).slice(0,60);if(!F.length){U.toast('Choose audio files, for example MP3 or M4A.');return}let kept=true;
    try{for(const f of F)await tx('readwrite',o=>o.add({n:nice(f.name),b:f}));await load()}catch{kept=false;mine.l.push(...F.map(f=>({t:nice(f.name),a:'My songs',url:URL.createObjectURL(f)})))}
    U.toast(F.length+(F.length>1?' songs':' song')+(kept?' added. They stay in this browser.':' added for this visit.'),{kind:'good'});R.station('mine')}
  const drop=async t=>{if(t.key!==undefined)try{await tx('readwrite',o=>o.delete(t.key))}catch{}mine.l=mine.l.filter(q=>q!==t);if(now===t)R.next();tell()};
  // ---- the panel
  const file=el('input',{type:'file',accept:'audio/*',multiple:true,style:{display:'none'},onchange(){addFiles(file.files);file.value=''}});
  U.views.music=()=>{let open=s.station==='auto'?null:s.station;
    const ti=el('h3.rd-t'),ar=el('p.rd-a'),bar=el('i'),play=btn('Play','play',()=>R.toggle(),'main'),list=el('div.rd-st');
    const st=(q,active)=>{const on=s.station===q.id,h=el('button.rd-s',{type:'button','aria-pressed':on,onclick(){open=q.id;if(q.id==='mine'&&!q.l.length){file.click();draw();return}R.station(q.id)}},el('b',q.n),el('small',q.id==='auto'&&active?q.d+'. Now: '+by[from]?.n:q.d));const e=[h];
      if(open===q.id&&q.l){const l=el('div.rd-l',q.l.map(t=>el('div.rd-r',el('button',{type:'button','aria-pressed':now===t,onclick(){if(s.station!==q.id){s.station=q.id}from=q.id;order=shuffled(q.l);order.splice(order.indexOf(t),1);order.unshift(t);pos=0;R.play(t)}},now===t?icon('music',16):null,el('span',t.t)),q.id==='mine'?el('button.x2',{type:'button','aria-label':'Remove '+t.t,title:'Remove',onclick:()=>drop(t)},icon('close',14)):null)));if(q.id==='mine')l.append(btn('Add songs from this device','plus',()=>file.click()));e.push(l)}return e};
    const draw=()=>{const n=R.now;ti.textContent=n?n.t:s.musicOn&&now?now.t:'Music is off';ar.textContent=n?n.a:'';clear(play).append(icon(n&&!A[cur].paused?'pause':'play'),el('span',n&&!A[cur].paused?'Pause':'Play'));clear(list);for(const q of STATIONS)list.append(...st(q,!!n))};
    const D=U.dialog({id:'music',hi:'कैंपस रेडियो',title:'Campus Radio',onClose(){listeners.delete(draw);clearInterval(tm)},body:el('div.stack',el('div.rd-now',ti,ar,el('div.rd-bar',bar),el('div.rd-c',btn(null,'prev',()=>R.prev(),'icon'),play,btn(null,'next',()=>R.next(),'icon'))),
      slider('Music volume',{min:0,max:1,step:.02,value:s.music,fmt:v=>Math.round(v*100)+'%',on(v){s.music=v;if(s.mute&&v>0)U.mute(false);U.saveSettings()}}),list,file,
      el('p.note','Songs from your device are played here and kept in this browser only. They are not uploaded, and friends who walk with you do not hear them.'))});
    const [pv,,nx]=D.el.querySelectorAll('.rd-c button');pv.ariaLabel=pv.title='Previous song';nx.ariaLabel=nx.title='Next song';
    const tm=setInterval(()=>{const a=A[cur];bar.style.width=(a.duration?a.currentTime/a.duration*100:0)+'%'},400);listeners.add(draw);draw()};
  W.on('key',c=>{if(c==='KeyN'&&!U.stack.length&&!U.inMenu&&!U.photo)R.next()});
}
