// Le dépliant des rayons : une seule feuille pliée en accordéon, une vraie charnière au milieu de chaque image. Un
// rayon s'ouvre, les autres se replient ; la largeur totale ne change jamais.
//   tete : où l'on en est, de 0 au dernier rayon, un nombre à virgule ; le doigt le tire, un toucher l'envoie, un
//     ressort l'arrête
import { THREE, vue, image, avancer, ressort, borner } from './rendu.js';

export async function deplier(zone, { calme }) {
  const LOIN = 3000, toile = zone.querySelector('canvas'), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(20, 1, 1000, 5000), tete = ressort(0, 46), moitie = new THREE.PlaneGeometry(1, 1).translate(.5, 0, 0);
  /* Deux moitiés par image : la gauche tient par son bord gauche, la droite par son bord droit ; entre deux
     images, le pli est toujours devant */
  const feuilles = await Promise.all([...zone.querySelectorAll('li')].map(async li => {
    const photo = await image(li.querySelector('img').src), pans = [0, .5].map(de => { const t = new THREE.Texture(photo); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.x = .5; t.offset.x = de; t.needsUpdate = true; const pan = new THREE.Mesh(moitie, new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scene.add(pan); return pan; });
    return { li, bouton: li.querySelector('button'), nom: li.querySelector('b'), pans };
  })), N = feuilles.length; let large = 0, plie = 0, main = null, tire = false;

  /* La largeur que prend une feuille donne son angle ; une moitié pliée prend moins la lumière */
  function poser() {
    let x = 0; for (const [i, f] of feuilles.entries()) {
      const a = Math.max(0, 1 - Math.abs(i - tete.x)), l = plie + (large - plie) * a, angle = Math.acos(borner(l / large)), [g, d] = f.pans;
      g.position.x = x - v.l / 2; g.rotation.y = angle; d.position.x = x - v.l / 2 + l - Math.cos(angle) * large / 2; d.position.z = -Math.sin(angle) * large / 2; d.rotation.y = -angle;
      g.material.color.setScalar(1 - .42 * (1 - a)); d.material.color.setScalar(1 - .1 * (1 - a)); for (const p of f.pans) p.scale.set(large / 2 + .3, v.h, 1);
      f.li.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; f.bouton.style.width = `${l.toFixed(1)}px`; f.nom.style.opacity = borner(a * 3 - 2); x += l;
    }
  }
  const v = vue(toile, {
    scene, camera, vivre(dt) { const bouge = main?.tire || avancer(tete, dt, calme); poser(); return bouge; },
    /* Un point de la feuille à plat : un pixel de la page */
    tailler(l, h) { camera.fov = 2 * Math.atan(h / 2 / LOIN) * 180 / Math.PI; camera.aspect = l / h; camera.position.z = LOIN; camera.updateProjectionMatrix(); large = h * 700 / 920; plie = (l - large) / (N - 1); },
  });
  const aller = i => { tete.vers = borner(i, 0, N - 1); feuilles.forEach((f, k) => f.bouton.setAttribute('aria-expanded', k === tete.vers)); v.reveiller(); };

  feuilles.forEach((f, i) => f.bouton.addEventListener('click', e => { if (tire && e.detail) return; aller(i === tete.vers ? (i + 1) % N : i); }));
  /* Tirer vers la gauche ouvre la suivante */
  zone.addEventListener('pointerdown', e => { tire = false; if (!e.button) main = { id: e.pointerId, x: e.clientX, de: tete.x, t: e.timeStamp, v: 0 }; });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== main?.id) return; if (!main.tire) { if (Math.abs(e.clientX - main.x) < 7) return; main.tire = tire = true; main.x = e.clientX; zone.setPointerCapture(main.id); zone.classList.add('est-tire'); }
    const but = borner(main.de - (e.clientX - main.x) / (large * .55), 0, N - 1); main.v = (but - tete.x) / Math.max(8, e.timeStamp - main.t) * 1000; main.t = e.timeStamp; tete.x = but; v.reveiller();
  });
  for (const g of ['pointerup', 'pointercancel']) zone.addEventListener(g, e => { if (e.pointerId !== main?.id) return; const { tire: oui, v: elan } = main; main = null; zone.classList.remove('est-tire'); if (oui) { tete.v = borner(elan, -9, 9); aller(Math.round(tete.x + tete.v * .16)); } });
  zone.classList.add('est-3d'); aller(0);
}
