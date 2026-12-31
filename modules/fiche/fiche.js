// Une fiche de projet : les sections, dans l'ordre de la page. Chacune vit dans son fichier,
// modules/fiche/<section>.js et .css ; le contenu : contenu/projets/<id>.js ; la direction artistique propre au
// projet : projets/<id>/direction.js.
// Rien ne bouge hors de l'écran, tout passe par transform.
import { garder } from '../../noyau/detecteur/detecteur.js';
import { p, suite, R, regler } from './socle.js';
import * as accueil from './accueil.js';
import * as idee from './idee.js';
import * as direction from './direction.js';
import * as ecrans from './ecrans.js';
import * as tels from './tels.js';
import * as fait from './fait.js';
import * as fin from './fin.js';

// Les polices d'abord : les mots se règlent sur leur vraie largeur, la page ne saute pas quand elles arrivent. Réseau
// lent : on ouvre après une seconde et demie, et on règle à leur arrivée
const polices = [...new Set([p.police, suite?.police ?? p.police, ...p.lettres.map(l => l[0]), 'Anybody', 'Gabarito'])].map(f => document.fonts.load(`40px ${f}`).catch(() => {}));
await Promise.race([Promise.all(polices), new Promise(ok => setTimeout(ok, 1500))]);

const SECTIONS = { accueil, idee, direction, ecrans, tels, fait, fin }, page = document.documentElement;
document.title = `${p.nom}, le projet · Charles Clément`; page.style.setProperty('--titre', p.police); page.style.setProperty('--accent', p.accent); document.body.classList.toggle('est-haut', !!p.haut);
document.body.innerHTML = `<p class="droits">Propriété intellectuelle de Charles Clément</p>
<a class="retour" href="${R}${p.id === 'cab' ? '' : `#site-${p.id}`}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5.500 4.500 12l6.500 6.500"/></svg>Retour</a>
<main tabindex="-1">${Object.values(SECTIONS).map(s => s.html()).join('')}</main>`;

addEventListener('resize', regler); regler(); Promise.all(polices).then(regler);
addEventListener('dragstart', e => { if (e.target.matches('img')) e.preventDefault(); });
// Une section qui casse est notée, et les autres vivent
for (const [nom, s] of Object.entries(SECTIONS)) garder(nom, () => s.vivre?.());
// On arrive : le clavier est à la page tout de suite, même en venant d'un site ouvert ou d'une autre fiche
addEventListener('pageshow', () => document.querySelector('main').focus({ preventScroll: true }));
