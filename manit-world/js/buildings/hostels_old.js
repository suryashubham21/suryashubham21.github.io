// Hostels 1 to 4: two offset bars of rooms, box balconies on one long side, corridor with deep cream fins on the other, and a one storey mess.
import {Kit,site,parts} from './ho_kit.js';
import {redParts,red,bar,blank,tower,low,street,board,gy,RH,CR} from './ho_red.js';
const WR={roof:'plaster#f1eee7'}; // the drone video shows white, freshly coated roofs here
const LIST=[
  {k:'b5',id:'hostel1',n:1,rot:-2.357,hi:'होमी जहाँगीर भाभा भवन',en:'HOMI JEHANGIR BHABHA BHAWAN',name:'Hostel 1, Homi Jehangir Bhabha Bhawan',year:'1964-65',bx:-10,front:21.7,street:null,see:[-2,46,-.1],
    p:()=>[bar(-49,8.5,3.5,21.7,WR),bar(9.4,-.9,30.2,10.6,WR),bar(30.2,2.1,42.4,10.6,WR),blank(3.5,-1.7,9.4,8.5),tower(3.5,8.5,9.4,16.5),blank(-57.9,8.5,-49,16.1),tower(42.4,-5.4,51.7,6,RH+1.2),blank(-1.3,-10,3.1,8.5,3.4),low(-1.4,-37.4,20.4,-10)],
    text:'The first of the boys\u2019 hostels on Hostel Road, long and thin, with a balcony for every room and a cafe in its mess wing.'},
  {k:'b7',id:'hostel2',n:2,rot:-.7726,hi:'विक्रम साराभाई भवन',en:'VIKRAM SARABHAI BHAWAN',name:'Hostel 2, Vikram Sarabhai Bhawan',year:'1964-65',bx:-10,front:21.3,street:[-60,52,40,-12,4],see:[-6,56,0],
    p:()=>[bar(-50,10.5,1.6,21.3,WR),bar(7.6,-1.4,30,10.3,WR),bar(30,2.4,42.2,10.3,WR),blank(1.6,-1.4,7.6,10.3),tower(1.6,10.3,7.6,16),blank(-58.7,10.6,-50,14.8),blank(42.2,-4.9,51,4.2),blank(4.1,-9,7.6,-1.4,3.4),low(-5.3,-33,17.6,-9)],
    text:'Same plan as Hostel 1, facing Hostel Road across a compound wall and a cycle shed.'},
  {k:'b6',id:'hostel3',n:3,rot:-.7758,hi:'छात्रावास क्रमांक 3',en:'HOSTEL NO. 3',name:'Hostel 3',year:null,bx:2,front:19.6,street:[-62,54,38,8,4],see:[4,54,0],
    p:()=>[bar(-51.6,-1.8,-16.4,9.5,WR),bar(-10.4,8.6,41.8,19.6,WR),blank(-16.4,-1.8,-10.4,9.5),tower(-16.4,9.5,-10.4,15),blank(41.8,1.9,51.5,12.9),blank(-60.4,-4.7,-51.6,2.4),blank(-9.4,-12,-5.6,8.6,3.4),low(-13.3,-33,9.7,-12)],
    text:'Two offset bars of rooms with the mess behind. From the air its white roofs step like a staircase.'},
  {k:'b8',id:'hostel4',n:4,rot:.7952,hi:'सी. वी. रामन भवन',en:'C. V. RAMAN BHAWAN',name:'Hostel 4, C. V. Raman Bhawan',year:'1966',bx:12,front:20.8,street:[-52,58,29,18,3],see:[10,42,0],
    p:()=>[bar(-43.5,-.7,-7.9,10.9,WR),bar(-1.9,8.7,51.3,20.8,WR),blank(-7.9,-.7,-1.9,10.9),tower(-7.9,10.9,-1.9,16.4),blank(51.3,5.4,58.8,13.3),blank(-52.7,-3.4,-43.5,7.4),blank(-5.2,-13.8,-1.2,-.7,3.4),low(-20.2,-35.3,2.3,-13.8)],
    text:'The last of the row, next to the basketball court. Balconies look south-east, deep cream fins shade the corridor side.'}];
export default async function build(W){parts(W);redParts(W);W.claim(...LIST.map(h=>h.k));
  for(const h of LIST){const s=site(h.k),k=new Kit(W,h.id,{at:s.c,rot:h.rot,y:s.base});red(k,h.p());board(k,h.bx,RH+.02,h.front+.36,h.hi,h.en);if(h.street)street(W,k,...h.street.slice(0,4),{shed:h.street[4]});
    if(h.n===1){// corner entrance under a curved green sheet, beside the tower
      const y=gy(W,k,46,10);k.in(47,0,6,0,()=>{const n=8,w=2.3,q=i=>{const a=i/n*Math.PI;return[-Math.cos(a)*w,2.7+Math.sin(a)*.8]};for(let i=0;i<n;i++){const a=q(i),b=q(i+1);k.quad('sheet#4f9a5e',[...a,4.6],[...b,4.6],[...b,0],[...a,0]);k.quad('sheet#3f7f4c',[...b,4.6],[...a,4.6],[...a,0],[...b,0])}for(const x of[-w,w])for(const z of[.2,4.4]){k.cyl('paint#c9cbc7',x,y-.2,z,.05,2.95-y,{seg:8});k.collide(x-.08,z-.08,x+.08,z+.08,-1,2.7)}k.quad('paint#3a2a20',[-.9,.45,.03],[.9,.45,.03],[.9,2.7,.03],[-.9,2.7,.03]);k.boxAB('concrete#a9a294',-1.6,-.5,0,1.6,.42,1.4,{skip:'kb'});k.sign('HOSTEL NO. 1',0,3.05,.06,2.2,.36,{bg:'#7a2a22',far:120})})}
    for(const[x,z]of[[h.bx-14,h.front-5],[h.bx-4,h.front-6]])k.prop('ho_tank',x,RH,z);const w=k.world(h.see[0],0,h.see[1]);
    W.addPlace({id:h.id,name:h.name,cat:'hostel',pos:[+w[0].toFixed(1),+w[2].toFixed(1)],face:k.yaw+Math.PI+h.see[2],r:46,text:h.text,facts:[['Storeys','3'],...(h.year?[['Opened',h.year]]:[]),['For','boys']],src:['https://www.manit.ac.in/content/hostels','https://www.manit.ac.in/history']});k.done()}}
