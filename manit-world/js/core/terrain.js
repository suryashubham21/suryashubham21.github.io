// Height field. height(x,z) follows exactly the triangles drawn by env/ground.js.
function dec(g){const s=atob(g.b64),n=s.length/2,o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=(s.charCodeAt(2*i)|s.charCodeAt(2*i+1)<<8)*g.k+g.lo;return{...g,b64:null,v:o}}
function at(g,x,z){let u=(x-g.x0)/g.s,v=(z-g.z0)/g.s;u=u<0?0:u>g.w-1.001?g.w-1.001:u;v=v<0?0:v>g.h-1.001?g.h-1.001:v;const i=u|0,j=v|0,a=u-i,b=v-j,k=j*g.w+i,h00=g.v[k],h10=g.v[k+1],h01=g.v[k+g.w],h11=g.v[k+g.w+1];
  // each cell is split along the diagonal from (i+1,j) to (i,j+1)
  return a+b<=1?h00+(h10-h00)*a+(h01-h00)*b:h11+(h01-h11)*(1-a)+(h10-h11)*(1-b)}
export function makeTerrain(json){const inner=dec(json.grid),outer=dec(json.outer);
  const x1=inner.x0+(inner.w-1)*inner.s,z1=inner.z0+(inner.h-1)*inner.s;
  const inside=(x,z)=>x>=inner.x0&&x<=x1&&z>=inner.z0&&z<=z1;
  return{inner,outer,inside,bounds:[inner.x0,inner.z0,x1,z1],
    height:(x,z)=>inside(x,z)?at(inner,x,z):at(outer,x,z),
    normal(x,z,o={x:0,y:1,z:0}){const e=1.5,hx=this.height(x+e,z)-this.height(x-e,z),hz=this.height(x,z+e)-this.height(x,z-e),l=Math.hypot(hx,2*e,hz);o.x=-hx/l;o.y=2*e/l;o.z=-hz/l;return o}}}
