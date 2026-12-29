// Keyboard, mouse and touch turned into one state object: move x/y (-1..1), run, jump, look dx/dy, zoom, pressed keys.
export function makeInput(W,el){
  const down=new Set(),hit=new Set(),I={mx:0,my:0,run:false,jump:false,lx:0,ly:0,zoom:0,enabled:true,touch:matchMedia('(pointer:coarse)').matches,stick:{x:0,y:0},btn:{run:false,jump:false},
    down:k=>down.has(k),/** true once per press */hit(k){if(hit.has(k)){hit.delete(k);return true}return false},press(k){hit.add(k)},
    poll(){let x=0,y=0;if(I.enabled){if(down.has('KeyA')||down.has('ArrowLeft'))x--;if(down.has('KeyD')||down.has('ArrowRight'))x++;if(down.has('KeyW')||down.has('ArrowUp'))y++;if(down.has('KeyS')||down.has('ArrowDown'))y--;x+=I.stick.x;y+=I.stick.y;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}}I.mx=x;I.my=y;I.run=I.enabled&&(down.has('ShiftLeft')||down.has('ShiftRight')||I.btn.run||dbl);I.jump=I.enabled&&(down.has('Space')||I.btn.jump);if(y<=0)dbl=false;return I},
    endFrame(){I.lx=I.ly=I.zoom=0;hit.clear()}};
  let last=0,dbl=false;
  addEventListener('keydown',e=>{if(e.target.closest?.('input,textarea,select'))return;if(e.ctrlKey||e.metaKey||e.altKey)return;if(/^(Space|Arrow|Tab)/.test(e.code)&&I.enabled&&!(e.target.closest?.('button,[role=dialog]')&&e.code!=='Space'))e.preventDefault();if(e.repeat)return;down.add(e.code);hit.add(e.code);if(e.code==='KeyW'){const t=performance.now();if(t-last<280)dbl=true;last=t}W.emit('key',e.code)});
  addEventListener('keyup',e=>down.delete(e.code));addEventListener('blur',()=>{down.clear();dbl=false});
  let drag=null;const pts=new Map();
  el.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);drag=e.pointerId;try{el.setPointerCapture(e.pointerId)}catch{}W.emit('pointer',{type:'down',x:e.clientX,y:e.clientY,button:e.button})});
  el.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(pts.size===2){const o=[...pts].find(q=>q[0]!==e.pointerId)[1];const a=Math.hypot(p[0]-o[0],p[1]-o[1]),b=Math.hypot(e.clientX-o[0],e.clientY-o[1]);I.zoom+=(a-b)*.02}else{const k=e.pointerType==='touch'?.0065:.0042;I.lx+=dx*k;I.ly+=dy*k}p[0]=e.clientX;p[1]=e.clientY});
  const up=e=>{pts.delete(e.pointerId);W.emit('pointer',{type:'up',x:e.clientX,y:e.clientY,button:e.button})};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();I.zoom+=Math.sign(e.deltaY)*.6},{passive:false});el.addEventListener('contextmenu',e=>e.preventDefault());
  return I}
