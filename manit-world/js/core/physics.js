// Lightweight collision: oriented boxes for walls, flat or sloping patches for floors and stairs.
export function makePhysics(terrain){
  const C=8,walls=new Map(),floors=new Map();
  const key=(i,j)=>i*73856093^j*19349663;
  function put(map,o,r){const i0=Math.floor((o.x-r)/C),i1=Math.floor((o.x+r)/C),j0=Math.floor((o.z-r)/C),j1=Math.floor((o.z+r)/C);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=key(i,j);let a=map.get(k);if(!a)map.set(k,a=[]);a.push(o)}}
  function take(map,o){for(const a of map.values()){const i=a.indexOf(o);if(i>=0)a.splice(i,1)}}
  const cell=(map,x,z)=>map.get(key(Math.floor(x/C),Math.floor(z/C)));
  const P={
    /** Solid upright box. hx,hz half sizes, rot = yaw in radians, y0..y1 absolute heights. Returns a handle for remove(). */
    wall(x,z,hx,hz,rot,y0,y1,tag){const o={x,z,hx,hz,c:Math.cos(rot),s:Math.sin(rot),y0,y1,tag,on:true};put(walls,o,Math.hypot(hx,hz)+.7);return o},
    /** Wall along a segment. */
    seg(a,b,t,y0,y1,tag){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05)return null;return P.wall((a[0]+b[0])/2,(a[1]+b[1])/2,l/2,t/2,Math.atan2(-dz,dx),y0,y1,tag)},
    /** Walkable patch, same box footprint. top = height; pass top2 to make a ramp that rises from top at local -z to top2 at local +z. */
    floor(x,z,hx,hz,rot,top,top2=top){const o={x,z,hx,hz,c:Math.cos(rot),s:Math.sin(rot),t0:top,t1:top2,on:true};put(floors,o,Math.hypot(hx,hz)+.3);return o},
    /** Walkable patch from a polygon [[x,z]..]. */
    floorPoly(poly,top){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of poly){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}const o={x:(x0+x1)/2,z:(z0+z1)/2,hx:(x1-x0)/2,hz:(z1-z0)/2,c:1,s:0,t0:top,t1:top,poly,on:true};put(floors,o,Math.hypot(o.hx,o.hz)+.3);return o},
    remove(o){o.on=false;take(walls,o);take(floors,o)},
    /** Highest surface not more than `step` above y. Falls back to the terrain. */
    ground(x,z,y,step=.55){let best=terrain.height(x,z),hit=null;if(best>y+step+1.2)best=-1e9;const a=cell(floors,x,z);if(a)for(const f of a){if(!f.on)continue;const dx=x-f.x,dz=z-f.z,lx=dx*f.c-dz*f.s,lz=dx*f.s+dz*f.c;if(lx<-f.hx||lx>f.hx||lz<-f.hz||lz>f.hz)continue;if(f.poly&&!inP(x,z,f.poly))continue;const h=f.t0+(f.t1-f.t0)*(lz+f.hz)/(2*f.hz);if(h<=y+step&&h>best){best=h;hit=f}}if(best<-1e8)best=terrain.height(x,z);P.lastFloor=hit;return best},
    /** Push a standing circle out of walls. Mutates p={x,z}; feet at y, height h. Returns true if touched. */
    resolve(p,y,r=.32,h=1.7,step=.4){let hit=false;for(let it=0;it<3;it++){let moved=false;const a=cell(walls,p.x,p.z);if(!a)break;for(const w of a){if(!w.on||w.y1<y+step||w.y0>y+h)continue;const dx=p.x-w.x,dz=p.z-w.z,lx=dx*w.c-dz*w.s,lz=dx*w.s+dz*w.c;const qx=lx<-w.hx?-w.hx:lx>w.hx?w.hx:lx,qz=lz<-w.hz?-w.hz:lz>w.hz?w.hz:lz;let ex=lx-qx,ez=lz-qz,d=Math.hypot(ex,ez);if(d>=r)continue;let nx,nz,push;if(d>1e-5){nx=ex/d;nz=ez/d;push=r-d}else{const px=w.hx-Math.abs(lx),pz=w.hz-Math.abs(lz);if(px<pz){nx=lx<0?-1:1;nz=0;push=px+r}else{nx=0;nz=lz<0?-1:1;push=pz+r}}p.x+=(nx*w.c+nz*w.s)*push;p.z+=(-nx*w.s+nz*w.c)*push;moved=hit=true}if(!moved)break}return hit},
    /** Is the point inside something solid? Used by the camera and by thrown balls. */
    solidAt(x,y,z,pad=0){const a=cell(walls,x,z);if(a)for(const w of a){if(!w.on||y<w.y0-pad||y>w.y1+pad)continue;const dx=x-w.x,dz=z-w.z,lx=dx*w.c-dz*w.s,lz=dx*w.s+dz*w.c;if(Math.abs(lx)<=w.hx+pad&&Math.abs(lz)<=w.hz+pad)return w}const b=cell(floors,x,z);if(b)for(const f of b){if(!f.on)continue;const dx=x-f.x,dz=z-f.z,lx=dx*f.c-dz*f.s,lz=dx*f.s+dz*f.c;if(Math.abs(lx)>f.hx||Math.abs(lz)>f.hz)continue;if(f.poly&&!inP(x,z,f.poly))continue;const h=f.t0+(f.t1-f.t0)*(lz+f.hz)/(2*f.hz);if(y<h&&y>h-.22)return f}return null},
    counts:()=>({walls:new Set([...walls.values()].flat()).size,floors:new Set([...floors.values()].flat()).size}),
  };
  function inP(x,z,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
  return P}
