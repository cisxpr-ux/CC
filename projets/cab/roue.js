// L'éventail de l'accueil de Cab Store (modules/eventail) : une ronde de verre dont quatre cartes s'ouvrent, le métal
// y descend ; on en touche une, elle s'avance et dit sa phrase.
// Les places, les vitesses et la matière sont celles du site ; ici, la roue partage la scène de la fiche (rendu.js).
// Une forme à changer se change là-bas d'abord.
import { THREE as T, vue, borner, doux, meler } from './rendu.js';
import { lumiere, photo, matiere } from './matiere.js';

export async function roue(zone, { calme }) {
  const L = 1, H = 1.6, VERRES = 9, toile = zone.querySelector('canvas'), boutons = [...zone.querySelectorAll('button')], porte = boutons.length, scene = new T.Scene(), camera = new T.PerspectiveCamera(20, 1, 1, 80), neutre = new T.Color('#c9ccc6');
  const forme = new T.Shape(), x = L / 2, y = H / 2, r = .085;
  forme.moveTo(-x + r, -y); forme.lineTo(x - r, -y); forme.quadraticCurveTo(x, -y, x, -y + r); forme.lineTo(x, y - r); forme.quadraticCurveTo(x, y, x - r, y); forme.lineTo(-x + r, y); forme.quadraticCurveTo(-x, y, -x, y - r); forme.lineTo(-x, -y + r); forme.quadraticCurveTo(-x, -y, -x + r, -y);
  const volume = new T.ExtrudeGeometry(forme, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -.015);
  const photos = await Promise.all(boutons.map(b => photo(b.querySelector('img')))), teintes = boutons.map(b => new T.Color(getComputedStyle(b.parentNode).getPropertyValue('--metal').trim()));
  /* rang : sa place dans la ronde, de gauche à droite ; les quatre portes sont au milieu */
  const cartes = Array.from({ length: VERRES * 2 + porte }, (_, rang) => { const n = rang - VERRES, est = n >= 0 && n < porte, o = new T.Mesh(volume, matiere(est ? teintes[n] : neutre, est ? photos[n] : null)); scene.add(o); return { o, u: o.material.userData.nombres, rang, n: est ? n : null, avance: 0, metal: 0 }; });
  const milieu = (cartes.length - 1) / 2, etat = { arrive: 0, ouvert: 0, pris: null, rayon: 3, depuis: 0, joue: false, vu: false };

  /* La place d'une carte : son angle autour de la roue, son tour sur elle-même (de face quand elle est ouverte),
     sa distance au moyeu */
  function placer(c) {
    const o = etat.ouvert, ecart = c.rang - milieu, ferme = ecart * .148 - (1 - etat.arrive) * 1.5, pas = 1.08 / (etat.rayon - .64), bord = pas * porte / 2, cote = Math.sign(ecart) * (bord + .04 + (Math.abs(ecart) - porte / 2) * .37 / etat.rayon);
    const angle = meler(ferme, c.n === null ? cote : (c.n - (porte - 1) / 2) * pas, o), d = etat.rayon + (c.n === null ? -.1 * o : .16 * o) - c.avance * .2;
    c.o.position.set(Math.sin(angle) * d, Math.cos(angle) * d, (c.n === null ? 0 : .12 * o) + c.rang * .012 + c.avance * .9);
    c.o.rotation.set(0, 0, -angle * (1 - c.avance * .55)); c.o.rotateY(meler(.72, c.n === null ? .98 : 0, o) - (c.n === null ? 0 : (1 - c.avance) * .16 * o * Math.sign(ecart))); c.o.scale.setScalar(1 + c.avance * .2);
    c.u.metal.value = c.metal; c.o.material.depthWrite = c.metal > .5; c.o.renderOrder = c.avance > .01 ? 90 : c.n === null ? c.rang : 40 + c.rang;
    c.u.estompe.value = borner((1.62 - Math.abs(angle)) / .5); c.o.visible = c.u.estompe.value > .01;
  }
  /* Le vrai bouton suit sa carte */
  const point = new T.Vector3();
  function poserBoutons() {
    for (const c of cartes) if (c.n !== null) { const s = c.o.scale.x, u = v.h / (2 * Math.tan(camera.fov * Math.PI / 360) * (camera.position.z - c.o.position.z)); point.copy(c.o.position).project(camera); Object.assign(boutons[c.n].style, { width: `${(L * s * u).toFixed(1)}px`, height: `${(H * s * u).toFixed(1)}px`, transform: `translate(${((point.x + 1) / 2 * v.l).toFixed(1)}px,${((1 - point.y) / 2 * v.h).toFixed(1)}px) translate(-50%,-50%)`, zIndex: c.avance > .5 ? 2 : 1 }); }
  }
  const vers = (a, b, t) => Math.abs(b - a) < .002 ? b : a + (b - a) * t;
  const v = vue(toile, {
    scene, camera, eclairer: g => { const s = lumiere(g); for (const c of cartes) c.o.material.envMap = s; },
    vue(part) { if (part >= .35 && !etat.vu) { etat.vu = etat.joue = true; if (calme) etat.depuis = 9; v.reveiller(); } },
    /* Le moyeu en bas, au milieu ; la roue touche presque le haut ; assez de large au téléphone pour les quatre
       cartes */
    tailler(l, h) { camera.aspect = l / h; const large = Math.max(6.1, Math.min(9.6, l / h * 5.2)), haut = large / camera.aspect; etat.rayon = Math.min(l > 700 ? 3.3 : 2.75, haut * .68); camera.position.set(0, etat.rayon + 1.28 - haut / 2, haut / 2 / Math.tan(camera.fov * Math.PI / 360)); camera.lookAt(0, camera.position.y, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); },
    vivre(dt) {
      let bouge = etat.joue; if (etat.joue) { etat.depuis += dt; etat.arrive = 1 - (1 - borner(etat.depuis / 1.1)) ** 3; etat.ouvert = doux(borner((etat.depuis - .55) / .95)); etat.joue = etat.depuis < 1.5; }
      for (const c of cartes) if (c.n !== null) { const pris = etat.pris === c.n, veut = etat.ouvert > .45 + c.n * .1 && (etat.pris === null || pris) ? 1 : 0, a = vers(c.avance, +pris, calme ? 1 : 1 - Math.exp(-dt * 9)), m = vers(c.metal, veut, calme ? 1 : 1 - Math.exp(-dt * 5)); bouge ||= a !== c.avance || m !== c.metal; c.avance = a; c.metal = m; }
      cartes.forEach(placer); poserBoutons(); return bouge;
    },
  });
  function prendre(n) { etat.pris = etat.pris === n ? null : n; zone.classList.toggle('est-pris', etat.pris !== null); boutons.forEach((b, i) => { const la = i === etat.pris; b.setAttribute('aria-expanded', la); b.parentNode.classList.toggle('est-la', la); }); v.reveiller(); }
  boutons.forEach((b, i) => b.addEventListener('click', () => prendre(i))); zone.addEventListener('keydown', e => { if (e.key === 'Escape' && etat.pris !== null) prendre(etat.pris); });
  zone.classList.add('est-3d');
}
