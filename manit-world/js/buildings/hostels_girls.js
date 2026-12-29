// Hostel 7 (Kalpana Chawla Bhawan) and Hostel 12 (Bhagini Nivedita Bhawan). Outside only.
import {Kit,site,rect,poly,mass,parts,skin} from './ho_kit.js';
const WH='plaster#f0ece5',PK='plaster#e6c3b8',CM='plaster#f1e7d8',PP='plaster#efdcd3',dark='glass#33414a',RF='concrete#cdc7bc';
let done=false;
function props(W){if(done)return;done=true;const D=W.props.define.bind(W.props);
  // small window with a light frame and sunshade; origin = middle of the sill
  D('ho_sw',k=>{k.quad(dark,[-.45,0,.012],[.45,0,.012],[.45,1.1,.012],[-.45,1.1,.012]);k.boxAB(WH,-.55,1.14,0,.55,1.22,.35,{skip:'k'})},{far:1500});
  D('ho_swd',k=>{for(const[a,b,c,d]of[[-.49,-.04,-.45,1.14],[.45,-.04,.49,1.14],[-.45,-.04,.45,0],[-.45,1.1,.45,1.14],[-.02,0,.02,1.1],[-.45,.7,.45,.74]])k.boxAB('paint#e9e5dc',a,b,0,c,d,.05,{skip:'k'})},{far:160})}
const P={rows(k,f,A){const L=f.L,st=A.step||2.5,n=Math.floor((L-.8)/st),F=A.fh||3.2,p0=A.pl||.5;skin(k,A.wall,f);for(let q=0;q<A.n;q++){const y=p0+q*F+1;if(A.band&&q&&y-1.1>f.y0)k.boxAB(A.band,0,y-1.12,0,L,y-.96,.06,{skip:'klr'});if(y<f.y0+.2)continue;for(let i=0;i<n;i++){const x=L*(i+.5)/n;k.prop('ho_sw',x,y,0);k.prop('ho_swd',x,y,0)}}},
  blank(k,f,A){skin(k,A.wall,f);if(A.band)k.boxAB(A.band,0,A.h-.2,0,f.L,A.h-.02,.05,{skip:'k'})},
  /** End block: blank wall with one dark recess under the parapet. */
  end(k,f,A){skin(k,A.wall,f);const n=Math.max(2,Math.floor(f.L/2.4)),p=(f.L-1)/n;for(let i=0;i<n;i++)k.quad(dark,[.5+i*p+.2,A.h-1.9,.015],[.5+(i+1)*p-.2,A.h-1.9,.015],[.5+(i+1)*p-.2,A.h-.6,.015],[.5+i*p+.2,A.h-.6,.015])},
  /** Tall glazed stair front behind a white grid. */
  gridglass(k,f,A){skin(k,A.wall,f);const L=f.L,a=.7,b=L-.7,y0=Math.max(1.2,f.y0+.3),y1=A.h-.7;k.quad('glass#5c7480',[a,y0,.02],[b,y0,.02],[b,y1,.02],[a,y1,.02]);const n=Math.max(2,Math.round((b-a)/1.1)),m=Math.round((y1-y0)/1.1);for(let i=0;i<=n;i++)k.boxAB('paint#f2f0ea',a+(b-a)*i/n-.05,y0,.02,a+(b-a)*i/n+.05,y1,.14,{skip:'ktb'});for(let j=0;j<=m;j++)k.boxAB('paint#f2f0ea',a,y0+(y1-y0)*j/m-.05,.02,b,y0+(y1-y0)*j/m+.05,.13,{skip:'klr'})}};
export default async function build(W){parts(W);props(W);W.claim('r5380290','x_h12a','x_h12b','x_h12c');
  {const s=site('r5380290'),k=new Kit(W,'hostel7',{at:s.c,rot:-.6131,y:s.base}),r=(a,b,c,d,n,wall=WH,o={})=>rect(a,b,c,d,.5+n*3.2,{n,wall,cap:WH,par:.7,roof:RF,f:'rows',...o}),q=(p,n,wall=CM)=>poly(p,.5+n*3.2,{n,wall,cap:WH,par:.6,roof:RF,f:'rows'});
    mass(k,[r(-57.9,65.8,31.8,74.4,3),r(-57.9,37.9,-47.3,65.8,3),r(22.4,32.8,31.8,65.8,3),r(-34.4,39.1,-20.2,64.3,4,PK,{band:WH}),r(-4.7,38.7,9.4,64.5,4,PK,{band:WH}),r(-28.9,64.2,-25.4,65.8,3),r(.9,64.4,4,65.8,3),
      r(44.9,-32.6,53.2,32.8,3,PK,{band:WH}),r(31.8,23.6,44.9,32.8,3),r(9.5,23.5,22.4,32.8,2),r(22.4,23.5,31.8,32.8,3),r(9.3,2.7,44.9,12.7,2),r(8.1,-18.8,44.9,-11,2,PK),r(-.8,-31,22.5,-27.6,2),r(18,-27.6,22.5,-18.8,2),r(-42.3,-32.9,1.7,-12,2,CM),r(-26.4,-38.6,-.8,-32.9,2,CM),
      r(-51.9,-2.7,-6.1,5,2,CM),r(-51.9,5,-43,26,2,CM),r(-10,5,-5,26,2,CM),r(-47.5,25.6,-6.1,36.1,2,CM),r(53.2,-64.3,63.6,-36,2),r(6.6,-62,11.1,-31,1),r(6.1,-97.6,11.2,-64.6,1),r(-43.1,-86.4,-23.2,-71.6,2,CM),
      q([[-42.5,-43.5],[-22,-61.5],[-16.4,-54.2],[-35.9,-36.6]],1),q([[-18.6,-61.2],[4,-61.6],[6.6,-57.4],[-18.6,-57]],1),q([[13,-61.8],[36.3,-62.3],[32,-58],[11.1,-57.4]],1),q([[23,-49],[33,-61],[54,-88],[60.5,-86],[45,-63],[29,-45.4]],2),q([[-24.2,-69.8],[-7.4,-88.5],[-2.8,-84.2],[-20,-65.1]],2)],P);
    k.in(-13,0,74.4,0,()=>{k.boxAB(PK,-4,3.3,0,4,3.7,4.6,{top:RF});for(const x of[-3.8,3.4]){k.boxAB(WH,x,-.4,4,x+.4,3.3,4.4,{skip:'tb'});k.collide(x,4,x+.4,4.4,-.4,3)}k.boxAB('concrete#aaa396',-3,-.4,0,3,.42,1.8,{skip:'b'});k.quad('paint#4a3530',[-1.4,.45,.02],[1.4,.45,.02],[1.4,2.9,.02],[-1.4,2.9,.02]);k.sign(['कल्पना चावला भवन','KALPANA CHAWLA BHAWAN'],0,4.4,.1,5.6,1.2,{bg:'#1c2f5e',fg:'#fff',border:'#f0ede4',size:.62,far:300})});
    for(const[x,z,n]of[[-50,70,3],[20,70,3],[-27,50,4],[2,50,4],[49,0,3],[-20,-22,2],[-30,31,2]])k.prop('ho_tank',x,.5+n*3.2,z);const p=k.world(-13,0,94);
    W.addPlace({id:'hostel7',name:'Hostel 7, Kalpana Chawla Bhawan',cat:'hostel',pos:[+p[0].toFixed(1),+p[2].toFixed(1)],face:k.yaw+Math.PI,r:46,text:'A small town of pink and white blocks around paved courts, two to four storeys high.',facts:[['Storeys','2 to 4'],['For','girls']],src:['https://www.manit.ac.in/content/hostels']});k.done()}
  {const s=site('x_h12a'),k=new Kit(W,'hostel12',{at:s.c,rot:2.5473,y:s.base}),H=n=>.5+n*3.2,BR='concrete#a08a78',b=(x0,z0,x1,z1,n,o={})=>rect(x0,z0,x1,z1,H(n)+(o.up||0),{n,wall:PP,cap:WH,par:.85,pt:.3,roof:BR,f:'rows',step:2.15,band:WH,...o});
    const bars=(x0,x1,z0,z1,e)=>[b(x0,z0+9,x1,z1-9,4),b(x0-.5,z1-9,x1+.5,z1,4,{up:.9,wall:CM,f:{'*':'blank',S:'end'},roof:RF}),b(x0-.5,z0,x1+.5,z0+9,4,{up:.9,wall:CM,f:{'*':'blank',N:'end'},roof:RF}),b(x0-.25,-30,x1+.25,-23,4,{up:1.1,wall:CM,f:{'*':'blank'},roof:RF})];
    mass(k,[...bars(-30.3,-14.6,-75,28,1),...bars(-51,-36.5,-75.5,24.5,0),b(-57.4,4,-51.4,16,4,{up:.4,wall:PP,f:{W:'rows','*':'blank'}}),
      // link passages between the bars
      b(-36.2,-24,-30.6,-20,3,{step:1.8}),b(-14.4,-20,-10.6,-16,3,{step:1.8}),
      // dining and common rooms, stepping down to the north-east in terraces
      b(-10.6,-31,11,-10,4),b(-10.6,-10,10.2,4,3),b(-10.6,4,10.2,17,2),b(-10.6,17,10.2,33.5,1,{roof:'concrete#8f7d6d'}),b(11,-25.6,17.4,-18.4,4,{up:2.2,wall:CM,f:{'*':'gridglass',N:'blank'}})],P);
    // white pergola frames over the lower terraces
    for(const[z,n]of[[6,2],[10.5,2],[15,2],[-7,3],[-3,3]])k.boxAB(WH,-10.6,H(n)+2.2,z,10.2,H(n)+2.55,z+.9);for(const[z,n]of[[6,2],[10.5,2],[15,2],[-7,3],[-3,3]])for(const x of[-10.5,-3.6,3.3,9.8])k.boxAB(WH,x,H(n),z+.25,x+.35,H(n)+2.2,z+.6,{skip:'tb'});
    k.boxAB(WH,-4,H(1),21,6,H(1)+2.4,21.4);k.boxAB(WH,-4,H(1),30,6,H(1)+2.4,30.4);k.boxAB(WH,-4,H(1),21.4,-3.6,H(1)+2.4,30);k.boxAB(WH,5.6,H(1),21.4,6,H(1)+2.4,30);
    for(const[x,z]of[[-22,24],[-44,20],[-22,-70],[-44,-70],[0,-28]])k.prop('ho_tank',x,H(4)+(x?.9:0),z);
    k.in(17.4,0,-22,Math.PI/2,()=>{k.boxAB(CM,-3.4,3.2,0,3.4,3.6,4.4);for(const x of[-3.2,2.8]){k.boxAB(WH,x,-.5,3.8,x+.4,3.2,4.2,{skip:'tb'});k.collide(x,3.8,x+.4,4.2,-.4,3)}k.sign(['भगिनी निवेदिता भवन','BHAGINI NIVEDITA BHAWAN'],0,4.3,.2,5.4,1.1,{bg:'#1c2f5e',fg:'#fff',border:'#f0ede4',size:.62,far:300})});
    W.addPlace({id:'hostel12',name:'Hostel 12, Bhagini Nivedita Bhawan',cat:'hostel',pos:[-603,-114],face:1.975,r:44,text:'Three long parallel bars in very pale pink and cream, with brown roofs edged in white.',facts:[['Rooms','295 double rooms'],['Storeys','4'],['For','girls']],src:['https://www.manit.ac.in/content/hostel-no-12-bhagini-nivedita-bhavan']});k.done()}}
