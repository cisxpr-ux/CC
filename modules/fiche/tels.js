// « Dans la poche aussi » : trois iPhone. Celui de devant est vivant (vivant.js) ; on touche un des deux autres, il
// vient devant et le site le suit.
import { p, img, zone, $$, guetter } from './socle.js';
import { vivant, arbitrer } from './vivant.js';

const PLACES = ['gauche', 'devant', 'droite'];
export const html = () => zone(4, 'tels', `<h2 data-large=".7">Dans la poche aussi</h2><ul>${p.tel.map(([n, haut], i) => `<li class="tel" data-place="${PLACES[(i + 1) % 3]}">${APPAREILS.iphone(img(n, 'width="640" height="1385" loading="lazy"'), haut)}<button type="button" aria-label="Amener ce téléphone devant"></button></li>`).join('')}</ul>`);

export function vivre() {
  const zone = document.querySelector('.z--tels'), tels = $$('.tel', zone), site = vivant(zone.querySelector('ul'), { large: 390, cache: p.vif.cacheTel }); guetter(zone);
  const devant = () => tels.findIndex(t => t.dataset.place === 'devant'), boite = () => tels[devant()].querySelector('.tel__ecran');
  const choisir = arbitrer({ boite, cadre: boite, poser() { site.poser(boite(), p.tel[devant()][2]); }, retirer: site.retirer });
  // Les deux téléphones échangent leur place ; le site attend qu'ils soient posés
  tels.forEach(t => t.querySelector('button').addEventListener('click', () => { const d = tels[devant()]; [d.dataset.place, t.dataset.place] = [t.dataset.place, 'devant']; site.cacher(); setTimeout(choisir, 620); }));
}
