// Les couleurs : on touche un ingrédient, il se soulève, une goutte de sa couleur enfle dessous, court sur la pizza,
// se détache et s'étale sur la planche ; son nom et son code s'écrivent dans la flaque.
// La suivante tombe dans la flaque d'avant et la recouvre. Une seule matière : une goutte étirée, des éclats et une
// flaque fondus ensemble ; leur épaisseur donne la lumière. Tout dort dès que c'est calme.
import { ppp, outil, programme, tirer } from './feuille.js';

const ECLATS = 7, FUITE = .36;   // FUITE : la planche est vue de trois quarts, un rond y devient cette ellipse
const NUANCEUR = `uniform vec2 taille; uniform float dpr, t; uniform vec4 goutte, bouts, flaque, eclats[${ECLATS}], ancienne; uniform vec3 couleur, avant; uniform vec2 graines; out vec4 c;
float fondre(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
/* Le fil : deux ronds reliés, celui du haut plus maigre */
float fil(vec2 p) {
  if (bouts.y < .3) return 1e4; vec2 q = p - goutte.xy; float l = max(goutte.w - goutte.y, .001), r1 = bouts.x, r2 = max(bouts.x, bouts.y * .26); q.x = abs(q.x);
  float b = (r1 - r2) / l; if (abs(b) >= 1.) return length(q - vec2(0., l)) - r2; float a = sqrt(1. - b * b), k = dot(q, vec2(-b, a)); if (k < 0.) return length(q) - r1; if (k > a * l) return length(q - vec2(0., l)) - r2; return dot(q, vec2(a, b)) - r1;
}
/* La goutte : une masse ronde au bout du fil, qui s'y rattache en douceur */
float goutter(vec2 p) { return bouts.y < .3 ? 1e4 : fondre(fil(p), length((p - vec2(goutte.x, goutte.w)) / vec2(1., 1.12)) - bouts.y, bouts.y * 1.7); }
/* Une flaque : son bord à elle (graine), jamais deux fois le même */
float etendue(vec2 p, vec4 f, float g) {
  if (f.z < 1.) return 1e4; vec2 q = (p - f.xy) / vec2(1., ${FUITE}); float a = atan(q.y, q.x), l = length(q);
  float r = f.z * (1. + .060 * sin(2. * a + g) + .055 * sin(3. * a + g * 2.3) + .034 * sin(5. * a + g * 4.1) + .016 * sin(8. * a + g * 1.7) + f.w * .10 * sin(4. * a - t * 9.));
  vec2 n = q / max(l, .001); return (l - r) / length(vec2(n.x, n.y / ${FUITE}));
}
float hauteur(vec2 p, vec4 f, float g, bool vive, out float d) {
  float s = etendue(p, f, g), v = 1e4; if (vive) { v = goutter(p); for (int i = 0; i < ${ECLATS}; i++) if (eclats[i].z > .4) v = fondre(v, length((p - eclats[i].xy) / vec2(1., eclats[i].w)) - eclats[i].z, 4.); }
  d = fondre(s, v, 16.); float large = mix(15., max(bouts.y, 5.), smoothstep(-10., 10., s - v)), k = clamp(-d / large, 0., 1.), h = sqrt(1. - (1. - k) * (1. - k)) * large;
  if (s < 0.) { float l = length((p - f.xy) / vec2(1., ${FUITE})) / max(f.z, 1.); h += f.w * 5. * sin(l * 24. - t * 17.) * smoothstep(1., .7, l); } return h;
}
vec4 matiere(vec2 p, vec4 f, float g, bool vive, vec3 base) {
  float d, x; float h = hauteur(p, f, g, vive, d), a = clamp(.5 - d * dpr, 0., 1.); if (a <= 0.) return vec4(0.);
  vec3 n = normalize(vec3(h - hauteur(p + vec2(1., 0.), f, g, vive, x), h - hauteur(p + vec2(0., 1.), f, g, vive, x), 1.)); float bord = 1. - n.z;
  /* À plat, la couleur exacte du code ; vers les bords elle se fonce dans sa propre teinte, reprend de la lumière en bas, et brille en haut à gauche */
  vec3 fonce = pow(base, vec3(1.9)) * .78, o = mix(base, fonce, smoothstep(.08, .9, bord) * .8); o += (base * .5 + .06) * smoothstep(.35, 1., n.y) * bord;
  float eclat = max(dot(n, normalize(vec3(-.46, -.66, .62))), 0.); o = mix(o, vec3(1.), smoothstep(.955, .985, eclat) * .88); return vec4(min(o, 1.) * a, a);
}
void main() { vec2 p = vec2(gl_FragCoord.x, taille.y * dpr - gl_FragCoord.y) / dpr; vec4 b = matiere(p, ancienne, graines.y, false, avant), h = matiere(p, flaque, graines.x, true, couleur); c = h + b * (1. - h.a); }`;
const rvb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);

export default function couler(zone, { p, calme, copier }) {
  const toile = zone.querySelector('canvas'), pizza = zone.querySelector('.coulee__pizza'), planche = zone.querySelector('.coulee__planche'), flaque = zone.querySelector('.flaque'), [nom, code] = flaque.children, boutons = [...zone.querySelectorAll('[data-couleur]')];
  let L = 0, H = 0, R = 0, cx = 0, cy = 0, basPizza = 0, image = 0, avant = 0, t = 0, choisi = -1, dit = 0; const eclats = [];
  const g = { x: 0, haut: 0, bas: 0, vHaut: 0, vBas: 0, depart: 0, rayon: 0, phase: 'rien', age: 0 }, f = { x: 0, vx: 0, r: 0, vr: 0, onde: 0, c: [0, 0, 0], g: 0 }, vieille = { x: 0, r: 0, c: [0, 0, 0], g: 0 };

  function mesurer() {
    L = zone.clientWidth; H = zone.clientHeight; const k = ppp(); toile.width = L * k; toile.height = H * k; cx = L / 2; basPizza = pizza.offsetTop + pizza.offsetHeight; const l = planche.offsetWidth; cy = planche.offsetTop + planche.offsetHeight * .459; R = l * .385;
    f.x = vieille.x = cx; if (choisi >= 0) f.r = 1; flaque.style.top = `${cy}px`; peindre();
  }
  function peindre() {
    const o = outil('liquide', () => programme(NUANCEUR)); if (!o || !L) return; const { gl, u, p: prog } = o, k = ppp(); gl.useProgram(prog); gl.uniform2f(u.taille, L, H); gl.uniform1f(u.dpr, k); gl.uniform1f(u.t, t);
    const long = Math.max(0, g.bas - g.haut), tombe = g.phase !== 'rien', bas = tombe ? g.rayon / (1 + long / (g.rayon * 40)) : 0, haut = tombe ? Math.max(1.4, g.rayon * .4 / (1 + long / (g.rayon * 3))) : 0;
    gl.uniform4f(u.goutte, g.x, g.haut, 0, Math.max(g.bas, g.haut + .01)); gl.uniform4f(u.bouts, haut, bas, 0, 0); gl.uniform4f(u.flaque, f.x, cy, f.r * R, f.onde); gl.uniform4f(u.ancienne, vieille.x, cy, vieille.r * R, 0);
    const e = new Float32Array(ECLATS * 4); eclats.forEach((x, i) => e.set([x.x, x.y, x.r, 1 + Math.min(.4, Math.abs(x.vy) / 1400)], i * 4)); gl.uniform4fv(u.eclats, e); gl.uniform3fv(u.couleur, f.c); gl.uniform3fv(u.avant, vieille.c); gl.uniform2f(u.graines, f.g, vieille.g);
    const zones = []; if (tombe) zones.push([g.x - g.rayon * 2, g.haut - g.rayon * 2, g.x + g.rayon * 2, g.bas + g.rayon * 2]); if (f.r > 0 || vieille.r > 0) zones.push([cx - R * 1.45, cy - R * FUITE * 1.3 - (eclats.length ? R * .5 : 0), cx + R * 1.45, cy + R * FUITE * 1.35]);
    tirer(toile, o, zones.map(z => z.map(v => v * k)));
  }

  /* ---------- La chute : elle enfle, elle coule sur le fromage, elle tombe, elle s'étale ---------- */
  function battre(maintenant) {
    image = 0; const dt = Math.min((maintenant - avant) / 1000, .034), n = 5, d = dt / n; avant = maintenant; t += dt; const plein = R * .1;
    for (let i = 0; i < n; i++) {
      g.age += d;
      if (g.phase === 'enfle') { const k = Math.min(1, g.age / .34); g.rayon = plein * (1 - (1 - k) ** 3); g.bas = g.depart + plein * .9 * k * k; if (k === 1) { g.phase = 'coule'; g.age = 0; } }
      if (g.phase === 'coule' || g.phase === 'verse') {
        if (g.phase === 'coule') { const libre = g.bas > basPizza - 8; g.vBas = libre ? g.vBas + 3600 * d : Math.min(R * 2.6, g.vBas + R * 5.4 * d); g.bas += g.vBas * d; if (g.bas >= cy) toucher(); }
        if (g.age > .3 || g.phase === 'verse') { g.vHaut = Math.min(g.vBas * 1.02 + 60, g.vHaut + R * 9 * d); g.haut += g.vHaut * d; } if (g.haut >= cy - 1) g.phase = 'rien';
      }
      if (f.vise) { f.vr += ((1 - f.r) * 62 - f.vr * 12.5) * d; f.r = Math.max(0, f.r + f.vr * d); f.vx += ((cx - f.x) * 46 - f.vx * 10.5) * d; f.x += f.vx * d; f.onde *= 1 - 2.7 * d; if (f.r > .8) vieille.r = Math.max(0, vieille.r - 2.4 * d); }
      for (let j = eclats.length; j--;) { const e = eclats[j]; e.vy += 1900 * d; e.x += e.vx * d; e.y += e.vy * d; if (e.vy > 0 && e.y > e.sol) { eclats.splice(j, 1); f.onde = Math.min(1, f.onde + .05); } }
    }
    if (f.vise && !dit && f.r > .72) { dit = 1; ecrire(); }
    peindre(); const calmee = g.phase === 'rien' && !eclats.length && f.onde < .004 && Math.abs(f.vr) < .004 && Math.abs(f.vx) < .4 && vieille.r === 0; if (!calmee) image = requestAnimationFrame(battre);
  }
  function toucher() {
    g.phase = 'verse'; g.bas = cy; Object.assign(f, { x: g.x, vx: 0, r: .1, vr: 1.2, onde: 1, vise: true });
    for (let i = 0; i < ECLATS; i++) { const k = i / (ECLATS - 1) - .5; eclats.push({ x: g.x, y: cy - 4, vx: k * R * 1.5, vy: -R * [1.0, 1.7, 1.2, 1.9, 1.35, 1.6, .9][i], r: R * [.022, .032, .018, .028, .036, .02, .026][i], sol: cy + R * FUITE * [.1, -.2, .3, .1, -.1, .25, 0][i] }); }
  }
  function ecrire() {
    const [c, n, encre] = p.palette[choisi]; nom.textContent = n; code.textContent = c; flaque.style.color = encre; flaque.setAttribute('aria-label', `Copier ${n}, ${c}`); flaque.hidden = false;
    if (!calme) [nom, code].forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(55%) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: i * 80, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
  }

  /* ---------- Les doigts ---------- */
  function verser(b) {
    choisi = +b.dataset.couleur; dit = 0; flaque.hidden = true; const c = rvb(p.palette[choisi][0]), graine = choisi * 1.9 + .7;
    if (calme) { Object.assign(f, { x: cx, r: 1, onde: 0, c, g: graine }); ecrire(); peindre(); return; }
    const z = zone.getBoundingClientRect(), r = b.getBoundingClientRect(); eclats.length = 0;
    if (f.r > 0) Object.assign(vieille, { x: f.x, r: f.r, c: f.c, g: f.g }); Object.assign(f, { r: 0, vr: 0, onde: 0, c, g: graine, vise: false });   // la flaque d'avant attend dessous
    Object.assign(g, { x: r.left - z.left + r.width / 2, haut: r.top - z.top + r.height * .72, bas: 0, depart: r.top - z.top + r.height * .72, vHaut: 0, vBas: 0, rayon: 0, phase: 'enfle', age: 0 }); g.bas = g.haut;
    if (g.x < cx - R * .8 || g.x > cx + R * .8) g.x = cx + Math.sign(g.x - cx) * R * .8;
    b.animate([{ transform: 'none' }, { transform: 'translateY(-16%) scale(1.2) rotate(-5deg)', offset: .3, easing: 'ease-in-out' }, { transform: 'translateY(-13%) scale(1.17) rotate(3deg)', offset: .62, easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: 'none' }], { duration: 1150, easing: 'cubic-bezier(.2,.9,.3,1)' });
    if (!image) { avant = performance.now(); image = requestAnimationFrame(battre); }
  }
  for (const b of boutons) b.addEventListener('click', () => verser(b));
  let retour = 0; flaque.addEventListener('click', async () => { const c = p.palette[choisi][0]; if (!await copier(c)) return; code.textContent = 'Copié'; clearTimeout(retour); retour = setTimeout(() => { code.textContent = p.palette[choisi][0]; }, 1200); });
  new ResizeObserver(mesurer).observe(zone); mesurer();

  /* À l'arrivée, les ingrédients se soulèvent l'un après l'autre, une fois : ils se touchent */
  const vue = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; vue.disconnect(); if (!calme) boutons.forEach((b, i) => b.animate([{ transform: 'none' }, { transform: 'translateY(-10%) scale(1.09)' }, { transform: 'none' }], { duration: 560, delay: 180 + i * 80, easing: 'ease-in-out' })); }, { threshold: .55 }); vue.observe(pizza);
}
