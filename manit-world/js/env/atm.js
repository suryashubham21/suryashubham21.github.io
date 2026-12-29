// Sun, moon and air for Bhopal (23.2 N, 77.4 E, UTC+5:30): astronomical positions and a small single-scattering sky model on the CPU.
// Directions are world vectors: x east, y up, z south.
const R2=Math.PI/180,LAT=23.216*R2,LON=77.4056,TZ=5.5;
const days=(date,h)=>Date.UTC(date[0],date[1]-1,date[2])/864e5+(h-TZ)/24-10957.5; // days since J2000
function local(ra,dec,d,out){const gst=(280.46062+360.98564737*d)%360,H=(gst+LON)*R2-ra,sa=Math.sin(LAT)*Math.sin(dec)+Math.cos(LAT)*Math.cos(dec)*Math.cos(H);
  const e=-Math.cos(dec)*Math.sin(H),n=Math.cos(LAT)*Math.sin(dec)-Math.sin(LAT)*Math.cos(dec)*Math.cos(H);out[0]=e;out[1]=sa;out[2]=-n;return out}
const ecl=(lon,lat,out,d)=>{const o=(23.439-4e-7*d)*R2,x=Math.cos(lon)*Math.cos(lat),y=Math.cos(o)*Math.sin(lon)*Math.cos(lat)-Math.sin(o)*Math.sin(lat),z=Math.sin(o)*Math.sin(lon)*Math.cos(lat)+Math.cos(o)*Math.sin(lat);return local(Math.atan2(y,x),Math.asin(z),d,out)};
/** date [y,m,d], h local hour -> {sun:[x,y,z],moon:[x,y,z],phase 0..1 lit part, sid sidereal angle} */
export function heavens(date,h,o={sun:[0,1,0],moon:[0,1,0]}){const d=days(date,h),g=(357.529+.98560028*d)*R2,q=280.459+.98564736*d,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*R2;ecl(L,0,o.sun,d);
  const l0=(218.316+13.176396*d)*R2,M=(134.963+13.064993*d)*R2,F=(93.272+13.22935*d)*R2,D=l0-q*R2,ml=l0+(6.289*Math.sin(M)+1.274*Math.sin(2*D-M)+.658*Math.sin(2*D))*R2;ecl(ml,5.128*R2*Math.sin(F),o.moon,d);
  o.phase=(1-Math.cos(ml-L))/2;o.sid=((280.46+360.9856474*d+LON)%360)*R2;return o}
// ---- scattering. Heights in km. Sunlight on its way down is kept in a table; light scattered many times follows Hillaire 2020 (even in all directions).
const RE=6371,RT=RE+80,BR=[5.802e-3,13.558e-3,33.1e-3],OZ=[.78e-3,2.35e-3,.11e-3],HR=8,HM=1.35,NH=28,NM=64;
const MIE=.020,SC=[MIE*.93,MIE,MIE*1.10],EX=[MIE*.93/.965,MIE/.93,MIE*1.10/.87]; // winter haze of central India: a little dust that swallows blue
const rho=(h,o)=>{o[0]=Math.exp(-h/HR);o[1]=Math.exp(-h/HM);o[2]=Math.max(0,1-Math.abs(h-25)/15);return o};
const j2c=j=>{const u=j/(NM-1)*2-1;return Math.sign(u)*Math.abs(u)**2.4*(u<0?.35:1)},c2j=c=>((c<0?-(Math.min(1,-c/.35)**(1/2.4)):c**(1/2.4))+1)/2*(NM-1);
let TB=null;
function table(){const T=TB=new Float32Array(NH*NM*3),R=[0,0,0];for(let i=0;i<NH;i++){const h=80*(i/(NH-1))**2.2,r=RE+h;for(let j=0;j<NM;j++){const c=j2c(j),b=r*c,n=(i*NM+j)*3;if(c<0&&b*b-r*r+(RE-1)**2>0)continue;
  const far=-b+Math.sqrt(b*b-r*r+RT*RT),o=[0,0,0],N=40;let p=0;for(let q=0;q<N;q++){const t1=far*((q+1)/N)**1.6,t=(p+t1)/2,d=t1-p;p=t1;rho(Math.max(0,Math.sqrt(r*r+t*t+2*r*t*c)-RE),R);for(let k=0;k<3;k++)o[k]+=d*(BR[k]*R[0]+EX[k]*R[1]+OZ[k]*R[2])}for(let k=0;k<3;k++)T[n+k]=Math.exp(-o[k])}}}
/** How much of the sun is left at height h (km) when it stands at cosine c from straight up. */
export function trans(h,c,o){if(!TB)table();const x=Math.min(NH-1.001,(Math.max(0,h)/80)**(1/2.2)*(NH-1)),y=Math.min(NM-1.001,Math.max(0,c2j(c))),i=x|0,j=y|0,a=x-i,b=y-j,p=(i*NM+j)*3,q=p+NM*3;for(let k=0;k<3;k++)o[k]=(TB[p+k]*(1-b)+TB[p+3+k]*b)*(1-a)+(TB[q+k]*(1-b)+TB[q+3+k]*b)*a;return o}
/** Colour of sunlight at the ground for a sun at sine altitude s. */
export function sunlight(s,out=[0,0,0]){return trans(.53,s,out)}
const t3=[0,0,0],r3=[0,0,0],NMS=10,MS=new Float32Array(NMS*3);
/** Prepare the many times scattered part for a sun at altitude sa (radians). Call before radiance(). */
export function setMulti(sa){const ss=Math.sin(sa),ND=24,N=16;for(let i=0;i<NMS;i++){const h=.01+40*(i/(NMS-1))**2,r=RE+h,L=[0,0,0],F=[0,0,0];
  for(let q=0;q<ND;q++){const c=1-2*(q+.5)/ND,s=Math.sqrt(1-c*c),mu=c*ss+s*Math.cos(q*2.399963)*Math.sqrt(Math.max(0,1-ss*ss)),g=r*r*(c*c-1)+RE*RE,hit=c<0&&g>0,far=hit?-r*c-Math.sqrt(g):-r*c+Math.sqrt(r*r*(c*c-1)+RT*RT),od=[0,0,0];let p=0;
   for(let n=0;n<N;n++){const t1=far*((n+1)/N)**1.8,t=(p+t1)/2,d=t1-p;p=t1;const rr=Math.sqrt(r*r+t*t+2*r*t*c),hh=Math.max(0,rr-RE);rho(hh,r3);trans(hh,(r*ss+t*mu)/rr,t3);for(let k=0;k<3;k++){const sc=BR[k]*r3[0]+SC[k]*r3[1],ex=BR[k]*r3[0]+EX[k]*r3[1]+OZ[k]*r3[2],st=Math.exp(-od[k])*(1-Math.exp(-ex*d))/Math.max(ex,1e-9)*sc;L[k]+=st*t3[k]/(4*Math.PI);F[k]+=st;od[k]+=ex*d}}
   if(hit){const cs=Math.max(0,(r*ss+far*mu)/RE);trans(0,cs,t3);for(let k=0;k<3;k++)L[k]+=Math.exp(-od[k])*t3[k]*cs*.16/Math.PI}}
  for(let k=0;k<3;k++)MS[i*3+k]=L[k]/ND/(1-F[k]/ND)}}
const hg=(g,m)=>(1-g*g)/(4*Math.PI*Math.pow(1+g*g-2*g*m,1.5));
/** Radiance towards elevation el (radians, >0) at azimuth distance az (radians) from the sun with altitude sa. Sun strength 1 above the air. */
export function radiance(el,az,sa,o){const c=Math.sin(el),ss=Math.sin(sa),mu=Math.cos(el)*Math.cos(sa)*Math.cos(az)+c*ss,r=RE+.53,far=-r*c+Math.sqrt(r*r*(c*c-1)+RT*RT),N=26,pr=.0596831*(1+mu*mu),pm=.80*hg(.74,mu)+.16*hg(.25,mu)+.04*hg(-.3,mu),od=[0,0,0];let p=0;o[0]=o[1]=o[2]=0;
  for(let n=0;n<N;n++){const t1=far*((n+1)/N)**2.4,t=(p+t1)/2,d=t1-p;p=t1;const rr=Math.sqrt(r*r+t*t+2*r*t*c),h=rr-RE;rho(h,r3);trans(h,(r*ss+t*mu)/rr,t3);const x=Math.min(NMS-1.001,Math.sqrt(h/40)*(NMS-1)),i=x|0,f=x-i;
    for(let k=0;k<3;k++){const b=BR[k]*r3[0],m=SC[k]*r3[1],ex=b+EX[k]*r3[1]+OZ[k]*r3[2],st=Math.exp(-od[k])*(1-Math.exp(-ex*d))/Math.max(ex,1e-9);o[k]+=st*(t3[k]*(b*pr+m*pm)+(b+m)*(MS[i*3+k]*(1-f)+MS[i*3+3+k]*f));od[k]+=ex*d}}return o}
/** The low sun stands up to 2.4 degrees higher than the almanac says, so that the golden hour is as long as people remember it. Changes v in place. */
export function linger(v){const D=180/Math.PI,a=Math.asin(v[1])*D,b=a+2.4*smooth(-8,.5,a)*(1-smooth(6,17,a));if(b===a)return v;const h=Math.hypot(v[0],v[2])||1e-6,c=Math.cos(b/D)/h;v[0]*=c;v[2]*=c;v[1]=Math.sin(b/D);return v}
export const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
/** Piecewise curve [[x,y],...] */
export const curve=(p,x)=>{if(x<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(x<p[i][0]){const t=(x-p[i-1][0])/(p[i][0]-p[i-1][0]);return p[i-1][1]+(p[i][1]-p[i-1][1])*t}return p[p.length-1][1]};
