'use strict';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function initNavigation() {
  const menu = document.querySelector('.chapter-menu');
  const summary = menu.querySelector('summary');
  const links = [...menu.querySelectorAll('a')];
  const sections = [...document.querySelectorAll('[data-location]')];
  const progress = document.querySelector('.reading-progress');
  const location = document.querySelector('.location-text');
  const dial = document.querySelector('.phase-dial');
  let previousSection;
  let pending = false;

  function update() {
    pending = false;
    const mark = Math.min(220, window.innerHeight * 0.34);
    const current = sections.filter(section => section.getBoundingClientRect().top <= mark).pop();
    if (current !== previousSection) {
      location.textContent = current ? current.dataset.location : '';
      dial.style.setProperty('--phase', String((sections.indexOf(current) + 1) / sections.length));
      links.forEach(link => {
        if (current && link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      previousSection = current;
    }
    const length = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, window.scrollY / (length || 1))) + ')';
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }
  links.forEach(link => link.addEventListener('click', () => {
    menu.open = false;
    const target = document.getElementById(link.hash.slice(1));
    if (target) {
      target.tabIndex = -1;
      target.focus({preventScroll: true});
    }
  }));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      summary.focus();
    }
  });
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  document.fonts.ready.then(schedule);
  new ResizeObserver(schedule).observe(document.body);
  update();
}

function initMosaic() {
  const button = document.querySelector('#mos');
  const canvas = button.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  const tiles = [];
  const columns = 24;
  const rows = 17;
  const colors = ['#22d3ee','#38bdf8','#3b82f6','#6366f1','#8b5cf6','#c026d3','#ec4899'];
  let width = 0;
  let height = 0;
  let frame = 0;
  let visible = false;
  let elapsed = 0;
  let previous = 0;
  let accent = 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) tiles.push({row, col, x:0, y:0, vx:0, vy:0});
  }
  function position(tile, size) {
    return {
      x: (width - columns * size) / 2 + size * (tile.col + .5 + .38 * Math.sin(tile.row * .46 + elapsed)),
      y: (height - rows * size) / 2 + size * (tile.row + .5 + .32 * Math.cos(tile.col * .39 + elapsed))
    };
  }
  function paint() {
    context.fillStyle = '#05040b';
    context.fillRect(0, 0, width, height);
    const size = Math.min(width / (columns + 3), height / (rows + 3));
    for (const tile of tiles) {
      const origin = position(tile, size);
      const radius = Math.hypot((tile.col - 11.5) * .9, tile.row - 8);
      const phase = Math.cos(radius * .58 - elapsed + Math.sin(tile.col * .34) * .9);
      const color = (Math.round((phase + 1) * 3) + accent) % colors.length;
      const side = size * (.64 + .14 * Math.sin(tile.col * .5 + tile.row * .37));
      context.save();
      context.translate(origin.x + tile.x, origin.y + tile.y);
      context.rotate(.17 * Math.sin(radius + elapsed) + tile.x * .006);
      context.fillStyle = colors[color];
      context.fillRect(-side / 2, -side / 2, side, side);
      context.restore();
    }
  }
  function tick(now) {
    const step = Math.min(2, (now - (previous || now)) / 16.67);
    previous = now;
    elapsed += step * .0045;
    for (const tile of tiles) {
      tile.vx = (tile.vx - tile.x * .032 * step) * Math.pow(.9, step);
      tile.vy = (tile.vy - tile.y * .032 * step) * Math.pow(.9, step);
      tile.x += tile.vx * step;
      tile.y += tile.vy * step;
    }
    paint();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (visible && !document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(tick);
    else paint();
  }
  function fit() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr,0,0,dpr,0,0);
    paint();
  }
  button.addEventListener('click', event => {
    if (reducedMotion.matches) {
      accent = (accent + 1) % colors.length;
      paint();
      return;
    }
    const bounds = canvas.getBoundingClientRect();
    const x = event.detail ? event.clientX - bounds.left : width / 2;
    const y = event.detail ? event.clientY - bounds.top : height / 2;
    const size = Math.min(width / (columns + 3), height / (rows + 3));
    for (const tile of tiles) {
      const origin = position(tile, size);
      const dx = origin.x - x, dy = origin.y - y;
      const distance = Math.hypot(dx, dy);
      const power = Math.max(0, size * 6.5 - distance) * .26;
      tile.vx += power * dx / (distance || 1);
      tile.vy += power * dy / (distance || 1);
    }
  });
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; sync();}).observe(button);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
}

const editions = {
  1: {seconds:60, speed:.12, away:[3.2,4.6], warning:1.3, watching:1.1, starInterval:0,
      caption:'The first version: one night, 45 seconds, a slow astronomer, nothing falling.'},
  2: {seconds:26, speed:.14, away:[1,2.2], warning:.5, watching:1.2, starInterval:1.6,
      caption:'My revision: eight nights. Falling stars, searchlights, an astronomer who bluffs, and about 12 seconds a night.'}
};

function makeMoonGame(stage, rules) {
  stage.innerHTML = `<canvas aria-hidden="true"></canvas>
    <div class="hud"><span class="timer"></span><span class="watch" aria-live="polite"></span><span class="bonks"></span></div>
    <button class="pause-game" type="button" hidden>Pause</button>
    <button class="hold" type="button" aria-label="Hold Space, Enter, or this button to roll. Release to freeze.">Hold to roll</button>
    <div class="banner" hidden><div><h4></h4><p></p><button type="button">Play again</button></div></div>`;
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const hold = stage.querySelector('.hold');
  const pause = stage.querySelector('.pause-game');
  const timer = stage.querySelector('.timer');
  const watch = stage.querySelector('.watch');
  const bonks = stage.querySelector('.bonks');
  const banner = stage.querySelector('.banner');
  const retry = banner.querySelector('button');
  let game, width, height, frame = 0, previous = 0;
  const awayTime = () => rules.away[0] + Math.random() * (rules.away[1] - rules.away[0]);
  const arcY = x => height * (.57 - Math.sin(x * Math.PI) * .25);
  const arcX = x => width * (.12 + .74 * x);

  function reset() {
    game = {x:0, safe:0, left:rules.seconds, phase:'away', until:awayTime(), held:false, playing:false, started:false,
      hits:0, flash:0, stars:[], nextStar:rules.starInterval, over:false};
    banner.hidden = true;
    hold.hidden = false;
    pause.hidden = true;
    updateHud();
    draw();
  }
  function updateHud() {
    const message = game.started && !game.playing && !game.over ? 'Paused' :
      {away:'Looking away', warn:'Turning…', look:'Freeze!'}[game.phase];
    if (watch.textContent !== message) watch.textContent = message;
    watch.classList.toggle('warn', game.playing && game.phase !== 'away');
    const remaining = Math.ceil(Math.max(0, game.left)) + 's';
    if (timer.textContent !== remaining) timer.textContent = remaining;
    bonks.textContent = 'Bonks ' + game.hits;
    pause.hidden = !game.playing;
  }
  function draw() {
    if (!ctx || !width || !height) return;
    const dawn = 1 - game.left / rules.seconds;
    const sky = ctx.createLinearGradient(0,0,0,height);
    sky.addColorStop(0,'#15182f');
    sky.addColorStop(.7, 'hsl(' + (251 - 145*dawn) + ' 22% ' + (28 + 18*dawn) + '%)');
    sky.addColorStop(1,'#987275');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,width,height);
    for (let i=0; i<58; i++) {
      const x = ((i * 73.75 + 13) % 101) / 101 * width;
      const y = ((i * i * 11.4 + 3) % 89) / 90 * height * .68;
      ctx.fillStyle = i % 4 ? '#ada5bc' : '#f2d69f';
      ctx.fillRect(x,y,i % 5 ? 1.3 : 2.1,i % 5 ? 1.3 : 2.1);
    }
    // Two layers of pitched roofs keep the moving Moon in silhouette.
    for (let layer=0; layer<2; layer++) {
      const size = width / (layer ? 9 : 16);
      for (let i=-1; i<width/size+1; i++) {
        const x = i * size + layer * size * .23;
        const y = height * (.78 + layer * .085 + .038 * Math.sin(i * 6.7));
        ctx.fillStyle = layer ? '#1b1928' : '#383244';
        ctx.beginPath();
        ctx.moveTo(x,height);ctx.lineTo(x,y);ctx.lineTo(x+size*.52,y-size*.23);
        ctx.lineTo(x+size,y);ctx.lineTo(x+size,height);ctx.fill();
        ctx.fillRect(x+size*.73,y-size*.21,size*.07,size*.2);
        if ((i+layer)%3 !== 0) {
          ctx.fillStyle = layer ? '#c99767' : '#9f7b70';
          ctx.fillRect(x+size*.45,y+5,Math.max(2,size*.04),Math.max(3,size*.06));
        }
      }
    }
    ctx.strokeStyle='#d5bc8b8c';ctx.lineWidth=1;ctx.setLineDash([3,6]);
    ctx.beginPath();
    for(let i=0;i<=50;i++) ctx.lineTo(arcX(i/50),arcY(i/50));
    ctx.stroke();ctx.setLineDash([]);
    const r = Math.max(13, Math.min(width,height)*.061);
    const bedX=arcX(1), bedY=arcY(1)+r*.5;
    ctx.fillStyle='#a598b5';ctx.beginPath();ctx.ellipse(bedX,bedY+r*.7,r*2,r*.56,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#cfacca';ctx.fillRect(bedX-r*1.4,bedY-r*.24,r*2.6,r*.64);
    ctx.fillStyle='#f5e3c5';ctx.fillRect(bedX-r*1.52,bedY-r*.37,r*.8,r*.43);
    // The telescope position and pointing direction agree with the hazard.
    const tx = width*.07, ty = height*.74;
    ctx.lineCap='round';ctx.strokeStyle='#af9787';ctx.lineWidth=2.5;
    ctx.beginPath();ctx.moveTo(tx-8,ty+16);ctx.lineTo(tx,ty-1);ctx.lineTo(tx+10,ty+16);ctx.stroke();
    ctx.strokeStyle='#d4b583';ctx.lineWidth=7;
    ctx.beginPath();ctx.moveTo(tx-8,ty+3);ctx.lineTo(tx+18,ty-10);ctx.stroke();
    if (game.phase!=='away') {
      ctx.fillStyle=game.phase==='look'?'#f4ca6f42':'#e8b972aa';
      ctx.beginPath();ctx.moveTo(tx+20,ty-11);
      if (game.phase==='look') {ctx.lineTo(width,height*.03);ctx.lineTo(width,height*.65);}
      else {ctx.arc(tx+20,ty-11,5,0,Math.PI*2);}
      ctx.fill();
    }
    for (const star of game.stars) {
      const x=arcX(star.x), y=Math.min(1,star.age)*arcY(star.x);
      ctx.strokeStyle='#ffe1a4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-5,y-16);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillStyle='#ffe1a4';ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();
    }
    const x=arcX(game.x), y=arcY(game.x);
    ctx.save();ctx.translate(x,y);ctx.rotate(game.x*2*Math.PI);
    ctx.fillStyle=game.flash>0?'#efaa87':'#f4d58e';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#c59e60';ctx.beginPath();ctx.arc(-r*.46,-r*.42,r*.16,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#503d32';ctx.lineWidth=1.8;
    for (const side of [-1,1]) {ctx.beginPath();ctx.arc(side*r*.3,-r*.08,r*.12,0,Math.PI);ctx.stroke();}
    ctx.beginPath();ctx.arc(0,r*.18,r*.18,.2,Math.PI-.2);ctx.stroke();ctx.restore();
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame=0;previous=0;
    game.held=false;game.playing=false;
    updateHud();
  }
  function finish(won) {
    game.over=true;
    stop();
    hold.hidden=true;
    banner.querySelector('h4').textContent=won?'Made it to bed.':'Sunrise!';
    banner.querySelector('p').textContent=won?'Time left: '+Math.ceil(game.left)+'s. Bonks: '+game.hits+'.':'Daylight caught the Moon before it reached bed.';
    banner.hidden=false;
    retry.focus({preventScroll:true});
  }
  function collision() {
    game.x=game.safe;
    game.hits++;
    game.flash=.5;
    game.held=false;
  }
  function tick(now) {
    if (!game.playing) return;
    const dt=Math.min(.06,(now-(previous||now))/1000);
    previous=now;
    game.left-=dt;game.until-=dt;game.flash=Math.max(0,game.flash-dt);
    if (game.until<=0) {
      if (game.phase==='away') {game.phase='warn';game.until=rules.warning;}
      else if (game.phase==='warn') {game.phase='look';game.until=rules.watching;}
      else {game.phase='away';game.until=awayTime();game.safe=game.x;}
    }
    if (game.held) {
      if (game.phase==='look') collision();
      else game.x=Math.min(1,game.x+rules.speed*dt);
    }
    if (rules.starInterval) {
      game.nextStar-=dt;
      if (game.nextStar<=0) {
        game.stars.push({x:Math.min(.97,game.x+.06+Math.random()*.16),age:0,hit:false});
        game.nextStar=rules.starInterval*(.7+Math.random()*.6);
      }
      for (const star of game.stars) {
        star.age+=dt/1.1;
        if (star.age>=1 && !star.hit) {
          star.hit=true;
          if (Math.abs(star.x-game.x)<.045) collision();
        }
      }
      game.stars=game.stars.filter(star=>star.age<1.2);
    }
    draw();
    if (game.x>=1 || game.left<=0) {finish(game.x>=1);return;}
    updateHud();
    frame=requestAnimationFrame(tick);
  }
  function roll() {
    if (game.over || stage.hidden || document.hidden) return;
    game.held=true;
    if (game.playing) return;
    game.playing=true;game.started=true;previous=0;
    updateHud();
    frame=requestAnimationFrame(tick);
  }
  hold.addEventListener('pointerdown',event=>{
    if (event.button!==0) return;
    hold.setPointerCapture(event.pointerId);
    roll();
  });
  ['pointerup','pointercancel','lostpointercapture','blur'].forEach(type=>hold.addEventListener(type,()=>{game.held=false;}));
  hold.addEventListener('keydown',event=>{
    if (event.code==='Space' || event.key==='Enter') {event.preventDefault();if (!event.repeat) roll();}
  });
  hold.addEventListener('keyup',event=>{
    if (event.code==='Space' || event.key==='Enter') {event.preventDefault();game.held=false;}
  });
  // Assistive technology can activate a button without dispatching a held key.
  hold.addEventListener('click',event=>{
    if (event.detail===0 && !game.held && !game.over) {
      roll();
      setTimeout(()=>{game.held=false;},350);
    }
  });
  pause.addEventListener('click',()=>{stop();hold.focus({preventScroll:true});});
  retry.addEventListener('click',()=>{reset();hold.focus({preventScroll:true});});
  new ResizeObserver(()=>{
    width=canvas.clientWidth;height=canvas.clientHeight;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    if(ctx) ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) stop();
  }).observe(stage);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();});
  window.addEventListener('blur',stop);
  reset();
  return stop;
}

function initPlaytest() {
  const stages = [...document.querySelectorAll('[data-game]')];
  const buttons = [...document.querySelectorAll('[data-version]')];
  const note = document.querySelector('#version-note');
  const pause = stages.map(stage => () => { const f = stage.querySelector('iframe'); if (f) { f.remove(); stage.classList.remove('live'); } });
  const verdict = document.querySelector('.verdict');
  const responses = {
    original: 'You chose the original. I wanted more pressure. What did the extra time give you?',
    revision: 'I preferred the revision too. What made the difference for you: the falling stars, the shorter clock, or the timing of a release?',
    neither: 'What would you change to make one more round worth playing? That was the question I had to answer as the maker.'
  };
  verdict.hidden = false;
  verdict.addEventListener('change', event => {
    verdict.querySelector('.verdict-response').textContent = responses[event.target.value];
  });
  buttons.forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const version = button.dataset.version;
    stages.forEach((stage,index) => {
      pause[index]();
      stage.hidden = stage.dataset.game !== version;
    });
    buttons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    note.textContent = editions[version].caption;
  }));
}
initNavigation();
initMosaic();
initPlaytest();
