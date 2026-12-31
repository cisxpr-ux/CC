// Le socle d'une fiche : le projet affiché, ses images, les mots réglés à leur place, la page qui défile. Chaque
// section (accueil.js, idee.js, direction.js, ecrans.js, tels.js, fait.js, fin.js) en exporte deux choses : son html
// et, s'il y a des gestes, `vivre`.
export const p = PROJETS.find(x => x.id === document.body.dataset.projet) ?? PROJETS[0], suite = PROJETS[PROJETS.indexOf(p) + 1];   // le dernier n'a pas de suite : la page finit sur fin.js
export const R = '../../', calme = matchMedia('(prefers-reduced-motion: reduce)').matches, $$ = (q, d = document) => [...d.querySelectorAll(q)], borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const src = n => `${R}images/projets/${p.id}/${n.includes('.') ? n : `${n}.webp`}`, img = (n, plus = '') => `<img src="${src(n)}" alt="" draggable="false" ${plus}>`;
export async function copier(code) { try { await navigator.clipboard.writeText(code); return true; } catch { return false; } }   // presse-papiers fermé : le code reste lisible

/* ---------- Une section, et la matière posée sur son bord du haut ---------- */
// arete : la part de l'image au-dessus de la ligne, puis sa taille si elle est plus grande que les autres. La matière
// couvre toujours la ligne entière : aucun jour, et rien ne la coupe (aucune section ne rogne en hauteur)
const VAGUE = 'M0 0h1440v34c-130 44-250 50-392 20S770 6 610 32 330 92 190 72 50 40 0 52z';
export const bord = (matiere, fond) => { const [arete, taille] = [p.arete[matiere] ?? .5].flat(); return matiere === 'v' ? `<svg class="bord bord--vague" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path fill="${fond}" d="${VAGUE}"/></svg>` : `<i class="bord" style="background-image:url(${src(matiere)});--arete:${arete};--taille:${taille ?? 1}" aria-hidden="true"></i>`; };
export const zone = (i, nom, dedans) => `<section class="z z--${nom}" style="--fond:${p.fonds[i]};--encre:${p.encres[i]}">${i ? bord(p.bords[i - 1], p.fonds[i - 1]) : ''}${p.mur && [0, 2, 4].includes(i) ? '<i class="mur" aria-hidden="true"></i>' : ''}${dedans}</section>`;

/* ---------- Un mot se règle à la largeur de sa place : data-large, la part qu'il en prend ---------- */
export const regler = () => { for (const e of $$('[data-large]')) { const place = e.parentNode.clientWidth - 2 * (parseFloat(getComputedStyle(e.parentNode).paddingLeft) || 0), part = innerWidth < 760 ? Math.min(1, +e.dataset.large + .2) : +e.dataset.large; e.style.fontSize = '100px'; const l = e.scrollWidth; e.style.fontSize = `${Math.min(100 * place * part / l, innerHeight * (e.tagName === 'H1' ? .25 : .42))}px`; } };

/* ---------- La page défile : chacun s'abonne, une seule image par écran dessiné ---------- */
const abonnes = []; let demande = 0;
const battre = () => { demande = 0; for (const f of abonnes) f(innerHeight); };
export const suivre = () => { demande ||= requestAnimationFrame(battre); };
export const auDefilement = f => { abonnes.push(f); suivre(); };
addEventListener('scroll', suivre, { passive: true }); addEventListener('resize', suivre);

/* ---------- Ce qui est à l'écran, et rien d'autre, s'anime ---------- */
const vus = new Set(), oeil = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) vus.add(e.target); else vus.delete(e.target); suivre(); }, { rootMargin: '15% 0px' });
export const guetter = e => oeil.observe(e), vu = e => vus.has(e);
