// L'atelier : une seule carte graphique pour toute la fiche. Il dessine une vue après l'autre dans sa toile cachée,
// puis pose l'image dans la toile de la vue ; rien ne tourne quand on ne voit rien.
//   const a = ouvrir(dossier des images)   a.vue(toile, { scene, battre(t, dt, l, h) })   a.image(nom)   a.fermer() :
//     la carte graphique est rendue, la dernière image reste
// L'unité d'une scène est le pixel : au plan z = 0, un objet a exactement sa taille dans la page.
import * as THREE from '../../../lib/three.module.js';
export { THREE };
export const LOIN = 1500, borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, doux = v => (v = borner(v), v * v * (3 - 2 * v)), pose = v => 1 - (1 - borner(v)) ** 3, rebond = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 - 2 ** (-9 * v) * Math.cos(v * 13);

// Le studio, celui des sauces et des enseignes : une grande boîte à lumière en haut à gauche, une fenêtre étroite à
// droite, un sol chaud
function studio(rendu) {
  const s = new THREE.Scene(), mur = (c, f, l, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color('#5f5a55'); mur('#fff8ee', 9, 7, 5, -6, 6, 5); mur('#ffffff', 7, 1.2, 9, 7, 1, 5); mur('#ffffff', 1.5, 14, 14, 0, 0, 13); mur('#ff9a4a', 1.4, 18, 8, 0, -9, 2);
  const p = new THREE.PMREMGenerator(rendu), env = p.fromScene(s, .03).texture; p.dispose(); return env;
}

export function ouvrir(dossier) {
  const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }), env = studio(rendu), vues = [], charge = new THREE.TextureLoader(), px = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 2 : 1.6); let n = 0, avant = 0, L = 0, H = 0;
  rendu.setPixelRatio(1); rendu.setClearColor(0, 0); rendu.autoClear = false;
  const oeil = new IntersectionObserver(l => { for (const e of l) vues.find(v => v.toile === e.target).vu = e.isIntersecting; n ||= requestAnimationFrame(battre); });
  function battre(t) {
    n = 0; const dt = Math.min((t - avant) / 1000, .05); avant = t; let encore = false;
    for (const v of vues) if (v.vu) {
      encore = true; const l = v.toile.clientWidth, h = v.toile.clientHeight, W = Math.round(l * px), K = Math.round(h * px); if (!W || !K) continue;
      if (W > L || K > H) { L = Math.max(L, W); H = Math.max(H, K); rendu.setSize(L, H, false); } if (v.toile.width !== W || v.toile.height !== K) { v.toile.width = W; v.toile.height = K; }
      Object.assign(v.oeil, { aspect: l / h, fov: 2 * Math.atan(h / 2 / LOIN) * 180 / Math.PI }); v.oeil.position.z = LOIN; v.oeil.updateProjectionMatrix(); v.battre(t / 1000, dt, l, h);
      rendu.setViewport(0, 0, W, K); rendu.clear(); rendu.render(v.scene, v.oeil); v.feuille.clearRect(0, 0, W, K); v.feuille.drawImage(rendu.domElement, 0, H - K, W, K, 0, 0, W, K);
    }
    if (encore) n ||= requestAnimationFrame(battre);
  }
  return {
    vue(toile, v) { v.scene.environment = env; v.scene.environmentIntensity = .4; const jour = new THREE.DirectionalLight('#fff8f0', 1.6); jour.position.set(-500, 700, 900); v.scene.add(jour); vues.push(Object.assign(v, { toile, feuille: toile.getContext('2d'), oeil: new THREE.PerspectiveCamera(20, 1, 200, 4000) })); oeil.observe(toile); return v; },
    async image(nom) { const t = await charge.loadAsync(`${dossier}${nom}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; },
    fermer() { cancelAnimationFrame(n); n = -1; oeil.disconnect(); for (const v of vues) v.scene.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); rendu.dispose(); rendu.forceContextLoss(); },
  };
}

/* ---------- Tailler ---------- */
// Une plaque, une assiette : son bord relevé, une épaisseur, un bord arrondi, et `creux(s)`, la hauteur de la face
// selon la part du rayon. Trois matières : la face, la tranche, le dos. (Même taille que sur le vrai site.)
export function tailler({ bord, haut }, { epais = .05, biseau = .02, creux = () => 0, anneaux = [0, .5, 1] }) {
  const n = bord.length, P = [], U = [], F = [], g = new THREE.BufferGeometry(), dehors = bord.map((_, k) => { const [a, b] = bord[(k + n - 2) % n], [c, d] = bord[(k + 2) % n], l = Math.hypot(c - a, d - b) || 1; return [(b - d) / l, (c - a) / l]; });
  const sens = bord.reduce((s, [x, y], k) => s + x * bord[(k + 1) % n][1] - bord[(k + 1) % n][0] * y, 0) > 0 ? 1 : -1, dans = bord.map(([x, y], k) => [x + dehors[k][0] * sens * biseau, y + dehors[k][1] * sens * biseau]);
  const rang = f => { for (let k = 0; k <= n; k++) { const [x, y, z, i = [x, y]] = f(k % n); P.push(x, y, z); U.push((i[0] + 1) / 2, .5 + i[1] / haut / 2); } }, face = (s, e) => rang(k => [dans[k][0] * s, dans[k][1] * s, e * epais / 2 + creux(s)]);
  const coudre = (de, combien, groupe) => { const d = F.length; for (let r = de; r < de + combien - 1; r++) for (let k = 0; k < n; k++) { const a = r * (n + 1) + k, b = a + 1, c = a + n + 1, e = c + 1; F.push(...(sens > 0 ? [a, c, b, b, c, e] : [a, b, c, b, e, c])); } g.addGroup(d, F.length - d, groupe); };
  const A = anneaux.length, B = 8; anneaux.forEach(s => face(s, 1)); coudre(0, A, 0);
  for (let j = 0; j <= B; j++) { const a = j / B * Math.PI; rang(k => [dans[k][0] - dehors[k][0] * sens * biseau * Math.sin(a), dans[k][1] - dehors[k][1] * sens * biseau * Math.sin(a), Math.sign(Math.cos(a) || 1) * (epais / 2 - biseau) + biseau * Math.cos(a) + creux(1), dans[k]]); } coudre(A, B + 1, 1);
  [...anneaux].reverse().forEach(s => face(s, -1)); coudre(A + B + 1, A, 2);
  g.setIndex(F); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
// Une figurine : le dessin découpé au plus juste, trous compris, dans une matière épaisse aux bords arrondis
export function decouper({ bord: { tour, trous }, haut }, epais = .12) {
  const s = new THREE.Shape(tour.map(p => new THREE.Vector2(...p))); s.holes = trous.map(t => new THREE.Path(t.map(p => new THREE.Vector2(...p))));
  const g = new THREE.ExtrudeGeometry(s, { depth: epais - .03, bevelThickness: .015, bevelSize: .008, bevelOffset: -.008, bevelSegments: 2, curveSegments: 1 }), p = g.attributes.position, u = g.attributes.uv; g.translate(0, 0, .015 - epais / 2);
  for (let k = 0; k < p.count; k++) u.setXY(k, (p.getX(k) + 1) / 2, .5 + p.getY(k) / haut / 2); return g;
}

/* ---------- Prendre en main ---------- */
// Le doigt ou la souris fait tourner l'objet ; lâché, il garde son élan puis revient de face. Un simple toucher (ou
// Entrée) : `toucher`. La page défile toujours par-dessus (touch-action: pan-y).
export function enMain(zone, { tourner, lacher, toucher }) {
  let x = 0, y = 0, v = 0, chemin = 0, tenu = false, quand = 0;
  const fin = () => { if (!tenu) return; tenu = false; zone.classList.remove('est-tenu'); lacher(performance.now() - quand > 90 ? 0 : v); };
  zone.addEventListener('pointerdown', e => { if (e.button) return; [x, y, v, chemin, tenu] = [e.clientX, e.clientY, 0, 0, true]; zone.setPointerCapture(e.pointerId); });
  zone.addEventListener('pointermove', e => { if (!tenu) return; const dx = e.clientX - x, dy = e.clientY - y, t = performance.now(); chemin += Math.abs(dx) + Math.abs(dy); if (chemin > 6) zone.classList.add('est-tenu'); v = mix(v, dx / Math.max(4, t - quand), .5); [x, y, quand] = [e.clientX, e.clientY, t]; tourner(dx, dy); });
  zone.addEventListener('pointerup', fin); zone.addEventListener('pointercancel', fin); zone.addEventListener('click', e => { if (chemin < 7 || !e.detail) toucher(e); chemin = 0; });
}
