// Food: Nescafe, canteen, cafes and the hostel mess. Order, carry it, sit down with it, eat it.
import * as THREE from 'three';
import {Kit} from '../core/kit.js';
import {cast,onReady,spots,hasAnchor,ahead,did,started,pick,say} from './l_cast.js';
import {thing} from './l_hold.js';
const M={tea:{label:'Tea',rs:10,hold:['chai'],n:4,drink:1},coffee:{label:'Coffee',rs:20,hold:['cup'],n:4,drink:1},cold:{label:'Cold coffee',rs:40,hold:['coldcoffee'],n:5,drink:1},maggi:{label:'Maggi',rs:40,hold:['maggi','bite'],n:6},samosa:{label:'Samosa, two pieces',rs:30,hold:['samosas','samosa'],n:5},poha:{label:'Poha and jalebi',rs:30,hold:['poha','bite'],n:6},lassi:{label:'Lassi',rs:30,hold:['glass'],n:4,drink:1},corn:{label:'Roasted corn',rs:20,hold:['corn'],n:5},thali:{label:'Veg thali',rs:80,hold:['thali'],n:8,table:1},paratha:{label:'Aloo paratha with curd',rs:50,hold:['plate','roti'],n:6}};
const MENU={nescafe:['tea','coffee','cold','maggi','samosa','poha'],canteen:['tea','samosa','poha','paratha','thali','lassi'],cafe:['tea','cold','maggi','paratha'],eatery:['thali','paratha','lassi','tea'],amul:['lassi','cold']};
export default async function build(W){const P=W.player,C=cast(W),seats=[];let n=0;
  const free=s=>!C.list.some(a=>a.person&&Math.hypot(a.x-s.pos[0],a.z-s.pos[2])<.35&&Math.abs(a.y-s.pos[1])<1);
  const near=r=>{let b=null,d=r;for(const s of seats){const q=Math.hypot(s.pos[0]-P.pos.x,s.pos[2]-P.pos.z);if(q<d&&Math.abs(s.pos[1]-P.pos.y)<1.2&&free(s)){d=q;b=s}}return b};
  /** carry and eat. o:{item,place,onDone} */
  function snack(it,o={}){const A=P.avatar;let left=it.n,busy=0,still=0,seat=null,tray=null,back=null,seen='';A.hold?.(...it.hold);const verb=it.drink?'sip':'bite',mode={name:'snack',keepWalk:true,camH:1.55,touch:[{label:it.drink?'Sip':'Eat',key:'Space'}],hint:'',
      update(dt,I){const bite=I.hit('Space');I.jump=false;busy-=dt;const mv=Math.abs(I.mx)+Math.abs(I.my)>.1;still=mv?0:still+dt;
        const s=seat||near(1.5),h=(seat?'E: get up':s?'E: sit down here':it.table?'Find a free seat, E: sit down':'E: put it away')+', Space: take a '+verb;if(h!==seen){seen=h;W.ui.modeHint(h)}
        if(I.hit('Escape'))return P.leave();
        if(I.hit('KeyE')){if(seat)return P.leave();if(s){sit(s)}else if(!it.table)return P.leave()}else if(seat&&mv&&busy<=0)return P.leave();
        if((bite||still>2.2)&&busy<=0&&left>0&&(!it.table||seat)){busy=it.drink?2.2:2.4;still=0;left--;if(A.anim){A.anim.t=(it.drink?(.24-A.seed)/.2:(.26-A.seed)/.32)+400}W.audio.play(it.drink?'cup':'eat',{vol:.4})}
        const up=busy>0?(it.drink?'drink':'eat'):it.table&&!seat?'tray':it.drink?'hold':seat?'eat':'eat';const rest=busy<=0&&!it.drink&&!(it.table&&!seat);if(rest&&A.anim)A.anim.t=(.08-A.seed)/.32+400;// hands stay low between bites
        if(seat){P.pos.set(...seat.pos);P.facing=seat.face;P.anim='sit+'+up;P.speed=0;if(A.anim)A.anim.seat=seat.seat||.46}else{const b=P.speed>4.2?'run':P.speed>.25?'walk':'idle';P.anim=b+'+'+up}
        if(left<=0&&busy<=0&&!mode.fin){mode.fin=true;did(W,it.id||'snack','Finished '+it.label.toLowerCase());W.ui.toast(it.done||(it.drink?'That hit the spot.':'All gone.'),{kind:'good'});P.leave()}},
      exit(){A.hold?.(null);if(A.anim)A.anim.seat=0;tray?.removeFromParent();if(seat){P.pos.copy(back||P.pos)}P.anim='idle'}};
    function sit(s){back=P.pos.clone();seat=s;mode.keepWalk=false;W.audio.play('step',{vol:.4});P.cam.want=Math.min(P.cam.want,3.6);if(it.table){A.hold?.('bite');tray=thing('thali');const p=ahead(s.pos,s.face,.5);tray.position.set(p[0],s.pos[1]+.795,p[2]);tray.rotation.y=s.face;W.scene.add(tray)}else if(it.drink){}else if(it.hold.length>1){}}
    P.enter(mode);return mode}
  async function order(kind,who){started(W,'order');const o=(MENU[kind]||MENU.nescafe).map(k=>({label:M[k].label,sub:'₹'+M[k].rs,k})),c=await pick(W,{nescafe:'Nescafe',canteen:'Canteen counter',cafe:'Cafe',eatery:'Order',amul:'Amul'}[kind]||'Order',o,{text:'What will you have?'});if(!c)return;const it={...M[c.k],id:'food-'+c.k};P.leave();P.avatar.play?.('offer',1);W.audio.play('coin',{vol:.5});if(who?.person){who.person.play('offer',1.2);say(W,who,'₹'+it.rs+'. Careful, it is hot.'.slice(0,it.drink&&c.k!=='cold'&&c.k!=='lassi'?99:1),2200)}W.audio.play(it.drink?'pour':'eat',{vol:.4});snack(it)}
  W.food={order,snack,menu:M,mess:null};
  onReady(W,()=>{const cook=(s,role,anim,hold,d=1.35)=>{const p=ahead(s.pos,s.face,d);return C.add({pos:[p[0],s.pos[1],p[2]],face:s.face+Math.PI,role,anim,hold,near:60,pri:1,line:['What would you like?','Fresh samosas just now.','Tea is on the stove.']})};
    const add=(s,kind,label,o={})=>{const who=cook(s,'cook',kind==='canteen'?'serveFood':'idle',kind==='canteen'?'ladle':null,o.d);W.interact.add({pos:s.pos,r:2.2,priority:.6,label,act:()=>order(kind,who)})};
    // Nescafe points
    const nf=spots(W,'nescafe',[[98,51,0],[44.5,-160,0]].map(([x,z,f])=>({pos:[x,W.terrain.height(x,z),z],face:f})));if(!hasAnchor(W,'nescafe'))nf.forEach((s,i)=>stall(W,ahead(s.pos,s.face,1.2),s.face+Math.PI,'NESCAFE','#b5202a',i));nf.forEach((s,i)=>{add(s,'nescafe','Order at Nescafe');if(i<2)W.addAct({id:'nescafe'+(i?i+1:''),title:i?'Cold coffee at the second Nescafe':'Tea and Maggi at Nescafe',sub:'Order at the counter',pos:[s.pos[0],s.pos[2]],face:s.face,y:s.pos[1]});
      // a small queue at tea time
      for(let j=0;j<2;j++){const q=ahead(s.pos,s.face,-1.0-j*.85,.9);C.add({pos:[q[0],W.physics.ground(q[0],q[2],s.pos[1]+.4),q[2]],face:s.face,anim:j?'idle+phone':'fold+talk',hold:j?'phone':null,near:55,when:()=>{const h=W.time.h;return(h>10.5&&h<12)||(h>15.5&&h<18.5)}})}
      const t=ahead(s.pos,s.face,-1.6,-2.4);C.add({pos:[t[0],W.physics.ground(t[0],t[2],s.pos[1]+.4),t[2]],face:s.face+2.2,anim:'idle+drink',hold:'chai',near:55,when:()=>W.time.h>8&&W.time.h<21});const u=ahead(t,s.face+2.2,1.25);C.add({pos:[u[0],W.physics.ground(u[0],u[2],s.pos[1]+.4),u[2]],face:s.face+2.2+Math.PI,anim:'idle+talk',near:55,when:()=>W.time.h>8&&W.time.h<21})});
    // canteen, cafes, Amul
    const cc=spots(W,'canteen.counter',[]);cc.slice(0,3).forEach((s,i)=>{add(s,'canteen','Order at the canteen');if(!i)W.addAct({id:'canteen',title:'Eat at the canteen',sub:'Samosa, poha-jalebi or a thali',pos:[s.pos[0],s.pos[2]],face:s.face,y:s.pos[1]})});
    for(const s of spots(W,'shops',[]))if(/eatery|cafe|juice/.test(s.kind||'')||/cafe|susangat|juice/i.test(s.name||'')){const cafe=/cafe/i.test(s.name||'');add(s,cafe?'cafe':'eatery','Order at '+(s.name||'the cafe'));W.addAct({id:'eat-'+(s.name||'shop').toLowerCase().replace(/\W+/g,'-'),title:cafe?'Late snack at '+s.name:'A meal at '+(s.name||'the eatery'),sub:cafe?'Next to the Hostel 1 mess':'Thali, paratha and lassi',pos:[s.pos[0],s.pos[2]],face:s.face,y:s.pos[1]})}
    {const am=[-168.5,W.terrain.height(-168.5,-127.5),-127.5];W.interact.add({pos:am,r:2.6,label:'Order at Amul',act:()=>order('amul')})}
    for(const a of['canteen.seats','mess.seats','cafe.seats'])for(const s of spots(W,a,[]))seats.push(s);
    // plain sitting without food
    for(const s of seats){if(n++%3)continue;W.interact.add({pos:s.pos,r:.95,priority:-.6,label:'Sit down',when:()=>free(s),act:()=>P.sit({pos:s.pos,facing:s.face})})}
    // the mess
    const mc=spots(W,'mess.counter',[]);if(mc.length){const cooks=mc.map((s,i)=>cook(s,'cook','serveFood','ladle',1.25));cooks.forEach(a=>a.when=()=>W.time.h>7&&W.time.h<22);const m=()=>mess(mc,cooks);W.food.mess=m;W.interact.add({pos:mc[0].pos,r:2,priority:.8,label:'Take a tray',act:m});W.addAct({id:'mess',title:'Lunch in the hostel mess',sub:'Take a tray, get served, find a stool',pos:[mc[0].pos[0],mc[0].pos[2]],face:mc[0].face,y:mc[0].pos[1]})}
  });
  /** walk along the counter while the tray fills, then find a stool */
  function mess(mc,cooks){const A=P.avatar;let i=0,t=0;started(W,'mess');A.hold?.('tray');W.audio.play('cup',{vol:.5});const LINES=['Roti, two or three?','Dal and sabzi for you.','A little rice, and the sweet today is gulab jamun.'];
    P.enter({name:'mess',hint:'Move along the counter, Esc: leave the line',update(dt,I){if(I.hit('Escape'))return P.leave();const s=mc[Math.min(i,mc.length-1)],dx=s.pos[0]-P.pos.x,dz=s.pos[2]-P.pos.z,d=Math.hypot(dx,dz);if(d>.12){const v=Math.min(1.5,d/dt);P.pos.x+=dx/d*v*dt;P.pos.z+=dz/d*v*dt;P.facing=Math.atan2(dx,dz);P.anim='walk+tray';P.speed=v;return}P.facing=s.face;P.anim='idle+tray';P.speed=0;if(t===0){const k=cooks[i];if(k?.person)say(W,k,LINES[i%3],1900);W.audio.play('pour',{vol:.3})}t+=dt;if(t>1.5){t=0;i++;if(i>=Math.min(3,mc.length)||mc.length===1){this.served=true;P.leave();snack({...M.thali,id:'mess',label:'lunch in the mess',done:'Good food, good company. Leave the tray at the counter.'})}}},exit(){if(!this.served)A.hold?.(null)}})}
}
/** a small tea stall, used where the kiosk building is not there yet */
function stall(W,p,face,name,col,i){const k=new Kit(W,'stall'+i,{at:[p[0],p[2]],rot:face,y:p[1]});const c='paint'+col;k.boxAB(c,-1.5,0,.0,1.5,1,.5,{solid:true});k.boxAB('granite#4a4d50',-1.55,1,-.05,1.55,1.05,.55);k.boxAB(c,-1.5,0,-1.7,1.5,2.5,-1.6,{solid:true});for(const x of[-1.5,1.4])k.boxAB(c,x,0,-1.7,x+.1,2.5,.5,{solid:true});k.boxAB('sheet#e9e7df',-1.8,2.5,-1.9,1.8,2.58,1.2);k.sign([name],0,2.86,1.15,2.9,.5,{bg:col,fg:'#fff'});k.box('steel#cfd3d5',-.9,1.05,.25,.4,.5,.36);for(let j=0;j<6;j++)k.cyl('paint#e8e4da',.2+j*.1,1.05,.3,.03,.08,{seg:8});k.boxAB('lamp#fff0d0',-1.2,2.44,-.4,1.2,2.48,-.3);k.done()}
