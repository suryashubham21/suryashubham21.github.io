// Start screen: the drawing lifts away, the world turns slowly behind the title block, then the camera flies down to you.
import * as THREE from 'three';
import {el,add,clear,btn,icon,store,seg} from './u_dom.js';
const NOTE='MANIT World. Concept and direction by Shubham Suryawanshi. \u00a9 2026 Shubham Suryawanshi. All rights reserved. This is an independent project and not an official MANIT website. All people in this world are fictional.';
export const KEYLIST=[['W A S D','Move'],['Shift','Run'],['Space','Jump'],['Drag','Look around'],['E','Use, sit, talk'],['B','Cycle, bike, car'],['C','Book a cab'],['M','Map'],['L','Logbook'],['R','Music, N: next'],['P','Photo mode'],['K','Postcard'],['U','Phone'],['Esc','Settings']];
export const keysList=()=>el('ul.keys',KEYLIST.map(([k,t])=>el('li',k.split(k.length>5&&k.includes(' ')?' ':'|').map(q=>el('kbd',q)),t)));
export function makeMenu(W){
  const U=W.ui,P=W.player,st=document.querySelector('#start');let block=null,way=store.get('way','walk');
  const front=()=>{const p=W.places.find(q=>q.id==='mainbuilding')||W.places.find(q=>/^main building/i.test(q.name)),b=W.data.campus.buildings.find(q=>q.k==='r7256249');let x=30;if(b){x=1e9;for(const q of b.p)if(Math.abs(q[1]+41)<16)x=Math.min(x,q[0])}return{x:x+1,z:p?p.pos[1]:-41,f:Math.PI/2}};
  /** Pick the stretch of the circle in front of the building from which no tree crown hides it. */
  let view=null;function pickView(){const f=front(),trees=[];for(let x=f.x-74;x<f.x-6;x+=.32)for(let z=f.z-62;z<f.z+62;z+=.32){const w=W.physics.solidAt(x,W.terrain.height(x,z)+1.6,z,.16);if(w?.tag==='tree'&&!trees.some(t=>t===w))trees.push(w)}
    const seg=(t,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,k=Math.max(0,Math.min(1,((t.x-a[0])*dx+(t.z-a[1])*dz)/l));return Math.hypot(t.x-a[0]-dx*k,t.z-a[1]-dz*k)};let best=1e9;
    for(const r of[34,40,46,52,58,64])for(let a=-.72;a<=.721;a+=.06){let s=Math.abs(r-48)*.012+Math.abs(Math.abs(a)-.3)*.25;for(const d of[-.13,0,.13]){const c=[f.x-Math.cos(a+d)*r,f.z+Math.sin(a+d)*r];for(const t of trees){const q=Math.hypot(t.x-c[0],t.z-c[1]);if(q<8)s+=(8-q)*.9;if(f.x-t.x<13)continue;for(const o of[-26,-13,0,0,13,26]){const l=seg(t,c,[f.x,f.z+o]);if(l<5.500)s+=(5.500-l)*(o?.12:.4)}}}if(s<best){best=s;view={...f,a,r}}}return view}
  /** Shift the picture up so the title block does not cover the building. */
  const shift=k=>{const c=W.camera,w=innerWidth,h=innerHeight,b=(block?.offsetHeight||0)*k;if(b<1)c.clearViewOffset();else{c.setViewOffset(w,h,0,b*.5,w,h)}};
  let t=0;const at=new THREE.Vector3();
  function orbit(dt){t+=U.motion()?dt:0;const f=view||pickView(),y=W.terrain.height(f.x,f.z),a=f.a+Math.sin(t*.07)*.15,c=W.camera,narrow=innerWidth<Math.max(200,innerHeight-(block?.offsetHeight||0))*1.1,r=f.r*(narrow?1.08:1);c.position.set(f.x-Math.cos(a)*r,0,f.z+Math.sin(a)*r);c.position.y=Math.max(W.terrain.height(c.position.x,c.position.z)+6,y+7.500+Math.sin(t*.05)*1.4);at.set(f.x,y+6.6,f.z+a*9);c.lookAt(at);shift(1)}
  U.menuCamera=orbit;
  function open(){U.inMenu=true;U.sync();P.enter({name:'menu',update(){P.anim='idle';P.speed=0},camera:orbit})}
  function enter(){if(!U.inMenu||U.arriving)return;U.arriving=true;store.set('way',way);W.audio.unlock?.();
    const c=W.camera,from=c.position.clone(),q0=c.quaternion.clone(),h0=block?.offsetHeight||0;P.leave();
    const go=()=>{U.inMenu=false;U.arriving=false;c.clearViewOffset();P.leave();U.sync();U.focusWorld();U.applyHud();W.emit('enter',{way});setTimeout(()=>U.toast(U.touch?'Left stick walks, drag to look around. The round map opens the campus map.':'Follow the road, or press M for the campus map.',{ms:5200}),900)};
    st.classList.add('gone');st.style.transition='transform .6s cubic-bezier(.6,0,.4,1)';st.style.transform='translateY(100%)';setTimeout(()=>{st.hidden=true},620);
    if(!U.motion()){go();return}
    const M=new THREE.Matrix4(),q1=new THREE.Quaternion(),to=new THREE.Vector3(),look=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);let s=0;
    P.enter({name:'arrive',update(){P.anim='idle';P.speed=0},camera(dt){s=Math.min(1,s+dt/2.1);const e=s<.5?4*s*s*s:1-Math.pow(-2*s+2,3)/2,k=P.cam,cp=Math.cos(k.pitch);look.set(P.pos.x,P.pos.y+k.h,P.pos.z);to.set(look.x+Math.sin(k.yaw)*cp*k.want,look.y+Math.sin(k.pitch)*k.want,look.z+Math.cos(k.yaw)*cp*k.want);q1.setFromRotationMatrix(M.lookAt(to,look,up));
      c.position.lerpVectors(from,to,e);c.position.y=Math.max(c.position.y,W.terrain.height(c.position.x,c.position.z)+.5);c.quaternion.slerpQuaternions(q0,q1,Math.min(1,e*1.05));const off=h0*.5*(1-e);if(off>.5)c.setViewOffset(innerWidth,innerHeight,0,off,innerWidth,innerHeight);else c.clearViewOffset();k.dist=k.want;if(s>=1)go()}})}
  U.enter=enter;
  /** Back to the title from settings. */
  U.toMenu=()=>{while(U.stack.length)U.stack.at(-1).close();st.hidden=false;st.style.transform='';st.classList.remove('gone');open();st.focus()};
  W.on('ready',()=>{if(!st){U.inMenu=false;U.sync();return}
    block=st.querySelector('.tb');const go=clear(st.querySelector('#start-go')),keys=st.querySelector('#start-keys');
    const link=(t,v)=>el('button',{type:'button',onclick:()=>U.show(v)},t);
    add(go,[seg('How will you go?',[['walk','Walk','walk'],['cycle','Cycle','cycle'],['scooter','Scooter','scooter'],['bike','Bike','bike']],way,v=>{way=v}),btn('Enter campus',null,enter,'main'),el('div.tb-links',link('Walk with friends','friends'),link('Your avatar','avatar'),link('Music','music'),link('About and credits','credits'))]);
    if(U.touch)add(keys,[el('ul.keys',[['Left stick','walks'],['Drag','looks around'],['Pinch','zooms'],['Round map','opens the campus map']].map(([a,b])=>el('li',el('b',a),b)))]);else add(keys,[keysList()]);
    open();
    const lift=()=>{st.classList.remove('loading');st.classList.add('ready');st.focus({preventScroll:true})};st.tabIndex=-1;st.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===st)enter()});
    // let the finished drawing stand for a moment, and the first real frames settle behind it
    setTimeout(lift,U.motion()&&!W.test?900:0)});
}
export function credits(W){const a=(h,t)=>el('a',{href:h,target:'_blank',rel:'noopener'},t);
  W.ui.dialog({id:'credits',kind:'mid',hi:'परिचय',title:'About and credits',body:el('div.stack',
    el('p',NOTE),
    el('p','A walkable model of the MANIT Bhopal campus by Shubham Suryawanshi, architect and alumnus of the institute. Every building stands on its real footprint; fronts were modelled by eye from photographs. Rooms, trees and small things are partly imagined, so please do not use it to find your way to an exam.'),
    el('ul.dots',el('li','Plan of buildings, roads, lake and grounds: ',a('https://www.openstreetmap.org/copyright','OpenStreetMap contributors'),', open database licence.'),el('li','Ground heights: open elevation data.'),el('li','3D engine: ',a('https://threejs.org','three.js'),', MIT licence.'),el('li','Typefaces: Yatra One and Mukta by Ek Type and Catherine Leigh Schmidt, SIL open font licence.'),el('li','Emblem on the buildings, stole and folder: property of MANIT Bhopal, shown as it stands on campus. This is not an official MANIT website.'),el('li','Walking together: ',a('https://github.com/dmotz/trystero','Trystero'),' by Dan Motzenbecker, MIT licence.'),el('li','People and their recorded movements: ',a('https://github.com/microsoft/Microsoft-Rocketbox','Microsoft Rocketbox'),', \u00a9 2020 Microsoft, MIT licence, recoloured for this campus.'),el('li','Leaves and bark: ',a('https://github.com/dgreenheck/ez-tree','EZ-Tree'),' by Daniel Greenheck, MIT licence.'),el('li','Songs: ',a('https://github.com/btahir/open-lofi','Open Lo-Fi'),' (public domain); ',a('https://play0ad.com','0 A.D.'),' soundtrack by ',a('http://www.wildfiregames.com/','Wildfire Games'),', ',a('http://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0'),'; Tarang and Dhoop were composed for this project.'),el('li','Buildings, drawings and sounds are made by the code of this page. When you type to someone, Claude writes the reply on your own account.')),
    el('p.note','Your avatar, settings, photos and logbook stay in this browser. In a shared walk the others see only the name you type, your avatar, where you are and what you write.'))})}
