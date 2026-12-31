// Les pièces : la broche de Chez Nous tourne dans la nuit de Cappadoce, ses objets tournent autour d'elle sur quatre
// étages, deux par étage, face à face : ils ne se touchent jamais. On la fait tourner au doigt ; chaque objet touché
// fait son numéro ; la broche touchée se laisse trancher.
import { THREE, tailler, decouper, enMain, borner, mix, doux, pose } from './atelier.js';
const { sin, cos, exp, PI, max, min, abs } = Math, TOUR = 2 * PI, matiere = o => new THREE.MeshPhysicalMaterial(o), cloche = v => sin(PI * borner(v));

// Le numéro de chacun, `t` de 0 à 1 : un saut, un tour, une grosseur. Tous finissent comme ils ont commencé.
const NUMEROS = {
  bouton: t => ({ z: -.5 * cloche(t / .3), s: 1 - .12 * cloche(t / .3) + .1 * cloche((t - .3) / .4), ry: TOUR * doux((t - .25) / .7) }),
  salto: t => ({ y: 1.5 * cloche(t / .8), rz: -TOUR * doux((t - .08) / .64), sy: 1 - .16 * cloche((t - .8) / .2) }),
  croque: t => ({ sy: 1 - .13 * abs(sin(t * PI * 4)) * (1 - t), sx: 1 + .09 * abs(sin(t * PI * 4)) * (1 - t), rz: .09 * sin(t * PI * 4) * (1 - t) }),
  court: t => ({ y: .3 * abs(sin(t * PI * 5)) * (1 - t * .5) * +(t < 1), x: 1.1 * sin(t * TOUR) * (1 - t) ** .5, rz: .16 * sin(t * PI * 10) * (1 - t) }),
  envol: t => ({ y: 2.4 * doux(t / .45) * (1 - doux((t - .5) / .5)), rz: .14 * sin(t * PI * 5) * (1 - t), s: 1 - .2 * cloche(t) }),
  lance: t => ({ y: 1.1 * cloche(t), rx: TOUR * doux(t), ry: TOUR * doux(t) }),
  feuillette: t => ({ ry: -2 * TOUR * pose(t), s: 1 + .22 * cloche(t) }),
};

/** La broche : son dessin enroulé sur son vrai profil, creusé là où il est sombre ; la tige, du plafond au sol. Haute de 2. */
function broche(map, profil) {
  const n = 190, N = 150, im = map.image, c = Object.assign(document.createElement('canvas'), { width: 128, height: n }), g = c.getContext('2d'); g.drawImage(im, 0, 0, 128, n); const d = g.getImageData(0, 0, 128, n).data;
  const rayon = y => { const k = (1 - y) / 2 * (profil.length - 1), i = min(profil.length - 2, Math.floor(k)); return mix(profil[i][0], profil[i + 1][0], k - i); }, points = Array.from({ length: n }, (_, k) => { const y = -1 + 2 * k / (n - 1); return new THREE.Vector2(rayon(y), y); });
  const geo = new THREE.LatheGeometry(points, N), p = geo.attributes.position; map.wrapS = THREE.RepeatWrapping; map.repeat.x = 3; map.needsUpdate = true;
  for (let i = 0; i <= N; i++) for (let k = 0; k < n; k++) { const a = i * n + k, u = Math.floor(i / N * 3 * 128) % 128, q = ((n - 1 - k) * 128 + u) * 4, clair = (d[q] * .4 + d[q + 1] * .6) / 255, r = 1 + (clair - .5) * .12 + .025 * sin(k * .21 + 3 * sin(i / N * TOUR)); p.setX(a, p.getX(a) * r); p.setZ(a, p.getZ(a) * r); }
  geo.computeVertexNormals(); const viande = matiere({ map, roughness: .42, clearcoat: .45, clearcoatRoughness: .3 }), o = new THREE.Group(), acier = matiere({ color: '#d4d7dc', metalness: 1, roughness: .24 }), rond = (r, h, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48), acier); m.position.y = y; o.add(m); };
  o.chair = new THREE.Mesh(geo, viande); const chapeau = new THREE.Mesh(new THREE.SphereGeometry(rayon(1) * 1.02, 48, 12, 0, TOUR, 0, PI / 2).scale(1, .16, 1).translate(0, .985, 0), viande); o.add(o.chair, chapeau); rond(.055, 6, 0); rond(.15, .07, 1.06); rond(.15, .07, -1.03); return o;
}
// Un copeau de viande, plié comme il tombe du couteau
function copeau(viande) { const g = new THREE.PlaneGeometry(.3, .13, 12, 4), p = g.attributes.position, u = g.attributes.uv, du = Math.random(), dv = Math.random() * .8; for (let k = 0; k < p.count; k++) { const x = p.getX(k) / .15, y = p.getY(k); p.setXYZ(k, p.getX(k) * (1 - .1 * x * x), y * (1 - .55 * x * x) + .025 * sin(x * 4 + du * 9), .05 * cos(x * 2.2) + .012 * sin(x * 9)); u.setXY(k, du + u.getX(k) * .28, dv + u.getY(k) * .09); } g.computeVertexNormals(); return new THREE.Mesh(g, viande); }

export async function pieces(atelier, zone, formes, liste, calme) {
  const scene = new THREE.Scene(), toile = zone.querySelector('canvas'), boutons = [...zone.querySelectorAll('button')], map = await atelier.image('broche'), axe = broche(map, formes.broche), noir = matiere({ color: '#15100d', roughness: .4, clearcoat: .6 }), chair = matiere({ map, side: THREE.DoubleSide, roughness: .45, clearcoat: .4 }), emailDos = matiere({ color: '#8d120c', roughness: .3, clearcoat: 1 }); scene.add(axe);
  const objets = await Promise.all(liste.map(async ([nom, numero, taille], k) => {
    const face = matiere({ map: await atelier.image(nom), roughness: .5, clearcoat: .3, clearcoatRoughness: .2 }), f = formes[nom], corps = new THREE.Mesh(...(numero === 'bouton' ? [tailler(f, { epais: .1, biseau: .03, anneaux: [0, 1] }), [face, emailDos, emailDos]] : [decouper(f), [face, noir]]));
    const groupe = new THREE.Group(); groupe.add(corps); scene.add(groupe); return { nom, k, numero: NUMEROS[numero], taille: taille / 100, place: (k >> 1) * .95 + (k % 2) * PI, corps, groupe, t: 1 };
  }));
  let angle = 0, v = .35, vers = null, coup = 0, entre = calme ? 1 : 0, tenu = false; const copeaux = [], n = objets.length, rayon = new THREE.Raycaster(), vue = {};
  const jouer = o => { if (o.t >= 1) o.t = 0; }, amener = o => { const but = -o.place; vers = but + Math.round((angle - but) / TOUR) * TOUR; };
  const trancher = () => { coup = 1; if (calme) return; for (let i = 0; i < 9; i++) { const c = copeau(chair), y = mix(.75, -.6, i / 8); c.userData = { t: -i * .035, x: (Math.random() - .5) * .3, y, z: .62, vx: (Math.random() - .5) * 1.1, vy: .7 + Math.random() * .5, vz: .6 + Math.random() * .5, a: Math.random() * 6, w: (Math.random() - .5) * 11 }; c.visible = false; axe.parent.add(c); copeaux.push(c); } };
  enMain(zone, {
    tourner(dx) { tenu = true; vers = null; v = dx / vue.l * 5.2 * 40; angle += dx / vue.l * 5.2; }, lacher(e) { tenu = false; v = borner(e * 1000 / vue.l * 5.2, -9, 9); },
    toucher(e) { if (e.target.matches('button')) return; const b = toile.getBoundingClientRect(); rayon.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), vue.oeil); const t = rayon.intersectObjects([axe, ...objets.map(o => o.corps)], true)[0]; if (!t) return; const o = objets.find(q => q.corps === t.object); if (o) jouer(o); else trancher(); },
  });
  boutons.forEach((b, k) => { b.addEventListener('focus', () => { if (b.matches(':focus-visible')) amener(objets[k]); }); b.addEventListener('click', e => { e.stopPropagation(); jouer(objets[k]); }); });
  return Object.assign(vue, atelier.vue(toile, { scene, battre(T, dt, l, h) {
    vue.l = l; vue.oeil = this.oeil; const bord = borner(l * .06, 46, 88), libre = h - 2 * bord, S = min(libre * .4, l * .5), tel = l < 700, R = min(l * (tel ? .36 : .385), 600), P = min(R, 280), etage = libre * .235, G = min(l * (tel ? .12 : .06), etage * .56);
    if (zone.getBoundingClientRect().top < innerHeight * .7) entre = min(1, entre + dt / 1.6);
    // elle tourne seule, doucement ; lancée, elle garde son élan ; au clavier, elle amène l'objet choisi devant
    if (vers !== null) angle += (vers - angle) * (1 - exp(-dt * 5)); else if (!tenu) { v += ((calme ? 0 : .35) - v) * (1 - exp(-dt * 1.1)); angle += v * dt; }
    coup *= exp(-dt * 6); const E = pose(entre); axe.position.set(0, (1 - E) * h, 0); axe.scale.set(S * (1 - .035 * coup), S * (1 + .012 * coup), S * (1 - .035 * coup)); axe.rotation.y = angle * 1.6;
    for (const o of objets) {
      const e = doux(entre * 2 - o.k / n), a = angle + o.place + (1 - e) * 3, y = (1.5 - (o.k >> 1)) * etage, q = o.numero(o.t = min(1, o.t + dt / 1.15)), w = G * o.taille * e, m = calme ? 0 : sin(T * 1.1 + o.k * 1.9);
      o.groupe.position.set(sin(a) * R * mix(.3, 1, e) + (q.x ?? 0) * w, y + m * 5 + (q.y ?? 0) * w, cos(a) * P + (q.z ?? 0) * w); o.groupe.scale.setScalar(max(.001, w));
      // jamais de profil : il se tourne vers nous, un peu de trois quarts
      o.groupe.rotation.set(0, sin(a) * .62 + .08 * m, 0); o.corps.rotation.set(q.rx ?? 0, q.ry ?? 0, (q.rz ?? 0) + .04 * m); o.corps.scale.set((q.sx ?? 1) * (q.s ?? 1), (q.sy ?? 1) * (q.s ?? 1), 1);
    }
    for (let i = copeaux.length; i--;) { const c = copeaux[i], u = c.userData; if ((u.t += dt) < 0) continue; c.visible = true; c.position.set((u.x + u.vx * u.t) * S, (u.y + u.vy * u.t - 2.9 * u.t * u.t) * S, (u.z + u.vz * u.t) * S); c.rotation.set(u.a + u.w * u.t, u.w * .6 * u.t, u.a * .5); c.scale.setScalar(S * 1.25 * min(1, u.t * 9)); if (c.position.y < -h * .8) { scene.remove(c); c.geometry.dispose(); copeaux.splice(i, 1); } }
  } }));
}
