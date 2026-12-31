// L'étagère : les vrais objets de la boutique, posés sur leur planche de chêne. On en prend un, il s'avance et fait
// un tour ; on le tourne au doigt.
// Les modèles sont ceux de Cab Store (modules/etagere/modeles, CC BY 4.0, auteurs crédités dans le portfolio) : on
// corrige là-bas.
import { THREE, studio, modele, image } from './rendu.js';
import { rangee } from './rangee.js';

/* La place de chacun [largeur, hauteur] au plus, et comment il se tient ; ses teintes, quand le modèle les attend */
const POSES = {
  'airpods-pro-2': { place: [.72, .6], tour: -.3 }, 'nintendo-switch': { place: [1.24, .62], tour: -.32 }, 'playstation-5': { place: [1.1, 1.36], tour: -.5 },
  'wh-1000xm4': { place: [.95, 1], tour: -.5, teinte: '#17181b' }, 'apple-watch-se-2': { place: [.62, .86], tour: -.42, teinte: '#c9ccd2', bracelet: '#4f5d27' },
};
/* L'écran d'un objet : la vague de la boutique, dans le kaki */
function fond() {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), g = c.getContext('2d'); g.fillStyle = '#b7d36b'; g.fillRect(0, 0, 512, 512);
  [['#8aa548', 170, 60], ['#4f5d27', 290, 190], ['#333c18', 400, 330]].forEach(([k, a, b]) => { g.fillStyle = k; g.beginPath(); g.moveTo(0, a); g.bezierCurveTo(190, b - 60, 300, a + 130, 512, b); g.lineTo(512, 512); g.lineTo(0, 512); g.fill(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return t;
}
async function objet(nom) {
  const corps = await modele(new URL(`modeles/${nom}.glb`, import.meta.url)), { place, tour, ...teintes } = POSES[nom], boite = new THREE.Box3().setFromObject(corps), t = boite.getSize(new THREE.Vector3()), k = Math.min(place[0] / t.x, place[1] / t.y), tout = new THREE.Group();
  corps.position.sub(boite.getCenter(new THREE.Vector3())).multiplyScalar(k); corps.scale.multiplyScalar(k); tout.add(corps);
  corps.traverse(o => { const m = o.material; if (!m) return; if (teintes[m.name]) m.color.set(teintes[m.name]); if (m.name.startsWith('ecran')) o.material = new THREE.MeshBasicMaterial({ map: fond(), toneMapped: false }); });
  return { tout, l: t.x * k, h: t.y * k, repos: [tour, 0], pris: [tour, .06] };
}

export async function etagere(zone, { src, calme }) {
  const boutons = [...zone.querySelectorAll('button')], [chene, ...objets] = await Promise.all([image(src('chene')), ...boutons.map(b => objet(b.dataset.modele))]), scene = new THREE.Scene(), EP = .13, PROF = 1.25;
  /* La planche : le fil du bois dans sa longueur, sur le dessus comme sur le chant */
  const fil = (l, h) => { const t = new THREE.Texture(chene); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(l, h); t.anisotropy = 8; t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: .62, metalness: 0 }); };
  const dessus = fil(8, .7), chant = fil(8, .08), planches = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(14, EP, PROF), [chant, chant, dessus, chant, chant, chant]); scene.add(m); return m; });
  const lampe = new THREE.DirectionalLight('#fff4e4', 1.1); lampe.position.set(-4, 6, 7); scene.add(lampe);

  const r = rangee(zone, {
    objets, scene, calme, eclairer: g => { scene.environment = studio(g); scene.environmentIntensity = .72; },
    /* Large : une planche. Étroit : deux, deux objets puis trois */
    cadrer(l, h) {
      const debout = l / h < 1.35, champ = debout ? 4.36 : Math.max(2.02, 6.3 * h / l), W = champ * l / h, rangs = debout ? [[2, 1], [0, 3, 4]] : [[0, 1, 2, 3, 4]], places = [], haut = 1.72;
      rangs.forEach((rang, n) => { const y = debout ? (n ? -haut : 0) : -.72, large = rang.reduce((t, i) => t + objets[i].l, 0), marge = debout ? .13 : .55, air = Math.min(debout ? .3 : .62, (W - marge * 2 - large) / (rang.length - 1)); let x = -(large + air * (rang.length - 1)) / 2; planches[n].position.set(0, y - EP / 2, 0); for (const i of rang) { places[i] = { x: x + objets[i].l / 2, y: y + objets[i].h / 2, z: .1 }; x += objets[i].l + air; } });
      planches[1].visible = debout; const Z = debout ? 1.5 : 1, loupe = 1 / (1 - Z / (champ / 2 / Math.tan(Math.PI / 18)));   // devant, un objet paraît plus grand et plus loin du milieu : on le ramène au-dessus de sa place
      return { champ, places, regard: [0, .16, 1], centre: debout ? -.3 : -.05, ecarter: (i, ici) => places[i].y - objets[i].h / 2 === places[ici].y - objets[ici].h / 2 ? Math.sign(places[i].x - places[ici].x) * (debout ? 0 : .22) : 0, devant: i => ({ x: places[i].x / loupe, y: places[i].y + .16, z: Z, s: debout ? 1.02 : 1.14 }) };
    },
  });
  zone.classList.add('est-3d'); return r;
}
