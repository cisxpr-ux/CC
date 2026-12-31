// Copie branchée ici de la pièce « sphere » de SEA (outils/sites/pieces/sphere) : ses objets et ses familles viennent de donnees.js.
// La boule d'objets. Ce n'est pas une boule : c'est un mur d'objets sans fin, enroulé sur lui-même. Un objet reste toujours face à nous, seule sa place se courbe ; une photo détourée suffit donc.
//   Relevé du modèle (savoir/motion/boule-en-mur.md) : un objet tous les 18,5° en largeur et 14° en hauteur ; neuf rangées pour tout, cinq pour un filtre ; le bord pâlit.
//   c, la courbure : 1, la boule ; 0, le mur à plat. Une case à n pas du centre est à pas × sin(n·angle·c) / (angle·c) : la même formule enroule et déroule, sans raccord.
// Les gestes : tourner (glisser), filtrer (les objets partent au loin, les nouveaux se posent), s'approcher (le mur se déroule), prendre un objet (il vient, les autres pâlissent), le ranger (sa boîte s'ouvre, il tombe dedans, elle se ferme et se défait sur place en lettres de sa couleur).
// Chaque grandeur s'amortit vers sa cible selon le temps écoulé : tout geste peut être interrompu, et va pareil sur tous les écrans.
{
  document.querySelector('.boule [data-pour=boule]').innerHTML = Object.entries(FAMILLES).map(([cle, nom]) => `<button type="button" data-filtre="${cle}" aria-pressed="false"><span class="vignette"><img src="images/choix/${cle}.webp" alt="" width="360" height="260" draggable="false"><img src="images/choix/${cle}-pris.webp" alt="" width="360" height="260" draggable="false"></span>${nom}</button>`).join('') + '<div class="eau" aria-hidden="true"><i></i><i></i><i></i></div>';
  document.querySelector('.boule .cache').innerHTML = OBJETS.map((o, i) => `<li><button type="button" data-objet="${i}">${o.nom}</button></li>`).join('');
  const zone = document.querySelector('.boule'), toile = zone.querySelector('.sphere__toile'), g = toile.getContext('2d'), barre = zone.querySelector('.sphere__barre'), fiche = zone.querySelector('.sphere__fiche');
  const objets = OBJETS, boite = { ouvert: 'images/objets/coffret-ouvert.webp', couvercle: 'images/objets/couvercle.webp', ferme: 'images/objets/coffret-nu.webp' }, CALME = matchMedia('(prefers-reduced-motion: reduce)').matches, GRILLE = n => ({ x: (n > 40 ? 21 : n > 24 ? 23 : 31) * Math.PI / 180, y: (n > 40 ? 17.5 : 24) * Math.PI / 180, rangs: n > 40 ? 3 : 1 }), BORD = 80 * Math.PI / 180;
  const SUITE = .5, borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), doux = (a, b, v) => { const t = borner((v - a) / (b - a)); return t * t * (3 - 2 * t); }, meler = (a, b, t) => a + (b - a) * t;
  const reste = (a, n) => ((a % n) + n) % n, lancer = (c, r, k) => { const s = Math.sin(c * 127.1 + r * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };   // un hasard, toujours le même pour une case

  // --- Les images, gardées aussi en petit : une grande photo réduite d'un coup scintille quand elle bouge ---
  const charger = src => new Promise(fini => { const im = new Image(); im.onload = () => fini(im); im.onerror = () => fini(null); im.src = src; });
  const tailles = im => { const t = [im]; while (t.at(-1).width > 90) { const a = t.at(-1), c = document.createElement('canvas'); c.width = a.width >> 1; c.height = a.height >> 1; const p = c.getContext('2d'); p.imageSmoothingQuality = 'high'; p.drawImage(a, 0, 0, c.width, c.height); t.push(c); } return t; };
  const photos = objets.map(() => null), coffret = {};
  function poser(vues, x, y, large, voir) {
    if (!vues || voir < .01 || large < 1) return;
    const px = large * L.dpr, im = vues.findLast(v => v.width >= px) ?? vues[0], h = large * im.height / im.width;
    g.globalAlpha = voir; g.drawImage(im, x - large / 2, y - h / 2, large, h);
  }

  const taille = o => { const im = photos[o]?.[0]; return im ? Math.min(1, im.width / im.height) : 1; };   // le grand côté de l'objet donne sa taille : une figurine haute ne descend pas sur son nom

  // --- L'état : ce qui est, et vers quoi ça va ---
  const L = { l: 0, h: 0, dpr: 1 }, centre = { x: 0, y: 0, vx: 0, vy: 0 }, main = { tient: false, bouge: 0 };
  let choix = 'tout', liste = objets.map((_, i) => i), ancienne = null, rangs = 3, souffle = 1, proche = 0, versProche = 0, pris = null, devant = 0, range = -1, dedans = 0, visible = false, image = 0, avant = 0, glisse = null;
  let PAS = GRILLE(objets.length); const objetDe = (c, r, l = liste) => l[reste(c + r * Math.max(1, Math.floor(l.length / (2 * GRILLE(l.length).rangs + 1))), l.length)];   // chaque rangée part d'un autre objet
  const etat = () => { zone.classList.toggle('est-boule', versProche === 0 && !pris); zone.classList.toggle('est-mur', versProche === 1); zone.classList.toggle('est-objet', !!pris); mesurerBarre(); };
  const mesurerBarre = () => { const vue = [...barre.children].find(d => d.dataset.pour === (pris ? 'objet' : versProche ? 'mur' : 'boule')); barre.style.setProperty('--large', `${Math.ceil(vue.scrollWidth) + 2}px`); };

  function tailler() {
    L.l = zone.clientWidth; L.h = zone.clientHeight; L.dpr = Math.min(devicePixelRatio || 1, 2); toile.width = L.l * L.dpr; toile.height = L.h * L.dpr;
    const r = Math.min(L.h * .3, L.l * .43); Object.assign(L, { rx: r, ry: Math.min(r * 1.1, L.h * .275), y: L.h * .485, pris: Math.min(L.h * .36, L.l * .6, 330) });
    zone.style.setProperty('--pris', `${L.pris}px`);
    const titre = zone.querySelector('h2'); L.haut = titre.offsetTop + titre.offsetHeight + 10; L.bas = L.h - Math.max(22, Math.min(46, L.h * .05)) - 64 - 14; L.mur = Math.min((L.bas - L.haut) / 3, L.l * .36); L.milieu = (L.haut + L.bas) / 2;   // le mur tient entre le titre et le bouton : trois rangées entières
    decor = null; mesurerBarre(); mouiller(true); dessiner();
  }

  // --- Le fond : des courbes de niveau, à peine là, calculées une fois ---
  let decor = null;
  function relief() {
    const t = document.createElement('canvas'); t.width = toile.width; t.height = toile.height; const p = t.getContext('2d'), m = 14 * L.dpr, C = Math.ceil(t.width / m), R = Math.ceil(t.height / m), u = 1 / (330 * L.dpr);
    const haut = (c, r) => { const x = c * m * u, y = r * m * u; return Math.sin(x * 1.7 + Math.sin(y * 1.3)) + Math.sin(y * 2.1 + Math.cos(x * 1.1) * 1.4) + .6 * Math.sin((x + y) * 1.9); };
    p.strokeStyle = getComputedStyle(zone).getPropertyValue('--nuit-3'); p.globalAlpha = .5; p.lineWidth = L.dpr; p.beginPath();
    for (const niveau of [-1.5, -.75, 0, .75, 1.5]) for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const v = [haut(c, r), haut(c + 1, r), haut(c + 1, r + 1), haut(c, r + 1)].map(a => a - niveau), coupes = [[0, 1, c, r, 1, 0], [1, 2, c + 1, r, 0, 1], [3, 2, c, r + 1, 1, 0], [0, 3, c, r, 0, 1]].filter(([a, b]) => v[a] * v[b] < 0).map(([a, b, x, y, dx, dy]) => { const k = v[a] / (v[a] - v[b]); return [(x + dx * k) * m, (y + dy * k) * m]; });
      if (coupes.length > 1) { p.moveTo(...coupes[0]); p.lineTo(...coupes[1]); }
    }
    p.stroke(); return t;
  }

  // --- Où va une case. v : 0 posée, 1 soufflée au loin ---
  function place(dc, dr, c, v, hx, hy) {
    const ax = dc * PAS.x * c, ay = dr * PAS.y * c; if (Math.abs(ax) > BORD || Math.abs(ay) > BORD) return null;
    const px = meler(L.mur, L.rx * PAS.x, c), py = meler(L.mur, L.ry * PAS.y, c), k = c > .001, cy = Math.cos(ay), z = cy * Math.cos(ax);
    let x = (k ? px * Math.sin(ax) / (PAS.x * c) : px * dc) * meler(1, cy, c), y = k ? py * Math.sin(ay) / (PAS.y * c) : py * dr;
    const loin = 1 + v * 1.1; x = x * loin + (hx - .5) * v * L.rx * .7; y = y * loin + (hy - .5) * v * L.rx * .7;
    return { x: L.l / 2 + x, y: meler(L.milieu, L.y, c) + y, z, large: meler(L.mur * .74, L.rx * .235 * Math.min(PAS.x / .366, 1.4), c) * meler(1, .3 + .7 * z, c) * (1 - v * .55), voir: (1 - v) * (1 - doux(BORD * .84, BORD, Math.max(Math.abs(ax), Math.abs(ay)))) };
  }
  function cases(l, n, v) {
    PAS = GRILLE(l.length);
    const c = 1 - proche, faites = [], mx = Math.ceil(Math.min(BORD / (PAS.x * Math.max(c, .01)), L.l / 2 / Math.min(L.mur, L.rx * PAS.x) + 1)), my = Math.ceil(Math.min(BORD / (PAS.y * Math.max(c, .01)), L.h / 2 / Math.min(L.mur, L.ry * PAS.y) + 1));
    const c0 = Math.round(centre.x), r0 = Math.round(centre.y);
    for (let r = r0 - my; r <= r0 + my; r++) for (let q = c0 - mx; q <= c0 + mx; q++) {
      const dr = r - centre.y, p = place(q - centre.x, dr, c, v, lancer(q, r, 1), lancer(q, r, 2)); if (!p) continue;
      p.voir *= meler(Math.min(doux(-4, 12, p.y - p.large / 2 - L.haut), doux(-4, 12, L.bas - p.y - p.large / 2)), 1, borner(c * 1.6));   // le mur s'efface avant de toucher le titre ou le bouton
      p.voir *= meler(1, 1 - doux(n + .1, n + .6, Math.abs(dr)), c);            // la boule a son nombre de rangées ; le mur n'en a pas
      if (p.x < -p.large || p.x > L.l + p.large || p.y < -p.large || p.y > L.h + p.large) continue;
      faites.push({ ...p, c: q, r, o: objetDe(q, r, l) });
    }
    // Jamais de doublon : d'un même objet, seul le plus proche du milieu se voit ; l'autre pâlit avant de prendre sa place, loin sur le bord
    const loin = p => Math.hypot((p.c - centre.x) * PAS.x, (p.r - centre.y) * PAS.y), pres = new Map(); for (const p of faites) { p.d = loin(p); const t = pres.get(p.o) ?? [9, 9]; if (p.d < t[0]) t.splice(0, 2, p.d, t[0]); else if (p.d < t[1]) t[1] = p.d; pres.set(p.o, t); }
    for (const p of faites) { const [un, deux] = pres.get(p.o); p.voir *= p.d === un ? doux(0, .3, deux - un) : 0; }
    return faites.filter(p => p.voir > 0).sort((a, b) => a.z - b.z);
  }

  let vues = [];
  function dessiner() {
    if (!L.l) return; decor ??= relief();
    g.setTransform(L.dpr, 0, 0, L.dpr, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, L.l, L.h); g.drawImage(decor, 0, 0, L.l, L.h); g.imageSmoothingQuality = 'high';
    const recule = doux(0, 1, devant), petit = 1 - recule * .5, pale = 1 - recule * .62;
    // souffle : jusqu'à 1, l'ancienne liste s'en va ; dès SUITE, la nouvelle se pose ; au repos, 2. Les deux se croisent : l'écran n'est jamais vide
    const parties = souffle < 1 && ancienne ? cases(ancienne.liste, ancienne.rangs, doux(0, 1, souffle)) : [];
    vues = souffle > SUITE ? cases(liste, rangs, (1 - borner((souffle - SUITE) / (2 - SUITE))) ** 3 * .75) : []; parties.forEach(p => poser(photos[p.o], p.x, p.y, p.large, p.voir));
    const mots = L.h * .51 + L.pris / 2 + 60, lisible = p => 1 - recule * (1 - doux(0, 24, Math.max(Math.abs(p.y - mots) - 40 - p.large * petit / 2, Math.abs(p.x - L.l / 2) - 170 - p.large * petit / 2)));   // les cases sous le nom se vident, pour le laisser lire
    for (const p of vues) if (!(pris && p.c === pris.c && p.r === pris.r)) poser(photos[p.o], p.x, p.y, p.large * petit, p.voir * pale * lisible(p));
    if (!pris) return;
    const p = place(pris.c - centre.x, pris.r - centre.y, 1 - proche, 0, 0, 0) ?? { x: L.l / 2, y: L.y, large: 10 }, x = meler(p.x, L.l / 2, devant), y = meler(p.y, L.h * .51, devant), large = meler(p.large, L.pris * taille(pris.o), devant);
    if (range < 0) poser(photos[pris.o], x, y + Math.sin(avant / 900) * 5 * devant * (CALME ? 0 : 1), large, 1); else mettreEnBoite(x, y, large);
  }

  // --- La boîte, en secondes : elle monte, l'objet se soulève et tombe dedans, le couvercle tombe, elle est pleine et fermée, puis elle se défait sur place, en lettres de sa couleur ; un autre objet pareil revient ---
  // Rien n'est jamais transparent : l'objet n'est plus dessiné avant que le couvercle arrive, et la boîte fermée se pose sur l'ouverte encore là (Clément, 31/12/2026, 4 h 25 : « on doit plus voir la figurine »)
  // Le bord de devant du coffret, relevé sur sa photo (600 px) : l'objet ne se voit qu'au-dessus, il entre donc vraiment dedans
  const BORD_BOITE = [[-300, -900], [900, -900], [900, 262], [545, 288], [180, 326], [57, 224], [-300, 200]], CHUTE = 1.2, POSE = 1.62, DEFAIT = 2.05, REVIENT = 3.05, DUREE = 3.6, SIGNES = [...'#@M8%BE3SCaos'];
  let grains = null;
  function semer(B) {   // la boîte en cases : la couleur de chacune, l'instant où elle part, d'en haut d'abord
    const l = 10, h = 13, C = Math.ceil(B / l), im = coffret.ferme[0], H = B * im.height / im.width, R = Math.ceil(H / h), t = Object.assign(document.createElement('canvas'), { width: C, height: R }), p = t.getContext('2d', { willReadFrequently: true }); p.imageSmoothingQuality = 'high'; p.drawImage(coffret.ferme.at(-1), 0, 0, C, R); const d = p.getImageData(0, 0, C, R).data, cases = [];
    for (let k = 0; k < C * R; k++) if (d[k * 4 + 3] > 90) { const c = k % C, r = k / C | 0; cases.push({ c, r, x: (c + .5) * l - B / 2, y: (r + .5) * h - H / 2, teinte: `rgb(${d[k * 4]},${d[k * 4 + 1]},${d[k * 4 + 2]})`, part: r / R * .42 + lancer(c, r, 5) * .24, a: lancer(c, r, 6), b: lancer(c, r, 7), s: SIGNES[lancer(c, r, 8) * SIGNES.length | 0] }); }
    const toileB = Object.assign(document.createElement('canvas'), { width: B * L.dpr, height: H * L.dpr }), b = toileB.getContext('2d'); b.scale(L.dpr, L.dpr); b.imageSmoothingQuality = 'high'; b.drawImage(im, 0, 0, B, H); return { B, H, l, h, cases, toile: toileB, b };
  }
  function mettreEnBoite(x, y, large) {
    const t = range, B = L.pris * 1.25, u = B / 600, by = y + B * .12, vient = 1 - (1 - borner(t / .42)) ** 3, im = photos[pris.o]?.[0], fin = B * .42 * (im ? Math.min(1, im.width / im.height) : 1);
    g.save(); g.translate(x, by + (1 - vient) * B * .3);
    if (t < DEFAIT) {
      const e = .7 + .3 * vient; g.save(); g.scale(e, e); if (t < POSE + .1) poser(coffret.ouvert, 0, 0, B, borner(t / .12)); g.restore();
      if (t < CHUTE) {
        const monte = Math.sin(borner((t - .15) / .55) * Math.PI / 2), tombe = borner((t - .78) / (CHUTE - .78)) ** 2, w = meler(large, fin, doux(.15, .8, t)), h = im ? w * im.height / im.width : w;
        g.save(); g.beginPath(); if (t > .74) BORD_BOITE.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo']((a - 300) * u, (b - 300) * u)); else g.rect(-L.l, -L.h, L.l * 2, L.h * 2); g.clip();
        poser(photos[pris.o], 0, meler(-B * .12 - (1 - vient) * B * .3, -B * .16 - h / 2, monte) + tombe * (h + B * .22), w, 1); g.restore();
      }
      const pose = borner((t - CHUTE) / (POSE - CHUTE)); if (pose > 0 && t < POSE + .1) poser(coffret.couvercle, 0, -(1 - pose * pose) * B * .7, B, borner(pose * 6));
      if (t >= POSE) { const r = borner((t - POSE) / .3), k = Math.sin(r * Math.PI) * .035 * (1 - r); g.save(); g.scale(1 + k, 1 - k); poser(coffret.ferme, 0, 0, B, borner((t - POSE) / .06)); g.restore(); }
      grains = null;
    } else if (coffret.ferme) {
      if (grains?.B !== B) grains = semer(B); const q = grains, a = t - DEFAIT; for (const c of q.cases) if (!c.parti && a > c.part) { c.parti = true; q.b.clearRect(c.c * q.l, c.r * q.h, q.l, q.h); }
      if (a < .72) { g.globalAlpha = 1; g.drawImage(q.toile, -B / 2, -q.H / 2, B, q.H); } g.font = `800 ${q.h * 1.12}px ui-monospace,"SF Mono",Menlo,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const c of q.cases) { const v = (a - c.part) / (.45 + .35 * c.b); if (v <= 0 || v >= 1) continue; g.globalAlpha = 1 - v * v; g.fillStyle = c.teinte; g.fillText(c.s, c.x + Math.sin(c.a * 6.3 + v * 4) * 26 * v + (c.a - .5) * 60 * v, c.y - (40 + 90 * c.b) * v * v); }
    }
    g.restore(); const neuf = 1 - (1 - borner((t - REVIENT) / .5)) ** 3; if (neuf > 0) poser(photos[pris.o], x, y, large * meler(.8, 1, neuf), neuf);
  }

  // --- La boucle : elle ne tourne qu'à l'écran ---
  const vers = (a, b, vite, dt) => Math.abs(b - a) < .0004 ? b : b + (a - b) * Math.exp(-vite * dt);
  function tourner(t) {
    image = 0; if (!visible) return; const dt = Math.min((t - avant) / 1000, .05); avant = t;
    proche = vers(proche, versProche, 5.2, dt); devant = vers(devant, pris && !pris.part ? 1 : 0, 7, dt); if (pris?.part && devant < .004) { pris = null; devant = 0; etat(); }
    if (souffle < 2) { souffle += dt / (souffle < 1 ? .42 : .7); if (souffle >= 1) ancienne = null; }
    if (range >= 0 && (range += dt) >= DUREE) { range = -1; zone.classList.remove('est-rangement'); }
    if (glisse) { centre.x = vers(centre.x, glisse.x, 6, dt); centre.y = vers(centre.y, glisse.y, 6, dt); if (centre.x === glisse.x && centre.y === glisse.y) glisse = null; }
    else if (!main.tient) { const f = Math.exp(-2.6 * dt); centre.x += centre.vx * dt; centre.y += centre.vy * dt; centre.vx = centre.vx * f + (!pris && versProche === 0 ? .16 * (1 - f) : 0); centre.vy *= f; }   // lâchée, elle glisse puis garde une rotation très lente
    dessiner(); image = requestAnimationFrame(tourner);
  }
  function reveiller() { if (!visible) return; if (CALME) { proche = versProche; devant = pris && !pris.part ? 1 : 0; if (pris?.part) { pris = null; etat(); } souffle = 2; ancienne = null; if (glisse) { centre.x = glisse.x; centre.y = glisse.y; glisse = null; } if (range >= 0) { range = -1; zone.classList.remove('est-rangement'); } dessiner(); } else if (!image) { avant = performance.now(); image = requestAnimationFrame(tourner); } }

  // --- L'eau : sous le choix, une goutte. On change : elle s'étire, laisse deux gouttes qui la rattrapent, éclabousse en arrivant (le filtre #eau les fond ensemble) ---
  const eau = barre.querySelector('.eau'), gouttes = [...eau.children].map((e, i) => ({ e, x: 0, v: 0, raide: [230, 120, 74][i], frein: [19, 15, 12][i] })); let vise = 0, coule = 0, avantEau = 0;
  function mouiller(net) {
    const b = barre.querySelector('[data-filtre][aria-pressed=true]'); if (!b?.offsetWidth) return; const x = b.offsetLeft + b.offsetWidth / 2, sens = Math.sign(x - vise), bouge = Math.abs(x - vise) > 4; vise = x; eau.style.setProperty('--goutte', `${Math.min(b.offsetWidth * .96, 150)}px`);
    if (net || CALME) { gouttes.forEach(o => { o.x = vise; o.v = 0; }); poserEau(); return; } if (!coule) { avantEau = performance.now(); coule = requestAnimationFrame(couler); }
    if (bouge) setTimeout(() => { for (let i = 0; i < 9; i++) { const d = document.createElement('b'), a = (i / 8 - .5) * 2.5, h = 26 + (i * 37 % 42), l = Math.sin(a) * (54 + i * 13 % 40) + sens * 22, t = 7 + i * 5 % 11; d.style.cssText = `left:${x}px;width:${t}px;height:${t}px`; eau.append(d); d.animate([{ transform: 'translate(-50%,-50%) scale(1.3)' }, { transform: `translate(calc(-50% + ${l * .6}px),${-h - 40}px) scale(1)`, offset: .42, easing: 'cubic-bezier(.4,0,.9,.5)' }, { transform: `translate(calc(-50% + ${l}px),${24}px) scale(.2)` }], { duration: 620 + i * 26, easing: 'cubic-bezier(.1,.7,.4,1)' }).finished.then(() => d.remove()); } }, 210);
  }
  const poserEau = () => gouttes.forEach(({ e, x, v }, i) => { const s = Math.min(.42, Math.abs(v) / 2600); e.style.transform = `translate(${x}px,-50%) translateX(-50%) scale(${(1 + s) * [1, .62, .36][i]},${(1 - s * .62) * [1, .62, .36][i]})`; });
  function couler(t) { const dt = Math.min((t - avantEau) / 1000, .034); avantEau = t; let vit = false; for (const o of gouttes) { for (let i = 0; i < 4; i++) { o.v += ((vise - o.x) * o.raide - o.v * o.frein) * dt / 4; o.x += o.v * dt / 4; } if (Math.abs(vise - o.x) > .3 || Math.abs(o.v) > 4) vit = true; } poserEau(); coule = vit ? requestAnimationFrame(couler) : 0; }

  // --- Les gestes ---
  function filtrer(cle) {
    if (cle === choix) return; ancienne = { liste, rangs }; choix = cle; liste = objets.map((o, i) => i).filter(i => cle === 'tout' || objets[i].famille === cle); rangs = GRILLE(liste.length).rangs; souffle = 0; centre.vy = 0; glisse = { x: centre.x, y: Math.round(centre.y) };
    zone.querySelectorAll('[data-filtre]').forEach(f => f.setAttribute('aria-pressed', f.dataset.filtre === cle)); mouiller(); reveiller();
  }
  function approcher(c, r) { versProche = 1; centre.vx = centre.vy = 0; glisse = { x: c ?? Math.round(centre.x), y: r ?? Math.round(centre.y) }; etat(); reveiller(); }
  function reculer() { versProche = 0; glisse = { x: centre.x, y: Math.round(centre.y) }; etat(); reveiller(); }
  function prendre(p) {
    pris = { c: p.c, r: p.r, o: p.o }; centre.vx = centre.vy = 0; glisse = { x: p.c, y: p.r }; versProche = 1;
    fiche.children[0].textContent = objets[p.o].nom; fiche.children[1].textContent = objets[p.o].phrase; etat(); reveiller();
  }
  function poserObjet() { if (!pris || range >= 0) return; pris.part = true; zone.classList.remove('est-objet'); mesurerBarre(); reveiller(); }
  function ranger() { if (!pris || pris.part || range >= 0) return; range = 0; dedans++; zone.classList.add('est-rangement'); zone.querySelector('[data-fait=ranger] b').textContent = dedans; mesurerBarre(); reveiller(); }
  const sous = (x, y) => vues.findLast(p => p.voir > .4 && Math.hypot(p.x - x, p.y - y) < p.large * .6);

  toile.addEventListener('pointerdown', ev => { if (pris) return; main.tient = true; main.bouge = 0; main.x = ev.clientX; main.y = ev.clientY; main.t = ev.timeStamp; glisse = null; centre.vx = centre.vy = 0; toile.setPointerCapture(ev.pointerId); toile.classList.add('tient'); reveiller(); });
  toile.addEventListener('pointermove', ev => {
    if (!main.tient) return; const dx = ev.clientX - main.x, dy = ev.clientY - main.y, dt = Math.max(ev.timeStamp - main.t, 1) / 1000, pas = { x: meler(L.mur, L.rx * PAS.x, 1 - proche), y: meler(L.mur, L.ry * PAS.y, 1 - proche) };
    main.x = ev.clientX; main.y = ev.clientY; main.t = ev.timeStamp; main.bouge += Math.abs(dx) + Math.abs(dy); centre.x -= dx / pas.x; centre.y -= dy / pas.y; centre.vx = meler(centre.vx, -dx / pas.x / dt, .4); centre.vy = meler(centre.vy, -dy / pas.y / dt, .4); if (CALME) dessiner();
  });
  const lacher = ev => {
    if (pris) { if (ev.type === 'pointerup') poserObjet(); return; } if (!main.tient) return; main.tient = false; toile.classList.remove('tient');
    if (ev.timeStamp - main.t > 90 || CALME) centre.vx = centre.vy = 0; centre.vx = borner(centre.vx, -14, 14); centre.vy = borner(centre.vy, -14, 14);
    if (ev.type !== 'pointerup' || main.bouge > 6) return;
    const b = toile.getBoundingClientRect(), p = sous(ev.clientX - b.left, ev.clientY - b.top); if (versProche) { if (p) prendre(p); } else if (p) approcher(p.c, p.r);
  };
  toile.addEventListener('pointerup', lacher); toile.addEventListener('pointercancel', lacher);
  zone.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.filtre) filtrer(b.dataset.filtre); else if (b.dataset.fait) ({ approcher, reculer, ranger })[b.dataset.fait](); else if (b.matches('.sphere__fermer')) poserObjet();
    else if (b.dataset.objet) { const o = +b.dataset.objet; if (!liste.includes(o)) filtrer('tout'); const r = Math.round(centre.y); let c = Math.round(centre.x); while (objetDe(c, r) !== o) c++; prendre({ c, r, o }); }   // au clavier, la liste des noms mène au même objet
  });
  addEventListener('keydown', ev => {
    if (!visible) return; if (ev.key === 'Escape') { if (pris) poserObjet(); else if (versProche) reculer(); return; }
    const sens = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (sens && !pris) { glisse = { x: Math.round(centre.x) + sens, y: centre.y }; reveiller(); }
  });

  zone.querySelector('[data-filtre=tout]')?.setAttribute('aria-pressed', 'true'); zone.classList.add('est-boule'); souffle = 2;
  new ResizeObserver(tailler).observe(zone); document.fonts?.ready.then(tailler);
  objets.forEach(async (o, i) => { const im = await charger(o.image); photos[i] = im && tailles(im); if (CALME) dessiner(); });
  Object.entries(boite).forEach(async ([nom, src]) => { const im = await charger(src); coffret[nom] = im && tailles(im); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; reveiller(); }).observe(zone);
}
