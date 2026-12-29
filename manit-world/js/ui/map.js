// Campus map: one renderer draws the full map screen and, cached in a tile, the small round map.
import {el,add,clear,btn,icon,metres,store} from './u_dom.js';
import {iconPath} from './u_icons.js';
import {CATS,KEYTYPE,hindi} from './u_known.js';
import {inPoly,segDist,hash2} from '../core/util.js';
const C={out:'#dcd5b3',box:'#cbc29b',cityroad:'#ece5cb',land:'#c6d49b',land2:'#b7c98a',park:'#a9c877',tree:'#7fa95e',tree2:'#6d9a52',road:'#fffaf0',edge:'#b9ae88',path:'#e9deb9',park2:'#d5cfb8',water:'#7fb7c1',shore:'#d8cc9d',wave:'#a4d0d4',wall:'#8d6f4e',ink:'#1c2a22',housing:'#c3b38d',clay:'#c9805a',court:'#5d9a86',line:'#fdf8e6'};
const path=(P,p,close)=>{P.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)P.lineTo(p[i][0],p[i][1]);if(close)P.closePath()};
/** Builds every shape once, in metres. */
function shapes(W){const D=W.data.campus,S={type:{},roads:{},parks:new Path2D(),parking:new Path2D(),lake:new Path2D(),stream:new Path2D(),land:new Path2D(),city:new Path2D(),cityroad:new Path2D(),trees:[new Path2D(),new Path2D()],pitch:[],track:null,fence:new Path2D()};
  path(S.land,D.campus,true);
  const typeOf={};for(const l of W.ui.where.all())if(l.k)typeOf[l.k]=l.cat;
  for(const b of D.buildings){const t=KEYTYPE[b.k]||typeOf[b.k]||'housing',P=S.type[t]||(S.type[t]=new Path2D());path(P,b.p,true);for(const h of b.holes||[])path(P,h,true)}
  for(const r of D.roads){const c=/footway|path|steps/.test(r.cls)?'foot':/tertiary/.test(r.cls)?'main':/service/.test(r.cls)?'lane':'road';path(S.roads[c]||(S.roads[c]=new Path2D()),r.p)}
  for(const a of D.areas){const t=a.t;if(t.leisure==='park'||t.landuse==='grass')path(S.parks,a.p,true);else if(t.amenity==='parking')path(S.parking,a.p,true);else if(t.leisure==='track'){S.track=new Path2D();path(S.track,a.p,true)}else if(t.leisure==='pitch'||t.name==='tennis court'){const P=new Path2D();path(P,a.p,true);S.pitch.push({P,s:t.sport||'tennis',p:a.p})}else if(t.barrier==='fence'||t.barrier==='wall')path(S.fence,a.p)}
  for(const l of D.lakes)path(S.lake,l.p,true);for(const s of D.streams||[])path(S.stream,s.p);
  const Y=W.data.city;if(Y){for(const b of Y.boxes||[]){const p=Array.isArray(b)?b:b.p;try{if(Array.isArray(b)&&typeof b[0]==='number'){const[x,z,w,d,r=0]=b,c=Math.cos(r),s=Math.sin(r),q=(a,e)=>[x+a*c+e*s,z-a*s+e*c];path(S.city,[q(-w/2,-d/2),q(w/2,-d/2),q(w/2,d/2),q(-w/2,d/2)],true)}else if(p?.length>2)path(S.city,p,true)}catch{}}for(const r of Y.roads||[]){const p=r.p||(Array.isArray(r[1]?.[0])&&typeof r[0]==='string'?r[1]:r);if(p?.length>1&&Array.isArray(p[0]))path(S.cityroad,p)}}
  // tree stipple: the open, unbuilt parts of the campus
  const bs=D.buildings.map(b=>({b,r:Math.sqrt(b.area)*1.2+8})),segs=[];for(const r of D.roads)for(let i=1;i<r.p.length;i++)segs.push([r.p[i-1],r.p[i],r.w/2+4]);
  const cell=new Map(),key=(x,z)=>Math.floor(x/60)+','+Math.floor(z/60);for(const s of segs){const n=Math.ceil(Math.hypot(s[0][0]-s[1][0],s[0][1]-s[1][1])/40)+1;for(let i=0;i<=n;i++){const x=s[0][0]+(s[1][0]-s[0][0])*i/n,z=s[0][1]+(s[1][1]-s[0][1])*i/n;for(const a of[-30,30])for(const b of[-30,30]){const k=key(x+a,z+b);let q=cell.get(k);if(!q)cell.set(k,q=new Set());q.add(s)}}}
  const open=D.areas.filter(a=>a.t.leisure==='pitch'||a.t.amenity==='parking'||a.t.name).map(a=>a.p),X=D.campus.map(p=>p[0]),Z=D.campus.map(p=>p[1]);
  const ok=(x,z)=>inPoly(x,z,D.campus)&&!D.lakes.some(l=>inPoly(x,z,l.p))&&!open.some(p=>inPoly(x,z,p))&&![...(cell.get(key(x,z))||[])].some(s=>segDist(x,z,s[0],s[1]).d<s[2])&&!bs.some(q=>Math.abs(q.b.c[0]-x)<q.r&&Math.abs(q.b.c[1]-z)<q.r&&(inPoly(x,z,q.b.p)||Math.hypot(q.b.c[0]-x,q.b.c[1]-z)<q.r*.55));
  for(let x=Math.min(...X);x<Math.max(...X);x+=13)for(let z=Math.min(...Z);z<Math.max(...Z);z+=13){const h=hash2(x,z),g=hash2(Math.floor(x/70)*3.1,Math.floor(z/70)*1.7);if(h>.32+g*.5)continue;const a=x+(hash2(z,x)-.5)*11,b=z+(hash2(x+7,z)-.5)*11;if(!ok(a,b))continue;const r=2.4+h*4.500,P=S.trees[h*37%1>.5?0:1];P.moveTo(a+r,b);P.arc(a,b,r,0,6.2832)}
  return S}
/** Draws the map. v={x,z,k(px per metre),w,h,rot}. */
function draw(W,S,g,v,o={}){const{x,z,k,w,h}=v,d=v.d||1;g.setTransform(d,0,0,d,0,0);g.fillStyle=C.out;g.fillRect(0,0,w,h);g.translate(w/2,h/2);if(v.rot)g.rotate(v.rot);g.scale(k,k);g.translate(-x,-z);g.lineJoin='round';g.lineCap='round';
  if(k>.16||o.city){g.fillStyle=C.box;g.fill(S.city)}g.strokeStyle=C.cityroad;g.lineWidth=Math.max(5,1.6/k);g.stroke(S.cityroad);
  g.fillStyle=C.land;g.fill(S.land);g.fillStyle=C.park;g.fill(S.parks);g.fillStyle=C.tree;g.fill(S.trees[0]);g.fillStyle=C.tree2;g.fill(S.trees[1]);
  g.strokeStyle=C.water;g.lineWidth=5;g.stroke(S.stream);g.strokeStyle=C.shore;g.lineWidth=9;g.stroke(S.lake);g.fillStyle=C.water;g.fill(S.lake);
  g.fillStyle=C.park2;g.fill(S.parking);
  for(const q of S.pitch){g.fillStyle=q.s==='cricket'||q.s==='soccer'?'#bcd889':q.s==='athletics'?'#c9d596':C.court;g.fill(q.P);g.strokeStyle=C.line;g.lineWidth=Math.max(.7,.8/k);g.stroke(q.P)}
  if(S.track){g.strokeStyle=C.clay;g.lineWidth=9;g.stroke(S.track);g.strokeStyle=C.line;g.lineWidth=.8;g.stroke(S.track)}
  const mn=(m,px)=>Math.max(m,px/k);
  const R=S.roads;g.strokeStyle=C.edge;for(const[c,m,px]of[['lane',5,2],['road',8,3.2],['main',10,4.4]])if(R[c]){g.lineWidth=mn(m,px);g.stroke(R[c])}
  if(R.foot){g.strokeStyle=C.path;g.lineWidth=mn(2,1);g.stroke(R.foot)}
  g.strokeStyle=C.road;for(const[c,m,px]of[['lane',3.6,1.1],['road',6.2,2],['main',8,3]])if(R[c]){g.lineWidth=mn(m,px);g.stroke(R[c])}
  g.strokeStyle=C.wall;g.lineWidth=mn(1.6,1.6);g.setLineDash([mn(9,7),mn(5,4)]);g.stroke(S.land);g.setLineDash([]);
  // buildings: a flat shadow to the south-east, then the roof colour
  const off=mn(3,1.4);g.save();g.translate(off,off);g.fillStyle='rgba(60,58,34,.34)';for(const t in S.type)g.fill(S.type[t],'evenodd');g.restore();
  for(const t in S.type){const dim=o.cat&&o.cat!==t;g.globalAlpha=dim?.45:1;g.fillStyle=dim?C.housing:t==='housing'?C.housing:CATS[t]?.[2]||C.housing;g.fill(S.type[t],'evenodd');g.strokeStyle='rgba(28,42,34,.5)';g.lineWidth=mn(.5,.7);g.stroke(S.type[t]);g.globalAlpha=1}
  g.setTransform(d,0,0,d,0,0)}
const pinAt=(g,x,y,cat,r,ring)=>{g.beginPath();g.arc(x,y,r+2,0,6.2832);g.fillStyle=ring||'#fffaf0';g.fill();g.beginPath();g.arc(x,y,r,0,6.2832);g.fillStyle=CATS[cat][2];g.fill();const s=r*1.32/24;g.save();g.translate(x-12*s,y-12*s);g.scale(s,s);g.strokeStyle='#fffaf0';g.lineWidth=2;g.lineCap=g.lineJoin='round';g.stroke(iconPath(cat));g.restore()};
const me=(g,x,y,a,s=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.beginPath();g.moveTo(0,-12);g.lineTo(9,10);g.lineTo(0,5);g.lineTo(-9,10);g.closePath();g.lineWidth=5;g.strokeStyle='#fffaf0';g.lineJoin='round';g.stroke();g.fillStyle='#a03f2b';g.fill();g.restore()};

export default async function build(W){const U=W.ui,P=W.player;if(!U.dialog)return;let S=null;const shapesOnce=()=>S||(S=shapes(W));
  // ---- small round map ----
  const tile=document.createElement('canvas'),tg=tile.getContext('2d'),TK=W.quality==='low'?1.5:2.2,TM=560;let tx=1e9,tz=0;const mg=U.mini?.getContext('2d');const RAD=95;
  U.drawMini=()=>{const c=U.mini,w=c.offsetWidth;if(!w)return;shapesOnce();const d=Math.min(2,devicePixelRatio||1),n=Math.round(w*d);if(c.width!==n)c.width=c.height=n;const p=P.pos;
    if(Math.hypot(p.x-tx,p.z-tz)>TM/2-RAD*1.5){tx=p.x;tz=p.z;tile.width=tile.height=TM*TK;draw(W,S,tg,{x:tx,z:tz,k:TK,w:tile.width,h:tile.height})}
    const turn=U.settings.mini==='turn',f=P.cam.yaw+Math.PI,rot=turn?f-Math.PI:0,k=n/2/RAD;mg.setTransform(1,0,0,1,0,0);mg.clearRect(0,0,n,n);mg.save();mg.beginPath();mg.arc(n/2,n/2,n/2,0,6.2832);mg.clip();mg.translate(n/2,n/2);mg.rotate(rot);mg.scale(k,k);mg.drawImage(tile,tx-p.x-TM/2,tz-p.z-TM/2,TM,TM);
    const G=U.guide;if(G?.path.length>1){mg.beginPath();G.path.forEach((q,i)=>i?mg.lineTo(q[0]-p.x,q[1]-p.z):mg.moveTo(q[0]-p.x,q[1]-p.z));mg.lineWidth=5;mg.strokeStyle='#a03f2b';mg.lineJoin=mg.lineCap='round';mg.stroke()}
    mg.restore();const at=(x,z)=>{const a=x-p.x,b=z-p.z,c=Math.cos(rot),s=Math.sin(rot);let q=[(a*c-b*s)*k,(a*s+b*c)*k];return q};
    for(const l of U.where.all()){if(l.area||Math.hypot(l.pos[0]-p.x,l.pos[1]-p.z)>RAD)continue;const q=at(...l.pos);if(Math.hypot(...q)<n/2-9*d)pinAt(mg,n/2+q[0],n/2+q[1],l.cat,6.5*d,'#fffaf0')}
    for(const o of U.friends?.peers?.()||[]){let q=at(o.x,o.z),l=Math.hypot(...q),m=n/2-7*d;if(l>m)q=[q[0]/l*m,q[1]/l*m];mg.beginPath();mg.arc(n/2+q[0],n/2+q[1],5*d,0,6.2832);mg.fillStyle=o.color;mg.fill();mg.lineWidth=2*d;mg.strokeStyle='#fffaf0';mg.stroke()}
    if(G){let q=at(...G.target.pos),l=Math.hypot(...q),m=n/2-9*d;if(l>m)q=[q[0]/l*m,q[1]/l*m];mg.beginPath();mg.arc(n/2+q[0],n/2+q[1],6*d,0,6.2832);mg.fillStyle='#f2ad35';mg.fill();mg.lineWidth=2*d;mg.strokeStyle='#1c2a22';mg.stroke()}
    me(mg,n/2,n/2,turn?f-P.facing:Math.PI-P.facing,.8*d);
    const R=w/2-3,a=rot-Math.PI/2;U.north.style.transform=`translate(${Math.cos(a)*R}px,${Math.sin(a)*R}px)`};
  W.on('ready',()=>{U.where.refresh();S=null;tx=1e9});

  // ---- the full map ----
  U.views.map=(sel)=>{shapesOnce();const all=U.where.all().filter(l=>l.name),acts=W.acts;let cat=null,pick=null,route=null;const cv=el('canvas',{tabIndex:0,role:'application','aria-label':'Map of the campus. Arrow keys move, plus and minus zoom.'}),g=cv.getContext('2d');
    const v=Object.assign({x:P.pos.x,z:P.pos.z,k:.8},store.get('map',{}));v.x=P.pos.x;v.z=P.pos.z;
    const q=el('input.in',{type:'search',placeholder:'Find a building, hostel or activity',id:'map-find','aria-label':'Find on the map',autocomplete:'off',oninput:()=>{fill();list.classList.toggle('show',!!q.value)}}),list=el('div.list'),pop=el('div');
    const chips=el('div.chips',Object.entries(CATS).filter(([c])=>all.some(l=>l.cat===c)).map(([c,[t]])=>el('button.chip',{type:'button','aria-pressed':false,'data-c':c,onclick(){cat=cat===c?null:c;for(const b of chips.children)b.setAttribute('aria-pressed',b.dataset.c===cat);fill();dirty=true}},icon(c,19),t)));
    const holder=el('div.mapc',cv,el('div.mapb',el('button.b.icon',{type:'button','aria-label':'Zoom in',onclick:()=>zoom(1.5)},icon('plus')),el('button.b.icon',{type:'button','aria-label':'Zoom out',onclick:()=>zoom(1/1.5)},icon('minus')),el('button.b.icon',{type:'button','aria-label':'Show where I am',title:'Where am I?',onclick(){glide(P.pos.x,P.pos.z,Math.max(v.k,1.3))}},icon('locate')),el('button.b.icon',{type:'button','aria-label':'Show the whole campus',title:'Whole campus',onclick:()=>fit()},icon('map'))),pop);
    const wrap=el('div.mapd',el('aside',el('div',el('p.hi',{lang:'hi'},'परिसर का नक्शा'),el('h2','Campus map')),el('div.search',icon('search',20),q),chips,list),holder,el('button.b.icon.cls',{type:'button','aria-label':'Close the map',onclick:()=>D.close()},icon('close')));
    let raf=0,dirty=true,anim=null,cross=false;const D=U.dialog({id:'map',kind:'full',label:'Campus map',bare:true,noX:true,body:wrap,focus:()=>cv,onClose(){cancelAnimationFrame(raf);ro.disconnect();store.set('map',{k:v.k})},onKey(e){if(e.target===q){if(e.key==='Enter'){list.querySelector('button')?.click();return true}return false}if(e.key==='/'){e.preventDefault();q.focus();return true}const s=70/v.k,m={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];if(m&&e.target===cv){v.x+=m[0];v.z+=m[1];cross=dirty=true;e.preventDefault();return true}if(e.key==='+'||e.key==='='){zoom(1.4);return true}if(e.key==='-'){zoom(1/1.4);return true}if(e.key==='Enter'&&e.target===cv){choose(v.x,v.z);return true}}});
    const size=()=>{v.w=holder.clientWidth;v.h=holder.clientHeight;v.d=Math.min(2,devicePixelRatio||1);cv.width=v.w*v.d;cv.height=v.h*v.d;dirty=true};const ro=new ResizeObserver(()=>{size();if(!v.set){v.set=1;if(sel)select(sel);else if(v.k<.3||!store.get('map'))fit(true)}});ro.observe(holder);size();
    const lim=()=>{v.k=Math.min(6,Math.max(Math.min(v.w/2600,v.h/2100),v.k));v.x=Math.min(1500,Math.max(-1150,v.x));v.z=Math.min(1350,Math.max(-850,v.z))};
    function zoom(f,sx=v.w/2,sy=v.h/2){const a=v.x+(sx-v.w/2)/v.k,b=v.z+(sy-v.h/2)/v.k;v.k*=f;lim();v.x=a-(sx-v.w/2)/v.k;v.z=b-(sy-v.h/2)/v.k;lim();anim=null;dirty=true}
    function glide(x,z,k=v.k){if(!U.motion()){Object.assign(v,{x,z,k});lim();dirty=true;return}anim={x0:v.x,z0:v.z,k0:v.k,x,z,k,t:0,s:performance.now()}}
    function fit(now){const k=Math.min((v.w-30)/2080,(v.h-30)/1700),t=[250,262,k];if(innerWidth<820){t[2]=Math.max(k,.36);t[0]=150;t[1]=60}now?Object.assign(v,{x:t[0],z:t[1],k:t[2]}):glide(...t);dirty=true}
    const scr=(x,z)=>[v.w/2+(x-v.x)*v.k,v.h/2+(z-v.z)*v.k];
    const mid=l=>{if(l.c)return l.c;const p=l.polys?.[0];if(!p)return l.pos;let a=0,b=0;for(const q of p){a+=q[0];b+=q[1]}return[a/p.length,b/p.length]};
    let hits=[];
    function paint(){draw(W,S,g,v,{cat});const D2=v.d;
      if(route){g.beginPath();route.forEach((q,i)=>{const s=scr(...q);i?g.lineTo(...s):g.moveTo(...s)});g.lineJoin=g.lineCap='round';g.lineWidth=7;g.strokeStyle='#fffaf0';g.stroke();g.lineWidth=4;g.strokeStyle='#a03f2b';g.setLineDash([1,8]);g.stroke();g.setLineDash([])}
      hits=[];const used=[],free=(x,y,w,h)=>!used.some(u=>x<u[2]&&x+w>u[0]&&y<u[3]&&y+h>u[1]),r=v.k<.5?9:v.k<1?11:13;
      const order=all.map(l=>({l,p:(l===pick?100:0)+(cat?l.cat===cat?20:-20:0)+(/main building|main gate/i.test(l.name)?9:l.cat==='hostel'?4:l.cat==='academic'?3:l.area?1:2)+(l.polys?.[0]?Math.min(3,l.polys[0].length/20):0)})).sort((a,b)=>b.p-a.p);
      const lab=[];for(const{l,p}of order){if(p<-5)continue;const c=l===pick||!l.place?mid(l):l.polys.length?mid(l):l.pos,[x,y]=scr(...c);if(x<-60||y<-40||x>v.w+60||y>v.h+40)continue;if(!free(x-r-1,y-r-1,2*r+2,2*r+2)&&l!==pick)continue;used.push([x-r-1,y-r-1,x+r+1,y+r+1]);lab.push([l,x,y])}
      g.textAlign='center';g.lineJoin='round';for(const[l,x,y]of lab){const big=v.k>1.1,fs=l===pick?19:big?17:v.k>.55?15.5:14;g.font=`${fs}px "Yatra One","Trebuchet MS",sans-serif`;const nm=l===pick||v.k>1.5?l.name:l.name.split(/[,(]/)[0].replace(/^Department of /,'').trim(),w=g.measureText(nm).width,hi=l.hi&&(v.k>.75||l===pick),H=fs+(hi?fs:0)+2,ty=y+r+3;if(l===pick||free(x-w/2,ty,w,H)){used.push([x-w/2-2,ty,x+w/2+2,ty+H]);g.lineWidth=4.500;g.strokeStyle='rgba(250,245,222,.93)';g.strokeText(nm,x,ty+fs-2);g.fillStyle=C.ink;g.fillText(nm,x,ty+fs-2);if(hi){g.font=`${fs-2}px "Yatra One","Nirmala UI","Kohinoor Devanagari",sans-serif`;g.lineWidth=4;g.strokeText(l.hi,x,ty+fs*2-2);g.fillStyle='#8a3324';g.fillText(l.hi,x,ty+fs*2-2)}}}
      for(const[l,x,y]of lab){pinAt(g,x,y,l.cat,l===pick?r+4:r,l===pick?'#f2ad35':'#fffaf0');hits.push([x,y,l])}
      if(pick&&pick.spot){const[x,y]=scr(...pick.pos);g.beginPath();g.arc(x,y,8,0,6.2832);g.fillStyle='#f2ad35';g.fill();g.lineWidth=3;g.strokeStyle=C.ink;g.stroke()}
      for(const o of U.friends?.peers?.()||[]){const[x,y]=scr(o.x,o.z);g.beginPath();g.arc(x,y,7,0,6.2832);g.fillStyle=o.color;g.fill();g.lineWidth=3;g.strokeStyle='#fffaf0';g.stroke();g.font='600 14px Mukta,sans-serif';g.lineWidth=4;g.strokeText(o.name,x,y-13);g.fillStyle=C.ink;g.fillText(o.name,x,y-13)}
      const[x,y]=scr(P.pos.x,P.pos.z);me(g,x,y,Math.PI-P.facing,1.15);
      if(cross){g.strokeStyle='#fffaf0';for(const lw of[6,2.5]){g.lineWidth=lw;g.beginPath();g.moveTo(v.w/2-14,v.h/2);g.lineTo(v.w/2+14,v.h/2);g.moveTo(v.w/2,v.h/2-14);g.lineTo(v.w/2,v.h/2+14);g.stroke();g.strokeStyle='#a03f2b'}}
      // scale bar
      const m=[10,20,50,100,200,500].find(q=>q*v.k>58)||500,bx=innerWidth<820?14:18,by=v.h-20;g.fillStyle='rgba(250,245,222,.85)';g.fillRect(bx-6,by-20,m*v.k+12,30);g.strokeStyle=C.ink;g.lineWidth=2;g.beginPath();g.moveTo(bx,by-4);g.lineTo(bx,by+2);g.lineTo(bx+m*v.k,by+2);g.lineTo(bx+m*v.k,by-4);g.stroke();g.font='600 13px Mukta,sans-serif';g.fillStyle=C.ink;g.fillText(m+' m',bx+m*v.k/2,by-5);
      g.textAlign='right';g.font='13px Mukta,sans-serif';g.lineWidth=3;g.strokeStyle='rgba(250,245,222,.85)';const cr='Map data © OpenStreetMap contributors',cx=innerWidth<820?v.w-14:v.w-72;if(!(innerWidth<820&&pick)){g.strokeText(cr,cx,v.h-8);g.fillText(cr,cx,v.h-8)}}
    const loop=()=>{raf=requestAnimationFrame(loop);if(anim){const t=Math.min(1,(performance.now()-anim.s)/420),e=1-Math.pow(1-t,3);v.x=anim.x0+(anim.x-anim.x0)*e;v.z=anim.z0+(anim.z-anim.z0)*e;v.k=anim.k0*Math.pow(anim.k/anim.k0,e);if(t>=1)anim=null;dirty=true}if(U.friends?.joined&&!(W.frame%30))dirty=true;if(dirty){dirty=false;paint()}};loop();document.fonts?.ready.then(()=>{dirty=true});
    function select(l,stay){pick=l;const d=Math.hypot(l.pos[0]-P.pos.x,l.pos[1]-P.pos.z);try{route=d<70?[]:W.roads.route(P.pos.x,P.pos.z,l.pos[0],l.pos[1]);route.unshift([P.pos.x,P.pos.z]);route.push([l.pos[0],l.pos[1]])}catch{route=null}
      let len=0;for(let i=1;i<(route?.length||0);i++)len+=Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]);len=len||d;if(len>4000)len=d;
      const tx=l.spot?'':l.place?.text||l.sub||'';clear(pop).append(el('div.mapp',{role:'group','aria-label':l.name},l.hi?el('p.hi',{lang:'hi'},l.hi):null,el('h3',l.name),el('p',`${metres(len)} on foot, about ${Math.max(1,Math.round(len/80))} min.`+(tx?' '+tx.split(/(?<=\.)\s/)[0]:'')),el('div.two',btn('Go there now','go',()=>U.travel({...(l.place||l),pos:l.pos,name:l.spot?undefined:l.name,face:l.place?.face??l.face,y:l.y}),'main'),btn('Show me the way','route',()=>{U.setGuide({name:l.name,pos:l.pos});D.close();U.toast('Follow the red line on the small map')},'quiet')),el('button.x',{type:'button','aria-label':'Clear',onclick:()=>{pick=route=null;clear(pop);wrap.classList.remove('sel');dirty=true}},icon('close',20))));wrap.classList.add('sel');list.classList.remove('show');
      if(!stay)glide(l.pos[0],l.pos[1]+(innerWidth<820?90:30)/Math.max(v.k,1.1),Math.max(v.k,1.1));dirty=true}
    function choose(x,z){const s=U.where.safe(x,z),w=U.where.at(s[0],s[1]);select({spot:true,name:/^Near|campus/.test(w.name)?w.name:'Beside '+w.name,hi:'',pos:s,face:P.facing},true)}
    function fill(){const t=q.value.trim().toLowerCase(),M=l=>!t||(l.name+' '+(l.hi||'')+' '+(l.sub||'')+' '+(CATS[l.cat]?.[0]||'')).toLowerCase().includes(t);clear(list);const row=(l,ic,c)=>{const d=Math.hypot(l.pos[0]-P.pos.x,l.pos[1]-P.pos.z);return el('div.pl',el('button',{type:'button',onclick:()=>select(l)},el('span.dot',{style:{background:c}},icon(ic,21)),el('span',el('b',l.name),l.hi||l.sub?el('small',l.hi||l.sub):null),el('span.d',metres(d))))};
      const A=all.filter(l=>(!cat||l.cat===cat)&&M(l)).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}));for(const l of A)list.append(row(l,l.cat,CATS[l.cat][2]));
      const B=cat?[]:acts.map(a=>({name:a.title,sub:a.sub,pos:a.pos.length>2?[a.pos[0],a.pos[2]]:a.pos,face:a.face,y:a.y,cat:'x'})).filter(M);if(B.length&&t){list.append(el('h3.gh','Things to do'));for(const b of B)list.append(row(b,'todo','#6b5a2c'))}
      if(!list.firstChild)list.append(el('p.note','Nothing on campus by that name. Try a number such as "hostel 8", or "canteen".'))}
    fill();
    // pan, pinch, tap
    const pt=new Map();let moved=0,pd=0;cv.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch{}if(pt.size===1)moved=0;anim=null;cross=false;if(pt.size===2){const a=[...pt.values()];pd=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}});
    cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p){return}const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);v.x-=dx/v.k/pt.size;v.z-=dy/v.k/pt.size;if(pt.size===2){const a=[...pt.values()],r=cv.getBoundingClientRect(),n=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pd)zoom(n/pd,(a[0][0]+a[1][0])/2-r.left,(a[0][1]+a[1][1])/2-r.top);pd=n;moved=99}lim();dirty=true});
    const up=e=>{if(!pt.delete(e.pointerId))return;if(e.type==='pointerup'&&moved<7&&!pt.size){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,bd=24;for(const[hx,hy,l]of hits){const d=Math.hypot(hx-x,hy-y);if(d<bd){bd=d;b=l}}const a=v.x+(x-v.w/2)/v.k,c=v.z+(y-v.h/2)/v.k;if(!b)b=all.find(l=>!l.area&&l.polys?.some(p=>inPoly(a,c,p)));b?select(b,true):choose(a,c)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0022),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  };
}
