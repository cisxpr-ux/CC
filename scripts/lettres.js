// La matière de l'ouverture : des objets écrits en lettres, de chaque côté du Mac, et un anneau de lettres qui tourne autour.
// Même planche de lettres que Cab Store (glyphes.js, copié de son héros), une autre forme : chaque côté se défait en tourbillon et se refait en un autre objet.
//   const l = LETTRES(toile, mac) ; mac() → { x, y, l, h, vitre: [quatre coins] } en px ; l.peindre(entre)   entre : 0, sur les côtés ; 1, tout est tombé dans l'écran
// Le curseur passe : sous sa pointe un petit point s'ouvre, et autour les lettres se penchent et s'éclairent.
function LETTRES(toile, mac) {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, PAR = 5.2, VIRE = 1.7;            // secondes par objet, durée du passage
  const COTES = [['purple', 'pizza', 'kebab'], ['burger', 'canette', 'console']];
  const l = CabGlyphes(toile, `
    attribute vec4 de, vers; attribute vec3 encreA, encreB; attribute vec4 sort;
    uniform vec2 taille; uniform vec4 boite; uniform vec2 coin[4]; uniform vec3 doigt; uniform float t, passe, entre, ne, ppp, corps;
    float doux(float k) { k = clamp(k, 0., 1.); return k * k * (3. - 2. * k); }
    vec2 vire(vec2 v, float a) { float c = cos(a), n = sin(a); return vec2(c * v.x - n * v.y, n * v.x + c * v.y); }
    void main() {
      float h = sort.x, plein, cache = 1., anneau = sort.w; vec2 p; float tour = 0.;
      if (anneau > .5) {
        /* L'anneau : trois brins qui s'enroulent autour du Mac, derrière lui puis devant */
        float a = de.x + t * (.16 + h * .05) + sin(t * .3 + de.x * 2.) * .05, r = de.y + sin(de.x * 3. - t * .8 + h * 6.28) * .03;
        p = boite.xy + vec2(0., boite.w * .16) + vire(vec2(cos(a) * boite.z * r, sin(a) * boite.w * r * .5 + sin(a * 3. + t) * 6.), -.16);
        float devant = sin(a); plein = (.42 + .3 * devant) * de.z;
        cache = devant < .12 && abs(p.x - boite.x) < boite.z * .56 && abs(p.y - boite.y) < boite.w * .62 ? 0. : 1.;
        teinte = encreA * (.72 + .28 * devant);
      } else {
        /* L'objet : chaque lettre a une profondeur, il se balance ; au passage, il se défait en tourbillon autour de son milieu */
        float k = doux((passe * 1.5 - h * .5)), vol = sin(k * 3.1416), a = sin(t * .55 + sort.z * 2.) * .5 + (doigt.x / taille.x - .5) * doigt.z * .5;
        vec2 m = sort.yz * 0. + vec2(sort.y, taille.y * .5), A = de.xy, B = vers.xy;
        vec2 q = mix(A, B, k) - m; q = vire(q, vol * (1.2 + h * 1.6)) * (1. + vol * (.25 + h * .5));
        plein = mix(de.z, vers.z, k); float z = (mix(de.w, vers.w, k) - .4) * 46.;
        p = m + q + vec2(sin(a) * z, sin(t * .8 + q.x * .012) * 5. + cos(q.y * .02 + t) * 1.5);
        teinte = mix(encreA, encreB, k); tour = vol * 2.4;
      }
      float nee = doux(ne * 1.7 - h * .7); p.y += (1. - nee) * 40.;
      /* Tout tombe dans l'écran, par une courbe */
      vec2 but = mix(mix(coin[0], coin[1], fract(h * 91.7)), mix(coin[3], coin[2], fract(h * 91.7)), fract(h * 37.3));
      float c = doux((entre - h * .35) / .6); vec2 w = p - but; p = but + vire(w, c * 2.6) * (1. - c); tour += sin(c * 3.1416) * 2.;
      /* Le doigt */
      vec2 f = p - doigt.xy; float loin = length(f), pres = clamp(1. - loin / 120., 0., 1.) * doigt.z, bout = clamp(1. - loin / 18., 0., 1.);
      p += f / max(loin, 1.) * bout * bout * 9. * doigt.z; tour += pres * pres * 1.6; teinte = mix(teinte, vec3(1.), pres * pres * .45); plein += pres * .22;
      gl_Position = vec4(p.x / taille.x * 2. - 1., 1. - p.y / taille.y * 2., 0., 1.);
      gl_PointSize = ppp * corps * (1. + pres * .35);
      float saut = step(.95, fract(h * 71. + floor(t * 1.3 + h * 5.) * .381));
      rang = min(floor(clamp(plein, 0., .999) * RAMPE) + saut, RAMPE - 1.); penche = tour;
      voile = plein <= .015 ? 0. : nee * cache * (1. - doux((c - .8) / .2));
    }`, ['taille', 'boite', 'coin', 'doigt', 't', 'passe', 'entre', 'ne', 'ppp', 'corps'], [['de', 4], ['vers', 4], ['encreA', 3], ['encreB', 3], ['sort', 4]]);
  if (!l) return null;
  const { g, u } = l, doigt = CabDoigt(() => toile.getBoundingClientRect());
  let L = 0, H = 0, formes = null, rang = 0, debut = 0, bascule = 0, entre = 0, vue = false, boucle = 0, ppp = 1, corps = 9, lecture = 0;
  const images = Promise.all(COTES.flat().map(async n => { const i = new Image(); i.src = `images/lettres/${n}.webp`; await i.decode(); return i; }));
  const alea = k => (Math.imul(k ^ 0x9e3779b9, 0x85ebca6b) >>> 0) / 4294967296;

  // Un objet, une lettre par case : sa couleur, éclaircie pour le fond sombre ; pleine là où la matière est claire ou tranche sur ses voisines
  function lire(image, x, y, larg, haut, cl, ch) {
    const k = Math.min(larg / image.width, haut / image.height), w = Math.round(image.width * k / cl), h = Math.round(image.height * k / ch), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), p = c.getContext('2d', { willReadFrequently: true });
    p.imageSmoothingQuality = 'high'; p.drawImage(image, 0, 0, w, h); const d = p.getImageData(0, 0, w, h).data, s = [], clarte = o => (d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11) / 255;
    for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
      const o = (r * w + q) * 4; if (d[o + 3] < 110) continue; const v = clarte(o), autour = (clarte((r * w + Math.max(0, q - 2)) * 4) + clarte((Math.max(0, r - 2) * w + q) * 4)) / 2, haute = Math.max(d[o], d[o + 1], d[o + 2]) / 255, monte = Math.max(1, Math.min(2.2, .62 / Math.max(.12, haute)));
      s.push([x + (q - w / 2 + .5) * cl, y + (r - h / 2 + .5) * ch, Math.min(.98, .16 + v * .8 + (v - autour) * 1.1), Math.min(1, v + .15), Math.min(1, d[o] / 255 * monte), Math.min(1, d[o + 1] / 255 * monte), Math.min(1, d[o + 2] / 255 * monte)]);
    }
    return s;
  }
  async function tailler() {
    const tour = ++lecture, I = await images; if (tour !== lecture) return;
    L = toile.clientWidth; H = toile.clientHeight; if (!L) return; ppp = Math.min(devicePixelRatio, 2); toile.width = L * ppp; toile.height = H * ppp;
    const etroit = L < 760, cl = etroit ? 4 : 5.1, ch = etroit ? 5.6 : 7.1; corps = ch * 1.38;
    const zone = etroit ? { l: L * .62, h: H * .25 } : { l: Math.min(L * .25, 440), h: H * .66 };
    formes = COTES.map((noms, c) => noms.map((_, n) => lire(I[c * 3 + n], etroit ? L * .5 : c ? L - Math.max(zone.l * .5 + 24, L * .135) : Math.max(zone.l * .5 + 24, L * .135), etroit ? (c ? H * .83 : H * .17) : H * .5, zone.l, zone.h, cl, ch)));
    charger(); debut ||= performance.now(); reveiller();
  }
  function charger() {
    const d = []; let n = 0;
    formes.forEach((F, c) => {
      const A = F[rang % 3], B = F[(rang + 1) % 3], N = Math.max(...F.map(f => f.length)), milieu = A.length ? A.reduce((s, p) => s + p[0], 0) / A.length : 0;
      for (let i = 0; i < N; i++) { const a = A[i] ?? A[(i * 7919) % A.length], b = B[i] ?? B[(i * 7919) % B.length], ha = i < A.length ? a[2] : 0, hb = i < B.length ? b[2] : 0; d.push(a[0], a[1], ha, a[3], b[0], b[1], hb, b[3], a[4], a[5], a[6], b[4], b[5], b[6], alea(n++), milieu, c, 0); }
    });
    const T = [[1, .56, .32], [.55, .42, .95], [1, .78, .25]];
    for (let i = 0, N = L < 760 ? 900 : 2300; i < N; i++) { const b = i % 3, h = alea(n++), c = T[b]; d.push(h * 6.2832, .92 + b * .075 + (alea(n + 9e5) - .5) * .05, .5 + alea(n + 5e5) * .6, 0, 0, 0, 0, 0, ...c, ...c, alea(n + 3e5), 0, 0, 1); }
    l.charger(d);
  }
  function dessiner(t) {
    if (!formes) return; const age = (t - debut) / 1000, m = mac(); let passe = 0;
    if (!calme && entre < .02) { bascule ||= t; const s = (t - bascule) / 1000; passe = Math.max(0, (s - PAR + VIRE) / VIRE); if (passe >= 1) { rang++; bascule = t; charger(); passe = 0; } } else if (entre >= .02 && bascule) bascule += 16;
    doigt.suivre(); g.uniform2f(u.taille, L, H); g.uniform4f(u.boite, m.x, m.y, m.l, m.h); g.uniform2fv(u.coin, m.vitre.flat()); g.uniform3f(u.doigt, doigt.x, doigt.y, doigt.k);
    g.uniform1f(u.t, calme ? 2 : age); g.uniform1f(u.passe, passe); g.uniform1f(u.entre, entre); g.uniform1f(u.ne, calme ? 1 : Math.min(1, age / 1.6)); g.uniform1f(u.ppp, ppp); g.uniform1f(u.corps, corps); l.dessiner();
  }
  const battre = t => { boucle = 0; dessiner(t); reveiller(); };
  function reveiller() { if (!boucle && vue && !document.hidden && entre < 1 && formes) boucle = requestAnimationFrame(battre); }
  new ResizeObserver(tailler).observe(toile); new IntersectionObserver(([e]) => { vue = e.isIntersecting; reveiller(); }).observe(toile); document.addEventListener('visibilitychange', reveiller);
  return { peindre(e) { entre = e; toile.style.visibility = e >= 1 ? 'hidden' : ''; reveiller(); } };
}
