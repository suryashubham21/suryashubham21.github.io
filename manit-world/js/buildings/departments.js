// The four department blocks (2014-15) around the paved crossing: one architectural type, mirrored about the crossing.
// Drawing frame of every block: origin = middle of the crossing, u = away from it east or west, v = away from it north or south.
import * as THREE from 'three';
import {Kit,site} from '../core/kit.js';
import {rng,area,inset} from '../core/util.js';
import {Mir,Strip,eave,roundHole,bandWall,bentSign,fit,arc,solarRows,defineProps} from './ac_util.js';

const C0=[227.5,231.5],ROT=-.016;                         // middle of the crossing and the small turn of the whole group
const G=.45,F1=4.05,F2=7.65,R=11.25,D=.9,SOF=R-.26;       // floor levels, depth of the window recess, soffit
const U0=7.5,U1=98.5,V0=9.5,V1=61.4;                      // outline: street sides and outer sides
const CT=[47.5,28,75.5,46],CW=2.6;                        // court and corridor width
const TW=[25,8.55,31,15.7];                               // stair tower at the crossing
const DARK={frame:'paint:frameDark',fw:.06};

function block(W,cfg,all){
  const k=new Kit(W,'dept:'+cfg.id,{at:C0,rot:ROT,y:all.y}),m=new Mir(k,cfg.sx,cfg.sz),r=rng(cfg.seed);
  const cr='plaster'+cfg.cream,wr=(cfg.old?'plasterOld':'plaster')+(cfg.wear||cfg.cream),dk='concrete'+(cfg.deck||'#cbbcaa'),br='plaster'+cfg.pier,ed='plaster'+cfg.edge,ins='plaster#f2ecdc',flr='terrazzo#cbbfa8';
  const GL=['#2a3138','#36424b','#475660','#2f3a42','#5d6b72'];const W1=(w,h,o={})=>({w,h,win:{...DARK,glass:'glass'+(o.g||GL[r()*5|0]),mull:o.m||3,trans:o.t||0,...(o.x||{})}});

  // ---- facade type 1: deep piers with a ribbon of windows between them. n bays of width p from s0.
  function fins(S,s0,p,n,o={}){const L=n*p,s1=s0+L,gd=.42,tw=o.twin,pw=o.pw||(tw?.95:1.05),up=o.up??n;
    const lo=F1-.4,f1=[],f2=[],gr=[];
    for(let i=0;i<n;i++){const x=i*p+pw/2,c=p-pw;
      const cells=tw?[[x+.32,(c-1.02)/2],[x+c/2+.19,(c-1.02)/2]]:[[x+.32,c-.64]];
      for(const[X,w]of cells){const add=(l,f,b)=>l.push({x:X,y:f+.82-b,...W1(w,1.5,{m:tw?2:3,t:[.26]})},{x:X,y:f+2.62-b,...W1(w,.44,{m:tw?2:3})});add(f1,F1,lo);if(i<up)add(f2,F2,F2)}
      if(tw)for(const[X,w]of cells)gr.push({x:X,y:2.72,...W1(w,.5,{m:2})},{x:X,y:1.05,...W1(w,1.4,{m:2,t:[.28]})});
      else if(i%2)gr.push({x:x+.3,y:2.85,...W1(1.15,.5,{m:2})},{x:x+c-1.05,y:2.85,...W1(.75,.5,{m:1})});else gr.push({x:x+.3,y:2.85,...W1(c-.6,.5,{m:4})})}
    S.wall(cr,s0,s1,-gd,-.3,lo,gr.map(q=>({...q,y:q.y+.3})));
    S.wall(cr,s0,s1,-D,lo,F2,f1);if(up>0)S.wall(cr,s0,s0+up*p,-D,F2,SOF,f2);
    S.box(br,s0,-D,lo,s1,-.12,F1+.3,{skip:'klr'});                                     // deep band at the first floor
    S.box(br,s0,-D,F2-.1,s1,.16,F2+.08,{skip:'klr'});                                  // thin shelf at the second floor
    for(let i=0;i<=n;i++){const a=s0+i*p,w=i===0||i===n?pw*.62:pw/2,l=i===0&&o.endL!==undefined?o.endL:w,q=i===n&&o.endR!==undefined?o.endR:w;
      S.box(br,a-l,-D,-.3,a+q,0,F2-.1,{skip:'kb',solid:true});if(i<=up)S.box(br,a-l*.82,-D,F2+.08,a+q*.82,.12,SOF,{skip:'kbt'})}
    k.lod('mid',()=>{for(let i=0;i<n;i++){const x=s0+i*p+pw/2,c=p-pw;for(const f of i<up?[F1,F2]:[F1]){
      if(!tw)S.box(cr,x+.32,-D,f+.6,x+.82,-D+.2,f+1.32,{skip:'kb'});                    // small ledge for the cooler
      if(r()<(tw?.22:.4)){const q=S.p(x+(tw?c/2-.1:.6),-D+.36);m.prop('ac_ac',q[0],f+(tw?.12:1.32),q[1],S.to,{s:.85})}}
      if(tw){for(const X of[x+.32,x+c/2+.19])S.box('paint#7d6a55',X,-.44,.02,X+(c-1.02)/2,-.4,.9,{skip:'kb'});for(const f of[F1,F2])for(const X of[x+.32,x+c/2+.19])if(r()<.4)k.lod('fine',()=>{const e=(c-1.02)/2,g='paint:grille';for(const y of[f+.74,f+1.55,f+2.36])S.box(g,X-.03,-D+.02,y,X+e+.03,-D+.34,y+.025,{skip:'k'});for(let j=0;j<=6;j++)S.box(g,X-.02+(e+.02)*j/6,-D+.32,f+.74,X+(e+.02)*j/6,-D+.34,f+2.36,{skip:'ktb'})})}
      if(tw&&r()<.5)S.box('paint#8a7f6a',x+c-.12,-D,.2,x+c-.02,-D+.1,R-.3,{skip:'kt'})}})}

  // ---- facade type 2: two floors of verandah behind giant piers, ribbon windows above
  function verandah(S,s0,s1,n,o={}){const L=s1-s0,p=L/n,h=p/2,dp=2.5,Y=F2-.68,T=o.trim||br;
    for(const[y0,y1]of[[G,F1-.28],[F1,Y]]){const ops=[],g=y0===G;for(let i=0;i<n*2;i++){const x=i*h;if(i%4===3&&g)ops.push({x:x+h/2-.55,y:0,w:1.1,h:2.15,door:{m:'wood#5d3a26'}});else ops.push({x:x+.6,y:.72,...W1(h-1.2,1.4,{m:4,t:[.3],g:'#39454c'})});ops.push({x:x+.75,y:2.34,...W1(h-1.5,.44,{m:3,g:'#39454c'})})}
      S.wall(cr,s0,s1,-dp,y0,y1,ops.filter(q=>q.y+q.h<y1-y0));S.box(cr,s0,-dp,y1,s1,-.02,y1+.02,{skip:'tklr'})}
    S.box(cr,s0,-dp,F1-.3,s1,0,F1,{skip:'klrb',top:flr});S.box(flr,s0,-dp,-.3,s1,-.05,G,{skip:'klrb'});
    k.floorPoly(m.pts([S.p(s0,-dp),S.p(s1,-dp),S.p(s1,0),S.p(s0,0)]),G);
    for(let i=0;i<=n;i++){const a=s0+i*p,l=i===0?0:.72,q=i===n?0:.72;if(i>0&&i<n)S.box(T,a-l,-.95,-.3,a+q,.02,Y,{skip:'bt',solid:true});if(i<n){S.box(T,a+h-.28,-.75,G,a+h+.28,-.15,F1-.3,{skip:'bt',solid:true});S.box(T,a+h-.28,-.75,F1,a+h+.28,-.15,Y,{skip:'bt'})}}
    k.lod('mid',()=>{for(let i=0;i<n;i++){const a=s0+i*p+(i?.72:0),b=s0+(i+1)*p-(i<n-1?.72:0);for(const y of[G,F1])S.rail(a,b,-.1,y,{h:.98,m:'paint#74412f',gap:.17,post:2.1,solid:y===G})}});
    const ops=[];for(let i=0;i<n*2;i++)for(const y of[.62,1.86])ops.push({x:i*h+.72,y:y+.68,...W1(h-1.44,.9,{m:3,g:'#3a4249'})});
    S.wall(cr,s0,s1,-.25,Y,SOF,ops);S.box(cr,s0,-.4,Y-.02,s1,0,F2+.55,{skip:'klr'});k.lod('mid',()=>S.box('plaster#8d8268',s0,-.01,F2-.1,s1,.006,F2-.07,{skip:'klrtb'}));
    for(let i=0;i<=n*2;i++){const a=s0+i*h;S.box(T,a-(i?.62:0),-.25,F2+.55,a+(i<n*2?.62:0),0,SOF,{skip:'kbt'})}}

  // ---- blank end with a brick-red jaali strip per floor
  function blank(S,s0,s1,o={}){const L=s1-s0,x=o.x??L-1.9,op=[[.35,F1-.55],[F1+.1,F2-.45],[F2+.1,R-1]].map(([a,b])=>({x,y:a+.3,w:1.15,h:b-a}));if(o.win)op.push({x:o.win,y:F2+1.5,...W1(1.25,.5,{m:2})},{x:o.win,y:F1+1.3,...W1(1.25,.5,{m:2})});
    S.wall(cr,s0,s1,0,-.3,SOF,op);for(const q of op)if(!q.win)m.on(S.p(s0,-.16),S.p(s1,-.16),S.to,q.y-.3,(kk,l,f)=>{const X=f?l-x-1.15:x;kk.quad('paint#24130e',[X,0,-.25],[X+1.15,0,-.25],[X+1.15,q.h,-.25],[X,q.h,-.25]);kk.quad('jaali#8d3f2e',[X,0,0],[X+1.15,0,0],[X+1.15,q.h,0],[X,q.h,0])});
    S.box(cr,s0,-D-.3,-.3,s1,-.45,SOF,{skip:'tbf'})}

  // ---- stair strip with slim upright fins
  function slim(S,s0,s1,d,top,o={}){const L=s1-s0,op=[[.6,F1-.5],[F1+.15,F2-.45],[F2+.15,top-.75]].map(([a,b])=>({x:.45,y:a+.3,w:L-.9,h:b-a}));S.wall(cr,s0,s1,d,-.3,top,op,{reveal:.5});
    for(const q of op){S.box('glass#262c31',s0+.45,d-.56,q.y-.3,s1-.45,d-.5,q.y-.3+q.h,{skip:'klrtb'});const n=Math.round((L-.9)/.72);for(let i=1;i<n;i++){const x=s0+.45+(L-.9)*i/n;S.box(o.fin||cr,x-.06,d-.5,q.y-.3,x+.06,d+.02,q.y-.3+q.h,{skip:'ktb'})}}}

  // ==== STREET SIDES
  const west=new Strip(m,'v',U0,-1),south=new Strip(m,'u',V0,-1),north=new Strip(m,'u',V1,1),east=new Strip(m,'v',U1,1);
  fins(west,25.3,30.2/7,7,{up:6,endL:-.02});
  fins(south,31,67.5/13,13,{twin:true});
  // outer corner next to the crossing street: open frame of posts and beams on the second floor
  {const n2=new Strip(m,'u',55.5,1),b=30.4;fins(n2,U0,(b-U0)/5,5,{up:0});m.flat(dk,[[U0+.9,50.5],[b,50.5],[b,54.6],[U0+.9,54.6]],F2+.09);
    m.wall(cr,[U0+.9,50.5],[b,50.5],[0,1],F2,SOF,[0,1,2,3].map(i=>({x:1.4+i*5.2,y:.09,...(i===2?{w:1.2,h:2.2,door:{m:'wood#5d3a26'}}:W1(2.4,1.9,{m:3,t:[.25]}))})));
    for(let i=0;i<=5;i++){const x=U0+(b-U0)*i/5;m.box(br,x-.35+(i?0:.35),54.7,F2+.08,x+.35-(i<5?0:.35),55.6,R-.1,{skip:'b'});m.box(br,x-.2+(i?0:.3),50.5,R-.45,x+.2-(i<5?0:.3),55.6,R+.05)}
    m.box(br,U0,54.9,R-.45,b,55.62,R+.12);m.box(br,U0-.1,50.5,R-.46,U0+.75,55.6,R+.13);
    for(let i=0;i<3;i++)m.prop('ac_tank',13+i*1.7,F2+.09,52.4)}
  // ==== OUTER SIDES
  slim(north,30.4,36,.2,R+1.1,{fin:br});
  m.box(cr,30.4,V1-3.4,R-.3,36,V1-.35,R+1.1,{skip:'bp'});m.wall(cr,[30.4,54.6],[30.4,V1+.2],[-1,0],-.3,R+1.1);m.wall(cr,[36,V1-1],[36,V1+.2],[1,0],-.3,R+1.1);
  fins(north,36,5.05,2,{twin:true});verandah(north,46.1,88.4,5);fins(north,88.4,5.05,2,{twin:true,endR:0});
  {const q=5.5,nb=2.5;blank(east,V0,V0+q,{win:1.2});blank(east,V1-q,V1,{x:.75,win:3.2});
    for(const s of[V0+q,V1-q-nb]){for(const[y0,y1]of[[G,F1-.28],[F1,F2-.68]]){east.wall(cr,s,s+nb,-2.5,y0,y1,[{x:.75,y:y0===G?0:.8,...(y0===G?{w:1,h:2.15,door:{m:'wood#5d3a26'}}:W1(1,1.45,{m:2}))}]);east.box(cr,s,-2.5,y1,s+nb,-.02,y1+.02,{skip:'tklr'})}
      east.box(cr,s,-2.5,F1-.3,s+nb,0,F1,{skip:'klrb',top:flr});east.box(flr,s,-2.5,-.3,s+nb,-.05,G,{skip:'klrb'});east.wall(cr,s,s+nb,-.02,F2-.68,SOF,[{x:.55,y:2.1,...W1(1.4,.5,{m:2})}]);
      const lowEnd=s<30,a=lowEnd?s+nb:s,e=lowEnd?s:s+nb;east.box(br,a-.6,-.95,-.3,a+.6,.02,F2-.68,{skip:'bt',solid:true});east.box(cr,Math.min(e,e+(lowEnd?.25:-.25)),-2.5,-.3,Math.max(e,e+(lowEnd?.25:-.25)),0,F2-.68,{skip:'b'});k.lod('mid',()=>{for(const y of[G,F1])east.rail(s+.2,s+nb-.2,-.1,y,{h:.98,m:'paint#74412f',gap:.17,solid:y===G})})}
    verandah(east,V0+q+nb,V1-q-nb,4)}
  // corners where two facades meet
  for(const[a,b,c,d,t]of[[U1-.9,V1-.9,U1-.01,V1-.01,SOF],[U1-.9,V0+.01,U1-.01,V0+.9,SOF],[U0+.01,54.4,U0+.9,55.49,F2]])m.box(br,a,b,-.3,c,d,t,{skip:'bt'});

  // ==== THE CORNER AT THE CROSSING
  const A=[U0,25.3],P1=[TW[0],14.4],cv=arc(A,P1,1.8);
  // stepped walls behind the curve, all floors
  const steps=[[[U0,25.3],[22.7,25.3],[0,-1]],[[22.7,25.3],[22.7,19.1],[-1,0]],[[22.7,19.1],[28.5,19.1],[0,-1]],[[28.5,19.1],[28.5,14.4],[-1,0]]];
  steps.forEach(([a,b,to],i)=>{const up=i===0?[{x:3.4,y:F2+.95,...W1(2.3,1.5,{m:3,t:[.26]})},{x:8.6,y:F2+.95,...W1(2.6,1.5,{m:3,t:[.26]})}]:i===2?[{x:.5,y:F2+2.5,...W1(1.3,.5,{m:1})},{x:.5,y:F2+.9,...W1(1.3,1.35,{m:2})}]:i===3?[{x:1.1,y:F2+.95,...W1(2.3,1.3,{m:3,t:[.26]})}]:[];
    const gd=i===1?[{x:1.1,y:G,w:4,h:2.75,void:true}]:i===0?[{x:9.2,y:G+2.1,...W1(2.4,.5,{m:3})}]:[];
    if(i===0)m.wall(cr,a,b,to,-.3,SOF,[...up,...gd].map(q=>({...q,y:q.y+.3})));
    else{const b0=i===1?G-.05:-.3;m.wall(cr,a,b,to,b0,F1-.42,gd.map(q=>({...q,y:q.y-b0})),{inner:i===1?ins:undefined,t:.22});m.wall(cr,a,b,to,F2-.2,SOF,up.map(q=>({...q,y:q.y-F2+.2})))}
    if(i===0)k.lod('mid',()=>m.box('paint#4a2a20',10.1,25.22,F2+.9,10.75,25.29,F2+2.5))});
  // the curved wall: facets, one with the window, one with the round opening
  const cut=[0,.09,.18,.27,.345,.475,.55,.625,.7,.77,.893,.95,1],cy0=F1-.42,cy1=F2+.72;
  for(let i=0;i<cut.length-1;i++){const a=cv.at(cut[i]),b=cv.at(cut[i+1]),l=Math.hypot(a[0]-b[0],a[1]-b[1]),to=[-1,-1.4];
    if(i===9){const[p,q]=m.ends(a,b,to);roundHole(k,cr,p,q,cy0,cy1,l/2,F1+1.55-cy0,1.02,{inner:'plaster#8c7552',jamb:cr})}
    else if(i===4)m.wall(cr,a,b,to,cy0,cy1,[{x:.02,y:F1+.7-cy0,...W1(l-.04,1.55,{m:3,t:[.34]})}],{inner:cr,t:.25,capTop:true})}
  bandWall(m,cr,cut.slice(0,5).map(t=>cv.at(t)),[-1,-1.4],cy0,cy1);bandWall(m,cr,cut.slice(5,10).map(t=>cv.at(t)),[-1,-1.4],cy0,cy1);bandWall(m,cr,cut.slice(10).map(t=>cv.at(t)),[-1,-1.4],cy0,cy1);
  const curve=cut.map(t=>cv.at(t)),deck=[...curve,[28.5,14.4],[28.5,19.1],[22.7,19.1],[22.7,25.3]],room=[...curve,[28.5,14.4],[28.5,25.3]],shade='plaster#b59a72';
  m.flat(dk,deck,F2+.05);m.flat(cr,deck,F1-.42,{down:true});m.flat('terrazzo#8f7f66',room,F1);m.flat(shade,room,F2-.2,{down:true});
  m.wall(shade,[22.6,25.28],[28.5,25.28],[0,-1],F1,F2-.2,[{x:1.2,y:0,w:1.3,h:2.2,door:{m:'wood#5d3a26'}}],{solid:false});m.wall(shade,[28.48,14.4],[28.48,25.3],[-1,0],F1,F2-.2,[{x:4.5,y:.9,w:2.2,h:1.4,win:{...DARK,mull:3}}],{solid:false});m.wall(shade,[TW[0],14.42],[28.5,14.42],[0,1],F1,F2-.2,[],{solid:false});
  m.box(br,24.6,18.5,F1,25.2,19.1,F2-.2,{skip:'tb'});
  // porch behind the screen wall
  const sc=arc([6.5,22.3],[23,13.2],1.5),scp=Array.from({length:19},(_,i)=>sc.at(i/18)),SH=3.72;
  m.flat('granite#8d8478',[...scp.map(p=>[p[0]+.12,p[1]+.16]),[23.1,13.5],[TW[0],13.5],[TW[0],14.4],[28.5,14.4],[28.5,19.1],[22.7,19.1],[22.7,25.3],[7.5,25.3],[7.5,24.9],[6.9,22.6]],G,{walk:true});
  for(let i=0;i<3;i++){const e=.42*(2-i);m.box('tile#8e3b33',U0-.85-e,22.55,-.05,U0+.02,25.28,G*(i+1)/3-.004,{skip:'b'})}
  {const a=m.p(U0-1.15,23.9);k.push(a[0],0,a[1],m.yaw(-1,0));k.ramp(0,0,2.6,1.3,.05,G);k.pop();k.floorPoly(m.pts([[U0-.55,22.6],[U0+.1,22.6],[U0+.1,25.2],[U0-.55,25.2]]),G)}
  for(let i=0;i<18;i++){const a=scp[i],b=scp[i+1],to=[-1,-1.4];m.on(a,b,to,0,(q,l)=>{q.boxAB(ed,-.02,-.3,0,l+.02,.4,.07,{skip:'kb'});q.boxAB('plaster#25407f',-.01,SH-.62,0,l+.01,SH+.02,.05,{skip:'kb'})})}
  bandWall(m,(cfg.id==='mech'?'plaster':'plasterOld')+cfg.screen,scp,[-1,-1.4],-.3,SH,{inner:cr,t:.3});
  for(const t of[.012,.335,.665,.988]){const p=m.p(...sc.at(t)),q=sc.at(Math.min(1,t+.01)),z=sc.at(Math.max(0,t-.01)),an=m.ends(z,q,[-1,-1.4]);k.push(p[0],0,p[1],Math.atan2(an[0][1]-an[1][1],an[1][0]-an[0][0]));k.boxAB('plaster'+cfg.post,-.33,-.3,-.34,.33,SH-.62,.1,{skip:'b'});k.pop()}
  {const tr=m.ends(scp[0],scp[18],[-1,-1.4])[2],pts=Array.from({length:25},(_,i)=>m.p(...sc.at(tr?1-i/24:i/24)));bentSign(k,pts,SH-.6,.6,(g,w,h)=>{g.fillStyle=cfg.band||'#2b478f';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';cfg.sign(g,w,h)},{off:.075,px:118})}
  m.on(sc.at(.44),sc.at(.56),[-1,-1.4],0,(q,l)=>q.sign(cfg.small,l/2,1.75,.11,.62,.3,{bg:'#2b478f',fg:'#fff',far:60}));
  // tower
  {const[u0,v0,u1,v1]=TW,hT=R+2.35,lT=R+1.75,ct=v0+2.6;m.wall(cr,[u0,v1],[u0,v0],[-1,0],-.3,lT,[{x:1.5,y:F2+1.25,...W1(1.55,1.45,{m:3,t:[.32]})},{x:1.5,y:F1+1.25,...W1(1.55,1.45,{m:3,t:[.32]})},{x:1.4,y:2.85,...W1(1.75,.5,{m:2})}]);
    m.box(cr,u0,ct,lT,u1,v1,hT,{skip:'b'});m.flat(cr,[[u0,v0],[u1,v0],[u1,ct],[u0,ct]],lT);m.wall(cr,[u1,v0],[u1,v1],[1,0],-.3,lT);m.wall(cr,[u0,v1],[u1,v1],[0,1],R-1,lT);
    slim(south,u0,u1,V0-v0,lT);k.lod('mid',()=>{for(let i=0;i<4;i++)m.bar('paint#8e2523',[u0+.7+i*.3,lT,ct-.35],[u0+.7+i*.3,lT+.75+(i%2)*.25,ct-.35],.06,6)});
    // ramp and steel rail along its foot
    const L=5.4,ru0=23.55,z0=8.0,a=m.p((ru0+u0)/2,z0+L/2),w=u0-ru0;k.push(a[0],0,a[1],m.yaw(0,-1));k.ramp(0,0,w,L,0,G);k.quad('concrete#bcb09a',[-w/2,.02,L/2],[w/2,.02,L/2],[w/2,G+.005,-L/2],[-w/2,G+.005,-L/2]);k.tri('concrete#a89d88',[-w/2,0,-L/2],[-w/2,0,L/2],[-w/2,G,-L/2]);k.tri('concrete#a89d88',[w/2,0,L/2],[w/2,0,-L/2],[w/2,G,-L/2]);k.pop();
    k.lod('mid',()=>{const st='steel#c3c6c7',x=ru0+.05;for(let i=0;i<=5;i++){const v=z0+L*i/5,y=G*i/5;m.bar(st,[x,y,v],[x,y+.95,v],.022,6)}for(const h of[.5,.95])m.bar(st,[x,h,z0],[x,h+G,z0+L],.022,6)});k.collideSeg(m.p(ru0,z0),m.p(ru0,z0+L-.6),.08,0,1.3)}

  // ==== ROOF
  const roof=[[U0,25.3],[22.7,25.3],[22.7,19.1],[28.5,19.1],[28.5,V0],[U1,V0],[U1,V1],[30.4,V1],[30.4,50.5],[U0,50.5]],court=[[CT[0],CT[1]],[CT[2],CT[1]],[CT[2],CT[3]],[CT[0],CT[3]]];
  m.flat(dk,roof,R,{holes:[court]});
  eave(k,m.pts(roof),R,{ref:ed,soffit:'plaster'+cfg.soffit,out:.82,top:.98,at:.06,deep:1.02,inner:cr});
  {const P=m.pts(court),q=area(P)>0?P:[...P].reverse(),I=inset(q,-.25),J=inset(q,.55);for(let i=0;i<4;i++){const j=(i+1)%4,Q=(rf,a,ya,b,yb,c,yc,d,yd)=>k.quad(rf,[a[0],ya,a[1]],[b[0],yb,b[1]],[c[0],yc,c[1]],[d[0],yd,d[1]]);Q(cr,I[j],R,I[i],R,I[i],R+.5,I[j],R+.5);Q(cr,I[j],R+.5,I[i],R+.5,J[i],R+.5,J[j],R+.5);Q(cr,J[i],R-.25,J[j],R-.25,J[j],R+.5,J[i],R+.5);Q(cr,I[i],R-.25,I[j],R-.25,J[j],R-.25,J[i],R-.25)}}
  // green ventilated strip, dividing upstands, stair heads, tanks, pipes
  {const g='sheet#1f9d74',u0=17.2,u1=38.6,v0=43.4,v1=47.9,c=(v0+v1)/2;m.box(cr,u0+.2,v0+.2,R,u1-.2,v1-.2,R+.95,{skip:'bt'});const q=(...f)=>{f=f.map(p=>[m.sx*p[0],p[1],m.sz*p[2]]);if(m.sx*m.sz<0)f.reverse();k.quad(g,...f)};q([u0,R+.9,v1],[u1,R+.9,v1],[u1,R+1.45,c],[u0,R+1.45,c]);q([u1,R+.9,v0],[u0,R+.9,v0],[u0,R+1.45,c],[u1,R+1.45,c]);
    for(const u of[u0+.2,u1-.2])m.box(cr,u-.02,c-.7,R+.9,u+.02,c+.7,R+1.2,{skip:'b'});k.lod('mid',()=>{for(let i=0;i<9;i++)m.prop('ac_turbo',u0+1.4+i*2.3,R+1.05,v0+.9)})}
  for(const[a,b,c,d]of[[44.6,V0+1.1,44.85,CT[1]],[44.6,CT[3],44.85,V1-1.1],[62,CT[3]+.3,62.25,V1-1.1],[62,V0+1.1,62.25,CT[1]-.3],[78.2,V0+1.1,78.45,V1-1.1],[78.4,30,U1-1.1,30.25]])m.box('plaster#d9d0bb',a,b,R,c,d,R+.32,{skip:'b'});
  for(const[a,b,c,d]of[[41.6,29,47,34.4],[76,39.8,81.2,45.6]]){m.box(cr,a,b,R,c,d,R+2.5,{skip:'b',top:dk});m.box(cr,a-.35,b-.35,R+2.5,c+.35,d+.35,R+2.66)}
  m.box(cr,85,V1-7,R,91,V1-2,R+1.7,{skip:'b',top:dk});for(let i=0;i<4;i++)m.prop('ac_tank',86.2+i*1.3,R+1.7,V1-4.5);
  k.lod('mid',()=>{for(const[a,b]of[[[24,R+.18,26.6],[43.5,R+.18,26.6]],[[80,R+.18,20],[96,R+.18,20]],[[48,R+.18,49.5],[84,R+.18,49.5]]])m.bar('paint#e6e4dc',a,b,.06,6)});
  if(cfg.solar){const add=(u0,v0,u1,v1)=>{const a=m.p(u0,v0),b=m.p(u1,v1);solarRows(k,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),R)};
    add(9.5,26.8,41,42.6);add(46,48.5,84,59.8);add(80,31,96.5,47);add(63.5,11.3,96,27);add(30,11.3,61,24.5)}

  // ==== COURT
  const cs=[[new Strip(m,'u',CT[1],1),CT[0],CT[2],6],[new Strip(m,'u',CT[3],-1),CT[0],CT[2],6],[new Strip(m,'v',CT[0],1),CT[1],CT[3],4],[new Strip(m,'v',CT[2],-1),CT[1],CT[3],4]];
  cs.forEach(([S,a,b,n])=>{const p=(b-a)/n,op=[];for(let i=0;i<n;i++)for(const f of[F1,F2])op.push({x:i*p+.75,y:f+.85-(F1-.35),...W1(p-1.5,1.45,{m:3,t:[.28]})},{x:i*p+.75,y:f+2.55-(F1-.35),...W1(p-1.5,.45,{m:3})});
    S.wall(cr,a,b,-.75,F1-.35,R-.2,op);S.box(cr,a,-.75,F1-.36,b,-.05,F1+.2,{skip:'klr'});S.box(cr,a,-.75,F2-.1,b,.05,F2+.06,{skip:'klr'});
    for(let i=0;i<=n;i++){const s=a+i*p;S.box(br,s-.3,-.75,G,s+.3,0,R-.24,{skip:'bt',solid:true})}});
  // lattice of square openings in front of the two court stairs
  for(const[u,v0,v1,to]of[[CT[0]+.12,28.4,32.9,[1,0]],[CT[2]-.12,41.1,45.6,[-1,0]]]){const ops=[];for(let i=0;i<4;i++)for(let j=0;j<8;j++)ops.push({x:.22+i*1.07,y:.3+j*1.02,w:.8,h:.76});m.wall(cr,[u,v0],[u,v1],to,G+2.6,R+.6,ops,{inner:cr,t:.16,capTop:true,solid:false})}
  const g0=CT[0]-CW,g1=CT[2]+CW,h0=CT[1]-CW,h1=CT[3]+CW,gd=[[g0,h0],[g1,h0],[g1,h1],[g0,h1]];
  m.flat(flr,gd,G,{holes:[court]});m.flat(ins,gd,F1-.35,{holes:[court],down:true});
  for(const[a,b,c,d]of[[g0,h0,g1,CT[1]],[g0,CT[3],g1,h1],[g0,CT[1],CT[0],CT[3]],[CT[2],CT[1],g1,CT[3]]])k.floorPoly(m.pts([[a,b],[c,b],[c,d],[a,d]]),G);
  {for(let i=0;i<4;i++){const a=court[i],b=court[(i+1)%4],c=[(CT[0]+CT[2])/2-(a[0]+b[0])/2,(CT[1]+CT[3])/2-(a[1]+b[1])/2];m.wall(ins,a,b,c,.02,G,[],{solid:false})}
    m.flat('grass#dfe6ba',court,.03);m.flat('paver#c7b9a2',[[58.1,28],[60.25,28],[60.25,46],[58.1,46]],.06);m.flat('paver#c7b9a2',[[47.5,38.25],[75.5,38.25],[75.5,40.25],[47.5,40.25]],.055);
    for(const[u,v,a,b]of[[59.17,28,0,1],[59.17,46,0,-1],[47.5,39.25,1,0],[75.5,39.25,-1,0]]){const w=1.1,u2=u+a*.35,v2=v+b*.35;m.box('terrazzo#b9ab93',Math.min(u,u2)-(b?w:0),Math.min(v,v2)-(a?w:0),0,Math.max(u,u2)+(b?w:0),Math.max(v,v2)+(a?w:0),.24,{skip:'b'});const q=m.p(u+a*.35,v+b*.35);k.push(q[0],0,q[1],m.yaw(a,b));k.ramp(0,0,2.2,.7,.03,G);k.pop()}
    for(const[u,v]of[[52,32],[70.5,32.4],[53.4,42.8],[73,42.6]])m.prop('ac_tree',u,.03,v,[1,0],{s:.95+r()*.35});for(let i=0;i<14;i++)m.prop(r()<.5?'ac_shrub':'ac_flowershrub',CT[0]+1.2+r()*25,.03,i%2?29:45,[1,0],{s:.55+r()*.3});
    for(const u of[56,67])m.prop('stonebench',u,.05,34.6,[0,1])}
  // rooms round the corridor: doors and windows
  const cl=cfg.classroom,yC=F1-.35;
  const ring=[[gd[0],gd[1],[0,1]],[gd[3],gd[2],[0,-1]],[gd[0],gd[3],[1,0]],[gd[1],gd[2],[-1,0]]];
  ring.forEach(([a,b,to],i)=>{const l=Math.hypot(a[0]-b[0],a[1]-b[1]),op=[];if(i===2)op.push({x:.15,y:0,w:2.35,h:2.7,void:true});for(let x=i===2?4.2:1.2,j=0;x<l-3.6;x+=4.7,j++){if(cl&&i===0&&x+a[0]>49.6&&x+a[0]<61.5)continue;op.push(j%2?{x:x+.5,y:1,w:2.4,h:1.3,win:{...DARK,glass:'glass#46525a',mull:3,bars:5}}:{x:x+.6,y:0,w:1.15,h:2.15,door:{m:'wood#6b3f28'}})}
    if(cl&&i===0)op.push({x:51.9-a[0],y:0,w:1.4,h:2.3,void:true});
    m.wall(ins,a,b,to,G,yC,op,{inner:cl&&i===0?'plaster#e9e4d3':undefined,t:.2});k.lod('mid',()=>m.on(a,b,to,G,(q,L,f)=>{for(const o of op)if(o.door){const X=f?L-o.x-o.w:o.x;q.lod('fine',()=>q.boxAB('paint#28304a',X+.2,2.28,0,X+.95,2.46,.03))}}))});
  // lobby from the porch to the corridor
  {const a=22.9,b=g0,v0=19.3,v1=28.1;m.flat(flr,[[22.6,v0],[b+.05,v0],[b+.05,v1],[22.6,v1]],G,{walk:true});m.flat(ins,[[a-.1,v0],[b,v0],[b,v1],[a-.1,v1]],yC,{down:true});
    const dr=x=>({x,y:0,w:1.2,h:2.15,door:{m:'wood#6b3f28'}});m.wall(ins,[a,v0],[b,v0],[0,1],G,yC,[dr(4.2),dr(12)]);m.wall(ins,[a,v1],[b,v1],[0,-1],G,yC,[dr(3),dr(8),dr(15.5)]);m.wall(ins,[a-.02,25.2],[a-.02,v1],[1,0],G,yC);m.wall(ins,[b-.01,v0],[b-.01,25.55],[-1,0],G,yC);
    k.lod('inside',()=>{for(const u of[27,33,39])m.box('lamp#fff6e2',u-.6,23.4,yC-.05,u+.6,23.6,yC-.01);m.prop('ac_notice',29,G,v0+.02,[0,1]);m.prop('ac_notice',32.4,G,v0+.02,[0,1]);m.prop('ac_notice',34.5,G,v1-.02,[0,-1]);m.prop('bench',38,G,v0+.5,[0,1]);m.prop('bench',28.5,G,v1-.5,[0,-1]);m.prop('watercooler',42.8,G,v0+.4,[0,1]);m.prop('dustbin',44,G,v0+.5,[0,1]);m.prop('flowerpot',24,G,19.8);m.prop('flowerpot',24,G,24.8);m.prop('flowerpot',21.8,G,25);m.prop('flowerpot',21.8,G,19.5)});
    k.lod('mid',()=>m.on([22.7,25.3],[22.7,19.1],[-1,0],G+2.8,(q,l)=>q.sign(cfg.door,l/2,.26,.03,4.4,.46,{bg:'#28458c',fg:'#fff',far:90})));
    for(const e of[[24.05,24.2],[20.05,20.2]])m.box('paint:frameDark',22.45,e[0],G,22.75,e[1],G+2.75,{skip:'b'})}
  k.lod('inside',()=>{for(let i=0;i<6;i++)for(const v of[26.6,47.3])m.box('lamp#fff6e2',CT[0]+2+i*4.7,v,yC-.05,CT[0]+3.2+i*4.7,v+.1,yC-.01);for(const[u,v,f]of[[65,h0+.02,[0,1]],[58,h1-.02,[0,-1]],[70,h1-.02,[0,-1]]])m.prop('ac_notice',u,G,v,f)});
  if(cfg.exhibit)k.in(m.sx*9,0,m.sz*1.3,0,()=>cfg.exhibit(m,k));
  if(cl)classroom(W,k,m,ins);
  k.done();return{k,m}}

function classroom(W,k,m){const u0=51.4,u1=61.6,v0=10.7,v1=25.2,y=G,c=F1-.35,w='plaster#ece6d4';
  m.flat('terrazzo#cfc6b2',[[u0,v0],[u1,v0],[u1,v1+.2],[u0,v1+.2]],y+.004,{walk:true});m.flat('plaster#f6f3ea',[[u0,v0],[u1,v0],[u1,v1+.2],[u0,v1+.2]],c-.005,{down:true});
  m.wall(w,[u0,v0],[u0,v1],[1,0],y,c);m.wall(w,[u1,v0],[u1,v1],[-1,0],y,c);m.wall(w,[u0,v0],[u1,v0],[0,1],y,c,[.7,4,7.3].map(x=>({x,y:.95,w:2.2,h:1.5,win:{...DARK,glass:'glass#c8dbe2',mull:3,trans:[.28]}})));
  k.lod('inside',()=>{const bd='plaster#7a4a30';m.box(bd,u0,v0,y,u0+.03,v1,y+.95,{skip:'ib'});m.box(bd,u1-.03,v0,y,u1,v1,y+.95,{skip:'ob'});m.box('wood#8a5a34',53.8,v1-2.2,y,u1-.1,v1,y+.18,{skip:'bp'});
    m.prop('desk',59.7,y+.18,v1-1.35,[0,-1]);m.prop('chair',59.7,y+.18,v1-.75,[0,-1]);
    for(let r=0;r<8;r++)for(let q=0;q<3;q++)m.prop('ac_benchdesk',53.2+q*3.25,y,21.2-r*1.24,[0,1]);
    for(const u of[53.8,59.2])for(const v of[13.4,17.2,21])m.prop('fan',u,c-.4,v);for(const v of[12.6,16.4,20.2]){m.box('lamp#fff6e2',56.1,v,c-.05,57.3,v+.1,c-.01);m.box('lamp#fff6e2',u0+.02,v,y+2.7,u0+.08,v+1.2,y+2.75);m.box('lamp#fff6e2',u1-.08,v,y+2.7,u1-.02,v+1.2,y+2.75)}
    m.box('paint#e8e8e6',57.6,20.5,y+2.35,58,20.9,y+2.5);m.box('steel#bfc2c4',57.78,20.68,y+2.5,57.82,20.72,c)}); // projector on its pole
  k.floorPoly(m.pts([[53.8,v1-2.2],[u1-.1,v1-2.2],[u1-.1,v1],[53.8,v1]]),y+.18);
  m.on([53.8,v1-.01],[u1,v1-.01],[0,-1],y+.18,(q,L,f)=>{const at=x=>f?L-x:x;q.lod('inside',()=>{q.boxAB('wood#5a3c22',at(6.6)-1.05,.85,0,at(6.6)+1.05,2.25,.04);q.boxAB('paint#23392f',at(6.6)-1,.9,.04,at(6.6)+1,2.2,.05);q.boxAB('paint#dcdcd8',at(2.8)-1.75,2.55,0,at(2.8)+1.75,2.68,.09)});
      const cb=document.createElement('canvas');cb.width=512;cb.height=330;let g=cb.getContext('2d');g.fillStyle='#23392f';g.fillRect(0,0,512,330);g.strokeStyle=g.fillStyle='#e9eee6';g.lineWidth=3;g.font='26px "Comic Sans MS",cursive';g.fillText('Bending of beams',24,40);g.fillText('M / I = \u03c3 / y = E / R',24,86);g.strokeRect(60,150,300,18);g.beginPath();for(const x of[60,360]){g.moveTo(x,168);g.lineTo(x-14,192);g.lineTo(x+14,192);g.closePath()}for(let i=0;i<9;i++){g.moveTo(80+i*32,118);g.lineTo(80+i*32,146);g.lineTo(75+i*32,138);g.moveTo(80+i*32,146);g.lineTo(85+i*32,138)}g.moveTo(60,230);g.quadraticCurveTo(210,330,360,230);g.stroke();g.font='20px sans-serif';g.fillText('B.M.D.',382,262);g.fillText('w kN/m',382,136);q.canvas(cb,at(6.6),1.55,.055,1.96,1.26,{bg:true,far:45});
      const cs=document.createElement('canvas');cs.width=640;cs.height=400;g=cs.getContext('2d');g.fillStyle='#f7f9fc';g.fillRect(0,0,640,400);g.fillStyle='#234a86';g.fillRect(0,0,640,62);g.fillStyle='#fff';g.font='700 30px sans-serif';g.fillText('Strength of Materials  |  Unit 2',22,42);g.fillStyle='#222';g.font='24px sans-serif';['Simply supported beam, span L','Uniform load w per metre','Max. moment = wL\u00b2 / 8 at mid span','Max. deflection = 5wL\u2074 / 384 EI'].forEach((t,i)=>g.fillText('\u2022 '+t,30,112+i*42));g.strokeStyle='#c2412c';g.lineWidth=5;g.beginPath();g.moveTo(60,310);g.quadraticCurveTo(320,390,580,310);g.stroke();g.strokeStyle='#234a86';g.strokeRect(60,290,520,18);
      q.canvas(cs,at(2.8),1.5,.06,3.3,2.05,{bg:true,glow:.55,far:45})});
  const face=[0,1],seats=[];for(let r=0;r<8;r++)for(let q=0;q<3;q++)for(const s of[-.6,.6])seats.push(m.spot(53.2+q*3.25+s,y,21.2-r*1.24-.27,face));
  W.anchor('classroom.seats',seats);W.anchor('classroom.board',m.spot(58.6,y+.18,v1-1.5,[0,-1]))}

export default async function build(W){defineProps(W);(W.noTrees||(W.noTrees=[])).push([227.5,231.5,27],...[142,156,170,184,198,212,243,257,271,285,299,313].map(x=>[x,232,10]),...[172,182,192,202,262,274,286,298].map(z=>[227.5,z,9]),...[172,186,200,214,248,262,276,290].map(z=>[120,z,9]));const y=site('r7232771').base;W.claim('r7256248','r7232771','r7256246','r7256247','b150');
  const one=t=>(g,w,h)=>{g.fillStyle='#fff';fit(g,t,w*.5,h*.54,w*.87,h*.6,900,undefined,true)};
  const worn=(g,w,h,t)=>{const q=rng(5);g.fillStyle='#fff';fit(g,t,w*.47,h*.54,w*.31,h*.6,900,undefined,true);for(const[a,b]of[[.02,.3],[.65,.98]]){let x=a*w;while(x<b*w-40){const l=60+q()*130;g.fillStyle=['#7f9fd0','#8fb0dc','#6f8fc6','#9dbbe2'][q()*4|0];g.fillRect(x,h*.08,Math.min(l,b*w-x),h*.84);g.fillStyle='rgba(230,240,255,.55)';for(let i=0;i<7;i++)g.fillRect(x+6+q()*l*.8,h*(.2+.6*q()),10+q()*24,3);x+=l+6}}};
  const beige={old:true,cream:'#d5c8a4',wear:'#d9cdac',pier:'#cfc19c',edge:'#cdbf9a',soffit:'#b3a582',screen:'#dfd8c6',post:'#75452f'};
  const all={y};
  const mid=fn=>(m,k)=>k.lod('mid',()=>fn(m,k));
  block(W,{id:'mech',sx:1,sz:-1,seed:11,cream:'#f8e6c6',pier:'#a26c4a',edge:'#ad7547',soffit:'#64402a',screen:'#f8e6c6',post:'#a26c4a',solar:true,classroom:true,sign:one('DEPARTMENT  OF  MECHANICAL  ENGINEERING'),small:['MECHANICAL','PARKING'],door:'MECHANICAL ENGINEERING',
    exhibit:mid((m,k)=>{m.box('concrete#a9a294',56,40.6,.03,58.4,42,.62,{skip:'b'});const c=m.p(57.2,41.3);k.push(c[0],1.5,c[1],m.yaw(1,0));for(let i=0;i<10;i++){k.pushM(new THREE.Matrix4().makeRotationZ(i*Math.PI/5));k.boxAB('paint#3f6b4e',-.27,.72,-.12,.27,.86,.12);if(i%2)k.boxAB('paint#3f6b4e',-.05,.08,-.05,.05,.74,.05);k.pop()}k.bar('steel#b9bcbe',[0,0,-.9],[0,0,.6],.07,10);k.boxAB('paint#7b2f2a',-.2,-.9,-.75,.2,.12,-.5);k.boxAB('paint#7b2f2a',-.2,-.9,.35,.2,.12,.6);k.pop()})},all);
  block(W,{id:'elec',sx:1,sz:1,seed:12,cream:'#dccdaa',pier:'#74503c',edge:'#77523d',soffit:'#4a3022',screen:'#ddd2b8',post:'#74503c',band:'#2f4f96',sign:(g,w,h)=>worn(g,w,h,'SCIENCE   BLOCK'),small:['NO PARKING','HERE'],door:['\u0935\u093f\u0926\u094d\u092f\u0941\u0924 \u0905\u092d\u093f\u092f\u093e\u0902\u0924\u094d\u0930\u093f\u0915\u0940 \u0935\u093f\u092d\u093e\u0917','DEPARTMENT OF ELECTRICAL ENGINEERING'],
    exhibit:mid(m=>{m.box('concrete#a9a294',56.2,40.4,.03,58.6,42.2,.4,{skip:'b'});m.box('paint#7d8a91',56.6,40.75,.4,58.2,41.85,1.6,{skip:'b'});for(let i=0;i<7;i++)for(const v of[40.5,41.85])m.box('paint#6d7a81',56.7+i*.21,v,.5,56.76+i*.21,v+.25,1.45);for(let i=0;i<3;i++){m.cyl('paint#8c3f2c',56.95+i*.45,1.6,41.3,.09,.45,{r2:.05,seg:8});m.cyl('steel#c9b26a',56.95+i*.45,2.05,41.3,.025,.15,{seg:6})}})},all);
  block(W,{...beige,id:'civil',sx:-1,sz:-1,seed:13,sign:one('DEPARTMENT  OF  CIVIL  ENGINEERING'),small:['CIVIL ENGG.','PARKING'],door:'CIVIL ENGINEERING',
    exhibit:mid(m=>{const f='paint#7a3b2b',y=.05;for(const u of[55,60]){for(const v of[40.9,41.9])m.box(f,u-.08,v-.08,y,u+.08,v+.08,2.2);m.box(f,u-.1,40.8,2.1,u+.1,42,2.3)}for(const v of[40.9,41.9]){m.box(f,55,v-.06,2.18,60,v+.06,2.3);m.box(f,55,v-.05,1.35,60,v+.05,1.45);for(let i=0;i<5;i++)m.beam(f,[55+i,i%2?2.2:1.4,v],[56+i,i%2?1.4:2.2,v],.07,.07)}m.box('concrete#b8b2a4',54.4,40.3,.02,60.6,42.5,.1,{skip:'b'})})},all);
  block(W,{...beige,id:'chem',sx:-1,sz:1,seed:14,solar:true,band:'#3a66b2',sign:(g,w,h)=>{g.fillStyle='#fff';fit(g,'DEPARTMENT OF CHEMICAL ENGINEERING     &',w*.52,h*.29,w*.6,h*.42,900,undefined,true);fit(g,'DEPARTMENT OF MATERIAL SCIENCE AND METALLURGICAL ENGINEERING',w*.52,h*.74,w*.88,h*.42,900,undefined,true)},small:['PARKING'],door:['CHEMICAL ENGINEERING','MATERIALS & METALLURGICAL ENGINEERING'],
    exhibit:mid(m=>{m.box('concrete#a9a294',56,40.4,.03,59,42,.3,{skip:'b'});m.cyl('steel#cfd3d4',57,.3,41.2,.36,3,{seg:14});m.cyl('steel#cfd3d4',57,3.3,41.2,.36,.25,{r2:.08,seg:14});for(let i=1;i<5;i++)m.cyl('steel#aeb3b5',57,.3+i*.6,41.2,.4,.05,{seg:14});m.cyl('steel#cfd3d4',58.4,.3,41.2,.28,1.2,{seg:12});m.bar('steel#c0c4c5',[57,3.5,41.2],[58.4,3.5,41.2],.05,6);m.bar('steel#c0c4c5',[58.4,3.5,41.2],[58.4,1.5,41.2],.05,6)})},all);
  plaza(W,y);
  const wp=(u,v)=>{const c=Math.cos(ROT),s=Math.sin(ROT);return[C0[0]+u*c+v*s,C0[1]-u*s+v*c]},src=['https://www.manit.ac.in/history'];
  const add=(id,name,u,v,fu,fv,text,facts)=>W.addPlace({id,name,cat:'academic',pos:wp(u,v),face:Math.atan2(fu,fv)+ROT,r:32,text,facts,src});
  add('dept-mechanical','Department of Mechanical Engineering',-9,-10.5,.86,-.5,'North-east block of the four departments. The curved cream wall with the round opening hides the entrance porch; behind it three floors run around a planted court. You can walk in and sit in the lecture room.',[['Built','2014-15'],['Floors','3'],['Roof','Rows of solar panels']]);
  add('dept-civil','Department of Civil Engineering',9,-10.5,-.86,-.5,'North-west block, a mirror image of its neighbour across the crossing, still in its plain beige coat. Look for the open concrete frame on the roof corner.',[['Built','2014-15'],['Floors','3']]);
  add('dept-chemical','Chemical Engineering and Materials & Metallurgical Engineering',9,10.5,-.86,.5,'Two departments share the south-west block and one long blue name band. The outer sides have verandahs behind giant piers.',[['Built','2014-15'],['Floors','3'],['Roof','Rows of solar panels']]);
  add('dept-electrical','Electrical Engineering (Science Block)',-9,10.5,.86,.5,'South-east block of the four. Its screen wall carries the name Science Block, and Electrical Engineering is inside.',[['Built','2014-15'],['Floors','3']]);
  W.addAct({id:'classroom',title:'Sit in a lecture',sub:'Ground floor of the Mechanical block',pos:wp(3.5,-23.8),face:Math.PI/2+ROT})}

function plaza(W,y){const k=new Kit(W,'dept:plaza',{at:C0,rot:ROT,y}),p=.055,pv='paver#d2d1cb',red='paver#b8604a';
  // crossing and the four arms, one interlocking surface
  const a=[[-115,-9.3],[-31,-9.3],[-24.2,-7.4],[-21.5,-13],[-13,-19.8],[-6.6,-22.4],[-7.3,-26],[-7.3,-68],[7.3,-68],[7.3,-26],[6.6,-22.4],[13,-19.8],[21.5,-13],[24.2,-7.4],[31,-9.3],[113,-9.3],[113,9.3],[31,9.3],[24.2,7.4],[21.5,13],[13,19.8],[6.6,22.4],[7.3,26],[7.3,84],[-7.3,84],[-7.3,26],[-6.6,22.4],[-13,19.8],[-21.5,13],[-24.2,7.4],[-31,9.3],[-115,9.3]];
  k.flat(pv,a,p,{walk:true});
  for(const s of[-1,1]){k.flat(pv,[[-115,s*9.3],[-99.2,s*9.3],[-99.2,s*61.6],[-115,s*61.6]],p-.004,{walk:true});k.box(red,-115.2,p-.1,s*35.5,.4,.2,52.3,{skip:'b'});for(let i=0;i<8;i++){k.flat('soil#8d7a5c',Array.from({length:10},(_,j)=>[-107+Math.cos(j*.628)*.8,s*(14+i*6.2)+Math.sin(j*.628)*.8]),p+.004);k.prop(i%3?'ac_guard':'ac_tree',-107,p,s*(14+i*6.2),i)}}
  // red kerb course that follows each curved screen wall, kerbs along the wings, manholes
  for(const[sx,sz]of[[1,-1],[1,1],[-1,-1],[-1,1]]){const m=new Mir(k,sx,sz),c=arc([4.9,20.6],[21.6,11.2],1.45),n=16,off=t=>{const q=c.at(t),o=c.at(Math.min(1,t+.01)),z=c.at(Math.max(0,t-.01)),dx=o[0]-z[0],dz=o[1]-z[1],l=Math.hypot(dx,dz);return[q[0]+dz/l*.75,q[1]-dx/l*.75]};for(let i=0;i<n;i++)m.flat(red,[c.at(i/n),c.at((i+1)/n),off((i+1)/n),off(i/n)],p+.015);
    m.box(red,31,9.0,p-.05,99,9.35,p+.09,{skip:'b'});m.box(red,7.0,26,p-.05,7.35,55.5,p+.09,{skip:'b'})}
  // oleanders along the south side of the east-west street, saplings in guards on the other
  const r=rng(77);for(const s of[-1,1])for(let u=34;u<98;u+=2.6+r()*1.1)k.prop(r()<.35?'ac_flowershrub':'ac_shrub',s*u,p,8.35,r()*6,{s:.95+r()*.6});
  for(let u=36;u<98;u+=10.4)for(const s of[-1,1])k.prop('ac_guard',s*u,p,-8.3,r()*6);
  // parked two-wheelers in front of the screen walls and cars beside the wings, as in the photos
  const sc=['ac_scooter','ac_bike','ac_scooter2','ac_bike2','ac_scooter3','ac_bike3'];
  for(const[sx,sz,n]of[[1,-1,9],[1,1,12],[-1,-1,7],[-1,1,8]]){const m=new Mir(k,sx,sz),c=arc([4.9,20.6],[21.6,11.2],1.45);for(let i=0;i<n;i++){const t=.12+.62*(i+r()*.4)/n,q=c.at(t);m.prop(sc[r()*6|0],q[0]-.2,p,q[1]-.3,r()<.7?[.55,.85]:[-.55,-.85])}}
  const cars=['ac_car','ac_car2','ac_car3','ac_car4'];[[1,1,[0,1,3]],[1,-1,[2]],[-1,1,[1,2]],[-1,-1,[0]]].forEach(([sx,sz,l])=>{const m=new Mir(k,sx,sz);l.forEach((c,i)=>m.prop(cars[c],5.2,p,30+i*3.1+r()*.5,[1,0]))});
  k.prop('ac_car',18.5,p,-8.2,1.1);for(const[x,z,f]of[[-6.7,-34,1.57],[6.7,34,-1.57]])k.prop('lamppost',x,p,z,f);
  k.done()}
