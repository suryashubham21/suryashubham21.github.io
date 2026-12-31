// Shared walks on the public page: the browsers of a group talk to each other directly (WebRTC). Public relays are used only to find each other;
// what they carry is encrypted with the code of the walk. The object has the same shape as the room of the claude.ai page, so friends.js uses either.
const APP='manit-world-v1',MAXP=11;
let lib=null;const load=()=>lib||(lib=import('../../vendor/trystero.js').catch(e=>{lib=null;throw e}));
/** room codes and postcards always point to the public page */
export const PUBLIC=/github\.io$|^localhost$|^127\./.test(location.hostname)?location.origin+location.pathname.replace(/index\.html$/,''):'https://suryashubham21.github.io/manit-world/';
export const canP2P=()=>!globalThis.claude?.use&&typeof RTCPeerConnection!=='undefined';
export async function p2p(){const T=await load(),me=(crypto.randomUUID?.()||String(Math.random()).slice(2)).slice(0,18),cfg=globalThis.MANIT_RELAYS;
  return{async join(name){const base={appId:APP,password:APP+':'+name},rooms=[],acts=[],state={},peers=new Map();let cb=null,shut=false;
      const fire=()=>{if(cb&&!shut)cb({peers:[...peers].map(([peer,p])=>({peer,presence:p.d}))})};
      for(const[k,rc]of[['nostr',{redundancy:6}],['mqtt',{redundancy:3}]]){try{if(cfg&&!cfg[k])continue;const r=T[k]({...base,relayConfig:cfg?{urls:cfg[k]}:rc},name),a=r.makeAction('s');rooms.push(r);acts.push(a);
          a.onMessage((m,{peerId})=>{if(shut||!m||typeof m!=='object'||typeof m.u!=='string'||m.u===me)return;const u=m.u.slice(0,20);let p=peers.get(u);if(!p){if(peers.size>=MAXP)return;p={d:{},via:new Map()};peers.set(u,p)}p.via.set(k,peerId);const d=m.d;if(!d||typeof d!=='object'||JSON.stringify(d).length>3000)return;Object.assign(p.d,d);p.at=performance.now();fire()});
          r.onPeerJoin(({peerId})=>{a.send({u:me,d:state},{target:peerId}).catch(()=>{})});
          r.onPeerLeave(({peerId})=>{for(const[u,p]of peers)if(p.via.get(k)===peerId){p.via.delete(k);if(!p.via.size){peers.delete(u);fire()}}})}catch(e){console.warn('walk by '+k,e?.message)}}
      if(!rooms.length)throw Object.assign(new Error('no connection'),{code:'offline'});
      // a friend whose window was closed without a word
      const iv=setInterval(()=>{const n=performance.now();let c=0;for(const[u,p]of peers)if(n-p.at>22000){peers.delete(u);c=1}if(c)fire()},5000);
      const out=()=>{clearInterval(iv);shut=true;for(const r of rooms)try{r.leave()}catch{}};addEventListener('pagehide',out);
      return{direct:true,async presence(d){Object.assign(state,d);for(const a of acts)a.send({u:me,d}).catch(()=>{})},onPeers(f){cb=f;fire();return()=>{cb=null}},async leave(){removeEventListener('pagehide',out);out()}}}}}
