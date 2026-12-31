// Les matières : un mur peint de la boutique, grand comme la page. La peinture suivante attend en haut ; on passe le
// doigt, elle coule là où l'on passe, puis gagne tout le mur.
// Le front de la peinture se calcule ici, colonne par colonne ; la matière (épaisseur, brillance, couleur fraîche) se
// dessine sur la carte graphique.
import { THREE, vue, image, borner } from './rendu.js';

const FRAICHES = ['#b3154f', '#159a86', '#d24a12', '#1fa03a', '#2243dc'], DUREE = 1.7;   // la couleur encore fraîche de chaque mur, et le temps d'une coulée
const DESSIN = `
  varying vec2 vUv; uniform sampler2D ici, suite, front; uniform vec2 taille; uniform vec3 fraicheIci, fraicheSuite; uniform float pose;
  const float R = 9.;
  float hasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hasard(i), hasard(i + vec2(1, 0)), f.x), mix(hasard(i + vec2(0, 1)), hasard(i + 1.), f.x), f.y); }
  vec4 lire(float x) { float c = clamp(x, 0., taille.x - 1.001); int i = int(c); return mix(texelFetch(front, ivec2(i, 0), 0), texelFetch(front, ivec2(i + 1, 0), 0), fract(c)); }
  vec3 photo(sampler2D t, vec2 p) { float r = taille.x / taille.y, k = 1.5; vec2 u = p / taille; u = r > k ? vec2(u.x, (u.y - .5) * k / r + .5) : vec2((u.x - .5) * r / k + .5, u.y); return texture2D(t, vec2(u.x, 1. - u.y)).rgb; }
  /* Une couche : bombée et brillante au bord ; fraîche sous sa nappe, elle sèche plus haut et laisse voir le mur. seche : sur quelle hauteur */
  vec3 couche(vec3 mur, vec3 fraiche, vec2 vers, float loin, float haut, float seche) {
    float bombe = 1. - min(loin / R, 1.), frais = 1. - smoothstep(.42, .58, haut / seche + (bruit(gl_FragCoord.xy * .045) - .5) * .7 + (bruit(gl_FragCoord.xy * .3) - .5) * .3); vec3 n = normalize(vec3(vers * bombe * 1.5, 1.)), l = normalize(vec3(-.45, -.75, .62));
    return mix(mur, fraiche * (.8 + .32 * max(dot(n, l), 0.)) + .6 * pow(max(dot(n, normalize(l + vec3(0, 0, 1))), 0.), 46.) * step(.001, bombe), frais);
  }
  void main() {
    vec2 p = vec2(vUv.x, 1. - vUv.y) * taille, sens0 = vec2(0), sens1 = vec2(0), d = vec2(R * 2.); vec4 f = lire(p.x) - p.y;
    /* Le bord le plus proche de chaque couche : x, celle qui coule ; y, celle du mur */
    for (int j = -8; j <= 8; j++) {
      float dx = float(j) * R / 8.; vec2 g = lire(p.x + dx).xy - p.y; bvec2 autre = notEqual(greaterThan(g, vec2(0)), greaterThan(f.xy, vec2(0)));
      vec2 a = autre.x ? vec2(dx, 0) : vec2(dx, g.x), b = autre.y ? vec2(dx, 0) : vec2(dx, g.y); if (length(a) < d.x) { d.x = length(a); sens0 = a / max(d.x, .01); } if (length(b) < d.y) { d.y = length(b); sens1 = b / max(d.y, .01); }
    }
    vec2 dedans = smoothstep(-.6, .6, sign(f.xy) * d);
    float brosse = smoothstep(0., 1.6, p.y - 5. - 9. * bruit(vec2(p.x * .016, 1.)) - 5. * bruit(vec2(p.x * .13, 7.)));
    vec3 vieux = couche(photo(ici, p), fraicheIci, sens1, d.y, f.w, 44.), neuf = couche(photo(suite, p), fraicheSuite, sens0, d.x, min(f.z, f.w + 60.), 130.);
    float la = dedans.x * dedans.y; gl_FragColor = vec4(mix(vieux, neuf, la), max(pose * dedans.y, la) * brosse);
  }`;

export async function mur(zone, { p, src, calme }) {
  const toile = zone.querySelector('canvas'), bouton = zone.querySelector('button'), scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-.5, .5, .5, -.5, 0, 1);
  const murs = Array.from({ length: p.murs }, (_, i) => image(src(`m${i}`)).then(im => { const t = new THREE.Texture(im); t.anisotropy = 4; t.needsUpdate = true; return t; }));
  const matiere = new THREE.ShaderMaterial({ transparent: true, depthTest: false, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }', fragmentShader: DESSIN, uniforms: { ici: { value: null }, suite: { value: null }, front: { value: null }, taille: { value: new THREE.Vector2(1, 1) }, fraicheIci: { value: new THREE.Vector3() }, fraicheSuite: { value: new THREE.Vector3() }, pose: { value: 0 } } }), u = matiere.uniforms;
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matiere); plan.frustumCulled = false; scene.add(plan);
  const fraiche = i => { const n = parseInt(FRAICHES[i].slice(1), 16); return new THREE.Vector3(n >> 16, n >> 8 & 255, n & 255).divideScalar(255); };
  let n = -1, N = 0, donnees = null, debut = null, bas = null, nu = null, gouttes = [], temps = 0, coule = false, main = null;

  /* Le bout du mur : un bord de peinture, et des coulures qui pendent, jamais deux pareilles. Un hasard
     rejouable : même mur, mêmes coulures */
  const hasard = k => { const x = Math.sin(k * 91.345 + 4.7) * 43758.5453; return x - Math.floor(x); };
  const poserGoutte = (cible, g, y) => { const large = Math.ceil(g.r * 4.5); for (let i = Math.max(0, Math.floor(g.x - large)); i <= Math.min(N - 1, g.x + large); i++) { const d = Math.abs(i - g.x); if (d < g.r) cible(i, y - g.r + Math.sqrt(g.r * g.r - d * d)); else cible(i, null, g.r * 1.7 * Math.exp((g.r - d) / (g.r * .8))); } };
  function tailler(l, h) {
    N = Math.ceil(l); donnees = new Float32Array(N * 4); debut = new Float32Array(N).fill(Infinity); bas = new Float32Array(N); u.taille.value.set(N, h); u.front.value?.dispose(); u.front.value = new THREE.DataTexture(donnees, N, 1, THREE.RGBAFormat, THREE.FloatType);
    const pend = Math.min(150, h * .24), pas = l < 600 ? 19 : 30; gouttes = Array.from({ length: Math.floor(l / pas) }, (_, i) => ({ x: Math.round((i + .5 + (hasard(i) - .5) * .7) * pas), r: 3.5 + 6.5 * hasard(i + 100), v: .75 + .7 * hasard(i + 200), long: pend * (.12 + .82 * hasard(i + 300) ** 1.8), guette: hasard(i + 400) > .5 ? 22 + 44 * hasard(i + 500) : 0 }));
    for (let i = 0; i < N; i++) bas[i] = h - pend + 7 * Math.sin(i * .011) + 4 * Math.sin(i * .037 + 2);
    nu = bas.slice(); for (const g of gouttes) poserGoutte((i, y, joue) => { bas[i] = Math.max(bas[i], y ?? nu[i] + joue); }, g, nu[Math.min(N - 1, g.x)] + g.long);
    coule = false; calculer();
  }
  /* Où en est la peinture (donnees : le front, le bout du mur, la nappe, le bout sans ses coulures) : une nappe,
     plus ses gouttes, chacune à son allure ; jamais plus bas que le bout du mur */
  function calculer() {
    const H = v.h, nappe = new Float32Array(N); let finie = true;
    for (let i = 0; i < N; i++) { const age = temps - debut[i]; nappe[i] = age > 0 ? (H + 50) * (age / DUREE * (.86 + .2 * Math.sin(i * .021) * Math.sin(i * .0073 + 1))) ** 1.7 - 30 : -30; donnees[i * 4] = nappe[i]; donnees[i * 4 + 1] = bas[i]; donnees[i * 4 + 2] = nappe[i]; donnees[i * 4 + 3] = nu[i]; }
    for (const g of gouttes) { const i0 = Math.min(N - 1, g.x), age = temps - debut[i0], y = Math.max(nappe[i0], g.guette) + (age > 0 ? H * .62 * g.v * Math.sin(Math.min(1, age / DUREE) * Math.PI / 2) ** 1.3 : 0); if (y > 0) poserGoutte((i, y, joue) => { donnees[i * 4] = Math.max(donnees[i * 4], y ?? nappe[i] + joue); }, g, y); }
    for (let i = 0; i < N; i++) { if (donnees[i * 4] < bas[i]) finie = false; else donnees[i * 4] = bas[i]; }
    u.front.value.needsUpdate = true; return finie;
  }
  /* Le mur suivant prend la place de l'ancien ; celui d'après se prépare en haut */
  async function changer() { n = (n + 1) % murs.length; coule = false; debut.fill(Infinity); u.pose.value = 1; u.ici.value = u.suite.value; u.fraicheIci.value.copy(u.fraicheSuite.value); await attendre((n + 1) % murs.length); }
  async function attendre(i) { u.suite.value = await murs[i]; u.fraicheSuite.value.copy(fraiche(i)); if (debut) calculer(); v.reveiller(); }
  function verser(x, large = 0) { coule = true; if (calme) { debut.fill(-9); } else for (let i = 0; i < N; i++) debut[i] = Math.min(debut[i], temps + Math.max(0, Math.abs(i - x) - 26) / (large || N / 1.1)); v.reveiller(); }

  const v = vue(toile, {
    scene, camera, tailler, vue(part) { if (part >= .35 && n < 0 && !coule && u.suite.value) verser(0); },
    vivre(dt) { if (!coule) return false; temps += dt; if (calculer()) changer(); return true; },
  });
  /* Le doigt tire la peinture : elle part de chaque endroit touché, puis s'étend. Le défilement vertical reste à
     la page */
  const lieu = e => e.clientX - toile.getBoundingClientRect().left;
  bouton.addEventListener('pointerdown', e => { if (!e.button) main = { id: e.pointerId, x: lieu(e) }; });
  bouton.addEventListener('pointermove', e => { if (e.pointerId !== main?.id) return; const x = lieu(e); if (!main.tire) { if (Math.abs(x - main.x) < 7) return; main.tire = true; bouton.setPointerCapture(e.pointerId); zone.classList.add('est-tire'); } const pas = Math.sign(x - main.x) * 20 || 20; for (let k = main.x; Math.abs(x - k) > 20; k += pas) verser(k, 90); verser(x, 90); main.x = x; });
  for (const g of ['pointerup', 'pointercancel']) bouton.addEventListener(g, e => { if (e.pointerId !== main?.id) return; if (main.tire) verser(main.x); main = null; zone.classList.remove('est-tire'); });
  bouton.addEventListener('click', e => verser(e.detail ? borner(lieu(e), 0, N) : N / 2));
  await attendre(0); zone.classList.add('est-3d'); if (v.visible && n < 0) verser(0);
}
