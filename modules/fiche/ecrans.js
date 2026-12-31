// Les écrans : un MacBook par section du site, l'un sous l'autre. Le site y est vivant (vivant.js) : une seule page,
// chargée une fois, qui va au MacBook qu'on regarde et se cale sur sa section.
import { p, img, zone, $$ } from './socle.js';
import { vivant, arbitrer } from './vivant.js';

export const html = () => zone(3, 'ecrans', `<div class="rang">${p.ecrans.map(([n, titre, dit]) => `<article class="ecran"><h2>${titre}</h2><p>${dit}</p>${APPAREILS.mac(img(n, 'width="1360" height="850" loading="lazy"'))}</article>`).join('')}</div>`);

export function vivre() {
  const zone = document.querySelector('.z--ecrans .rang'), vues = $$('.mac__vue', zone), site = vivant(zone, { large: innerWidth < 760 ? 1024 : 1280, cache: p.vif.cache });
  const proche = () => vues.map((v, i) => { const b = v.getBoundingClientRect(); return [Math.abs(b.top + b.height / 2 - innerHeight / 2), i]; }).sort((a, b) => a[0] - b[0])[0][1];
  arbitrer({ boite: () => vues[proche()], cadre: () => vues[proche()].closest('.ecran'), poser() { const i = proche(); site.poser(vues[i], p.ecrans[i][3]); }, retirer: site.retirer });
}
