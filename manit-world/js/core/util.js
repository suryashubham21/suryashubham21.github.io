// Small shared helpers. No three.js scene state here.
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const TAU=Math.PI*2;
/** The emblem of the institute, from the file tex/emblem.webp (given by Shubham). Loaded by main.js before anything is built. */
export const emblem={img:null,ratio:307/324};
/** paint it on a canvas: middle x,y and height h. false when the file is missing, the caller then leaves the spot plain */
export function drawEmblem(g,x,y,h){if(!emblem.img)return false;const w=h*emblem.ratio;g.save();g.imageSmoothingQuality='high';g.drawImage(emblem.img,x-w/2,y-h/2,w,h);g.restore();return true}
/** a canvas that holds nothing but the emblem */
export function emblemCanvas(h=648){const c=document.createElement('canvas');c.height=h;c.width=Math.round(h*emblem.ratio);return drawEmblem(c.getContext('2d'),c.width/2,h/2,h)?c:null}
/** Seeded random: rng(7) returns a function giving 0..1. Always use this in world building so every visit looks the same. */
export function rng(seed=1){let s=seed>>>0||1;return()=>{s=Math.imul(s^s>>>15,1|s);s=s+Math.imul(s^s>>>7,61|s)^s;return((s^s>>>14)>>>0)/4294967296}}
export const hash2=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
export function inPoly(x,z,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
/** Signed area in the x,z plane. */
export function area(p){let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return s/2}
export function centroid(p){let x=0,z=0;for(const q of p){x+=q[0];z+=q[1]}return[x/p.length,z/p.length]}
/** Distance from a point to a segment, plus the parameter along it. */
export function segDist(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1;const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,1);return{d:Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),t}}
/** Shrink (d>0) or grow (d<0) a simple polygon by moving its edges. */
export function inset(poly,d){const p=area(poly)>0?poly:[...poly].reverse(),n=p.length,o=[];for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n];let e1=[b[0]-a[0],b[1]-a[1]],e2=[c[0]-b[0],c[1]-b[1]];const l1=Math.hypot(...e1)||1,l2=Math.hypot(...e2)||1;const n1=[-e1[1]/l1,e1[0]/l1],n2=[-e2[1]/l2,e2[0]/l2];let k=1+n1[0]*n2[0]+n1[1]*n2[1];if(k<.2)k=.2;o.push([b[0]+(n1[0]+n2[0])*d/k,b[1]+(n1[1]+n2[1])*d/k])}return o}
