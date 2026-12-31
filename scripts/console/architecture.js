// L'architecture : on montre sa puissance, jamais le projet (Clément, 31/12/2026, 16 h 24). Le cerveau de SEA, en lettres et flou, sous un cadenas. On le touche : tout le cerveau se rassemble en elle, elle ouvre les yeux, te regarde, et te parle. On retouche : elle redevient le cerveau.
//   ARCHITECTURE(e, gagner) → { montrer, cacher, preparer }   e : la boîte de l'écran
// images/architecture/cerveau.webp : sa vue aux anneaux (page /neurones de SEA), prise sans un mot, réduite à 124 points et floutée avant d'entrer ici : il n'y a rien d'autre à y lire. Les lettres : glyphes.js. Elle : la bulle de Cab Store (modules/compagnon), plus grande.
const ARCHITECTURE = (() => {
  const DIT = 'Ça, on en parle ensemble.', APPEL = 'Sur demande', calme = matchMedia('(prefers-reduced-motion: reduce)').matches, T = { ouvre: .45, naitre: 2.1, yeux: 2.2, dire: 2.7 }, RETOUR = 1.5;   // en secondes, depuis le clic
  const COULEURS = [[.5, .22, .95], [.2, .78, .95], [.98, .8, .16], [1, .42, .5], [.66, .36, 1]], borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), doux = v => { v = borner(v); return v * v * (3 - 2 * v); }, tirer = k => (Math.imul(k ^ 0x9e3779b9, 0x85ebca6b) >>> 0) / 4294967296;
  // Le cadenas, en deux pièces : l'anse se lève. Un ourlet blanc, un trait noir, comme les autocollants
  const ANSE = 'M24 50V34C24 8 76 8 76 34V50', CORPS = 'M20 46H80C88 46 92 51 92 58V92C92 104 85 110 74 110H26C15 110 8 104 8 92V58C8 51 12 46 20 46Z';
  const CADENAS = `<svg class="arc__cadenas" viewBox="-6 -4 112 124" aria-hidden="true"><g class="arc__anse" fill="none" stroke-linecap="round"><path d="${ANSE}" stroke="#fff" stroke-width="27"/><path d="${ANSE}" stroke="#120a1e" stroke-width="19"/><path d="${ANSE}" stroke="#d9d3ee" stroke-width="10"/><path d="M29 33C31 21 41 16.500 50 16" stroke="#fff" stroke-width="3.500"/></g><path d="${CORPS}" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round"/><path d="${CORPS}" fill="#120a1e" stroke="#120a1e" stroke-width="5" stroke-linejoin="round"/><path d="M22 51H78C84 51 87 54 87 60V90C87 101 82 105 73 105H27C18 105 13 101 13 90V60C13 54 16 51 22 51Z" fill="#7b35f2"/><path d="M13 84V90C13 101 18 105 27 105H73C82 105 87 101 87 90V84C80 93 20 93 13 84Z" fill="#5a1fc4"/><path d="M20 70V63C20 59 22 57.500 26 57.500H38" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M50 65a8 8 0 0 1 5 14.200L57 92H43L45 79.200A8 8 0 0 1 50 65Z" fill="#120a1e"/></svg>`;
  const COUP = '<svg class="arc__coup" viewBox="0 0 300 74" preserveAspectRatio="none" aria-hidden="true"><path d="M9 20L31 14L24 9L83 10L150 5L231 8L272 4L267 10L294 11L281 18L297 25L285 33L298 43L279 49L290 57L259 60L264 67L196 64L120 70L47 66L52 61L15 62L23 54L3 49L16 41L5 32L18 27Z"/></svg>';
  const SOMMET = `
    attribute vec2 place, sort; attribute vec4 chez; attribute vec3 encre, elleEncre;
    uniform vec2 taille, coeur, trou, mots; uniform vec3 doigt; uniform float t, k, onde, tour, rayon, corps, dire, vie, ppp;
    float doux(float v) { v = clamp(v, 0., 1.); return v * v * (3. - 2. * v); }
    void main() {
      float h = sort.y, petit = min(taille.x, taille.y); vec2 d0 = place - taille * .5; float loin = length(d0) / length(taille) * 2.;
      /* Le cerveau pense : des influx partent du milieu */
      float flux = pow(.5 + .5 * sin(loin * 15. - t * 2.6 + sin(atan(d0.y, d0.x) * 3. + t * .4) * 1.6), 5.) * sort.x;
      vec2 p = place + vec2(cos(place.y * .03 + t * .8), sin(place.x * .025 - t * .7)) * 1.6; vec2 f = p - doigt.xy; float pres = clamp(1. - length(f) / 60., 0., 1.); p += f / max(length(f), 1.) * pres * pres * 13. * doigt.z * (1. - k);
      /* Le cadenas cède : un front part de lui */
      float front = exp(-pow((loin - onde * 1.5) * 7., 2.)) * step(.001, onde) * (1. - onde); p += normalize(d0 + .001) * front * petit * .05;
      /* Où elle sera : sur sa boule (chez.w : 0), ou dans son anneau (1) */
      vec3 b = chez.w < .5 ? tourne(chez.xyz, tour) : tourne(chez.xyz, -tour * .8); float bas = b.y; if (chez.w > .5) { float a = .36; b = vec3(b.x, b.y * cos(a) - b.z * sin(a), b.y * sin(a) + b.z * cos(a)); b.xy = vec2(b.x * .97 - b.y * .24, b.x * .24 + b.y * .97); } b *= 1. + .018 * sin(t * 2.1);
      vec2 la = coeur + vec2(b.x, -b.y) * rayon, v = p - coeur; float r = length(v), a = atan(v.y, v.x);
      float q = doux(k * 1.75 - loin * .42 - h * .33), vire = q * (1. - q) * 9. * (.6 + h * .7);
      vec2 spirale = coeur + vec2(cos(a + vire), sin(a + vire)) * r * (1. - q * .75); p = mix(spirale, la, q * q);
      /* Une part de l'anneau descend écrire sa phrase */
      float part = step(1.5, chez.w) * doux(dire * 1.5 - h * .5); vec2 ici = mots + vec2((fract(h * 37.) - .5) * taille.x * .62 * part, sin(h * 60. + t * 4.) * corps * .5); p = mix(p, ici, part);
      gl_Position = vec4(p.x / taille.x * 2. - 1., 1. - p.y / taille.y * 2., 0., 1.);
      float devant = .5 + .5 * b.z, boule = 1. - step(.5, chez.w);
      gl_PointSize = ppp * corps * mix(1. + flux * .35 + front * .9, .8 + .55 * devant, q);
      float saut = step(.93, fract(h * 71. + floor(t * 1.6 + h * 7.) * .381));
      rang = min(floor(clamp(mix(sort.x * .82 + flux * .3 + front * .5 + pres * .15 * (1. - k), .5 + h * .48, q), 0., .999) * RAMPE) + saut, RAMPE - 1.);
      teinte = mix(mix(encre, vec3(1.), clamp(flux * .55 + front, 0., 1.)), elleEncre, q);
      /* Rien sous le cadenas ; et derrière elle, l'anneau se cache */
      float libre = mix(smoothstep(.84, 1.04, length(d0 / trou)), 1., doux(k * 4.)), cache = (1. - boule) * step(b.z, 0.) * (1. - smoothstep(.96, 1.02, length(b.xy)));
      float elle = mix(.9, mix(.13, 1., smoothstep(.45, .92, length(b.xy))) * (b.z < 0. ? .35 : 1.), boule) * (1. - cache);
      voile = vie * mix((.2 + sort.x * .8 + front) * libre, elle, q) * (1. - doux(part * 1.6 - .6)); penche = vire * .5;
    }`;
  return (e, gagner) => {
    e.innerHTML = `<div class="arc"><canvas class="arc__lettres"></canvas><span class="arc__yeux" aria-hidden="true"><i></i><i></i></span><button class="arc__appel" type="button" aria-label="${APPEL} : contenu réservé">${CADENAS}<span class="arc__mot">${COUP}<b>${APPEL}</b></span></button><p class="arc__dit" aria-live="polite"><b></b></p></div>`;
    const $ = q => e.querySelector(q), boite = $('.arc'), toile = $('.arc__lettres'), appel = $('.arc__appel'), yeux = $('.arc__yeux'), dit = $('.arc__dit b');
    let l = null, image = null, prete = null, L = 0, H = 0, em = 12, S = [0, 0], R = 60, n = 0, avant = 0, t = 0, vu = false, ouvert = false, chemin = 0, vie = 0, ecrit = -1, regard = { x: 0, y: 0, vx: 0, vy: 0 }, clin = 2; const doigt = CabDoigt(() => toile.getBoundingClientRect());
    function semer() {
      if (!image) return; L = toile.clientWidth; H = toile.clientHeight; if (!L || !l) return; em = parseFloat(getComputedStyle(toile).fontSize); const ppp = Math.min(devicePixelRatio, 2), debout = H > L; toile.width = Math.round(L * ppp); toile.height = Math.round(H * ppp);
      R = debout ? L * .27 : H * .27; S = [L / 2, debout ? H * .42 : H * .4]; yeux.style.cssText = `left:${S[0]}px;top:${S[1]}px;--r:${R}px`;
      const cl = Math.max(4.6, em * .5), ch = cl * 1.42, C = Math.ceil(L / cl), N = Math.ceil(H / ch), m = Object.assign(document.createElement('canvas'), { width: C, height: N }).getContext('2d', { willReadFrequently: true }), hi = debout ? L * 1.36 / 1.107 : H * 1.16, li = hi * 1.107;
      m.imageSmoothingQuality = 'high'; m.drawImage(image, (L - li) / 2 / cl, (H - hi) / 2 / ch, li / cl, hi / ch); const px = m.getImageData(0, 0, C, N).data, d = []; let i = 0;
      for (let k = 0; k < C * N; k++) {
        const x = (k % C + .5) * cl, y = (Math.floor(k / C) + .5) * ch, v = px[k * 4] / 255 * (px[k * 4 + 3] / 255), h = tirer(k), fort = borner(v * 1.25); if (fort < .09 && h > .72) continue;
        /* Sur elle : la boule d'abord, l'anneau ensuite ; un quart de l'anneau ira écrire */
        const g = tirer(k + 7919), role = g < .62 ? 0 : g < .9 ? 1 : 2; let X, Y, Z; if (!role) { Y = 1 - 2 * h; const r = Math.sqrt(1 - Y * Y), a = i * 2.399963; X = Math.cos(a) * r; Z = Math.sin(a) * r; } else { const a = i * 2.399963, r = 1.42 + .42 * h; X = Math.cos(a) * r; Y = (tirer(k + 31) - .5) * .05; Z = Math.sin(a) * r; }
        const c = COULEURS[Math.floor((Math.atan2(y - H / 2, x - L / 2) / 6.283 + .5 + fort * .5) * 5) % 5], s = COULEURS[role ? (h * 5 | 0) : Math.floor((Y * 1.1 + Math.sin(X * 2.4 + Z) * .5 + 2 + h * .25) * 1.6) % 5]; d.push(x, y, fort < .09 ? .04 + h * .3 : .2 + fort * .8, h, X, Y, Z, role, ...c.map((u, j) => fort < .09 ? [.3, .16, .62][j] * .9 : u * (.62 + fort * .6)), ...s); i++;
      }
      l.charger(d); const { g, u } = l; g.uniform2f(u.taille, L, H); g.uniform2f(u.coeur, ...S); g.uniform2f(u.trou, appel.offsetWidth * .62, appel.offsetHeight * .58); g.uniform2f(u.mots, L / 2, dit.parentNode.offsetTop + dit.parentNode.offsetHeight / 2); g.uniform1f(u.rayon, R); g.uniform1f(u.corps, ch * 1.3); g.uniform1f(u.ppp, ppp);
      dit.style.fontSize = ''; dit.textContent = DIT; const large = dit.offsetWidth; if (large > L - 3 * em) dit.style.fontSize = `${parseFloat(getComputedStyle(dit).fontSize) * (L - 3 * em) / large}px`; ecrit = -1; peindre();
    }
    const phase = (a, b) => borner((chemin - a) / (b - a));
    function peindre() {
      const parle = phase(T.dire, T.dire + 1.1), mots = Math.round(parle * DIT.length); if (mots !== ecrit) { ecrit = mots; dit.innerHTML = mots ? `${DIT.slice(0, mots)}<i>${DIT.slice(mots)}</i>` : `<i>${DIT}</i>`; }
      toile.style.filter = chemin ? (phase(0, T.ouvre) < 1 ? `blur(${(1 - phase(0, T.ouvre)) * em * .055}px)` : '') : `blur(${em * .055}px)`;   // flou tant qu'il est fermé
      const o = phase(T.yeux, T.yeux + .35) * (clin < .16 ? Math.abs(clin / .08 - 1) : 1); yeux.style.opacity = o > .02 ? 1 : 0; yeux.style.setProperty('--o', Math.max(.06, o).toFixed(3)); yeux.style.setProperty('--x', regard.x.toFixed(3)); yeux.style.setProperty('--y', regard.y.toFixed(3));
      if (!l) return; const { g, u } = l; doigt.suivre(); g.uniform3f(u.doigt, doigt.x, doigt.y, doigt.k); for (const [q, v] of Object.entries({ t: calme ? 3 : t, k: phase(T.ouvre * .7, T.naitre), onde: phase(.12, 1.1), tour: calme ? .4 : t * .45 + doux(phase(T.ouvre, T.naitre)) * 5, dire: phase(T.dire - .5, T.dire + .9), vie })) g.uniform1f(u[q], v); l.dessiner();
    }
    const FIN = T.dire + 1.2;
    function battre(m) {
      n = 0; if (!vu) return; const dt = Math.min(.05, (m - avant) / 1000 || .016); avant = m; t += dt; vie = Math.min(1, vie + dt / .5); chemin = ouvert ? Math.min(FIN, chemin + dt) : Math.max(0, chemin - dt * FIN / RETOUR); clin -= dt; if (clin < 0) clin = 2.4 + Math.random() * 2.4;
      regard.x += (regard.vx - regard.x) * (1 - Math.exp(-9 * dt)); regard.y += (regard.vy - regard.y) * (1 - Math.exp(-9 * dt)); peindre(); n = requestAnimationFrame(battre);
    }
    const reveiller = () => { if (!vu) return; if (calme) { chemin = ouvert ? FIN : 0; vie = 1; clin = 1; peindre(); } else if (!n) { avant = performance.now(); n = requestAnimationFrame(battre); } };
    appel.onclick = () => { ouvert = !ouvert; boite.classList.toggle('est-ouvert', ouvert); appel.setAttribute('aria-label', ouvert ? 'Refermer' : `${APPEL} : contenu réservé`); clin = 3; gagner(); reveiller(); };
    // Elle regarde le curseur, ou le doigt, où qu'il soit
    addEventListener('pointermove', suivre, { passive: true }); addEventListener('pointerdown', suivre, { passive: true });
    function suivre(ev) { if (!vu || !ouvert) return; const r = yeux.getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(1, d / (R * 1.6)); regard.vx = x / d * k; regard.vy = y / d * k; }
    const preparer = () => prete ??= (async () => { const i = new Image(); i.src = 'images/architecture/cerveau.webp'; await i.decode(); await document.fonts.load('800 20px Anybody'); l = CabGlyphes(toile, SOMMET, ['taille', 'coeur', 'trou', 'mots', 'doigt', 't', 'k', 'onde', 'tour', 'rayon', 'corps', 'dire', 'vie', 'ppp'], [['place', 2], ['sort', 2], ['chez', 4], ['encre', 3], ['elleEncre', 3]]); image = i; semer(); new ResizeObserver(semer).observe(toile); reveiller(); })();
    return { preparer, montrer() { vu = true; preparer(); reveiller(); }, cacher() { vu = false; cancelAnimationFrame(n); n = 0; } };
  };
})();
