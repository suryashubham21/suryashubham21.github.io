/* Lightweight HTML/SVG chart kit \u2014 direct-labelled marks that animate in on scroll. */
(function(){
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C1='var(--c1)', C2='var(--c2)', CN='var(--cn)';
function num(v,sp){ const d=sp.fmt||0; const s=Number(v).toLocaleString('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d}); return (sp.pre||'')+s+(sp.unit||''); }
function head(sp){ return `<div class="ch-t">${esc(sp.title||'')}</div>`; }
function foot(sp){ return (sp.note?`<p class="ch-n">${esc(sp.note)}</p>`:'')+(sp.src?`<p class="ch-s">Source: ${esc(sp.src)}</p>`:''); }
function legend(list){ return list?`<div class="ch-lg">${list.map(([l,c])=>`<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}</div>`:''; }

const t2=(x,y,a,b,cls,anc,st)=>`<text x="${x}" y="${y}" class="${cls}"${anc?` text-anchor="${anc}"`:''}${st?` style="${st}"`:''}><tspan x="${x}">${a}</tspan><tspan x="${x}" dy="1.3em"${/sv-b/.test(cls)?' class="sv-n"':''}>${b}</tspan></text>`;
const R = {
 hbar(sp){
  const max = sp.max || Math.max(...sp.items.map(i=>i.v))*1.08;
  const rows = sp.items.map((it,i)=>{
    const c = it.c || (sp.over && it.v>sp.over ? C2 : C1);
    const w = Math.min(it.v/max,1);
    const rr=sp.ref?sp.ref.v/max:0; const ref = sp.ref?`<i class="hb-ref" style="left:calc(${rr*100}% - ${54*rr}px)"></i>`:'';
    return `<div class="hb-row"><span class="hb-l">${esc(it.l)}</span><span class="hb-tr">${ref}<b class="mk hb-b" style="--w:${w};--d:${i*70}ms;background:${c}" data-tip="${esc(it.l)}: ${esc(num(it.v,sp))}"></b><em class="hb-v" style="--w:${w}">${esc(num(it.v,sp))}</em></span></div>`;
  }).join('');
  const r0=sp.ref?sp.ref.v/max:0; const reflab = sp.ref?`<div class="hb-row hb-reflab"><span></span><span class="hb-tr"><em style="left:calc(${r0*100}% - ${54*r0}px)">${esc(sp.ref.l)}</em></span></div>`:'';
  return head(sp)+legend(sp.legend)+`<div class="hb">${reflab}${rows}</div>`+foot(sp);
 },
 vbar(sp){
  const max = sp.max || Math.max(...sp.items.map(i=>i.v))*1.1;
  const rf = sp.ref?`<i class="vb-ref" style="bottom:${sp.ref.v/max*100}%"><em>${esc(sp.ref.l)}</em></i>`:'';
  const cols = sp.items.map((it,i)=>`<div class="vb-c"><div class="vb-tr">${rf}<em class="vb-v" style="--h:${it.v/max}">${esc(num(it.v,sp))}</em><b class="mk vb-b" style="--h:${it.v/max};--d:${i*70}ms;background:${it.c||C1}" data-tip="${esc(it.l)}: ${esc(num(it.v,sp))}"></b></div><span class="vb-l">${esc(it.l)}</span></div>`).join('');
  return head(sp)+legend(sp.legend)+`<div class="vb" style="--n:${sp.items.length}">${cols}</div>`+foot(sp);
 },
 stack(sp){
  const max = sp.max || sp.items.reduce((a,b)=>a+b.v,0);
  const segs = sp.items.map((it,i)=>`<b class="mk st-s" style="--w:${it.v/max};--d:${i*120}ms;background:${it.c}" data-tip="${esc(it.l)}: ${esc(num(it.v,sp))}"></b>`).join('');
  const ref = sp.ref?`<i class="st-ref" style="left:${sp.ref.v/max*100}%"><em>${esc(sp.ref.l)}</em></i>`:'';
  const lg = `<div class="st-lg">${sp.items.map(it=>`<span><i style="background:${it.c}"></i>${esc(it.l)} <b>${esc(num(it.v,sp))}</b></span>`).join('')}${sp.total?`<span class="st-tot">Total <b>${esc(sp.total)}</b></span>`:''}</div>`;
  return head(sp)+`<div class="st${sp.ref?' has-ref':''}"><div class="st-bar">${segs}</div>${ref}</div>`+lg+foot(sp);
 },
 stackrows(sp){
  const max = sp.max;
  const rows = sp.rows.map((r,ri)=>`<div class="sr-row"><span class="hb-l">${esc(r.l)}</span><span class="sr-bar">${r.v.map((v,i)=>!v?'':`<b class="mk st-s" style="--w:${v/max};--d:${(ri*2+i)*110}ms;background:${sp.series[i][1]}" data-tip="${esc(sp.series[i][0])}: ${sp.pct?v+' %':sp.pre?esc(num(v,sp)):v}"><span>${sp.pct?v+' %':sp.pre?esc(num(v,sp)):v}</span></b>`).join('')}${r.t?`<em class="sr-t">${esc(r.t)}</em>`:''}</span></div>`).join('');
  const lg=sp.vals?`<div class="ch-lg">${sp.series.map(([n,c],i)=>`<span><i style="background:${c}"></i>${esc(n)} <b>${esc(num(sp.rows.reduce((a,r)=>a+(r.v[i]||0),0),sp))}</b></span>`).join('')}</div>`:legend(sp.series);
  return head(sp)+lg+`<div class="sr${sp.vals?' nolab':''}">${rows}</div>`+foot(sp);
 },
 groups(sp){
  const max = sp.max;
  const bars = sp.groups.map((g,gi)=>`<div class="gr-bars">${g.v.map((v,i)=>`<div class="gr-c"><em class="vb-v" style="--h:${v/max}">${v}</em><b class="mk vb-b" style="--h:${v/max};--d:${(gi*3+i)*90}ms;background:${sp.series[i][1]}" data-tip="${esc(g.l)} \u00b7 ${esc(sp.series[i][0])}: ${v}"></b></div>`).join('')}</div>`).join('');
  const labs = sp.groups.map(g=>`<span class="vb-l">${esc(g.l)}</span>`).join('');
  const ref = sp.ref?`<i class="gr-ref" style="bottom:${sp.ref.v/max*100}%"><em>${esc(sp.ref.l)}</em></i>`:'';
  return head(sp)+legend(sp.series)+`<div class="gr"><div class="gr-area">${ref}${bars}</div><div class="gr-labs">${labs}</div></div>`+foot(sp);
 },
 donut(sp){
  const tot = sp.items.reduce((a,b)=>a+b.v,0), r=70, C=2*Math.PI*r; let off=0;
  const arcs = sp.items.map((it,i)=>{ const len=it.v/tot*C; const gap=Math.min(3,len*.3); const s=`<circle class="mk dn-a" r="${r}" cx="90" cy="90" fill="none" stroke="${it.c}" stroke-width="24" style="--len:${len-gap};--c:${C};--off:${-off};--d:${i*160}ms" data-tip="${esc(it.l)}: ${esc(it.n||it.v)}"/>`; off+=len; return s; }).join('');
  const lg = `<ul class="dn-lg">${sp.items.map(it=>`<li><i style="background:${it.c}"></i><span>${esc(it.l)}</span><b>${esc(it.n||it.v)}</b></li>`).join('')}</ul>`;
  return head(sp)+`<div class="dn"><div class="dn-g"><svg viewBox="0 0 180 180" role="img" aria-label="${esc(sp.title)}"><circle r="${r}" cx="90" cy="90" fill="none" stroke="var(--track)" stroke-width="24"/><g transform="rotate(-90 90 90)">${arcs}</g></svg><div class="dn-c"><b>${esc(sp.center[0])}</b><span>${esc(sp.center[1])}</span></div></div>${lg}</div>`+foot(sp);
 },
 range(sp){
  const sc = v => (v-sp.min)/(sp.max-sp.min)*100;
  const ticks = []; for(let t=sp.min;t<=sp.max;t++) ticks.push(`<i style="left:${sc(t)}%"><em>\u20b9${t}</em></i>`);
  const rows = sp.items.map((it,i)=>`<div class="rg-row"><span class="hb-l">${esc(it.l)}</span><span class="rg-tr"><b class="mk rg-bar" style="left:${sc(it.lo)}%;--w:${sc(it.hi)-sc(it.lo)}%;--d:${i*200}ms;background:${it.c}" data-tip="${esc(it.l)}: \u20b9${it.lo}\u2013\u20b9${it.hi}, median \u20b9${it.mid}"></b><b class="rg-dot" style="left:${sc(it.mid)}%;--d:${i*200+500}ms;border-color:${it.c}"></b><em class="rg-v" style="left:${sc(it.mid)}%">\u20b9${it.mid.toFixed(2)} <small>(${it.lo.toFixed(2)}\u2013${it.hi.toFixed(2)})</small></em></span></div>`).join('');
  return head(sp)+`<div class="rg"><div class="rg-row rg-ax"><span></span><span class="rg-tr">${ticks.join('')}</span></div>${rows}</div>`+foot(sp);
 },
 progress(sp){
  return head(sp)+`<div class="pg">${sp.items.map((it,i)=>{const p=Math.min(it.v/it.t,1.25); return `<div class="pg-row"><div class="pg-top"><span>${esc(it.l)}</span><b>${it.v}${esc(it.u)} <small>of ${it.t}${esc(it.u)} ${it.ok?'\u00b7 achieved':'target'}</small></b></div><div class="pg-tr"><b class="mk pg-b" style="--w:${Math.min(p,1)};--d:${i*150}ms;background:${it.ok?C1:'var(--c1)'}" data-tip="${esc(it.l)}: ${it.v}${esc(it.u)} vs ${it.t}${esc(it.u)}"></b>${it.ok?'<i class="pg-ok">\u2713</i>':''}</div></div>`}).join('')}</div>`+foot(sp);
 },
 decisions(sp){
  return head(sp)+`<div class="dc">${sp.items.map(([q,a],i)=>`<div class="dc-i" style="--d:${i*80}ms"><span>${esc(q)}</span><b>${esc(a)}</b></div>`).join('')}</div>`+foot(sp);
 },
 train(sp){
  return head(sp)+`<div class="tr">${sp.steps.map(([a,b],i)=>`<div class="tr-s" style="--d:${i*180}ms"><b>${esc(a)}</b><span>${esc(b)}</span></div>${i<sp.steps.length-1?'<i class="tr-a" aria-hidden="true"><span></span><span></span><span></span></i>':''}`).join('')}</div>`+foot(sp);
 },
 flow(sp){
  const k=240/553, X=[40,300,560], W=14;
  const sup=[30,30+553*k], sew=[20,20+413*k], use=[sew[1]+22, sew[1]+22+140*k], tr=[10,10+352*k], un=[tr[1]+18, tr[1]+18+61*k];
  const sSplit=sup[0]+413*k, wSplit=sew[0]+352*k;
  const band=(x0,a0,b0,x1,a1,b1,c,i,tip)=>{const xm=(x0+x1)/2; return `<path class="mk fl-b" style="--d:${i*260}ms" fill="${c}" d="M${x0},${a0} C${xm},${a0} ${xm},${a1} ${x1},${a1} L${x1},${b1} C${xm},${b1} ${xm},${b0} ${x0},${b0} Z" data-tip="${tip}"/>`;};
  const node=(x,y0,y1,c)=>`<rect x="${x-W/2}" y="${y0}" width="${W}" height="${y1-y0}" rx="2" fill="${c}"/>`;
  const lab=(x,y,t1,t2,anc)=>`<text x="${x}" y="${y}" text-anchor="${anc}" class="fl-t"><tspan class="fl-v" x="${x}" dy="0">${t1}</tspan><tspan x="${x}" dy="17">${t2}</tspan></text>`;
  const svg=`<svg viewBox="0 0 640 290" role="img" aria-label="Water balance: 553 MLD supplied, 413 MLD sewage, 352 treated, 61 not treated, 140 used or lost">
   ${band(X[0]+W/2,sup[0],sSplit,X[1]-W/2,sew[0],sew[1],'var(--c1)',0,'553 MLD supplied \u2192 413 MLD returns as sewage')}
   ${band(X[0]+W/2,sSplit,sup[1],X[1]-W/2,use[0],use[1],'var(--cn)',1,'140 MLD used or lost')}
   ${band(X[1]+W/2,sew[0],wSplit,X[2]-W/2,tr[0],tr[1],'var(--c1)',2,'352 MLD treated (85 %)')}
   ${band(X[1]+W/2,wSplit,sew[1],X[2]-W/2,un[0],un[1],'var(--c2)',3,'\u2248 61 MLD not accounted as treated (15 %)')}
   ${node(X[0],sup[0],sup[1],'var(--fg)')}${node(X[1],sew[0],sew[1],'var(--fg)')}${node(X[1],use[0],use[1],'var(--cn)')}${node(X[2],tr[0],tr[1],'var(--c1)')}${node(X[2],un[0],un[1],'var(--c2)')}
   ${lab(X[0]+14,(sup[0]+sup[1])/2-6,'553','supplied','start')}
   ${lab(X[1]+14,(sew[0]+sew[1])/2-6,'413','sewage','start')}
   ${lab(X[1]+14,(use[0]+use[1])/2-6,'140','used, lost','start')}
   ${lab(X[2]-14,(tr[0]+tr[1])/2-6,'352','treated \u00b7 85 %','end')}
   ${lab(X[2]-14,un[1]+20,'\u2248 61','not treated \u00b7 15 %','end')}
  </svg>`;
  return head(sp)+`<div class="fl">${svg}</div>`+foot(sp);
 },
 waterfall(sp){
  const max=sp.max; let run=0;
  const rows=sp.steps.map((st,i)=>{
    let a,b,c,lab,cls;
    if(st.total){ a=0; b=st.v; run=st.v; c=st.c; lab=num(st.v,{fmt:1}); cls='wf-tot'; }
    else { a=run; b=run+st.v; run=b; c=st.v<0?'var(--c3)':'var(--posy)'; lab=(st.v<0?'−':'+')+Math.abs(st.v).toFixed(1); cls='wf-d'; }
    const lo=Math.min(a,b)/max*100, w=Math.abs(b-a)/max*100, end=Math.max(a,b)/max*100;
    return `<div class="wf-row ${cls}"><span class="hb-l">${esc(st.l)}</span><span class="wf-tr"><span class="wf-in"><b class="mk wf-b" style="left:${lo}%;width:${w}%;--d:${i*60}ms;background:${c}" data-tip="${esc(st.l)}: ${esc(lab)}"></b><em class="wf-v" style="left:${end}%">${esc(lab)}</em></span></span></div>`;
  }).join('');
  return head(sp)+legend(sp.legend)+`<div class="wf">${rows}</div>`+foot(sp);
 },
 hgroups(sp){
  const max=sp.max;
  const rows=sp.rows.map((r,ri)=>`<div class="hb-row hg-row"><span class="hb-l">${esc(r.l)}</span><span class="hg-tr">${r.v.map((v,i)=>`<span class="hg-bar"><b class="mk hb-b" style="--w:${v/max};--d:${(ri*2+i)*50}ms;background:${sp.series[i][1]}" data-tip="${esc(r.l)} · ${esc(sp.series[i][0])}: ${esc(num(v,sp))}"></b><em class="hb-v" style="--w:${v/max}">${esc(num(v,sp))}</em></span>`).join('')}</span></div>`).join('');
  return head(sp)+legend(sp.series)+`<div class="hb hg">${rows}</div>`+foot(sp);
 },
 span(sp){
  const sc=v=>(v-sp.min)/(sp.max-sp.min)*100; const ticks=[];
  for(let t=sp.min;t<=sp.max;t+=sp.step) ticks.push(`<i style="left:${sc(t)}%"><em>${t}</em></i>`);
  const rows=sp.rows.map((r,i)=>{ const one=r.lo===r.hi; const txt=(one?r.lo:`${r.lo}–${r.hi}`)+' '+sp.unit;
    return `<div class="rg-row"><span class="hb-l">${esc(r.l)}</span><span class="rg-tr"><b class="mk sp-bar${one?' one':''}" style="left:${sc(r.lo)}%;--w:${sc(r.hi)-sc(r.lo)}%;--d:${i*150}ms;background:${r.c}" data-tip="${esc(r.l)}: ${esc(txt)}"></b><em class="sp-v${sc(r.hi)>70?' below':''}" style="left:${sc(r.hi)}%">${esc(txt)}</em></span></div>`; }).join('');
  return head(sp)+`<div class="rg"><div class="rg-row rg-ax"><span></span><span class="rg-tr">${ticks.join('')}</span></div>${rows}</div>`+foot(sp);
 },
 table(sp){
  return head(sp)+`<div class="tbl-w"><table class="tbl"><thead><tr>${sp.cols.map((c,i)=>`<th${i&&!(sp.txt||[]).includes(i)?' class="n"':''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${sp.rows.map(r=>`<tr>${r.map((c,i)=>`<td${i&&!(sp.txt||[]).includes(i)?' class="n"':''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`+foot(sp);
 },
 photos(sp){
  return head(sp)+`<div class="ph2${sp.color?' col':''}">${sp.items.map(([src,c])=>`<figure><img src="${src}" alt="${esc(c)}" loading="lazy"><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>`+foot(sp);
 },
 cards(sp){
  return head(sp)+`<div class="dc dc3">${sp.items.map(([t,s],i)=>`<div class="dc-i" style="--d:${i*90}ms"><b>${esc(t)}</b><span>${esc(s)}</span></div>`).join('')}</div>`+foot(sp);
 },
 notes(sp){
  const take=sp.take?`<div class="nt-take"><span>Takeaway</span><p>${esc(sp.take)}</p></div>`:'';
  return head(sp)+`<ul class="nt">${sp.items.map(([b,t],i)=>`<li style="--d:${i*90}ms"><b>${esc(b)}</b> ${esc(t)}</li>`).join('')}</ul>`+take+foot(sp);
 },
 tiles(sp){
  return head(sp)+`<div class="tgx">${sp.items.map(([v,u,l],i)=>`<div style="--d:${i*90}ms"><b><span data-count>${esc(v)}</span><i>${esc(u)}</i></b><span>${esc(l)}</span></div>`).join('')}</div>`+foot(sp);
 },
 jar(sp){
  const top=sp.items.map(([s,c])=>`<figure><img src="${s}" alt="${esc(c)}" loading="lazy"><figcaption>${esc(c)}</figcaption></figure>`).join('');
  return head(sp)+`<div class="jar"><div class="jar-top" style="grid-template-columns:${sp.ratios.map(r=>r+'fr').join(' ')}">${top}</div><figure class="jar-strip"><img src="${sp.strip}" alt="${esc(sp.stripCap)}" loading="lazy"><div class="jar-l" style="--n:${sp.labels.length}">${sp.labels.map(([a,b])=>`<span><b>${esc(a)}</b>${esc(b)}</span>`).join('')}</div><figcaption>${esc(sp.stripCap)}</figcaption></figure></div>`+foot(sp);
 },
 bridge(sp){
  const P=[[28,40],[52,34],[80,44],[106,36],[38,62],[66,58],[96,66],[114,82],[26,86],[54,82],[82,92],[104,104],[36,106],[66,108],[46,50],[90,78]];
  const beaker='<path d="M14 10 V112 Q14 120 22 120 H118 Q126 120 126 112 V10" fill="none" stroke="var(--bone)" stroke-width="1.6"/>';
  const liquid=c=>`<rect x="15" y="24" width="110" height="95" rx="6" fill="${c}"/>`;
  const murky='rgba(226,112,58,.17)', clear='rgba(74,144,217,.07)';
  const dots=(ring)=>P.map(([x,y],i)=>`<g class="bp" style="--i:${i}">${ring?`<circle cx="${x}" cy="${y}" r="6.4" fill="none" stroke="var(--c3)" stroke-width="1.5"/>`:''}<circle cx="${x}" cy="${y}" r="3.3" fill="var(--c2)"/></g>`).join('');
  const chains=[[0,1,14,4],[2,5,6,3],[8,9,10,15,7],[12,13,11]].map((g,i)=>`<polyline class="bc" pathLength="1" style="--d:${300+i*220}ms" points="${g.map(j=>P[j].join(',')).join(' ')}" fill="none" stroke="var(--c3)" stroke-width="1.7" stroke-linejoin="round"/>`).join('');
  const sed=[[26,113,5],[35,110,4.5],[44,114,5],[54,111,4.5],[63,114,5],[72,110,4.5],[81,114,5],[90,111,4.5],[99,114,5],[108,110,4.5],[115,114,4]].map(([x,y,r],i)=>`<circle class="bs" style="--d:${200+i*60}ms" cx="${x}" cy="${y}" r="${r}" fill="var(--c2)"/>`).join('');
  const panel=(inner,t,s,warn)=>`<figure class="bg-p"><svg viewBox="0 0 140 128" role="img" aria-label="${esc(t)}: ${esc(s)}">${inner}${beaker}</svg><figcaption><b${warn?' class="warn"':''}>${esc(t)}</b><span>${esc(s)}</span></figcaption></figure>`;
  const C=sp.captions;
  return head(sp)+`<div class="bg">${panel(liquid(murky)+dots(),...C[0])}${panel(liquid(murky)+dots()+chains,...C[1])}${panel(liquid(clear)+'<rect class="bs" style="--d:150ms" x="15" y="106" width="110" height="13" rx="5" fill="rgba(226,112,58,.38)"/>'+sed,...C[2])}${panel(liquid(murky)+dots(true),...C[3],1)}</div>`+foot(sp);
 },
 dose(sp){
  const L=48,R=468,T=16,B=208, lx=g=>L+(g+2)/4*(R-L), ly=v=>B-v/1.1*(B-T), f=x=>4*x/((1+x)*(1+x));
  let d=''; for(let g=-2; g<=2.0001; g+=0.02){ d+=(d?'L':'M')+lx(g).toFixed(1)+','+ly(f(Math.pow(10,g))).toFixed(1); }
  const w0=lx(Math.log10(sp.lo)), w1=lx(Math.log10(sp.hi));
  const xt=[[-2,'0.01'],[-1,'0.1'],[0,'1'],[1,'10'],[2,'100']].map(([g,t])=>`<line x1="${lx(g)}" x2="${lx(g)}" y1="${B}" y2="${B+5}" stroke="var(--rule-d)"/><text x="${lx(g)}" y="${B+19}" text-anchor="middle" class="sv-t">${t}</text>`).join('');
  const yt=[0,.2,.4,.6,.8,1].map(v=>`<line x1="${L}" x2="${R}" y1="${ly(v)}" y2="${ly(v)}" stroke="var(--rule-d)" stroke-width=".6"/><text x="${L-8}" y="${ly(v)+4}" text-anchor="end" class="sv-t">${v.toFixed(1)}</text>`).join('');
  const svg=`<svg viewBox="0 0 480 250" role="img" aria-label="${esc(sp.title)}">
   <rect x="${w1}" y="${T}" width="${R-w1}" height="${B-T}" fill="var(--c2)" opacity=".09"/>
   <rect class="ds-win" x="${w0}" y="${T}" width="${w1-w0}" height="${B-T}" fill="var(--c3)" opacity=".18"/>
   ${yt}${xt}
   ${t2(lx(-1.35),T+34,'too little:','no bridges','sv-t','middle')}
   ${t2(lx(1.3),T+34,'too much:','particles coated','sv-t sv-warn','middle')}
   ${t2((w0+w1)/2,ly(.42),'best window',sp.lo+'–'+sp.hi+'×','sv-t sv-ok','middle')}
   <path class="sv-line" pathLength="1" d="${d}" fill="none" stroke="var(--bone)" stroke-width="2.4"/>
   <g class="ds-m"><line class="ds-v" y1="${T}" y2="${B}" stroke="var(--c1)" stroke-dasharray="3 3"/><circle class="ds-c" r="6" fill="var(--c1)" stroke="var(--ink-3)" stroke-width="2"/></g>
   <text x="${(L+R)/2}" y="246" text-anchor="middle" class="sv-t">Guar dose ÷ optimum dose (log scale)</text>
   <text transform="translate(13 ${(T+B)/2}) rotate(-90)" text-anchor="middle" class="sv-t sv-yt">Relative flocculation rate</text>
  </svg>`;
  return head(sp)+`<div class="sv">${svg}</div><div class="ds-ctl"><label><span>Try a dose</span><input class="ds-r" type="range" min="-2" max="2" step="0.01" value="0" aria-label="Guar dose relative to the optimum, log scale"></label><output class="ds-o" aria-live="polite"></output></div>`+foot(sp);
 },
 stokes(sp){
  const L=56,R=466,T=14,B=246, X=[0.5,3.5], Y=[-3.5,2.2];
  const lx=d=>L+(Math.log10(d)-X[0])/(X[1]-X[0])*(R-L), ly=v=>B-(Math.log10(v)-Y[0])/(Y[1]-Y[0])*(B-T);
  const v0=sp.v0, line=(e,d0,d1)=>{ let s=''; for(let i=0;i<=40;i++){ const d=d0*Math.pow(d1/d0,i/40), v=v0*Math.pow(d/10,e); s+=(s?'L':'M')+lx(d).toFixed(1)+','+ly(v).toFixed(1);} return s; };
  const dmax=10*Math.pow(Math.pow(10,Y[1])/v0,1/2);
  const xt=[[10,'10'],[100,'100'],[1000,'1,000']].map(([d,t])=>`<line x1="${lx(d)}" x2="${lx(d)}" y1="${T}" y2="${B}" stroke="var(--rule-d)" stroke-width=".6"/><text x="${lx(d)}" y="${B+18}" text-anchor="middle" class="sv-t">${t}</text>`).join('');
  const yt=[[0.001,'0.001'],[0.01,'0.01'],[0.1,'0.1'],[1,'1'],[10,'10'],[100,'100']].map(([v,t])=>`<line x1="${L}" x2="${R}" y1="${ly(v)}" y2="${ly(v)}" stroke="var(--rule-d)" stroke-width=".6"/><text x="${L-8}" y="${ly(v)+4}" text-anchor="end" class="sv-t">${t}</text>`).join('');
  const refs=[[1,'1 m per hour'],[1/24,'1 m per day']].map(([v,t])=>`<line x1="${L}" x2="${R}" y1="${ly(v)}" y2="${ly(v)}" stroke="var(--bone-dim)" stroke-dasharray="1.5 3"/><text x="${L+6}" y="${ly(v)-5}" class="sv-t">${t}</text>`).join('');
  const pts=sp.points.map(([d,c,t1,tl2,tip],i)=>{ const v=v0*Math.pow(d/10,d===10?2:sp.e); const x=lx(d), y=ly(v);
    return `<circle class="mk sk-p" style="--d:${900+i*250}ms" cx="${x}" cy="${y}" r="5.5" fill="${c}" stroke="var(--ink-3)" stroke-width="2" data-tip="${esc(tip)}"/>${t1?t2(x+10,y+18,esc(t1),esc(tl2),'sv-t sv-b','', 'fill:'+c):''}`; }).join('');
  const svg=`<svg viewBox="0 0 480 290" role="img" aria-label="${esc(sp.title)}">${yt}${xt}${refs}
   <path class="sk-l" d="${line(2,3,dmax)}" fill="none" stroke="var(--cn)" stroke-width="2" stroke-dasharray="6 5"/>
   <path class="sk-l" style="--d:300ms" d="${line(sp.e,10,3000)}" fill="none" stroke="var(--c1)" stroke-width="2.6"/>
   ${pts}
   <g transform="translate(${L+12} ${T+14})"><line x1="0" x2="22" y1="0" y2="0" stroke="var(--cn)" stroke-width="2" stroke-dasharray="6 5"/><text x="30" y="4" class="sv-t">single particle</text><line x1="0" x2="22" y1="18" y2="18" stroke="var(--c1)" stroke-width="2.6"/><text x="30" y="22" class="sv-t">guar floc</text></g>
   <text x="${(L+R)/2}" y="284" text-anchor="middle" class="sv-t">Diameter (µm)</text>
   <text transform="translate(13 ${(T+B)/2}) rotate(-90)" text-anchor="middle" class="sv-t sv-yt">Settling velocity (m/h)</text>
  </svg>`;
  return head(sp)+`<div class="sv">${svg}</div>`+foot(sp);
 },
 massflow(sp){
  const f=v=>Number(v).toLocaleString('en-IN'), k=sp.k, W=12;
  const lay=(X0,X1,X2,VW,cls,srcBelow)=>{
   const [A,B]=sp.mid, a0=34, a1=a0+A[1]*k, b0=a1+20, b1=b0+B[1]*k;
   const s0=(a0+b1)/2-sp.from[1]*k/2, s1=s0+sp.from[1]*k, sm=s0+A[1]*k;
   let y=14; const O=sp.outs.map((o,i)=>{ if(i) y+=(sp.outs[i-1][3]!==o[3]?24:16); const r={y0:y,y1:y+o[2]*k,o}; y=r.y1; return r; });
   const band=(x0,p0,q0,x1,p1,q1,c,i,tip)=>{const xm=(x0+x1)/2; return `<path class="mk fl-b" style="--d:${i*220}ms" fill="${c}" d="M${x0},${p0} C${xm},${p0} ${xm},${p1} ${x1},${p1} L${x1},${q1} C${xm},${q1} ${xm},${q0} ${x0},${q0} Z" data-tip="${esc(tip)}"/>`;};
   const node=(x,p,q,c)=>`<rect x="${x-W/2}" y="${p}" width="${W}" height="${q-p}" rx="2" fill="${c}"/>`;
   let h=band(X0+W/2,s0,sm,X1-W/2,a0,a1,A[2],0,`${A[0]}: ${f(A[1])} kg/d`)+band(X0+W/2,sm,s1,X1-W/2,b0,b1,B[2],1,`${B[0]}: ${f(B[1])} kg/d`);
   const off=[a0,b0];
   O.forEach((r,i)=>{ const p=r.o[3], hh=r.o[2]*k; h+=band(X1+W/2,off[p],off[p]+hh,X2-W/2,r.y0,r.y1,r.o[4],2+i,`${r.o[0]} ${r.o[1]}`); off[p]+=hh; });
   h+=node(X0,s0,s1,'var(--fg)')+node(X1,a0,a1,A[2])+node(X1,b0,b1,B[2])+O.map(r=>node(X2,r.y0,r.y1,r.o[4])).join('');
   h+= srcBelow ? t2(X0-6,s1+20,esc(sp.from[0]),f(sp.from[1])+' kg/d','mf-v','') : t2(X0-14,(s0+s1)/2-6,esc(sp.from[0]),f(sp.from[1])+' kg/d','mf-v','end');
   h+=`<text x="${X1}" y="${a0-10}" text-anchor="middle" class="mf-v">${esc(A[0])} ${f(A[1])}</text><text x="${X1}" y="${b1+19}" text-anchor="middle" class="mf-v">${esc(B[0])} ${f(B[1])}</text>`;
   h+=O.map(r=>t2(X2+12,(r.y0+r.y1)/2-3,esc(r.o[0]),esc(r.o[1]),'mf-v','')).join('');
   const H=Math.max(b1+30,y+10,srcBelow?s1+48:0);
   return `<svg class="${cls}" viewBox="0 0 ${VW} ${H}" role="img" aria-label="${esc(sp.title)}">${h}</svg>`;
  };
  return head(sp)+`<div class="mf">${lay(104,330,500,650,'mf-w',0)}${lay(10,150,262,412,'mf-c',1)}</div>`+foot(sp);
 },
 tornado(sp){
  const sc=v=>(v-sp.min)/(sp.max-sp.min)*100, b=sc(sp.base); const ticks=[];
  for(let t=sp.min;t<=sp.max;t+=sp.step) ticks.push(`<i style="left:${sc(t)}%"><em>${t}</em></i>`);
  const rows=sp.rows.map(([l,lo,hi],i)=>`<div class="rg-row td-row"><span class="hb-l">${esc(l)}</span><span class="rg-tr td-tr"><i class="td-base" style="left:${b}%"></i>${lo<sp.base?`<b class="mk td-b td-lo" style="left:${sc(lo)}%;width:${b-sc(lo)}%;--d:${i*80}ms" data-tip="${esc(l)}: margin falls to ${lo.toFixed(1)}"></b>`:''}${hi>sp.base?`<b class="mk td-b td-hi" style="left:${b}%;width:${sc(hi)-b}%;--d:${i*80}ms" data-tip="${esc(l)}: margin rises to ${hi.toFixed(1)}"></b>`:''}<em class="td-v lo" style="left:${sc(lo)}%">${lo.toFixed(1)}</em><em class="td-v hi" style="left:${sc(hi)}%">${hi.toFixed(1)}</em></span></div>`).join('');
  return head(sp)+legend(sp.legend)+`<div class="rg td"><div class="rg-row rg-ax"><span></span><span class="rg-tr">${ticks.join('')}</span></div>${rows}</div>`+foot(sp);
 },
 boil(){
  return `<div class="ch-t">Boiling simulator \u00b7 the fitted model, live</div>
  <div class="bo">
    <div class="bo-ctl">
      <label class="tg"><input type="checkbox" id="bo-lid"><span></span>Lid on <small>A</small></label>
      <label class="tg"><input type="checkbox" id="bo-salt"><span></span>Salt added <small>B</small></label>
      <label class="tg"><input type="checkbox" id="bo-ins"><span></span>Beaker insulated <small>C</small></label>
      <button class="btn bo-go" id="bo-go" type="button">Boil 100 mL</button>
      <dl class="bo-out">
        <div><dt>Model</dt><dd id="bo-model">\u2014</dd></div>
        <div><dt>Measured mean</dt><dd id="bo-meas">\u2014</dd></div>
        <div><dt>Treatment</dt><dd id="bo-code">(1)</dd></div>
      </dl>
      <p class="ch-n" id="bo-note">Time = 633 \u2212 29 \u00d7 Lid + 112 \u00d7 Ins. Salt is not in the model: its +16 s is noise.</p>
    </div>
    <div class="bo-vis" aria-hidden="true">
      <svg viewBox="0 0 220 260">
        <defs><clipPath id="bo-clip"><path d="M50 60 L50 220 Q50 236 66 236 L154 236 Q170 236 170 220 L170 60 Z"/></clipPath>
        <linearGradient id="bo-heat" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--c2)"/><stop offset="1" stop-color="var(--c1)"/></linearGradient></defs>
        <rect id="bo-wrap" x="38" y="70" width="144" height="176" rx="12" fill="none" stroke="var(--c3)" stroke-width="10" stroke-dasharray="6 5" opacity="0"/>
        <g clip-path="url(#bo-clip)"><rect id="bo-water" x="40" y="120" width="140" height="130" fill="url(#bo-heat)" opacity=".85"/><g id="bo-bub"></g></g>
        <path d="M50 52 L50 220 Q50 236 66 236 L154 236 Q170 236 170 220 L170 52" fill="none" stroke="var(--fg)" stroke-width="2.5"/>
        <rect id="bo-lidr" x="40" y="44" width="140" height="8" rx="3" fill="var(--fg)" opacity="0" transform="translate(0,-20)"/>
        <g id="bo-flame" transform="translate(110 252)"><path d="M-22 0 Q-12 -20 0 -8 Q10 -26 22 0 Z" fill="var(--c2)" opacity=".85"/></g>
        <text id="bo-temp" x="110" y="160" text-anchor="middle" class="bo-tt">25 \u00b0C</text>
        <text id="bo-time" x="110" y="186" text-anchor="middle" class="bo-ts">0 s</text>
      </svg>
    </div>
  </div>`;
 }
};

const MEANS={'(1)':530.0,a:526.7,b:536.7,ab:490.0,c:790.0,ac:653.3,bc:790.0,abc:746.7};
function wireBoil(el, hooks){
  const $=s=>el.querySelector(s); const lid=$('#bo-lid'),salt=$('#bo-salt'),ins=$('#bo-ins'),go=$('#bo-go');
  const water=$('#bo-water'),temp=$('#bo-temp'),time=$('#bo-time'),wrap=$('#bo-wrap'),lidr=$('#bo-lidr'),bub=$('#bo-bub');
  let raf=0;
  function code(){const k=(lid.checked?'a':'')+(salt.checked?'b':'')+(ins.checked?'c':''); return k||'(1)';}
  function model(){return 633-29*(lid.checked?1:-1)+112*(ins.checked?1:-1);}
  function sync(){ const k=code(); $('#bo-code').textContent=k; $('#bo-model').textContent=model()+' s'; $('#bo-meas').textContent=MEANS[k].toFixed(1)+' s';
    wrap.style.opacity=ins.checked?1:0; lidr.setAttribute('transform',lid.checked?'translate(0,0)':'translate(0,-20)'); lidr.style.opacity=lid.checked?1:0; reset(); }
  function reset(){cancelAnimationFrame(raf); temp.textContent='25 \u00b0C'; time.textContent='0 s'; water.style.opacity=.55; bub.innerHTML='';}
  [lid,salt,ins].forEach(i=>i.addEventListener('change',()=>{sync(); hooks&&hooks.tick&&hooks.tick();}));
  go.addEventListener('click',()=>{
    reset(); const T=MEANS[code()], dur=RM?10:Math.max(1600,T/790*4200), t0=performance.now();
    hooks&&hooks.start&&hooks.start();
    const step=now=>{ const p=Math.min((now-t0)/dur,1); const e=p<1?p:1;
      temp.textContent=Math.round(25+75*e)+' \u00b0C'; time.textContent=Math.round(T*e)+' s'; water.style.opacity=.55+.4*e;
      if(e>.75 && Math.random()<(e-.7)*1.4){ const c=document.createElementNS('http://www.w3.org/2000/svg','circle'); const x=60+Math.random()*100; c.setAttribute('cx',x); c.setAttribute('cy',230); c.setAttribute('r',2+Math.random()*4); c.setAttribute('fill','none'); c.setAttribute('stroke','var(--fg)'); c.setAttribute('class','bo-b'); bub.appendChild(c); setTimeout(()=>c.remove(),1400); }
      if(p<1) raf=requestAnimationFrame(step); else { time.textContent=T.toFixed(1)+' s'; hooks&&hooks.done&&hooks.done(); }
    }; raf=requestAnimationFrame(step);
  });
  sync();
}

/* tooltip */
let tip;
function ensureTip(){ if(tip) return; tip=document.createElement('div'); tip.className='tip'; tip.hidden=true; document.body.appendChild(tip);
  document.addEventListener('pointerover',e=>{const m=e.target.closest&&e.target.closest('.mk[data-tip]'); if(!m) return; tip.textContent=m.getAttribute('data-tip'); tip.hidden=false;});
  document.addEventListener('pointermove',e=>{ if(tip.hidden) return; const m=e.target.closest&&e.target.closest('.mk[data-tip]'); if(!m){tip.hidden=true;return;} const x=Math.min(e.clientX+14, innerWidth-tip.offsetWidth-8); tip.style.transform=`translate(${x}px,${e.clientY+16}px)`;},{passive:true});
}

/* count-up */
function countUp(el){
  const raw=el.dataset.raw||el.textContent; el.dataset.raw=raw;
  const m=raw.match(/^([^\d]*?)(\d[\d,]*\.?\d*)(.*)$/); if(!m||RM){el.textContent=raw;return;}
  const target=parseFloat(m[2].replace(/,/g,'')), dec=(m[2].split('.')[1]||'').length, comma=m[2].includes(',');
  const t0=performance.now(), dur=1100;
  const f=now=>{const p=Math.min((now-t0)/dur,1), e=1-Math.pow(1-p,3); let v=(target*e).toFixed(dec); if(comma) v=Number(v).toLocaleString('en-IN',{minimumFractionDigits:dec,maximumFractionDigits:dec}); el.textContent=m[1]+v+m[3]; if(p<1) requestAnimationFrame(f);};
  requestAnimationFrame(f);
}

const W = {
 dose(el,sp){
  const r=el.querySelector('.ds-r'), o=el.querySelector('.ds-o'), v=el.querySelector('.ds-v'), c=el.querySelector('.ds-c');
  const L=48,R=468,T=16,B=208, lx=g=>L+(g+2)/4*(R-L), ly=v=>B-v/1.1*(B-T), f=x=>4*x/((1+x)*(1+x));
  const fx=x=>x<1?x.toPrecision(2):x<10?x.toFixed(2):x.toFixed(0);
  const up=()=>{ const g=+r.value, x=Math.pow(10,g), y=f(x), X=lx(g);
    v.setAttribute('x1',X); v.setAttribute('x2',X); c.setAttribute('cx',X); c.setAttribute('cy',ly(y));
    const zone=x<sp.lo?'too little: no bridges':x<=sp.hi?'best window':'too much: particles coated';
    o.innerHTML=`<b>${fx(x)}×</b> the optimum dose → <b>${Math.round(y*100)} %</b> of the peak rate <span class="${x<sp.lo?'':x<=sp.hi?'ok':'warn'}">${zone}</span>`; };
  r.addEventListener('input',up); up();
 }
};
function render(spec){ const el=document.createElement('figure'); el.className='ch ch-'+spec.type; el.innerHTML=(R[spec.type]||(()=>''))(spec); if(W[spec.type]) W[spec.type](el,spec); return el; }

const io = ('IntersectionObserver' in window) ? new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); e.target.querySelectorAll('[data-count]').forEach(countUp); io.unobserve(e.target); if(Charts.onReveal) Charts.onReveal(e.target);} }),{threshold:.18}) : null;
function observe(el){ ensureTip(); if(io) io.observe(el); else el.classList.add('in'); }

const Charts = { render, observe, wireBoil, countUp, onReveal:null };
window.Charts = Charts;
})();
