// Answers "where am I?" and "where can I stand?" from the real footprints and the places other modules added.
import {KNOWN,KEYTYPE,hindi,catOf} from './u_known.js';
import {inPoly,segDist} from '../core/util.js';
const edge=(x,z,p)=>{if(inPoly(x,z,p))return 0;let d=1e9;for(let i=0,j=p.length-1;i<p.length;j=i++)d=Math.min(d,segDist(x,z,p[j],p[i]).d);return d};
export function makeWhere(W){
  const C=W.data.campus,by={};for(const b of C.buildings)by[b.k]=b;const S={list:null,known:[]};
  const SPORT={cricket:['Cricket ground','क्रिकेट मैदान'],soccer:['Football ground','फ़ुटबॉल मैदान'],athletics:['Athletics ground','दौड़ पथ'],basketball:['Basketball court','बास्केटबॉल कोर्ट']};
  function make(){const L=[],by1=p=>{let b=null,bd=170;for(const l of L){if(l.area||!l.polys.length||l.cat==='sports')continue;const d=Math.hypot(l.polys[0][0][0]-p[0],l.polys[0][0][1]-p[1]);if(d<bd){bd=d;b=l}}return b?' near '+b.name.split(',')[0]:''};
    for(const p of W.places){const near=C.buildings.filter(q=>Math.hypot(q.c[0]-p.pos[0],q.c[1]-p.pos[1])<190),cat=catOf(p.cat);let b=null;
      // the first footprint met when walking from the viewing spot towards the building
      for(let d=0;d<62&&!b;d+=1.500){const x=p.pos[0]+Math.sin(p.face||0)*d,z=p.pos[1]+Math.cos(p.face||0)*d;b=near.find(q=>inPoly(x,z,q.p))||null}if(!b){let bd=16;for(const q of near){const d=edge(p.pos[0],p.pos[1],q.p);if(d<bd){bd=d;b=q}}}
      if(b&&(cat==='nature'||(KEYTYPE[b.k]&&KEYTYPE[b.k]!==cat)||(/court|ground|track|lawn|garden/i.test(p.name)&&KEYTYPE[b.k])))b=null;L.push({name:p.name,hi:hindi(p.name,p),cat,pos:p.pos,place:p,polys:b?[b.p]:[],k:b?.k})}
    const have=new Set(L.map(l=>l.k).filter(Boolean)),names=new Set(L.map(l=>l.name.toLowerCase()));S.known=[];
    for(const k of KNOWN){const bs=k.keys.map(q=>by[q]).filter(Boolean);if(!bs.length||names.has(k.name.toLowerCase())||bs.some(b=>have.has(b.k)))continue;const n=W.roads.nearest(bs[0].c[0],bs[0].c[1]);if(L.some(l=>l.hi&&l.hi===k.hi&&Math.hypot(l.pos[0]-bs[0].c[0],l.pos[1]-bs[0].c[1])<160))continue;
      const pos=n?[n.x,n.z]:bs[0].c,o={name:k.name,hi:k.hi,cat:k.cat,pos,c:bs[0].c,polys:bs.map(b=>b.p),known:true,face:Math.atan2(bs[0].c[0]-pos[0],bs[0].c[1]-pos[1])};L.push(o);S.known.push(o)}
    for(const a of C.areas){const s=a.t.sport,q=SPORT[s]||(a.t.name==='tennis court'?['Tennis court','टेनिस कोर्ट']:a.t.name==='lrc ground'?['Library lawn','पुस्तकालय उद्यान']:null);const near=q&&L.find(l=>l.place&&l.hi===q[1]&&!l.polys.length&&edge(l.pos[0],l.pos[1],a.p)<45);if(near)near.polys.push(a.p);else if(q)L.push({name:q[0]+(/court/.test(q[0])?by1(a.p[0]):''),hi:q[1],cat:'sports',polys:[a.p],area:true,pos:a.p[0]})}
    for(const l of C.lakes){const n=L.find(q=>q.place&&q.hi==='झील');if(n)n.polys.push(l.p);else L.push({name:'The lake',hi:'झील',cat:'nature',polys:[l.p],area:true,pos:l.p[0]})}
    S.list=L;return L}
  S.refresh=()=>{S.list=null};
  S.all=()=>S.list||make();
  /** {name,hi,place?,d} of the nearest named thing. */
  S.at=(x,z)=>{let b=null,bd=1e9;for(const l of S.all()){let d=l.area||l.known?1e9:Math.max(0,Math.hypot(l.pos[0]-x,l.pos[1]-z)-5);for(const p of l.polys){if(d>0&&Math.hypot(p[0][0]-x,p[0][1]-z)<330)d=Math.min(d,edge(x,z,p))}if(l.area)d+=4;if(d<bd){bd=d;b=l}}
    if(b&&bd<34)return{name:b.name,hi:b.hi,place:b.place,d:bd};if(b&&bd<110)return{name:'Near '+b.name,hi:b.hi?b.hi+' के पास':'',place:b.place,d:bd};return{name:'MANIT campus',hi:'मैनिट परिसर',d:bd}};
  /** Closest dry, open spot to a point. */
  S.safe=(x,z)=>{for(const l of C.lakes)if(inPoly(x,z,l.p)){let bd=1e9,q=null;for(const p of l.p){const d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;q=p}}const c=l.p.reduce((s,p)=>[s[0]+p[0]/l.p.length,s[1]+p[1]/l.p.length],[0,0]),L=Math.hypot(q[0]-c[0],q[1]-c[1])||1;x=q[0]+(q[0]-c[0])/L*9;z=q[1]+(q[1]-c[1])/L*9}
    const free=(a,b)=>{const y=W.terrain.height(a,b);if(C.buildings.some(q=>Math.hypot(q.c[0]-a,q.c[1]-b)<160&&edge(a,b,q.p)<1.2))return false;return!W.physics.solidAt(a,y+1,b,.5)&&!W.physics.solidAt(a,y+.3,b,.4)};
    if(free(x,z))return[x,z];for(let r=2;r<46;r+=2)for(let i=0,n=Math.max(8,r*2);i<n;i++){const t=i/n*6.283,a=x+Math.cos(t)*r,b=z+Math.sin(t)*r;if(free(a,b))return[a,b]}const n=W.roads.nearest(x,z);return n?[n.x,n.z]:[x,z]};
  return S}
