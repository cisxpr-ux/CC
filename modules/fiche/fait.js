// « Ce que j'ai fait » : une boule d'objets, les dessins et les vrais objets du projet mêlés. On en touche un : une
// feuille s'ouvre dans la direction artistique du projet, avec ce qui a été fait, en trois lignes, et une vraie image
// du site.
import { p, R, zone, borner } from './socle.js';
import { boule } from './boule.js';

const sujet = b => p.fait[+b.dataset.sujet], film = f => f.vue.endsWith('.mp4');
// Les objets d'un même sujet se dispersent : le premier de chacun, puis le deuxième…
const melange = () => [0, 1, 2, 3].flatMap(k => p.fait.flatMap((f, i) => f.objets[k] ? [[f.objets[k], i]] : []));
export const html = () => zone(5, 'fait', `<h2 data-large=".6">Ce que j’ai fait</h2>
  <div class="ronde">${melange().map(([o, i]) => `<button type="button" data-sujet="${i}" aria-label="${p.fait[i].nom}"><img src="${R}images/${o}.webp" alt="" draggable="false"></button>`).join('')}</div>
  ${p === PROJETS.at(-1) ? '' : `<a class="tien" href="${R}#parler">On fait le tien ?</a>`}
  <dialog class="feuille" aria-labelledby="feuille-titre"><div class="feuille__page"><i class="feuille__bord" aria-hidden="true"></i><div class="feuille__vue"></div><div class="feuille__dit"><img alt="" draggable="false"><h3 id="feuille-titre"></h3><ul></ul></div><button type="button" class="feuille__croix" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg></button></div></dialog>`);

export function vivre() {
  const zone = document.querySelector('.z--fait'), feuille = zone.querySelector('.feuille'), page = feuille.firstElementChild, vue = page.querySelector('.feuille__vue');
  function ouvrir(b) {
    const f = sujet(b), d = b.getBoundingClientRect();
    vue.innerHTML = film(f) ? `<video src="${R}${f.vue}" autoplay loop muted playsinline></video>` : `<img src="${R}images/projets/${p.id}/${f.vue}.webp" width="960" height="600" alt="" draggable="false">`;
    page.querySelector('.feuille__dit img').src = b.firstElementChild.src; page.querySelector('h3').textContent = f.nom; page.querySelector('ul').innerHTML = f.dit.map(l => `<li>${l}</li>`).join('');
    // La feuille sort de l'objet touché
    page.style.transformOrigin = `${borner((d.x + d.width / 2) / innerWidth) * 100}% ${borner((d.y + d.height / 2) / innerHeight) * 100}%`; feuille.showModal();
  }
  boule(zone.querySelector('.ronde'), ouvrir);
  // La croix, le dehors et Échap ferment ; la page derrière ne bouge pas
  feuille.addEventListener('click', e => { if (e.target === feuille || e.target.closest('.feuille__croix')) feuille.close(); }); feuille.addEventListener('close', () => { vue.innerHTML = ''; });
  for (const g of ['wheel', 'touchmove']) feuille.addEventListener(g, e => e.preventDefault(), { passive: false });
  // Les images des feuilles arrivent quand on approche : rien n'attend à l'ouverture
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); for (const f of p.fait) if (!film(f)) new Image().src = `${R}images/projets/${p.id}/${f.vue}.webp`; }, { rootMargin: '100% 0px' }).observe(zone);
}
