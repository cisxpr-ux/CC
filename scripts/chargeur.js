// Le chargeur : la première chose qu'on voit. Les yeux de SEA : deux petits traits couchés, faits de lettres blanches, jamais des yeux d'humain (Clément, 31/12/2026, 3 h 56). Ils clignent une fois,
// regardent à gauche, à droite, et recommencent tant que le Mac n'est pas prêt. Puis leurs lettres se rangent en un I, qui file vers le haut en se défaisant : la feuille se déchire derrière lui,
// comme celle de Hashtag (papier.js), et s'enroule des deux côtés sur le Mac.
//   CHARGEUR.pret()    le Mac et sa matière sont là (ouverture.js)      CHARGEUR.ouvert    la promesse tenue quand la feuille cède : la matière peut naître
// Les yeux bougent par transformations seules : ils restent fluides pendant que la 3D se prépare. Le I ne part qu'une fois tout prêt.
window.CHARGEUR = (() => {
  const boite = document.querySelector('.chargeur'), yeux = [...boite.querySelectorAll('.chargeur__oeil')], trait = boite.querySelector('.chargeur__i'), feuille = boite.querySelector('.chargeur__feuille'), envol = boite.querySelector('.chargeur__lettres'), page = document.documentElement;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, PATIENCE = 12000, RECUL = .34, VOL = .56, COURSE = 1.7, OUVRE = 1.02, VIE = 1.25;   // secondes : il prend son élan, il monte, chaque bout s'enroule, une lettre vit
  const TEINTES = [[143, 107, 255], [196, 92, 246], [255, 92, 168], [255, 138, 76], [255, 201, 60], [54, 211, 214]], RAMPE = [...'-:~+=cvsoxaCS3ABE8#%@M'], alea = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, teinte = c => { const k = ((c % 1) + 1) % 1 * TEINTES.length, i = k | 0, a = TEINTES[i], b = TEINTES[(i + 1) % TEINTES.length]; return a.map((v, n) => Math.round(v + (b[n] - v) * (k - i))); };
  const attendre = ms => new Promise(ok => setTimeout(ok, ms)), borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)); let pret, ceder; const la = new Promise(ok => { pret = ok; }), ouvert = new Promise(ok => { ceder = ok; });

  /* ---------- Les traits : les mêmes lettres font les deux yeux, puis le I ---------- */
  const ppp = Math.min(devicePixelRatio, 2), l = yeux[0].offsetWidth, h = yeux[0].offsetHeight, RANGS = 3, haut = h / RANGS, large = haut * .82, colonnes = Math.round(l / large), police = `800 ${haut * 1.32}px ui-monospace,"SF Mono",Menlo,monospace`, PLEINES = [...'#@M8%BE'];
  const cases = []; for (let j = 0; j < RANGS; j++) for (let i = 0; i < colonnes; i++) if (j === 1 || (i && i < colonnes - 1)) cases.push([(i + .5) * l / colonnes, (j + .5) * haut]);   // les bouts sont ronds : une lettre de moins aux coins
  const lettre = (k, t) => PLEINES[Math.floor(alea(k * 7 + Math.floor(t * 9 + alea(k) * 9)) * PLEINES.length)], poser = g => { g.font = police; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; return g; };
  const plumes = yeux.map(c => { c.width = Math.round(l * ppp); c.height = Math.round(h * ppp); const g = c.getContext('2d'); g.scale(ppp, ppp); return poser(g); }), peindre = t => plumes.forEach((g, o) => { g.clearRect(0, 0, l, h); cases.forEach(([x, y], k) => g.fillText(lettre(k + o * 99, t), x, y)); });
  peindre(0); const depart = performance.now(), age = () => (performance.now() - depart) / 1000, scintille = calme ? 0 : setInterval(() => peindre(age()), 70);

  /* ---------- Le regard ---------- */
  const jouer = (e, images, o) => e.animate(images, { fill: 'forwards', easing: 'cubic-bezier(.3,0,.1,1)', ...o }).finished;
  const cligner = (ms = 230) => Promise.all(yeux.map(o => jouer(o, [{ scale: '1 1' }, { scale: '1.12 .08', offset: .42 }, { scale: '1 1' }], { duration: ms, easing: 'ease-in-out' })));
  let vers = 0; const regarder = (x, ms = 380) => { const de = vers; vers = x; return Promise.all([jouer(boite.querySelector('.chargeur__yeux'), [{ transform: `translateX(${de * l * .9}px)` }, { transform: `translateX(${x * l * .9}px)` }], { duration: ms }), ...yeux.map((o, i) => jouer(o, [{ scale: '1 1' }, { scale: x && (x < 0) === !i ? '1.16 1' : x ? '.84 1' : '1 1' }], { duration: ms }))]); };
  async function tour() { await cligner(); await attendre(170); await regarder(-1); await attendre(260); await regarder(1, 480); await attendre(260); await regarder(0, 360); }

  /* ---------- La feuille : deux moitiés, un bord déchiré commun, qui s'enroulent chacune de son côté à mesure que le I passe ---------- */
  function preparerFeuille(L, H) {
    const gl = feuille.getContext('webgl2', { antialias: true, premultipliedAlpha: false }); if (!gl) return null; const f = Math.min(devicePixelRatio, 1.5), X = 72, Y = 56; feuille.width = L * f; feuille.height = H * f;
    const TEMPS = `float tau(float y) { return (t - ${(RECUL).toFixed(3)} - ${VOL.toFixed(3)} * pow(clamp(.5 - y / demi.y * .5, 0., 1.), ${(1 / COURSE).toFixed(4)})) / ${OUVRE.toFixed(3)}; }`;
    const POINTS = `#version 300 es
in vec2 g; uniform vec2 demi; uniform float cote, t, rayon; out vec2 p; out float tour, ouvre;
${TEMPS}
void main() {
  float a = mix(-70., demi.x + 60., g.x), b = mix(-demi.y - 60., demi.y + 60., g.y), k = clamp(tau(b), 0., 1.), z = 0.; p = vec2(cote * a, b);
  ouvre = k; float tire = .1 * (1. - pow(1. - k, 5.)) + .9 * pow(k, 1.9), ligne = tire * (demi.x + rayon * 2.2) - 74. * (1. - smoothstep(0., .06, k)) + (6. * sin(b / 43. + cote * 2.) + 3. * sin(b / 17. - cote)) * smoothstep(0., .2, k), reste = ligne - a; tour = max(0., reste / rayon);
  if (reste > 0.) { if (tour < 3.14159) { a = ligne - rayon * sin(tour); z = rayon * (1. - cos(tour)); } else { a = ligne + reste - 3.14159 * rayon; z = 2. * rayon + (reste - 3.14159 * rayon) * .12; } }
  vec2 q = vec2(cote * a, b) / (1. - z / 1500.); gl_Position = vec4(q.x / demi.x, -q.y / demi.y, .5 - z / 1500., 1.);
}`, COULEURS = `#version 300 es
precision highp float; in vec2 p; in float tour, ouvre; uniform vec2 demi; uniform float cote, trait, t; uniform vec3 fond; uniform sampler2D envers; out vec4 c;
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); } float n1(float x) { float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.), f * f * (3. - 2. * f)) * 2. - 1.; }
float h2(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); } float n2(vec2 v) { vec2 i = floor(v), f = fract(v); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
void main() {
  float s = (p.y + 4000.) / trait, fente = trait * (n1(s / 74.) * 13. + n1(s / 27. + 3.) * 6. + n1(s / 9. + 5.) * 2.6 + n1(s / 3.1 + 7.) * 1.2), entier = 1. - smoothstep(0., .012, ouvre), bord = (p.x - fente) * cote + entier * 3.;   // tant que le I n'est pas passé, les deux moitiés se recouvrent : aucune couture
  float mousse = n2(p / trait * .55) * 3. + n2(p / trait * .13) * 7., fibre = (1. - smoothstep(-.8, .8, bord / trait - (cote > 0. ? 4. : 1.5) - mousse * (cote > 0. ? 1. : .45))) * (1. - entier), peluche = n2(p / trait * vec2(1.3, 1.7)); vec3 blanc = vec3(.97, .955, 1.) * (.92 + .08 * peluche);
  float a = min(tour, 3.14159); vec3 dos = texture(envers, vec2(p.x / demi.y, p.y / demi.y) * .5 + .5).rgb;
  c.rgb = tour > 1.5708 ? mix(dos, blanc, fibre * .8) * (.7 + .3 * smoothstep(1.5, 2.8, a)) : mix(fond, blanc, fibre) * (1. + .55 * a / 1.5708 * (1. - fibre)); c.a = clamp(bord / fwidth(bord) + .5, 0., 1.); if (c.a < .02) discard;
}`;
    const prog = gl.createProgram(); for (const [genre, texte] of [[gl.VERTEX_SHADER, POINTS], [gl.FRAGMENT_SHADER, COULEURS]]) { const s = gl.createShader(genre); gl.shaderSource(s, texte); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('Feuille', gl.getShaderInfoLog(s)); gl.attachShader(prog, s); } gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null; gl.useProgram(prog);
    /* L'envers : la matière de SEA, imprimée en lettres */
    const N = 1024, dos = Object.assign(document.createElement('canvas'), { width: N, height: N }), d = dos.getContext('2d'); d.fillStyle = '#0c0b12'; d.fillRect(0, 0, N, N); d.font = '800 21px ui-monospace,"SF Mono",Menlo,monospace'; d.textAlign = 'center'; d.textBaseline = 'middle';
    for (let y = 8; y < N; y += 16) for (let x = 6; x < N; x += 12) { const v = .5 + .5 * Math.sin(x * .012 + Math.sin(y * .011) * 2.4) * Math.cos(y * .009 - x * .004), c = teinte(x / N * .55 + y / N * .5 + v * .12); d.fillStyle = `rgb(${c})`; d.fillText(RAMPE[Math.min(21, Math.floor(7 + v * 13 + alea(x * 3.1 + y) * 2))], x, y); }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, dos); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.MIRRORED_REPEAT);
    const grille = []; for (let x = 0; x < X; x++) for (let y = 0; y < Y; y++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) grille.push((x + i) / X, (y + j) / Y);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grille), gl.STATIC_DRAW); const ou = gl.getAttribLocation(prog, 'g'); gl.enableVertexAttribArray(ou); gl.vertexAttribPointer(ou, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['demi', 'cote', 't', 'rayon', 'trait', 'fond'].map(n => [n, gl.getUniformLocation(prog, n)])), petit = Math.min(L, H) / 2; gl.viewport(0, 0, feuille.width, feuille.height); gl.enable(gl.DEPTH_TEST); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.uniform2f(u.demi, L / 2, H / 2); gl.uniform1f(u.rayon, petit * .2); gl.uniform1f(u.trait, borner(petit / 230, .9, 1.6)); gl.uniform3f(u.fond, ...getComputedStyle(boite).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(v => v / 255));
    const dessiner = t => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(u.t, t); for (const c of [-1, 1]) { gl.uniform1f(u.cote, c); gl.drawArrays(gl.TRIANGLES, 0, grille.length / 2); } }; dessiner(0); return { dessiner, rendre: () => gl.getExtension('WEBGL_lose_context')?.loseContext() };
  }
  /* ---------- Ce qui reste du I : une lettre naît là où il passe, et s'ouvre avec la feuille ---------- */
  function preparerLettres(L, H, epais) {
    envol.width = L * ppp; envol.height = H * ppp;
    const m = CabGlyphes(envol, `attribute vec4 sort; attribute vec3 encre; uniform vec2 taille; uniform float t, ppp, corps, epais;
      void main() {
        float q = sort.x, l = sort.y, h = sort.z, r = sort.w, age = t - ${RECUL.toFixed(3)} - ${VOL.toFixed(3)} * pow(clamp(q, 0., 1.), ${(1 / COURSE).toFixed(4)}) - max(q - 1., 0.) * .2, vie = clamp(age / (${VIE.toFixed(2)} * (.45 + .55 * h)), 0., 1.), va = 1. - exp(-2.6 * max(age, 0.));
        float sens = l + (r - .5) * .9; vec2 p = vec2(taille.x * .5 + l * epais * .5, taille.y * (1. - q) - r * epais * 2.); p.x += sens * va * taille.x * (.1 + .42 * h * h) + sin(p.y * .02 + t * 5. + h * 6.) * 16. * va; p.y += -taille.y * .14 * r * (1. - exp(-5. * max(age, 0.))) + 150. * age * age * (.4 + h) + cos(p.x * .015 + t * 4.) * 12. * va;
        gl_Position = vec4(p.x / taille.x * 2. - 1., 1. - p.y / taille.y * 2., 0., 1.); gl_PointSize = ppp * corps * (.65 + 1.1 * h * h) * (1. + va * .5);
        rang = floor(clamp((1. - vie) * .95 + .1 * sin(t * 18. + h * 40.), 0., .999) * RAMPE); teinte = mix(vec3(1.), encre, smoothstep(0., .16, age)); voile = step(0., age) * (1. - vie * vie); penche = (r - .5) * age * 5.;
      }`, ['taille', 't', 'ppp', 'corps', 'epais'], [['sort', 4], ['encre', 3]]); if (!m) return null;
    const n = Math.round(borner(L * H / 330, 1200, 3600)), d = []; for (let i = 0; i < n; i++) { const q = alea(i) * 1.02, c = teinte(q * .8 + alea(i + 77) * .22); d.push(q, alea(i + 1234) * 2 - 1, alea(i + 4321), alea(i + 9876), ...c.map(v => v / 255)); } m.charger(d); const { g, u } = m; g.uniform2f(u.taille, L, H); g.uniform1f(u.ppp, ppp); g.uniform1f(u.corps, L < 760 ? 12 : 15); g.uniform1f(u.epais, epais);
    const dessiner = t => { g.uniform1f(u.t, t); m.dessiner(); }; dessiner(0); return { dessiner, rendre: () => g.getExtension('WEBGL_lose_context')?.loseContext() };
  }

  /* ---------- Le déroulé ---------- */
  const finir = () => { clearInterval(scintille); page.classList.remove('en-charge'); boite.remove(); };
  (async () => {
    const tout = Promise.race([la, attendre(PATIENCE)]); let fait = false; tout.then(() => { fait = true; });
    if (calme) { await tout; ceder(); await jouer(boite, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }); return finir(); }
    await Promise.all(yeux.map(o => jouer(o, [{ scale: '.2 .05', opacity: 0 }, { scale: '1.04 .05', opacity: 1, offset: .45 }, { scale: '1 1', opacity: 1 }], { duration: 620 }))); await attendre(320);
    do await tour(); while (!fait);
    const L = boite.clientWidth, H = boite.clientHeight, epais = h * 1.1, drap = preparerFeuille(L, H), nuee = drap && preparerLettres(L, H, epais); if (!drap) { ceder(); await jouer(boite, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }); return finir(); }
    await new Promise(requestAnimationFrame);
    /* Leurs lettres quittent les yeux et se rangent en un I : trois de front, debout au milieu */
    clearInterval(scintille); trait.width = L * ppp; trait.height = H * ppp; const g = trait.getContext('2d'); g.scale(ppp, ppp); poser(g); const lignes = Math.floor(cases.length * 2 / 3), pas = haut * 1.02, long = lignes * pas, SE_RANGER = .62;
    const signes = yeux.flatMap((o, i) => { const r = o.getBoundingClientRect(); return cases.map(([x, y], k) => ({ x: r.left + x, y: r.top + y, k: k + i * 99 })); }).sort((a, b) => a.x - b.x).slice(0, lignes * 3).map((s, i) => ({ ...s, i: (i % 3 - 1) * large * 1.06, j: (Math.floor(i / 3) + .5) * pas - long / 2, d: alea(i + 31) * .3 }));
    trait.style.visibility = 'visible'; yeux.forEach(o => { o.style.visibility = 'hidden'; }); let t0;
    const image1 = ok => requestAnimationFrame(function ranger(m) { t0 ??= m; const t = (m - t0) / 1000; g.clearRect(0, 0, L, H); for (const s of signes) { const k = borner((t / SE_RANGER - s.d) / .7), e = 1 - (1 - k) ** 3 * (1 + 2.2 * k), X = L / 2 + s.i, Y = H / 2 + s.j, tour = Math.sin(Math.PI * k) * 26; g.fillText(lettre(s.k, age()), s.x + (X - s.x) * e + tour * (s.d > .15 ? 1 : -1), s.y + (Y - s.y) * e); } if (t < SE_RANGER + .12) requestAnimationFrame(ranger); else ok(); }); await new Promise(image1);
    /* Il prend son élan, puis file : ses lettres le quittent par le bas, la feuille cède derrière lui */
    boite.classList.add('se-dechire'); t0 = undefined; let cede = false;
    await new Promise(ok => requestAnimationFrame(function image(m) {
      t0 ??= m; const t = (m - t0) / 1000, r = borner(t / RECUL), e = r * r * (3 - 2 * r), q = Math.max(0, (t - RECUL) / VOL) ** COURSE, reste = 1 - .8 * Math.min(1, q), bas = q > 0 ? H * (1 - q * 1.06) : H / 2 + long / 2 + (H / 2 - long / 2) * e, etire = q > 0 ? 1 + .5 * Math.min(1, q * 4) : 1 - .12 * e;
      g.clearRect(0, 0, L, H); if (q < 1.6) for (const s of signes) { const v = (s.j + long / 2) / long; if (v < reste) g.fillText(lettre(s.k, age()), L / 2 + s.i * (1 + .3 * e * (q ? 0 : 1)), bas - (reste - v) * long * etire); }
      if (!cede && t > RECUL) { cede = true; ceder(); } drap.dessiner(t); nuee?.dessiner(t); if (t < RECUL + VOL + Math.max(OUVRE, VIE) + .04) requestAnimationFrame(image); else ok();
    })); drap.rendre(); nuee?.rendre(); finir();
  })();
  return { pret, ouvert };
})();
