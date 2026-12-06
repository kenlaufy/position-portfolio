'use strict';
/* Embedded real projects: a cover image first, the live project loads on click. */
{
  const load = box => {
    if (box.querySelector('iframe')) return;
    const frame = document.createElement('iframe');
    frame.src = box.dataset.src;
    frame.title = box.dataset.title || 'Embedded project';
    frame.allow = 'autoplay; fullscreen';
    frame.setAttribute('allowfullscreen', '');
    box.appendChild(frame);
    box.classList.add('live');
    frame.addEventListener('load', () => { box.classList.add('ready'); try { frame.focus(); } catch (e) {} }, { once: true });
  };
  document.addEventListener('click', event => {
    const button = event.target.closest('.embed .play-here, .embed .poster');
    if (button) load(button.closest('.embed'));
  });
}
