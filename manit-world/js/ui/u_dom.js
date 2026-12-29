// Small DOM helpers shared by the interface files. Text always goes in as text nodes, so names from other people can never become markup.
import {icon} from './u_icons.js';
export{icon};
/** el('div.card#id',{onclick,title,ariaLabel,'data-x':1},'text',node,[more]) */
export function el(sel,props,...kids){const m=sel.match(/^([a-z0-9]+)?/i)[1]||'div',e=document.createElement(m);const cl=[...sel.matchAll(/\.([\w-]+)/g)].map(x=>x[1]);if(cl.length)e.className=cl.join(' ');const id=sel.match(/#([\w-]+)/);if(id)e.id=id[1];
  if(props&&(props.nodeType||typeof props!=='object'||Array.isArray(props))){kids.unshift(props);props=null}
  for(const k in props||{}){const v=props[k];if(v===undefined||v===null)continue;if(k.startsWith('aria-')){e.setAttribute(k,String(v));continue}if(v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='style'&&typeof v==='object')for(const s in v)s.startsWith('--')?e.style.setProperty(s,v[s]):e.style[s]=v[s];else if(k==='class')e.className+=(e.className?' ':'')+v;else if(k.includes('-')||k==='role'||k==='for'||k==='lang'||k==='list')e.setAttribute(k,v===true?'':v);else e[k]=v}
  add(e,kids);return e}
export function add(e,kids){for(const k of kids.flat(9)){if(k===null||k===undefined||k===false)continue;e.append(k.nodeType?k:String(k))}return e}
export const clear=e=>{while(e.firstChild)e.firstChild.remove();return e};
/** Button with an icon. */
export const btn=(label,ic,onclick,cls='')=>el('button.b'+(cls?'.'+cls.split(' ').join('.'):''),{type:'button',onclick},ic?icon(ic):null,label?el('span',label):null);
export const store={
  get(k,d){try{const v=localStorage.getItem('manit.'+k);return v===null?d:JSON.parse(v)}catch{return d}},
  set(k,v){try{localStorage.setItem('manit.'+k,JSON.stringify(v))}catch{}}};
export const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
export const safeUrl=u=>/^https?:\/\//i.test(String(u))?String(u):null;
export const plain=(s,n=200)=>(typeof s==='string'?s.slice(0,n*4):typeof s==='number'?String(s):'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
export const num=(v,lo,hi,d=0)=>{return typeof v==='number'&&Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d};
export const metres=d=>d<950?Math.round(d/10)*10+' m':(d/1000).toFixed(1)+' km';
/** Range input with a live value. */
export function slider(label,{min,max,step=.01,value,fmt=v=>v,on,id}){const out=el('output',fmt(value)),i=el('input',{type:'range',min,max,step,value,id,'aria-label':label});const paint=()=>i.style.setProperty('--f',((i.value-min)/(max-min)*100)+'%');paint();i.addEventListener('input',()=>{paint();out.textContent=fmt(+i.value);on(+i.value)});const e=el('label.sl',el('span.sl-h',el('span',label),out),i);e.set=v=>{i.value=v;paint();out.textContent=fmt(+i.value)};e.input=i;return e}
/** Row of choices; returns an element with set(value). options: [value,label,icon?] */
export function seg(label,options,value,on,cls=''){const bs=options.map(([v,t,ic])=>el('button',{type:'button',role:'radio',onclick(){e.set(v);on(v)}},ic?icon(ic,20):null,el('span',t)));const e=el('div.seg'+(cls?'.'+cls:''),{role:'radiogroup','aria-label':label},bs);e.set=v=>{bs.forEach((b,i)=>{const s=options[i][0]===v;b.setAttribute('aria-checked',s);b.tabIndex=s||(!i&&!options.some(o=>o[0]===v))?0:-1});e.value=v};
  e.addEventListener('keydown',k=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[k.key];if(!d)return;k.preventDefault();k.stopPropagation();const i=options.findIndex(o=>o[0]===e.value),n=(i+d+options.length)%options.length;e.set(options[n][0]);on(options[n][0]);bs[n].focus()});e.set(value);return e}
export function toggle(label,value,on,sub){const b=el('button.tg',{type:'button',role:'switch',onclick(){e.set(!e.value);on(e.value)}},el('span.tg-t',label,sub?el('small',sub):null),el('span.tg-k'));const e=b;e.set=v=>{e.value=!!v;b.setAttribute('aria-checked',!!v)};e.set(value);return e}
/** Key names inside a sentence become key caps. */
export function keyed(text){const out=[];String(text).split(/(\b(?:Space|Esc|Escape|Enter|Shift|Tab|WASD|Arrow keys|Arrows|Drag|Click|Tap)\b|\b[A-Z](?=\s*(?:to|for|:|\/|,|or|and|key|again)\b|\s*[:\/]|\s+[A-Z]\b(?!\w)))/).forEach((s,i)=>{if(s)out.push(i%2?el('kbd',s==='Escape'?'Esc':s):s)});return out}
