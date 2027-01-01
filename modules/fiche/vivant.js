// Le vrai site, vivant, posé sur l'écran d'un appareil : il se touche comme en ligne. Tous les sites de Clément sont
// à la même adresse que cette page, on peut donc lire leur document : attendre qu'ils soient peints, caler la
// section, retirer leur bandeau.
//   endroit : { ou: la section, plus: où s'arrêter dans une scène qui se joue en défilant, large: la largeur de la
//     page, quand la section en demande plus que l'appareil }
//   vivant(zone, { large, cache }) → { poser(boite, endroit), cacher(), retirer() }   une couche posée sur `zone`,
//     qui va d'un écran à l'autre sans recharger le site
//   arbitrer({ boite(), cadre(), poser(), retirer() })                     chaque appareil se présente ; seuls les
//     plus proches du regard vivent : un au téléphone, deux à l'ordinateur
// La capture de l'écran reste dessous : elle s'affiche seule tant que le vrai n'est pas prêt, ou si le site est
// ailleurs, ou fermé.
import { p, calme, auDefilement } from './socle.js';

const TELEPHONE = matchMedia('(max-width: 760px), (pointer: coarse)'), PRES = .75, LOIN = 1.3;   // en hauteurs d'écran, du milieu du regard : on allume, puis on éteint

export function vivant(zone, { large: largeur, cache }) {
  const ici = !!p.site && new URL(p.site).origin === location.origin, couche = Object.assign(document.createElement('div'), { className: 'vif' }); zone.append(couche);
  let cadre = null, cible = null, minuteur = 0, touche = false, scenes = [];

  /* ---------- La couche prend la place exacte de l'écran, le site garde sa vraie largeur ---------- */
  function tailler() {
    if (!cible) return; const b = cible.boite.getBoundingClientRect(), z = zone.getBoundingClientRect(), large = cible.endroit.large ?? largeur, k = b.width / large; if (!k) return;
    couche.style.cssText = `left:${b.left - z.left}px;top:${b.top - z.top}px;width:${b.width}px;height:${b.height}px`;
    if (cadre) cadre.style.cssText = `width:${large}px;height:${Math.ceil(b.height / k)}px;transform:scale(${k})`;
  }
  new ResizeObserver(tailler).observe(zone);

  /* ---------- Caler la section : au milieu de l'écran, ou par son haut si elle est plus grande ; `plus`, en
     hauteurs d'écran, pour une scène qui se joue en défilant ---------- */
  const section = () => cadre.contentDocument.querySelector(cible.endroit.ou ?? 'main');
  function caler() {
    const w = cadre.contentWindow, s = section(); if (!s) return false; const b = s.getBoundingClientRect(), h = w.innerHeight, { ou, plus = 0 } = cible.endroit;
    w.scrollTo({ top: !ou ? 0 : w.scrollY + b.top + (b.height > h ? Math.min(plus * h, b.height - h) : (b.height - h) / 2), behavior: 'instant' }); return b.height > 80;
  }
  // Prêt : la page est lue, plus rien (loader, voile) ne couvre le milieu, et les images de l'écran sont là (ce qui
  // traîne ne retient pas l'écran plus de cinq secondes)
  function pret(patience) {
    const d = cadre.contentDocument, w = cadre.contentWindow; if (d.readyState !== 'complete' || !caler()) return false;
    const devant = d.elementFromPoint(w.innerWidth / 2, w.innerHeight / 2); if (!devant || !d.querySelector('main').contains(devant)) return false;
    return patience > 38 || !(p.vif.voile && d.querySelector(p.vif.voile)) && [...section().querySelectorAll('img')].every(i => { const b = i.getBoundingClientRect(); return i.complete || !b.width || b.bottom < 0 || b.top > w.innerHeight || b.right < 0 || b.left > w.innerWidth; });
  }
  function attendre(fois = 0, tours = 0) {
    clearTimeout(minuteur); if (!cadre) return;
    if (cadre.contentWindow.location.href !== 'about:blank' && cadre.contentDocument.head && !cadre.contentDocument.head.dataset.vif) apprivoiser();
    const n = pret(tours) ? fois + 1 : 0; if (n > 4) couche.classList.add('est-la'); else { const lu = cadre.contentDocument.head?.dataset.vif === ''; minuteur = setTimeout(attendre, lu ? 130 : 16, n, tours + (lu && cadre.contentDocument.readyState === 'complete')); }
  }

  /* ---------- Chez nous, le site ne défile pas lui-même : la molette et le doigt qui monte font défiler la page ;
     cliquer, glisser, toucher restent à lui ---------- */
  function apprivoiser() {
    const d = cadre.contentDocument, w = cadre.contentWindow; d.head.dataset.vif = '';
    d.head.append(Object.assign(d.createElement('style'), { textContent: `html:root:root{overflow:hidden;overscroll-behavior:auto;scrollbar-gutter:auto;--bandeau:0px}html:root:root :is(${cache}){display:none}` }));
    w.addEventListener('wheel', e => { if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) e.stopImmediatePropagation(); }, { capture: true, passive: true });
    const donner = w.HTMLCanvasElement.prototype.getContext; w.HTMLCanvasElement.prototype.getContext = function (...a) { const g = donner.apply(this, a); if (g?.drawArrays) scenes.push(g); return g; };   // ses scènes 3D, pour les éteindre en partant
    let doigt = null, monte = false; w.addEventListener('touchstart', e => { doigt = e.touches[0]; monte = null; }, { capture: true, passive: true });
    w.addEventListener('touchmove', e => { const t = e.touches[0], x = Math.abs(t.clientX - doigt.clientX), y = Math.abs(t.clientY - doigt.clientY); if (monte === null && x + y > 8) monte = y > x; if (monte) e.stopImmediatePropagation(); }, { capture: true, passive: true });
    w.addEventListener('pointerdown', () => { touche = true; }, { capture: true, passive: true });
    w.Element.prototype.scrollIntoView = function () { w.scrollTo({ top: w.scrollY + this.getBoundingClientRect().top, behavior: 'smooth' }); };   // le sien ferait aussi bouger notre page
    // Un lien vers une autre page s'ouvre à côté : l'appareil garde sa section
    d.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || a.target === '_blank' || a.getAttribute('href').startsWith('#')) return; e.preventDefault(); window.open(a.href, '_blank', 'noopener'); });
    new w.ResizeObserver(() => { if (cadre && !touche) caler(); }).observe(d.documentElement);
  }
  // La souris quitte l'appareil : les flèches et l'espace reviennent à la page
  couche.addEventListener('pointerleave', () => { if (document.activeElement === cadre) { cadre.blur(); window.focus(); } });

  function poser(boite, endroit) {
    if (!ici || (cible?.boite === boite && cible.endroit === endroit && cadre)) return; couche.classList.remove('est-la'); clearTimeout(minuteur);
    const partir = () => {
      cible = { boite, endroit }; touche = false; if (!cadre) { if (p.vif.deja) try { localStorage.setItem(p.vif.deja, '1'); } catch { /* stockage fermé : son mot d'accueil s'affiche */ } cadre = Object.assign(document.createElement('iframe'), { src: p.site, title: `${p.nom}, le vrai site` }); couche.append(cadre); }
      tailler(); attendre();
    };
    if (cadre) minuteur = setTimeout(partir, 260); else partir();   // on ne déplace la couche qu'une fois effacée
  }
  const cacher = () => { couche.classList.remove('est-la'); clearTimeout(minuteur); cible = null; };   // l'appareil va bouger : la capture reprend sa place
  function retirer() {
    clearTimeout(minuteur); cible = null; if (!cadre) return; couche.classList.remove('est-la');
    for (const g of new Set(scenes)) g.getExtension('WEBGL_lose_context')?.loseContext(); scenes = [];   // la carte graphique est rendue tout de suite
    cadre.remove(); cadre = null;
  }
  return { poser, cacher, retirer };
}

/* ---------- Qui vit : les plus proches du milieu de l'écran, une fois que la page s'est posée ---------- */
// Arrêté tout près d'un appareil (un dixième d'écran), la page finit de le centrer ; plus loin, elle ne bouge jamais
// seule. L'aimantation du navigateur (scroll-snap) est écartée : à la molette, elle ramenait toujours au même écran
const SOURIS = matchMedia('(hover: hover) and (pointer: fine)'), appareils = []; let pause = 0;
function centrer(e) { const b = e.getBoundingClientRect(), ecart = b.top + b.height / 2 - innerHeight / 2; if (SOURIS.matches && !calme && Math.abs(ecart) > 2 && Math.abs(ecart) < innerHeight * .1) scrollBy({ top: ecart, behavior: 'smooth' }); }
function choisir() {
  const ecart = a => { const b = a.boite().getBoundingClientRect(); return Math.abs(b.top + b.height / 2 - innerHeight / 2) / innerHeight; }, rang = appareils.map(a => [ecart(a), a]).sort((a, b) => a[0] - b[0]), nombre = TELEPHONE.matches ? 1 : 2;
  rang.forEach(([e, a], i) => { if (i >= nombre || e > LOIN) a.retirer(); }); rang.slice(0, nombre).forEach(([e, a]) => { if (e < PRES) a.poser(); }); centrer(rang[0][1].cadre());
}
export const arbitrer = a => { appareils.push(a); if (appareils.length === 1) auDefilement(() => { clearTimeout(pause); pause = setTimeout(choisir, 160); }); return choisir; };
