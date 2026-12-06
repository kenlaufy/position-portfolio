'use strict';
{
let seed = 21;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const $=id=>document.getElementById(id);
const money=n=>'$'+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* week 4: salary and retention (real data) */
{let D=[],hi=null;const sv=$('ssv'),tip=$('stip');
 const fit=()=>{const n=D.length,mx=D.reduce((a,d)=>a+d.s,0)/n,my=D.reduce((a,d)=>a+d.r,0)/n;let sxy=0,sxx=0,syy=0;D.forEach(d=>{sxy+=(d.s-mx)*(d.r-my);sxx+=(d.s-mx)**2;syy+=(d.r-my)**2});const b=sxy/sxx;return{b,a:my-b*mx,r2:sxy*sxy/(sxx*syy)}};
 let F;
 const draw=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W||!D.length)return;const L=44,R=10,T=10,B=26;
  const X=s=>L+(W-L-R)*(s-40000)/(130000),Y=r=>T+(H-T-B)*(100-r)/70,ink='currentColor';
  const xt=W<520?[50000,100000,150000]:[50000,75000,100000,125000,150000],yt=[40,60,80,100];
  sv.innerHTML=yt.map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${ink}" stroke-opacity=".1"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="${ink}" opacity=".65">${v}%</text>`).join('')+
   xt.map(v=>`<text x="${X(v)}" y="${H-8}" text-anchor="middle" font-size="12" fill="${ink}" opacity=".65">$${v/1000}k</text>`).join('')+
   D.map((d,i)=>`<circle data-i="${i}" cx="${X(Math.min(d.s,170000)).toFixed(1)}" cy="${Y(Math.max(30,d.r)).toFixed(1)}" r="${(1.6+Math.sqrt(d.f)/6).toFixed(1)}" fill="#4f7fd1" fill-opacity="${hi===null?.45:hi===i?1:.18}" stroke="${hi===i?'#c4513f':'none'}" stroke-width="3"/>`).join('')+
   `<line x1="${X(40000)}" y1="${Y(F.a+F.b*40000)}" x2="${X(170000)}" y2="${Y(F.a+F.b*170000)}" stroke="#c4513f" stroke-width="2.5"/>`;
  if(hi!==null)showTip(hi)};
 const showTip=i=>{const d=D[i],c=sv.querySelector(`[data-i="${i}"]`);if(!c)return;tip.hidden=false;tip.textContent=`${d.n}: ${money(d.s)} · ${d.r}% retained`;tip.style.left=c.getAttribute('cx')+'px';tip.style.top=c.getAttribute('cy')+'px'};
 sv.addEventListener('pointermove',e=>{const c=e.target.closest('circle');if(c&&hi===null)showTip(+c.dataset.i);else if(!c&&hi===null)tip.hidden=true});
 sv.addEventListener('pointerleave',()=>{if(hi===null)tip.hidden=true});
 sv.addEventListener('click',e=>{const c=e.target.closest('circle');hi=c?+c.dataset.i:null;if(!c){tip.hidden=true;$('sq').value=''}draw()});
 $('sq').addEventListener('input',()=>{const v=$('sq').value.trim().toLowerCase();const i=D.findIndex(d=>d.n.toLowerCase()===v);hi=i>=0?i:null;if(i<0)tip.hidden=true;draw()});
 /* cumulative distribution chart driven by the cutoff slider */
 const QC={Q1:['Lowest-paid 25%','#ef8a7a'],Q2:['Second 25%','#f5d77a'],Q3:['Third 25%','#8fd0c4'],Q4:['Highest-paid 25%','#8fa8ff']},cd=$('scdf');
 const LO=40,HI=100;let geo=null;
 const bars=()=>{const c=+$('scut').value;$('scv').textContent=c+'%';const W=cd.clientWidth,H=cd.clientHeight;if(!W||!D.length)return;
  const L=44,R=14,T=12,B=30,X=v=>L+(W-L-R)*(Math.max(LO,Math.min(HI,v))-LO)/(HI-LO),Y=p=>T+(H-T-B)*(1-p);geo={L,R,W};
  let s=[0,.25,.5,.75,1].map(p=>`<line x1="${L}" x2="${W-R}" y1="${Y(p)}" y2="${Y(p)}" stroke="currentColor" stroke-opacity=".1"/><text x="${L-6}" y="${Y(p)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".65">${p*100}%</text>`).join('')+
   [40,60,80,100].map(v=>`<text x="${X(v)}" y="${H-10}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".65">${v}%</text>`).join('');
  const share={};
  Object.keys(QC).forEach(q=>{const v=D.filter(d=>d.q===q).map(d=>d.r).sort((a,b)=>a-b),n=v.length;let k=v.filter(x=>x<LO).length,p=`M${X(LO)} ${Y(k/n)}`;
   v.filter(x=>x>=LO).forEach(x=>{k++;p+=`H${X(x).toFixed(1)}V${Y(k/n).toFixed(1)}`});p+=`H${X(HI)}`;share[q]=v.filter(x=>x<=c).length/n;
   s+=`<path d="${p}" fill="none" stroke="${QC[q][1]}" stroke-width="2.5"/>`});
  s+=`<line x1="${X(c)}" x2="${X(c)}" y1="${T}" y2="${H-B}" stroke="#fff" stroke-opacity=".7" stroke-dasharray="4 4"/>`+Object.keys(QC).map(q=>`<circle cx="${X(c)}" cy="${Y(share[q])}" r="5.5" fill="${QC[q][1]}" stroke="#110c1c" stroke-width="2"/>`).join('');
  cd.innerHTML=s;
  $('sleg').innerHTML=`<p class="gl" style="color:var(--soft);margin:4px 0 2px">Share of districts at or below ${c}% retention</p>`+Object.keys(QC).map(q=>`<div class="qbar"><i style="background:${QC[q][1]}"></i><span>${QC[q][0]}</span><span>${Math.round(share[q]*100)}%</span></div>`).join('')};
 $('scut').addEventListener('input',bars);
 const dragCut=e=>{if(!geo||(e.type==='pointermove'&&!e.buttons))return;const r=cd.getBoundingClientRect(),v=LO+(HI-LO)*(e.clientX-r.left-geo.L)/(geo.W-geo.L-geo.R);$('scut').value=Math.round(Math.max(45,Math.min(99,v)));bars()};
 cd.addEventListener('pointerdown',e=>{cd.setPointerCapture(e.pointerId);dragCut(e)});cd.addEventListener('pointermove',dragCut);
 new ResizeObserver(bars).observe(cd);
 fetch('data/districts.csv').then(r=>{if(!r.ok) throw new Error('District data unavailable');return r.text()}).then(t=>{D=t.trim().split('\n').slice(1).map(l=>{const c=l.match(/("([^"]*)"|[^,]*)(,|$)/g).map(x=>x.replace(/,$/,'').replace(/^"|"$/g,''));return{n:c[1],q:c[2],s:+c[3],r:+c[4],f:+c[5]}}).filter(d=>d.s&&d.r);
  F=fit();$('sfit').textContent=`${D.length} districts. The line rises about ${(F.b*10000).toFixed(1)} points of retention per $10,000 of average salary; salary explains about ${Math.round(F.r2*100)}% of the variation.`;
  $('sdl').innerHTML=D.map(d=>`<option value="${esc(d.n)}">`).join('');const sro=new ResizeObserver(draw);sro.observe(sv);bars();draw()}).catch(()=>{$('sfit').textContent='The district data could not load.'})}


}
