// La direction artistique : couleurs, lettres, matières, pièces. Chaque projet a la sienne, dans son dossier : projets/<id>/direction.js pose DIRECTION = { couleurs(aide), matieres(aide), pieces(aide), vivre(section, aide) } ; ce qu'il ne pose pas garde la forme commune, ici.
import { p, R, src, img, calme, copier, zone, $$, guetter, vu, auDefilement } from './socle.js';
const D = typeof DIRECTION === 'undefined' ? {} : DIRECTION, aide = { p, R, src, img, calme, copier };

/* ---------- La forme commune ---------- */
const PIECES = {
  img: ([, n, l]) => `<li style="--l:${l}">${img(n, 'loading="lazy"')}</li>`, rayon: ([, n, l]) => `<li class="rayon" style="--l:${l}">${img(n, 'loading="lazy"')}</li>`,
  poses: ([, n, l, k]) => `<li style="--l:${l}"><i class="poses" data-n="${n}" data-k="${k}"></i></li>`,
  fourchette: ([, , l]) => `<li style="--l:${l}"><span class="btn btn--fourchette">Commander<img src="${R}images/boutons/fourchette.webp" alt="" draggable="false"></span></li>`,
  pelle: ([, , l]) => `<li style="--l:${l}"><span class="btn btn--pelle">${img('pelle')}<b>Commander</b></span></li>`,
};
const couleurs = () => `<ul class="palette palette--${p.teinte}">${p.palette.map(([c, n, e], i) => `<li style="--c:${c};--e:${e}"><button type="button" data-code="${c}" aria-label="Copier ${n}, ${c}">${p.teinte === 'sauce' ? img(`bol${i}`, 'loading="lazy"') : p.teinte === 'pizza' ? img('mini', 'loading="lazy"') : ''}<i></i><span><b>${n}</b><small>${c}</small></span></button></li>`).join('')}</ul>`;
const lettres = () => `<ul class="lettres">${p.lettres.map(([f, m, r, k]) => `<li><p data-large="${k}" style="font-family:${f.replace(/"/g, '\'')},sans-serif">${m}</p><span><b>${f.replace(/"/g, '')}</b>${r}</span></li>`).join('')}</ul>`;
const matieres = () => `<div class="matieres">${p.matieres ? p.matieres.map((m, i) => `<i class="bande" data-sens="${i % 2 ? 1 : -1}" style="background-image:url(${src(m)})"></i>`).join('') : `<div class="toiles">${Array.from({ length: p.peintures ?? p.murs }, (_, i) => `<i style="background-image:url(${src((p.murs ? 'm' : 'p') + i)})"></i>`).join('')}</div>`}</div>`;
const pieces = () => `<ul class="pieces">${p.pieces.map(x => PIECES[x[0]](x)).join('')}</ul>`;

export const html = () => zone(2, 'direction', `<h2 data-large=".74">${p.direction}</h2>
  <h3>Les couleurs</h3>${(D.couleurs ?? couleurs)(aide)}
  <h3>Les lettres</h3>${lettres()}
  <h3>Les matières</h3>${(D.matieres ?? matieres)(aide)}
  <h3>Les pièces</h3>${(D.pieces ?? pieces)(aide)}`);

export function vivre() {
  const zone = document.querySelector('.z--direction');
  // Une couleur touchée se copie, sa forme rebondit
  zone.querySelector('.palette')?.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const s = b.querySelector('small'); if (await copier(b.dataset.code)) s.textContent = 'Copié'; setTimeout(() => { s.textContent = b.dataset.code; }, 1100); if (!calme) b.animate([{ scale: 1 }, { scale: .93, rotate: '-1.5deg', offset: .3 }, { scale: 1.04, rotate: '1deg', offset: .65 }, { scale: 1 }], { duration: 460, easing: 'ease-out' }); });
  // Les bandes de matière glissent avec la page, une sur deux à l'envers
  const bandes = $$('.bande', zone); bandes.forEach(guetter);
  auDefilement(h => { for (const [e, b] of bandes.filter(vu).map(e => [e, e.getBoundingClientRect()])) e.style.transform = `translate3d(${(e.dataset.sens * (b.top + b.height / 2 - h / 2) * .28 - innerWidth * .15).toFixed(1)}px,0,0)`; });
  D.vivre?.(zone, aide);
}
