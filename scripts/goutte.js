// La goutte d'eau du choix (Orbit & Wall). Une vraie masse d'eau : elle file vers sa nouvelle place en s'allongeant, une part reste collée derrière, le col s'étire, casse, et la rattrape ;
// en arrivant elle ondule, et quelques gouttes sautent, retombent et se refondent en elle. Tout est calculé : des ellipses fondues l'une dans l'autre, leur épaisseur donne la lumière.
//   const o = GOUTTE(toile, bouger)   bouger(y, a) : de combien flotte ce qui est posé dessus, en px et en degrés
//   o.tailler(l, h, grosseur, large) ; large : combien de fois plus large que haute, 1,16 sans rien dire ; o.aller(x, y, net)   en px dans la toile ; net : sans mouvement. Elle dort dès qu'elle est calme.
//   Une seule carte graphique pour toutes les gouttes de la page : un téléphone n'en tient que huit à la fois, les plus anciennes s'éteignent (Clément, 31/12/2026, 17 h 01)
const EAU = { N: 9, la: null, allumer() {
  const N = EAU.N, feuille = document.createElement('canvas'), gl = feuille.getContext('webgl', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) return null;
  const prog = gl.createProgram(); for (const [genre, texte] of [[gl.VERTEX_SHADER, 'attribute vec2 g; void main() { gl_Position = vec4(g, 0., 1.); }'], [gl.FRAGMENT_SHADER, `#extension GL_OES_standard_derivatives : enable
precision highp float; uniform vec2 taille; uniform float ppp, gros, t; uniform vec4 masse[${N}], onde;
float fondre(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
/* Une ellipse, à peu près sa distance ; la première porte l'onde de l'arrivée */
float corps(vec2 p) {
  float d = 1e4; for (int i = 0; i < ${N}; i++) { vec4 m = masse[i]; if (m.z < .5) continue; vec2 q = p - m.xy; float a = atan(q.y, q.x), r = i == 0 ? 1. + onde.x * cos(2. * a) + onde.y * cos(3. * a + 1.57) + onde.z * cos(5. * a + t * 2.) + .012 * sin(4. * a + t * 1.7) : 1.; vec2 e = m.zw * r; float k = length(q / e); d = fondre(d, (k - 1.) * min(e.x, e.y) * (.55 + .45 * k), i < 2 ? gros * .55 : gros * .26); } return d;
}
float haut(vec2 p) { float d = clamp(-corps(p) / (gros * .86), 0., 1.); return sqrt(1. - (1. - d) * (1. - d)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, taille.y * ppp - gl_FragCoord.y) / ppp; float d = corps(p), a = clamp(.5 - d * ppp, 0., 1.); if (a <= 0.) { gl_FragColor = vec4(0.); return; }
  float e = 1.2, h = haut(p); vec3 n = normalize(vec3(haut(p - vec2(e, 0.)) - haut(p + vec2(e, 0.)), haut(p - vec2(0., e)) - haut(p + vec2(0., e)), e * 2.6 / gros));
  /* L'eau : profonde sur les bords, claire là où la lumière ressort, en bas ; un reflet net en haut à gauche */
  float bord = 1. - n.z, bas = smoothstep(.1, .95, n.y) * bord; vec3 c = mix(vec3(.09, .43, 1.), vec3(.03, .24, .86), smoothstep(.2, .95, bord)); c = mix(c, vec3(.36, .80, 1.), bas * .9 + .16 * h);
  vec3 l = normalize(vec3(-.5, -.72, .62)); float eclat = pow(max(dot(n, l), 0.), 46.); c += smoothstep(.32, .5, eclat) * .85; c = mix(c, vec3(.62, .9, 1.), smoothstep(1.6, .4, -d) * .55);
  gl_FragColor = vec4(min(c, 1.) * a, a);
}`]]) { const s = gl.createShader(genre); gl.shaderSource(s, texte.replace('#extension GL_OES_standard_derivatives : enable\n', '')); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('Goutte', gl.getShaderInfoLog(s)); gl.attachShader(prog, s); } gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null; gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const ou = gl.getAttribLocation(prog, 'g'); gl.enableVertexAttribArray(ou); gl.vertexAttribPointer(ou, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['taille', 'ppp', 'gros', 't', 'masse', 'onde'].map(n => [n, gl.getUniformLocation(prog, n)]));
  return { feuille, gl, u };
} };
function GOUTTE(toile, bouger) {
  const N = EAU.N, eau = EAU.la ??= EAU.allumer(), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; if (!eau) return { tailler() {}, aller() {} };
  const { feuille, gl, u } = eau, plume = toile.getContext('2d'), donnees = new Float32Array(N * 4), ppp = Math.min(devicePixelRatio, 2);
  let L = 0, H = 0, R = 50, K = 1.16, image = 0, avant = 0, temps = 0, pose = false, touche = true, repos = 0; const m = { x: 0, y: 0, v: 0, but: 0 }, reste = { x: 0, v: 0, r: 0, attend: 0 }, gouttes = [], ondes = [{ k: 0, v: 0, w: 27, f: 4.2 }, { k: 0, v: 0, w: 39, f: 5.4 }, { k: 0, v: 0, w: 58, f: 7.5 }];
  function dessiner() {
    if (!L || !pose) return; donnees.fill(0); const s = Math.min(.62, Math.abs(m.v) / 2100), part = 1 - reste.r * .32; donnees.set([m.x, m.y, R * K * (1 + s) * part, R * (1 - s * .42) * part], 0); if (reste.r > .04) donnees.set([reste.x, m.y + R * .1 * reste.r, R * 1.05 * reste.r * (1 + Math.min(.5, Math.abs(reste.v) / 2600)), R * .82 * reste.r], 4);
    gouttes.forEach((g, i) => donnees.set([g.x, g.y, g.r, g.r * (1 + Math.min(.35, Math.abs(g.vy) / 1500))], (i + 2) * 4)); if (feuille.width < toile.width || feuille.height < toile.height) { feuille.width = Math.max(feuille.width, toile.width); feuille.height = Math.max(feuille.height, toile.height); } gl.viewport(0, 0, toile.width, toile.height); gl.uniform2f(u.taille, L, H); gl.uniform1f(u.ppp, ppp); gl.uniform1f(u.gros, R); gl.uniform1f(u.t, temps); gl.uniform4fv(u.masse, donnees); gl.uniform4f(u.onde, ondes[0].k, ondes[1].k, ondes[2].k, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); plume.clearRect(0, 0, toile.width, toile.height); if (toile.width && toile.height) plume.drawImage(feuille, 0, feuille.height - toile.height, toile.width, toile.height, 0, 0, toile.width, toile.height); bouger?.(-ondes[0].k * R * .9, ondes[1].k * 34);
  }
  function eclabousser(sens) { gouttes.length = 0;   // les anciennes se fondent : jamais plus de gouttes que de places
     for (let i = 0; i < N - 2; i++) { const k = i / (N - 3) - .5, h = [.9, .55, 1, .7, .85, .5, .75][i]; gouttes.push({ x: m.x + k * R * 1.5, y: m.y - R * .7, vx: k * 210 + sens * 80, vy: -330 * h - 90, r: R * [.13, .2, .1, .16, .11, .18, .12][i], sort: false }); } }
  function battre(t) {
    image = 0; const dt = Math.min((t - avant) / 1000, .034), n = 6, d = dt / n; avant = t; temps += dt; let vit = false;
    for (let i = 0; i < n; i++) {
      m.v += ((m.but - m.x) * 210 - m.v * 21) * d; m.x += m.v * d; if (reste.attend > 0) reste.attend -= d; else { reste.v += ((m.x - reste.x) * 120 - reste.v * 13) * d; reste.x += reste.v * d; } reste.r = Math.max(0, reste.r - (reste.attend > 0 ? .5 : 1.5) * d);
      for (const o of ondes) { o.v += (-o.k * o.w * o.w - 2 * o.f * o.v) * d; o.k += o.v * d; }
      for (const g of gouttes) { g.vy += 1500 * d; g.x += g.vx * d; g.y += g.vy * d; g.x += (m.x - g.x) * d * (g.vy > 0 ? 3.5 : 0); }
    }
    const sens = Math.sign(m.v) || 1; if (!touche && Math.abs(m.but - m.x) < R * .16) { touche = true; ondes[0].v += 5.2; ondes[1].v += sens * 3.4; ondes[2].v += 2.2; eclabousser(sens); }
    for (let i = gouttes.length; i--;) { const g = gouttes[i]; if (g.vy > 0 && g.y > m.y - R * .35) { ondes[2].v += g.r / R * 5; ondes[0].v += g.r / R * 3; gouttes.splice(i, 1); } }
    vit = gouttes.length || reste.r > .01 || Math.abs(m.but - m.x) > .2 || Math.abs(m.v) > 3 || ondes.some(o => Math.abs(o.k) > .002 || Math.abs(o.v) > .05); repos = vit ? 0 : repos + dt; dessiner(); if (repos < .25) image = requestAnimationFrame(battre);
  }
  return {
    tailler(l, h, r, large = 1.16) { L = l; H = h; R = r; K = large; toile.width = l * ppp; toile.height = h * ppp; dessiner(); },
    aller(x, y, net) {
      m.y = y; if (net || calme || !pose) { pose = true; m.x = m.but = x; m.v = 0; reste.r = 0; gouttes.length = 0; for (const o of ondes) o.k = o.v = 0; dessiner(); return; }
      if (Math.abs(x - m.but) < 2) return; reste.x = m.x; reste.v = 0; reste.r = .62; reste.attend = .1; m.but = x; touche = false; repos = 0; if (!image) { avant = performance.now(); image = requestAnimationFrame(battre); }
    },
  };
}
