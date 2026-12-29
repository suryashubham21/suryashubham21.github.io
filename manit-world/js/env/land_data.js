// Ground cover of the campus: a 1 m raster of surfaces, signed distances to paved edges, tree density. Shared by ground, street, flora and city.
import {rng,smooth,clamp,inPoly} from '../core/util.js';
export const SURF=['grass','soil','road','paver','court','water','floor'];
const GR=0,SO=1,RO=2,PA=3,CO=4,WA=5,FL=6;
// ---- roads that are not plain asphalt
export const GREYROAD=new Set([367580270,1148208626,1148208627,954472655]),DIRTROAD=new Set([359826209,954155974,367366678,954161528,954161530,954161531,954161532,954239640,359826208]);
/** The main avenue: divided from the gate to the fork, then on along the housing. */
export const AVENUE=[305892930,374426109,374426232,374426233,374426234,374426235,359826176];
export const KERBED={bw:[...AVENUE,359826186],by:[333495244,333495245,305893258]};
export const MAINROADS=new Set([...AVENUE,359826186,333495244,333495245,305893258,333495249,359826200,359826187,359826191,359826205,359826215,360277033,359826206,360277036,419694745,419685536,359826214,954155978,698806784,359826204,419685530,954155975,959681095,959681093]);
/** Forecourt in front of the Main Building's west face. */
export const FORECOURT=[[9,-113],[21,-113],[21,-51],[15.3,-51],[15.3,-28],[25,-28],[25,16],[17,16],[7,3],[3.5,-20],[2.5,-62],[5,-90]];
/** Front garden with its axis from the flag (-129,-94) to the round bed (-50,-48). */
export const GARDEN=[[-171,-91],[-161,-78],[-82,-21],[-65,-9],[-58,-5],[-19,-5],[-15,-77],[-48,-78],[-65,-80],[-100,-104],[-141,-131],[-170,-100]];
/** Round open reservoir west of Manit Lake Road. */
export const RESERVOIR={x:215,z:845,r:14};
const RED=[ // red and pink interlocking pavers
  [[232,-151],[462,-151],[467,-140],[463,-128],[232,-128]],[[352,-128],[366,-128],[366,-78],[352,-78]],[[366,-128],[379,-128],[379,-77],[366,-77]],[[352,-80],[402,-80],[402,-68],[352,-68]],
  [[-66,3],[-79,33],[-26,36],[-25,5]],[[268,122],[276,122],[276,152],[262,152],[262,128]],[[52,78],[104,78],[104,86],[52,86]],
  [[155,-73],[188,-73],[188,-49],[155,-49]],[[139,-31],[197,-31],[197,-15],[139,-15]],[[-218,-122],[-190,-102],[-184,-111],[-212,-131]]];
// tiled forecourts of Hostels 8 and 10, as wide as in the photographs
const HOSTEL_YARDS=[[[696.1,646.7],[760.1,647.8],[759.5,684.8],[695.5,683.7]],[[717.3,655.3],[753.3,656.3],[751.6,719.2],[715.6,718.3]],[[552.6,771.2],[488.7,774.4],[486.8,737.5],[550.7,734.3]],[[529.1,764.3],[493.1,764.3],[493.0,701.3],[529.0,701.3]],[[717.8,815.1],[653.8,817.6],[652.4,780.6],[716.3,778.1]],[[696.2,808.6],[660.2,809.0],[659.4,746.0],[695.4,745.6]],[[700,664.5],[743.3,665.6],[743.5,702.3],[700.1,700.6]]];
const GREY=[...HOSTEL_YARDS, // grey interlocking pavers: hostel yards, the streets and the plaza between the four department blocks
  [[112,157],[341,157],[341,165],[112,165]],[[112,216],[341,216],[341,241],[112,241]],[[215,160],[233,160],[233,316],[215,316]],[[196,204],[250,204],[256,224],[250,250],[198,252],[190,228]],[[214,306],[232,306],[232,318],[208,318]],
  [[40,38],[96,38],[96,46],[40,46]]];
const SOIL=[ // bare earth: polygon, strength, feather
  [[[238,-128],[318,-128],[318,-34],[346,-12],[348,38],[236,36]],.86,9],[[[-62,120],[70,112],[86,160],[74,212],[20,222],[-50,214]],.95,12],[[[-60,205],[-30,205],[-48,262],[-62,300],[-74,300]],.8,8],
  [[[128,-196],[226,-196],[226,-146],[128,-146]],.95,7],[[[64,-172],[124,-172],[124,-146],[70,-146]],.7,6],[[[26,-184],[64,-205],[120,-232],[122,-178],[60,-172],[26,-172]],.55,14],[[[52,86],[108,80],[108,112],[44,112]],.85,6],
  [[[60,-232],[88,-262],[330,-392],[362,-396],[340,-360],[130,-222]],.55,14],[[[430,640],[560,720],[470,800],[380,740]],.55,20],[[[600,690],[790,810],[740,880],[560,880],[550,760]],.55,22],[[[690,560],[850,575],[840,740],[700,720]],.6,20],
  [[[280,900],[520,890],[510,1000],[440,1060],[260,1060],[230,960]],.62,18],[[[130,960],[210,960],[220,1060],[140,1050]],.6,14],[[[840,80],[960,150],[930,270],[850,265],[800,150]],.5,20],[[[1060,150],[1190,160],[1190,260],[1090,300],[1040,220]],.5,20],
  [[[-54,354],[17,356],[17,461],[-54,458]],.42,10],[[[20,325],[140,325],[140,436],[20,436]],.4,10],[[[-480,470],[-330,470],[-330,560],[-470,560]],.6,40],[[[-420,560],[-300,600],[-330,760],[-420,720]],.42,40],
  [[[-640,300],[-440,300],[-440,400],[-600,420]],.4,20],[[[-600,110],[-380,110],[-380,300],[-600,300]],.45,16],[[[320,330],[424,376],[330,478],[272,420]],.35,14],[[[-560,-200],[-480,-140],[-560,-10],[-640,-60]],.6,14],[[[-740,20],[-710,60],[-760,90],[-790,40]],.5,10],
  [[[196,826],[234,826],[234,864],[196,864]],.7,10]];
const LAWN=[[GARDEN,1,3],[[[26,12],[27,29],[30,33],[106,34],[105,12]],.8,2],[[[50,-108],[108,-108],[108,-46],[50,-47]],.8,2],[[[130,-116],[199,-116],[199,-87],[130,-87]],.75,2],[[[30,-174],[30,-155],[33,-152],[54,-152],[50,-172]],.8,2],[[[-424,102],[-402,71],[-488,11],[-510,44]],.7,4],[[[-229,-289],[-166,-247],[-118,-312],[-183,-354]],.6,6],[[[-184,-201],[-111,-302],[-69,-272],[-137,-167]],.55,6],[[[382,-125],[402,-125],[402,-80],[382,-80]],.7,2],[[[340,-125],[350,-125],[350,-80],[340,-80]],.6,2],[[[120,14],[176,14],[176,36],[120,36]],.6,3]];
/** Lake loop for joggers. */
export const LAKETRAIL=[[-370,660],[-420,730],[-520,725],[-640,700],[-668,640],[-650,560],[-600,480],[-545,452],[-470,448],[-420,440],[-372,520]];
// worn footpaths and vehicle tracks: points, width
export const TRACKS=[
  [[[346,44],[330,24],[312,-6],[300,-28],[292,-62],[300,-100],[308,-127]],4.2],[[[300,-28],[276,-52],[256,-58],[238,-57]],1.6],[[[318,2],[290,-24],[262,-14],[240,-20]],1.2],[[[336,34],[300,30],[262,32],[238,28]],1.4],
  [[[74,214],[92,190],[106,172]],3],[[[-34,200],[-46,240],[-62,280],[-76,308]],3.4],[[[-34,200],[-14,150],[-20,112]],3],[[[100,212],[82,205],[70,196]],2.4],
  [[[-14,-79],[-60,-82],[-80,-93],[-140,-130]],2.2],[[[-232,196],[-226,160],[-238,116]],3],[[[-220,206],[-180,250],[-140,300],[-104,330]],1.5],[[[-232,214],[-270,300],[-330,360],[-360,440],[-372,520]],1.5],
  [[[-104,470],[-180,470],[-270,500],[-340,540],[-374,560]],1.6],[[[54,432],[52,440],[30,470],[20,540],[-6,600]],1.5],[[[100,540],[180,600],[240,690],[262,846]],1.4],[[[212,360],[170,450],[110,540]],1.4],[[[284,518],[330,560],[380,560]],1.4],
  [LAKETRAIL,1.7],[[[400,660],[360,700],[300,740],[262,846]],1.4],[[[640,330],[570,330],[540,400],[590,440]],1.5],[[[790,380],[700,330],[680,250]],1.4],[[[996,240],[960,300],[900,340],[860,400]],1.4],
  [[[128,-142],[150,-160],[190,-168],[222,-164]],5],[[[60,-182],[92,-196],[126,-210]],2.4],[[[210,-190],[232,-240],[262,-300]],1.8],[[[410,40],[372,110],[352,200],[346,300]],1.6],[[[215,863],[236,872],[230,880]],2.4]];
// tree density: polygon, value, feather. Later entries win.
const WOOD=[
  [[[345,-10],[470,-60],[445,30],[405,110],[385,200],[395,270],[485,330],[350,316],[344,60]],.97,8],[[[405,-330],[440,-330],[476,-150],[404,-150]],.92,6],[[[130,-222],[262,-310],[268,-170],[232,-160],[180,-200],[130,-180]],.72,8],
  [[[-110,110],[8,48],[34,86],[30,112],[-8,140],[-30,120],[-60,122],[-60,200],[-30,226],[100,226],[100,312],[-104,312],[-140,250],[-150,120]],.97,8],[[[-150,60],[-20,40],[0,110],[-110,100]],.95,8],[[[-104,122],[-300,82],[-470,315],[-560,410],[-630,390],[-690,460],[-712,600],[-600,480],[-440,470],[-330,560],[-108,500]],.86,18],
  [[[-330,560],[-110,505],[-300,600],[-376,740],[-420,720],[-370,650]],.8,14],[[[-430,740],[-374,760],[-370,850],[-330,940],[-230,992],[100,992],[60,1090],[-250,1040],[-420,870]],.72,14],[[[-740,650],[-660,560],[-690,480],[-600,480],[-650,560],[-668,680],[-560,720],[-430,730],[-440,850],[-520,745]],.7,12],
  [[[100,540],[200,330],[364,530],[470,625],[262,842],[0,600]],.42,24],[[[262,850],[470,628],[340,760],[430,840],[330,905]],.45,10],[[[-104,505],[250,848],[106,985],[-190,985],[-330,900],[-366,740],[-340,665],[-270,590],[-150,555]],.2,10],[[[-70,730],[60,700],[180,790],[150,930],[40,940],[-60,900]],.05,24],
  [[[-104,318],[210,318],[230,400],[120,440],[96,560],[20,560],[14,440],[-60,470],[-104,490]],.1,8],[[[120,440],[230,400],[300,470],[200,560],[110,540]],.3,14],
  [[[470,378],[600,440],[740,430],[610,545],[560,580],[420,420]],.6,14],[[[484,330],[546,284],[655,260],[780,384],[740,425],[600,440],[480,378]],.68,12],[[[680,205],[960,50],[1090,40],[1290,330],[1100,400],[800,410],[790,384]],.5,14],[[[960,60],[1110,60],[1040,140],[960,215],[890,90]],.72,10],[[[900,280],[1040,230],[1100,300],[1190,250],[1270,370],[1100,396],[860,410]],.62,12],
  [[[850,580],[905,650],[800,960],[760,940],[840,740]],.8,8],[[[240,1090],[450,1066],[560,900],[500,890],[440,1062],[300,1080]],.6,6],[[[470,870],[560,890],[720,925],[790,810],[820,820],[790,950],[560,915],[500,990]],.55,8],
  [[[-160,-520],[-50,-440],[-30,-380],[-36,-320],[-46,-290],[-90,-330],[-250,-420],[-280,-460]],.86,8],[[[-280,-460],[-250,-420],[-130,-335],[-320,-180],[-440,-240],[-600,-230],[-690,-150],[-780,-80],[-820,-30],[-640,-40],[-530,40],[-380,-30],[-180,-90],[-60,-280]],.55,10],
  [[[-184,-201],[-111,-302],[-69,-272],[-137,-167]],.6,6],[[[-229,-289],[-166,-247],[-118,-312],[-183,-354]],.42,6],[[[-640,-40],[-530,40],[-380,-30],[-190,-90],[-300,75],[-480,320],[-640,300],[-810,80]],.42,8],[[[-132,-150],[-84,-222],[14,-190],[14,-90],[-56,-92]],.94,5],[[[-60,-222],[20,-250],[60,-228],[20,-196]],.6,6],
  [[[-176,-96],[-82,-18],[-60,0],[-70,40],[-20,42],[8,46],[-110,96],[-290,60]],.93,6],[[[-300,75],[-190,-85],[-100,-18],[-165,20],[-230,75]],.72,8],[[[36,80],[108,40],[108,112],[40,112]],.4,4],[[[112,44],[340,46],[340,156],[112,156]],.75,5],[[[-440,-250],[-250,-440],[-130,-335],[-300,-185]],.5,8],
  [[[-20,-78],[10,-84],[4,-50],[8,6],[-20,-2]],0,2],[[[26,-184],[124,-230],[126,-178],[60,-184]],.3,6],[[[14,-280],[60,-230],[86,-262],[330,-392],[256,-300],[124,-226],[60,-186],[-30,-200],[-46,-280]],.55,8],[[[232,-128],[320,-128],[320,-34],[346,-12],[350,38],[236,36]],0,2]];
export function landData(W){if(W._land)return W._land;const C=W.data.campus,g=W.terrain.inner,X0=g.x0,Z0=g.z0,NX=(g.w-1)*g.s,NZ=(g.h-1)*g.s;
  const sd=new Uint8Array(NX*NZ*4),surf=new Uint8Array(NX*NZ),clr=new Uint8Array(NX*NZ);// clr: 1 near road, 2 near building, 4 kept open, 8 water
  const R=4;// SDF range in metres, texel centres at +.5
  function cap(ch,a,b,r){const x0=Math.max(0,Math.floor(Math.min(a[0],b[0])-r-R-X0)),x1=Math.min(NX-1,Math.ceil(Math.max(a[0],b[0])+r+R-X0)),z0=Math.max(0,Math.floor(Math.min(a[1],b[1])-r-R-Z0)),z1=Math.min(NZ-1,Math.ceil(Math.max(a[1],b[1])+r+R-Z0));const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1,l=Math.sqrt(L),lim=r+R;
    for(let j=z0;j<=z1;j++){const pz=Z0+j+.5-a[1];let i0=x0,i1=x1;if(Math.abs(dz)>.01*l){const k=lim*l/Math.abs(dz),m=a[0]+pz*dx/dz-X0;i0=Math.max(x0,Math.floor(m-k));i1=Math.min(x1,Math.ceil(m+k))}for(let i=i0;i<=i1;i++){const px=X0+i+.5-a[0];let t=(px*dx+pz*dz)/L;t=t<0?0:t>1?1:t;const ex=px-dx*t,ez=pz-dz*t,q=ex*ex+ez*ez;if(q>lim*lim)continue;const d=r-Math.sqrt(q),k=(j*NX+i)*4+ch,v=d>3.96?255:128+d*32|0;if(v>sd[k])sd[k]=v}}}
  function poly(ch,p){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}const n=p.length;for(let j=Math.max(0,Math.floor(z0-R-Z0));j<=Math.min(NZ-1,z1+R-Z0);j++)for(let i=Math.max(0,Math.floor(x0-R-X0));i<=Math.min(NX-1,x1+R-X0);i++){const x=X0+i+.5,z=Z0+j+.5;let m=1e9,c=false;for(let a=0,b=n-1;a<n;b=a++){const A=p[a],B=p[b],ex=B[0]-A[0],ez=B[1]-A[1];let t=((x-A[0])*ex+(z-A[1])*ez)/(ex*ex+ez*ez||1);t=t<0?0:t>1?1:t;const dx=x-A[0]-ex*t,dz=z-A[1]-ez*t,q=dx*dx+dz*dz;if(q<m)m=q;if((A[1]>z)!==(B[1]>z)&&x<(B[0]-A[0])*(z-A[1])/(B[1]-A[1])+A[0])c=!c}const d=(c?1:-1)*Math.sqrt(m),k=(j*NX+i)*4+ch,v=clamp(128+d*32,0,255);if(v>sd[k])sd[k]=v}}
  function fill(p,fn){let z0=1e9,z1=-1e9;for(const q of p){z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}const n=p.length,xs=[];for(let j=Math.max(0,Math.floor(z0-Z0));j<=Math.min(NZ-1,z1-Z0);j++){const z=Z0+j+.5;xs.length=0;for(let a=0,b=n-1;a<n;b=a++){const A=p[a],B=p[b];if((A[1]>z)!==(B[1]>z))xs.push((B[0]-A[0])*(z-A[1])/(B[1]-A[1])+A[0])}xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let i=Math.max(0,Math.ceil(xs[k]-X0-.5));i<=Math.min(NX-1,xs[k+1]-X0-.5);i++)fn(j*NX+i)}}
  function disc(a,b,r,fn){const x0=Math.max(0,Math.floor(Math.min(a[0],b[0])-r-X0)),x1=Math.min(NX-1,Math.ceil(Math.max(a[0],b[0])+r-X0)),z0=Math.max(0,Math.floor(Math.min(a[1],b[1])-r-Z0)),z1=Math.min(NZ-1,Math.ceil(Math.max(a[1],b[1])+r-Z0)),dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1,l=Math.sqrt(L);for(let j=z0;j<=z1;j++){const pz=Z0+j+.5-a[1];let i0=x0,i1=x1;if(Math.abs(dz)>.01*l){const k=r*l/Math.abs(dz),m=a[0]+pz*dx/dz-X0;i0=Math.max(x0,Math.floor(m-k));i1=Math.min(x1,Math.ceil(m+k))}for(let i=i0;i<=i1;i++){const px=X0+i+.5-a[0];let t=(px*dx+pz*dz)/L;t=t<0?0:t>1?1:t;const ex=px-dx*t,ez=pz-dz*t;if(ex*ex+ez*ez<=r*r)fn(j*NX+i)}}}
  const each=(p,fn,close)=>{for(let i=0;i<p.length-(close?0:1);i++)fn(p[i],p[(i+1)%p.length])};
  // outside the campus: city streets that cross the inner grid
  for(const[t,p]of W.data.city?.roads||[]){const w=t==='r'?5:t==='s'?10:8;if(!p.some(q=>q[0]>X0-20&&q[0]<X0+NX+20&&q[1]>Z0-20&&q[1]<Z0+NZ+20))continue;each(p,(a,b)=>{cap(0,a,b,w/2);disc(a,b,w/2+2,k=>{clr[k]|=1})})}
  for(const r of C.roads){const w=r.w,foot=r.cls==='footway',ch=foot?1:GREYROAD.has(r.id)?2:DIRTROAD.has(r.id)||r.surface==='unpaved'?3:0;
    // the road between NTB and LRC is part of the pink paved strip east of x = 232
    each(r.p,(a,b)=>{cap(r.id===359826200&&Math.min(a[0],b[0])>=231.5?1:ch,a,b,w/2);disc(a,b,w/2+(foot?1:1.5),k=>{clr[k]|=1})})}
  poly(0,FORECOURT);for(const p of RED)poly(1,p);for(const p of GREY)poly(2,p);for(const[p,w]of TRACKS)each(p,(a,b)=>cap(3,a,b,w/2));
  for(const p of[...RED,...GREY,FORECOURT])fill(p,k=>{clr[k]|=1});for(const[p,w]of TRACKS)each(p,(a,b)=>disc(a,b,w/2+.8,k=>{clr[k]|=1}));
  // surfaces for footsteps, tyres and the map
  for(let k=0,n=NX*NZ;k<n;k++){const q=k*4;surf[k]=sd[q]>=128?RO:sd[q+1]>=128||sd[q+2]>=128?PA:sd[q+3]>=128?SO:GR}
  const open=(p,m)=>{fill(p,k=>{clr[k]|=4});if(m)each(p,(a,b)=>disc(a,b,m,k=>{clr[k]|=4}),true)};
  for(const a of C.areas){const t=a.t,L=t.leisure;if(a.p.length<4)continue;if(L==='pitch'||L==='playground'||L==='track'){if(t.sport==='athletics')continue;open(a.p,t.sport==='cricket'?6:3);if(t.sport==='basketball'||L==='playground')fill(a.p,k=>{surf[k]=CO});else if(t.sport!=='cricket')fill(a.p,k=>{if(surf[k]===GR)surf[k]=SO})}else if(t.amenity==='parking')open(a.p,1.5)}
  open([[-107,520],[-6,611],[-178,790],[-286,697]]);open(GARDEN);disc([RESERVOIR.x,RESERVOIR.z],[RESERVOIR.x,RESERVOIR.z+.01],19,k=>{clr[k]|=4});
  for(const i of[0,1,3,4])fill(SOIL[i][0],k=>{if(surf[k]===GR)surf[k]=SO;if(i===0)clr[k]|=4});
  for(const l of C.lakes){fill(l.p,k=>{clr[k]|=8;surf[k]=WA});each(l.p,(a,b)=>disc(a,b,5,k=>{clr[k]|=8}),true)}
  for(const s of C.streams)each(s.p,(a,b)=>disc(a,b,3.4,k=>{clr[k]|=8}));
  for(const b of C.buildings){fill(b.p,k=>{clr[k]|=2;surf[k]=FL});each(b.p,(p,q)=>disc(p,q,3,k=>{clr[k]|=2}),true);for(const h of b.holes||[])fill(h,k=>{surf[k]=sd[k*4+1]>=128?PA:GR})}
  if(W.data.city)for(const[x,z,w,d]of W.data.city.boxes)if(x>X0-40&&x<X0+NX+40&&z>Z0-40&&z<Z0+NZ+40)fill([[x-w/2-2,z-d/2-2],[x+w/2+2,z-d/2-2],[x+w/2+2,z+d/2+2],[x-w/2-2,z+d/2+2]],k=>{clr[k]|=2});
  // ---- value noise
  const nr=rng(77),NN=256,nt=new Float32Array(NN*NN);for(let i=0;i<nt.length;i++)nt[i]=nr();
  const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j,u=a*a*(3-2*a),v=b*b*(3-2*b),p=(j&255)*NN,q=(j+1&255)*NN,i0=i&255,i1=i+1&255;const A=nt[p+i0],B=nt[p+i1],c=nt[q+i0],d=nt[q+i1];return A+(B-A)*u+(c-A)*v+(A-B-c+d)*u*v};
  // ---- coarse zone maps (5 m): trees, soil, lawn, inside campus
  const GX=NX/5,GZ=NZ/5,mk=()=>new Float32Array(GX*GZ),wood=mk(),soil=mk(),lawn=mk(),ins=new Uint8Array(GX*GZ);
  const edge=(x,z,p)=>{let m=1e9;for(let a=0,b=p.length-1;a<p.length;b=a++){const A=p[a],B=p[b],ex=B[0]-A[0],ez=B[1]-A[1];let t=((x-A[0])*ex+(z-A[1])*ez)/(ex*ex+ez*ez||1);t=t<0?0:t>1?1:t;const q=Math.hypot(x-A[0]-ex*t,z-A[1]-ez*t);if(q<m)m=q}return inPoly(x,z,p)?m:-m};
  const stamp=(m,p,v,f,max)=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}for(let j=Math.max(0,Math.floor((z0-f-Z0)/5));j<Math.min(GZ,(z1+f-Z0)/5);j++)for(let i=Math.max(0,Math.floor((x0-f-X0)/5));i<Math.min(GX,(x1+f-X0)/5);i++){const x=X0+i*5+2.5,z=Z0+j*5+2.5,w=smooth(-f*.6,f*.6,edge(x,z,p)+(noise(x*.07,z*.07)-.5)*f*1.3);if(w<=0)continue;const k=j*GX+i;m[k]=max?Math.max(m[k],v*w):m[k]*(1-w)+v*w}};
  {const cp=C.campus,xs=[];for(let j=0;j<GZ;j++){const z=Z0+j*5+2.5;xs.length=0;for(let a=0,b=cp.length-1;a<cp.length;b=a++){const A=cp[a],B=cp[b];if((A[1]>z)!==(B[1]>z))xs.push((B[0]-A[0])*(z-A[1])/(B[1]-A[1])+A[0])}xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let i=Math.max(0,Math.ceil((xs[k]-X0)/5-.5));i<=Math.min(GX-1,(xs[k+1]-X0)/5-.5);i++)ins[j*GX+i]=1}}
  for(let k=0;k<wood.length;k++)wood[k]=ins[k]?.45:.2;
  const slum=C.areas.find(a=>/Slum/.test(a.t.name||''))?.p;
  for(const[p,v,f]of WOOD)stamp(wood,p,v,f);for(const[p,v,f]of SOIL)stamp(soil,p,v,f,true);for(const[p,v,f]of LAWN)stamp(lawn,p,v,f,true);if(slum){stamp(wood,slum,.04,8);stamp(soil,slum,.9,8,true)}
  const bil=(m,x,z)=>{let u=(x-X0)/5-.5,v=(z-Z0)/5-.5;u=clamp(u,0,GX-1.01);v=clamp(v,0,GZ-1.01);const i=u|0,j=v|0,a=u-i,b=v-j,k=j*GX+i;return m[k]*(1-a)*(1-b)+m[k+1]*a*(1-b)+m[k+GX]*(1-a)*b+m[k+GX+1]*a*b};
  const ix=(x,z)=>{const i=Math.floor(x-X0),j=Math.floor(z-Z0);return i<0||j<0||i>=NX||j>=NZ?-1:j*NX+i};
  const L=W._land={X0,Z0,NX,NZ,sd,surf,clr,noise,wood,soil,lawn,ins,slum,GX,GZ,bil,
    clear:(x,z,m=15)=>{const k=ix(x,z);return k<0?true:!(clr[k]&m)},
    inside:(x,z)=>{const i=Math.floor((x-X0)/5),j=Math.floor((z-Z0)/5);return i>=0&&j>=0&&i<GX&&j<GZ&&!!ins[j*GX+i]},
    /** Metres inside (+) or outside (-) of asphalt 0, red pavers 1, grey pavers 2, earth tracks 3; limited to 4 m. */
    dist:(ch,x,z)=>{const u=clamp(x-X0-.5,0,NX-1.01),v=clamp(z-Z0-.5,0,NZ-1.01),i=u|0,j=v|0,a=u-i,b=v-j,k=(j*NX+i)*4+ch,q=NX*4;return((sd[k]*(1-a)+sd[k+4]*a)*(1-b)+(sd[k+q]*(1-a)+sd[k+q+4]*a)*b-128)/32},
    density:(x,z)=>bil(wood,x,z)};
  W.land={surface:(x,z)=>{const k=ix(x,z);return k<0?'grass':SURF[surf[k]]},isRoad:(x,z)=>{const k=ix(x,z);return k>=0&&surf[k]===RO},dist:L.dist,trail:LAKETRAIL,
    /** Let a builder mark a polygon as another surface, e.g. mark([[x,z]..],'court'). */
    mark:(p,s)=>{const v=SURF.indexOf(s);if(v>=0)fill(p,k=>{surf[k]=v})}};
  return L}
/** Parameters where the segment a-b crosses an edge of the 5 m terrain triangles, so that thin decals follow the ground exactly. */
export function cuts(a,b,max=1e9){const t=[0,1],dx=b[0]-a[0],dz=b[1]-a[1];for(const[p,d]of[[a[0],dx],[a[1],dz],[a[0]+a[1],dx+dz]]){if(Math.abs(d)<1e-6)continue;const lo=Math.min(p,p+d),hi=Math.max(p,p+d);for(let k=Math.ceil(lo/5)*5;k<hi;k+=5){const q=(k-p)/d;if(q>.001&&q<.999)t.push(q)}}t.sort((x,y)=>x-y);const l=Math.hypot(dx,dz),o=[0];for(let i=1;i<t.length;i++){const s=t[i]-o[o.length-1];if(s*l<.05&&i<t.length-1)continue;const n=Math.ceil(s*l/max),q=o[o.length-1];for(let k=1;k<=n;k++)o.push(q+s*k/n)}return o}
/** Walk a polyline: fn(x,z,dirx,dirz,s) every `step` metres. Returns its length. */
export function walk(p,step,fn,start=0){let s=start,acc=0;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)continue;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;while(s<=acc+l){const t=s-acc;fn(a[0]+ux*t,a[1]+uz*t,ux,uz,s);s+=step}acc+=l}return acc}
