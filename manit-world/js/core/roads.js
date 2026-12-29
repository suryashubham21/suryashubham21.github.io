// Road network for people and vehicles: nearest(x,z), route(from,to), wander(node).
import {segDist} from './util.js';
export function makeRoads(campus){const N=[],E=[],ix=new Map();const node=(x,z)=>{const k=Math.round(x*2)+','+Math.round(z*2);let i=ix.get(k);if(i===undefined){i=N.length;ix.set(k,i);N.push({x,z,e:[]})}return i};
  for(const r of campus.roads)for(let i=0;i<r.p.length-1;i++){const a=node(...r.p[i]),b=node(...r.p[i+1]);if(a===b)continue;const l=Math.hypot(N[a].x-N[b].x,N[a].z-N[b].z),e=E.length;E.push({a,b,l,w:r.w,cls:r.cls});N[a].e.push(e);N[b].e.push(e)}
  // largest connected part only, so routes never fail
  const comp=new Int32Array(N.length).fill(-1);let best=-1,bn=0,c=0;for(let s=0;s<N.length;s++){if(comp[s]>=0)continue;let n=0;const q=[s];comp[s]=c;while(q.length){const u=q.pop();n++;for(const e of N[u].e){const v=E[e].a===u?E[e].b:E[e].a;if(comp[v]<0){comp[v]=c;q.push(v)}}}if(n>bn){bn=n;best=c}c++}
  const main=i=>comp[i]===best;
  return{nodes:N,edges:E,main,
    /** {edge,t,x,z,d,node} closest point. o.drive: only roads vehicles use. */
    nearest(x,z,o={}){let b=null,bd=1e9;E.forEach((e,i)=>{if(!main(e.a)||(o.drive&&/footway|path|steps/.test(e.cls)))return;const A=N[e.a],B=N[e.b],s=segDist(x,z,[A.x,A.z],[B.x,B.z]);if(s.d<bd){bd=s.d;b={edge:i,t:s.t,x:A.x+(B.x-A.x)*s.t,z:A.z+(B.z-A.z)*s.t,d:s.d,node:s.t<.5?e.a:e.b}}});return b},
    /** Shortest way as [[x,z]..]. */
    route(x0,z0,x1,z1,o={}){const s=this.nearest(x0,z0,o),g=this.nearest(x1,z1,o);if(!s||!g)return[[x0,z0],[x1,z1]];const D=new Map([[s.node,0]]),P=new Map(),open=new Set([s.node]);const h=i=>Math.hypot(N[i].x-N[g.node].x,N[i].z-N[g.node].z);while(open.size){let u=-1,b=1e9;for(const i of open){const f=D.get(i)+h(i);if(f<b){b=f;u=i}}if(u===g.node)break;open.delete(u);for(const e of N[u].e){const q=E[e];if(o.drive&&/footway|path|steps/.test(q.cls))continue;const v=q.a===u?q.b:q.a,d=D.get(u)+q.l;if(d<(D.get(v)??1e9)){D.set(v,d);P.set(v,u);open.add(v)}}}const r=[[g.x,g.z]];let u=g.node;while(u!==undefined){r.push([N[u].x,N[u].z]);u=P.get(u)}r.push([s.x,s.z]);return r.reverse()},
    /** Next node for someone strolling: avoids turning straight back. */
    wander(at,from,rnd=Math.random){const o=N[at].e.map(e=>E[e].a===at?E[e].b:E[e].a).filter(n=>n!==from);return o.length?o[rnd()*o.length|0]:from}}}
