'use strict';
{
let seed = 21;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const $=id=>document.getElementById(id);
const money=n=>'$'+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* week 1: price lab */
{const N=40,COST=4,TAN=9,TSTOCK=18;seed=21;
 const shop=Array.from({length:N},(_,i)=>({w:4+12*(i+.5)/N,o:rnd()})).sort((a,b)=>a.o-b.o).map((s,i)=>({...s,arr:i}));
 const sim=p=>{let ming=[],tan=[],none=[];
  if(p<TAN){shop.forEach(s=>(s.w>=p?ming:none).push(s))}
  else if(p===TAN){shop.forEach((s,i)=>{if(s.w<p)none.push(s);else (i%2?ming:tan).push(s)})}
  else{shop.forEach(s=>{if(s.w>=TAN&&tan.length<TSTOCK)tan.push(s);else if(s.w>=p)ming.push(s);else none.push(s)})}
  return{ming,tan,none,q:ming.length,profit:ming.length*(p-COST)}};
 const g=$('shoppers');g.innerHTML=shop.map((s,i)=>`<circle r="6" cx="0" cy="0" data-i="${i}"/>`).join('');const dots=[...g.children];
 const prices=[];for(let p=4;p<=16;p+=.5)prices.push(p);const best=prices.reduce((b,p)=>sim(p).profit>sim(b).profit?p:b,4);
 const curve=$('fcv');
 const drawCurve=p=>{const W=curve.clientWidth,H=curve.clientHeight;if(!W)return;const mx=Math.max(...prices.map(q=>sim(q).profit)),X=q=>14+(W-28)*(q-4)/12,Y=v=>H-18-(H-30)*Math.max(0,v)/mx;
  curve.innerHTML=`<path d="${prices.map((q,i)=>(i?'L':'M')+X(q).toFixed(1)+' '+Y(sim(q).profit).toFixed(1)).join('')}" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="2"/><line x1="${X(p)}" x2="${X(p)}" y1="6" y2="${H-18}" stroke="#c4513f" stroke-dasharray="3 3"/><circle cx="${X(p)}" cy="${Y(sim(p).profit)}" r="5" fill="#c4513f"/><text x="14" y="${H-3}" font-size="12" fill="currentColor" opacity=".7">$4</text><text x="${W-14}" y="${H-3}" font-size="12" fill="currentColor" opacity=".7" text-anchor="end">$16</text><text x="${W/2}" y="${H-3}" font-size="12" fill="currentColor" opacity=".7" text-anchor="middle">profit at each price</text>`};
 const upd=()=>{const p=+$('fp').value,r=sim(p);$('fpv').textContent='$'+p.toFixed(2);$('fpt').textContent=money(p);
  $('fq').textContent=r.q;$('fr').textContent=money(r.q*p);$('fc').textContent=money(r.q*COST);$('fpr').textContent=money(r.profit);
  const place=(arr,x0,cols,col)=>arr.forEach((s,k)=>{const d=dots[shop.indexOf(s)];d.style.transform=`translate(${x0+(k%cols)*13}px,${200+Math.floor(k/cols)*13}px)`;d.style.fill=col;d.style.opacity=1});
  place(r.ming,50,11,'#c4513f');place(r.tan,330,11,'#3f6fb5');r.none.forEach((s,k)=>{const d=dots[shop.indexOf(s)];d.style.transform=`translate(${226+(k%5)*13}px,${206+Math.floor(k/5)*13}px)`;d.style.fill='#8b8794';d.style.opacity=.55});
  $('fmsg').textContent=p===best?`Best price found: ${money(p)}. Just under Mrs. Tan's $9.`:p>TAN?'Above $9, most shoppers walk to Mrs. Tan until her 18 fish run out.':p<best?'More shoppers buy, but each fish earns less.':'Getting close. Try a little lower or higher.';
  drawCurve(p)};
 $('fp').addEventListener('input',upd);const fro=new ResizeObserver(()=>drawCurve(+$('fp').value));fro.observe(curve);upd()}

/* week 2: CardWise */
{const CATS=['Groceries','Dining','Gas','Other'];let cat='Groceries';
 const CARDS=[{n:'Steady 2%',r:()=>.02,why:'2% back on everything.'},
  {n:'Everyday Rewards',r:(c,cap)=>c==='Groceries'&&!cap?.05:.01,why:'5% on groceries until the quarterly cap, then 1%.'},
  {n:'Quarterly Five',r:c=>c==='Gas'?.05:.01,why:'5% in this quarter\'s category (gas), 1% otherwise.'}];
 $('cwc').innerHTML=CATS.map(c=>`<button class="chip" aria-pressed="${c===cat}" data-c="${c}">${c}</button>`).join('');
 const upd=pop=>{const amt=Math.max(0,Math.min(5000,+$('cwa').value||0)),cap=$('cwcap').checked;
  const res=CARDS.map(c=>({...c,rate:c.r(cat,cap),back:amt*c.r(cat,cap)})).sort((a,b)=>b.back-a.back);const mx=res[0].back||1;
  const rec=$('cwrec');rec.innerHTML=`<small>Recommended for ${esc(cat.toLowerCase())}</small><b>Use ${esc(res[0].n)}</b><small>Estimated cash back ${money(res[0].back)} · ${esc(res[0].why)}</small>`;
  if(pop){rec.classList.remove('pop');void rec.offsetWidth;rec.classList.add('pop')}
  $('cwlist').innerHTML=res.map(c=>`<div class="crow"><span>${esc(c.n)}</span><i style="width:${(c.back/mx*100).toFixed(0)}%"></i><span>${money(c.back)}</span></div>`).join('')};
 $('cwc').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;cat=b.dataset.c;$('cwc').querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===b));upd(true)});
 $('cwa').addEventListener('input',()=>upd(false));$('cwcap').addEventListener('change',()=>upd(true));upd(false)}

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

/* week 6: The Vanishing */
{const R=['J','Q','K'],S=[['♠',0],['♥',1],['♦',1],['♣',0]];const ALL=[];R.forEach(r=>S.forEach(([s,red])=>ALL.push({r,s,red})));
 let set=[],stage=0,taps=0;
 const cardH=(c,back,i)=>`<div role="img" aria-label="${back ? 'Face-down card' : c.r + c.s}" class="card ${c.red?'red':''} ${back?'back':''}" style="animation-delay:${i*.07}s"><small>${c.r}${c.s}</small>${c.r}${c.s}</div>`;
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const start=()=>{const sh=shuffle(ALL.slice());set=sh.slice(0,6);set.rest=sh.slice(6,11);stage=0;taps=0;$('vact').textContent='Act I · The choice';$('vsay').textContent='Pick any of these six cards in your mind. Remember it well.';$('vcards').innerHTML=set.map((c,i)=>cardH(c,false,i)).join('');$('veye').hidden=true;$('vgo').hidden=false;$('vgo').textContent='I\'ve chosen my card'};
 $('vgo').addEventListener('click',()=>{if(stage===0){stage=1;$('vact').textContent='Act II · The vanish';$('vsay').textContent='Tap the shadow\'s eye three times.';$('vcards').innerHTML=set.map((c,i)=>cardH(c,true,i)).join('');$('veye').hidden=false;$('vtaps').textContent='Tap 0 of 3';$('vgo').hidden=true;$('veye').focus({preventScroll:true})}else start()});
 $('veye').addEventListener('click',()=>{if(stage!==1)return;taps++;const e=$('veye');e.classList.remove('blink');void e.offsetWidth;e.classList.add('blink');$('vtaps').textContent=`Tap ${taps} of 3`;
  if(taps>=3){stage=2;setTimeout(()=>{$('vact').textContent='Act III · The prestige';$('vsay').textContent='Your card is gone. I took it while you were looking into my eye.';$('vcards').innerHTML=set.rest.map((c,i)=>cardH(c,false,i)).join('');$('veye').hidden=true;$('vgo').hidden=false;$('vgo').textContent='Make another vanish';$('vgo').focus({preventScroll:true})},450)}});
 start()}
}
