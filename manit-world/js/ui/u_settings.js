// Settings: time, weather, picture, camera, sound. Values are kept in this browser.
import {el,btn,seg,slider,toggle,store} from './u_dom.js';
import {keysList} from './u_menu.js';
export const DEFAULTS={clock:'fixed',weather:'clear',fov:0,sens:1,invert:false,mute:false,vol:.8,volNature:.8,volFx:.9,mini:'turn',compass:true,cards:true,fps:false,cine:false,mblur:true};
export const clockText=h=>{h=((h%24)+24)%24;let m=Math.floor(h*60+.01);const H=Math.floor(m/60);m%=60;return(H%12||12)+':'+String(m).padStart(2,'0')+(H<12?' am':' pm')};
export const bhopalHour=()=>{const d=new Date();return((d.getUTCHours()+5.5+d.getUTCMinutes()/60+d.getUTCSeconds()/3600)%24+24)%24};
export const setTime=(W,h)=>{h=((h%24)+24)%24;if(W.setTime)W.setTime(h);else W.time.h=h};
export const setWeather=(W,k)=>{if(W.setWeather)W.setWeather(k);else{W.weather.kind=k;W.weather.rain=k==='rain'?1:0;W.weather.mist=k==='mist'?1:0;W.weather.wet=k==='rain'?1:0}};
export const WEATHERS=[['clear','Clear','sun'],['cloudy','Cloudy','cloud'],['mist','Mist','mist'],['rain','Rain','rain']];
export function setClock(W,c){const s=W.ui.settings;s.clock=c;W.time.auto=c==='auto';if(c==='real')setTime(W,bhopalHour());W.ui.saveSettings()}
export function applySettings(W){const U=W.ui,s=U.settings;if(s.clock!=='fixed')setClock(W,s.clock);if(s.weather!=='clear')setWeather(W,s.weather);U.fov();W.audio.setVolumes?.(s);U.applyHud();
  let acc=0,seen=W.time.h;W.onUpdate(dt=>{if(s.clock==='real')setTime(W,bhopalHour());else if(s.clock==='auto'&&Math.abs(W.time.h-seen)<1e-6)setTime(W,W.time.h+dt*24/1200);seen=W.time.h},{every:2});
  const f=el('div.hbox.board',{style:{position:'absolute',right:'14px',top:'70px',padding:'6px 14px',fontSize:'15px'}});f.hidden=!s.fps;U.hudEl.append(f);U.fpsBox=f;W.onUpdate(()=>{if(s.fps)f.textContent=Math.round(U.fps())+' pictures a second'},{every:.5})}
export function settingsView(W){const U=W.ui,s=U.settings,save=U.saveSettings;let live=0;
  const time=slider('Time of day',{min:0,max:24,step:.05,value:W.time.h,fmt:clockText,on(h){if(s.clock!=='fixed'){setClock(W,'fixed');clock.set('fixed')}setTime(W,h>=24?0:h)}});
  const clock=seg('Clock',[['fixed','Fixed'],['auto','Day passes'],['real','Bhopal now']],s.clock,v=>{setClock(W,v);time.set(W.time.h)});
  const fpsNow=el('b');
  const vol=(k,t)=>slider(t,{min:0,max:1,step:.02,value:s[k],fmt:v=>Math.round(v*100)+'%',on(v){s[k]=v;if(s.mute&&v>0)U.mute(false);W.audio.setVolumes?.(s);save()}});
  const q=seg('Picture quality',[['low','Low'],['med','Medium'],['high','High'],['ultra','Ultra']],W.quality,v=>{try{localStorage.setItem('manit.quality',v)}catch{}if(W.setQuality)W.setQuality(v);else W.quality=v;W.resize?.();U.fov();extras()});
  const cine=toggle('Cinematic focus',s.cine,v=>{s.cine=v;save()},'The background gets softer, like in a film'),blur=toggle('Motion blur',s.mblur,v=>{s.mblur=v;save()},U.motion()?'Fast things and quick turns smear a little':'Off, because this device asks for less motion'),extras=()=>{cine.hidden=!/^(high|ultra)$/.test(W.quality);blur.hidden=W.quality!=='ultra'};extras();
  const reset=()=>{const t=W.start||[-10,-40,Math.PI/2];U.travel({pos:[t[0],t[1]],face:t[2],exact:true})};
  const D=U.dialog({id:'settings',hi:'सेटिंग',title:'Settings',onClose(){clearInterval(live)},body:el('div',
    el('div.stack',clock,time,seg('Weather',WEATHERS,W.weather.kind,v=>{s.weather=v;setWeather(W,v);save()},'col')),
    el('h3','Picture'),el('div.stack',q,el('p.note','Running at ',fpsNow,' pictures a second. Choose Low if walking feels jerky. Ultra needs a strong graphics card. Shadows and trees change fully after a reload.'),el('div',cine,blur),
      slider('Field of view',{min:45,max:95,step:1,value:Math.round(W.camera.fov),fmt:v=>v+'°',on(v){s.fov=v;U.fov();save()}})),
    el('h3','Sound'),el('div.stack',vol('vol','Overall volume'),vol('volNature','Birds, wind and rain'),vol('volFx','Steps and games'),vol('music','Music'),btn('Songs and stations','music',()=>{D.close();U.show('music')})),
    el('h3','Looking around'),el('div.stack',slider(U.touch?'Touch sensitivity':'Mouse sensitivity',{min:.3,max:2.5,step:.05,value:s.sens,fmt:v=>v.toFixed(2)+'×',on(v){s.sens=v;save()}}),toggle('Invert up and down',s.invert,v=>{s.invert=v;save()})),
    el('h3','On screen'),el('div.stack',seg('Small map',[['turn','Map turns'],['north','North up'],['off','No map']],s.mini,v=>{s.mini=v;U.applyHud();save()}),el('div',toggle('Compass',s.compass,v=>{s.compass=v;U.applyHud();save()}),toggle('Cards about places nearby',s.cards,v=>{s.cards=v;save()}),toggle('Show pictures per second',s.fps,v=>{s.fps=v;U.fpsBox.hidden=!v;save()}))),
    el('h3','Go to'),el('div.quick',btn('Photo mode','camera',()=>{D.close();U.show('photo')}),btn('Logbook','book',()=>{D.close();U.show('log')}),btn('Your avatar','people',()=>{D.close();U.show('avatar')}),btn('Back to the front garden','locate',reset),btn('Title screen','landmark',()=>{D.close();U.toMenu()}),btn('About and credits','info',()=>U.show('credits'))),
    U.touch?null:[el('h3','Keys'),keysList()])});
  const tick=()=>{fpsNow.textContent=Math.round(U.fps())||'–';if(document.activeElement!==time.input)time.set(W.time.h)};tick();live=setInterval(tick,500)}
