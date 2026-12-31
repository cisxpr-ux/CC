// Une fiche de projet : les sections, dans l'ordre de la page. Chacune vit dans son fichier, scripts/projet/<section>.js et .css ; le contenu : projets-donnees.js ; la direction artistique propre au projet : projets/<id>/direction.js.
// Rien ne bouge hors de l'écran, tout passe par transform.
import { p, suite, R, regler } from './projet/socle.js';
import * as accueil from './projet/accueil.js';
import * as idee from './projet/idee.js';
import * as direction from './projet/direction.js';
import * as ecrans from './projet/ecrans.js';
import * as tels from './projet/tels.js';
import * as fait from './projet/fait.js';
import * as fin from './projet/fin.js';

// Les polices d'abord : les mots se règlent sur leur vraie largeur, la page ne saute pas quand elles arrivent. Réseau lent : on ouvre après une seconde et demie, et on règle à leur arrivée
const polices = [...new Set([p.police, suite?.police ?? p.police, ...p.lettres.map(l => l[0]), 'Anybody', 'Gabarito'])].map(f => document.fonts.load(`40px ${f}`).catch(() => {}));
await Promise.race([Promise.all(polices), new Promise(ok => setTimeout(ok, 1500))]);

const SECTIONS = [accueil, idee, direction, ecrans, tels, fait, fin], page = document.documentElement;
document.title = `${p.nom}, le projet · Charles Clément`; page.style.setProperty('--titre', p.police); page.style.setProperty('--accent', p.accent); document.body.classList.toggle('est-haut', !!p.haut);
document.body.innerHTML = `<p class="droits">Propriété intellectuelle de Charles Clément</p>
<a class="retour" href="${R}${p.id === 'cab' ? '' : `#site-${p.id}`}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5.500 4.500 12l6.500 6.500"/></svg>Retour</a>
<main tabindex="-1">${SECTIONS.map(s => s.html()).join('')}</main>`;

addEventListener('resize', regler); regler(); Promise.all(polices).then(regler);
addEventListener('dragstart', e => { if (e.target.matches('img')) e.preventDefault(); });
for (const s of SECTIONS) s.vivre?.();
// On arrive : le clavier est à la page tout de suite, même en venant d'un site ouvert ou d'une autre fiche
addEventListener('pageshow', () => document.querySelector('main').focus({ preventScroll: true }));
