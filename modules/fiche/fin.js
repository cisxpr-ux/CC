// La fin d'une fiche : le projet d'après, dans sa robe. Après le dernier, il n'y en a plus : un MacBook vide attend
// le site de celui qui regarde.
import { p, suite, R, bord, borner, guetter, vu, auDefilement } from './socle.js';

const apres = () => `<a class="fin" href="../${suite.id}/" style="--fond:${suite.fonds[0]};--encre:${suite.encres[0]};--police:${suite.police.replace(/"/g, '\'')}">${bord(p.bords[5], p.fonds[5])}<span>Le projet d’après</span><strong data-large=".82" class="${suite.haut ? 'est-haut' : ''}">${suite.nom}</strong><div class="fin__mac">${APPAREILS.mac(`<img src="${R}images/projets/${suite.id}/pc0.webp" width="1360" height="850" alt="" loading="lazy" draggable="false">`)}</div></a>`;
const tien = () => `<div class="fin fin--tien" style="--fond:${p.fonds[0]};--encre:${p.encres[0]};--police:${p.police}">${bord(p.bords[5], p.fonds[5])}<span>C’était le dernier</span><strong data-large=".62">On fait le tien ?</strong>
  <nav><a class="tien" href="${R}#parler">Parler du mien</a><a class="voir" href="${R}#projets">Revoir les projets</a></nav><div class="fin__mac">${APPAREILS.mac('<p class="fin__page">Ton site ici</p>')}</div></div>`;
export const html = () => suite ? apres() : tien();

// Le MacBook monte à mesure qu'on arrive en bas
export function vivre() {
  const fin = document.querySelector('.fin'), mac = fin.querySelector('.mac'); guetter(fin);
  auDefilement(h => { if (vu(fin)) mac.style.transform = `translate3d(0,${(borner((fin.getBoundingClientRect().bottom - h) / h) * 34).toFixed(2)}%,0)`; });
}
