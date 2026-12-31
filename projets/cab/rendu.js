// Une seule scène de la carte graphique pour toute la fiche : elle dessine chaque vue à son tour, puis la recopie dans la toile de la page. Un téléphone n'en supporte que huit.
//   const v = vue(toile, { scene, camera, eclairer(rendu), tailler(l, h), vivre(dt) → bouge encore ? })   v.reveiller()
// Rien ne tourne hors de l'écran, ni quand tout est posé. Plus aucune vue proche : la carte est rendue, et reprise au retour ; la dernière image reste dans la page.
import * as THREE from '../../lib/three.module.js';
export { THREE };
export const borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), meler = (a, b, k) => a + (b - a) * k, doux = t => t * t * (3 - 2 * t);

const vues = new Set(); let rendu = null, demande = 0, avant = 0, depart = 0;

/* La carte : prise à l'approche, rendue une seconde après le départ de la dernière vue */
function prendre() {
  clearTimeout(depart); if (rendu) return;
  rendu = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  rendu.setPixelRatio(Math.min(devicePixelRatio, 2)); rendu.toneMapping = THREE.NeutralToneMapping; rendu.setScissorTest(true);
}
function rendre() { for (const v of vues) { v.prete = null; v.nette = false; } rendu.dispose(); rendu.forceContextLoss(); rendu = null; }

async function preparer(v) {
  prendre(); const r = rendu; v.prete ??= (async () => { v.eclairer?.(r); await r.compileAsync(v.scene, v.camera); if (rendu !== r) return false; v.nette = true; return true; })();
  if (await v.prete) reveiller(v);
}
const autour = new IntersectionObserver(l => { for (const e of l) { const v = [...vues].find(v => v.toile === e.target); v.proche = e.isIntersecting; if (v.proche) preparer(v); } if (rendu && ![...vues].some(v => v.proche)) { clearTimeout(depart); depart = setTimeout(rendre, 1000); } }, { rootMargin: '400px 0px' });
const devant = new IntersectionObserver(l => { for (const e of l) { const v = [...vues].find(v => v.toile === e.target); v.visible = e.isIntersecting; v.vue?.(e.intersectionRatio); if (v.visible) reveiller(v); } }, { threshold: [0, .15, .35, .5] });

function dessiner(v) {
  const { toile, l, h } = v, k = rendu.getPixelRatio(), t = rendu.getSize(new THREE.Vector2()), W = Math.round(l * k), H = Math.round(h * k);
  if (t.x < l || t.y < h) rendu.setSize(Math.max(t.x, l), Math.max(t.y, h), false);
  rendu.setViewport(0, 0, l, h); rendu.setScissor(0, 0, l, h); rendu.render(v.scene, v.camera);
  if (toile.width !== W || toile.height !== H) { toile.width = W; toile.height = H; }
  v.feuille.clearRect(0, 0, W, H); v.feuille.drawImage(rendu.domElement, 0, rendu.domElement.height - H, W, H, 0, 0, W, H);
}
function battre(t) {
  demande = 0; const dt = Math.min(.034, Math.max(.001, (t - avant) / 1000)); avant = t; let encore = false;
  for (const v of vues) if (v.visible && v.nette && v.prete && rendu && v.l) { if (!v.eveil) continue; v.eveil = v.vivre(dt); dessiner(v); encore ||= v.eveil; }
  if (encore) lancer();
}
const lancer = () => { if (!demande) { if (performance.now() - avant > 60) avant = performance.now() - 16; demande = requestAnimationFrame(battre); } };
const reveiller = v => { v.eveil = true; lancer(); };

export function vue(toile, v) {
  Object.assign(v, { toile, feuille: toile.getContext('2d'), l: 0, h: 0, eveil: true, reveiller: () => reveiller(v) }); vues.add(v);
  new ResizeObserver(() => { const l = toile.clientWidth, h = toile.clientHeight; if (!l || !h || (l === v.l && h === v.h)) return; v.l = l; v.h = h; v.tailler(l, h); reveiller(v); }).observe(toile);
  autour.observe(toile); devant.observe(toile); return v;
}

/* Un ressort amorti, interruptible : on change « vers », il repart d'où il est */
export const ressort = (x, raideur = 60, frein = 1) => ({ x, v: 0, vers: x, raideur, frein });
export function avancer(r, dt, calme) {
  if (r.x === r.vers && !r.v) return false;
  if (calme) { r.x = r.vers; r.v = 0; return true; }
  const c = 2 * Math.sqrt(r.raideur) * r.frein; for (let i = 0; i < 4; i++) { r.v += (r.raideur * (r.vers - r.x) - c * r.v) * dt / 4; r.x += r.v * dt / 4; }
  if (Math.abs(r.vers - r.x) < .0004 && Math.abs(r.v) < .003) { r.x = r.vers; r.v = 0; } return true;
}

/* Le studio du photographe : une salle claire, un grand panneau au-dessus, un de chaque côté, une bande devant. Le même pour les iPhone et l'étagère, calculé une fois par carte */
const studios = new WeakMap();
export function studio(r) {
  if (studios.has(r)) return studios.get(r);
  const salle = new THREE.Scene(), panneau = (x, y, z, l, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); salle.add(m); };
  salle.background = new THREE.Color(.34, .34, .35); panneau(0, 9, 3, 12, 6, 5); panneau(-9, 2, 3, 4, 10, 4.2); panneau(9, 1, 1, 2, 10, 5); panneau(4, 5, 10, 7, 4, 2.4); panneau(-3, -8, 5, 10, 2, .8); panneau(0, 3, -10, 9, 4, 2);
  const f = new THREE.PMREMGenerator(r), image = f.fromScene(salle, .03).texture; f.dispose(); studios.set(r, image); return image;
}

/* Les modèles .glb se lisent avec le lecteur de Cab Store (responsive/modele.js), qui attend THREE sur la page */
let lecteur; export const modele = async adresse => { lecteur ??= new Promise((ok, non) => { window.THREE = THREE; document.head.append(Object.assign(document.createElement('script'), { src: '../../responsive/modele.js', onload: ok, onerror: non })); }); await lecteur; return CabModele(adresse); };
export const image = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
