// Les bordures : entre deux sections, une vraie matière à cheval sur la ligne, jamais un trait droit (Clément, 31/12/2026, 4 h 36 : « chaque bordure a son truc »).
//   <i class="lisiere" data-m="tomate" aria-hidden="true"></i>, premier enfant d'une section en position relative : la matière tombe sur son bord du haut
// Les images se raccordent à elles-mêmes et se répètent, sans jamais s'étirer. d : la part de l'image au-dessus de la ligne ; h : sa hauteur sur sa largeur ; t : sa taille.
// Elles viennent des sites : papier et cheddar, Hashtag ; tomate et croûte, Gusto ; crème, Chez Nous ; carton, WoKp ; carnet, l'appli ; lettres, SEA. Elles vivent dans images/bordures/.
{
  const MATIERES = { cheddar: { h: .255, d: .3 }, papier: { h: .236, d: .546, fixe: 1 }, tomate: { h: .224, d: .5 }, creme: { h: .1925, d: .52 }, carton: { h: .236, d: .62, t: .56, fixe: 1 }, lettres: { h: .22, d: .5 }, carnet: { h: .236, d: .546, fixe: 1 }, croute: { h: .17, d: .5 } };
  const toutes = [...document.querySelectorAll('.lisiere')], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // L'adresse part entière : dans une variable, elle se lirait depuis la feuille qui s'en sert
  for (const e of toutes) { const m = MATIERES[e.dataset.m]; e.style.cssText = `--image:url(${new URL(`images/bordures/${e.dataset.m}.webp`, document.baseURI)});--h:${m.h};--d:${m.d};--t:${m.t ?? 1}`; }
  // La matière qui coule glisse un peu avec la page ; le papier, lui, ne bouge pas
  const vives = toutes.filter(e => !MATIERES[e.dataset.m].fixe), glisser = () => { for (const [e, y] of vives.map(e => [e, e.getBoundingClientRect().top])) if (y > -260 && y < innerHeight + 260) e.style.setProperty('--x', `${((y / innerHeight - .5) * 70).toFixed(1)}px`); };
  if (!calme) { addEventListener('scroll', glisser, { passive: true }); glisser(); }
}
