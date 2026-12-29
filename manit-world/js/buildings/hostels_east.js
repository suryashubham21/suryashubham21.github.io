// Hostel 5 (M. Visvesvaraya Bhawan, after the user's photo), its twin Hostel 6 (Jagadish Chandra Bose Bhawan), the old NRI hostel and its neighbours.
import {Kit,site,mass,poly,parts,skin,W8,rng} from './ho_kit.js';
import {redParts,red,bar,blank,tower,low,street,follow,board,gy,RH,CR,R} from './ho_red.js';
const SRC=['https://www.manit.ac.in/content/hostels','https://www.manit.ac.in/history'];
const at=(k,x,z)=>{const w=k.world(x,0,z);return[+w[0].toFixed(1),+w[2].toFixed(1)]};
export default async function build(W){parts(W);redParts(W);W.claim('b14','b10','b107','b121','b63','b111','b117','b11','b12','b13');
  // the photo (afternoon sun from the left) shows the south side: room wing, stair tower, second wing further back, mess and cycle shed in front
  {const s=site('b14'),k=new Kit(W,'hostel5',{at:s.c,rot:.492,y:s.base});
    red(k,[bar(-51.6,10,-13.1,21.8),tower(-12.4,5,-5.8,20.2),blank(-13.1,-28,-9.7,5),blank(-13.1,20.2,-9.7,28.4,3.6,'rmess'),bar(-9.7,-9.5,34,3.7,{f:{N:'rbal'}}),low(-13.2,28.4,32.5,43.6),bar(-51.7,-27.2,-12.7,-16.5),bar(-2.5,-44,38,-33),low(-2.5,-33,37.8,-21.4),blank(-12.5,-37.5,-2.5,-28)]);
    (W.noTrees||(W.noTrees=[])).push([...at(k,-12,34),12],[...at(k,-24,38),10]); // the tower and the name board stay in view
    board(k,-22.4,RH+.02,22.16,'एम. विश्वेश्वरय्या भवन','M. VISVESVARAYA BHAWAN');
    street(W,k,-60,38,51.4,-29.5,{shed:4.4});for(let i=0;i<3;i++)k.prop('ho_bike'+i,-27.2+i*1.05,gy(W,k,-27.2+i*1.05,53.6),53.4+i*.2,.35-i*.2);for(const[x,z]of[[-40,14],[20,-3],[-9,13],[-30,-22]])k.prop('ho_tank',x,x===-9?RH+2.85:RH,z);
    W.addPlace({id:'hostel5',name:'Hostel 5, M. Visvesvaraya Bhawan',cat:'hostel',pos:at(k,-3,71),face:k.yaw+Math.PI+.24,r:50,text:'Rough red stone, cream box balconies and a tall stair tower with slit windows. The cycle shed hides behind the compound wall.',facts:[['Storeys','3'],['Opened','1966'],['For','boys']],src:SRC});k.done()}
  {const s=site('b10'),k=new Kit(W,'hostel6',{at:s.c,rot:.4842,y:s.base});
    red(k,[bar(-50,17.2,-12.6,28.3),blank(-12.6,-19.6,-7,43),tower(-12.6,43,-7,53.6),bar(-7,35.8,30.5,46),blank(30.5,38.4,36.5,44.7),bar(-7,-3,36,10.1,{f:{N:'rbal'}}),bar(-50.1,-19.6,-12.6,-7.2),bar(-4.4,-37.2,45.1,-27.4),low(-4.4,-27.4,34.1,-15),blank(-7,-19.6,-4.4,-15,3.9,'rmess')]);
    board(k,10,RH+.02,46.36,'जगदीश चंद्र बोस भवन','JAGADISH CHANDRA BOSE BHAWAN');street(W,k,-54,38,59,-18,{shed:4});for(const[x,z]of[[-40,23],[20,40],[-9.8,47],[20,-32]])k.prop('ho_tank',x,x===-9.8?RH+2.85:RH,z);
    W.addPlace({id:'hostel6',name:'Hostel 6, Jagadish Chandra Bose Bhawan',cat:'hostel',pos:at(k,-24,76),face:k.yaw+Math.PI-.35,r:48,text:'The easternmost hostel and a twin of Hostel 5, with parallel room wings along one spine.',facts:[['Storeys','3'],['Opened','1967'],['For','boys']],src:SRC});k.done()}
  // two storeys of brick-red panels between cream slabs
  {const s0=site('b107'),k=new Kit(W,'nri',{at:s0.c,rot:s0.ang,y:s0.base}),S={...R,pl:.35,fh:3.1,n:2},P={...W8,flat(k,f,A){const n=Math.max(1,Math.round(f.L/3.3)),p=f.L/n;skin(k,CR,f);for(let q=0;q<A.fl;q++){const y=S.pl+q*S.fh;if(y<f.y0-.2)continue;for(let i=0;i<n;i++){const a=i*p+.16,b=(i+1)*p-.16;k.quad(A.pn,[a,y+(q?0:-.5),.02],[b,y+(q?0:-.5),.02],[b,y+2.75,.02],[a,y+2.75,.02]);if(f.L>2.4){k.prop('ho_win',(a+b)/2,y+.95,.02);k.prop('ho_wind',(a+b)/2,y+.95,.02)}}k.boxAB(CR,-.3,y+2.78,0,f.L+.3,y+3,.7,{skip:'k'})}}};
    for(const key of['b107','b121','b63','b111','b117','b11','b12','b13']){const s=site(key),nri=key==='b107'||key==='b121',n=nri||key==='b63'?2:1;k.push(0,s.base-s0.base,0);mass(k,[poly(k.toLocal(s.p),S.pl+n*S.fh,{S,par:.55,wall:CR,cap:CR,roof:'concrete#b3aca0',fl:n,pn:nri?'brick#a9503f':'plaster#dcc9a4',f:'flat'})],P);if(n>1){const c=k.toLocal([s.c])[0];k.prop('ho_tank',c[0]+2,S.pl+n*S.fh,c[1])}k.pop()}
    W.addPlace({id:'old-nri',name:'Old NRI hostel',cat:'hostel',pos:[566,268],face:Math.PI*.97,r:30,text:'Two storeys of brick-red panels between cream slabs, tucked under tall trees. Now used as bachelors\u2019 flats.',facts:[['Storeys','2'],['Today','Bachelor\u2019s Flats']]});k.done()}}
