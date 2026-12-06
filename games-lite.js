'use strict';
/* Fast re-creations of my weekly projects, styled after the real ones.
   Each one builds itself inside its container and only animates while on screen. */
{
const $ = (s, el = document) => el.querySelector(s);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const money = (n) => '$' + n.toFixed(2).replace(/\.00$/, '');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const onScreen = (el, start, stop) => {
  if (!('IntersectionObserver' in window)) { start(); return; }
  new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? start() : stop())), { threshold: 0.05 }).observe(el);
};
const NS = 'http://www.w3.org/2000/svg';

/* ============ Week 1: The Fishmonger's Son (sketchbook market) ============ */
function fishMarket(root) {
  const COST = 4, TAN = 9, TSTOCK = 14, N = 30;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shoppers = Array.from({ length: N }, (_, i) => ({ w: 4 + 12 * (i + 0.5) / N, o: rnd() })).sort((a, b) => a.o - b.o);
  const SHIRTS = ['#d9734e', '#5b7fb5', '#7aa66b', '#c9a227', '#9b6fb0', '#4f9a9a', '#b85c7a'];
  const SKINS = ['#f2d3b5', '#e0b48f', '#c58c63', '#8d5a3b', '#f5dcc3', '#a9714b'];
  const stall = (x, awn, label, keeper) => `
    <g transform="translate(${x} 150)">
      <rect x="-118" y="40" width="10" height="150" fill="#7a5233" stroke="#2b2b2b" stroke-width="2"/><rect x="108" y="40" width="10" height="150" fill="#7a5233" stroke="#2b2b2b" stroke-width="2"/>
      ${keeper}
      <rect x="-128" y="118" width="256" height="80" rx="6" fill="#8a5a3c" stroke="#2b2b2b" stroke-width="2.5"/>
      <path d="M-128 140h256M-128 165h256" stroke="#6f4429" stroke-width="2"/>
      <g fill="#a9b7c2" stroke="#2b2b2b" stroke-width="1.6">${[-96, -62, -28, 6].map((fx) => `<path d="M${fx} 112c10-9 24-9 30 0c-6 9-20 9-30 0zM${fx + 30} 112l8-6v12z"/>`).join('')}</g>
      <rect x="48" y="62" width="64" height="44" rx="4" fill="#23262b" stroke="#2b2b2b" stroke-width="2"/>
      <text x="80" y="92" text-anchor="middle" class="chalk" data-price="${label}">$${label}</text>
      <path d="M-138 0h276v34h-276z" fill="#fff" stroke="#2b2b2b" stroke-width="2.5"/>
      ${Array.from({ length: 6 }, (_, i) => `<rect x="${-138 + i * 46}" y="0" width="23" height="34" fill="${awn}"/>`).join('')}
      <path d="M-138 34${Array.from({ length: 12 }, () => 'a11.5 11.5 0 0 0 23 0').join('')}" fill="#fff" stroke="#2b2b2b" stroke-width="2.5"/>
      ${Array.from({ length: 6 }, (_, i) => `<path d="M${-138 + i * 46} 34a11.5 11.5 0 0 0 23 0z" fill="${awn}"/>`).join('')}
    </g>`;
  const ming = `<g><circle cx="-50" cy="70" r="17" fill="#f2d3b5" stroke="#2b2b2b" stroke-width="2"/><path d="M-67 64c4-16 30-18 34 0c-10-5-24-5-34 0z" fill="#3a2a1f"/><circle cx="-56" cy="72" r="2" fill="#2b2b2b"/><circle cx="-44" cy="72" r="2" fill="#2b2b2b"/><path d="M-55 79q5 4 10 0" stroke="#2b2b2b" stroke-width="1.8" fill="none"/><rect x="-72" y="88" width="44" height="34" rx="10" fill="#5b7fb5" stroke="#2b2b2b" stroke-width="2"/><rect x="-60" y="92" width="20" height="30" fill="#f4f1e8" stroke="#2b2b2b" stroke-width="1.5"/></g>`;
  const tan = `<g><circle cx="-50" cy="70" r="17" fill="#e0b48f" stroke="#2b2b2b" stroke-width="2"/><path d="M-69 70c0-24 38-24 38 0c-4-10-34-10-38 0z" fill="#b3261e" stroke="#2b2b2b" stroke-width="2"/><circle cx="-56" cy="72" r="2" fill="#2b2b2b"/><circle cx="-44" cy="72" r="2" fill="#2b2b2b"/><path d="M-55 80q5 -3 10 0" stroke="#2b2b2b" stroke-width="1.8" fill="none"/><rect x="-72" y="88" width="44" height="34" rx="10" fill="#7aa66b" stroke="#2b2b2b" stroke-width="2"/></g>`;
  root.innerHTML = `
    <div class="fk-top"><span class="fk-tab">Story</span><span class="fk-tab on">Price lab</span><span class="fk-day">Day <b class="fk-d">1</b> of 4 · Coin jar <b class="fk-jar">$0</b></span></div>
    <div class="fk-scene">
      <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs><linearGradient id="fk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d8ee"/><stop offset="1" stop-color="#e6f3f6"/></linearGradient></defs>
        <rect width="800" height="400" fill="url(#fk-sky)"/>
        <circle cx="705" cy="62" r="34" fill="#f7d36b"/><circle cx="705" cy="62" r="46" fill="#f7d36b" opacity=".25"/>
        <g fill="#fff" class="fk-clouds"><g><ellipse cx="150" cy="70" rx="46" ry="16"/><ellipse cx="180" cy="60" rx="30" ry="18"/></g><g><ellipse cx="470" cy="48" rx="40" ry="13"/><ellipse cx="495" cy="40" rx="24" ry="14"/></g></g>
        <path d="M60 52l10-5 10 5M90 64l8-4 8 4" stroke="#3b3b3b" stroke-width="2" fill="none"/>
        <rect y="336" width="800" height="64" fill="#d8c7a3"/><path d="M0 336h800" stroke="#8a7656" stroke-width="2.5"/>
        ${stall(215, '#d9734e', '8', ming)}${stall(590, '#5b7fb5', '9', tan)}
        <text x="215" y="372" text-anchor="middle" class="fk-name">Ming</text><text x="590" y="372" text-anchor="middle" class="fk-name">Mrs. Tan</text>
        <g class="fk-walkers"></g><g class="fk-pops"></g>
      </svg>
    </div>
    <div class="fk-controls">
      <label class="fk-price" for="fk-range">Ming's price <b class="fk-pv">$8</b></label>
      <input id="fk-range" class="fk-range" type="range" min="4" max="16" step="0.5" value="8" aria-label="Ming's price per fish">
      <button class="fk-btn" type="button">Open the stall</button>
    </div>
    <div class="fk-note" aria-live="polite"><span class="fk-msg">Set a price, then open the stall. Each fish costs Ming $4. Mrs. Tan sells at $9 and has ${TSTOCK} fish.</span>
      <div class="fk-stats"><div>Sold<b class="fk-s">0</b></div><div>Revenue<b class="fk-r">$0</b></div><div>Cost<b class="fk-c">$0</b></div><div>Profit<b class="fk-p">$0</b></div></div></div>`;
  const svg = $('svg', root), wl = $('.fk-walkers', root), pops = $('.fk-pops', root), range = $('.fk-range', root), btn = $('.fk-btn', root);
  let day = 1, jar = 0, walkers = [], raf = 0, last = 0, running = false, visible = false, best = null;
  const sim = (p) => {
    let tanLeft = TSTOCK; return shoppers.map((s) => {
      if (p < TAN) return s.w >= p ? 'me' : 'none';
      if (p === TAN) return s.w < p ? 'none' : (s.o < 0.5 ? 'me' : (tanLeft-- > 0 ? 'rival' : 'me'));
      if (s.w >= TAN && tanLeft > 0) { tanLeft--; return 'rival'; }
      return s.w >= p ? 'me' : 'none';
    });
  };
  const setPrice = () => { const p = +range.value; $('.fk-pv', root).textContent = money(p); svg.querySelector('[data-price="8"]').textContent = money(p); };
  range.addEventListener('input', setPrice);
  const person = (i) => {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = `<g class="b"><circle cx="0" cy="-58" r="9" fill="${SKINS[(i * 7) % 6]}" stroke="#2b2b2b" stroke-width="1.8"/><rect x="-9" y="-48" width="18" height="26" rx="7" fill="${SHIRTS[(i * 3) % 7]}" stroke="#2b2b2b" stroke-width="1.8"/></g><line class="l1" x1="-3" y1="-24" x2="-4" y2="0" stroke="#2b2b2b" stroke-width="3.4" stroke-linecap="round"/><line class="l2" x1="3" y1="-24" x2="4" y2="0" stroke="#2b2b2b" stroke-width="3.4" stroke-linecap="round"/>`;
    return g;
  };
  const pop = (x, text, cls) => { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', x); t.setAttribute('y', 250); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', cls); t.textContent = text; pops.appendChild(t); setTimeout(() => t.remove(), 1300); };
  const openDay = () => {
    if (running) return; running = true; btn.disabled = true;
    const p = +range.value, plan = sim(p);
    walkers.forEach((w) => w.g.remove());
    walkers = plan.map((kind, i) => { const g = person(i); wl.appendChild(g); return { g, kind, t: -i * 0.16, x: -30, done: false, back: false }; });
    const sold = plan.filter((k) => k === 'me').length, rival = plan.filter((k) => k === 'rival').length, left = plan.filter((k) => k === 'none').length;
    const profit = sold * (p - COST);
    const finish = () => {
      running = false; btn.disabled = false; jar += profit; $('.fk-jar', root).textContent = money(jar);
      $('.fk-s', root).textContent = sold; $('.fk-r', root).textContent = money(sold * p); $('.fk-c', root).textContent = money(sold * COST); $('.fk-p', root).textContent = money(profit);
      if (!best || profit > best.profit) best = { p, profit };
      $('.fk-msg', root).textContent = `Day ${day}: Ming sold ${sold} at ${money(p)}. Mrs. Tan sold ${rival}. ${left} walked away. Best day so far: ${money(best.p)} for ${money(best.profit)} profit.`;
      day = day % 4 + 1; $('.fk-d', root).textContent = day; btn.textContent = day === 1 ? 'Start a new week' : 'Open the next day';
    };
    if (reduce) { walkers.forEach((w) => w.g.remove()); finish(); return; }
    walkers.finish = finish; last = 0; if (visible && !raf) raf = requestAnimationFrame(loop);
  };
  const target = (k) => (k === 'me' ? 215 : k === 'rival' ? 590 : 400);
  function loop(now) {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; let active = 0;
    for (const w of walkers) {
      w.t += dt; if (w.t < 0 || w.done) { if (w.t < 0) w.g.setAttribute('transform', 'translate(-60 336)'); if (!w.done) active++; continue; }
      active++;
      const speed = 300, tx = target(w.kind);
      if (!w.back) { w.x = Math.min(tx, w.x + speed * dt); if (w.x >= tx) { if (w.kind === 'none') { w.back = true; pop(400, 'too pricey!', 'fk-nope'); } else { w.done = true; w.g.remove(); if (w.kind === 'me') pop(215, '+' + money(+range.value), 'fk-coin'); continue; } } }
      else { w.x -= speed * dt; if (w.x < -40) { w.done = true; w.g.remove(); continue; } }
      const sw = Math.sin(w.t * 16) * 7;
      w.g.setAttribute('transform', `translate(${w.x.toFixed(1)} 336) scale(${w.back ? -1 : 1} 1)`);
      w.g.querySelector('.l1').setAttribute('x2', (-4 + sw).toFixed(1)); w.g.querySelector('.l2').setAttribute('x2', (4 - sw).toFixed(1));
      w.g.querySelector('.b').setAttribute('transform', `translate(0 ${(Math.abs(sw) / 7 * -1.5).toFixed(1)})`);
    }
    if (running && walkers.length && walkers.every((w) => w.done)) { walkers.finish(); }
    raf = active || running ? requestAnimationFrame(loop) : 0;
  }
  btn.addEventListener('click', openDay);
  onScreen(root, () => { visible = true; if (running && !raf) { last = 0; raf = requestAnimationFrame(loop); } }, () => { visible = false; cancelAnimationFrame(raf); raf = 0; });
  setPrice();
}

/* ============ Week 2: CardWise ============ */
function cardWise(root) {
  const m2 = (n) => '$' + n.toFixed(2);
  let capLeft = 20; // dollars of grocery spend still earning 5% this quarter
  const CARDS = [
    { n: 'Steady 2%', tone: '#2f5f63', rate: () => [[Infinity, 0.02]], why: () => '2% base cash back.' },
    { n: 'Everyday Rewards', tone: '#3c8d6e', rate: (c) => (c === 'Groceries' ? [[capLeft, 0.05], [Infinity, 0.01]] : c === 'Dining' ? [[Infinity, 0.03]] : [[Infinity, 0.01]]),
      why: (c) => (c === 'Groceries' ? `Uses eligible groceries rates, including 5%; capped spending falls back to the next eligible rate. ${m2(capLeft)} of 5% spend left this quarter.` : c === 'Dining' ? '3% on dining.' : '1% base cash back.') },
    { n: 'Quarterly Five', tone: '#b07a2a', rate: (c) => (c === 'Gas' ? [[Infinity, 0.05]] : [[Infinity, 0.01]]), why: (c) => (c === 'Gas' ? "5% in this quarter's category: gas." : '1% base cash back.') },
  ];
  const earn = (tiers, amt) => { let left = amt, back = 0; for (const [cap, r] of tiers) { const s = Math.min(left, cap); back += s * r; left -= s; if (left <= 0) break; } return back; };
  let cat = 'Groceries';
  root.innerHTML = `
    <aside class="ck-side"><div class="ck-logo"><i>c</i>CardWise</div>
      ${['Best Card', 'My Wallet', 'Offers', 'Activity', 'Analyzer'].map((n, i) => `<span class="ck-nav${i ? '' : ' on'}"><b aria-hidden="true">${['✦', '▭', '◇', '∿', '▥'][i]}</b>${n}</span>`).join('')}</aside>
    <div class="ck-main">
      <h4 class="ck-h">Which card should I use?</h4><p class="ck-sub">Compare a purchase. Recording it is optional.</p>
      <div class="ck-warn">1 card needs setup or a terms review before being included. <u>Review wallet</u></div>
      <div class="ck-form"><label>Amount ($)<input class="ck-amt" type="number" min="1" max="5000" value="100" inputmode="decimal"></label><label>Merchant (optional)<input type="text" placeholder="e.g. Safeway"></label></div>
      <div class="ck-cat-l">Category</div><div class="ck-chips">${['Groceries', 'Dining', 'Gas', 'More categories'].map((c) => `<button type="button" class="ck-chip" aria-pressed="${c === cat}" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="ck-rec" aria-live="polite"></div>
      <div class="ck-all"><div class="ck-all-h">All eligible cards</div><div class="ck-list"></div></div>
      <div class="ck-toast" role="status"></div>
    </div>`;
  const rec = $('.ck-rec', root), list = $('.ck-list', root), amtEl = $('.ck-amt', root), toast = $('.ck-toast', root);
  const c2 = () => (cat === 'More categories' ? 'Other' : cat);
  const draw = (pop) => {
    const amt = Math.max(0, Math.min(5000, +amtEl.value || 0)), c = c2();
    const res = CARDS.map((k) => ({ ...k, back: earn(k.rate(c), amt) })).sort((a, b) => b.back - a.back);
    const top = res[0];
    rec.innerHTML = `<small>Recommended</small><b>Use ${top.n}</b><span>Estimated cash back <strong>${m2(top.back)}</strong></span><em>${top.why(c)}</em><button type="button" class="ck-record">Record this purchase</button><p>Assumes ${c.toLowerCase()}. Merchant coding and card exclusions may change the reward. Estimates exclude fees and interest.</p>`;
    if (pop) { rec.classList.remove('pop'); void rec.offsetWidth; rec.classList.add('pop'); }
    list.innerHTML = res.map((k) => `<details class="ck-card"><summary><i style="background:${k.tone}"></i><span><b>${k.n}</b><small>${k.why(c).split(';')[0]}</small></span><span class="ck-v"><b>${m2(k.back)}</b><small>${amt ? (k.back / amt * 100).toFixed(1).replace('.0', '') : 0}%</small></span></summary><p>How we calculated this: ${k.rate(c).map(([cap, r]) => (cap === Infinity ? `${r * 100}% on the rest` : `${r * 100}% on the next ${m2(cap)}`)).join(', ')}.</p></details>`).join('');
    $('.ck-record', root).addEventListener('click', () => {
      if (c === 'Groceries' && top.n === 'Everyday Rewards') capLeft = Math.max(0, capLeft - amt);
      else if (c === 'Groceries') capLeft = Math.max(0, capLeft - 0);
      toast.textContent = c === 'Groceries' ? `Recorded on ${top.n}. Everyday Rewards has ${m2(capLeft)} of 5% grocery spend left.` : `Recorded on ${top.n}.`;
      toast.classList.remove('show'); void toast.offsetWidth; toast.classList.add('show'); draw(true);
    });
  };
  $('.ck-chips', root).addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; root.querySelectorAll('.ck-chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(true); });
  amtEl.addEventListener('input', () => draw(false));
  draw(false);
}

/* ============ Week 5: The Moon Is Quietly on Strike ============ */
const MOON_EDITIONS = {
  1: { name: 'The first version', goal: 'One easy night', sunrise: 45, speed: 150,
       beats: [{ away: 4.2, warn: 1.4, watch: 1.0 }], stars: [], light: null,
       about: 'A re-creation of the first version AI built: one night, a slow astronomer, lots of time, nothing falling.' },
  2: { name: 'My revision', goal: 'Night 6 · Make a wish', sunrise: 14, speed: 165,
       beats: [{ away: 1.7, warn: 0.55, watch: 0.9 }, { away: 1.2, warn: 0.5, watch: 0, bluff: true }, { away: 1.9, warn: 0.5, watch: 1.1 }],
       stars: [{ t: 1.3, aim: 'ahead' }, { t: 3.5, aim: 'here' }, { t: 5.3, aim: 'ahead' }, { t: 7.4, aim: 'here' }, { t: 9.4, aim: 'ahead' }, { t: 11.2, aim: 'here' }],
       light: null,
       about: 'One of my eight nights. Falling stars mark where they land: some aim where you are, some where you’re going. The astronomer sometimes rings and doesn’t look.' },
};
function moonGame(root, v) {
  const E = MOON_EDITIONS[v], W = 1600, H = 900, X0 = 230, X1 = 1330;
  root.innerHTML = `
    <div class="mk-hud"><div class="mk-pill mk-clock"><span>Sunrise in</span><b class="mk-t">0:${String(E.sunrise).padStart(2, '0')}</b></div><div class="mk-pill mk-status away">Looking away</div><div class="mk-pill mk-deaths">☠ <b class="mk-d">0</b></div></div>
    <div class="mk-stage"><canvas aria-label="The Moon game, ${E.name}"></canvas>
      <div class="mk-card"><h4>The Moon Is Quietly on Strike</h4><p class="mk-goal">${E.name} · ${E.goal}</p><p>Hold to roll. Get to bed before sunrise without being seen moving. Get seen once and the night starts over.</p><p class="mk-sub">${E.about}</p><button type="button" class="mk-start">Start</button></div>
      <div class="mk-banner" hidden><b></b><span></span></div></div>
    <button type="button" class="mk-hold" disabled>Hold to roll<small>or hold Space</small></button>`;
  const cv = $('canvas', root), cx = cv.getContext('2d'), hold = $('.mk-hold', root), card = $('.mk-card', root), banner = $('.mk-banner', root), status = $('.mk-status', root);
  let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 120 }, () => ({ x: rnd() * W, y: rnd() * 560, r: rnd() * 2 + 0.6, p: rnd() * 6 }));
  const houses = []; for (let x = -20; x < W; ) { const w = 120 + rnd() * 140, top = 640 + rnd() * 110; houses.push({ x, w, top, roof: rnd() < 0.5, win: Array.from({ length: 6 }, () => rnd() < 0.45) }); x += w - 6; }
  const pathY = (x) => 360 - Math.sin(((x - X0) / (X1 - X0)) * Math.PI) * 120;
  let S, raf = 0, last = 0, visible = false, deaths = 0, scale = 1, holding = false, wantRun = false;
  const reset = () => { S = { mode: 'ready', x: X0, safe: X0, t: 0, time: E.sunrise, beat: 0, ph: 'away', pt: E.beats[0].away, fall: E.stars.map((s) => ({ ...s, state: 'wait' })), rot: 0, face: 'calm', flash: 0 }; };
  reset();
  const fit = () => { const d = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(); cv.width = r.width * d; cv.height = r.height * d; scale = cv.width / W; draw(); };
  new ResizeObserver(fit).observe(cv);
  const fmt = (s) => `0:${String(Math.max(0, Math.ceil(s))).padStart(2, '0')}`;
  const setStatus = () => { const map = { away: 'Looking away', warn: 'Ring ring!', watch: 'LOOKING' }; status.textContent = map[S.ph]; status.className = 'mk-pill mk-status ' + S.ph; };
  const show = (big, small, win) => { banner.hidden = false; banner.className = 'mk-banner' + (win ? ' win' : ''); banner.querySelector('b').textContent = big; banner.querySelector('span').textContent = small; };
  const die = (big, small) => { deaths++; $('.mk-d', root).textContent = deaths; S.mode = 'dead'; S.face = 'bonk'; S.flash = 0.5; status.textContent = big === 'SUNRISE' ? '☀ Sunrise' : '✖ ' + (big === 'BONK' ? 'Bonk!' : 'Spotted!'); status.className = 'mk-pill mk-status caught'; show(big, small + ' Press Hold to try again.'); };
  const lightX = (t) => { const L = E.light; return L.lo + (L.hi - L.lo) * (0.5 + 0.5 * Math.sin((t / L.period) * Math.PI * 2)); };
  function step(dt) {
    if (S.mode !== 'play') return;
    S.t += dt; S.time -= dt; S.flash = Math.max(0, S.flash - dt);
    S.pt -= dt;
    if (S.pt <= 0) {
      const b = E.beats[S.beat % E.beats.length];
      if (S.ph === 'away') { S.ph = 'warn'; S.pt = b.warn; }
      else if (S.ph === 'warn') { if (b.watch > 0) { S.ph = 'watch'; S.pt = b.watch; } else { S.ph = 'away'; S.beat++; S.pt = E.beats[S.beat % E.beats.length].away; } }
      else { S.ph = 'away'; S.safe = S.x; S.beat++; S.pt = E.beats[S.beat % E.beats.length].away; }
      setStatus();
    }
    const moving = holding;
    if (moving) { S.x = Math.min(X1, S.x + E.speed * dt); S.rot += dt * 4; S.face = 'roll'; } else S.face = 'calm';
    if (moving && S.ph === 'watch') return die('SPOTTED', 'He saw you move.');
    if (E.light && moving && Math.abs(S.x - lightX(S.t)) < 70) return die('SPOTTED', 'You moved inside the searchlight.');
    for (const f of S.fall) {
      if (f.state === 'wait' && S.t >= f.t) { f.state = 'warn'; f.x = Math.min(X1 - 40, f.aim === 'here' ? S.x : S.x + 170); f.w = 0.75; }
      else if (f.state === 'warn') { f.w -= dt; if (f.w <= 0) { f.state = 'fall'; f.y = -40; } }
      else if (f.state === 'fall') { f.y += 1500 * dt; if (f.y >= pathY(f.x)) { f.state = 'gone'; if (Math.abs(S.x - f.x) < 52) return die('BONK', 'Hit by a falling star.'); } }
    }
    if (S.time <= 0) return die('SUNRISE', 'The sun came up before you got to bed.');
    if (S.x >= X1) { S.mode = 'won'; S.face = 'sleep'; holding = false; status.textContent = '★ Tucked in'; status.className = 'mk-pill mk-status won'; show('TUCKED IN', `Made it with ${S.time.toFixed(1)} seconds to spare.${v === 1 ? ' Was it still fun the second time?' : ''} Press Hold to play again.`, true); }
    $('.mk-t', root).textContent = fmt(S.time); $('.mk-clock', root).classList.toggle('low', S.time < 4);
  }
  function draw() {
    if (!cv.width) return;
    cx.setTransform(scale, 0, 0, scale, 0, 0);
    const e = Math.max(0, Math.min(1, 1 - S.time / E.sunrise));
    const g = cx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgb(${6 + e * 40},${10 + e * 20},${28 + e * 50})`); g.addColorStop(0.75, `rgb(${30 + e * 150},${27 + e * 60},${74 + e * 10})`); g.addColorStop(1, `rgb(${45 + e * 190},${35 + e * 95},${80 - e * 10})`);
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    const now = performance.now() / 1000;
    for (const s of stars) { cx.globalAlpha = (0.45 + 0.4 * Math.sin(now * 1.3 + s.p)) * (1 - e * 0.7); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 7); cx.fill(); }
    cx.globalAlpha = 1;
    // path
    cx.setLineDash([10, 16]); cx.strokeStyle = 'rgba(170,179,214,.35)'; cx.lineWidth = 4; cx.beginPath(); for (let x = X0; x <= X1; x += 20) cx.lineTo(x, pathY(x)); cx.stroke(); cx.setLineDash([]);
    // searchlight cone (behind the Moon)
    if (E.light && S.mode !== 'ready') { const lx = lightX(S.t); cx.fillStyle = 'rgba(255,240,190,.13)'; cx.beginPath(); cx.moveTo(E.light.base, 700); cx.lineTo(lx - 70, pathY(lx) - 60); cx.lineTo(lx + 70, pathY(lx) - 60); cx.closePath(); cx.fill(); cx.fillStyle = 'rgba(255,240,190,.22)'; cx.beginPath(); cx.ellipse(lx, pathY(lx), 70, 26, 0, 0, 7); cx.fill(); }
    // houses
    for (const hs of houses) {
      cx.fillStyle = '#120d22'; cx.beginPath(); cx.moveTo(hs.x, H); cx.lineTo(hs.x, hs.top); if (hs.roof) cx.lineTo(hs.x + hs.w / 2, hs.top - 50); cx.lineTo(hs.x + hs.w, hs.top); cx.lineTo(hs.x + hs.w, H); cx.fill();
      cx.fillStyle = `rgba(230,180,90,${0.85 - e * 0.4})`; hs.win.forEach((on, i) => { if (on) cx.fillRect(hs.x + 24 + (i % 3) * 34, hs.top + 34 + Math.floor(i / 3) * 52, 18, 24); });
    }
    if (E.light) { cx.fillStyle = '#2a2140'; cx.fillRect(E.light.base - 16, 690, 32, 24); }
    // astronomer with telescope
    cx.save(); cx.translate(120, 676); cx.fillStyle = '#2b2346'; cx.beginPath(); cx.arc(0, -70, 18, 0, 7); cx.fill(); cx.fillRect(-18, -52, 36, 56);
    cx.strokeStyle = '#8d82ad'; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(40, 8); cx.lineTo(60, -40); cx.lineTo(80, 8); cx.stroke();
    cx.strokeStyle = '#a39ac0'; cx.lineWidth = 20; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(30, -48); cx.lineTo(120, -96); cx.stroke();
    const lit = S.ph === 'watch' || (S.ph === 'warn' && Math.floor(now * 8) % 2);
    cx.fillStyle = lit ? '#ffe39a' : '#4a4168'; cx.beginPath(); cx.arc(124, -98, 13, 0, 7); cx.fill(); cx.restore();
    if (S.ph === 'watch' && S.mode === 'play') { cx.fillStyle = 'rgba(255,227,154,.10)'; cx.beginPath(); cx.moveTo(244, 578); cx.lineTo(W, 60); cx.lineTo(W, 620); cx.fill(); }
    // bed on a cloud
    cx.save(); cx.translate(1440, 380); cx.fillStyle = '#8d82ad'; [[-60, 30, 44], [0, 10, 58], [70, 30, 46], [10, 44, 70]].forEach(([a, b, r]) => { cx.beginPath(); cx.arc(a, b, r, 0, 7); cx.fill(); });
    cx.fillStyle = '#ece6f7'; cx.beginPath(); cx.roundRect(-96, -26, 70, 40, 14); cx.fill();
    cx.fillStyle = '#5e5490'; cx.beginPath(); cx.roundRect(-30, -24, 140, 46, 14); cx.fill(); cx.strokeStyle = '#7d72ad'; cx.lineWidth = 4; for (let k = -10; k < 110; k += 24) { cx.beginPath(); cx.moveTo(k, -24); cx.lineTo(k, 22); cx.stroke(); }
    cx.restore();
    // falling stars
    for (const f of S.fall) {
      if (f.state === 'warn' || f.state === 'fall') { cx.strokeStyle = '#ff9a8a'; cx.lineWidth = 6; const y = pathY(f.x) + 62; cx.beginPath(); cx.moveTo(f.x - 14, y - 14); cx.lineTo(f.x + 14, y + 14); cx.moveTo(f.x + 14, y - 14); cx.lineTo(f.x - 14, y + 14); cx.stroke(); }
      if (f.state === 'fall') { const gr = cx.createLinearGradient(f.x, f.y - 160, f.x, f.y); gr.addColorStop(0, 'rgba(255,227,154,0)'); gr.addColorStop(1, '#ffe39a'); cx.strokeStyle = gr; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(f.x, f.y - 160); cx.lineTo(f.x, f.y); cx.stroke(); cx.fillStyle = '#fff6c9'; cx.beginPath(); cx.arc(f.x, f.y, 12, 0, 7); cx.fill(); }
    }
    // the Moon
    const mx = S.x, my = pathY(S.x), R = 46;
    const glow = cx.createRadialGradient(mx, my, R * 0.6, mx, my, R * 2.6); glow.addColorStop(0, 'rgba(255,227,154,.35)'); glow.addColorStop(1, 'rgba(255,227,154,0)'); cx.fillStyle = glow; cx.beginPath(); cx.arc(mx, my, R * 2.6, 0, 7); cx.fill();
    cx.save(); cx.translate(mx, my); cx.rotate(S.face === 'roll' ? S.rot : 0);
    cx.fillStyle = S.flash > 0 ? '#ff9a8a' : '#f2cf6b'; cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.fill();
    cx.fillStyle = 'rgba(217,173,69,.55)'; [[-16, -18, 8], [18, 14, 10], [-4, 22, 5]].forEach(([a, b, r]) => { cx.beginPath(); cx.arc(a, b, r, 0, 7); cx.fill(); });
    cx.restore();
    cx.strokeStyle = '#4a3714'; cx.fillStyle = '#4a3714'; cx.lineWidth = 4; cx.lineCap = 'round';
    if (S.face === 'roll' || S.face === 'sleep') { cx.beginPath(); cx.arc(mx - 15, my - 4, 7, 0.15 * Math.PI, 0.85 * Math.PI); cx.moveTo(mx + 22, my - 2); cx.arc(mx + 15, my - 4, 7, 0.15 * Math.PI, 0.85 * Math.PI); cx.stroke(); }
    else if (S.face === 'bonk') { cx.beginPath(); [[-15, -4], [15, -4]].forEach(([a, b]) => { cx.moveTo(mx + a - 6, my + b - 6); cx.lineTo(mx + a + 6, my + b + 6); cx.moveTo(mx + a + 6, my + b - 6); cx.lineTo(mx + a - 6, my + b + 6); }); cx.stroke(); }
    else { cx.beginPath(); cx.moveTo(mx - 22, my - 6); cx.lineTo(mx - 8, my - 6); cx.moveTo(mx + 8, my - 6); cx.lineTo(mx + 22, my - 6); cx.stroke(); }
    cx.beginPath(); if (S.face === 'bonk') cx.arc(mx, my + 18, 7, 0, 7); else { cx.moveTo(mx - 8, my + 16); cx.lineTo(mx + 8, my + 16); } cx.stroke();
    if (S.face === 'sleep') { cx.fillStyle = '#efe7ff'; cx.font = '700 34px system-ui'; cx.fillText('z z', mx + 40, my - 50); }
    // safe mark
    cx.fillStyle = 'rgba(255,154,138,.6)'; cx.fillRect(S.safe - 2, pathY(S.safe) + 56, 4, 18);
  }
  function loop(now) { const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; step(dt); draw(); raf = visible ? requestAnimationFrame(loop) : 0; }
  const begin = () => { card.hidden = true; banner.hidden = true; reset(); S.mode = 'play'; hold.disabled = false; setStatus(); $('.mk-t', root).textContent = fmt(S.time); hold.focus({ preventScroll: true }); };
  $('.mk-start', root).addEventListener('click', begin);
  const press = (e) => { if (e) e.preventDefault(); if (S.mode === 'dead' || S.mode === 'won') { begin(); return; } if (S.mode === 'play') holding = true; };
  const release = () => { holding = false; };
  hold.addEventListener('pointerdown', press); ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => hold.addEventListener(t, release));
  hold.addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.repeat) press(e); }); hold.addEventListener('keyup', (e) => { if (e.code === 'Space') release(); });
  document.addEventListener('keydown', (e) => { if (e.code !== 'Space' || e.repeat || root.hidden || S.mode !== 'play' || !visible || e.target.closest('input,textarea,button')) return; e.preventDefault(); holding = true; });
  document.addEventListener('keyup', (e) => { if (e.code === 'Space') holding = false; });
  hold.addEventListener('blur', release);
  onScreen(root, () => { visible = true; if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }, () => { visible = false; holding = false; });
  root._pause = () => { holding = false; if (S.mode === 'play') { S.mode = 'ready'; card.hidden = false; hold.disabled = true; } };
}

/* ============ Week 6: The Vanishing ============ */
function vanishing(root) {
  const RANKS = ['J', 'Q', 'K'], SUITS = [['♠', 0], ['♥', 1], ['♦', 1], ['♣', 0]];
  const ALL = []; RANKS.forEach((r) => SUITS.forEach(([s, red]) => ALL.push({ r, s, red })));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const face = (c, i, n) => `<div class="vk-card${c.red ? ' red' : ''}" style="--k:${i - (n - 1) / 2};--d:${i * 70}ms" role="img" aria-label="${c.r} of ${({ '♠': 'spades', '♥': 'hearts', '♦': 'diamonds', '♣': 'clubs' })[c.s]}"><span class="tl">${c.r}<i>${c.s}</i></span><span class="mid">${c.r}<i>${c.s}</i></span><span class="br">${c.r}<i>${c.s}</i></span></div>`;
  const eye = `<svg viewBox="0 0 240 140" aria-hidden="true"><defs><radialGradient id="vk-iris"><stop offset="0" stop-color="#fff2c9"/><stop offset=".45" stop-color="#e8c78e"/><stop offset="1" stop-color="#8a6534"/></radialGradient></defs><path d="M10 70C50 12 190 12 230 70C190 128 50 128 10 70Z" fill="#1b1d2a" stroke="#e8c78e" stroke-width="2.5"/><g class="vk-iris"><circle cx="120" cy="70" r="40" fill="url(#vk-iris)"/><circle cx="120" cy="70" r="15" fill="#0d0f17"/><circle cx="108" cy="58" r="6" fill="#fff" opacity=".8"/></g></svg>`;
  let set, rest, taps = 0;
  root.addEventListener('pointermove', (e) => { const r = root.getBoundingClientRect(); root.style.setProperty('--mx', `${e.clientX - r.left}px`); root.style.setProperty('--my', `${e.clientY - r.top}px`); });
  const act1 = () => {
    const sh = shuffle(ALL.slice()); set = sh.slice(0, 6); rest = sh.slice(6, 11); taps = 0;
    root.innerHTML = `<div class="vk-in"><p class="vk-eyebrow"><span></span>ACT I · THE CHOICE<span></span></p><h4>Choose one. Don’t touch it.</h4><p class="vk-say">Pick any of these six cards in your mind. Remember it well. You’ll need its name.</p><div class="vk-fan">${set.map((c, i) => face(c, i, 6)).join('')}</div><button type="button" class="vk-btn">I’ve chosen my card <span aria-hidden="true">→</span></button></div>`;
    $('.vk-btn', root).addEventListener('click', act2);
  };
  const act2 = () => {
    root.innerHTML = `<div class="vk-in"><p class="vk-eyebrow"><span></span>ACT II · THE VANISH<span></span></p><p class="vk-say">Look into my eye. Tap it three times.</p><div class="vk-zone" data-taps="0"><div class="vk-orbit">${Array.from({ length: 6 }, (_, i) => `<i style="--a:${i * 60}deg"></i>`).join('')}</div><button type="button" class="vk-eye" aria-label="Tap the shadow's eye">${eye}</button></div><div class="vk-taps"><i></i><i></i><i></i></div></div>`;
    const btn = $('.vk-eye', root), zone = $('.vk-zone', root);
    btn.focus({ preventScroll: true });
    btn.addEventListener('click', () => {
      if (taps >= 3) return; taps++; zone.dataset.taps = taps; root.querySelectorAll('.vk-taps i').forEach((d, i) => d.classList.toggle('on', i < taps));
      btn.classList.remove('flare'); void btn.offsetWidth; btn.classList.add('flare');
      if (taps === 3) { setTimeout(() => btn.classList.add('closed'), 450); setTimeout(act3, 1100); }
    });
  };
  const act3 = () => {
    root.innerHTML = `<div class="vk-in"><p class="vk-eyebrow"><span></span>ACT III · THE PRESTIGE<span></span></p><h4>Your card is gone.</h4><p class="vk-line">I took it while you were looking into my eye. Look for it, if you like.</p><div class="vk-fan">${rest.map((c, i) => face(c, i, 5)).join('')}</div><button type="button" class="vk-btn">Make another vanish <span aria-hidden="true">↺</span></button></div>`;
    $('.vk-btn', root).addEventListener('click', act1);
    $('.vk-btn', root).focus({ preventScroll: true });
  };
  act1();
}

const run = (sel, fn, ...a) => { const el = document.querySelector(sel); if (el) try { fn(el, ...a); } catch (err) { console.error(err); } };
run('#lite-fish', fishMarket);
run('#lite-cardwise', cardWise);
document.querySelectorAll('.lite.mk[data-game]').forEach((el) => { try { moonGame(el, +el.dataset.game); } catch (err) { console.error(err); } });
run('#lite-vanishing', vanishing);
}
