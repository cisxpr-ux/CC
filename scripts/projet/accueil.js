// L'accueil d'une fiche : le nom, le site dans le MacBook, les personnages ou les ingrédients autour, les faits.
import { p, img, src, zone, $$, borner, calme, guetter, vu, auDefilement } from './socle.js';

const autour = () => (p.autour ?? []).map(([n, x, y, l, t], i) => `<i class="vole" data-p="${i % 2 ? .12 : .2}" style="left:${x}%;top:${y}%;width:${l}%;rotate:${t}deg">${img(n)}</i>`).join('');
const personnages = () => (p.perso ?? []).map(([n, k, c]) => k > 1 ? `<i class="poses perso perso--${c}" data-n="${n}" data-k="${k}"></i>` : img(n, `class="perso perso--${c}"`)).join('');
export const html = () => zone(0, 'accueil', `${p.peint ? `${img('gauche', 'class="peint peint--g"')}${img('droite', 'class="peint peint--d"')}` : ''}<h1 data-large="${p.nom.length > 11 ? .86 : .8}">${p.nom}</h1><p class="etat">${p.etat}</p>
  <div class="plateau">${autour()}${personnages()}${APPAREILS.mac(img('pc0', 'width="1360" height="850" fetchpriority="high"'))}</div>
  <dl class="faits">${[['Secteur', p.secteur], ['Année', '2026'], ['Mon rôle', p.role], ['Fait avec', p.avec]].map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>
  <a class="voir" href="${p.site}" target="_blank" rel="noopener">Ouvrir le site<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.500 7H17v8.500"/></svg></a>`);

export function vivre() {
  const mac = document.querySelector('.z--accueil .mac'), voles = $$('.vole'); voles.forEach(guetter);
  auDefilement(h => { for (const e of voles) if (vu(e)) e.style.transform = `translate3d(0,${(-scrollY * e.dataset.p).toFixed(1)}px,0)`; if (scrollY < h * 1.2) mac.style.transform = `scale(${1 + borner(scrollY / h) * .05})`; });
  // Les personnages : leurs vraies poses, une image après l'autre, aller puis retour (la direction s'en sert aussi)
  const poses = $$('.poses'); for (const e of poses) { guetter(e); const i = new Image(); i.onload = () => { e.style.aspectRatio = `${i.width / e.dataset.k}/${i.height}`; e.style.backgroundImage = `url(${i.src})`; e.style.backgroundSize = `${e.dataset.k * 100}% 100%`; }; i.src = src(e.dataset.n); }
  if (!calme) setInterval(() => { for (const e of poses) if (vu(e)) { const k = +e.dataset.k, n = ((+e.dataset.i || 0) + 1) % (k * 2 - 2), q = n < k ? n : k * 2 - 2 - n; e.dataset.i = n; e.style.backgroundPosition = `${q / (k - 1) * 100}% 0`; } }, 420);
}
