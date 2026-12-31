// Les origamis de la porte, en 3D : une seule toile sur tout l'écran, un pixel y vaut un pixel. Chaque bouton (porte.js) donne sa place au sien.
// Au survol, ou sous le doigt, il entrouvre son dernier pli, bat et se tourne. La grue vole au centre, se déplie jusqu'à la feuille, et la feuille devient le fond du chargeur du site.
import * as THREE from 'three';
const { liste } = PORTE, page = document.documentElement, toile = document.querySelector('canvas'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, FOND = '#1a1b1f', LOIN = 1500, D = Math.PI / 180;
const borner = v => Math.min(1, Math.max(0, v)), doux = v => { v = borner(v); return v * v * (3 - 2 * v); }, sortir = v => 1 - (1 - borner(v)) ** 3, mi = (a, b, k) => a + (b - a) * k;
const couleur = c => new THREE.Vector3(...[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255));

function monter() {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true, powerPreference: 'high-performance' }), scene = new THREE.Scene(), oeil = new THREE.PerspectiveCamera(30, 1, 400, 2600); oeil.position.z = LOIN;
  let L = 0, H = 0, choisi = null, depart = 0, dessus = null, avant = 0, fini = false;
  const matiere = m => new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { recto: { value: couleur(m.recto) }, verso: { value: couleur(m.verso) }, fond: { value: couleur(FOND) }, plein: { value: 0 } },
    vertexShader: 'attribute vec2 papier; attribute vec4 bords, bords2; varying vec2 vPapier; varying vec4 vA, vB; varying vec3 vSens; void main() { vPapier = papier; vA = bords; vB = bords2; vSens = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vPapier; varying vec4 vA, vB; varying vec3 vSens; uniform vec3 recto, verso, fond; uniform float plein;
      float hasard(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec3 n = normalize(vSens), c = recto; if (!gl_FrontFacing) { n = -n; c = verso; }
        /* Le grain du papier, le pli clair, et chaque facette a son ton */
        vec4 m = min(vA, vB); vec2 q = min(m.xy, m.zw); float d = min(q.x, q.y), px = max(fwidth(d), 1e-5), pli = 1. - smoothstep(.004, .004 + px * 1.4, d);
        c *= 1. + (hasard(floor(vPapier * 150.)) - .5) * .035; c = mix(c, vec3(1.), pli * .2);
        c *= .58 + .52 * max(0., dot(n, normalize(vec3(-.45, .75, .9)))) + .06 * n.x; gl_FragColor = vec4(mix(c, fond, plein), 1.);
      }` });
  const objets = liste.map((o, i) => {
    const p = CabPliage(o.modele), g = new THREE.BufferGeometry(); for (const [nom, t, n] of [['position', p.points, 3], ['normal', p.normales, 3], ['papier', p.papier, 2], ['bords', p.bords, 4], ['bords2', p.bords2, 4]]) g.setAttribute(nom, new THREE.BufferAttribute(t, n).setUsage(THREE.DynamicDrawUsage));
    p.plier(1); const r = Math.max(...p.contours.flat().map(q => Math.hypot(...q.map((v, j) => v - p.centre[j])))), corps = new THREE.Mesh(g, matiere(o.modele)), pivot = new THREE.Group(); corps.frustumCulled = false; pivot.add(corps); scene.add(pivot);
    const x = { ...o, i, p, g, r, corps, pivot, k: -1, vif: 0, v: 0, ne: 0, refus: -1, x: 0, y: 0, cote: 0, dernier: p.etapes.at(-1)[1] - p.etapes.at(-1)[0] }; plier(x, 1); return x;
  });
  function plier(o, k) { if (k === o.k) return; o.k = k; o.p.plier(k); for (const a of Object.values(o.g.attributes)) a.needsUpdate = true; o.g.setDrawRange(0, o.p.nombre); o.corps.position.set(...o.p.centre.map(v => -v)); }
  const tailler = () => { L = innerWidth; H = innerHeight; rendu.setPixelRatio(Math.min(devicePixelRatio, 2)); rendu.setSize(L, H, false); oeil.aspect = L / H; oeil.fov = 2 * Math.atan(H / 2 / LOIN) / D; oeil.updateProjectionMatrix(); for (const o of objets) { const b = o.bouton.getBoundingClientRect(); o.x = b.left + b.width / 2 - L / 2; o.y = H / 2 - b.top - b.height / 2; o.cote = b.width; } };
  new ResizeObserver(tailler).observe(document.body); new ResizeObserver(tailler).observe(document.querySelector('main>img')); tailler();

  /* ---------- Le doigt, la souris, le clavier ---------- */
  const viser = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('.plis button'); dessus = objets.find(o => o.bouton === b) ?? null; }, lacher = e => { if (e.pointerType !== 'mouse') dessus = null; };
  addEventListener('pointermove', viser, { passive: true }); addEventListener('pointerdown', viser, { passive: true }); addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher); page.addEventListener('pointerleave', () => { dessus = null; });
  PORTE.jouer = n => { if (choisi) return; const o = objets[n]; if (!o.cle) { if (o.refus < 0) o.refus = 0; return; } if (calme) { PORTE.ouvrir(); return; } choisi = o; depart = 0; page.classList.add('part'); };

  /* ---------- La boucle ---------- */
  const TOURNE = new THREE.Euler();
  function poser(o, x, y, z, e, rx, ry, rz) { o.pivot.position.set(x, y, z); o.pivot.scale.setScalar(Math.max(1e-4, e)); o.pivot.rotation.copy(TOURNE.set(rx * D, ry * D, rz * D)); }
  function battre(t) {
    if (fini) return; const dt = Math.min(.05, (t - avant) / 1000 || .016), s = t / 1000; avant = t; if (choisi) depart += dt;
    for (const o of objets) {
      const actif = !choisi && (o === dessus || (o.bouton === document.activeElement && o.bouton.matches(':focus-visible'))) ? 1 : 0; o.ne = Math.min(1, o.ne + dt / .7);
      for (let i = 0; i < 3; i++) { o.v += ((actif - o.vif) * 120 - o.v * 13) * dt / 3; o.vif += o.v * dt / 3; }
      if (o.refus >= 0 && (o.refus += dt / .8) >= 1) o.refus = -1;
      const f = o.vif, onde = calme ? 0 : Math.sin(s * 1.3 + o.i * 1.7), vue = o.p.vue, e0 = o.cote * .5 / o.r, r = Math.max(0, o.refus), arrive = calme ? 1 : sortir(o.ne * 1.4 - o.i * .08);
      let k = 1 - o.dernier * borner(f) * (.24 + (calme ? 0 : .2 * Math.sin(s * 10))), x = o.x, y = o.y + onde * o.cote * .022 + f * o.cote * .04 + Math.sin(Math.PI * r) * o.cote * .16, z = 0, e = e0 * arrive * (1 + .09 * f), rx = o.pose[0] + vue[0], ry = o.pose[1] + vue[1] + f * (calme ? 14 : 22 * Math.sin(s * 3.1)) + onde * 5 + doux(r) * 360, rz = o.pose[2] + vue[2] + onde * 2;
      if (choisi && o !== choisi) e *= 1 - doux(depart / .4);
      if (o === choisi) {
        /* Elle vole au centre, se déplie, puis la feuille couvre l'écran ; droite, elle est un carré : 45 degrés */
        const va = doux(depart / .75), plie = doux((depart - .7) / 1.45), grand = borner((depart - 2.05) / .6) ** 2.2, petit = Math.min(L, H), feuille = petit * .3 / Math.SQRT2;
        k = 1 - o.dernier * (1 - va) * .3 * (1 + Math.sin(s * 24)) * va * 2; if (plie) k = 1 - plie; plier(o, k); const v = o.p.vue, libre = 1 - plie;
        x = mi(o.x, 0, va); y = mi(o.y, 0, va) + Math.sin(Math.PI * va) * petit * .1; z = 260 * va; e = mi(mi(e0, petit * .24 / o.r, va), feuille, plie) + grand * Math.max(L, H) * .82;
        rx = o.pose[0] * libre + v[0]; ry = o.pose[1] * libre + v[1] - Math.sin(Math.PI * va) * 40; rz = o.pose[2] * libre + v[2] + 45 * plie; o.corps.material.uniforms.plein.value = doux(grand * 2.4);
        if (depart > 2.68) { fini = true; page.classList.add('est-ouverte'); }
      }
      plier(o, k); poser(o, x, y, z, e, rx, ry, rz);
    }
    rendu.render(scene, oeil); if (fini) { requestAnimationFrame(PORTE.ouvrir); return; } requestAnimationFrame(battre);
  }
  PORTE.vive = true; requestAnimationFrame(battre);
  toile.addEventListener('webglcontextlost', () => { if (fini) return; fini = true; toile.remove(); page.classList.remove('part'); PORTE.jouer = n => { if (liste[n].cle) PORTE.ouvrir(); }; if (choisi) PORTE.ouvrir(); else PORTE.aPlat(); });
}
try { monter(); } catch (e) { console.warn('Porte', e); toile.remove(); PORTE.vive = true; PORTE.aPlat(); }
