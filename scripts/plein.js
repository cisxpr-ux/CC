// Le plein écran (Clément, 31/12/2026, 17 h 23) : un bouton en haut à droite, devant le Mac, dans la console et dans la tête. Tous ceux qui portent data-plein font la même chose et montrent le même état.
// Un navigateur qui ne sait pas le faire (Safari sur iPhone) ne montre pas le bouton.
{
  const page = document.documentElement, demander = page.requestFullscreen ?? page.webkitRequestFullscreen, quitter = document.exitFullscreen ?? document.webkitExitFullscreen, permis = document.fullscreenEnabled ?? document.webkitFullscreenEnabled, dedans = () => document.fullscreenElement ?? document.webkitFullscreenElement;
  const boutons = [...document.querySelectorAll('[data-plein]')];
  for (const b of boutons) b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${`<g><path d="M7.500 3H3V7.500"/><path d="M16.500 3H21V7.500"/><path d="M16.500 21H21V16.500"/><path d="M7.500 21H3V16.500"/></g>`.repeat(2)}</svg>`;
  const dire = () => { const oui = !!dedans(); page.classList.toggle('en-plein', oui); for (const b of boutons) { b.setAttribute('aria-pressed', oui); b.setAttribute('aria-label', oui ? 'Quitter le plein écran' : 'Plein écran'); } };
  if (permis && demander) { page.classList.add('peut-plein'); for (const b of boutons) b.addEventListener('click', e => { e.stopPropagation(); Promise.resolve(dedans() ? quitter.call(document) : demander.call(page, { navigationUI: 'hide' })).catch(() => {}); }); for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, dire); dire(); }
}
