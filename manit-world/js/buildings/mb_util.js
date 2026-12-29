// Facade systems of the Main Building, measured from photographs. All functions draw inside a wall frame:
// p0 = left end, p1 = right end as seen from outside, x along the wall, y up from the ground, z = 0 on the real footprint line.
import {rng} from '../core/util.js';
export const C={cream:'plaster#f8f3e6',white:'plaster#f7f4ec',cap:'plaster#f1ebda',red:'stone#c4564a',redPaint:'plaster#b5483d',redDark:'plaster#96453a',frame:'paint#cdcfca',frameD:'paint#8f938f',glass:'glass#26323a',pipe:'paint#9a352b',ac:'paint#dcdad3',brown:'concrete#cda194',pier:'concrete#b38c82',hood:'plaster#f2ecdd',roof:'roofdeck#ffffff'};
// levels above the ground outside: ground floor .45, first floor 4.35, roof slab 8.3, parapet 9.3 (two storeys)
export const LV={gf:.45,ff:4.35,roof:8.3,top:9.3,tallRoof:12.5,tall:13.4};
/** Quad facing +z in the current frame. */
export const fq=(k,m,x0,y0,x1,y1,z)=>k.poly(m,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],[0,0,1]);
const inGap=(gaps,a,b)=>gaps&&gaps.some(g=>a<g[1]-.02&&b>g[0]+.02);
/** Solid wall between gaps: colliders along the facade line. */
function solids(k,L,gaps,y0,y1,z0=-.35,z1=0){let x=0;for(const g of[...(gaps||[])].sort((a,b)=>a[0]-b[0])){if(g[0]-x>.05)k.collide(x,z0,g[0],z1,y0,y1);k.collide(g[0],z0,g[1],z1,3.2,y1);x=g[1]}if(L-x>.05)k.collide(x,z0,L,z1,y0,y1)}
/** Parapet band that closes the roof edge, with its inner face. */
export function parapet(k,L,y0,y1,m=C.cream,proj=.08,t=.2){k.boxAB(m,0,y0,-t,L,y1,proj,{skip:'lr'})}
function ac(k,x,y,z){k.boxAB(C.ac,x-.42,y,z,x+.42,y+.52,z+.38,{skip:'k'});k.lod('fine',()=>{for(let i=0;i<4;i++)k.boxAB('paint#8c8f8d',x-.36,y+.08+i*.1,z+.381,x+.1,y+.12+i*.1,z+.387,{skip:'k'})})}
/** F1: the street face. Red rough-stone piers, cream spandrels, dark windows under projecting sunshade boxes, cream lintel and parapet bands.
 *  o: pier, win (widths), first:[pier,win] different first bay, solid0/solid1 metres of blank red wall at the ends, storeys [0,1], ac share, pipes every n piers, gaps [[x0,x1]..], y0 */
export function streetFace(k,p0,p1,o={}){k.onWall(p0,p1,0,(k,L)=>{
  const r=rng(o.seed||Math.round(L*31+p0[0]*7+p0[1]*3)),pier=o.pier||1.55,win=o.win||1.65,G=-.2,wide=win>1.3;let x=0;const piers=[],wins=[];
  if(o.solid0){piers.push([0,o.solid0]);x=o.solid0}else if(o.first){piers.push([0,o.first[0]]);wins.push([o.first[0],o.first[0]+o.first[1]]);x=o.first[0]+o.first[1]}
  const start=x,endPier=o.solid1||pier,lead=o.solid0?0:pier,room=L-start-endPier;let n=Math.max(0,Math.round((room+(o.solid0?pier:0))/(pier+win)));if(room<win)n=0;
  if(n===0)piers.push([start,L]);else{const pw=o.solid0?(room-n*win)/Math.max(1,n-1):(room-n*win)/n;for(let i=0;i<n;i++){if(!(o.solid0&&i===0)){piers.push([x,x+pw]);x+=pw}wins.push([x,x+win]);x+=win}piers.push([x,L])}
  const ST=[{y0:0,sill:1.65,hood:3.08,head:4.14,p1:4.14},{y0:4.6,sill:5.77,hood:7.22,head:8.0,p1:8.0}],use=o.storeys||[0,1];
  // bands
  if(use.includes(0)){k.boxAB(C.cap,0,4.14,G,L,4.5,-.05,{skip:'klr'});k.boxAB(C.cream,0,4.5,G,L,4.62,.16,{skip:'klr'})}
  k.boxAB(C.cap,0,8.0,G,L,8.5,-.05,{skip:'klr'});parapet(k,L,8.5,9.3,C.cream,.1);
  const top=o.top;if(top)fq(k,C.white,0,9.3,L,top,G);
  use.forEach(s=>{const q=ST[s];
    for(const[a,b]of piers){if(s===0&&inGap(o.gaps,a,b))continue;k.boxAB(C.red,a,q.y0,G,b,q.p1,0,{skip:(a<.01?'l':'')+(b>L-.01?'r':'')+'ktb'})}
    for(const[a,b]of wins){if(s===0&&inGap(o.gaps,a,b)){k.boxAB(C.cream,a,3.2,G,b,q.head,-.06,{skip:'klrt'});continue}
      fq(k,C.cream,a,q.y0,b,q.sill,G+.06);fq(k,C.glass,a,q.sill,b,q.head,G);
      const m=.09,hx=.1;k.boxAB(C.hood,a-hx+.01,q.hood,G,b+hx-.01,q.hood+.2,.46,{skip:'k'});
      if(r()<(o.ac??.22)){const c=wide?b-.55:(a+b)/2+.04;k.lod('mid',()=>ac(k,c,q.sill+.04,-.12))}
      k.lod('mid',()=>{const z=G+.035,F=C.frame;k.boxAB(C.cap,a-.02,q.sill-.07,G,b+.02,q.sill,.02,{skip:'klr'});
        fq(k,C.cream,a,q.sill,a+m,q.head,z+.02);fq(k,C.cream,b-m,q.sill,b,q.head,z+.02);
        const xs=wide?3:2,X0=a+m,W=b-m-X0,H1=q.hood;for(let i=0;i<=xs;i++){const c=X0+W*i/xs;fq(k,F,Math.max(X0,c-.03),q.sill,Math.min(X0+W,c+.03),H1,z);fq(k,F,Math.max(X0,c-.025),H1+.2,Math.min(X0+W,c+.025),q.head,z)}
        fq(k,F,X0,q.sill,X0+W,q.sill+.06,z);fq(k,F,X0,q.sill+.46,X0+W,q.sill+.51,z);fq(k,F,X0,q.hood+.42,X0+W,q.hood+.46,z)})}});
  k.lod('mid',()=>{piers.forEach(([a,b],i)=>{const c=(a+b)/2;for(const[y,yy]of[[4.14,4.5],[8.0,8.5]]){if(y<5&&!use.includes(0))continue;k.boxAB(C.cap,a+.02,y,-.05,b-.02,yy,.02,{skip:'kb'});k.boxAB(C.cap,c-.16,y+.1,.02,c+.16,yy-.02,.3,{skip:'k'})}
    const pe=o.pipes??3;if(pe&&i%pe===1&&b-a<3){const px=b-.22;k.boxAB(C.pipe,px-.05,use.includes(0)?0:4.6,0,px+.05,8.42,.11,{skip:'kb'});k.boxAB('paint#4a3a34',px-.11,8.36,.02,px+.11,8.56,.24,{skip:'k'})}})});
  if(o.solid!==false)solids(k,L,o.gaps,0,top||9.3)})}
/** F2: court side with an open verandah on both floors. White bands, square red (or white) piers standing proud, rooms set back behind. */
export function verandahFace(k,p0,p1,o={}){k.onWall(p0,p1,0,(k,L)=>{
  const pitch=o.pitch||4.2,n=Math.max(1,Math.round(L/pitch)),P=L/n,D=o.depth||2.2,PM=o.pierM||C.red,pr=o.proj??.42,r=rng(o.seed||Math.round(L*17+p0[0]*5+p0[1])),W=o.wall||C.white,e0=o.e0??0,e1=o.e1??0;
  parapet(k,L,8.45,9.3,C.white,.06,.2);k.boxAB(C.white,0,8.02,-.16,L,8.45,0,{skip:'klrt'});
  k.boxAB(C.white,0,4.02,-.14,L,5.3,.02,{skip:'lr'});
  k.boxAB(C.white,0,6.95,-.1,L,7.07,.34,{skip:'lr'});
  if(o.lowHood!==false)k.boxAB(C.white,0,2.92,-.1,L,3.04,.34,{skip:'lr'});
  // slabs: plinth, first floor, ceilings
  k.quad('terrazzo#b7a592',[0,.45,0],[L,.45,0],[L,.45,-D],[0,.45,-D]);fq(k,'plaster#b9b0a0',0,0,L,.45,0);
  k.quad('terrazzo#b7a592',[0,4.35,-.14],[L,4.35,-.14],[L,4.35,-D],[0,4.35,-D]);
  k.quad(C.white,[0,4.02,-D],[L,4.02,-D],[L,4.02,-.14],[0,4.02,-.14]);k.quad(C.white,[0,8.02,-D],[L,8.02,-D],[L,8.02,-.16],[0,8.02,-.16]);
  const capQ=(x,s)=>{const q=[[x,.45,0],[x,.45,-D],[x,8.02,-D],[x,8.02,0]];k.poly(W,s>0?q:[q[1],q[0],q[3],q[2]],s>0?[[0,.45],[D,.45],[D,8.02],[0,8.02]]:[[D,.45],[0,.45],[0,8.02],[D,8.02]],[s,0,0]);k.collide(x-.15,-D,x+.15,-.1,0,9.3)};if(!o.open0)capQ(.01,1);if(!o.open1)capQ(L-.01,-1);
  // rooms behind
  const gaps=o.gaps||[];const back=(y0,y1,skipG)=>{let x=0;const put=(a,b,ya,yb)=>b-a>.02&&fq(k,W,a,ya,b,yb,-D);if(skipG)for(const g of gaps){put(x,g[0],y0,y1);put(g[0],g[1],3.2,y1);x=g[1]}put(x,L,y0,y1)};back(.45,4.02,true);back(4.35,8.02,false);
  for(let i=0;i<=n;i++){const c=Math.min(L-.24,Math.max(.24,i*P));if(o.open0&&i===0||o.open1&&i===n)continue;if(!inGap(gaps,c-.24,c+.24)){k.boxAB(PM,c-.24,0,-.2,c+.24,4.02,pr,{skip:'b'});k.collide(c-.24,-.2,c+.24,pr,0,4)}k.boxAB(PM,c-.24,4.5,.02,c+.24,8.45,pr,{skip:'k'})}
  k.lod('mid',()=>{for(let s=0;s<2;s++){const y=s?4.35:.45;for(let i=0;i<n;i++){const a=i*P+.35,b=(i+1)*P-.35;if(!s&&inGap(gaps,a,b))continue;const dr=r()<.55,z=-D+.02;if(dr){const dx=r()<.5?a:b-1.05;k.boxAB(o.doorM||'wood#5d6f73',dx,y,-D,dx+1.05,y+2.2,z+.03,{skip:'kb'});fq(k,C.glass,dx,y+2.25,dx+1.05,y+2.85,z);const wx=dx<a+.1?dx+1.3:a;const ww=b-a-1.3;if(ww>.8){fq(k,C.glass,wx,y+1,wx+ww,y+2.85,z);for(let j=0;j<=3;j++)fq(k,C.frame,wx+ww*j/3-.03,y+1,wx+ww*j/3+.03,y+2.85,z+.02);fq(k,C.frame,wx,y+2.2,wx+ww,y+2.26,z+.02)}}else{fq(k,C.glass,a,y+1,b,y+2.85,z);for(let j=0;j<=4;j++)fq(k,C.frame,a+(b-a)*j/4-.03,y+1,a+(b-a)*j/4+.03,y+2.85,z+.02);fq(k,C.frame,a,y+2.2,b,y+2.26,z+.02)}}}});
  k.lod('fine',()=>{for(let i=0;i<n;i++)if(i%2===0)for(const y of[3.7,7.7])k.boxAB('lamp#fff6e0',(i+.5)*P-.55,y,-D+.03,(i+.5)*P+.55,y+.05,-D+.08,{skip:'k'})});
  // walkable ground verandah
  k.floor(L/2,-D/2+.1,L,D+.2,.45);k.collide(0,-D-.25,gaps[0]?gaps[0][0]:L,-D,0,9.3);gaps.forEach((g,i)=>{const nx=gaps[i+1]?gaps[i+1][0]:L;if(nx-g[1]>.05)k.collide(g[1],-D-.25,nx,-D,0,9.3)});
  for(const g of[...gaps,...(o.steps||[])]){k.boxAB('concrete#a99f90',g[0],0,0,g[1],.15,.9,{skip:'kb'});k.boxAB('concrete#a99f90',g[0],.15,0,g[1],.3,.55,{skip:'kb'})}
 })}
/** Architecture department: white open corridors on every floor, maroon columns and floor beams, deep white sunshade slabs, painted columns below.
 *  o: fl floor heights, eave, top, pitch, open (ground floor has its own rooms behind), gaps, steps, art */
export function archFace(k,p0,p1,o={}){k.onWall(p0,p1,0,(k,L)=>{const fl=o.fl||[.45,4.35],ev=o.eave||8.4,top=o.top||9.3,n=Math.max(1,Math.round(L/(o.pitch||3.4))),P=L/n,D=o.depth||2.3,W=C.white,MA='plaster#8f3a3c',MD='paint#8b2f33',r=rng(o.seed||Math.round(L*31+p0[0]*3)),gaps=o.gaps||[];
  parapet(k,L,ev+.02,top,W,0,.2);k.boxAB(MA,0,ev-.42,-.16,L,ev+.02,.03,{skip:'klr'});k.boxAB('plaster#efe9dc',-.02,top-.02,-.24,L+.02,top+.05,.07,{skip:'b'});
  fl.forEach((y,s)=>{const nx=s<fl.length-1?fl[s+1]-.02:ev,B=s||!o.open;
    if(s){k.boxAB(MA,0,y-.45,-.16,L,y+.02,.03,{skip:'klr'});k.boxAB(W,0,y+.02,-.16,L,y+1.02,-.02,{skip:'klrb'});k.quad('terrazzo#b7a592',[0,y,-.16],[L,y,-.16],[L,y,-D],[0,y,-D])}
    else if(B){k.quad('terrazzo#b7a592',[0,y,0],[L,y,0],[L,y,-D],[0,y,-D]);fq(k,'plaster#d9d0c0',0,0,L,y,0)}
    if(B)k.quad(W,[0,nx-.44,-D],[L,nx-.44,-D],[L,nx-.44,-.16],[0,nx-.44,-.16]);
    if(s)for(let i=0;i<n;i++)k.boxAB(W,i*P+.17,nx-.92,-.16,(i+1)*P-.17,nx-.66,.88,{skip:'k'});
    if(B){let x=0;const put=(a,b,ya,yb)=>b-a>.02&&fq(k,'plaster#efeae0',a,ya,b,yb,-D);if(!s)for(const g of gaps){put(x,g[0],y,nx);put(g[0],g[1],3.2,nx);x=g[1]}put(x,L,y,nx);
      k.lod('mid',()=>{const z=-D+.02;for(let i=0;i<n;i++){const a=i*P+.35,b=(i+1)*P-.3;if(!s&&inGap(gaps,a,b))continue;const d=r()<.5,X=d?a+1.25:a+.2;if(d){k.boxAB('wood#8a4226',a,y,-D,a+1.0,y+2.15,z+.03,{skip:'kb'});fq(k,'glass#26323a',a+.05,y+2.22,a+.95,y+2.6,z)}for(let j=0;j<(d?1:2);j++){const u=X+j*1.35;if(u+1>b)break;k.boxAB('paint#5b4a42',u-.05,y+.95,-D,u+1.05,y+2.4,z+.01,{skip:'k'});fq(k,'glass#1e272d',u,y+1,u+1,y+2.35,z+.02);for(let q=1;q<6;q++)fq(k,'paint#7c6f66',u,y+1+q*.22,u+1,y+1.03+q*.22,z+.03)}
          if(r()<.42){const c=a+.7+r()*1.2;k.boxAB(C.ac,c-.42,y+2.62,z,c+.42,y+3.14,z+.36);k.boxAB('paint#b9b7ae',c-.2,y+2.68,z+.36,c+.24,y+3.08,z+.37)}}});k.lod('fine',()=>{for(let i=0;i<n;i+=2)k.boxAB('lamp#fff6e0',(i+.5)*P-.55,nx-.6,-D+.03,(i+.5)*P+.55,nx-.55,-D+.08,{skip:'k'});k.boxAB('paint#3a3a3c',0,nx-.75,-D+.02,L,nx-.71,-D+.05,{skip:'k'})})}});
  for(let i=0;i<=n;i++){const c=Math.min(L-.24,Math.max(.24,i*P));if(!inGap(gaps,c-.24,c+.24)){k.boxAB(W,c-.24,0,-.42,c+.24,ev-.4,0,{skip:'b'});k.collide(c-.24,-.42,c+.24,.02,0,4)}else k.boxAB(W,c-.24,4,-.42,c+.24,ev-.4,0);
    k.boxAB(MA,c-.13,inGap(gaps,c-.2,c+.2)?4:0,0,c+.13,top-.06,.1,{skip:'kb'});if(i%2===1)k.cyl(MD,Math.min(L-.1,c+.2),.1,.11,.07,ev,{seg:7});
    // black patterns that students painted on the white columns
    if(o.art!==false&&!inGap(gaps,c-.24,c+.24))k.lod('mid',()=>{const K='paint#16171a',y0=1.05,z=.012,q=(x0,y0,x1,y1)=>{for(const e of[x0<c?1:0])if(x1>x0)fq(k,K,x0,y0,x1,y1,z)},l=c-.23,R=c-.14,t=(i*5+Math.round(L))%6;const side=(fn)=>{for(const[X0,X1]of[[c-.24,c-.13],[c+.13,c+.24]])fn(X0,X1)};
      side((a,b)=>{const m=(a+b)/2;if(t===0)for(let j=0;j<11;j++)fq(k,K,a,y0+j*.16,b,y0+j*.16+.05+j*.007,z);else if(t===1)for(let j=0;j<8;j++)k.poly(K,[[m,y0+j*.2,z],[b,y0+j*.2+.1,z],[m,y0+j*.2+.2,z],[a,y0+j*.2+.1,z]],[[0,0],[1,0],[1,1],[0,1]],[0,0,1]);else if(t===2)for(let j=0;j<6;j++)k.tri(K,[a,y0+j*.27,z],[b,y0+j*.27,z],[j%2?a:b,y0+j*.27+.25,z]);else if(t===3)for(let j=0;j<7;j++){const s=.05-Math.abs(j-3)*.008,Y=y0+.1+j*.23,p=[];for(let u=0;u<8;u++)p.push([m+Math.cos(u*.785)*s,Y+Math.sin(u*.785)*s*1.5,z]);k.poly(K,p,p.map(v=>[v[0],v[1]]),[0,0,1])}else if(t===4){fq(k,K,a,y0,b,y0+.55,z);fq(k,K,a,y0+.75,b,y0+.9,z);fq(k,K,a,y0+1.1,b,y0+1.62,z)}else for(let j=0;j<9;j++)fq(k,K,j%2?a:m,y0+j*.18,j%2?m:b,y0+j*.18+.18,z)})})}
  if(!o.open){k.floor(L/2,-D/2+.1,L,D+.2,.45);k.collide(0,-D-.25,gaps[0]?gaps[0][0]:L,-D,0,top);gaps.forEach((g,i)=>{const nx=gaps[i+1]?gaps[i+1][0]:L;if(nx-g[1]>.05)k.collide(g[1],-D-.25,nx,-D,0,top)});for(const g of[...gaps,...(o.steps||[])]){k.boxAB('concrete#a99f90',g[0],0,0,g[1],.15,.9,{skip:'kb'});k.boxAB('concrete#a99f90',g[0],.15,0,g[1],.3,.55,{skip:'kb'})}
    for(const x of[.01,L-.01]){const s=x<1?1:-1,q=[[x,.45,0],[x,.45,-D],[x,ev,-D],[x,ev,0]];k.poly(W,s>0?q:[q[1],q[0],q[3],q[2]],[[0,0],[D,0],[D,8],[0,8]],[s,0,0])}}
  else{k.quad(W,[0,4,-2.6],[L,4,-2.6],[L,4,-.3],[0,4,-.3]);for(const x of[.01,L-.01]){const s=x<1?1:-1,q=[[x,4,0],[x,4,-D],[x,ev,-D],[x,ev,0]];k.poly(W,s>0?q:[q[1],q[0],q[3],q[2]],[[0,0],[D,0],[D,8],[0,8]],[s,0,0])}}})}
/** F3: the tall ranges. Thin full-height fins, white spandrel bands, continuous dark glazing with a slim hood line. o: pitch, storeys (how many from the top are visible), open: ground floor on stilts */
export function finFace(k,p0,p1,o={}){k.onWall(p0,p1,0,(k,L)=>{
  const n=Math.max(1,Math.round(L/(o.pitch||2.87))),P=L/n,from=o.from||0,F=[0,4.35,8.4],top=o.top||13.4,fin=o.fin||'plaster#d9b9ad',sp=o.spandrel||C.white,G=-.32,r=rng(Math.round(L*13+p0[0])),ph=o.proj??.12;
  parapet(k,L,12.35,top,sp,0,.25);
  const gp=o.gaps&&o.gaps[0];F.forEach((y,s)=>{if(s<from)return;const nx=s<2?F[s+1]-.35:12.35;if(s===0&&gp){for(const[a,b]of[[0,gp[0]],[gp[1],L]]){k.boxAB(sp,a,0,G,b,1.45,0,{skip:'kb'});fq(k,C.glass,a,1.4,b,nx,G);k.boxAB(sp,a,nx-.62,G,b,nx-.5,.1,{skip:'k'})}k.boxAB(sp,gp[0],3.2,G,gp[1],nx,0,{skip:'kt'});return}
    if(!(s===0&&o.open)){if(s>0||from===0){const y0=s?y-.35:0;k.boxAB(sp,0,y0,G,L,y+1.05+(s?0:.45),0,{skip:'klrb'})}
      fq(k,C.glass,0,y+1,L,nx,G);
      k.boxAB(sp,0,nx-.62,G,L,nx-.5,.1,{skip:'klr'});
      k.lod('mid',()=>{for(let i=0;i<n;i++){const a=i*P+.12,b=(i+1)*P-.12;fq(k,o.panel||C.redPaint,a,y+1.02,a+.34,nx-.62,G+.03);for(let j=0;j<3;j++){const c=a+.36+(b-a-.36)*j/2;fq(k,C.frame,c-.03,y+1.02,c+.03,nx-.62,G+.04)}fq(k,C.frame,a+.34,y+1.55,b,y+1.6,G+.04);if(r()<(o.ac??.12))ac(k,(a+b)/2+.2,y+1.08,G+.1)}})}
    else{const D=o.depth||2.6;k.quad(C.white,[0,4,-D],[L,4,-D],[L,4,G],[0,4,G]);k.boxAB(sp,0,4,G,L,4.2,0,{skip:'klrt'})}});
  for(let i=0;i<=n;i++){const c=Math.min(L-.08,Math.max(.08,i*P)),y0=from?(from===2?8:4):inGap(o.gaps,c-.08,c+.08)?4:0;k.boxAB(fin,c-.08,y0,G,c+.08,top-.15,ph,{skip:'kb'})}
  if(o.pipes)k.lod('mid',()=>{for(let i=1;i<n;i+=2)k.boxAB(C.pipe,i*P+.1,from?8:0,0,i*P+.18,12.3,.09,{skip:'kb'})});
  if(o.solid!==false&&!o.open)solids(k,L,o.gaps,from?F[from]-.4:0,top)})}
/** Plain wall with a parapet, for ends and stair towers. */
export function blankFace(k,p0,p1,o={}){k.onWall(p0,p1,0,(k,L)=>{const y0=o.y0||0,y1=o.y1||9.3,m=o.m||C.white;
  if(o.red){fq(k,C.red,0,y0,L,4.14,0);k.boxAB(C.cap,0,4.14,-.2,L,4.5,.02,{skip:'klr'});k.boxAB(C.cream,0,4.5,-.2,L,4.62,.16,{skip:'klr'});fq(k,C.red,0,4.62,L,8,0);k.boxAB(C.cap,0,8,-.2,L,8.5,.02,{skip:'klr'});parapet(k,L,8.5,9.3,C.cream,.1)}
  else{fq(k,m,0,y0,L,y1-.9,0);parapet(k,L,y1-.9,y1,m,0)}
  for(const w of o.wins||[]){k.lod('base',()=>fq(k,C.glass,w[0],w[1],w[0]+w[2],w[1]+w[3],.02));k.lod('mid',()=>{const F=C.frame;for(const x of[w[0],w[0]+w[2]/2,w[0]+w[2]])fq(k,F,x-.04,w[1],x+.04,w[1]+w[3],.04);for(const y of[w[1],w[1]+w[3]/2,w[1]+w[3]])fq(k,F,w[0],y-.04,w[0]+w[2],y+.04,.04);k.boxAB(C.hood,w[0]-.1,w[1]+w[3]+.04,0,w[0]+w[2]+.1,w[1]+w[3]+.12,.35,{skip:'k'})})}
  if(o.pipes)k.lod('mid',()=>{for(const x of o.pipes)k.boxAB(C.pipe,x-.06,y0,0,x+.06,y1-.2,.11,{skip:'k'})});
  if(o.solid!==false)solids(k,L,o.gaps,y0,y1)})}
/** Flat roof with optional openings. */
export function roof(k,x0,z0,x1,z1,y,m=C.roof,holes=[]){k.flat(m,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y,{holes:holes.map(h=>[[h[0],h[1]],[h[2],h[1]],[h[2],h[3]],[h[0],h[3]]])})}
/** White painted strip across a roof. */
export const band=(k,x0,z0,x1,z1,y)=>k.boxAB('plaster#efece4',x0,y,z0,x1,y+.14,z1,{skip:'b'});
/** Keep trees, bushes and street furniture out of a polygon (footprints that the map data does not hold). */
export function reserve(W,poly,bit=2){const L=W._land;if(!L||!L.clr)return;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of poly){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  for(let z=Math.floor(z0);z<=z1;z++)for(let x=Math.floor(x0);x<=x1;x++){const px=x+.5,pz=z+.5;let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>pz)!==(b[1]>pz)&&px<(b[0]-a[0])*(pz-a[1])/(b[1]-a[1])+a[0])c=!c}if(!c)continue;const i=x-L.X0,j=z-L.Z0;if(i>=0&&j>=0&&i<L.NX&&j<L.NZ)L.clr[j*L.NX+i]|=bit}}
const TC=[['4f6b2b',.30,.42,.17],['647f36',.39,.5,.21],['8f9c3a',.56,.61,.23],['e0b52a',.88,.71,.16],['b8433a',.72,.26,.23]].map(([h,r,g,b])=>({h,r,g,b}));
/** Small plant for flower beds: a real one from env/flora.js. The colour of ref picks a green bush, a yellow or a red flowering one. s = radius in metres. */
export function tuft(W,ref,x,y,z,s=.3){const m=/#([0-9a-f]{6})/i.exec(ref),v=m?[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)/255):[.3,.42,.17];let b=0,bd=9;TC.forEach((c,i)=>{const d=Math.hypot(c.r-v[0],c.g-v[1],c.b-v[2]);if(d<bd){bd=d;b=i}});
  const q=b===3?['caes',s*.95,1,[1.15,1.45,.55]]:b===4?['boug',s*.95,1,[1.5,1,.42]]:['shrub',s*1.15,.8,[[.95,1,1],[1.2,1.12,.9],[1.75,1.45,.6]][b]];(W.plantings||(W.plantings=[])).push([q[0],x,z,q[1],q[2],0,q[3],(x*7.3+z*3.1)%6.28,y])}
/** Clipped hedge of real leaves along world points: w wide, h high, col tint. */
export function hedgeRow(W,pts,w,h,col,yf){const pl=W.plantings||(W.plantings=[]),rows=Math.max(1,Math.round(w/.58)),s=Math.max(.6,w/rows/.58),st=.96*s;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,n=Math.max(1,Math.round(l/st)),ry=Math.atan2(-uz,ux);for(let j=0;j<n;j++)for(let r=0;r<rows;r++){const t=(j+.5)/n*l,o=(r-(rows-1)/2)*w/rows*.94,x=a[0]+ux*t-uz*o,z=a[1]+uz*t+ux*o,k=.95+.1*Math.abs(Math.sin(x*3.1+z*5.7));pl.push(['hedge',x,z,s*Math.max(1,l/n/s)*1.02,h/.78/s*k,0,col,ry+((j+r)&1?Math.PI:0),yf?yf(x,z):undefined])}}}
/** Cover an ellipsoid with leaf triangles whose normals point outwards. */
export function leaves(q,mats,x,y,z,R,Ry,n,size,seed=1){const r=rng(seed);for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,a=i*2.39996+r()*.5,s=Math.sqrt(1-u*u),N=[s*Math.cos(a),u,s*Math.sin(a)],k=.9+r()*.2,P=[x+N[0]*R*k,y+N[1]*Ry*k,z+N[2]*R*k],t=[-Math.sin(a),0,Math.cos(a)],b=[-u*Math.cos(a),s,-u*Math.sin(a)],w=r()*6.28,c=Math.cos(w),d=Math.sin(w),z1=size*(.75+r()*.5),pt=(e,f,g)=>[P[0]+(t[0]*(e*c-f*d)+b[0]*(e*d+f*c))*z1+N[0]*g,P[1]+(t[1]*(e*c-f*d)+b[1]*(e*d+f*c))*z1+N[1]*g,P[2]+(t[2]*(e*c-f*d)+b[2]*(e*d+f*c))*z1+N[2]*g];q.poly(mats[r()*mats.length|0],[pt(-.5,-.4,0),pt(.5,-.4,0),pt(0,.75,.18*size)],[[0,0],[1,0],[0,1]],[N[0],N[1]*.8+.25,N[2]])}}
