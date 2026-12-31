// La direction artistique : couleurs, lettres, matières, pièces. Chaque projet a la sienne, dans son dossier :
// projets/<id>/direction.js pose DIRECTION = { couleurs(aide), matieres(aide), pieces(aide), vivre(section, aide) } ;
// ici, seulement l'ordre et les lettres, communes à tous.
import { p, R, src, img, calme, copier, zone } from './socle.js';
const aide = { p, R, src, img, calme, copier };
const lettres = () => `<ul class="lettres">${p.lettres.map(([f, m, r, k]) => `<li><p data-large="${k}" style="font-family:${f.replace(/"/g, '\'')},sans-serif">${m}</p><span><b>${f.replace(/"/g, '')}</b>${r}</span></li>`).join('')}</ul>`;

export const html = () => zone(2, 'direction', `<h2 data-large=".74">${p.direction}</h2>
  <h3>Les couleurs</h3>${DIRECTION.couleurs(aide)}
  <h3>Les lettres</h3>${lettres()}
  <h3>Les matières</h3>${DIRECTION.matieres(aide)}
  <h3>Les pièces</h3>${DIRECTION.pieces(aide)}`);
export const vivre = () => DIRECTION.vivre?.(document.querySelector('.z--direction'), aide);
