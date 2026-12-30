// Places, things to do, cards about what is near, and the logbook.
import {el,add,clear,btn,icon,metres,store} from './u_dom.js';
import {CATS,catOf,hindi} from './u_known.js';
export default async function build(W){const U=W.ui,P=W.player;if(!U.dialog)return;
  const log=Object.assign({places:{},acts:{},more:{}},store.get('log',{})),save=()=>store.set('log',log);U.log=log;
  const day=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const nice=s=>{const d=new Date(s+'T12:00');return isNaN(d)?'':d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})};
  const dist=p=>Math.hypot((p.length>2?p[0]:p[0])-P.pos.x,(p.length>2?p[2]:p[1])-P.pos.z);
  const info=p=>({title:p.name,hi:hindi(p.name,p),text:p.text,facts:p.facts,src:p.src});
  const sorted=l=>[...l].sort((a,b)=>String(a.name||a.title).localeCompare(String(b.name||b.title),'en',{numeric:true}));

  // ---- list of places ----
  let how='type';
  U.views.places=()=>{let cat=null;const q=el('input.in',{type:'search',id:'place-find',placeholder:'Find a place',autocomplete:'off','aria-label':'Find a place',oninput:()=>fill()}),list=el('div.rows'),all=()=>U.where.all().filter(l=>l.place||l.known);
    const cats=Object.entries(CATS).filter(([c])=>all().some(l=>l.cat===c)),chips=el('div.chips.plain',cats.map(([c,[t]])=>el('button.chip',{type:'button','aria-pressed':false,'data-c':c,onclick(){cat=cat===c?null:c;for(const b of chips.children)b.setAttribute('aria-pressed',b.dataset.c===cat);fill()}},t.replace(' and chai',''))));
    const row=l=>{const seen=log.places[l.place?.id];return el('div.pl',el('button',{type:'button',title:'Go to '+l.name,onclick:()=>U.travel({...(l.place||{}),pos:l.pos,name:l.name,face:l.place?.face??l.face})},el('span.dot',{style:{background:CATS[l.cat][2]}},icon(l.cat,21)),el('span',el('b',l.name),l.hi?el('small',{lang:'hi'},l.hi):null),el('span.d',seen?el('span.ok','Visited '):null,metres(dist(l.pos)))),
      el('button.more',{type:'button','aria-label':'Show '+l.name+' on the map',title:'Show on the map',onclick(){D.close();U.show('map',l)}},icon('map',20)))};
    function fill(){const t=q.value.trim().toLowerCase(),L=all().filter(l=>(!cat||l.cat===cat)&&(!t||(l.name+' '+l.hi+' '+(l.place?.text||'')).toLowerCase().includes(t)));clear(list);
      if(!L.length){list.append(el('p.note','No place matches. Try "hostel 4", "canteen" or "library".'));return}
      if(how==='near'){for(const l of L.sort((a,b)=>dist(a.pos)-dist(b.pos)))list.append(row(l));return}
      for(const[c,[t2,hi]]of cats){const G=sorted(L.filter(l=>l.cat===c));if(!G.length)continue;list.append(el('h3.gh',t2,el('span',{lang:'hi'},hi)));for(const l of G)list.append(row(l))}}
    const sort=el('div.seg',{role:'radiogroup','aria-label':'Order'},[['type','By kind'],['near','Nearest first']].map(([v,t])=>el('button',{type:'button',role:'radio','aria-checked':how===v,onclick(e){how=v;for(const b of sort.children)b.setAttribute('aria-checked',b===e.currentTarget);fill()}},t)));
    const D=U.dialog({id:'places',hi:'स्थान',title:'Places',sub:'Choose one to go there at once.',body:el('div',el('div.search',icon('search',20),q),chips,sort,list)});fill()};

  // ---- things to do ----
  const actKey=a=>typeof a==='string'?a:a?.id??a?.act??a?.name??a?.title;
  const BIG=['convocation','fest','garba','diwali','holi','fest-band','function','fest-gig','festdesk'];
  U.views.todo=()=>{const A=W.acts,done=A.filter(a=>log.acts[a.id]).length,by=sorted(A).sort((a,b)=>dist(a.pos)-dist(b.pos));const row=a=>el('div.pl',el('button',{type:'button',onclick:()=>U.travel({...a,exact:true})},el('span.dot',{style:{background:log.acts[a.id]?'#4b8a3f':'#8a3a28'}},icon(log.acts[a.id]?'check':a.icon||'todo',21)),el('span',el('b',a.title),a.sub?el('small',a.sub):null),el('span.d',metres(dist(a.pos)))));
    U.dialog({id:'todo',hi:'क्या करें',title:'Things to do',sub:A.length?`${done} of ${A.length} done. Choose one to go there.`:'',body:A.length?el('div',[['Festivals and big events',BIG.map(id=>A.find(a=>a.id===id)).filter(Boolean)],['Near you',by.filter(a=>!BIG.includes(a.id))]].filter(q=>q[1].length).map(([t,l])=>[el('h3',{style:{margin:'10px 0 4px'}},t),el('div.rows',l.map(row))])):el('p.note','No activities have been set up in this version. You can still walk everywhere, open the map and take photos.')})};

  // ---- logbook ----
  U.views.log=()=>{const L=sorted(W.places),n=L.filter(p=>log.places[p.id]).length,A=sorted(W.acts),m=A.filter(a=>log.acts[a.id]).length;const bar=v=>el('div.bar',el('i',{style:{width:Math.round(v*100)+'%'}}));
    const stamp=(got,cat,name,when,go,i,color)=>el('button.stamp'+(got?'.got':''),{type:'button',title:'Go to '+name,style:{'--c':color,'--r':((i*37)%17-8)+'deg'},onclick:go},el('i',icon(cat,30)),el('span',name),got&&when?el('small',nice(when)):null);
    U.dialog({id:'log',kind:'mid',wide:true,hi:'यात्रा पुस्तिका',title:'Logbook',sub:'Every place you walk to and everything you try gets a stamp.',body:el('div',
      el('div.tally',el('div',el('b',n,el('small',' of '+L.length)),el('p.note','places visited'),bar(L.length?n/L.length:0)),el('div',el('b',m,el('small',' of '+A.length)),el('p.note','things done'),bar(A.length?m/A.length:0))),
      ...Object.entries(CATS).map(([c,[t]])=>{const G=L.filter(p=>catOf(p.cat)===c);return G.length?[el('h3',t),el('div.stamps',G.map((p,i)=>stamp(log.places[p.id],c,p.name,log.places[p.id],()=>U.travel(p),i,CATS[c][2])))]:null}),
      A.length?[el('h3','Things to do'),el('div.stamps',A.map((a,i)=>stamp(log.acts[a.id],a.icon||'todo',a.title,log.acts[a.id]?.d||log.acts[a.id],()=>U.travel({...a,exact:true}),i+3,'#8a3a28')))]:null,
      Object.keys(log.more).length?[el('h3','Also tried'),el('div.stamps',Object.values(log.more).map((m,i)=>stamp(true,'check',m.t,m.d,()=>{},i+5,'#4b8a3f')))]:null,
      !L.length?el('p.note','Nothing to collect yet. Walk up to a building to begin.'):null)})};
  const did=e=>{const k=actKey(e);if(k===undefined||k===null)return;const a=W.acts.find(q=>q.id===k||q.title===k)||W.acts.find(q=>String(k).startsWith(q.id+'.')||String(k).startsWith(q.id+':')||String(q.id).startsWith(k+'.'));const id=a?.id;if(!a){const t=e?.title;if(t&&!log.more[k]){log.more[k]={t:String(t).slice(0,60),d:day()};save();U.toast('New in your logbook: '+t,{kind:'good'});W.audio.play('pencil')}return}if(log.acts[id])return;log.acts[id]=day();save();const n=W.acts.filter(q=>log.acts[q.id]).length;U.toast(`New in your logbook: ${a.title} (${n} of ${W.acts.length})`,{kind:'good'});W.audio.play('pencil')};
  W.on('did',did);

  // ---- arriving somewhere: card and stamp ----
  const shown=new Set();let still=0;
  W.onUpdate(dt=>{if(U.inMenu||U.photo||U.stack.length)return;let b=null,bd=1e9;for(const p of W.places){const d=dist(p.pos);if(d<(p.r||35)&&d<bd){bd=d;b=p}}
    if(!b){still=0;return}const near=bd<Math.min(b.r||35,32);if(near&&!log.places[b.id]){log.places[b.id]=day();save();W.emit('visit',b)}
    if(shown.has(b.id)||P.speed>7)return;still+=dt;if(still<.7)return;still=0;shown.add(b.id);if(U.settings.cards&&!P.mode)U.card(info(b))},{every:.35});
  W.on('teleport',()=>{still=0});
  U.placeCard=p=>U.card(info(p));
}
