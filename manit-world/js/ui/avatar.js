// Your avatar: a turning figure on a plinth beside the choices. Choices come from W.people.options (life/people.js).
import * as THREE from 'three';
import {el,clear,btn,icon,store,plain,seg,slider,toggle} from './u_dom.js';
const isCol=v=>typeof v==='number'||/^#[0-9a-f]{3,8}$/i.test(String(v)),css=v=>typeof v==='number'?'#'+v.toString(16).padStart(6,'0'):String(v);
const words=k=>{const s=String(k).replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' ').toLowerCase();return s[0].toUpperCase()+s.slice(1)};
/** W.people.options as one plain list. Also copes with {hair:[...]} style lists. */
export function normal(o){if(!o)return[];const L=Array.isArray(o)?o.map(q=>[q.key??q.id??q.name,q]):Object.entries(o);return L.map(([key,q])=>{if(!q||typeof q==='function')return null;const label=q.label??words(key),when=q.when;let v=Array.isArray(q)?q:q.choices??q.options??q.values;if(q.type==='toggle'||(!v&&typeof q.min!=='number'))return{key,label,when,flag:true};if(!v)return{key,label,when,min:q.min,max:q.max,step:q.step||.01,unit:q.unit||''};
  return{key,label,when,color:q.type==='color',vals:v.map((x,i)=>x&&typeof x==='object'?{value:x.v??x.value??x.id??i,label:x.label??words(x.v??x.id??i)}:{value:x,label:isCol(x)?css(x):words(x)})}}).filter(Boolean)}
/** Keep only what the editor itself could have produced. Used for looks that arrive from other people. */
export function cleanLook(raw,opts,def={}){const o={...def};if(!raw||typeof raw!=='object')return o;for(const q of opts){const v=raw[q.key];if(v===undefined)continue;if(q.flag)o[q.key]=v===true;else if(q.vals){const f=q.vals.find(x=>x.value===v);if(f)o[q.key]=f.value}else{const n=v;if(typeof n==='number'&&Number.isFinite(n))o[q.key]=Math.min(q.max,Math.max(q.min,n))}}return o}
const TABS=[['Person',['model','height','skinTone']],['Head',['hairTint','glasses']],['Clothes',['topTint','botTint']],['Extras',null]];
export default async function build(W){const U=W.ui,P=W.player;if(!U.dialog)return;let look=store.get('look',null),name=plain(store.get('name',''),24);
  U.me={get name(){return name||'Student'},get typed(){return name},set name(v){name=plain(v,24);store.set('name',name)},get look(){return look||W.people.defaults||{}}};
  const make=l=>W.people.create({...l});
  const apply=()=>{try{const old=P.avatar;P.setAvatar(make(U.me.look));old?.dispose?.();W.emit('look',look)}catch(e){console.error('avatar',e)}};
  W.on('ready',()=>{if(look)apply()});
  U.views.avatar=()=>{const opts=normal(W.people.options),R=W.renderer;let cur={...(W.people.defaults||{}),...(look||{})},tab='Person';
    // preview scene, drawn into the open left part of the window by the world's own renderer
    const S=new THREE.Scene();S.background=new THREE.Color('#1a4638');S.add(new THREE.HemisphereLight('#fff3da','#38584a',2.1));const key=new THREE.DirectionalLight('#fff0d2',3.1);key.position.set(2.5,4,3.5);S.add(key);const rim=new THREE.DirectionalLight('#bfe0ff',1.6);rim.position.set(-3,3,-3);S.add(rim);
    const disc=(r,y,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.09,56),new THREE.MeshStandardMaterial({color:c,roughness:.85}));m.position.y=y;S.add(m);return m};disc(.62,-.045,'#efe0b2');disc(.78,-.135,'#a03f2b');const shade=new THREE.Mesh(new THREE.CircleGeometry(.33,40),new THREE.MeshBasicMaterial({color:'#3b2d14',transparent:true,opacity:.28,depthWrite:false}));shade.rotation.x=-Math.PI/2;shade.position.y=.004;S.add(shade);
    const cam=new THREE.PerspectiveCamera(30,1,.1,30);let fig=null,turn=.35,spin=true,drag=null,anim='idle',zoom=0;
    const rebuild=()=>{try{const f=make(cur);if(fig){S.remove(fig.object);fig.dispose?.()}fig=f;fig.object.position.set(0,0,0);fig.object.traverse?.(m=>{m.frustumCulled=false});S.add(fig.object);fig.setAnim(anim,1.4)}catch(e){console.error('avatar preview',e)}};
    const stage=el('div.av-stage',{onpointerdown(e){drag=[e.clientX,e.clientY];spin=false;try{stage.setPointerCapture(e.pointerId)}catch{}},onpointermove(e){if(!drag)return;turn+=(e.clientX-drag[0])*.011;zoom=Math.max(0,Math.min(1,zoom+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]},onpointerup(){drag=null},onpointercancel(){drag=null},onwheel(e){zoom=Math.max(0,Math.min(1,zoom-Math.sign(e.deltaY)*.12))}},el('p.hintline','Drag to turn, scroll to come closer'));
    const body=el('div.av-scroll'),nm=el('input.in',{id:'av-name',maxLength:24,placeholder:'What friends will see',value:name,autocomplete:'off',autocapitalize:'words'});
    const shown=o=>!o.when||Object.entries(o.when).every(([k,v])=>[].concat(v).includes(cur[k])),known=TABS.flatMap(t=>t[1]||[]);
    const tabs=seg('Part',TABS.map(([t])=>[t,t]),tab,v=>{tab=v;zoom=v==='Head'?1:0;body.scrollTop=0;controls()});
    const change=(k,v,again)=>{cur[k]=v;rebuild();if(again||opts.some(o=>o.when?.[k])){const y=body.scrollTop;controls();body.scrollTop=y}};
    const controls=()=>{const list=TABS.find(t=>t[0]===tab)[1];clear(body);if(tab==='Person')body.append(el('label',el('span.lab','Name'),nm));
      for(const o of opts){if(list?!list.includes(o.key):known.includes(o.key))continue;if(!shown(o))continue;
        if(o.flag){body.append(toggle(o.label,!!cur[o.key],v=>change(o.key,v)));continue}
        if(!o.vals){const s=slider(o.label,{min:o.min,max:o.max,step:o.step,value:cur[o.key]??(o.min+o.max)/2,fmt:v=>(o.step<.1?v.toFixed(2):v)+(o.unit?' '+o.unit:''),on:v=>change(o.key,v)});body.append(s);continue}
        const bs=o.vals.map(v=>el('button'+(o.color?'.sw':''),{type:'button',role:'radio','aria-checked':cur[o.key]===v.value,'aria-label':o.color?v.label:null,title:o.color?v.label:null,style:o.color?{'--c':css(v.value)}:null,onclick(){bs.forEach(b=>b.setAttribute('aria-checked',b===this));name2.textContent=o.color?v.label:'';change(o.key,v.value)}},o.color?null:v.label)),name2=el('small',o.color?o.vals.find(v=>v.value===cur[o.key])?.label||'':'');
        body.append(el('div',{role:'radiogroup','aria-label':o.label},el('span.lab',o.label,' ',name2),el('div.'+(o.color?'sws':'pick'),bs)))}
      if(!opts.length)body.append(el('p.note','Clothes and colours are not available in this version. Your name still works.'))};
    const rnd=()=>{const def=W.people.defaults||{};cur=W.people.random?cleanLook({...def,...W.people.random(Math.random)},opts,def):cur;rebuild();controls()};
    rebuild();controls();let clock=performance.now(),off;
    const D=U.dialog({id:'avatar',kind:'full',label:'Your avatar',bare:true,noX:true,keys:false,body:el('div.avd',stage,el('div.av-side',el('header',el('p.hi',{lang:'hi'},'आपका रूप'),el('h2','Your avatar')),el('div.av-tabs',tabs),body,el('footer',btn('Save','check',()=>{look={...cur};store.set('look',look);U.me.name=nm.value;apply();D.close();U.toast('Your avatar is saved',{kind:'good'})},'main'),el('button.b.icon.quiet',{type:'button','aria-label':'Surprise me',title:'Surprise me',onclick:rnd},icon('dice')),el('button.b.quiet',{type:'button',onclick:()=>D.close()},'Cancel')))),onClose(){off();R.setScissorTest(false);fig?.dispose?.();document.body.classList.remove('see')}});
    D.veil.classList.add('see');document.body.classList.add('see');
    off=W.on('frame',()=>{const now=performance.now(),dt=Math.min(.05,(now-clock)/1000);clock=now;if(!fig)return;if(spin&&U.motion())turn+=dt*.35;fig.object.rotation.y=turn;fig.update?.(dt);const b=stage.getBoundingClientRect(),H=innerHeight;if(b.width<2)return;cam.aspect=b.width/b.height;const tall=Math.min(1,cam.aspect/.62);const dist=(3.95-zoom*2.350)/Math.max(.72,tall),y=.83+zoom*.66;cam.position.set(0,y+.32-zoom*.26,dist);cam.lookAt(0,y,0);cam.updateProjectionMatrix();
      const pv=new THREE.Vector4(),ps=new THREE.Vector4(),st=R.getScissorTest(),ac=R.autoClear;R.getViewport(pv);R.getScissor(ps);R.setRenderTarget(null);R.autoClear=true;R.setScissorTest(true);R.setScissor(b.left,H-b.bottom,b.width,b.height);R.setViewport(b.left,H-b.bottom,b.width,b.height);R.render(S,cam);R.setViewport(pv);R.setScissor(ps);R.setScissorTest(st);R.autoClear=ac});
  };
}
