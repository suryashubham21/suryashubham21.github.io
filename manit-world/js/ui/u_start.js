// Runs before everything else: feeds the loading drawing and explains itself if the world cannot open.
import {W} from '../core/world.js';
const $=s=>document.querySelector(s),st=$('#start');
let p=0;
export function progress(f,t){p=Math.max(p,Math.min(1,f));if(!st)return;st.style.setProperty('--p',(p*100).toFixed(1)+'%');const b=$('#ld-bar'),l=$('#ld-text'),n=$('#ld-pct');if(b)b.setAttribute('aria-valuenow',Math.round(p*100));if(l&&t)l.textContent=t;if(n)n.textContent=Math.round(p*100)+'%'}
W.on('progress',({f,t})=>progress(f,t));
// If the interface module itself fails, do not leave people behind the drawing.
W.on('ready',()=>setTimeout(()=>{if(st?.classList.contains('loading')){st.remove();if(W.input)W.input.enabled=true}},1500));
export function failed(e){console.error('MANIT World could not start:',e);if(!st)return;st.classList.add('failed');const l=$('#ld-text'),n=$('#ld-pct');if(n)n.textContent='';
  const gl=(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2'))}catch{return false}})();
  if(l)l.textContent=gl?'The campus could not be loaded. Check your connection, then reload the page.':'This browser has 3D graphics (WebGL 2) switched off. Turn on hardware acceleration in its settings, or open the page in a recent Chrome, Edge, Firefox or Safari.'}
