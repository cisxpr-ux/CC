// Les matières : les six objets de « Plus qu'un restaurant, une famille », dans leurs vraies formes. On les prend en
// main, ils tournent ; on les touche, chacun refait son entrée du vrai site.
import { THREE, tailler, enMain, borner, mix, doux, pose, rebond } from './atelier.js';
const { sin, cos, exp, PI, min, max, abs } = Math, matiere = o => new THREE.MeshPhysicalMaterial(o), vaisselle = (fond, aile, bas) => s => -bas * (1 - doux((s - fond) / (aile - fond))) + .02 * doux((s - aile) / (1 - aile)), rangs = (n, a = 0) => Array.from({ length: n + 1 }, (_, k) => a + (1 - a) * k / n);
const plaque = (forme, taille, face, tranche, dos) => new THREE.Mesh(tailler(forme, taille), [face, tranche, dos].map(matiere));

// Chacun : `faire` rend son objet (1 = la moitié de sa largeur) ; `jouer(o, t)` : ce que le temps, en secondes, lui
// fait ; `duree` : après, il est posé
const OBJETS = {
  iznik: { duree: 1.9,
    faire: ([map], f) => { const o = plaque(f, { epais: .05, biseau: .022, creux: vaisselle(.58, .72, .13), anneaux: rangs(24) }, { map, roughness: .3, clearcoat: .5, clearcoatRoughness: .08 }, { color: '#efece4', roughness: .2, clearcoat: 1 }, { color: '#f1eee7', roughness: .25, clearcoat: 1 }), pied = new THREE.Mesh(new THREE.TorusGeometry(.5, .028, 12, 90), o.material[2]); pied.position.z = -.165; o.add(pied); return o; },
    // une pièce qu'on a lancée : elle chancelle de plus en plus vite et de moins en moins, puis se pose
    jouer(o, t) { const p = borner(t / 1.8), a = 24 * p * p + 3, penche = 1.1 * (1 - p) ** 1.6 * doux(t / .16); o.quaternion.setFromAxisAngle(new THREE.Vector3(cos(a), sin(a), 0), penche); } },
  kilim: { duree: 1.9,
    faire: ([map], f) => { const g = new THREE.PlaneGeometry(2, 2 * f.haut, 90, 18), o = new THREE.Mesh(g, matiere({ map, alphaTest: .5, side: THREE.DoubleSide, roughness: 1, sheen: .5, sheenRoughness: .6, sheenColor: new THREE.Color('#ff8a6a'), bumpMap: map, bumpScale: 3 })); o.repos = g.attributes.position.array.slice(); return o; },
    // un tissu : il ondule quand on le tourne ; touché, il s'enroule, puis se déroule d'un coup
    jouer(o, t, { elan, T }) {
      const roule = t < .55 ? mix(1.15, -.8, doux(t / .55)) : mix(-.8, 1.15, 1 - (1 - borner((t - .6) / 1.2)) ** 1.8), r0 = mix(.15, .08, borner((roule + .8) / 2)), p = o.geometry.attributes.position, r = o.repos, onde = .018 + min(.1, elan * .05);
      for (let k = 0; k < p.count; k++) { let x = r[k * 3], y = r[k * 3 + 1], z = sin(x * 4.6 + y * 2 - T * 2.6) * onde * (.35 + abs(x)); if (roule < 1.1 && x > roule) { const a = (x - roule) / r0, q = r0 * max(.35, 1 - .028 * a); z = r0 - cos(a) * q; x = roule + sin(a) * q; } p.setXYZ(k, x, y, z); }
      p.needsUpdate = true; o.geometry.computeVertexNormals();
    } },
  cuivre: { duree: 2.4,
    faire: ([map], f) => plaque(f, { epais: .05, biseau: .022, creux: vaisselle(.6, .66, .11), anneaux: rangs(28) }, { map, metalness: .82, roughness: .34, bumpMap: map, bumpScale: 5 }, { color: '#b86a48', metalness: 1, roughness: .3 }, { color: '#c27a58', metalness: 1, roughness: .36 }),
    // un coup sur le plateau : il fait un tour et vibre comme un gong
    jouer(o, t) { const v = exp(-t * 2.4) * doux(t / .05) * doux((2.4 - t) / .4); o.rotation.set(sin(t * 46) * .07 * v, 2 * PI * pose(t / 1.5), cos(t * 39) * .03 * v); } },
  inox: { duree: 2.5,
    faire: ([map], f) => {
      const o = plaque(f, { epais: .07, biseau: .03, creux: s => .03 * doux((.93 - s) / .05), anneaux: [0, .5, .85, .88, .905, .93, 1] }, { map, metalness: .88, roughness: .3 }, { color: '#c9ccd1', metalness: 1, roughness: .25 }, { color: '#b9bcc2', metalness: 1, roughness: .38 });
      const tete = new THREE.LatheGeometry([[0, .034], [.03, .032], [.046, .022], [.05, .008], [.05, -.03]].map(p => new THREE.Vector2(...p)), 40).rotateX(PI / 2), tige = new THREE.CylinderGeometry(.02, .02, .24, 16).rotateX(PI / 2).translate(0, 0, -.13), acier = matiere({ color: '#e3e5e9', metalness: 1, roughness: .22 }), noir = matiere({ color: '#17181b', roughness: .6 });
      o.vis = [[-.8, .537], [.8, .537], [-.8, -.537], [.8, -.537]].map(([x, y]) => { const v = new THREE.Group(); v.add(new THREE.Mesh(tete, acier), new THREE.Mesh(tige, acier), new THREE.Mesh(new THREE.BoxGeometry(.078, .013, .02).translate(0, 0, .026), noir)); v.position.set(x, y, .068); o.add(v); return v; }); return o;
    },
    // les quatre vis sortent, puis se resserrent l'une après l'autre
    jouer(o, t) { o.vis.forEach((v, k) => { const a = doux((t - k * .1) / .5) * (1 - pose((t - .85 - k * .26) / .6)); v.position.z = .068 + .42 * a; v.rotation.z = k * .7 + a * 14; }); o.rotation.x = -.25 * doux(t / .4) * (1 - doux((t - 1.7) / .7)); } },
  ebru: { duree: 2,
    faire: ([map], f) => { const face = matiere({ map, roughness: .5, clearcoat: .5, clearcoatRoughness: .25 }), encre = { value: 0 }, o = plaque(f, { epais: .09, biseau: .04, creux: s => .05 * doux((s - .68) / .08), anneaux: rangs(22) }, {}, { color: '#c9a04c', metalness: .6, roughness: .35 }, { color: '#efe4cd', roughness: .9 }); o.material[0] = face; o.encre = encre;
      face.onBeforeCompile = s => { s.uniforms.encre = encre; s.fragmentShader = `uniform float encre;\n${s.fragmentShader}`.replace('#include <map_fragment>', 'vec2 q = vMapUv - .5; float a = encre * exp(-dot(q, q) * 7.); vec4 peint = texture2D(map, .5 + mat2(cos(a), sin(a), -sin(a), cos(a)) * q); diffuseColor.rgb *= mix(vec3(.95, .9, .82), peint.rgb, peint.a);'); }; return o; },
    // l'encre tourne dans l'eau, puis reprend son dessin
    jouer(o, t) { o.encre.value = 8 * doux(t / .5) * (1 - doux((t - .4) / 1.6)); const g = 1 + .06 * sin(PI * borner(t / .7)); o.scale.setScalar(g); } },
  store: { duree: 1.9, images: ['toile', 'comptoir'],
    faire: ([toile, zinc]) => {
      const o = new THREE.Group(), bloc = (l, h, e, m, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(l, h, e), m); b.position.set(0, y, z); o.add(b); }, noir = matiere({ color: '#17110f', roughness: .5 }), acier = matiere({ color: '#c9ccd1', metalness: 1, roughness: .28 });
      bloc(1.86, .56, .06, noir, -.03, -.1); bloc(1.8, .5, .07, matiere({ color: '#fff3df', roughness: .7 }), -.03, -.098); bloc(1.98, .09, .3, acier, -.36, .03); bloc(1.96, .08, .305, matiere({ map: zinc, metalness: .7, roughness: .3 }), -.36, .031); bloc(2, .05, .09, acier, .45, -.05);
      const g = new THREE.PlaneGeometry(2, 1, 1, 26), p = g.attributes.position, u = g.attributes.uv; o.toile = new THREE.Mesh(g, matiere({ map: toile, alphaTest: .5, side: THREE.DoubleSide, roughness: .75 })); o.add(o.toile);
      // la toile : en pente, puis le bord qui pend ; ouverte de `d`, de 0 à 1
      o.ouvrir = d => { for (let k = 0; k < p.count; k++) { const v = 1 - u.getY(k), a = min(v, .62) / .62, b = max(0, v - .62) / .38; p.setY(k, .44 - .2 * a * d - .11 * b); p.setZ(k, -.02 + .46 * a * d + .02 * b); } p.needsUpdate = true; g.computeVertexNormals(); }; return o;
    },
    // il remonte dans son coffre, puis redescend sur sa terrasse
    jouer(o, t) { o.ouvrir(max(.04, 1 - doux(t / .5) + rebond((t - .6) / 1.2) * +(t > .5))); } },
};

export async function matieres(atelier, zone, formes, calme) {
  const scene = new THREE.Scene(), toile = zone.querySelector('canvas'), places = [...zone.querySelectorAll('button')], objets = await Promise.all(places.map(async (b, k) => {
    const nom = b.dataset.objet, def = OBJETS[nom], corps = def.faire(await Promise.all((def.images ?? [nom]).map(atelier.image)), formes[nom]), groupe = new THREE.Group(); groupe.add(corps); scene.add(groupe); groupe.visible = false;
    const o = { b, k, def, corps, groupe, t: 99, ry: 0, rx: 0, vy: 0, but: 0, tenu: false, parti: false };
    enMain(b, { tourner(dx, dy) { o.tenu = true; const g = 2.6 / b.clientWidth * 1.6; o.vy = dx * g * 40; o.ry += dx * g; o.rx = borner(o.rx + dy * g * .6, -.9, .9); }, lacher(v) { o.tenu = false; o.vy = v * 1000 * 4.2 / b.clientWidth; o.but = Math.round((o.ry + o.vy * .34) / 2 / PI) * 2 * PI; }, toucher() { if (o.t > def.duree) o.t = 0; } }); return o;
  }));
  return atelier.vue(toile, { scene, battre(T, dt, l, h) {
    const r = toile.getBoundingClientRect();
    for (const o of objets) {
      const b = o.b.getBoundingClientRect(), x = b.left + b.width / 2 - r.left - l / 2, y = h / 2 - (b.top + b.height / 2 - r.top), w = b.width / 2;
      if (!o.parti && b.top < innerHeight * .86) { o.parti = true; o.groupe.visible = true; o.t = calme ? 99 : -.12 * (o.k % 3); o.entre = o.t; }
      if (!o.parti) continue; o.t += dt; o.entre += dt; const e = calme ? 1 : pose(o.entre / .7);
      // lâché : un ressort le ramène de face, par le chemin de son élan
      if (!o.tenu) { o.vy += ((o.but - o.ry) * 26 - o.vy * 6.2) * dt; o.ry += o.vy * dt; o.rx *= exp(-dt * 5); } else o.vy *= exp(-dt * 8);
      const souffle = calme ? 0 : sin(T * .8 + o.k * 2.1);
      o.groupe.position.set(x, y + souffle * 3 - 90 * (1 - e), 0); o.groupe.scale.setScalar(max(.001, w * (.55 + .45 * e))); o.groupe.rotation.set(o.rx - .1 + souffle * .02, o.ry + .1 * sin(T * .5 + o.k), [.05, -.03, -.06, .03, .03, -.02][o.k]);
      o.def.jouer(o.corps, calme ? 99 : max(0, min(o.t, 60)), { elan: abs(o.vy), T: calme ? 0 : T });
    }
  } });
}
