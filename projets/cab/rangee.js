// Des objets en rang : on en touche un, il s'avance et pivote ; on le tire, il tourne sous le doigt ; touché encore,
// il rentre. Les iPhone et l'étagère s'en servent.
//   rangee(zone, { objets, cadrer(l, h) → { champ, regard, places, devant(i), ecarter(i, ici) }, prise(i | null), ...
//     }) → { v, prendre, onde }
//   objets[i] : { tout, l, h, repos, pris, demi } ; repos et pris : ses angles [tour, pique] ; demi : il a un dos et
//     une face, le doigt choisit
// Le vrai bouton de chaque objet est posé dessus, à sa taille : le clavier et le lecteur d'écran y vont aussi.
import { THREE, vue, ressort, avancer, borner } from './rendu.js';

const TOUR = Math.PI * 2, CLES = ['x', 'y', 'z', 's', 'tour', 'pique'];
export function rangee(zone, { objets, scene, calme, cadrer, prise = () => {}, eclairer, vivre = () => false, vue: aVue }) {
  const toile = zone.querySelector('canvas'), boutons = [...zone.querySelectorAll('button')], camera = new THREE.PerspectiveCamera(20, 1, .5, 60), fuite = ressort(0, 40), point = new THREE.Vector3();
  let cadre = null, ici = null, main = null, tire = false;
  for (const o of objets) { Object.assign(o, { x: ressort(0, 70), y: ressort(0, 70), z: ressort(0, 70), s: ressort(1, 70), tour: ressort(o.repos[0], 42, .82), pique: ressort(o.repos[1], 50) }); scene.add(o.tout); }

  /* Où chacun va : celui qu'on tient devant, les voisins s'écartent */
  function placer(vite) {
    objets.forEach((o, i) => {
      const p = i === ici ? cadre.devant(i) : { ...cadre.places[i] }, but = i === ici ? o.pris : o.repos; if (ici !== null && i !== ici) p.x += cadre.ecarter(i, ici);
      o.x.vers = p.x; o.y.vers = p.y; o.z.vers = p.z ?? 0; o.s.vers = p.s ?? 1; o.pique.vers = but[1]; if (main?.i !== i) o.tour.vers = but[0] + Math.round((o.tour.vers - but[0]) / TOUR) * TOUR;
      if (vite) for (const k of CLES) { o[k].x = o[k].vers; o[k].v = 0; }
      point.set(p.x, p.y, p.z ?? 0).applyMatrix4(camera.matrixWorldInverse); const u = v.h / (2 * Math.tan(camera.fov * Math.PI / 360) * -point.z), m = camera.projectionMatrix.elements, s = p.s ?? 1;
      const cx = v.l / 2 * (1 + point.x * m[0] / -point.z), cy = v.h / 2 * (1 - point.y * m[5] / -point.z), l = o.l * s * u, h = o.h * s * u;
      Object.assign(boutons[i].style, { width: `${l.toFixed(1)}px`, height: `${h.toFixed(1)}px`, left: `${(cx - l / 2).toFixed(1)}px`, top: `${(cy - h / 2).toFixed(1)}px`, zIndex: i === ici ? 2 : 1 }); boutons[i].setAttribute('aria-expanded', i === ici);
    });
    v.reveiller();
  }
  /* Un demi-tour pour qui a un dos ; un tour complet pour les autres */
  function prendre(i) {
    const avant = ici; ici = i === ici ? null : i; if (ici !== null && !objets[ici].demi) objets[ici].tour.vers += TOUR; placer(); if (avant !== ici) prise(ici, avant);
  }
  const v = vue(toile, {
    scene, camera, eclairer, vue: aVue,
    tailler(l, h) { cadre = cadrer(l, h); camera.aspect = l / h; const [x, y, z] = cadre.regard ?? [0, 0, 1], d = cadre.champ / 2 / Math.tan(camera.fov * Math.PI / 360), n = Math.hypot(x, y, z), cy = cadre.centre ?? 0; camera.position.set(x / n * d, cy + y / n * d, z / n * d); camera.lookAt(0, cy, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); placer(!v.pose); v.pose = true; },
    vivre(dt) {
      const b = toile.getBoundingClientRect(); fuite.vers = calme ? 0 : borner((b.top + b.height / 2) / innerHeight - .5, -.8, .8); let bouge = avancer(fuite, dt, calme) || !!main;
      objets.forEach((o, i) => { for (const k of CLES) if (!(k === 'tour' && main?.glisse && main.i === i)) bouge = avancer(o[k], dt, calme) || bouge; o.tout.position.set(o.x.x, o.y.x, o.z.x); o.tout.scale.setScalar(o.s.x); o.tout.rotation.set(o.pique.x, o.tour.x + fuite.x * (i === ici ? .1 : .55), 0); });
      return vivre(dt) || bouge;
    },
  });
  addEventListener('scroll', () => { if (v.visible) v.reveiller(); }, { passive: true });

  /* Le doigt : à l'horizontale il tourne l'objet, à la verticale la page défile */
  boutons.forEach((b, i) => b.addEventListener('click', e => { if (tire && e.detail) return; prendre(i); }));
  zone.addEventListener('pointerdown', e => { const i = boutons.indexOf(e.target.closest('button')); tire = false; if (i >= 0 && !e.button) main = { i, id: e.pointerId, x: e.clientX, t: e.timeStamp, v: 0 }; });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== main?.id) return; const o = objets[main.i], dx = e.clientX - main.x; if (!main.glisse) { if (Math.abs(dx) < 7) return; main.glisse = tire = true; zone.setPointerCapture(main.id); zone.classList.add('est-tire'); }
    const pas = dx * TOUR / Math.min(560, v.l * 1.2), dt = Math.max(8, e.timeStamp - main.t) / 1000; o.tour.x += pas; o.tour.vers = o.tour.x; main.v = main.v * .5 + pas / dt * .5; main.x = e.clientX; main.t = e.timeStamp; v.reveiller();
  });
  for (const g of ['pointerup', 'pointercancel']) zone.addEventListener(g, e => {
    if (e.pointerId !== main?.id) return; const { i, glisse, v: elan } = main, o = objets[i]; main = null; if (!glisse) return; zone.classList.remove('est-tire'); o.tour.v = borner(elan, -12, 12); o.tour.vers = o.tour.x + o.tour.v * .22;
    if (o.demi && (Math.cos(o.tour.vers) > 0) !== (i === ici)) prendre(i); else placer();
  });
  zone.addEventListener('keydown', e => { if (e.key === 'Escape' && ici !== null) prendre(ici); });
  return { v, prendre, onde() { objets.forEach((o, i) => setTimeout(() => { o.tour.vers += TOUR; v.reveiller(); }, calme ? 0 : i * 110)); } };
}
