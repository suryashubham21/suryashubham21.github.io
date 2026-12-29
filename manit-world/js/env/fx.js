// Shaders and small helpers for the extra picture effects of 'high' and 'ultra': light shafts, ray-marched mist, bokeh blur, motion blur.
// post.js decides when each pass runs. Everything works in linear light on half-float pictures. Own code, no libraries.
import * as THREE from 'three';
export const IGN='float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';
export const DEPTH=`uniform sampler2D tDepth;uniform vec4 uP;uniform vec2 uNF;float lz(vec2 u){float z=texture2D(tDepth,u).x;return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
vec3 vp(vec2 u,float z){return vec3((u*2.-1.+uP.zw)*uP.xy*z,-z);}
`;
let n3=null;
/** 32 x 32 x 32 soft noise that repeats, shared by mist, smoke and hot air. */
export function noise3(){if(n3)return n3;const N=32,d=new Uint8Array(N*N*N),f=new Float32Array(N*N*N);let s=1234567;const rnd=()=>(s=(s*48271)%2147483647)/2147483647;let lo=9,hi=-9;
  for(const[g,a]of[[4,.56],[8,.29],[16,.15]]){const L=Float32Array.from({length:g*g*g},rnd),k=g/N,at=(x,y,z)=>L[((z%g)*g+(y%g))*g+x%g],sm=t=>t*t*(3-2*t);
    for(let z=0,i=0;z<N;z++){const pz=z*k,iz=pz|0,fz=sm(pz-iz);for(let y=0;y<N;y++){const py=y*k,iy=py|0,fy=sm(py-iy);for(let x=0;x<N;x++,i++){const px=x*k,ix=px|0,fx=sm(px-ix),q=(Y,Z)=>at(ix,Y,Z)*(1-fx)+at(ix+1,Y,Z)*fx;f[i]+=a*((q(iy,iz)*(1-fy)+q(iy+1,iz)*fy)*(1-fz)+(q(iy,iz+1)*(1-fy)+q(iy+1,iz+1)*fy)*fz)}}}}
  for(const v of f){lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<f.length;i++)d[i]=(f[i]-lo)/(hi-lo)*255;
  n3=new THREE.Data3DTexture(d,N,N,N);n3.format=THREE.RedFormat;n3.type=THREE.UnsignedByteType;n3.minFilter=n3.magFilter=THREE.LinearFilter;n3.wrapS=n3.wrapT=n3.wrapR=THREE.RepeatWrapping;n3.unpackAlignment=1;n3.needsUpdate=true;return n3}

// ---------------------------------------------------------------- shading by what stands close, and the light it throws back
/** One look round every point in a few directions, over near and far steps at once. For every direction 32 sectors of the half circle are ticked off as they get covered
 *  (after Therrien et al. 2023), so that a thin pole does not shade like a wall. rgb = light coming back from lit things near by, a = how open the point is. */
export const AO=`${DEPTH}${IGN}varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float uR,uFr;
uint bc(uint q){q=q-((q>>1)&0x55555555u);q=(q&0x33333333u)+((q>>2)&0x33333333u);return(((q+(q>>4))&0x0F0F0F0Fu)*0x01010101u)>>24;}
uint sect(float a,float b){uint s=uint(clamp(a,0.,1.)*32.),n=uint(ceil(clamp(b-a,0.,1.)*32.));return n==0u||s>31u?0u:(n>31u?0xFFFFFFFFu:((1u<<n)-1u))<<s;}
void main(){float z=lz(v);if(z>320.){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec3 p=vp(v,z);
 float zl=lz(v-vec2(px.x,0.)),zr=lz(v+vec2(px.x,0.)),zd=lz(v-vec2(0.,px.y)),zu=lz(v+vec2(0.,px.y));
 vec3 dx=abs(zl-z)<abs(zr-z)?p-vp(v-vec2(px.x,0.),zl):vp(v+vec2(px.x,0.),zr)-p,dy=abs(zd-z)<abs(zu-z)?p-vp(v-vec2(0.,px.y),zd):vp(v+vec2(0.,px.y),zu)-p;vec3 n=normalize(cross(dx,dy)),V=normalize(-p);p+=n*(.004+z*.0012);
 float n1=fract(ign(gl_FragCoord.xy)+uFr),n2=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453+uFr*1.7),R=min(uR*(1.+z*.03),14.),pr=min(.5*R/(uP.y*z),.42),open=0.,thick=.35+z*.01;vec3 gi=vec3(0.);float asp=uP.y/uP.x;
 for(int s=0;s<SL;s++){float an=(float(s)+n1)*3.14159265/float(SL);vec2 di=vec2(cos(an),sin(an));vec3 D=vec3(di,0.),oD=D-dot(D,V)*V,ax=normalize(cross(D,V)),pn=n-ax*dot(n,ax);float w=length(pn),cn=clamp(dot(pn,V)/max(w,1e-4),-1.,1.),N=sign(dot(oD,pn))*acos(cn);uint oc=0u;
  for(int k=0;k<2;k++){float sd=k==0?-1.:1.;for(int i=0;i<ST;i++){float q=(float(i)+n2)/float(ST);q=q*q*.96+.04*q;vec2 u=v+di*vec2(asp,1.)*sd*max(pr*q,px.y*(1.6+float(i)));if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;
    vec3 e=vp(u,lz(u))-p;float l=length(e);vec3 f=e/max(l,1e-4),b=normalize(e-V*thick);float a0=acos(clamp(dot(f,V),-1.,1.)),a1=acos(clamp(dot(b,V),-1.,1.));vec2 h=clamp((sd*vec2(a0,a1)+N+1.5707963)/3.14159265,0.,1.);if(k==0)h=h.yx;
    uint m=l<R*1.3?sect(h.x,h.y):0u,nw=m&~oc;
#ifdef GI
    if(nw!=0u)gi+=min(texture2D(t,u).rgb,vec3(6.))*float(bc(nw))*max(dot(n,f),0.)*w;
#endif
    oc|=m;}}
  open+=1.-float(bc(oc))/32.;}
 float fd=smoothstep(120.,300.,z);open=mix(open/float(SL),1.,fd);gl_FragColor=vec4(gi/(32.*float(SL))*(1.-fd),open);}`;
export const AO_BLUR=`${DEPTH}varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,v);float z=lz(v),w=1.,k0=26./(z+.3);vec4 s=c;for(int i=1;i<4;i++)for(int j=-1;j<2;j+=2){vec2 u=v+d*float(i*j);float k=exp(-abs(lz(u)-z)*k0/float(i))*(1.-float(i)*.2);s+=texture2D(t,u)*k;w+=k;}gl_FragColor=s/w;}`;
// ---------------------------------------------------------------- many pictures make one: every frame is shifted by a part of a pixel and added to the ones before
export const TAA=`${DEPTH}varying vec2 v;uniform sampler2D t,tH;uniform vec2 px;uniform mat3 uV;uniform vec3 uCam;uniform mat4 uCVP,uPVP;uniform vec2 uA;/*least share of the new frame, 1 = start again*/
vec3 yc(vec3 c){c/=1.+max(c.r,max(c.g,c.b));return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 cy(vec3 c){float a=c.x-c.z;c=max(vec3(a+c.y,c.x+c.z,a-c.y),0.);return c/max(1.-max(c.r,max(c.g,c.b)),2e-3);}
vec3 hist(vec2 u){vec2 s=u/px,c=floor(s-.5)+.5,f=s-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),wb=w1+w2,b=(c+w2/wb)*px,a=(c-1.)*px,d=(c+2.)*px;
 vec4 r=vec4(texture2D(tH,vec2(b.x,a.y)).rgb,1.)*wb.x*w0.y+vec4(texture2D(tH,vec2(a.x,b.y)).rgb,1.)*w0.x*wb.y+vec4(texture2D(tH,b).rgb,1.)*wb.x*wb.y+vec4(texture2D(tH,vec2(d.x,b.y)).rgb,1.)*w3.x*wb.y+vec4(texture2D(tH,vec2(b.x,d.y)).rgb,1.)*wb.x*w3.y;return max(r.rgb/r.a,0.);}
void main(){vec3 c0=texture2D(t,v).rgb;if(uA.y>.5){gl_FragColor=vec4(c0,1.);return;}
 vec2 b=vec2(0.);float zm=1e9;vec3 m=vec3(0.),q=vec3(0.),c=yc(c0),lo=c,hi=c;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 o=vec2(i,j)*px;vec3 s=i==0&&j==0?c:yc(texture2D(t,v+o).rgb);m+=s;q+=s*s;lo=min(lo,s);hi=max(hi,s);float z=lz(v+o);if(z<zm){zm=z;b=o;}}
 vec4 w=vec4(vp(v+b,min(zm,4000.))*uV+uCam,1.),a=uCVP*w,p=uPVP*w;vec2 vel=(a.xy/a.w-p.xy/p.w)*.5,u=v-vel;if(p.w<=0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=vec4(c0,1.);return;}
 m/=9.;vec3 sg=sqrt(max(q/9.-m*m,0.)),h=yc(hist(u)),e=1.25*sg+.004;lo=max(lo-.002,m-e);hi=min(hi+.002,m+e);
 // pull an old colour that can not be true any more back to the new surroundings
 vec3 mid=(lo+hi)*.5,ex=(hi-lo)*.5+1e-4,dv=h-mid,k=abs(dv/ex);float mx=max(k.x,max(k.y,k.z));if(mx>1.)h=mid+dv/mx;
 float sp=length(vel/px),al=mix(uA.x,max(uA.x,.22),smoothstep(.5,14.,sp)),d=abs(c.x-h.x)/max(max(c.x,h.x),.15);al=mix(al,al*.55,(1.-d)*(1.-d)*step(.001,1.-uA.x)*step(uA.x,.3));gl_FragColor=vec4(cy(mix(h,c,al)),1.);}`;
// ---------------------------------------------------------------- the eye: mean brightness of the picture, middle counted most, settles within a second or two
export const LUM='varying vec2 v;uniform sampler2D t;void main(){float s=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=texture2D(t,v+(vec2(i,j)-1.5)/64.).rgb;s+=log2(clamp(dot(c,vec3(.2126,.7152,.0722)),2e-4,6.));}gl_FragColor=vec4(s/16.,0.,0.,1.);}';
export const EYE='varying vec2 v;uniform sampler2D t,tO;uniform vec4 uE;/*exposure, wanted, speed, 0*/void main(){float s=0.,w=0.;for(int i=0;i<8;i++)for(int j=0;j<8;j++){vec2 u=(vec2(i,j)+.5)/8.,q=u-vec2(.5,.46);float k=exp(-dot(q,q)*3.5);s+=texture2D(t,u).r*k;w+=k;}float e=clamp(pow(uE.y/(exp2(s/w)*uE.x),.55),.60,2.3),o=texture2D(tO,vec2(.5)).r;if(!(o>0.))o=e;gl_FragColor=vec4(mix(o,e,uE.z),0.,0.,1.);}';

// ---------------------------------------------------------------- light shafts: what is sky near the sun, smeared away from the sun
export const RAY_MASK=`${DEPTH}varying vec2 v;uniform sampler2D t;uniform vec4 uS;uniform vec2 px;
void main(){vec2 q=(v-uS.xy)*vec2(uS.z,1.);float r=length(q),f=smoothstep(.36,.0,r)*.88+.12*smoothstep(.9,.0,r),s=0.;if(f>0.)for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==3?-1.:1.,i<2?-1.:1.)*px*.9;s+=step(.99999,texture2D(tDepth,v+o).x);}vec3 c=min(texture2D(t,v).rgb,vec3(1.2));gl_FragColor=vec4(s*.25*f*dot(c,vec3(.33)),0.,0.,1.);}`;
export const RAY_MARCH=`${IGN}varying vec2 v;uniform sampler2D t;uniform vec4 uS;uniform float uSpan;
void main(){vec2 d=(uS.xy-v)*uSpan/float(N),u=v+d*ign(gl_FragCoord.xy);float w=1.,a=0.,s=0.;for(int i=0;i<N;i++){a+=texture2D(t,clamp(u,.002,.998)).r*w;s+=w;w*=DEC;u+=d;}gl_FragColor=vec4(a/s,0.,0.,1.);}`;

// ---------------------------------------------------------------- mist: march through the air, ask the shadow maps where the sun gets in
export const FOG_MARCH=`${DEPTH}${IGN}varying vec2 v;uniform sampler2DShadow tS0,tS1;uniform mat4 uM0,uM1;
#ifdef MID
uniform sampler2DShadow tS2;uniform mat4 uM2;
#endif
uniform mat3 uV;uniform vec3 uCam,uSunC,uAmb,uLd;uniform vec4 uF,uG;uniform float uT;uniform sampler3D tN;
float sun(vec3 w){vec3 p=(uM0*vec4(w,1.)).xyz,a=abs(p-.5);if(max(a.x,a.y)<.485)return texture(tS0,vec3(p.xy,p.z-.0008));
#ifdef MID
 p=(uM2*vec4(w,1.)).xyz;a=abs(p-.5);if(max(a.x,a.y)<.485)return texture(tS2,vec3(p.xy,p.z-.0008));
#endif
 p=(uM1*vec4(w,1.)).xyz;a=abs(p-.5);if(max(a.x,a.y)<.49)return texture(tS1,vec3(p.xy,p.z-.0009));return 1.;}
void main(){float z=lz(v);vec3 d=vp(v,1.)*uV;float L=length(d);vec3 e=d/L;float far=min(z*L,uG.z),j=ign(gl_FragCoord.xy),tr=1.,p0=0.,mu=dot(e,uLd),ph=.09+.55*pow(.5+.5*mu,5.)+uG.y*pow(max(mu,0.),20.);vec3 a=vec3(0.);
 for(int i=0;i<N;i++){float p1=far*pow((float(i)+1.)/float(N),1.7);vec3 w=uCam+e*mix(p0,p1,j);float y=max(w.y-uG.x,0.);
  float n=texture(tN,w*.013+vec3(uT*.0050,-uT*.0011,uT*.0024)).r*.62+texture(tN,w*.047+vec3(uT*.0130,0.,uT*.0070)).r*.38;
  float q=uF.x*exp(-y*uF.z)*(.45+1.1*n)+uF.y*exp(-y*uF.w)*mix(1.,smoothstep(.30,.70,n)*2.,uG.w),T=exp(-q*(p1-p0));
  a+=tr*(1.-T)*(uAmb+uSunC*(q>1e-6?ph*sun(w):0.));tr*=T;p0=p1;if(tr<.02)break;}
 gl_FragColor=vec4(a,tr);}`;
export const FOG_BLUR=`${DEPTH}varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){float z=lz(v),w=0.;vec4 s=vec4(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 u=v+vec2(i,j)*d;float k=exp(-abs(lz(u)-z)/(z*.06+.2))*(i==0?1.:.75)*(j==0?1.:.75);s+=texture2D(t,u)*k;w+=k;}gl_FragColor=s/w;}`;
/** used inside the final picture: joins the small mist picture to the full one without halos at edges */
export const FOG_UP=`uniform sampler2D tF;uniform vec2 fa;vec4 fogUp(vec2 v,float z){vec2 f=v/fa-.5,b=floor(f),e=f-b;vec4 s=vec4(0.);float w=0.;for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 u=(b+vec2(i,j)+.5)*fa;float k=((i==0?1.-e.x:e.x)*(j==0?1.-e.y:e.y)+.02)*exp(-min(abs(lz(u)-z)/(z*.05+.2),30.))+1e-5;s+=texture2D(tF,u)*k;w+=k;}return s/w;}
`;
/** the same air worked out in one step (quality 'high'): no shadows in it, only height, distance and the side of the sun */
export const FOG_FAST=`uniform vec3 uSunC,uAmb,uLd;uniform vec4 uF,uG;
float air(float D,float k,float y0,float y1,float L){float a=clamp(y0*k,-.4,60.),b=clamp(y1*k,-.4,60.),q=b-a;return D*L*(abs(q)<.002?exp(-a):(exp(-a)-exp(-b))/q);}
vec4 fogFast(vec2 v,float z){vec3 w=vp(v,min(z,uG.z))*uV;float L=length(w),y0=uCam.y-uG.x;if(L>uG.z){w*=uG.z/L;L=uG.z;}float mu=dot(w/L,uLd),n=.5;if(uF.y>0.)n=texture(tN,(uCam+w*.6)*.013+vec3(uT*.005,0.,uT*.0024)).r;
 float t=air(uF.x,uF.z,y0,y0+w.y,L)+air(uF.y,uF.w,y0,y0+w.y,L)*mix(1.,.35+1.3*n,uG.w),T=exp(-t);return vec4((uAmb+uSunC*(.09+.55*pow(.5+.5*mu,5.)+uG.y*pow(max(mu,0.),20.))*.55)*(1.-T),T);}
`;
/** hot air: the picture is shifted a little where the ray crosses it. uHot = kettles (x, y, height on screen, distance), road = long hot asphalt */
export const HEAT=`uniform vec4 uHot[3];uniform vec2 uHeat;uniform float uAsp;uniform sampler2D tMask;uniform vec4 uMask;
float road(vec2 p){vec2 q=(p-uMask.xy)/uMask.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return smoothstep(-.4,1.2,(texture2D(tMask,q).r-.50196)*7.969);}
vec2 heat(vec2 v){float z=lz(v);vec2 o=vec2(0.);
 if(uHeat.x>0.)for(int i=0;i<3;i++){vec4 h=uHot[i];if(h.w<=0.||z<h.w-.1)continue;vec2 q=(v-h.xy)/h.z;q.x*=uAsp;if(q.y<-.1||q.y>1.||abs(q.x)>.6)continue;float a=smoothstep(1.,.2,abs(q.x)/(.16+.30*q.y))*smoothstep(-.1,.08,q.y)*smoothstep(1.,.35,q.y);
  vec3 p=vec3(q*vec2(3.1,1.5)-vec2(0.,uT*.8),uT*.16+float(i)*.37);vec2 s=v+(vec2(texture(tN,p).r,texture(tN,p+.43).r)-.5)*vec2(1.,.7)*a*h.z*.017*uHeat.x;if(lz(s)>h.w-.1)o+=s-v;}
 if(uHeat.y>0.&&z>26.){vec3 w=vp(v,z)*uV;float g=1.-smoothstep(.012,.085,abs(w.y)/length(w));if(g>0.){float m=max(road(uCam.xz+w.xz*.985),max(road(uCam.xz+w.xz*.8),road(uCam.xz+w.xz*.62)));if(m>0.){float k=g*m*smoothstep(26.,80.,z)*uHeat.y;
  vec3 p=vec3(v.x*uAsp*9.,v.y*46.-uT*.55,uT*.21);vec2 s=v+(vec2(texture(tN,p).r,texture(tN,p*1.7+.31).r)-.5)*vec2(.0022,.0044)*k;if(lz(s)>24.)o+=s-v;}}}
 return o;}
`;
// ---------------------------------------------------------------- bokeh blur
export const DOF_FOCUS=`${DEPTH}varying vec2 v;uniform sampler2D tO;uniform vec2 uFo;void main(){float s=0.,w=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float d=1./lz(vec2(.5)+vec2(i,j)*vec2(.012,.018)),k=i==0&&j==0?2.:1.;d*=d;s+=d*d*k;w+=k;}float f=uFo.x>0.?1./uFo.x:sqrt(sqrt(s/w));gl_FragColor=vec4(mix(texture2D(tO,vec2(.5)).r,f,uFo.y),0.,0.,1.);}`;
export const COC='uniform sampler2D tO;uniform float uK,uMx;float coc(float z){return clamp(uK*(texture2D(tO,vec2(.5)).r-1./z),-uMx,uMx);}\n';
export const DOF_PRE=`${DEPTH}${COC}varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);float a=1e9,m;for(int i=0;i<4;i++){vec2 u=v+(vec2(i&1,i>>1)-.5)*px;c+=min(texture2D(t,u).rgb,vec3(9.));m=coc(lz(u));if(abs(m)<abs(a))a=m;}gl_FragColor=vec4(c*.25,a*.5);}`;
export const DOF_GATHER=`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float uR;void main(){vec4 c=texture2D(t,v);float cs=abs(c.a),tot=1.,near=0.;vec3 a=c.rgb;
 for(int i=0;i<N;i++){float r=uR*sqrt((float(i)+.5)/float(N)),n=float(i)*2.3999632;vec4 s=texture2D(t,v+vec2(cos(n),sin(n))*r*px);float k=abs(s.a);if(s.a>c.a)k=min(k,cs*2.);float m=smoothstep(r-.8,r+.8,k);a+=mix(a/tot,s.rgb,m);tot+=1.;near+=m*step(s.a,-.6);}
 gl_FragColor=vec4(a/tot,clamp(near/float(N)*3.2,0.,1.));}`;
export const DOF_MIX=`${DEPTH}${COC}varying vec2 v;uniform sampler2D t,tB;uniform vec2 px;void main(){vec4 a=texture2D(t,v),b=(texture2D(tB,v+vec2(.5,.5)*px)+texture2D(tB,v+vec2(-.5,.5)*px)+texture2D(tB,v+vec2(.5,-.5)*px)+texture2D(tB,v-vec2(.5,.5)*px))*.25;gl_FragColor=vec4(mix(a.rgb,b.rgb,max(smoothstep(.7,2.6,abs(coc(lz(v)))),b.a)),1.);}`;
// ---------------------------------------------------------------- motion blur after McGuire: velocity, largest velocity nearby, reconstruction
export const VEL_CAM=`${DEPTH}varying vec2 v;uniform mat3 uV;uniform vec3 uCam;uniform mat4 uPVP;uniform vec2 uSh;void main(){vec4 q=uPVP*vec4(vp(v,min(lz(v),3000.))*uV+uCam,1.);vec2 s=(v-(q.xy/q.w*.5+.5))*uSh.x;gl_FragColor=vec4(q.w>0.?s:vec2(0.),0.,1.);}`;
export const VEL_OBJ=[`#include <common>
#include <skinning_pars_vertex>
uniform mat4 uCVP,uPVP,uPM;varying vec4 a,b;void main(){
#include <skinbase_vertex>
#include <begin_vertex>
#include <skinning_vertex>
a=uCVP*modelMatrix*vec4(transformed,1.);b=uPVP*uPM*vec4(transformed,1.);gl_Position=a;}`,`${DEPTH}varying vec4 a,b;uniform vec2 uSh;void main(){vec2 p=a.xy/a.w;if(a.w>lz(p*.5+.5)*1.012+.05||b.w<=0.)discard;gl_FragColor=vec4((p-b.xy/b.w)*.5*uSh.y,0.,1.);}`];
export const VEL_MAX='varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec2 m=vec2(0.);float b=0.;for(int i=-3;i<4;i++)for(int j=-3;j<4;j++){vec2 q=texture2D(t,v+vec2(i,j)*d).xy;float l=dot(q,q);if(l>b){b=l;m=q;}}gl_FragColor=vec4(m,0.,1.);}';
export const BLUR=`${DEPTH}${IGN}varying vec2 v;uniform sampler2D t,tV,tM;uniform vec2 uRes,uTile;
vec2 lim(vec2 q){float l=length(q);return q*min(1.,uRes.y*.022/max(l,1e-4));}
void main(){vec4 c=texture2D(t,v);float j=ign(gl_FragCoord.xy)-.5;vec2 n=lim(texture2D(tM,v+(vec2(j,ign(gl_FragCoord.yx+7.))-vec2(0.,.5))*uTile*.7).xy*uRes);float L=length(n);if(L<.7){gl_FragColor=c;return;}
 float z=lz(v),lx=max(length(lim(texture2D(tV,v).xy*uRes)),.5),w=1./lx,e=z*.03+.06;vec3 s=c.rgb*w;
 for(int i=0;i<N;i++){float k=((float(i)+.5+j)/float(N)*2.-1.);vec2 u=v+n*k*.5/uRes;float r=L*abs(k)*.5,y=lz(u),ly=max(length(lim(texture2D(tV,u).xy*uRes)),.5);float f=clamp(1.-(y-z)/e,0.,1.),b=clamp(1.-(z-y)/e,0.,1.);
  float a=f*clamp(1.-r/ly,0.,1.)+b*clamp(1.-r/lx,0.,1.)+(1.-smoothstep(.95*ly,1.05*ly,r))*(1.-smoothstep(.95*lx,1.05*lx,r))*2.;s+=texture2D(t,u).rgb*a;w+=a;}
 gl_FragColor=vec4(s/w,1.);}`;

/** Things that move by themselves (W.movers), drawn once more as velocities. Stand-ins share geometry and skeleton with the real meshes. */
export function movers(W,U){
  const S=new THREE.Scene(),map=new Map(),mat=new THREE.ShaderMaterial({name:'velocity',uniforms:{...U,uPM:{value:new THREE.Matrix4()}},vertexShader:VEL_OBJ[0],fragmentShader:VEL_OBJ[1],depthTest:false,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});S.matrixWorldAutoUpdate=false;let tick=0;
  const I=new THREE.Matrix4(),v=new THREE.Vector3(),fw=new THREE.Vector3();
  const stand=m=>{const p=m.isSkinnedMesh?new THREE.SkinnedMesh(m.geometry,mat):new THREE.Mesh(m.geometry,mat);if(m.isSkinnedMesh){p.bindMode=THREE.DetachedBindMode;p.bind(m.skeleton,m.bindMatrix)}p.frustumCulled=false;p.matrixAutoUpdate=p.matrixWorldAutoUpdate=false;const e={m,p,prev:m.matrixWorld.clone(),seen:-9,v:0};p.onBeforeRender=()=>{mat.uniforms.uPM.value=e.prev;mat.uniformsNeedUpdate=true};S.add(p);map.set(m,e);return e};
  const one=m=>{if(!m.visible)return;if(m.isMesh&&!m.isInstancedMesh&&!m.material.transparent){const e=map.get(m)||stand(m);if(e.seen!==tick-1)e.prev.copy(m.matrixWorld);e.seen=tick;const a=e.prev.elements,b=m.matrixWorld.elements;let d=0;for(let i=0;i<16;i++)d+=Math.abs(a[i]-b[i]);e.v=d;e.p.visible=true;e.p.geometry=m.geometry;e.p.matrixWorld.copy(m.matrixWorld);n++;if(d>.004)mv++}for(const c of m.children)one(c)};
  let n=0,mv=0;
  return{scene:S,/** Look at everything near the camera; true when something moved since the last picture. cam: did the camera move? */
    look(cam){tick++;n=mv=0;for(const e of map.values())e.p.visible=false;W.camera.getWorldDirection(fw);const c=W.camera.position,go=(o,r)=>{if(!o||!o.parent||!o.visible)return;v.setFromMatrixPosition(o.matrixWorld).sub(c);const l=v.length();if(l<r&&(l<9||v.dot(fw)>-3))one(o)};
      for(const o of W.movers||[])go(o,95);go(W.player.avatar?.object,40);if(W._cast)for(const a of W._cast.list)if(a.person&&n<70&&(a.d<14||a.always))go(a.person.object,45);
      if(!mv&&!cam)return false;if(!cam)for(const e of map.values())if(e.v<=.004)e.p.visible=false;return n>0&&(mv>0||cam)},
    keep(){for(const[m,e]of map){if(e.seen===tick)e.prev.copy(m.matrixWorld);else if(e.seen<tick-240||!m.parent){S.remove(e.p);map.delete(m)}}},get count(){return n},
    dispose(){map.clear();S.clear();mat.dispose()}}}
