// Keeps walking smooth: measures real frame times and, when the graphics card cannot keep up, lowers the inner resolution step by step,
// then the picture quality (only if nobody chose it by hand). Goes one step up again when there is plenty of room.
export default async function build(W){if(W.test)return;const U=W.ui,R=W.renderer,ST=[1,.86,.74,.63,.54],LV=['low','med','high','ultra'],base=()=>Math.min(devicePixelRatio||1,{ultra:1.75,high:1.5,med:1.15}[W.quality]||.9);let k=0,last=0,n=0,sum=0,t0=0,good=0,floor=0,since=0,on=false;
  const set=i=>{k=i;R.setPixelRatio(Math.max(.45,base()*ST[k]));W.resize?.()};W.on('enter',()=>{on=true;t0=performance.now()+7000;n=sum=0});W.on('quality',()=>{k=0;floor=0;set(0);t0=performance.now()+4000;n=sum=0});
  W.on('frame',()=>{const t=performance.now(),d=t-last;last=t;if(!on||document.hidden||t<t0||d>600||U.inMenu||U.photo)return;n++;sum+=d;if(sum<2600)return;const fps=1000*n/sum;n=sum=0;since++;
    if(fps<27){good=0;if(k<ST.length-1){floor=Math.max(floor,k);set(k+1);t0=t+900}else if(fps<21){const i=LV.indexOf(W.quality);let own=false;try{own=!!localStorage.getItem('manit.quality')}catch{}if(i>0&&!own){W.setQuality?.(LV[i-1],{save:false});U.toast('Picture quality is now '+({low:'Low',med:'Medium',high:'High'}[LV[i-1]])+', so that walking stays smooth. You can change it in Settings.',{ms:6000})}}}
    else if(fps>54&&k>0){if(++good>3&&k-1>floor-1&&since>8){good=0;set(k-1);t0=t+900}}else good=0});
  W.speed={get scale(){return ST[k]}}}
