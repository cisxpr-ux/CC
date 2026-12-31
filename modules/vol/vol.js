// Le vol : avant « On fait le tien ? », le facteur s'envole à travers des nuages de lettres ; on défile, il monte de la nuit du mur jusqu'à l'orange de la bombe (Clément, 31/12/2026, 13 h 02).
// Les phrases : ETAPES_VOL, dans contenu/vol.js ; le facteur passe toujours du côté opposé à la phrase. Une seule toile WebGL : le ciel, les nuages derrière, lui, les nuages devant.
{
  let toile = document.querySelector('.vol canvas');
  const zone = document.querySelector('.vol'), mots = zone.querySelector('.vol__mots'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), doux = v => { v = borner(v); return v * v * (3 - 2 * v); };
  mots.innerHTML = ETAPES_VOL.map(([t, d]) => `<div><h2>${t}</h2><p>${d}</p></div>`).join(''); const dits = [...mots.children], N = dits.length, LOIN = 64, RAMPE = '.:;i1tfLCG08&#@';
  zone.style.height = `${(N + .75) * 100}svh`;
  let g = null, P = {}, tampon = {}, combien = 0, L = 0, H = 0, ppp = 1, but = 0, vu = 0, elan = 0, visible = false, demande = 0, avant = 0, pret = false;
  const programme = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, `#version 300 es\nprecision highp float;\n${s}`); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.linkProgram(p); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n] = g.getUniformLocation(p, n); } return { p, u }; };
  const texture = (source, unite) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unite); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, source); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const c of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, c, g.CLAMP_TO_EDGE); };
  const lier = (nom, donnees, formes) => { const v = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(donnees), g.STATIC_DRAW); const pas = formes.reduce((a, n) => a + n, 0) * 4; let o = 0; formes.forEach((n, i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, pas, o); o += n * 4; }); tampon[nom] = v; };

  // Les nuages : des boules de lettres, denses au cœur, éclairées d'en haut ; ils s'écartent sur le passage du facteur
  function semer(petit) {
    const h = (a, b) => a + Math.random() * (b - a), d = [], nuages = petit ? 24 : 34, grains = petit ? 420 : 720;
    for (let c = 0; c < nuages; c++) {
      const cote = c % 2 ? 1 : -1, z = 7 + c / nuages * (LOIN + 12), x = cote * h(1.6, 8.5), y = h(-4.6, 3.8), t = h(1.1, 2.3), boules = Array.from({ length: 6 }, (_, i) => [(i - 2.5) * t * .52 + h(-.2, .2), h(-.1, .5) * t * (1 - Math.abs(i - 2.5) / 3.4), h(-.4, .4) * t, t * h(.42, .72) * (1 - Math.abs(i - 2.5) / 6)]);
      for (let i = 0; i < grains; i++) { const [bx, by, bz, r] = boules[i % 6], a = h(0, 6.283), v = h(-1, 1), s = Math.sqrt(1 - v * v), e = r * (.72 + .28 * Math.random()), oy = Math.max(by + v * e, -.32 * t + h(0, .07)); d.push(x + bx + Math.cos(a) * s * e * 1.25, y + oy, z + bz + Math.sin(a) * s * e, borner(.42 + (oy / t) * .75 + Math.cos(a) * s * .16), Math.random()); }
    }
    combien = d.length / 5; lier('nuages', d, [3, 2]);
  }
  function monter() {
    g = toile.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) return;
    P.ciel = programme('layout(location=0) in vec2 a; out vec2 v; void main(){ v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }', `in vec2 v; out vec4 o; uniform float p, t; uniform vec2 taille;
      vec3 palier(vec3 a, vec3 b, vec3 c, vec3 d) { float q = p * 3.; return q < 1. ? mix(a, b, smoothstep(0., 1., q)) : q < 2. ? mix(b, c, smoothstep(0., 1., q - 1.)) : mix(c, d, smoothstep(0., 1., q - 2.)); }
      void main() { vec3 bas = palier(vec3(.067, .031, .125), vec3(.42, .12, .62), vec3(1., .38, .5), vec3(1., .353, .169)), haut = palier(vec3(.067, .031, .125), vec3(.13, .05, .3), vec3(.5, .16, .66), vec3(1., .353, .169));
        vec3 c = mix(bas, haut, smoothstep(0., 1., v.y)); vec2 s = (v - vec2(.5, mix(-.25, taille.x < taille.y ? .24 : .34, smoothstep(.2, .8, p)))) * vec2(taille.x / taille.y, 1.); float r = length(s), jour = smoothstep(.22, .6, p) * (1. - smoothstep(.84, 1., p));
        /* Le soleil : un disque net, tramé de points comme les autocollants */
        vec2 m = fract(gl_FragCoord.xy / (taille.y / 64.)) - .5; float trame = step(length(m), .52 * (1. - smoothstep(.24, .44, r)));
        c = mix(c, vec3(1., .79, .2), jour * max(step(r, .24), trame * step(.24, r) * .8)); o = vec4(c, 1.); }`);
    P.nuages = programme(`layout(location=0) in vec3 a; layout(location=1) in vec2 b; uniform float d, t, p, taille, devant, proche, entree, lisible; uniform vec2 ecran, lui, mot, place; flat out float rang; flat out vec4 c;
      void main() { vec3 q = a; float z = q.z - d; q.x += sin(t * .25 + a.z) * .12; vec2 e = q.xy - lui; float l = length(e); q.xy += e / max(l, .2) * exp(-l * .85) * exp(-pow((z - 5.) * .42, 2.)) * 2.1;
        float cache = step(z, .5) + step(${LOIN}., z) + (devant > .5 ? step(4.9, z) : step(z, 4.9)); z = max(z, .5);
        gl_Position = vec4(q.x / z * 1.7 / max(ecran.x / ecran.y, .62), q.y / z * 1.7, 0., 1.); if (cache > .5) gl_Position = vec4(9., 9., 0., 1.); gl_PointSize = min(taille / z * 1.15, 46. * proche);
        float lueur = clamp(b.x + (b.y - .5) * .2, 0., 1.); rang = floor(min(.999, .3 + lueur * .68) * ${RAMPE.length}.);
        vec3 ombre = mix(vec3(.34, .15, .62), vec3(.86, .2, .45), smoothstep(.3, .85, p)), clair = mix(vec3(.82, .72, 1.), vec3(1., .95, .86), smoothstep(.2, .6, p));
        float voile = smoothstep(${LOIN}., ${LOIN - 26}., z) * smoothstep(.6, 2.4, z) * entree * (1. - smoothstep(.9, 1., p));
        /* Une phrase reste nette : les lettres se retirent autour d'elle */
        voile *= mix(1., smoothstep(.75, 1.25, length((gl_Position.xy - mot) / place)), lisible); c = vec4(mix(ombre, clair, smoothstep(.12, .8, lueur)), voile); }`,
      `flat in float rang; flat in vec4 c; out vec4 o; uniform sampler2D lettres; void main() { float a = texture(lettres, vec2((rang + gl_PointCoord.x) / ${RAMPE.length}., gl_PointCoord.y)).a * c.a; if (a < .04) discard; o = vec4(c.rgb * a, a); }`);
    // Le facteur : son autocollant sur une feuille souple ; les ailes battent, il penche quand il tourne
    P.lui = programme(`layout(location=0) in vec2 a; uniform vec2 ecran, ou; uniform float t, elan, grand, penche; out vec2 v;
      void main() { v = vec2(a.x * .5 + .5, .5 - a.y * .5); vec3 q = vec3(a.x, a.y * .708, 0.); float aile = smoothstep(.42, 1., abs(a.x)); q.y += aile * aile * sin(t * 9. ) * (.13 + elan * .12) - aile * .02; q.z += aile * .35 * sin(t * 9. + .6); q.x *= 1. - aile * .05;
        float c = cos(penche), s = sin(penche), y = -penche * .9, cy = cos(y), sy = sin(y); q.xy = vec2(c * q.x - s * q.y, s * q.x + c * q.y); q = vec3(cy * q.x + sy * q.z, q.y, -sy * q.x + cy * q.z); float z = 1. + q.z * .28; q.xy = q.xy * grand / z;
        gl_Position = vec4(ou.x + q.x / (ecran.x / ecran.y), ou.y + q.y, 0., 1.); }`, 'in vec2 v; out vec4 o; uniform sampler2D image; void main() { o = texture(image, v); }');
    lier('ciel', [-1, -1, 3, -1, -1, 3], [2]); const f = [], X = 28, Y = 6; for (let i = 0; i < X; i++) for (let j = 0; j < Y; j++) for (const [k, l] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) f.push((i + k) / X * 2 - 1, (j + l) / Y * 2 - 1); lier('lui', f, [2]); tampon.faces = f.length / 2;
    const c = Object.assign(document.createElement('canvas'), { width: 64 * RAMPE.length, height: 64 }), x = c.getContext('2d'); x.font = '900 60px ui-monospace,Menlo,Consolas,monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; [...RAMPE].forEach((l, i) => x.fillText(l, i * 64 + 32, 34)); texture(c, 0);
    semer(innerWidth < 760); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); const im = new Image(); im.src = 'images/mur/facteur.webp'; im.decode().then(() => { texture(im, 1); pret = true; suivre(); });
    toile.addEventListener('webglcontextlost', () => { g = null; pret = false; });
  }
  const mesurer = () => { const l = toile.clientWidth, h = toile.clientHeight; if (l === L && h === H) return; L = l; H = h; ppp = Math.min(devicePixelRatio, l < 760 ? 2 : 1.5); toile.width = l * ppp; toile.height = h * ppp; };
  // Sa route : à droite quand la phrase est à gauche, et l'inverse ; au téléphone, sous la phrase
  const cote = i => i % 2 ? -1 : 1, route = q => { const s = q * N - .5, i = borner(Math.floor(s), 0, N - 1), j = Math.min(N - 1, i + 1), k = doux((s - i - .28) / .44); return cote(i) + (cote(j) - cote(i)) * k; };
  // Le voyage finit pendant que le mur suivant arrive : jamais d'écran vide
  function battre(t) {
    demande = 0; if (!visible || !g || !pret) return; const dt = Math.min(.05, (t - avant) / 1000 || .016); avant = t; const r = zone.getBoundingClientRect(); but = borner(-r.top / Math.max(1, r.height - innerHeight * .4)); const v = vu; vu = calme ? but : vu + (but - vu) * (1 - Math.exp(-dt * 7)); elan += (borner(Math.abs(vu - v) / dt * 2.4) - elan) * Math.min(1, dt * 5);
    const debout = L < H, s = t / 1000, q = borner((vu - .03) / .94), x0 = route(q), pente = route(Math.min(1, q + .012)) - route(Math.max(0, q - .012)), part = doux((vu - .95) / .05), entree = calme ? 1 : doux((innerHeight * .75 - r.top) / (innerHeight * .75)), arrive = entree, grand = debout ? .27 : .36, X = debout ? x0 * .3 : x0 * .46, Y = (debout ? -.34 : -.04) + Math.sin(s * 1.5) * .035 - (1 - arrive) * 1.6 + part * 1.9, penche = -pente * 2.3 + Math.sin(s * 1.1) * .05;
    let net = 0, mot = [0, 0]; dits.forEach((e, i) => { const a = q * N - i, y = i === 0 ? doux((entree - .55) / .45) : doux((a - .06) / .2), z = i === N - 1 ? doux((vu - .94) / .05) : doux((a - .78) / .18), o = y * (1 - z); if (o > net) { net = o; mot = debout ? [0, .5] : [i % 2 ? .52 : -.52, 0]; } e.style.visibility = o > .01 ? 'visible' : 'hidden'; e.style.opacity = o; e.style.transform = `translate3d(0,${((1 - y) * 46 - z * 46).toFixed(1)}px,0) scale(${(.94 + .06 * y + z * .05).toFixed(3)})`; });
    g.viewport(0, 0, toile.width, toile.height);
    const poser = (n, u) => { g.useProgram(P[n].p); for (const [k, w] of Object.entries(u)) if (P[n].u[k]) Array.isArray(w) ? g.uniform2f(P[n].u[k], ...w) : k === 'lettres' || k === 'image' ? g.uniform1i(P[n].u[k], w) : g.uniform1f(P[n].u[k], w); g.bindVertexArray(tampon[n]); };
    poser('ciel', { p: vu, t: s, taille: [toile.width, toile.height] }); g.drawArrays(g.TRIANGLES, 0, 3);
    const nuages = { d: vu * (LOIN - 4), t: s, p: vu, taille: toile.height * .085, proche: ppp, ecran: [L, H], lui: [X * Math.max(L / H, .62) * 5 / 1.7, Y * 5 / 1.7], lettres: 0, entree, lisible: net, mot, place: debout ? [1.15, .24] : [.6, .42] };
    poser('nuages', { ...nuages, devant: 0 }); g.drawArrays(g.POINTS, 0, combien);
    poser('lui', { ecran: [L, H], ou: [X, Y], t: s, elan, grand, penche, image: 1 }); g.drawArrays(g.TRIANGLES, 0, tampon.faces);
    poser('nuages', { ...nuages, devant: 1 }); g.drawArrays(g.POINTS, 0, combien);
    demande = requestAnimationFrame(battre);
  }
  const suivre = () => { if (!demande && visible && pret) { avant = 0; demande = requestAnimationFrame(battre); } };
  addEventListener('console', () => { if (!g) return; toile = CARTE.rendre(toile); g = null; pret = false; L = 0; });   // la console a besoin de la carte graphique ; il se rallume en revenant
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) return; if (!g) monter(); mesurer(); suivre(); }, { rootMargin: '60% 0px' }).observe(zone); new ResizeObserver(mesurer).observe(zone.querySelector('.vol__scene'));
}
