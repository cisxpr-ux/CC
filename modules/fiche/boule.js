// La boule d'objets : chaque objet y est une seule fois, reste face à nous, et seule sa place tourne. La géométrie est celle du site Hashtag (SEA, outils/3DWEB/sites/hashtag-bangers/site/src/modules/boule/moteur.js) : un ruban bombé, dont chaque tour prend un nombre d'objets et demi.
//   boule(aire, choisir) : aire contient un bouton par objet, son image dedans ; choisir(bouton) quand on en touche un
// On la tire de côté, elle garde son élan ; elle penche un peu sous la souris ; laissée seule, elle tourne lentement. Le doigt qui monte ou descend fait défiler la page.
import { calme, borner, $$, guetter, vu } from './socle.js';

const TOUR = Math.PI * 2, PENTE = .09, PERSPECTIVE = .36, PENCHE = .16, DEVANT = .55, ALLURE = .16, SEUIL = 6;   // SEUIL : en dessous, c'est un appui
const points = n => { const parTour = Math.round(n / (n < 20 ? 2.3 : 3.2)) + .5; return Array.from({ length: n }, (_, i) => { const y = -1 + 2 * i / (n - 1), a = i / parTour * TOUR, r = Math.sqrt(1 - .5 * y * y); return { x: Math.sin(a) * r, y, z: Math.cos(a) * r }; }); };
// Un point vu de face, la boule tournée : sa place, sa profondeur, la taille due à la distance
function voir(p, tour, penche) { const x = p.x * Math.cos(tour) + p.z * Math.sin(tour), fond = p.z * Math.cos(tour) - p.x * Math.sin(tour), y = p.y * Math.cos(penche) + fond * Math.sin(penche), z = fond * Math.cos(penche) - p.y * Math.sin(penche), s = 1 / (1 + PERSPECTIVE * (1 - z)); return { x: (x - y * PENTE) * s, y: (y + x * PENTE) * s, z, s }; }

export function boule(aire, choisir) {
  const objets = $$('button', aire), P = points(objets.length); let G = [], M = null, tour = 0, penche = 0, vitesse = ALLURE, main = null, avant = 0;

  /* ---------- Les plus grands objets qui tiennent dans l'aire sans se couvrir au premier plan, quel que soit le tour ---------- */
  function ajuster() {
    const l = aire.clientWidth, h = aire.clientHeight; if (!l || !h) return; const vues = Array.from({ length: 24 }, (_, k) => P.map(p => voir(p, k / 24 * TOUR, PENCHE)));
    const libre = m => vues.every(v => v.every((a, i) => a.z < DEVANT || v.every((b, j) => { if (j >= i || b.z < DEVANT) return true; const dx = (a.x - b.x) * m.rx * 2 / (m.t * (G[i].l * a.s + G[j].l * b.s)), dy = (a.y - b.y) * m.ry * 2 / (m.t * (G[i].h * a.s + G[j].h * b.s)); return dx * dx + dy * dy > .74; })));
    const large = Math.max(...vues.flat().map(v => Math.abs(v.x))), haut = Math.max(...vues.flat().map(v => Math.abs(v.y)));   // ce que la boule prend vraiment, la distance comprise
    let t = Math.min(l, h) * .42; do { t *= .96; const ry = (h - t * .9) / 2 / haut; M = { t, ry, rx: Math.min((l - t) / 2 / large, ry * 2) }; } while (t > 50 && !libre(M));
    objets.forEach((b, i) => { b.style.width = `${(G[i].l * M.t).toFixed(1)}px`; b.style.height = `${(G[i].h * M.t).toFixed(1)}px`; });
  }
  function poser() { if (!M) return; objets.forEach((b, i) => { const v = voir(P[i], tour, PENCHE + penche); b.style.transform = `translate3d(${(v.x * M.rx).toFixed(1)}px,${(v.y * M.ry).toFixed(1)}px,${(v.z * 400).toFixed(0)}px) translate(-50%,-50%) scale(${v.s.toFixed(3)})`; }); }

  /* ---------- Le temps : rien ne se calcule hors de l'écran, ni derrière un objet ouvert ---------- */
  function battre(t) {
    const dt = Math.min((t - avant) / 1000, .05); avant = t; requestAnimationFrame(battre); if (!vu(aire) || document.querySelector('dialog[open]')) return;
    if (!main) { vitesse += ((calme ? 0 : ALLURE) - vitesse) * (1 - Math.exp(-2.4 * dt)); penche *= Math.exp(-2.4 * dt); tour += vitesse * dt; } poser();
  }

  /* ---------- La main ---------- */
  aire.addEventListener('pointerdown', e => { if (e.button) return; main = { x: e.clientX, y: e.clientY, t: e.timeStamp, bouge: 0 }; vitesse = 0; });
  aire.addEventListener('pointermove', e => {
    if (!main) return; const dx = e.clientX - main.x, dy = e.clientY - main.y, dt = Math.max(e.timeStamp - main.t, 1) / 1000; main.bouge += Math.abs(dx) + Math.abs(dy); Object.assign(main, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (main.bouge > SEUIL && !aire.classList.contains('tient')) { aire.classList.add('tient'); aire.setPointerCapture(e.pointerId); }
    const a = dx / M.rx; tour += a; vitesse += (borner(a / dt, -7, 7) - vitesse) * .4; penche = borner(penche + dy / aire.clientHeight, -.6, .6);
  });
  const lacher = e => { if (!main) return; if (e.timeStamp - main.t > 90) vitesse = 0; main = null; setTimeout(() => aire.classList.remove('tient')); };
  addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
  aire.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !aire.classList.contains('tient')) choisir(b); });

  guetter(aire); const photos = objets.map(b => b.querySelector('img'));
  Promise.all(photos.map(i => i.decode().catch(() => {}))).then(() => { G = photos.map(i => { const k = i.naturalWidth / i.naturalHeight || 1, g = k > 1 ? { l: 1, h: 1 / k } : { l: k, h: 1 }, a = Math.sqrt(1 / Math.max(.45, g.l * g.h)) * .82; return { l: g.l * a, h: g.h * a }; }); new ResizeObserver(() => { ajuster(); poser(); }).observe(aire); aire.classList.add('est-la'); requestAnimationFrame(battre); });   // un objet long pèse autant à l'œil qu'un rond
}
