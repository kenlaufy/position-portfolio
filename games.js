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
    <button type="button" class="mk-hold" disabled>Press Start to play<small>then hold to roll</small></button>`;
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
  const begin = () => { card.hidden = true; banner.hidden = true; reset(); S.mode = 'play'; hold.disabled = false; hold.innerHTML = 'Hold to roll<small>or focus here and hold Space</small>'; setStatus(); $('.mk-t', root).textContent = fmt(S.time); hold.focus({ preventScroll: true }); };
  $('.mk-start', root).addEventListener('click', begin);
  const press = (e) => { if (e) e.preventDefault(); if (S.mode === 'dead' || S.mode === 'won') { begin(); return; } if (S.mode === 'play') holding = true; };
  const release = () => { holding = false; };
  hold.addEventListener('pointerdown', press); ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => hold.addEventListener(t, release));
  hold.addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.repeat) press(e); }); hold.addEventListener('keyup', (e) => { if (e.code === 'Space') release(); });
  hold.addEventListener('blur', release);
  onScreen(root, () => { visible = true; if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }, () => { visible = false; holding = false; });
  root._pause = () => { holding = false; if (S.mode === 'play') { S.mode = 'ready'; card.hidden = false; hold.disabled = true; hold.innerHTML = 'Press Start to play<small>then hold to roll</small>'; } };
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
  const act1 = () => { root.dispatchEvent(new CustomEvent('vk:act', { detail: 1, bubbles: true }));
    const sh = shuffle(ALL.slice()); set = sh.slice(0, 6); rest = sh.slice(6, 11); taps = 0;
    root.innerHTML = `<div class="vk-in"><p class="vk-eyebrow"><span></span>ACT I · THE CHOICE<span></span></p><h4>Choose one. Don’t touch it.</h4><p class="vk-say">Pick any of these six cards in your mind. Remember it well. You’ll need its name.</p><div class="vk-fan">${set.map((c, i) => face(c, i, 6)).join('')}</div><button type="button" class="vk-btn">I’ve chosen my card <span aria-hidden="true">→</span></button></div>`;
    $('.vk-btn', root).addEventListener('click', act2);
  };
  const act2 = () => { root.dispatchEvent(new CustomEvent('vk:act', { detail: 2, bubbles: true }));
    root.innerHTML = `<div class="vk-in"><p class="vk-eyebrow"><span></span>ACT II · THE VANISH<span></span></p><p class="vk-say">Look into my eye. Tap it three times.</p><div class="vk-zone" data-taps="0"><div class="vk-orbit">${Array.from({ length: 6 }, (_, i) => `<i style="--a:${i * 60}deg"></i>`).join('')}</div><button type="button" class="vk-eye" aria-label="Tap the shadow's eye">${eye}</button></div><div class="vk-taps"><i></i><i></i><i></i></div></div>`;
    const btn = $('.vk-eye', root), zone = $('.vk-zone', root);
    btn.focus({ preventScroll: true });
    btn.addEventListener('click', () => {
      if (taps >= 3) return; taps++; zone.dataset.taps = taps; root.querySelectorAll('.vk-taps i').forEach((d, i) => d.classList.toggle('on', i < taps));
      btn.classList.remove('flare'); void btn.offsetWidth; btn.classList.add('flare');
      if (taps === 3) { setTimeout(() => btn.classList.add('closed'), 450); setTimeout(act3, 1100); }
    });
  };
  const act3 = () => { root.dispatchEvent(new CustomEvent('vk:act', { detail: 3, bubbles: true }));
    root.innerHTML = `<div class="vk-in"><p class="vk-eyebrow"><span></span>ACT III · THE PRESTIGE<span></span></p><h4>Your card is gone.</h4><p class="vk-line">I took it while you were looking into my eye. Look for it, if you like.</p><div class="vk-fan">${rest.map((c, i) => face(c, i, 5)).join('')}</div><button type="button" class="vk-btn">Make another vanish <span aria-hidden="true">↺</span></button></div>`;
    $('.vk-btn', root).addEventListener('click', act1);
    $('.vk-btn', root).focus({ preventScroll: true });
  };
  act1();
}

/* ============ Week 3: Neon Pop Mosaic ============ */
function mosaic(root) {
  const cv = root.querySelector('canvas'), cx = cv.getContext('2d');
  const C = 16, R = 12, PAL = ['#22d3ee', '#38bdf8', '#3b82f6', '#6366f1', '#a855f7', '#d946ef', '#ec4899', '#f472b6'];
  let W = 0, H = 0, raf = 0, last = 0, t = 0, visible = false, px = -1e9, py = -1e9;
  const cells = []; for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) cells.push({ i, j, shards: null });
  const rings = [], sparks = [];
  const fit = () => { const d = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  new ResizeObserver(() => { fit(); if (!raf) draw(); }).observe(cv); fit();
  const geo = () => { const s = Math.min(W / (C + 2.4), H / (R + 2.4)); return { s, ox: (W - s * C) / 2, oy: (H - s * R) / 2 }; };
  // a vertex of the bending fabric
  const V = (i, j, g) => {
    let x = g.ox + i * g.s, y = g.oy + j * g.s;
    x += Math.sin(t * 0.9 + j * 0.42 + i * 0.12) * g.s * 0.55;
    y += Math.cos(t * 0.75 + i * 0.36) * g.s * 0.45 + Math.sin(t * 1.15 + (i + j) * 0.24) * g.s * 0.35;
    const dx = x - px, dy = y - py, d2 = dx * dx + dy * dy, rr = (g.s * 3.2) ** 2;
    if (d2 < rr) { const k = (1 - d2 / rr) * 0.35; x += dx * k; y += dy * k; }   // gentle bulge under the pointer
    return [x, y];
  };
  const quad = (a, b, c, d) => { cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.lineTo(c[0], c[1]); cx.lineTo(d[0], d[1]); cx.closePath(); };
  const shrink = (pts, k) => { const mx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) / 4, my = (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) / 4; return pts.map(([x, y]) => [mx + (x - mx) * k, my + (y - my) * k]); };
  const colorOf = (c) => PAL[(Math.floor(c.i * 0.55 + c.j * 0.8 + t * 0.9 + Math.sin(c.i * 0.5 + t * 0.4) * 2) % PAL.length + PAL.length) % PAL.length];
  function draw() {
    cx.fillStyle = '#05040b'; cx.fillRect(0, 0, W, H);
    const g = geo(), vs = [];
    for (let j = 0; j <= R; j++) { const row = []; for (let i = 0; i <= C; i++) row.push(V(i, j, g)); vs.push(row); }
    for (const c of cells) {
      const a = vs[c.j][c.i], b = vs[c.j][c.i + 1], d = vs[c.j + 1][c.i], e = vs[c.j + 1][c.i + 1];
      const col = colorOf(c), slope = (d[1] - a[1]) / g.s - 1;               // how stretched the fabric is here
      if (!c.shards) {
        const q = shrink([a, b, e, d], 0.86);
        cx.fillStyle = col; quad(...q); cx.fill();
        cx.fillStyle = slope > 0 ? `rgba(255,255,255,${Math.min(0.28, slope * 0.5)})` : `rgba(0,0,0,${Math.min(0.45, -slope * 0.8)})`; cx.fill();
      } else {
        const m = (p, q2) => [(p[0] + q2[0]) / 2, (p[1] + q2[1]) / 2], ctr = m(a, e);
        const parts = [[a, m(a, b), ctr, m(a, d)], [m(a, b), b, m(b, e), ctr], [ctr, m(b, e), e, m(d, e)], [m(a, d), ctr, m(d, e), d]];
        parts.forEach((pt, k) => {
          const s = c.shards[k], q = shrink(pt, 0.8), mx = (q[0][0] + q[2][0]) / 2, my = (q[0][1] + q[2][1]) / 2;
          cx.save(); cx.translate(mx + s.x, my + s.y); cx.rotate(s.r); cx.translate(-mx, -my);
          cx.fillStyle = col; quad(...q); cx.fill(); cx.restore();
        });
      }
    }
    for (const r of rings) { cx.strokeStyle = `rgba(255,255,255,${r.a})`; cx.lineWidth = 2; cx.beginPath(); cx.arc(r.x, r.y, r.r, 0, 7); cx.stroke(); }
    for (const s of sparks) { cx.fillStyle = `rgba(255,${200 + s.h},${230},${s.a})`; cx.beginPath(); cx.arc(s.x, s.y, s.z, 0, 7); cx.fill(); }
  }
  function step(dt) {
    t += dt;
    for (const c of cells) if (c.shards) {
      let rest = true;
      for (const s of c.shards) {
        if (s.d > 0) { s.d -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; s.vx *= 0.94; s.vy *= 0.94; s.vy += 40 * dt; rest = false; }
        else { s.x *= 0.86; s.y *= 0.86; s.r *= 0.86; if (Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.r) > 0.6) rest = false; }
      }
      if (rest) c.shards = null;
    }
    for (let k = rings.length - 1; k >= 0; k--) { const r = rings[k]; r.r += 380 * dt; r.a -= 1.2 * dt; if (r.a <= 0) rings.splice(k, 1); }
    for (let k = sparks.length - 1; k >= 0; k--) { const s = sparks[k]; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 160 * dt; s.a -= 1.1 * dt; if (s.a <= 0) sparks.splice(k, 1); }
  }
  const burst = (x, y) => {
    const g = geo(), R2 = (g.s * 3.6) ** 2;
    cells.forEach((c) => {
      const cxp = g.ox + (c.i + 0.5) * g.s, cyp = g.oy + (c.j + 0.5) * g.s, dx = cxp - x, dy = cyp - y, d2 = dx * dx + dy * dy;
      if (d2 > R2) return;
      const d = Math.sqrt(d2) || 1, f = (1 - d2 / R2);
      c.shards = Array.from({ length: 4 }, (_, k) => ({ x: 0, y: 0, r: 0, vx: (dx / d) * (260 + 320 * f) + (Math.random() - 0.5) * 120, vy: (dy / d) * (260 + 320 * f) + (Math.random() - 0.5) * 120 - 60, vr: (Math.random() - 0.5) * 9, d: 0.32 + (1 - f) * 0.25 + d / (g.s * 3.6) * 0.5 + k * 0.03 }));
    });
    rings.push({ x, y, r: 6, a: 0.9 }, { x, y, r: 0, a: 0.6 });
    for (let k = 0; k < 26; k++) { const a = Math.random() * 7, v = 120 + Math.random() * 260; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 1, z: 1 + Math.random() * 2.2, h: Math.floor(Math.random() * 55) }); }
  };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const told = () => root.dispatchEvent(new CustomEvent('mos:burst', { bubbles: true }));
  cv.addEventListener('pointerdown', (e) => { const [x, y] = pos(e); burst(x, y); root.classList.add('played'); told(); });
  cv.addEventListener('pointermove', (e) => { [px, py] = pos(e); });
  cv.addEventListener('pointerleave', () => { px = py = -1e9; });
  root.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); burst(W / 2, H / 2); told(); } });
  const loop = (now) => { const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; if (!reduce) step(dt); else { step(0.5); } draw(); raf = visible ? requestAnimationFrame(loop) : 0; };
  onScreen(root, () => { visible = true; if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }, () => { visible = false; });
  draw();
}

const run = (sel, fn, ...a) => { const el = document.querySelector(sel); if (el) try { fn(el, ...a); } catch (err) { console.error(err); } };
run('#mos', mosaic);
document.querySelectorAll('.lite.mk[data-game]').forEach((el) => { try { moonGame(el, +el.dataset.game); } catch (err) { console.error(err); } });
run('#lite-vanishing', vanishing);
}

