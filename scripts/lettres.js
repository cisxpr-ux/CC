// La matière de l'ouverture : celle de Cab Store (peinture, rubans) et celle de Try (ses vagues), écrites en lettres dans les quatre angles et au milieu, dans l'écran du Mac.
// Une seule matière, trois états : au repos ; venue remplir le play et les yeux de SEA (bureau.js), les angles du haut d'abord ; puis elle écrit CIS dans l'écran du Mac, jamais sur le clavier (Clément, 31/12/2026, 16 h 12), comme OSC au démarrage (Cab Store, modules/etagere/eveil.js).
//   const l = LETTRES(toile, satin, mac, bureau)   satin : <img> du nom ; mac() → { vitre: [quatre coins] ; x, y, l, h : sa place, où aucune lettre des angles ne va ; large : son écran, en px ; leve : son capot, 0 fermé, 1 ouvert }
//   l.la : la promesse tenue quand elle est prête ; l.naitre() : elle monte à l'écran, quand la feuille du chargeur cède
//   l.peindre(entre, s)                    entre : 0, au repos ; 1, tout est dans le play. s : les secondes d'écriture, de 0 à l.FIN ; l.FIN : le menu est là
// Planche de lettres et curseur : glyphes.js, copie de Cab Store.
function LETTRES(toile, satin, mac, bureau) {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, T = { forme: 1.25, eclat: 1.25, passe: .85, defait: 2.6, part: 2.75, fin: 3.6 };
  const l = CabGlyphes(toile, `
    attribute vec2 place, uv, nom; attribute vec4 sort, qui; attribute vec3 encre, encreNom;
    uniform vec2 taille; uniform vec4 boite; uniform mat3 verre; uniform vec3 doigt; uniform float t, ne, entre, forme, eclat, satin, part, ppp, corps, grain, trait, leve, tasse, gonfle; uniform vec2 coeur;
    float doux(float k) { k = clamp(k, 0., 1.); return k * k * (3. - 2. * k); }
    vec2 vire(vec2 v, float a) { float c = cos(a), n = sin(a); return vec2(c * v.x - n * v.y, n * v.x + c * v.y); }
    vec2 vitre(vec2 v) { vec3 p = verre * vec3(v, 1.); return p.xy / p.z; }
    void main() {
      float hasard = sort.y, L = taille.x, H = taille.y, dedans = qui.x, ouvert = length(vitre(vec2(1., 0.)) - vitre(vec2(0.))) / L;
      /* Dans les angles : la houle, deux vagues lentes qui se croisent */
      float houle = sin(place.x * .011 + place.y * .006 - t * .9) * .6 + sin(place.y * .014 - place.x * .005 + t * .62) * .4, la = doux(ne * 1.5 - hasard * .5);
      vec2 p = place + vec2(cos(place.y * .012 + t * .5) * 4., houle * 7. + (1. - la) * 26.), chez = place / taille; p = mix(p, vitre(chez) + vec2(cos(chez.y * 9. + t * .7), sin(chez.x * 11. - t * .9)) * 4. * ouvert, dedans);   // celles de l'écran y restent, à sa taille
      /* Le doigt l'écarte */
      vec2 f = p - doigt.xy; float pres = clamp(1. - length(f) / 74., 0., 1.); p += f / max(length(f), 1.) * pres * pres * 20. * doigt.z;
      /* Elle remplit le play et les yeux, qui gonflent : les plus proches d'abord, les vagues du bas en dernier */
      vec2 e = vitre(coeur + (uv - coeur) * (1. + gonfle)) + vec2(cos(uv.y * 40. + t * 3.), sin(uv.x * 40. - t * 2.6)) * 1.2;
      float chute = doux((entre - clamp(length(p - e) / length(taille), 0., 1.) * .45 - hasard * .12 - qui.w * .2) / .4), vol = sin(chute * 3.1416);
      p = e + vire(p - e, chute * 1.6) * (1. - chute);
      /* Elle écrit le nom, les plus proches d'abord */
      vec2 ici = vitre(nom); float k = doux(forme * 1.7 - clamp(length(p - ici) / length(taille), 0., 1.) * .5 - hasard * .2), tour = (1. - k) * k * 5. * (hasard - .3);
      p = ici + vire(p - ici, tour) * (1. - k) + k * vec2(cos(ici.y * .06 + t * 1.7), sin(ici.x * .045 - t * 2.1)) * trait * .13;
      /* La lumière passe ; derrière elle, les lettres sont devenues le satin */
      float d = (nom.x - boite.x + (nom.y - boite.y) * .29) / boite.z - eclat, feu = exp(-d * d * 190.) * k; p.y -= feu * trait * 1.1;
      /* Elles filent vers nous : le menu est derrière */
      float va = doux(part * 1.35 - hasard * .35); vec2 m = taille * .5; p = m + (p - m) * (1. + va * va * (2.2 + hasard * 3.4)); p.y += sin(p.x / L * 6. + t * 3.) * va * H * .05;
      gl_Position = vec4(p.x / L * 2. - 1., 1. - p.y / H * 2., 0., 1.);
      gl_PointSize = ppp * (mix(mix(mix(corps * (1. + pres * .2), grain * ouvert, dedans), tasse, chute) * (1. + vol * .5), trait * 1.02, k) + feu * trait * .55 + va * va * trait * 3.2);
      float bond = step(.94, fract(hasard * 71. + floor(t * 1.4 + hasard * 9.) * .381)), maree = sin(uv.x * 9. + uv.y * 6. - t * 1.7) * .5 + .5;
      rang = min(floor(clamp(mix(sort.x * mix(.86 + .2 * houle, .72 + .36 * maree, max(dedans, chute)), sort.w, k) + feu * .4 + pres * .2, 0., .999) * RAMPE) + bond, RAMPE - 1.);
      teinte = mix(mix(encre, encreNom, k), vec3(1.), max(feu * .85, pres * pres * .35));
      voile = la * mix(1., smoothstep(.55, 1., leve), dedans) * mix(mix(1., qui.y, smoothstep(.8, 1., chute)), 1., doux(k * 4.)) * mix(1., qui.z, doux(k * 1.6 - .4)) * mix(1., smoothstep(-.02, .1, d) + satin, k) * (1. - va * va);
      penche = vol * 1.2 + tour * .8 + va * (hasard - .5) * 2.;
    }`, ['taille', 'boite', 'verre', 'doigt', 't', 'ne', 'entre', 'forme', 'eclat', 'satin', 'part', 'ppp', 'corps', 'grain', 'trait', 'leve', 'tasse', 'gonfle', 'coeur'], [['place', 2], ['uv', 2], ['nom', 2], ['sort', 4], ['qui', 4], ['encre', 3], ['encreNom', 3]]);
  if (!l) return null;
  const { g, u } = l, doigt = CabDoigt(() => toile.getBoundingClientRect()), borner = k => Math.min(1, Math.max(0, k)), doux = k => { const b = borner(k); return b * b * (3 - 2 * b); }, part = (s, a, b) => borner((s - a) / (b - a)), tirer = k => (Math.imul(k ^ 0x9e3779b9, 0x85ebca6b) >>> 0) / 4294967296;
  let arrivee; const la = new Promise(ok => { arrivee = ok; }); let nom = null, L = 0, H = 0, debut = 0, pret = false, vue = false, boucle = 0, entre = 0, s = 0, avant = 0, tour = 0;
  const lire = async n => { const i = new Image(); i.src = `images/lettres/${n}.webp`; await i.decode(); return i; }, images = Promise.all([...['gauche', 'droite', 'haut', 'mer'].map(lire), satin.decode()]);
  const carte = (w, h, poser) => { const m = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true }); m.imageSmoothingQuality = 'high'; poser(m); return m.getImageData(0, 0, w, h).data; };
  // Une case de peinture sur papier blanc : sa distance au blanc dit la matière ; sa couleur se ravive pour le noir
  const peinture = (d, o) => { const c = [d[o], d[o + 1], d[o + 2]], matiere = (255 - Math.min(...c)) / 255; if (matiere < .1) return null; const vif = Math.min(1.5, 235 / Math.max(...c, 1)); return { plein: Math.min(1, Math.max(.06, matiere * 1.12)), encre: c.map(v => borner((255 - (255 - v) * Math.min(1.7, .8 / matiere)) / 255 * vif)) }; };
  // Une case de vague, claire sur noir : sa clarté fait la lettre
  const vague = (d, o) => { const c = [d[o] / 255, d[o + 1] / 255, d[o + 2] / 255], clair = Math.max(...c); if (clair < .16) return null; return { plein: Math.min(1, .2 + clair ** 1.5 * .85), encre: c.map(v => Math.min(1, v * (.75 + .5 * clair) / clair ** .35)) }; };
  // Des lettres vers des places, sans que tout se croise : le haut va en haut, la gauche à gauche
  const ranger = (eux, places, poser) => { const a = [...eux].sort((p, q) => p.y - q.y), b = [...places].sort((p, q) => p.y - q.y), R = Math.min(30, b.length); for (let r = 0; r < R; r++) { const v = b.slice(Math.round(r / R * b.length), Math.round((r + 1) / R * b.length)).sort((p, q) => p.x - q.x), e = a.slice(Math.round(r / R * a.length), Math.round((r + 1) / R * a.length)).sort((p, q) => p.x - q.x); if (v.length) e.forEach((x, i) => poser(x, v[Math.min(v.length - 1, Math.floor((i + .5) / e.length * v.length))])); } };

  async function tailler() {
    const moi = ++tour, [gauche, droite, haut, mer] = await images; if (moi !== tour) return; L = toile.clientWidth; H = toile.clientHeight; if (!L) return;
    const ppp = Math.min(devicePixelRatio, 2), debout = H > L, m = mac(), lettres = []; toile.width = Math.round(L * ppp); toile.height = Math.round(H * ppp);
    /* --- Les quatre angles : la peinture en haut, les vagues de Try qui montent en bas, avec un peu de peinture à leur pied --- */
    const cl = debout ? 3.8 : 4.7, ch = cl * 1.4, C = Math.ceil(L / cl), R = Math.ceil(H / ch), hautA = debout ? H * .3 : H * .62, largA = Math.min(L * .46, hautA * gauche.width / gauche.height * 1.42), vh = debout ? H * .25 : H * .57, vl = Math.min(L * .36, vh * .43 * 1.42);
    const papier = carte(C, R, p => {
      p.fillStyle = '#fff'; p.fillRect(0, 0, C, R); const base = [C / L, 0, 0, R / H, 0, 0]; p.setTransform(...base); p.globalCompositeOperation = 'multiply'; p.drawImage(gauche, 0, 0, largA, hautA); p.drawImage(droite, L - largA, 0, largA, hautA);
      const pied = hautA * .72, pl = largA * .9;
      p.setTransform(...base); p.translate(pl, H); p.rotate(Math.PI); p.drawImage(droite, 0, 0, pl, pied); p.setTransform(...base); p.translate(L, H); p.rotate(Math.PI); p.drawImage(gauche, 0, 0, pl, pied);
    }), eau = carte(C, R, p => {
      p.fillStyle = '#000'; p.fillRect(0, 0, C, R); p.setTransform(C / L, 0, 0, R / H, 0, 0); const q = mer.width * .285, x = debout ? 0 : L * .01; p.drawImage(mer, 0, 0, q, mer.height, x, H - vh, vl, vh); p.drawImage(mer, mer.width - q, 0, q, mer.height, L - vl - x, H - vh, vl, vh);
    }), air = 18, bx = m.l / 2 + air, by = m.h / 2 + air;
    for (let k = 0; k < C * R; k++) {
      const x = (k % C + .5) * cl, y = (Math.floor(k / C) + .5) * ch; if (Math.abs(x - m.x) < bx && Math.abs(y - m.y) < by) continue;
      const c = vague(eau, k * 4) ?? peinture(papier, k * 4); if (c) lettres.push({ x, y, ...c, hasard: tirer(k), dedans: 0 });
    }
    /* --- Le milieu : l'écran, comme OSC au repos ; la matière monte de ses bords --- */
    const gl = debout ? 5.6 : 11.5, gh = gl * 1.4, G = Math.ceil(L / gl), N = Math.ceil(H / gh), dh = Math.min(H * 1.05, L * haut.height / haut.width), fond = carte(G, N, p => { p.fillStyle = '#fff'; p.fillRect(0, 0, G, N); p.setTransform(G / L, 0, 0, -N / H, 0, N); p.drawImage(haut, 0, 0, L, dh); });
    for (let k = 0; k < G * N; k++) { const c = peinture(fond, k * 4); if (c) lettres.push({ x: (k % G + .5) / G * L, y: (Math.floor(k / G) + .5) / N * H, ...c, hasard: tirer(k + 7e5), dedans: 1 }); }
    /* --- Le play et les yeux : peu de places, la première venue s'y voit, les autres se fondent en elle --- */
    const cp = Math.min(debout ? 4 : 5, m.large / 75), vases = bureau.places(m.large, cp).map(([x, y]) => ({ x, y, pris: false })); ranger(lettres, vases, (e, o) => { e.ecran = o; e.resteE = o.pris ? 0 : 1; o.pris = true; });
    /* --- Le nom --- */
    const large = m.large, w = large * .74, h = w * satin.naturalHeight / satin.naturalWidth, x0 = .13, l1 = .74, h1 = h / (large / 1.54), y0 = (1 - h1) / 2, tl = Math.max(debout ? 1.9 : 2.5, w / 140), th = tl * 1.36, nc = Math.floor(w / tl), nl = Math.floor(h / th), px = carte(nc, nl, p => p.drawImage(satin, 0, 0, nc, nl)), places = [];
    satin.style.width = `${w}px`; nom = { x: x0, y: y0, l: l1, h: h1, w, haut: h, trait: th * 1.3 / large };
    for (let k = 0; k < nc * nl; k++) if (px[k * 4 + 3] >= 110) { const c = [0, 1, 2].map(i => px[k * 4 + i] / 255), clair = c[0] * .3 + c[1] * .59 + c[2] * .11, vif = Math.min(1.35, 1 / Math.max(...c, .01)); places.push({ x: x0 + (k % nc + .5) / nc * l1, y: y0 + (Math.floor(k / nc) + .5) / nl * h1, encre: c.map((v, i) => Math.max([.3, .1, .58][i], v * vif)), pleine: Math.min(1, .2 + clair ** .7 * .95) }); }
    const surs = [...lettres]; for (let k = 0; surs.length < places.length * 1.04; k += 7) { const j = { ...surs[k % surs.length], hasard: tirer(k + 99991) }; surs.push(j); lettres.push(j); }
    ranger(surs.map(e => ({ x: e.ecran.x, y: e.ecran.y, e })), places, ({ e }, o) => { e.nom = o; e.resteN = o.pris ? 0 : 1; o.pris = true; });
    const milieu = { x: .5, y: .5, encre: [.4, .2, .8], pleine: 0 };
    l.charger(lettres.flatMap(e => { const o = e.nom ?? milieu; return [e.x, e.y, e.ecran.x, e.ecran.y, o.x, o.y, e.plein, e.hasard, 0, o.pleine, e.dedans, e.resteE, e.nom ? e.resteN : 0, !e.dedans && e.y > H / 2 ? 1 : 0, ...e.encre, ...o.encre]; }));
    g.uniform2f(u.taille, L, H); g.uniform4f(u.boite, x0, y0, l1, h1); g.uniform1f(u.ppp, ppp); g.uniform1f(u.corps, ch * 1.36); g.uniform1f(u.grain, gh * 1.36); g.uniform1f(u.tasse, cp * 2.5); g.uniform2f(u.coeur, ...bureau.coeur);
    pret = true; arrivee(); dessiner(performance.now()); reveiller();
  }
  function dessiner(t) {
    if (!pret) return; const age = debut ? (t - debut) / 1000 : 0, eclat = -.3 + 1.8 * part(s, T.eclat, T.eclat + T.passe), defait = doux(part(s, T.defait, T.part + .1)), ou = n => `${((eclat - n) * 100).toFixed(1)}%`;
    doigt.suivre(); g.uniform3f(u.doigt, doigt.x, doigt.y, entre > .5 ? 0 : doigt.k); const m = mac(); const v = bureau.carre(m.vitre); g.uniformMatrix3fv(u.verre, false, v); g.uniform1f(u.leve, m.leve); const [A, B] = m.vitre, sur = (x, y) => [0, 1].map(i => (v[i] * x + v[i + 3] * y + v[i + 6]) / (v[2] * x + v[5] * y + 1)); g.uniform1f(u.trait, nom.trait * Math.hypot(B[0] - A[0], B[1] - A[1]));   // le nom vit sur la vitre : il penche et grandit avec elle
    for (const [n, v] of Object.entries({ t: calme ? 2.4 : age, ne: calme ? 1 : part(age, 0, 1.5), entre, gonfle: bureau.gonfle(entre), forme: s / T.forme, eclat, satin: defait, part: part(s, T.part, T.fin) })) g.uniform1f(u[n], v);
    l.dessiner(); satin.style.maskImage = `linear-gradient(105deg,#000 ${ou(.1)},transparent ${ou(0)})`; satin.style.opacity = s ? 1 - defait : 0; if (s) satin.style.transform = bureau.plan([sur(nom.x, nom.y), sur(nom.x + nom.l, nom.y), sur(nom.x + nom.l, nom.y + nom.h), sur(nom.x, nom.y + nom.h)], nom.w, nom.haut);
  }
  const battre = t => { boucle = 0; if (entre > 0 || t - avant > 31) { avant = t; dessiner(t); } reveiller(); };   // au repos, trente images par seconde ; en mouvement, toutes
  function reveiller() { if (!boucle && vue && !calme && !document.hidden && s < T.fin && pret) boucle = requestAnimationFrame(battre); }
  new ResizeObserver(tailler).observe(toile); new IntersectionObserver(([e]) => { vue = e.isIntersecting; reveiller(); }).observe(toile); document.addEventListener('visibilitychange', reveiller);
  return { FIN: T.fin, PART: T.part, la, naitre() { debut ||= performance.now(); }, peindre(e, sec) { const change = e !== entre || sec !== s; entre = e; s = sec; toile.style.visibility = s >= T.fin ? 'hidden' : ''; if (calme && change) dessiner(performance.now()); reveiller(); } };
}
