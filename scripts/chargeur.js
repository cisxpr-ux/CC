// Le chargeur : la première chose qu'on voit. Les yeux de SEA : deux petits traits couchés, faits de lettres blanches, jamais des yeux d'humain (Clément, 31/12/2026, 3 h 56). Ils clignent, l'un regarde
// à gauche, l'autre à droite, et recommencent tant que le Mac n'est pas prêt. Puis leurs lettres se rangent en un trait debout, et c'est une faille, celle de la mémoire genèse (SEA, modules/vue/genese/faille.js) :
// elle se fend, et le fond se consume autour d'elle en lettres de sa propre couleur, jusqu'aux bords de l'écran. Ce qu'elle découvre prend vie : le Mac s'ouvre, la matière monte derrière lui.
//   CHARGEUR.pret()    le Mac et sa matière sont là (ouverture.js)      CHARGEUR.ouvert    la promesse tenue quand la faille s'ouvre
// Les yeux bougent par transformations seules : ils restent fluides pendant que la 3D se prépare. La faille ne s'ouvre qu'une fois tout prêt.
window.CHARGEUR = (() => {
  const boite = document.querySelector('.chargeur'), yeux = [...boite.querySelectorAll('.chargeur__oeil')], trait = boite.querySelector('.chargeur__trait'), fond = boite.querySelector('.chargeur__fond'), page = document.documentElement;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, PATIENCE = 12000, SE_RANGER = .62, FEND = .42, OUVRE = 1.95;   // secondes : les lettres se rangent, la faille se trace, le fond se consume
  const RAMPE = [...'.-:~+=cvsoxaCS3ABE8#%@M'], PLEINES = [...'#@M8%BE'], alea = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const attendre = ms => new Promise(ok => setTimeout(ok, ms)), borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)); let pret, ceder; const la = new Promise(ok => { pret = ok; }), ouvert = new Promise(ok => { ceder = ok; });

  /* ---------- Les traits : les mêmes lettres font les deux yeux, puis la faille ---------- */
  const ppp = Math.min(devicePixelRatio, 2), l = yeux[0].offsetWidth, h = yeux[0].offsetHeight, RANGS = 3, haut = h / RANGS, colonnes = Math.round(l / haut / .82), police = `800 ${haut * 1.32}px ui-monospace,"SF Mono",Menlo,monospace`;
  const cases = []; for (let j = 0; j < RANGS; j++) for (let i = 0; i < colonnes; i++) if (j === 1 || (i && i < colonnes - 1)) cases.push([(i + .5) * l / colonnes, (j + .5) * haut]);   // les bouts sont ronds : une lettre de moins aux coins
  const lettre = (k, t) => PLEINES[Math.floor(alea(k * 7 + Math.floor(t * 9 + alea(k) * 9)) * PLEINES.length)], poser = g => { g.font = police; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; return g; };
  const plumes = yeux.map(c => { c.width = Math.round(l * ppp); c.height = Math.round(h * ppp); const g = c.getContext('2d'); g.scale(ppp, ppp); return poser(g); }), peindre = t => plumes.forEach((g, o) => { g.clearRect(0, 0, l, h); cases.forEach(([x, y], k) => g.fillText(lettre(k + o * 99, t), x, y)); });
  peindre(0); const depart = performance.now(), age = () => (performance.now() - depart) / 1000, scintille = calme ? 0 : setInterval(() => peindre(age()), 70);

  /* ---------- Le regard : chacun de son côté ---------- */
  const jouer = (e, images, o) => e.animate(images, { fill: 'forwards', easing: 'cubic-bezier(.3,0,.1,1)', ...o }).finished, ou = (x, s = '1 1') => ({ transform: `translateX(${x * l}px)`, scale: s });
  const cligner = () => Promise.all(yeux.map(o => jouer(o, [ou(0), { ...ou(0, '1.12 .08'), offset: .42 }, ou(0)], { duration: 230, easing: 'ease-in-out' })));
  async function tour() { await cligner(); await attendre(200); await jouer(yeux[0], [ou(0), { ...ou(-.55, '1.3 .9'), offset: .5 }, ou(-.9)], { duration: 300 }); await attendre(170); await jouer(yeux[1], [ou(0), { ...ou(.55, '1.3 .9'), offset: .5 }, ou(.9)], { duration: 300 }); await attendre(330); await Promise.all(yeux.map((o, i) => jouer(o, [ou(i ? .9 : -.9), ou(0)], { duration: 340 }))); }

  /* ---------- La faille : une ligne brisée, des angles, jamais une courbe ; les mêmes bords pour le fond (nuanceur) et pour les lettres blanches qui les suivent ---------- */
  const N = 512, brise = (y, g) => { const i = Math.floor(y), f = y - i, a = alea(i + g * 17.3), b = alea(i + 1 + g * 17.3); return (a + (b - a) * f) * 2 - 1; };
  function tracer(L, H) {
    const petit = Math.min(L, H), bords = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const y = i / (N - 1) * H / petit, bord = g => .5 * brise(y * 5, g) + .3 * brise(y * 13, g + 7) + .2 * brise(y * 34, g + 13); bords.set([petit * (.05 * brise(y * 3.6, 3) + .018 * brise(y * 16, 21)), bord(31), bord(57), 0], i * 4); }
    const lire = (y, n) => { const k = borner(y / H) * (N - 1), i = Math.min(N - 2, k | 0), f = k - i; return bords[i * 4 + n] * (1 - f) + bords[i * 4 + 4 + n] * f; }, demi = (trace, ouvre) => H * (.5 * trace + 1.3 * ouvre), large = (y, trace, ouvre) => { const s = (y - H / 2) / Math.max(1, demi(trace, ouvre)); return Math.max(0, 1 - s * s) ** .8 * (1.6 * trace + ouvre * L * 1.15); };
    return { bords, axe: y => L / 2 + lire(y, 0), cote: (y, c, trace, ouvre) => L / 2 + lire(y, 0) + c * large(y, trace, ouvre) * (1 + .42 * lire(y, c < 0 ? 1 : 2)) };
  }
  function preparerFond(L, H, bords) {
    const gl = fond.getContext('webgl2', { antialias: false, premultipliedAlpha: false }); if (!gl) return null; fond.width = L * ppp; fond.height = H * ppp;
    const COULEURS = `#version 300 es
precision highp float; uniform sampler2D bords, atlas; uniform vec2 taille, grille; uniform float ppp, t, trace, ouvre; uniform vec3 encre; out vec4 c;
float h2(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
/* La distance à la faille : négative dedans */
float dehors(vec2 p) {
  float k = clamp(p.y / taille.y, 0., 1.) * ${N - 1}., i = min(floor(k), ${N - 2}.); vec3 b = mix(texelFetch(bords, ivec2(i, 0), 0), texelFetch(bords, ivec2(i + 1., 0), 0), k - i).xyz;
  float demi = max(1., taille.y * (.5 * trace + 1.3 * ouvre)), s = (p.y - taille.y * .5) / demi, x = p.x - taille.x * .5 - b.x; if (abs(s) > 1.) return length(vec2(x, (abs(s) - 1.) * demi)) + .5;
  float l = pow(1. - s * s, .8) * (1.6 * trace + ouvre * taille.x * 1.15); return max(-x - l * (1. + .42 * b.y), x - l * (1. + .42 * b.z));
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, taille.y * ppp - gl_FragCoord.y) / ppp; float petit = min(taille.x, taille.y), zone = petit * (.03 + .5 * smoothstep(0., .3, ouvre)), ici = dehors(p);
  /* Ce qui se consume : des cases qui montent comme une cendre ; plus la faille est près, plus leur lettre est maigre, jusqu'à rien */
  float monte = t * 46.; vec2 q = (p + vec2(0., monte)) / grille, k = floor(q), f = q - k, m = (k + .5) * grille - vec2(0., monte); float n = h2(k), d = (dehors(m) + zone * .1) / zone + (n - .5) * .55, reste = step(.0001, trace) * (1. - step(.93, d));
  float r = floor(clamp(d + .12 * sin(t * 7. + n * 40.), 0., .999) * ${RAMPE.length}.); float a = d <= 0. ? 0. : textureLod(atlas, (vec2(mod(r, 8.), floor(r / 8.)) + f) / vec2(8., 4.), log2(${64}. / (grille.y * ppp)) * .8).a; a = mix(1., a, reste);
  /* Le trait net de la genèse, tant qu'elle est étroite */
  float vif = (1. - smoothstep(.6, 1.7, abs(ici))) * (1. - smoothstep(.04, .3, ouvre)) * step(.001, trace) * step(abs(p.y - taille.y * .5), taille.y * (.5 * trace + 1.3 * ouvre));
  c = vec4(mix(encre, vec3(1.), vif), max(a, vif));
}`;
    const prog = gl.createProgram(); for (const [genre, texte] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 g; void main() { gl_Position = vec4(g, 0., 1.); }'], [gl.FRAGMENT_SHADER, COULEURS]]) { const s = gl.createShader(genre); gl.shaderSource(s, texte); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('Faille', gl.getShaderInfoLog(s)); gl.attachShader(prog, s); } gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null; gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'g'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'g'), 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(prog, n), planche = Object.assign(document.createElement('canvas'), { width: 384, height: 256 }), a = planche.getContext('2d'); a.font = '800 66px ui-monospace,"SF Mono",Menlo,"DejaVu Sans Mono",monospace'; a.textAlign = 'center'; a.textBaseline = 'middle'; RAMPE.forEach((s, i) => a.fillText(s, (i % 8 + .5) * 48, ((i >> 3) + .53) * 64));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, 1, 0, gl.RGBA, gl.FLOAT, bords); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, planche); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const gros = L < 760 ? 13 : 17; gl.viewport(0, 0, fond.width, fond.height); gl.uniform1i(u('bords'), 0); gl.uniform1i(u('atlas'), 1); gl.uniform2f(u('taille'), L, H); gl.uniform2f(u('grille'), gros * .72, gros); gl.uniform1f(u('ppp'), ppp); gl.uniform3f(u('encre'), ...getComputedStyle(boite).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(v => v / 255));
    const ut = u('t'), utr = u('trace'), uo = u('ouvre'), dessiner = (t, trace, ouvre) => { gl.uniform1f(ut, t); gl.uniform1f(utr, trace); gl.uniform1f(uo, ouvre); gl.drawArrays(gl.TRIANGLES, 0, 3); }; dessiner(0, 0, 0); return { dessiner, rendre: () => gl.getExtension('WEBGL_lose_context')?.loseContext() };
  }

  /* ---------- Le déroulé ---------- */
  const finir = () => { clearInterval(scintille); page.classList.remove('en-charge'); boite.remove(); }, images = suite => new Promise(ok => { let t0; requestAnimationFrame(function image(m) { t0 ??= m; if (suite((m - t0) / 1000)) requestAnimationFrame(image); else ok(); }); });
  (async () => {
    const effacer = async () => { ceder(); await jouer(boite, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }); finir(); }; let fait = false; const tout = Promise.race([la, attendre(PATIENCE)]).then(() => { fait = true; });
    if (calme) { yeux.forEach(o => { o.style.opacity = 1; }); await tout; return effacer(); }
    await Promise.all(yeux.map(o => jouer(o, [{ scale: '.2 .08', opacity: 0 }, { scale: '1.08 .08', opacity: 1, offset: .45 }, { scale: '1 1', opacity: 1 }], { duration: 560 }))); await attendre(280);
    do await tour(); while (!fait);
    const L = boite.clientWidth, H = boite.clientHeight, faille = tracer(L, H), nuit = preparerFond(L, H, faille.bords); if (!nuit) return effacer();
    clearInterval(scintille); trait.width = L * ppp; trait.height = H * ppp; const g = trait.getContext('2d'); g.scale(ppp, ppp); poser(g);
    /* Leurs lettres quittent les yeux et se rangent une par une, debout, là où le noir va se fendre */
    const total = cases.length * 2, pas = Math.min(haut * 1.12, H * .8 / total), signes = yeux.flatMap((o, i) => { const r = o.getBoundingClientRect(); return cases.map(([x, y], k) => ({ x: r.left + x, y: r.top + y, k: k + i * 99 })); }).sort((a, b) => a.x - b.x).map((s, i) => { const Y = H / 2 + (i - (total - 1) / 2) * pas; return { ...s, X: faille.axe(Y), Y, c: i % 2 ? 1 : -1, d: alea(i + 31) * .3 }; });
    trait.style.visibility = 'visible'; yeux.forEach(o => { o.style.visibility = 'hidden'; });
    await images(t => { g.clearRect(0, 0, L, H); for (const s of signes) { const k = borner((t / SE_RANGER - s.d) / .7), e = k * k * (3 - 2 * k), y = 1 - (1 - k) ** 3; g.fillText(lettre(s.k, age()), s.x + (s.X - s.x) * e, s.y + (s.Y - s.y) * y); } return t < SE_RANGER + .16; });
    /* Le noir se fend, résiste un peu, puis se consume jusqu'aux bords */
    fond.style.visibility = 'visible'; nuit.dessiner(0, 0, 0); boite.classList.add('se-fend'); let cede = false;
    await images(t => {
      const f = borner(t / FEND), trace = 1 - (1 - f) ** 3, k = borner((t - FEND * .7) / OUVRE), ouvre = .022 * (1 - (1 - borner(k / .16)) ** 3) + .978 * k ** 2.3, vie = 1 - borner((ouvre - .02) / .22); if (!cede && k > .1) { cede = true; ceder(); }
      nuit.dessiner(t, trace, ouvre); g.clearRect(0, 0, L, H); if (vie) { g.globalAlpha = vie; for (const s of signes) { const Y = H / 2 + (s.Y - H / 2) * (1 + .22 * trace + ouvre), x = faille.cote(Y, s.c, trace, ouvre), tremble = f < 1 ? (alea(s.k + Math.floor(t * 40)) - .5) * 5 * f : 0; g.fillText(lettre(s.k, age()), x + s.c * trace * haut * .7 + tremble, Y); } } return k < .92;   // passé là, il ne reste plus une lettre
    }); nuit.rendre(); finir();
  })();
  return { pret, ouvert };
})();
