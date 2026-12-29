// New Teaching Block: two storeys of classroom ranges round six courts, every range under its own low sky-blue sheet roof.
// Plan metres: x east, z south. The outline is the surveyed footprint, roof pieces follow the aerial photo.
import {Kit,site} from '../core/kit.js';
import {rng,area} from '../core/util.js';
import {Mir,Strip,gableRoof,defineProps} from './ac_util.js';
const G=.45,F1=4.05,E=7.6,WL='plaster#f3ecda',PI='plaster#e3d3b2',FR={frame:'paint#4a5a66',fw:.05},GL=['#37454e','#445661','#5b7079','#2f3b43'];

export default async function build(W){defineProps(W);(W.noTrees||(W.noTrees=[])).push([317,-152,14],[256,-151,9],[376,-150,9]);const s=site('r7232772');W.claim('r7232772');const k=new Kit(W,'ntb',{at:[0,0],y:s.base}),m=new Mir(k),r=rng(23);
  // outline cleaned to right angles
  const out=[[228,-218.4],[246,-218.4],[246,-221],[267,-221],[267,-318.3],[279.6,-318.3],[279.6,-275.4],[319.3,-275.4],[319.3,-270.7],[352.1,-270.7],[352.1,-274.7],[390.3,-274.7],[390.3,-270.7],[402.6,-270.7],[402.6,-227.6],[399.2,-227.6],[399.2,-207.3],[402.2,-207.3],[402.2,-168.4],[388.1,-168.4],[388.1,-164.3],[383.6,-164.3],[383.6,-154],[370,-154],[370,-164.3],[342.6,-164.3],[342.6,-160.8],[324,-160.8],[324,-158],[310,-158],[310,-160.8],[291.2,-160.8],[291.2,-163],[263.5,-163],[263.5,-155.8],[249.3,-155.8],[249.3,-163],[234,-163],[234,-166.6],[228,-166.6]];
  const courts=[[285.4,-258,302,-220.5],[318.5,-258,346.4,-220.2],[360.6,-257.6,385.4,-220],[245.7,-206,280,-176.7],[298,-205,333.6,-176.2],[350.2,-204.4,385,-175.7]];
  const g=q=>'glass'+GL[q%4];
  // ---- outer walls: slim piers, a wide window per bay, thin sunshades, blue sheet above
  for(const[a,b,L]of k.edges(out)){const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,porch=Math.abs(a[1]+158)<.1&&Math.abs(b[1]+158)<.1,n=Math.max(1,Math.round((L-.6)/3.9)),p=(L-.6)/n,op=[];
    const gableEnd=!porch&&L>10&&L<16;
    if(porch)op.push({x:L/2-3,y:G+3.5,w:6,h:3,void:true},{x:1.3,y:F1+.8+3.5,w:L-2.6,h:1.7,win:{...FR,glass:'glass#40525c',mull:6,trans:[.7]}});
    else for(let i=0;i<n;i++)for(const f of[G,F1]){if(L<3)continue;if(gableEnd&&i>0&&i<n-1&&f===G){op.push({x:.3+i*p+p/2-.7,y:f+1.9+3.5,w:1.4,h:.6,win:{...FR,glass:g(i),mull:2}});continue}op.push({x:.3+i*p+.62,y:f+.95+3.5,w:p-1.24,h:1.65,win:{...FR,glass:g((i*5+(f>1?3:0)+(L|0))),mull:p>3.4?3:2,trans:[.7],hood:{d:.45,t:.07,m:'plaster#e9dfc6',side:.1}}})}
    if(porch){k.wall(WL,a,b,G-.1,E,op.map(q=>({...q,y:q.y-3.4-G})),{t:.3,inner:WL})}else k.wall(WL,a,b,-3.5,E,op);
    k.onWall(a,b,0,()=>{k.boxAB('stone#b4705a',-.05,-3.5,0,L+.05,G,.09,{skip:'kb'});if(!porch)for(let i=0;i<=n;i++){const x=.3+i*p;k.boxAB(PI,x-.24,G,0,x+.24,E,.17,{skip:'kbt'})}k.boxAB(PI,0,F1-.32,0,L,F1-.02,.1,{skip:'k'});k.lod('mid',()=>{if(r()<.6&&L>12&&!porch)k.bar('paint#dfe3e4',[L-1.1,0,.24],[L-1.1,E,.24],.055,6);for(let i=0;i<n;i++)if(r()<.16&&L>12&&!porch)k.prop('ac_ac',.3+i*p+p/2,F1+.2,.3,0)})})}
  // ---- courts: two floors of open corridor behind posts
  courts.forEach(([x0,z0,x1,z1],ci)=>{const dp=2.1,poly=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];let hg=0;for(let x=x0+1;x<x1;x+=2)for(let z=z0+1;z<z1;z+=2)hg=Math.max(hg,W.terrain.height(x,z)-s.base);hg=Math.min(.42,hg+.04);
    const sd=[[new Strip(m,'u',z0,1),x0,x1],[new Strip(m,'u',z1,-1),x0,x1],[new Strip(m,'v',x0,1),z0,z1],[new Strip(m,'v',x1,-1),z0,z1]];
    sd.forEach(([S,a,b],si)=>{const L=b-a,n=Math.round(L/3.7),p=L/n;for(const[y0,y1]of[[G,F1-.25],[F1,E-.15]]){const op=[];for(let i=0;i<n;i++){const gate=ci===4&&si===1&&y0===G&&S.p(a+(i+.5)*p,0)[0]>310&&S.p(a+(i+.5)*p,0)[0]<324;if(gate)continue;op.push(i%3===1?{x:i*p+dp+p/2-.6-dp,y:0,w:1.2,h:2.15,door:{m:'paint#5d7f94'}}:{x:i*p+.55,y:1,w:p-1.1,h:1.25,win:{...FR,glass:g(i+si),mull:3}})}
        if(ci===4&&si===1&&y0===G)op.push({x:313.6-a,y:0,w:6.4,h:2.9,void:true});S.wall('plaster#efe7d3',a,b,-dp,y0,y1,op,ci===4&&si===1&&y0===G?{t:.25,inner:WL}:{})}
      S.box('plaster#efe7d3',a-dp,-dp,F1-.28,b+dp,0,F1,{skip:'klr',top:'terrazzo#c4b7a0'});S.box('terrazzo#c4b7a0',a-dp,-dp,-.2,b+dp,0,G,{skip:'klrb'});k.floorPoly([S.p(a-dp,-dp-.1),S.p(b+dp,-dp-.1),S.p(b+dp,0),S.p(a-dp,0)],G);
      for(let i=0;i<=n;i++){const x=a+i*p;S.box(PI,x-.2,-.42,G,x+.2,-.02,E,{skip:'bt',solid:true})}S.box(PI,a,-.42,E-.45,b,-.02,E-.02,{skip:'lr'});
      k.lod('mid',()=>{S.rail(a,b,-.2,F1,{h:1,m:'paint#4f86a8',style:'rails',n:4,post:p,solid:false});for(let i=0;i<n;i++)if(i%4!==2&&!(ci===4&&si===1&&a+i*p>309&&a+i*p<322))S.rail(a+i*p+.2,a+(i+1)*p-.2,-.2,G,{h:.85,m:'paint#4f86a8',style:'rails',n:3,post:p})})
      for(let i=2;i<n;i+=4){const q=S.p(a+(i+.5)*p,.3);S.box('stone#b4705a',a+i*p+.4,0,-.1,a+(i+1)*p-.4,.36,.22,{skip:'kb'});k.push(q[0],0,q[1],Math.atan2(...S.to));k.ramp(0,0,p-.8,.75,hg,G);k.pop()}});
    m.flat('grass#dfe6ba',poly,hg,{walk:true});const cx=(x0+x1)/2,cz=(z0+z1)/2;m.flat('paver#c98a6c',[[cx-1.3,z0],[cx+1.3,z0],[cx+1.3,z1],[cx-1.3,z1]],hg+.03);m.flat('paver#c98a6c',[[x0,cz-1.3],[x1,cz-1.3],[x1,cz+1.3],[x0,cz+1.3]],hg+.036);
    m.flat('paver#c98a6c',Array.from({length:14},(_,i)=>[cx+Math.cos(i*.449)*3.4,cz+Math.sin(i*.449)*3.4]),hg+.045);
    for(let i=0;i<7;i++){const x=x0+3+r()*(x1-x0-6),z=z0+3+r()*(z1-z0-6);if(Math.abs(x-cx)>2.6&&Math.abs(z-cz)>2.6)m.prop('ac_tree',x,hg,z,[r()-.5,r()-.5],{s:.9+r()*.6})}
    for(let i=0;i<8;i++)m.prop(i%3?'ac_shrub':'ac_flowershrub',x0+1.4+r()*(x1-x0-3),hg,i%2?z0+1:z1-1,[1,0],{s:.5+r()*.35});m.prop('stonebench',cx-2.6,hg+.02,cz-2,[1,1]);m.prop('stonebench',cx+2.6,hg+.02,cz+2,[-1,-1])});
  // ---- roofs, one per range, stepping over each other as in the aerial photo
  const B=['sheet#9be0f4','sheet#90d9f1','sheet#a6e6f7','sheet#88d3ee'],o=(c,x={})=>({ref:B[c],under:'sheet#b9dcea',gable:WL,edge:'paint#3f9ac6',...x});
  const R=(x0,z0,x1,z1,ax,up,c)=>gableRoof(k,x0,z0,x1,z1,ax,E+up,Math.min(1.5,(ax==='x'?z1-z0:x1-x0)*.085),o(c,{skirt:up>.1?up+.3:0,over:.75,end:.55}));
  R(267,-318.3,279.6,-276.6,'z',0,0);R(267,-277,285.4,-221,'z',.75,1);R(285.4,-275.4,319.3,-258,'x',0,2);R(319.3,-270.7,352.1,-258,'x',.6,0);R(352.1,-274.7,390.3,-257.6,'x',0,1);R(385.4,-271,402.6,-227.6,'z',.8,3);
  R(302,-262,318.5,-216,'z',.9,1);R(346.4,-262,360.6,-216,'z',.9,3);
  R(246,-221,285.4,-206,'x',0,2);R(285.4,-220.6,318.4,-205,'x',.45,0);R(318.4,-220.4,352,-204.6,'x',0,1);R(352,-220.2,385,-204.4,'x',.45,2);R(385,-228,399.2,-206.9,'z',0,0);
  R(228,-218.4,245.7,-166.6,'z',.5,2);R(280,-206,298,-174,'z',.85,3);R(333.6,-206,350.2,-174,'z',.85,0);R(385,-207.3,402.2,-168.4,'z',.6,1);
  R(234,-176.8,291.2,-163,'x',0,1);R(291.2,-176.4,342.6,-160.8,'x',.4,2);R(342.6,-176,388.1,-164.3,'x',0,0);
  R(249.3,-178,263.5,-155.8,'z',.95,0);R(310,-186,324,-158,'z',1.15,3);R(370,-177.5,383.6,-154,'z',.95,1);
  k.lod('mid',()=>{for(const[x,z]of[[272,-300],[276,-245],[310,-240],[353,-240],[394,-250],[236,-190],[289,-190],[341.8,-190],[393.6,-186]])for(let i=-1;i<2;i++)m.prop('ac_turbo',x,E+1.95+(x===272?-.75:0),z+i*7)});
  // ---- entrance: open porch hall through to the middle court, name board, steps
  {const x0=310,x1=324,z0=-178.3,z1=-158;m.flat('granite#b9ab95',[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],G+.004,{walk:true});m.flat(WL,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],F1-.05,{down:true});for(const[a,t]of[[x0+.05,1],[x1-.05,-1]])m.wall(WL,[a,z0],[a,z1-.3],[t,0],G,F1-.05,[{x:4,y:0,w:1.2,h:2.15,door:{m:'paint#5d7f94'}},{x:12,y:0,w:1.2,h:2.15,door:{m:'paint#5d7f94'}}]);
    for(let i=0;i<3;i++)m.box('stone#b4705a',312.6-(2-i)*.35,-158.1,-.15,321.4+(2-i)*.35,-157.6+(2-i)*.36+.36,G*(i+1)/3-(i===2?.005:0),{skip:'b'});k.ramp(317,-157.2,8.8,1.5,0,G);
    m.box('terrazzo#c4b7a0',310.6,-185.6,-.1,323.4,-176.2,G-.006,{skip:'b'});k.floorPoly([[310.6,-185.6],[323.4,-185.6],[323.4,-176],[310.6,-176]],G);for(const x of[311,323])for(const z of[-185.2,-180.6]){m.box(PI,x-.25,z-.25,0,x+.25,z+.25,E+1.1,{skip:'tb',solid:true})}for(const x of[311,323])m.box(PI,x-.2,-185.4,E+.55,x+.2,-176.4,E+1.1);m.box(PI,311,-185.4,E+.55,323,-185,E+1.1);
    m.box(WL,311,-158,F1-.35,323,-153.6,F1+.05,{top:'concrete#c9bfae'});for(const x of[311.6,322.4])m.box('stone#b4705a',x-.4,-154.4,-.2,x+.4,-153.7,F1-.35,{skip:'tb',solid:true});m.flat('paver#c98a6c',[[311,-157],[323,-157],[323,-150],[311,-150]],.04);
    m.on([311,-153.58],[323,-153.58],[0,1],F1+.05,(q,l)=>{q.boxAB('paint#e9e7df',l/2-4.5,0,-.1,l/2+4.5,.95,-.03);q.sign('NEW  TEACHING  BLOCK',l/2,.48,-.02,8.6,.8,{bg:'#23468c',fg:'#fff',size:.74,far:320})});
    k.lod('inside',()=>{m.prop('ac_notice',x0+.07,G,-170,[1,0]);m.prop('ac_notice',x0+.07,G,-172.4,[1,0]);m.prop('ac_notice',x1-.07,G,-164,[-1,0]);m.prop('bench',x1-.6,G,-172,[-1,0]);m.prop('watercooler',x0+.45,G,-162,[1,0]);m.prop('dustbin',x0+.4,G,-160,[1,0]);for(let z=-175;z<-159;z+=5)m.box('lamp#fff6e2',316.3,z,F1-.1,317.7,z+.12,F1-.055)});
    for(let i=0;i<9;i++)m.prop(i%2?'ac_shrub':'ac_flowershrub',295+i*1.5,0,-159.6,[1,0],{s:.65});for(let i=0;i<9;i++)m.prop(i%2?'ac_shrub':'ac_flowershrub',327+i*1.6,0,-159.6,[1,0],{s:.65})}
  k.done();
  W.addPlace({id:'ntb',name:'New Teaching Block',cat:'academic',pos:[310.5,-140.5],face:Math.PI-.19,r:45,text:'Everybody calls it NTB. Two floors of classrooms run round six courts, and from the air its sky-blue sheet roofs look like a big woven mat. IIIT Bhopal has used part of it too.',facts:[['Short name','NTB'],['Built','2014-15'],['Courts','6'],['Floors','2']],src:['https://www.manit.ac.in/history']})}
