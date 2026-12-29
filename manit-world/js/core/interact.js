// Things the player can use with E. add({pos:[x,y,z],r:2.2,label:'Sit',act(W){},when:()=>true,priority:0,icon})
export function makeInteract(W){const list=new Set(),grid=new Map(),C=12,key=(i,j)=>i+','+j;let cur=null;
  const I={get current(){return cur},add(o){o.r=o.r||2;const k=key(Math.floor(o.pos[0]/C),Math.floor(o.pos[2]/C));o._k=k;let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(o);list.add(o);return o},
    remove(o){list.delete(o);const a=grid.get(o._k);if(a){const i=a.indexOf(o);if(i>=0)a.splice(i,1)}},
    /** Move something that travels (a vehicle, an animal). */
    move(o,x,y,z){const k=key(Math.floor(x/C),Math.floor(z/C));o.pos[0]=x;o.pos[1]=y;o.pos[2]=z;if(k!==o._k){const h=list.has(o);I.remove(o);if(h)I.add(o)}},
    tick(){const p=W.player.pos,f=W.player.facing,i=Math.floor(p.x/C),j=Math.floor(p.z/C);let best=null,bs=1e9;if(!W.player.mode)for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const o of grid.get(key(a,b))||[]){const dx=o.pos[0]-p.x,dz=o.pos[2]-p.z,d=Math.hypot(dx,dz);if(d>o.r||Math.abs(o.pos[1]-p.y)>2.4)continue;if(o.when&&!o.when())continue;const s=d-(dx*Math.sin(f)+dz*Math.cos(f))/(d+.01)*.5-(o.priority||0);if(s<bs){bs=s;best=o}}if(best!==cur){cur=best;W.ui.prompt(best?(typeof best.label==='function'?best.label():best.label):null,best)}if(cur&&W.input.hit('KeyE')){try{cur.act(W)}catch(e){console.error('interact',cur.label,e)}}}};
  return I}
