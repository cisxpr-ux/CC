// Les couleurs : cinq vrais iPhone 15, de dos, un par couleur de la palette. Ils arrivent en aluminium nu ; la
// peinture leur coule dessus, comme sur les murs de la boutique.
// On en touche un : il s'avance, montre sa face, son écran se remplit de la couleur exacte, avec son nom et son code,
// déjà copié.
// Le modèle : modules/console/ecrans/responsive/iphone-15.glb, celui de Cab Store (fiedleradam358, CC BY 4.0, crédité
// dans le portfolio). Une seule géométrie pour les cinq.
import { THREE, studio, modele, image, ressort, avancer } from './rendu.js';
import { rangee } from './rangee.js';

/* La coulure, la même pour la coque et pour l'écran : une nappe qui descend, et neuf gouttes qui prennent de l'avance. x et y vont de 0 à 1, y depuis le haut.
   Rend (sens du bord le plus proche, sa distance) : plus de zéro, c'est peint */
const COULE = `
  uniform float coule, graine;
  float hasard(float n) { return fract(sin(n * 91.7 + graine) * 43758.5453); }
  vec3 peinture(vec2 p) {
    float bas = coule * 1.14 - .06, elan = sin(min(coule, 1.) * 3.1416); vec3 r = vec3(0., -1., (bas - p.y) * 2.);
    for (int i = 0; i < 9; i++) {
      float k = float(i), x = p.x - (k + .5 + (hasard(k) - .5) * .7) / 9., l = .018 + .022 * hasard(k + 20.), bout = (bas + elan * (.1 + .34 * hasard(k + 40.)) - p.y) * 2. - l, col = elan * l * 1.7 * exp(-max(abs(x) - l, 0.) / (l * .7));
      float d = l - (bout > 0. ? abs(x) : length(vec2(x, bout))); if (d > r.z) r = vec3(bout > 0. ? vec2(sign(x), 0.) : normalize(vec2(x, bout)), d); if (r.z < 0.) r.z = max(r.z, (bas - p.y) * 2. + col);
    }
    return r;
  }`;

/* Le verre dépoli du dos et l'aluminium de la tranche : une seule matière, le sens de la surface décide. Un bombé que l'œil ne voit pas fait glisser la lumière sur le dos ; au bord, la peinture a son épaisseur */
function coque(teinte, graine) {
  const m = new THREE.MeshStandardMaterial({ color: teinte }), u = { coule: { value: 0 }, graine: { value: graine } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLieu, vSens, vX, vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLieu = position; vSens = normal; vX = normalMatrix[0]; vY = normalMatrix[1];');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLieu, vSens, vX, vY; ${COULE}`)
      .replace('#include <color_fragment>', 'float dos = smoothstep(.8, .97, -normalize(vSens).z); vec3 couche = peinture(vec2(vLieu.x + .5, .5 - vLieu.y * .5)); float fait = smoothstep(-.003, .003, couche.z), bord = fait * (1. - clamp(couche.z / .022, 0., 1.)); diffuseColor.rgb = mix(vec3(.8, .81, .83), diffuseColor.rgb, fait);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.3, mix(.26, .36, dos), fait), .14, bord);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(.85, mix(.8, .3, dos), fait) * (1. - bord);')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + dos * (vX * vLieu.x * .5 + vY * vLieu.y * .24) + (vX * couche.x + vY * couche.y) * bord * bord * .9);');
  };
  m.customProgramCacheKey = () => 'cab-coque'; return { m, u };
}
/* La dalle : noire, puis la couleur y coule */
function dalle(graine) {
  const m = new THREE.MeshBasicMaterial({ toneMapped: false }), u = { coule: { value: 0 }, graine: { value: graine + 7 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${COULE}`).replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(vec3(.0025), diffuseColor.rgb, smoothstep(-.003, .003, peinture(vMapUv).z));'); };
  m.customProgramCacheKey = () => 'cab-dalle'; return { m, u };
}
/* L'écran : la couleur exacte, trois vagues ton sur ton, l'îlot ; le nom en haut, son code dessous */
function ecran(c, nom, encre, mot) {
  const L = 590, H = 1278, t = Object.assign(document.createElement('canvas'), { width: L, height: H }), g = t.getContext('2d'), base = new THREE.Color(c), ton = k => `#${base.clone().offsetHSL(0, 0, k).getHexString()}`;
  g.fillStyle = c; g.fillRect(0, 0, L, H);
  [[.7, .6, .68, .035], [.8, .74, .77, .07], [.9, .84, .87, .105]].forEach(([a, m, b, k]) => { g.fillStyle = ton(k); g.beginPath(); g.moveTo(0, H * a); g.bezierCurveTo(L * .36, H * (m - .08), L * .56, H * (m + .14), L, H * b); g.lineTo(L, H); g.lineTo(0, H); g.fill(); });
  g.fillStyle = '#000'; g.beginPath(); g.roundRect(L / 2 - 93, 22, 186, 54, 27); g.fill();
  g.fillStyle = encre; g.textAlign = 'center'; g.font = '500 104px "Funnel Display"'; g.fillText(nom, L / 2, 420); g.font = '500 62px Geist'; g.fillText(c, L / 2, 520);
  if (mot) { g.font = '500 40px Geist'; g.fillText(mot, L / 2, H - 84); }
  const x = new THREE.CanvasTexture(t); x.colorSpace = THREE.SRGBColorSpace; x.flipY = false; x.anisotropy = 8; return x;
}
/* La pomme, prise sur son vrai tracé : du métal poli, de la couleur de la coque */
function pomme(dessin) {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: Math.round(256 * dessin.height / dessin.width) }), g = c.getContext('2d'); g.drawImage(dessin, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const forme = new THREE.PlaneGeometry(.2, .2 * c.height / c.width).rotateY(Math.PI);
  return teinte => new THREE.Mesh(forme, new THREE.MeshStandardMaterial({ map, color: new THREE.Color(teinte).lerp(new THREE.Color('#fff'), .3), roughness: .16, metalness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
}

export async function telephones(zone, { p, R, calme, copier }) {
  const [corps, signe] = await Promise.all([modele(`${R}modules/console/ecrans/responsive/iphone-15.glb`), image(`${R}images/apple.svg`).then(pomme), document.fonts.load('500 40px "Funnel Display"'), document.fonts.load('500 40px Geist')]);
  const scene = new THREE.Scene(), dit = zone.querySelector('.telephones__dit'), peintures = [], boite = new THREE.Box3().setFromObject(corps), t = boite.getSize(new THREE.Vector3());
  corps.position.sub(boite.getCenter(new THREE.Vector3()));
  corps.updateMatrixWorld(true); const dos = new THREE.Raycaster(new THREE.Vector3(0, 0, -3), new THREE.Vector3(0, 0, 1)).intersectObject(corps)[0].point.z - .001;   // le verre du dos, juste derrière la pomme
  corps.traverse(o => { if (o.material?.name === 'Material.007') { o.material.color.set('#e9e2cf'); o.material.metalness = .2; } });   // l'éclair, blanc chaud
  const objets = p.palette.map(([c, nom, encre], i) => {
    const tel = corps.clone(true), { m, u } = coque(c, i * 3.7), d = dalle(i), logo = signe(c), tout = new THREE.Group();
    d.m.map = ecran(c, nom, encre); d.copie = ecran(c, nom, encre, 'Copié'); d.lu = d.m.map;
    tel.traverse(o => { if (o.material?.name === 'teinte') o.material = m; if (o.material?.name === 'ecran-ile') o.material = d.m; }); logo.position.z = dos; tout.add(tel, logo);
    peintures.push({ corps: u.coule, k: ressort(0, 7), ecran: d.u.coule, e: ressort(0, 16), d });
    return { tout, l: t.x, h: t.y, demi: true, repos: [Math.PI - .3, .02], pris: [-.16, .02] };
  });

  const { v, prendre } = rangee(zone, {
    objets, scene, calme, eclairer: r => { scene.environment = studio(r); scene.environmentIntensity = .92; },
    /* Large : cinq de front ; celui qu'on prend grandit, les autres se serrent, l'air reste le même entre tous. Étroit : trois, puis deux ; ils laissent toute la place à celui qu'on a pris */
    cadrer(l, h) {
      const debout = l / h < 1.05, champ = debout ? 5.5 : Math.max(2.95, 6.45 * h / l), W = champ * l / h, pas = debout ? Math.min(1.2, (W - 1.12) / 2) : Math.min(1.42, (W - 1.62) / 4), S = 1.06, Z = 1.2, loupe = 1 / (1 - Z / (champ / 2 / Math.tan(Math.PI / 18))), pris = S * loupe, air = (pas * 4 + 1 - 4 - pris) / 4;
      const places = objets.map((_, i) => debout ? { x: i < 3 ? (i - 1) * pas : (i - 3.5) * pas, y: i < 3 ? 1.16 : -1.16 } : { x: (i - 2) * pas, y: 0 });
      const serre = (i, ici) => -pas * 2 - .5 + i * (1 + air) + (i > ici ? pris - 1 : 0) + (i === ici ? pris : 1) / 2;
      return { champ, places, ecarter: (i, ici) => debout ? Math.sign(places[i].x - places[ici].x || i - ici) * W : serre(i, ici) - places[i].x, devant: i => debout ? { x: 0, y: 0, z: 3.4, s: 1.58 } : { x: serre(i, i) / loupe, y: 0, z: Z, s: S } };
    },
    /* Son écran se remplit ; le code part dans le presse-papiers, et l'écran le dit */
    async prise(i) {
      peintures.forEach((x, k) => { x.e.vers = k === i ? 1 : 0; if (k === i) x.d.m.map = x.d.lu; }); dit.textContent = ''; if (i === null) return;
      const [c, nom] = p.palette[i]; if (!await copier(c)) return; dit.textContent = `${nom}, ${c}, copié`; peintures[i].d.m.map = peintures[i].d.copie; v.reveiller();
    },
    vue(part) { if (part >= .35) peintures.forEach((x, i) => { if (!x.k.vers) setTimeout(() => { x.k.vers = 1; v.reveiller(); }, calme ? 0 : i * 170); }); },
    vivre(dt) { let b = false; for (const x of peintures) { b = avancer(x.k, dt, calme) || b; b = avancer(x.e, dt, calme) || b; x.corps.value = x.k.x; x.ecran.value = x.e.x; } return b; },
  });
  zone.classList.add('est-3d'); return prendre;
}
